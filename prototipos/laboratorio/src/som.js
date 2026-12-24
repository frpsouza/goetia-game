// Cada camada descreve fonte, frequência inicial e final, duração e atraso.
const efeitos = {
  pulo: [['triangle', 190, 730, .19]],
  aterrissa: [['ruido', 850, 110, .12], ['sine', 115, 50, .1]],
  ataque: [['sawtooth', 890, 175, .15], ['ruido', 4200, 700, .22]],
  acerto: [['ruido', 3200, 200, .11], ['square', 230, 55, .09]],
  dano: [['square', 166, 42, .3], ['ruido', 900, 80, .25]],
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

export const nomes = Object.keys(efeitos);
const fundos = { nigredo: 53, albedo: 113, rubedo: 79 };

export function criarSom() {
  let ctx, saida, ruido, motor, fase;
  let nivel = .45;

  function ambiente(estagio) {
    const hz = Object.hasOwn(fundos, estagio) ? fundos[estagio] : 0;
    fase = estagio;
    if (motor && motor.hz === hz) return;
    if (motor) {
      motor.ganho.gain.setTargetAtTime(0, ctx.currentTime, .025);
      motor.fonte.stop(ctx.currentTime + .16);
      motor = null;
    }
    if (!ctx || !hz) return;
    const fonte = ctx.createOscillator();
    const ganho = ctx.createGain();
    fonte.type = 'triangle';
    fonte.frequency.value = hz;
    ganho.gain.value = 0;
    ganho.gain.setTargetAtTime(.034, ctx.currentTime, .06);
    fonte.connect(ganho).connect(saida);
    fonte.start();
    motor = { fonte, ganho, hz };
  }

  function ligar() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    if (!ctx) {
      ctx = new Audio();
      saida = ctx.createGain();
      saida.gain.value = nivel;
      saida.connect(ctx.destination);
      ruido = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 1.2), ctx.sampleRate);
      const dados = ruido.getChannelData(0);
      for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
      ambiente(fase);
    }
    if (ctx.state === 'suspended') return ctx.resume();
  }

  function tocar(nome) {
    if (!ctx || !Object.hasOwn(efeitos, nome)) return;
    const agora = ctx.currentTime;
    for (const [tipo, inicio, fim, duracao, atraso = 0] of efeitos[nome]) {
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
      ganho.gain.linearRampToValueAtTime(tipo === 'ruido' ? .38 : .14, t + .006);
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
