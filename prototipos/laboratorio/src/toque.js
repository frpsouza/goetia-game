// Controles de toque: joystick à esquerda, Ação e Salto à direita, na parte de baixo da tela.
// As contas (direcoes, leiaute, criarTeclas) não usam DOM e têm teste; ligarToque liga as contas à página.

import { TELA_W, TELA_H } from "./mundo.js";

// ---------- joystick: do deslocamento do dedo para as quatro direções ----------
export const ZONA_MORTA = 11, RAIO = 46;
// Ângulo medido a partir da horizontal. Até 45° só anda: o polegar treme, e um ↓ sem querer agacha e para o herói.
// De 45° a 65° valem as duas direções; acima disso, só escada ou agachar. A folga evita piscar na divisa.
const VERTICAL = 45, HORIZONTAL = 65, FOLGA = 6;

export function direcoes(dx, dy, antes = {}) {
  const r = { esq: false, dir: false, cima: false, baixo: false };
  const parado = !(antes.esq || antes.dir || antes.cima || antes.baixo);
  if (Math.hypot(dx, dy) < (parado ? ZONA_MORTA : ZONA_MORTA - 3)) return r;
  const ang = Math.atan2(Math.abs(dy), Math.abs(dx)) * 180 / Math.PI;
  const eraV = antes.cima || antes.baixo, eraH = antes.esq || antes.dir;
  if (ang < HORIZONTAL + (eraH ? FOLGA : 0)) r[dx < 0 ? "esq" : "dir"] = true;
  if (ang > VERTICAL - (eraV ? FOLGA : 0)) r[dy < 0 ? "cima" : "baixo"] = true;
  return r;
}

// ---------- teclas: um toque mais curto que um quadro ainda chega ao jogo ----------
export function criarTeclas() {
  const teclas = {}, novas = new Set(), soltas = new Set();
  return {
    teclas,
    apertar(k) { if (!teclas[k]) novas.add(k); soltas.delete(k); teclas[k] = true; },
    soltar(k) { if (novas.has(k)) soltas.add(k); else teclas[k] = false; },
    lidas() { novas.clear(); for (const k of soltas) teclas[k] = false; soltas.clear(); },   // chamar depois de passo()
    limpar() { for (const k of Object.keys(teclas)) teclas[k] = false; novas.clear(); soltas.clear(); },
  };
}

// ---------- leiaute: onde fica o jogo e onde ficam os controles ----------
// w, h: área livre em px de CSS; dpr: pixels físicos por px. Devolve o retângulo do jogo e os centros dos controles.
// Modo zoom: a câmera vê um pedaço menor do mundo e o jogo cresce até 60%. A visão nunca fica menor que ZOOM_MIN × ZOOM_BAIXA.
export const ZOOM_MIN = 208, ZOOM_BAIXA = 180, ZOOM_CRESCE = 1.6;
export function leiaute(w, h, dpr = 1, zoom = false) {
  const emPe = h > w;
  // deitado, o jogo usa a altura toda e deixa margem para os polegares; em pé, sobra a parte de baixo
  const livreW = emPe ? w : w - 176, livreH = emPe ? h - 210 : h;
  const kNormal = Math.min(livreW / TELA_W, livreH / TELA_H), prende = (v, a, b) => Math.max(a, Math.min(b, v));
  // zoom: em pé corta mais os lados; deitado, onde a altura já está toda ocupada, corta em cima e embaixo e a câmera acompanha o herói
  const altoZoom = emPe ? h - 262 : h;   // em pé, deixa livre a fileira de botões pequenos
  const kZoom = Math.max(kNormal, Math.min(kNormal * ZOOM_CRESCE, livreW / ZOOM_MIN, altoZoom / ZOOM_BAIXA));
  const vw = zoom ? prende(2 * Math.floor(livreW / kZoom / 2), ZOOM_MIN, TELA_W) : TELA_W;
  const vh = zoom ? prende(2 * Math.floor(altoZoom / kZoom / 2), ZOOM_BAIXA, TELA_H) : TELA_H;
  let k = zoom ? kZoom : kNormal;
  const inteiro = Math.floor(k * dpr);
  if (inteiro >= 1 && inteiro / (k * dpr) > 0.92) k = inteiro / dpr;   // perto da escala inteira, fica com ela: pixels iguais
  k = Math.max(0.5, k);
  const jw = Math.floor(vw * k * dpr) / dpr, jh = Math.floor(vh * k * dpr) / dpr;
  const x = Math.round((w - jw) / 2 * dpr) / dpr;
  const y = emPe ? Math.max(0, Math.round((h - 250 - jh) / 2 * dpr) / dpr) : Math.round((h - jh) / 2 * dpr) / dpr;
  const pe = emPe ? 26 : 8, yMini = emPe ? Math.min(y + jh + 32, h - 236) : 32;
  // opções do debug: uma fileira logo acima dos controles (em pé) ou entre o joystick e os botões, no rodapé (deitado)
  const topoControles = h - pe - 136;
  const opcoes = emPe ? { x0: 8, x1: w - 8, y: Math.max(yMini + 52, topoControles - 37) } : { x0: Math.max(74, Math.min(96, x / 2)) + 66, x1: w - 180, y: h - 29 };
  opcoes.h = 46; opcoes.w = Math.min(92, (opcoes.x1 - opcoes.x0 - 18) / 4);
  return {
    opcoes, folga: Math.max(0, Math.ceil((y + jh - (opcoes.y - 25)) / k)),
    emPe, k, vw, vh, jogo: { x, y, w: jw, h: jh },
    base: { x: emPe ? Math.min(92, w * 0.24 - 6) : Math.max(74, Math.min(96, x / 2)), y: h - pe - 72 },
    ataque: { x: w - 136, y: h - pe - 50 },
    pulo: { x: w - 54, y: h - pe - 96 },
    pausa: { x: w - 32, y: yMini }, debug: { x: 32, y: yMini }, zoom: emPe ? { x: 88, y: yMini } : { x: 32, y: yMini + 54 },
    reiniciar: emPe ? { x: w - 88, y: yMini } : { x: w - 32, y: yMini + 54 },   // vizinho da pausa; o debug fica no outro canto
  };
}

// ---------- página ----------
// opcoes: { entrada, gesto(), clicar(clientX, clientY) → true se o modo debug usou o toque, pausar(), debug(), opcao(i), reiniciar() }
export function ligarToque({ entrada, gesto, clicar, pausar, debug, opcao, reiniciar, zoom }) {
  const ui = id => document.getElementById(id);
  const area = ui("controles"), base = ui("base"), bola = ui("bola"), bPausa = ui("pausar"), bDebug = ui("b-debug"), bReiniciar = ui("b-reiniciar"), bZoom = ui("b-zoom"), fila = ui("opcoes");
  const botoes = { ataque: ui("b-ataque"), pulo: ui("b-pulo") };
  let lei = null, joy = null, dirs = {};
  const dedos = new Map();   // pointerId → botão que ele segura

  const por = (el, p) => { el.style.left = p.x + "px"; el.style.top = p.y + "px"; };
  const local = e => { const r = area.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  function aplicar(novas) {
    for (const k of ["esq", "dir", "cima", "baixo"]) if (!!novas[k] !== !!dirs[k]) (novas[k] ? entrada.apertar : entrada.soltar)(k);
    dirs = novas;
  }
  function moverJoy(p) {
    let dx = p.x - joy.x, dy = p.y - joy.y; const d = Math.hypot(dx, dy);
    if (d > RAIO) {   // o dedo passou da borda: a base vai atrás, e voltar para o outro lado responde na hora
      const s = (d - RAIO) / d; joy.x += dx * s; joy.y += dy * s; dx -= dx * s; dy -= dy * s; por(base, joy);
    }
    bola.style.transform = `translate(${dx}px,${dy}px)`;
    aplicar(direcoes(dx, dy, dirs));
  }
  function soltarJoy() { joy = null; aplicar({}); base.classList.remove("ativo"); bola.style.transform = ""; if (lei) por(base, lei.base); }

  const botaoPerto = p => Math.hypot(p.x - lei.ataque.x, p.y - lei.ataque.y) < Math.hypot(p.x - lei.pulo.x, p.y - lei.pulo.y) ? "ataque" : "pulo";
  function segurar(id, k) {
    const antes = dedos.get(id); if (antes === k) return;
    if (k) dedos.set(id, k); else dedos.delete(id);
    if (antes && ![...dedos.values()].includes(antes)) { entrada.soltar(antes); botoes[antes].classList.remove("ativo"); }
    if (k) { entrada.apertar(k); botoes[k].classList.add("ativo"); }
  }

  area.addEventListener("pointerdown", e => {
    if (!lei || e.target.closest("button")) return;
    e.preventDefault(); gesto();
    if (clicar(e.clientX, e.clientY)) return;
    const p = local(e), r = area.getBoundingClientRect();
    if (p.y < r.height * 0.3) return;
    area.setPointerCapture?.(e.pointerId);
    if (p.x < r.width / 2) {
      if (joy) return;
      // o joystick nasce onde o polegar pousa; perto da posição de descanso, usa a própria base para já valer a direção
      const perto = Math.hypot(p.x - lei.base.x, p.y - lei.base.y) < RAIO;
      joy = { id: e.pointerId, ...(perto ? lei.base : { x: Math.max(RAIO, p.x), y: Math.min(r.height - RAIO, p.y) }) };
      por(base, joy); base.classList.add("ativo"); moverJoy(p);
    } else segurar(e.pointerId, botaoPerto(p));
  });
  area.addEventListener("pointermove", e => {
    if (joy?.id === e.pointerId) moverJoy(local(e));
    else if (dedos.has(e.pointerId)) {   // escorregar de um botão para o outro também vale
      const p = local(e), k = botaoPerto(p), atual = dedos.get(e.pointerId);
      if (k !== atual && Math.hypot(p.x - lei[k].x, p.y - lei[k].y) < 40) segurar(e.pointerId, k);
    }
  });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"]) area.addEventListener(ev, e => {
    if (ev === "pointerup") gesto();   // o iPhone só libera o som quando o dedo levanta
    if (joy?.id === e.pointerId) soltarJoy();
    segurar(e.pointerId, null);
  });
  area.addEventListener("touchstart", e => { if (!e.target.closest("button")) e.preventDefault(); }, { passive: false });   // sem lupa, seleção nem zoom
  document.addEventListener("contextmenu", e => { if (document.body.classList.contains("toque")) e.preventDefault(); });
  bPausa.addEventListener("click", () => { gesto(); pausar(); });
  // reiniciar pede um segundo toque em até 2 s: fica perto do polegar e apaga o progresso da fase
  let prazo = 0;
  const desarmar = () => { clearTimeout(prazo); prazo = 0; bReiniciar.classList.remove("armado"); };
  bReiniciar.addEventListener("click", () => {
    gesto();
    if (prazo) { desarmar(); reiniciar(); return; }
    bReiniciar.classList.add("armado"); prazo = setTimeout(desarmar, 2000);
  });
  bDebug.addEventListener("click", () => { gesto(); debug(); });
  bZoom.addEventListener("click", () => { gesto(); zoom(); });
  [...fila.children].forEach((b, i) => b.addEventListener("click", () => { gesto(); opcao(i); }));

  return {
    // calcula o leiaute e devolve o retângulo do jogo, em px dentro de #controles
    arrumar(comZoom = false) {
      const r = area.getBoundingClientRect();
      lei = leiaute(r.width, r.height, devicePixelRatio || 1, comZoom);
      por(bZoom, lei.zoom); bZoom.setAttribute("aria-pressed", comZoom);
      if (!joy) por(base, lei.base);
      por(botoes.ataque, lei.ataque); por(botoes.pulo, lei.pulo); por(bPausa, lei.pausa); por(bReiniciar, lei.reiniciar); por(bDebug, lei.debug);
      const o = lei.opcoes; Object.assign(fila.style, { left: (o.x0 + o.x1) / 2 + "px", top: o.y + "px" }); fila.style.setProperty("--lb", o.w + "px");
      return { x: r.left + lei.jogo.x, y: r.top + lei.jogo.y, w: lei.jogo.w, h: lei.jogo.h, k: lei.k, folga: lei.folga, vw: lei.vw, vh: lei.vh };
    },
    largar() { soltarJoy(); for (const id of [...dedos.keys()]) segurar(id, null); entrada.limpar(); },
  };
}
