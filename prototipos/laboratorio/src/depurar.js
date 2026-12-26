// Modo debug (pedido do autor, 24/12/2026): tecla 0 liga e desliga; um painel com três opções.
// 1 caminho: seta indicando para onde seguir; 2 invulnerável; 3 trocar de sala: setas nas saídas, clique pula de sala.
// Lógica sem DOM: principal.js lê teclado e mouse, desenho.js desenha com o mesmo leiaute daqui.

import { MAQUINAS_CONTROLAVEIS, T, TELA_W, TELA_H, VAO, ARENAS, LETRAS, B, chave, origem, vizinha, motivoFechado } from "./mundo.js";
import { decoracoes } from "./decoracao.js";

export const OPCOES = [
  { k: "caminho", rotulo: "1 caminho" },
  { k: "invulneravel", rotulo: "2 invulnerável" },
  { k: "telas", rotulo: "3 trocar de sala" },
  { k: "nomes", rotulo: "4 nomes" },
];

export function novoDebug() { return { ativo: false, caminho: false, invulneravel: false, telas: false, nomes: false }; }

export const invulneravel = est => !!(est.debug?.ativo && est.debug.invulneravel);

// ---------- leiaute (coordenadas da tela 320×240) ----------
export const PAINEL = { x: 4, y: 16, w: 92, linha: 11 };
export const linhaOpcao = i => ({ x: PAINEL.x, y: PAINEL.y + 12 + i * PAINEL.linha, w: PAINEL.w, h: PAINEL.linha - 1 });
const SETA = 22;
// folga: quanto os botões do celular cobrem a parte de baixo do jogo; a seta sobe para não ficar atrás deles
export function retSeta(lado, folga = 0, W = TELA_W, H = TELA_H) {
  if (lado === "L") return { x: 2, y: H / 2 - SETA / 2, w: SETA, h: SETA };
  if (lado === "R") return { x: W - SETA - 2, y: H / 2 - SETA / 2, w: SETA, h: SETA };
  if (lado === "U") return { x: W / 2 - SETA / 2, y: 14, w: SETA, h: SETA };
  return { x: W / 2 - SETA / 2, y: H - SETA - Math.max(14, folga + 2), w: SETA, h: SETA };
}
// minimapa da opção 3: 7 × 5 salas no canto de baixo à esquerda; clicar numa sala também pula para ela
export const MAPA = { x: 6, y: TELA_H - 6 - 5 * 9, cw: 12, ch: 9 };
// no celular as opções são botões fora do jogo: o mapa ocupa o lugar do painel e cresce, para caber o dedo
const MAPA_TOQUE = { x: 6, y: 18, cw: 18, ch: 14 };
export const mapaDe = d => (d?.toque ? MAPA_TOQUE : MAPA);
export const retSalaMapa = (id, d) => { const m = mapaDe(d); return { x: m.x + LETRAS.indexOf(id[0]) * m.cw, y: m.y + (+id.slice(1) - 1) * m.ch, w: m.cw - 3, h: m.ch - 3 }; };
const dentro = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;

// saídas da sala atual que a planta liga (portões fechados contam: o debug passa por eles)
export function saidas(est) {
  const m = est.mundo, lista = [];
  for (const lado of ["L", "R", "U", "D"]) {
    const v = vizinha(est.sala, lado);
    if (v && m.ligada(est.sala, v)) lista.push({ lado, destino: v });
  }
  return lista;
}

// ---------- caminho ----------
// Próxima sala da rota; se a passagem estiver fechada, o objetivo da sala (chefe, item, válvula ou máquina).
export function alvoDoCaminho(est) {
  const m = est.mundo, rota = m.rota, h = est.heroi;
  let i = rota.indexOf(est.sala);
  if (i < 0) {   // fora da rota: volta à última sala da rota por onde passou
    const ult = est.debug?.ultimaRota;
    const volta = ult && saidas(est).find(s => s.destino === ult);
    return volta ? passagem(est, est.sala, volta.destino) : null;
  }
  if (est.debug) est.debug.ultimaRota = est.sala;
  // Não deixe o jogador sair da arena sem o ingrediente; se saiu, mostre a volta.
  const f = est.flags;
  for (const [flag, chefe, item, sala] of [["materia", "sapo", "materia-negra", "G5"], ["prata", "bael", "prata", "G3"]]) {
    if (!f[chefe] || f[flag]) continue;
    const e = est.entidades.find(e => e.item === item && !e.morta && !e.escondido);
    const destino = e?.sala || sala;
    if (est.sala === destino && e) return alvoItem(e);
    const volta = passoPara(est, destino);
    if (volta) return { ...passagem(est, est.sala, volta), dica: "Volte a " + destino + ": recolha " + (item === "prata" ? "a prata." : "a matéria negra.") };
  }
  const prox = rota[i + 1];
  if (!prox) {
    const g = m.portoes.find(p => p.k === "saida");
    return objetivo(est) || { ...ponto(g), dica: "Saia do Laboratório pela direita." };
  }
  const k = chave(est.sala, prox);
  const arena = Object.entries(ARENAS).find(([c, a]) => a.telas.includes(est.sala) && !f[c]);
  if (motivoFechado(k, est) || arena) { const o = objetivo(est); if (o) return o; }
  const porta = est.entidades.find(e => e.tipo === "porta" && e.fase === "fechada" && e.sala === est.sala);
  if (porta) {
    const ch = est.entidades.find(e => e.item === "chave" && !e.morta && e.sala === est.sala);
    if (porta.trancada && ch && !est.chaves?.has(est.sala)) return alvoItem(ch);
    return { x: porta.x, y: porta.y - 20, dica: "Aproxime-se da porta e pressione Ação (X)." };
  }
  return passagem(est, est.sala, prox);
}

// Busca pelas salas ligadas e abertas, sem teleportar.
function passoPara(est, destino) {
  const fila = [[est.sala, null]], vistos = new Set([est.sala]);
  while (fila.length) {
    const [s, primeiro] = fila.shift();
    if (s === destino) return primeiro;
    for (const lado of ["L", "R", "U", "D"]) {
      const v = vizinha(s, lado);
      if (!v || vistos.has(v) || !est.mundo.ligada(s, v) || motivoFechado(chave(s, v), est)) continue;
      vistos.add(v); fila.push([v, primeiro || v]);
    }
  }
  return null;
}

const DICAS_ITEM = {
  "materia-negra": "Recolha a matéria negra. Leve à válvula em D4.",
  prata: "Recolha a prata. Leve à máquina Rubedo em D2.",
  anel: "Recolha o anel de prata para liberar a subida.",
  pedra: "Recolha a pedra filosofal e siga à saída.",
  chave: "Pegue a chave; depois use Ação na porta.",
  "elixir-solar": "Elixir solar: recupera 2 pontos de vida.",
  jupiter: "Júpiter: recupera 1 ponto de vida.",
  mercurio: "Mercúrio: aumenta a velocidade por 8 s.",
  marte: "Marte: dobra o dano por 8 s.",
  lunar: "Essência lunar: protege por 6 s.",
  antidoto: "Antídoto: cura o envenenamento.",
  enxofre: "Enxofre: tiros em arco que explodem.",
  quintessencia: "Quintessência: arcos atravessam inimigos.",
};
const alvoItem = e => ({ x: e.x, y: e.y - 5, dica: DICAS_ITEM[e.item] });

// Dica secundária quando perto de um item ou comando útil.
export function dicaProxima(est) {
  const h = est.heroi;
  const e = est.entidades.filter(e => !e.morta && !e.escondido && e.sala === est.sala &&
    (e.tipo === "alavanca" || e.tipo === "valvula" || e.tipo === "frasco-veneno" || e.tipo === "garrafa" || e.tipo === "item") &&
    Math.abs(e.x - h.x - h.w / 2) < 85 && Math.abs(e.y - h.y - h.h / 2) < 85)
    .sort((a,b) => Math.hypot(a.x-h.x,a.y-h.y) - Math.hypot(b.x-h.x,b.y-h.y))[0];
  if (e?.tipo === "alavanca") {
    const nomes = [...new Set(est.entidades.filter(m => m.sala === e.sala && MAQUINAS_CONTROLAVEIS.has(m.tipo) && !m.morta && m.fase !== "quebrado").map(m => ({ caldeirao:"caldeirão", atanor:"atanor", prensa:"prensas" }[m.tipo] || m.tipo)))].join(", ");
    return e.ligada ? "Máquinas paradas: " + Math.ceil(e.t) + " s." : nomes ? "Ação (X): desliga " + nomes + " por " + est.aj.maquinas.desligada_s + " s." : null;
  }
  if (e?.tipo === "valvula") {
    if (e.id === "TV1") return est.flags.albedo ? "Albedo ativo: plataformas de vapor liberadas." : "Ação (X): liga Albedo com a matéria negra.";
    if (["TV3","TV4"].includes(e.id)) return "Ação (X): o vapor revela Bael invisível.";
    if (["TV6","TV7"].includes(e.id)) return "Ação (X): dissipa o hálito de Astarot.";
  }
  if (e?.tipo === "frasco-veneno") return "Ação (X): recolhe veneno como arma temporária.";
  if (e?.tipo === "garrafa") return "Ação (X): apanhe a garrafa; use Ação de novo.";
  return e?.tipo === "item" ? DICAS_ITEM[e.item] : null;
}

const ponto = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

function passagem(est, a, b) {
  const m = est.mundo, k = chave(a, b);
  if (a[0] === b[0]) {   // escada entre andares
    const e = m.escadas[k];
    return { x: e.col * T + T / 2, y: e.topo + (+b.slice(1) > +a.slice(1) ? T : -T), dica: (+b.slice(1) > +a.slice(1) ? "Desça" : "Suba") + " pela escada até " + b + "." };
  }
  const xa = Math.max(origem(a).x, origem(b).x);
  return { x: xa, y: origem(a).y + (VAO[0] + VAO[1] + 1) / 2 * T, dica: "Siga para " + b + " pela " + (b[0] > a[0] ? "direita." : "esquerda.") };
}

function objetivo(est) {
  const vivo = e => !e.morta && e.sala === est.sala;
  const arena = est.mundo.salas[est.sala]?.arena;   // o chefe da arena pode estar na outra tela dela
  const chefe = est.entidades.find(e => e.chefe && !e.morta && (e.sala === est.sala || (arena && e.chefe === arena && !est.flags[arena])));
  if (chefe) return { x: chefe.x, y: chefe.y - (chefe.h || 20) / 2, dica: ({ sapo: "Sapo: atire na garganta inchada; garrafas atordoam.", bael: "Bael: use a válvula quando ficar invisível.", astarot: "Astarot: use válvulas para dissipar o hálito." })[chefe.chefe] };
  const IMPORTANTES = ["materia-negra", "prata", "anel", "pedra", "chave"];
  const item = est.entidades.find(e => e.tipo === "item" && !e.escondido && IMPORTANTES.includes(e.item) && vivo(e) && !(e.item === "anel" && est.flags.anel) && !(e.item === "pedra" && est.flags.pedra));
  if (item) return alvoItem(item);
  const f = est.flags;
  const maq = est.entidades.find(e => vivo(e) && ((e.id === "TV1" && !f.albedo) || (e.id === "M2" && !f.rubedo)));
  if (maq) return { x: maq.x, y: maq.y - 8, dica: maq.id === "M2" ? "Rubedo: use Ação (X) na máquina com prata e matéria negra." : "Albedo: use Ação (X) na válvula com matéria negra." };
  return null;
}

// Comandos que já podem produzir um efeito real. Também funciona fora do debug.
export function comandosProntos(est) {
  const f = est.flags;
  return est.entidades.filter(e => {
    if (e.morta || e.sala !== est.sala) return false;
    if (e.id === "TV1") return f.materia && !f.albedo;
    if (e.id === "M2") return f.materia && f.prata && !f.rubedo;
    if (e.tipo === "porta") return e.fase === "fechada" && (!e.trancada || est.chaves?.has(e.sala));
    if (e.tipo === "alavanca") return !e.ligada && est.entidades.some(m => m.sala === e.sala && MAQUINAS_CONTROLAVEIS.has(m.tipo) && !m.morta && m.fase !== "quebrado");
    if (["TV3","TV4"].includes(e.id)) return est.entidades.some(c => c.chefe === "bael" && !c.morta && c.invisivel > 0);
    if (["TV6","TV7"].includes(e.id)) return est.perigos.some(p => p.tipo === "halito" && !p.morto);
    return false;
  });
}

// ---------- nomes (opção 4) ----------
// Rótulo de cada elemento: nome da planta (com o id do marcador, para achar no mapa) ou o tipo; ponto de ancoragem acima dele.
const ID_CURTO = /^[A-Za-z]+\d+$/;
export function rotulos(est) {
  const lista = [], h = est.heroi;
  if (!h.morto) lista.push({ texto: (est.heroiNome || "Abramelin") + " (herói)", x: h.x + h.w / 2, y: h.y, heroi: true });
  for (const e of est.entidades) {
    if (e.morta || e.escondido || e.oculto) continue;
    let texto = e.nome && e.nome !== e.tipo ? e.nome : (e.item || e.tipo);
    if (e.id && ID_CURTO.test(e.id)) texto += " · " + e.id;
    lista.push({ texto, x: e.movel ? e.x + e.w / 2 : e.x, y: e.movel ? e.y : e.y - (e.h || 0) });
  }
  for (const p of est.perigos) if (!p.morto) lista.push({ texto: p.sub ? p.tipo + " " + p.sub : p.tipo, x: p.x, y: p.y - (p.h || 0), perigo: true });
  return lista.concat(rotulosCenario(est), rotulosDecoracao(est));
}

// Cenário que faz parte do jogo: um rótulo por trecho contínuo do mesmo bloco, dentro da tela visível.
const NOMES_BLOCO = { [B.CAIXOTE]: "caixote", [B.TABUA]: "tábua", [B.VIGA]: "viga", [B.PRATELEIRA]: "prateleira", [B.TUBO]: "tubo",
  [B.ESCADA]: "escada", [B.ACIDO]: "ácido", [B.VAPOR]: "vapor", [B.ESTANTE]: "estante", [B.LIVROS]: "livros" };
export function rotulosCenario(est) {
  const m = est.mundo, c = est.cam || { x: 0, y: 0 };
  const c0 = Math.floor(c.x / T), c1 = Math.ceil((c.x + (est.vistaW || TELA_W)) / T), l0 = Math.floor(c.y / T), l1 = Math.ceil((c.y + (est.vistaH || TELA_H)) / T);
  const visto = new Set(), lista = [];
  for (let l = l0; l < l1; l++) for (let k = c0; k < c1; k++) {
    const b = m.bloco(k, l), nome = NOMES_BLOCO[b];
    if (!nome || visto.has(k + "," + l)) continue;
    // preenche o trecho ligado (4 vizinhos) do mesmo bloco, sem sair da área visível
    const fila = [[k, l]]; visto.add(k + "," + l);
    let xmin = k, xmax = k, ymin = l;
    while (fila.length) {
      const [a, d] = fila.pop();
      xmin = Math.min(xmin, a); xmax = Math.max(xmax, a); ymin = Math.min(ymin, d);
      for (const [da, dd] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const na = a + da, nd = d + dd, kk = na + "," + nd;
        if (na < c0 || na >= c1 || nd < l0 || nd >= l1 || visto.has(kk) || m.bloco(na, nd) !== b) continue;
        visto.add(kk); fila.push([na, nd]);
      }
    }
    lista.push({ texto: nome, x: (xmin + xmax + 1) / 2 * T, y: ymin * T, cenario: true });
    if (b === B.PRATELEIRA) lista.push({ texto: "livros e enfeites", x: (xmin + xmax + 1) / 2 * T, y: ymin * T - 10, decoracao: true });   // pintados sobre a tábua, sem colisão
  }
  return lista;
}

// Decoração de manuscritos (fundo, sem colisão), dentro da visão.
function rotulosDecoracao(est) {
  const c = est.cam || { x: 0, y: 0 }, w = est.vistaW || TELA_W;
  return decoracoes(est).filter(d => d.x > c.x - 40 && d.x < c.x + w + 40 && d.y > c.y - 60 && d.y < c.y + (est.vistaH || TELA_H))
    .map(d => ({ ...d, decoracao: true }));
}

// ---------- troca de sala ----------
export function irParaSala(est, destino, prepararAte) {
  const de = est.sala;
  prepararAte(est, destino, de);
}

// clique na tela (coordenadas 320×240): devolve true se o painel ou uma seta usou o clique
export function cliqueDebug(est, x, y, prepararAte) {
  const d = est.debug;
  if (!d?.ativo) return false;
  if (!d.toque) for (let i = 0; i < OPCOES.length; i++) if (dentro(linhaOpcao(i), x, y)) { alternar(est, i); return true; }
  if (d.telas) {
    for (const s of saidas(est)) if (dentro(retSeta(s.lado, d.folga, est.vistaW || TELA_W, est.vistaH || TELA_H), x, y)) { irParaSala(est, s.destino, prepararAte); return true; }
    for (const id of Object.keys(est.mundo.salas)) if (id !== est.sala && dentro(retSalaMapa(id, d), x, y)) { prepararAte(est, id); return true; }
  }
  return false;
}

export function alternar(est, i) {
  const o = OPCOES[i]; if (!o || !est.debug) return;
  est.debug[o.k] = !est.debug[o.k];
  if (o.k === "invulneravel" && est.debug.invulneravel) est.heroi.envenenado = 0;
}
