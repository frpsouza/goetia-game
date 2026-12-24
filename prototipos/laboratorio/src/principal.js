// Liga o jogo ao navegador: carrega planta, ajustes, textos, sons e artes; lê teclado e toque; roda o laço.

import { criarJogo, passo, prepararAte, PASSO } from "./jogo.js";
import { juntarTextos } from "./ajustes.js";
import { carregarRecursos, criarDesenho } from "./desenho.js";

const ui = id => document.getElementById(id);
const json = url => fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);

async function iniciar() {
  const [planta, ajustes, textosExt, rec] = await Promise.all([
    json("../../docs/levels/laboratorio-layout-v1.json"), json("dados/ajustes.json"), json("dados/textos.json"), carregarRecursos(),
  ]);
  if (!planta) { ui("mensagem").textContent = "Não consegui ler a planta. Abra pela página do GitHub ou por um servidor local."; return; }
  const textos = juntarTextos(textosExt);
  // Sons: módulo do ChatGPT (TAREFA-001), se existir; sem ele, silêncio.
  let som = { ligar() {}, tocar() {}, ambiente() {}, volume() {} };
  try { const m = await import("./som.js"); som = m.criarSom(); } catch { /* ainda não entregue */ }

  let est = criarJogo(planta, ajustes);
  const salaPedida = new URLSearchParams(location.search).get("sala");
  if (salaPedida && planta.route.includes(salaPedida)) prepararAte(est, salaPedida);
  ui("fontes").textContent = `Ajustes: ${ajustes ? "dados/ajustes.json" : "provisórios"} · Textos: ${textosExt ? "dados/textos.json" : "provisórios"}`;
  const cv = ui("tela"), cx = cv.getContext("2d"), desenhar = criarDesenho(cx, rec);

  // menu para começar em qualquer tela
  for (const id of planta.route) {
    const o = document.createElement("option"); o.value = id;
    o.textContent = `${id} · ${planta.rooms.find(r => r.id === id).title}`; ui("sala").append(o);
  }
  if (salaPedida) ui("sala").value = salaPedida;
  ui("sala").addEventListener("change", () => { est = criarJogo(planta, ajustes); prepararAte(est, ui("sala").value); ui("sala").blur(); });

  const teclas = {};
  const mapa = { ArrowLeft: "esq", KeyA: "esq", ArrowRight: "dir", KeyD: "dir", ArrowUp: "cima", KeyW: "cima", ArrowDown: "baixo", KeyS: "baixo",
                 Space: "pulo", KeyZ: "pulo", KeyX: "ataque", KeyJ: "ataque", KeyK: "pulo", ControlLeft: "ataque" };
  let somLigado = false;
  const primeiroGesto = () => { if (!somLigado) { somLigado = true; som.ligar(); } };
  addEventListener("keydown", e => {
    if (e.target.tagName === "SELECT") return;
    if (e.code === "KeyR") { est = criarJogo(planta, ajustes); ui("sala").value = "A3"; return; }   // recomeça do início; o seletor acompanha
    if (e.code === "KeyP") { pausado = !pausado; return; }
    const k = mapa[e.code]; if (!k) return;
    e.preventDefault(); primeiroGesto(); teclas[k] = true;
  });
  addEventListener("keyup", e => { const k = mapa[e.code]; if (k) teclas[k] = false; });
  for (const b of document.querySelectorAll(".toque button")) {
    const k = b.dataset.k;
    b.addEventListener("pointerdown", e => { e.preventDefault(); primeiroGesto(); b.setPointerCapture(e.pointerId); teclas[k] = true; });
    for (const ev of ["pointerup", "pointercancel"]) b.addEventListener(ev, () => { teclas[k] = false; });
  }

  // mensagens: uma por vez, cada uma por 2,8 s
  const fila = []; let tMsg = 0;
  function mensagens(dt) {
    for (const ev of est.eventos) {
      if (ev.tipo === "som") som.tocar(ev.nome);
      else if (ev.tipo === "texto" && textos[ev.chave] && fila[fila.length - 1] !== textos[ev.chave] && fila.length < 4) fila.push(textos[ev.chave]);
    }
    est.eventos.length = 0;
    tMsg -= dt;
    if (tMsg <= 0) { const m = fila.shift(); ui("mensagem").textContent = m || ""; tMsg = m ? 2.8 : 0; }
  }

  let pausado = false, antes = performance.now(), sobra = 0, estagio = null;
  function quadro(t) {
    const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
    if (!pausado) { sobra += dt; while (sobra >= PASSO) { passo(est, teclas); sobra -= PASSO; } }
    const e = est.flags.rubedo ? "rubedo" : est.flags.albedo ? "albedo" : "nigredo";
    if (e !== estagio) { estagio = e; som.ambiente(e); }
    mensagens(dt);
    desenhar(est);
    if (pausado) { cx.fillStyle = "rgba(0,0,0,.5)"; cx.fillRect(0, 0, 640, 360); cx.fillStyle = "#fff"; cx.font = "bold 20px Georgia"; cx.textAlign = "center"; cx.fillText("Pausa (P)", 320, 180); }
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);
}

iniciar();
