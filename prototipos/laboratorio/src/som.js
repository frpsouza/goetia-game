// Cada camada descreve fonte, frequ?ncia inicial e final, dura??o e atraso.
const efeitos = {
  pulo: [['triangle', 200, 540, .15]],
  'pulo-duplo': [['triangle', 340, 850, .18], ['ruido', 1200, 3600, .09]],
  aterrissa: [['ruido', 670, 145, .075], ['sine', 104, 58, .065]],
  tiro: [['triangle', 1080, 320, .115], ['ruido', 3400, 950, .048]],
  'tiro-inimigo': [['sine', 470, 110, .17], ['ruido', 1650, 450, .12]],
  'ataque-inimigo': [['ruido', 620, 2800, .095], ['triangle', 182, 52, .17, .065]],
  acerto: [['ruido', 2900, 300, .075], ['triangle', 285, 80, .064]],
  dano: [['sawtooth', 158, 48, .24], ['ruido', 920, 100, .19]],
};

const bolhas = ['bolha-solta', 'bolha-estouro'];
export const principais = [...Object.keys(efeitos), ...bolhas];
const niveis = {
  'bolha-solta': .22, 'bolha-estouro': .48,
  pulo: .62, 'pulo-duplo': .55, aterrissa: .28, tiro: .55, 'tiro-inimigo': .74,
  'ataque-inimigo': .85, acerto: .68, dano: .82
};

// Efeitos anteriores dispon?veis para compara??o na p?gina de teste.
const anteriores = {
  morte: [['sawtooth', 335, 34, .98], ['ruido', 1500, 60, .65, .25]],
  item: [['triangle', 830, 2270, .18]],
  cura: [['sine', 315, 1120, .54], ['ruido', 2200, 4900, .38]],
  'porta-abre': [['ruido', 170, 940, .5], ['triangle', 80, 215, .4]],
  'porta-fecha': [['ruido', 880, 110, .38], ['square', 130, 38, .16, .28]],
  valvula: [['square', 330, 160, .06], ['ruido', 2100, 430, .15, .07]],
  vapor: [['ruido', 5800, 1650, .84]],
  'maquina-estagio': [['sawtooth', 60, 215, .8], ['ruido', 420, 3100, .7]],
  'garrafa-aviso': [['sine', 2180, 2030, .17], ['sine', 2180, 2030, .17, .21]],
  'garrafa-quebra': [['ruido', 7800, 1300, .44], ['triangle', 3620, 1580, .24, .06]],
  'djinn-surge': [['ruido', 240, 4500, .78], ['triangle', 133, 815, .5, .16]],
  fogo: [['ruido', 2500, 125, .44], ['sawtooth', 112, 48, .26]],
  vento: [['ruido', 510, 2150, .54], ['ruido', 2150, 330, .58, .42]],
  fumaca: [['ruido', 1250, 260, .7]],
  veneno: [['triangle', 94, 410, .13], ['sine', 127, 650, .16, .11]],
  onda: [['sine', 530, 85, .62]],
  'chefe-aviso': [['sawtooth', 96, 51, .94], ['square', 102, 56, .9]],
  'chefe-vence': [['ruido', 3600, 80, 1.1], ['triangle', 155, 36, .87]],
  retorno: [['triangle', 1200, 340, .5], ['ruido', 1700, 480, .38]]
};

export const nomes = [...principais, ...Object.keys(anteriores)];

export function criarSom({ teste = false } = {}) {
  const catalogo = teste ? { ...efeitos, ...anteriores } : efeitos;
  let ctx, saida, ruido;
  const amostras = new Map();
  let nivel = .45;

  // Mant?m a interface das tr?s fases sem criar fontes de ?udio cont?nuas.
  function ambiente() {}

  function ligar() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) {
      ctx = new Audio();
      saida = ctx.createGain();
      saida.gain.value = nivel;
      saida.connect(ctx.destination);
      for (const nome of bolhas) {
        const url = 'sons/' + nome + '.mp3';
        const dados = fetch(globalThis.LAB_ARQUIVOS?.[url] ?? url)
          .then(r => r.arrayBuffer())
          .then(bytes => ctx.decodeAudioData(bytes))
          .catch(() => null);
        amostras.set(nome, dados);
      }
      ruido = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.2), ctx.sampleRate);
      const dados = ruido.getChannelData(0);
      for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') return ctx.resume();
  }

  function tocar(nome) {
    // Compatibilidade enquanto o prot?tipo usa um evento comum para os ataques.
    if (nome === 'ataque') nome = 'tiro';
    if (!ctx) return;
    if (amostras.has(nome)) {
      amostras.get(nome).then(buffer => {
        if (!buffer) return;
        const fonte = ctx.createBufferSource(), ganho = ctx.createGain();
        fonte.buffer = buffer;
        ganho.gain.value = niveis[nome];
        fonte.connect(ganho).connect(saida);
        fonte.start(0, .02);
      });
      return;
    }
    if (!Object.hasOwn(catalogo, nome)) return;
    const intensidade = niveis[nome] ?? 1;
    const agora = ctx.currentTime;
    for (const [tipo, inicio, fim, duracao, atraso = 0] of catalogo[nome]) {
      const t = agora + atraso;
      const ganho = ctx.createGain();
      let fonte, frequencia;
      if (tipo === 'ruido') {
        fonte = ctx.createBufferSource();
        fonte.buffer = ruido;
        const filtro = ctx.createBiquadFilter();
        filtro.type = 'bandpass';
        fonte.connect(filtro).connect(ganho);
        frequencia = filtro.frequency;
      } else {
        fonte = ctx.createOscillator();
        fonte.type = tipo;
        fonte.connect(ganho);
        frequencia = fonte.frequency;
      }
      frequencia.setValueAtTime(inicio, t);
      frequencia.exponentialRampToValueAtTime(fim, t + duracao);
      ganho.gain.setValueAtTime(0, t);
      ganho.gain.linearRampToValueAtTime(intensidade * (tipo === 'ruido' ? .38 : .14), t + .006);
      ganho.gain.exponentialRampToValueAtTime(.0001, t + duracao);
      ganho.connect(saida);
      fonte.start(t);
      fonte.stop(t + duracao);
    }
  }

  function volume(v) {
    if (!Number.isFinite(v)) return;
    nivel = Math.max(0, Math.min(1, v));
    if (saida) saida.gain.setTargetAtTime(nivel, ctx.currentTime, .01);
  }
  return { ligar, tocar, ambiente, volume };
}
