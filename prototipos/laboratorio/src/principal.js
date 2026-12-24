// Liga o jogo ao navegador: carrega planta, mapas, ajustes, textos, paleta, sons e artes; lê teclado e toque; roda o laço.

import { criarJogo, passo, prepararAte, PASSO } from "./jogo.js";
import { TELA_W, TELA_H } from "./mundo.js";
import { juntarTextos } from "./ajustes.js";
import { carregarRecursos, criarDesenho } from "./desenho.js";

const ui = id => document.getElementById(id);
const json = url => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);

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

async function iniciar() {
  const [planta, telas, ajustes, textosExt, paletaDados, rec] = await Promise.all([
    json("../../docs/levels/laboratorio-layout-v1.json"), json("dados/telas.json"), json("dados/ajustes.json"), json("dados/textos.json"),
    json("dados/paleta.json"), carregarRecursos(),
  ]);
  if (!planta || !telas) { ui("mensagem").textContent = "Não consegui ler a planta. Abra pela página do GitHub ou por um servidor local."; return; }
  const textos = juntarTextos(textosExt);
  let som = { ligar() {}, tocar() {}, ambiente() {}, volume() {} };
  try { const m = await import("./som.js"); som = m.criarSom(); } catch { /* sem som */ }
  const paleta = criarPaleta(paletaDados);
  let usarPaleta = !!paleta;

  const novo = id => { const e = criarJogo(planta, ajustes, telas); if (id && id !== "A3") prepararAte(e, id); return e; };
  const salaPedida = new URLSearchParams(location.search).get("sala");
  let est = novo(planta.route.includes(salaPedida) ? salaPedida : null);
  ui("fontes").textContent = `Mapas: dados/telas.json · Ajustes: ${ajustes ? "dados/ajustes.json" : "provisórios"} · Paleta: ${paleta ? paleta.n + " cores (Q alterna)" : "sem paleta"}`;
  const cv = ui("tela"), cx = cv.getContext("2d", { willReadFrequently: true }), desenhar = criarDesenho(cx, rec);

  for (const id of planta.route) {
    const o = document.createElement("option"); o.value = id;
    o.textContent = `${id} · ${planta.rooms.find(r => r.id === id).title}`; ui("sala").append(o);
  }
  if (salaPedida) ui("sala").value = salaPedida;
  ui("sala").addEventListener("change", () => { est = novo(ui("sala").value); ui("sala").blur(); });

  // escala inteira do canvas; Alt+Enter alterna a tela cheia
  const moldura = ui("moldura");
  function ajustarEscala() {
    const cheia = document.fullscreenElement === moldura;
    const w = cheia ? innerWidth : moldura.parentElement.clientWidth, h = cheia ? innerHeight : innerHeight * 0.8;
    const k = Math.max(1, Math.floor(Math.min(w / TELA_W, h / TELA_H)));
    cv.style.width = TELA_W * k + "px"; cv.style.height = TELA_H * k + "px";
  }
  addEventListener("resize", ajustarEscala); document.addEventListener("fullscreenchange", ajustarEscala); ajustarEscala();
  const telaCheia = () => { const p = document.fullscreenElement ? document.exitFullscreen() : moldura.requestFullscreen?.(); p?.catch?.(() => {}); };

  const teclas = {};
  const mapa = { ArrowLeft: "esq", KeyA: "esq", ArrowRight: "dir", KeyD: "dir", ArrowUp: "cima", KeyW: "cima", ArrowDown: "baixo", KeyS: "baixo",
                 Space: "pulo", KeyZ: "pulo", KeyK: "pulo", KeyX: "ataque", KeyJ: "ataque", KeyC: "ataque", KeyE: "ataque", ControlLeft: "ataque" };
  let somLigado = false, pausado = false;
  const primeiroGesto = () => { if (!somLigado) { somLigado = true; som.ligar(); som.ambiente(null); } };
  addEventListener("keydown", e => {
    if (e.target.tagName === "SELECT") return;
    if (e.code === "Enter" && e.altKey) { e.preventDefault(); telaCheia(); return; }
    if (e.code === "KeyR") { est = novo(null); ui("sala").value = "A3"; return; }
    if (e.code === "KeyP") { pausado = !pausado; return; }
    if (e.code === "KeyQ" && paleta) { usarPaleta = !usarPaleta; return; }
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
