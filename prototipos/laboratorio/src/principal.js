// Liga o jogo ao navegador (index.html e jogar.html): carrega planta, mapas, ajustes, textos, paleta, sons e artes; lê teclado e toque; roda o laço.

import { criarJogo, passo, prepararAte, PASSO } from "./jogo.js";
import { TELA_W, TELA_H } from "./mundo.js";
import { juntarTextos } from "./ajustes.js";
import { carregarRecursos, criarDesenho, HEROIS } from "./desenho.js";
import { novoDebug, alternar, cliqueDebug, OPCOES } from "./depurar.js";

const ui = id => document.getElementById(id);
const EMB = globalThis.LAB_ARQUIVOS;
const json = url => EMB ? Promise.resolve(EMB[url] ?? null) : fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);

// Decisão do autor: só efeitos de tiros, pulos e ataques. Cada evento do jogo vira um dos sete sons (TAREFA-006).
const SOM = {
  tiro: "tiro", pulo: "pulo", aterrissa: "aterrissa", acerto: "acerto", dano: "dano",
  fogo: "tiro-inimigo", fumaca: "tiro-inimigo", onda: "tiro-inimigo", veneno: "tiro-inimigo",
  ataque: "ataque-inimigo",
};

// Paleta de 256 cores (TAREFA-005): cada quadro é levado à cor mais próxima por uma tabela de 15 bits.
function criarPaleta(dados) {
  const cores = (dados?.cores || []).slice(1).map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
  if (cores.length < 16) return null;
  const tab = new Uint32Array(32768);
  for (let i = 0; i < 32768; i++) {
    const r = ((i >> 10) & 31) * 8.226, g = ((i >> 5) & 31) * 8.226, b = (i & 31) * 8.226;
    let m = 0, d = 1e9;
    for (let k = 0; k < cores.length; k++) { const c = cores[k], e = (c[0] - r) ** 2 * 3 + (c[1] - g) ** 2 * 4 + (c[2] - b) ** 2 * 2; if (e < d) { d = e; m = k; } }
    const c = cores[m]; tab[i] = 0xff000000 | (c[2] << 16) | (c[1] << 8) | c[0];
  }
  return { tab, n: cores.length + 1 };
}
function aplicarPaleta(cx, p) {
  const img = cx.getImageData(0, 0, TELA_W, TELA_H), px = new Uint32Array(img.data.buffer);
  for (let i = 0; i < px.length; i++) { const v = px[i]; px[i] = p.tab[((v & 0xf8) << 7) | ((v >> 6) & 0x3e0) | ((v >> 19) & 31)]; }
  cx.putImageData(img, 0, 0);
}

const heroiPedido = HEROIS[new URLSearchParams(location.search).get("heroi")] ? new URLSearchParams(location.search).get("heroi") : "abramelin";   // ?heroi=maria

async function iniciar() {
  const [planta, telas, ajustes, textosExt, paletaDados, rec] = await Promise.all([
    json("../../docs/levels/laboratorio-layout-v1.json"), json("dados/telas.json"), json("dados/ajustes.json"), json("dados/textos.json"),
    json("dados/paleta.json"), carregarRecursos(heroiPedido),
  ]);
  if (!planta || !telas) { ui("mensagem").textContent = "Não consegui ler os mapas. Abra jogar.html (funciona com dois cliques) ou a página do GitHub."; return; }
  const textos = juntarTextos(textosExt);
  let som = { ligar() {}, tocar() {}, ambiente() {}, volume() {} };
  try { const m = await import("./som.js"); som = m.criarSom(); } catch { /* sem som */ }
  const paleta = criarPaleta(paletaDados);
  let usarPaleta = !!paleta;

  const debug = novoDebug();   // o modo debug sobrevive ao R (recomeçar); ?debug na URL já começa com ele ligado
  const pedidoDebug = new URLSearchParams(location.search).get("debug");   // ?debug liga 1 e 3; ?debug=24 liga as opções 2 e 4
  if (pedidoDebug !== null) {
    debug.ativo = true;
    const nums = (pedidoDebug.match(/[1-9]/g) || ["1", "3"]).map(Number);
    OPCOES.forEach((o, i) => { debug[o.k] = nums.includes(i + 1); });
  }
  const novo = id => { const e = criarJogo(planta, ajustes, telas); e.debug = debug; e.heroiNome = HEROIS[heroiPedido]; if (id && id !== "A3") prepararAte(e, id); return e; };
  const salaPedida = new URLSearchParams(location.search).get("sala");
  let est = novo(planta.route.includes(salaPedida) ? salaPedida : null);
  const cv = ui("tela"), cx = cv.getContext("2d", { willReadFrequently: true }), desenhar = criarDesenho(cx, rec);
  ui("mensagem").textContent = "";

  // escala inteira do canvas; Alt+Enter alterna a tela cheia
  const moldura = ui("moldura");
  function ajustarEscala() {
    const cheia = document.fullscreenElement === moldura;
    const w = cheia ? innerWidth : moldura.clientWidth, h = cheia ? innerHeight : moldura.clientHeight;
    const k = Math.max(1, Math.floor(Math.min(w / TELA_W, h / TELA_H)));
    cv.style.width = TELA_W * k + "px"; cv.style.height = TELA_H * k + "px";
  }
  addEventListener("resize", ajustarEscala); document.addEventListener("fullscreenchange", ajustarEscala); ajustarEscala();
  const telaCheia = () => { const p = document.fullscreenElement ? document.exitFullscreen() : moldura.requestFullscreen?.(); p?.catch?.(() => {}); };

  const teclas = {};
  const mapa = { ArrowLeft: "esq", KeyA: "esq", ArrowRight: "dir", KeyD: "dir", ArrowUp: "cima", KeyW: "cima", ArrowDown: "baixo", KeyS: "baixo",
                 Space: "pulo", KeyZ: "pulo", KeyK: "pulo", KeyX: "ataque", KeyJ: "ataque", KeyC: "ataque", KeyE: "ataque" };
  let somLigado = false, pausado = false;
  const primeiroGesto = () => { if (!somLigado) { somLigado = true; som.ligar(); som.ambiente(null); } };
  addEventListener("keydown", e => {
    if (e.target.tagName === "SELECT") return;
    if (e.code === "Enter" && e.altKey) { e.preventDefault(); telaCheia(); return; }
    if (e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;   // Ctrl, Shift e Alt não jogam: ficam para os atalhos do navegador
    if (e.code === "KeyF") { telaCheia(); return; }
    if (e.code === "KeyR") { est = novo(null); return; }
    if (e.code === "KeyP") { pausado = !pausado; return; }
    if (e.code === "KeyQ" && paleta) { usarPaleta = !usarPaleta; return; }
    if (e.code === "Digit0" || e.code === "Numpad0") { debug.ativo = !debug.ativo; return; }
    const op = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code];
    if (debug.ativo && op !== undefined) { alternar(est, op); return; }
    const k = mapa[e.code]; if (!k) return;
    e.preventDefault(); primeiroGesto(); teclas[k] = true;
  });
  addEventListener("keyup", e => { const k = mapa[e.code]; if (k) teclas[k] = false; });
  for (const b of document.querySelectorAll(".toque button[data-k]")) {
    const k = b.dataset.k;
    b.addEventListener("pointerdown", e => { e.preventDefault(); primeiroGesto(); b.setPointerCapture(e.pointerId); teclas[k] = true; });
    for (const ev of ["pointerup", "pointercancel"]) b.addEventListener(ev, () => { teclas[k] = false; });
  }
  ui("cheia")?.addEventListener("click", telaCheia);
  // cliques no painel e nas setas do modo debug, convertidos para a tela de 320×240
  cv.addEventListener("pointerdown", e => {
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) * TELA_W / r.width, y = (e.clientY - r.top) * TELA_H / r.height;
    if (cliqueDebug(est, x, y, prepararAte)) e.preventDefault();
  });

  const fila = []; let tMsg = 0;
  function mensagens(dt) {
    for (const ev of est.eventos) {
      if (ev.tipo === "som") { const n = SOM[ev.nome]; if (n) som.tocar(n); }
      else if (ev.tipo === "texto" && textos[ev.chave] && !fila.includes(textos[ev.chave]) && fila.length < 4) fila.push(textos[ev.chave]);
    }
    est.eventos.length = 0;
    tMsg -= dt;
    if (tMsg <= 0) { const m = fila.shift(); ui("mensagem").textContent = m || ""; tMsg = m ? 2.6 : 0; }
  }

  let antes = performance.now(), sobra = 0;
  function quadro(t) {
    const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
    if (!pausado) { sobra += dt; while (sobra >= PASSO) { passo(est, teclas); sobra -= PASSO; } }
    mensagens(dt);
    desenhar(est);
    if (pausado) { cx.fillStyle = "rgba(0,0,0,.5)"; cx.fillRect(0, 0, TELA_W, TELA_H); cx.fillStyle = "#fff"; cx.font = "bold 12px Georgia"; cx.textAlign = "center"; cx.fillText("Pausa (P)", TELA_W / 2, TELA_H / 2); }
    if (usarPaleta) aplicarPaleta(cx, paleta);
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}

iniciar();
