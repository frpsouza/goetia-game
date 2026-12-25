// Modo debug (pedido do autor, 24/12/2026): tecla 0 liga e desliga; um painel com três opções.
// 1 caminho: seta indicando para onde seguir; 2 invulnerável; 3 trocar de sala: setas nas saídas, clique pula de sala.
// Lógica sem DOM: principal.js lê teclado e mouse, desenho.js desenha com o mesmo leiaute daqui.

import { T, TELA_W, TELA_H, VAO, ARENAS, LETRAS, B, chave, origem, vizinha, motivoFechado } from "./mundo.js";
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
  const prox = rota[i + 1];
  if (!prox) {   // última sala: a saída do mundo
    const g = m.portoes.find(p => p.k === "saida");
    return motivoFechado("saida", est) ? objetivo(est) || ponto(g) : ponto(g);
  }
  const k = chave(est.sala, prox);
  // na arena o portão de entrada fecha; o que conta é vencer o chefe
  const arena = Object.entries(ARENAS).find(([c, a]) => a.telas.includes(est.sala) && !est.flags[c]);
  if (motivoFechado(k, est) || arena) { const o = objetivo(est); if (o) return o; }
  // porta trancada na sala e a chave ainda no chão: primeiro a chave
  const chaveAqui = est.entidades.find(e => e.item === "chave" && !e.morta && e.sala === est.sala);
  if (chaveAqui && est.entidades.some(e => e.tipo === "porta" && e.trancada && e.fase === "fechada" && e.sala === est.sala)) return { x: chaveAqui.x, y: chaveAqui.y - 5 };
  return passagem(est, est.sala, prox);
}

const ponto = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

function passagem(est, a, b) {
  const m = est.mundo, k = chave(a, b);
  if (a[0] === b[0]) {   // escada entre andares
    const e = m.escadas[k];
    return { x: e.col * T + T / 2, y: e.topo + (+b.slice(1) > +a.slice(1) ? T : -T) };
  }
  const xa = Math.max(origem(a).x, origem(b).x);
  return { x: xa, y: origem(a).y + (VAO[0] + VAO[1] + 1) / 2 * T };
}

function objetivo(est) {
  const vivo = e => !e.morta && e.sala === est.sala;
  const arena = est.mundo.salas[est.sala]?.arena;   // o chefe da arena pode estar na outra tela dela
  const chefe = est.entidades.find(e => e.chefe && !e.morta && (e.sala === est.sala || (arena && e.chefe === arena && !est.flags[arena])));
  if (chefe) return { x: chefe.x, y: chefe.y - (chefe.h || 20) / 2 };
  const IMPORTANTES = ["materia-negra", "prata", "anel", "pedra", "chave"];
  const item = est.entidades.find(e => e.tipo === "item" && !e.escondido && IMPORTANTES.includes(e.item) && vivo(e));
  if (item) return { x: item.x, y: item.y - 5 };
  const f = est.flags;
  const maq = est.entidades.find(e => vivo(e) && ((e.id === "TV1" && !f.albedo) || (e.id === "M2" && !f.rubedo)));
  if (maq) return { x: maq.x, y: maq.y - 8 };
  return null;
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
