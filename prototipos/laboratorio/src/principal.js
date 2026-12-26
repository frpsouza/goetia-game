// Liga o jogo ao navegador (index.html e jogar.html): carrega planta, mapas, ajustes, textos, paleta, sons e artes; lê teclado e toque; roda o laço.

import { criarJogo, passo, prepararAte, PASSO, centrarCamera } from "./jogo.js";
import { TELA_W, TELA_H } from "./mundo.js";
import { juntarTextos, criarFilaMensagens } from "./ajustes.js";
import { carregarRecursos, criarDesenho, HEROIS, HEROI_PADRAO } from "./desenho.js";
import { criarTeclas, ligarToque } from "./toque.js";
import { ligarControle } from "./controle.js";
import { novoDebug, alternar, cliqueDebug, OPCOES } from "./depurar.js";
import { fotografar, restaurar } from "./salvar.js";

const ui = id => document.getElementById(id);
const EMB = globalThis.LAB_ARQUIVOS;
const json = url => EMB ? Promise.resolve(EMB[url] ?? null) : fetch(url).then(r => (r.ok ? r.json() : null)).catch(() => null);

// Eventos sonoros de movimento, combate e bolhas de ácido.
const SOM = {
  "bolha-solta": "bolha-solta", "bolha-estouro": "bolha-estouro",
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
  const img = cx.getImageData(0, 0, cx.canvas.width, cx.canvas.height), px = new Uint32Array(img.data.buffer);
  for (let i = 0; i < px.length; i++) { const v = px[i]; px[i] = p.tab[((v & 0xf8) << 7) | ((v >> 6) & 0x3e0) | ((v >> 19) & 31)]; }
  cx.putImageData(img, 0, 0);
}

const heroiPedido = HEROIS[new URLSearchParams(location.search).get("heroi")] ? new URLSearchParams(location.search).get("heroi") : HEROI_PADRAO;   // ?heroi=maria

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
  const novo = id => { const e = criarJogo(planta, ajustes, telas); e.debug = debug; e.heroiNome = HEROIS[heroiPedido]; e.toque = document.body.classList.contains("toque"); e.controle = document.body.classList.contains("controle"); e.vistaW = vistaW; e.vistaH = vistaH; if (id && id !== "A3") prepararAte(e, id);
    const arma = new URLSearchParams(location.search).get("arma"); if (["enxofre", "quintessencia", "veneno"].includes(arma)) { e.heroi.arma = arma; e.heroi.armaT = 600; }   // ?arma=enxofre, quintessencia ou veneno, para teste
    return e; };
  const salaPedida = new URLSearchParams(location.search).get("sala");
  let vistaW = TELA_W, vistaH = TELA_H, zoom = false;   // modo zoom do celular, lembrado entre as visitas (?zoom liga para teste)
  try { zoom = !!localStorage.getItem("lab.zoom"); } catch {}
  if (new URLSearchParams(location.search).has("zoom")) zoom = true;
  // ---------- celular ou teclado: o toque liga os controles, uma tecla do jogo os esconde (a não ser em celular) ----------
  const soToque = matchMedia("(pointer:coarse)").matches || new URLSearchParams(location.search).has("toque");   // ?toque testa no computador
  document.body.classList.toggle("toque", soToque);
  const noToque = () => document.body.classList.contains("toque"), noControle = () => document.body.classList.contains("controle");
  let est = novo(planta.route.includes(salaPedida) ? salaPedida : null);
  const cv = ui("tela"), cx = cv.getContext("2d", { willReadFrequently: true }), desenhar = criarDesenho(cx, rec);
  ui("mensagem").textContent = "";

  // escala inteira do canvas; Alt+Enter alterna a tela cheia
  const moldura = ui("moldura");
  // visão: 320 × 240, ou menos no modo zoom do celular (a câmera vê menos do mundo e o jogo cresce)
  function mudarVista(w, h) {
    const mudou = cv.width !== w || cv.height !== h;
    vistaW = est.vistaW = w; vistaH = est.vistaH = h;
    if (mudou) { cv.width = w; cv.height = h; centrarCamera(est, true); cx.imageSmoothingEnabled = false; }   // redimensionar limpa o estado do contexto
  }
  function ajustarEscala() {
    if (noToque()) {
      const j = controles.arrumar(zoom), msg = ui("mensagem").style;
      mudarVista(j.vw, j.vh);
      debug.toque = true; debug.folga = j.folga;
      Object.assign(cv.style, { left: j.x + "px", top: j.y + "px", width: j.w + "px", height: j.h + "px" });
      Object.assign(msg, { left: j.x + 8 + "px", right: "auto", width: j.w - 16 + "px", top: (j.y >= 48 ? j.y - 42 : j.y + 14 * j.k) + "px" });   // com espaço, acima do jogo: não cobre o painel do debug
      return;
    }
    debug.toque = false; debug.folga = 0; mudarVista(TELA_W, TELA_H);
    cv.style.left = cv.style.top = ""; ui("mensagem").removeAttribute("style");
    const cheia = document.fullscreenElement === moldura;
    const w = cheia ? innerWidth : moldura.clientWidth, h = cheia ? innerHeight : moldura.clientHeight;
    const k = Math.max(1, Math.floor(Math.min(w / TELA_W, h / TELA_H)));
    cv.style.width = TELA_W * k + "px"; cv.style.height = TELA_H * k + "px";
  }
  // no celular a página inteira vai para a tela cheia: só a moldura deixaria os controles de fora
  const telaCheia = () => { const p = document.fullscreenElement ? document.exitFullscreen() : (noToque() ? document.documentElement : moldura).requestFullscreen?.(); p?.catch?.(() => {}); };

  const entrada = criarTeclas(), teclas = entrada.teclas;
  const mapa = { ArrowLeft: "esq", KeyA: "esq", ArrowRight: "dir", KeyD: "dir", ArrowUp: "cima", KeyW: "cima", ArrowDown: "baixo", KeyS: "baixo",
                 KeyZ: "pulo", KeyX: "ataque" };   // pedido do autor: botões só em Z (salto) e X (ação)
  let somLigado = false, pausado = false, salaSalva = null;
  const primeiroGesto = () => { if (!somLigado) { somLigado = true; som.ambiente(null); } som.ligar(); };
  const recomecar = () => { est = novo(null); salaSalva = est.sala; };   // não mexe no estado salvo: a próxima tela nova grava por cima
  function pausar(v = !pausado) {
    pausado = v; controles.largar(); controle.largar(); controle.aprender(null);
    document.body.classList.toggle("pausado", pausado);
    ui("menu-titulo").textContent = est.fimDeJogo ? "Fim do protótipo" : "Pausa";
    ui("m-continuar").hidden = est.fimDeJogo;
    ui("m-recomecar").textContent = "Recomeçar a fase"; ui("m-recomecar").dataset.certeza = "";
    ui("m-cheia").hidden = !document.documentElement.requestFullscreen;   // o iPhone não oferece tela cheia a páginas
    ui("m-controle").hidden = !controle.ha(); ui("m-controle").textContent = "Configurar o controle";
    (document.fullscreenElement === moldura ? moldura : document.body).appendChild(ui("menu"));   // em tela cheia, só o que está na moldura aparece
    if (pausado && noControle()) ui(est.fimDeJogo ? "m-recomecar" : "m-continuar").focus();
  }
  // clique ou toque no painel e nas setas do modo debug, convertido para a tela de 320 × 240
  const clicarNaTela = (px, py) => {
    const r = cv.getBoundingClientRect();
    const usou = !!cliqueDebug(est, (px - r.left) * cv.width / r.width, (py - r.top) * cv.height / r.height, prepararAte);
    if (usou) mostrarDebug();
    return usou;
  };
  const mostrarDebug = () => {
    ui("b-debug").setAttribute("aria-pressed", debug.ativo); document.body.classList.toggle("depurando", debug.ativo);
    [...ui("opcoes").children].forEach((b, i) => b.setAttribute("aria-pressed", !!debug[OPCOES[i].k]));
  };
  const alternarDebug = () => { debug.ativo = !debug.ativo; mostrarDebug(); };   // tecla 0 ou o botão do celular
  mostrarDebug();
  const controles = ligarToque({ entrada, gesto: primeiroGesto, clicar: clicarNaTela, pausar: () => pausar(true), debug: alternarDebug, opcao: i => { alternar(est, i); mostrarDebug(); }, reiniciar: () => { controles.largar(); controle.largar(); recomecar(); },
    zoom: () => { zoom = !zoom; try { localStorage.setItem("lab.zoom", zoom ? "1" : ""); } catch {} ajustarEscala(); } });
  ui("m-continuar").addEventListener("click", () => pausar(false));
  ui("m-recomecar").addEventListener("click", e => {   // pede um segundo toque, para não perder a fase sem querer
    const b = e.currentTarget;
    if (!est.fimDeJogo && !b.dataset.certeza) { b.dataset.certeza = "1"; b.textContent = `${noControle() ? "Aperte" : "Toque"} de novo para recomeçar`; return; }
    recomecar(); pausar(false);
  });
  ui("m-cheia").addEventListener("click", () => { telaCheia(); pausar(false); });
  // ---------- controle físico (USB ou Bluetooth) ----------
  let acordada = null;   // jogando pelo controle ninguém toca na tela: pede ao celular que não a apague
  const manterAcesa = async v => { try { if (v && !acordada && !document.hidden) { acordada = await navigator.wakeLock?.request("screen") ?? null; acordada?.addEventListener("release", () => { acordada = null; }); } else if (!v) await acordada?.release(); } catch {} };
  const modoControle = v => { manterAcesa(v); if (v === noControle()) return; document.body.classList.toggle("controle", v); est.controle = v; };
  function noMenu(k) {   // direcional escolhe, o botão de salto confirma, o de ação volta ao jogo
    const bs = [...ui("menu").querySelectorAll("button")].filter(b => !b.hidden && b.id !== "m-cheia"), i = bs.indexOf(document.activeElement);   // tela cheia o navegador só aceita por toque ou tecla
    if (k === "pulo") (bs[i] || bs[0]).click();
    else if (k === "ataque") { if (!est.fimDeJogo) pausar(false); }
    else bs[(i + (k === "baixo" ? 1 : bs.length - (i < 0 ? 0 : 1))) % bs.length].focus();
  }
  const controle = ligarControle({ entrada, menu: noMenu,
    usado: () => { primeiroGesto(); modoControle(true); },
    comando: k => { if (k === "pausa") { if (!est.fimDeJogo) pausar(); } else if (k === "debug") alternarDebug(); else if (noToque()) ui("b-zoom").click(); },
    ligou: () => { fila.adicionar("Controle ligado."); },
    desligou: () => { modoControle(false); if (!est.fimDeJogo) pausar(true); } });
  ui("m-controle").addEventListener("click", e => {
    const b = e.currentTarget; if (controle.aprendendo()) { controle.aprender(null); b.textContent = "Configurar o controle"; return; }
    const pede = { pulo: "Aperte o botão de SALTO", ataque: "Agora, o botão de AÇÃO", pausa: "Agora, o botão de PAUSA" };
    controle.aprender(k => { b.textContent = k ? pede[k] : "Pronto: controle configurado"; });
  });
  const modoToque = v => { if (v === noToque()) return; document.body.classList.toggle("toque", v); est.toque = v; entrada.limpar(); ajustarEscala(); };
  addEventListener("pointerdown", e => { if (e.pointerType === "touch") { modoToque(true); if (!pausado) modoControle(false); } }, true);   // notebook com tela de toque
  addEventListener("resize", ajustarEscala); document.addEventListener("fullscreenchange", ajustarEscala); ajustarEscala();
  // saiu da página ou perdeu o foco: nada fica preso; no celular, pausa
  addEventListener("blur", () => { controles.largar(); controle.largar(); });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { if (noControle()) manterAcesa(true); } else { controles.largar(); controle.largar(); if (noToque() && !est.fimDeJogo) pausar(true); } });
  addEventListener("keydown", e => {
    if (e.target.tagName === "SELECT") return;
    if (e.code === "Enter" && e.altKey) { e.preventDefault(); telaCheia(); return; }
    if (e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;   // Ctrl, Shift e Alt não jogam: ficam para os atalhos do navegador
    if (e.code === "KeyF") { telaCheia(); return; }
    if (e.code === "KeyR") { recomecar(); if (pausado) pausar(false); return; }
    if (e.code === "KeyP") { pausar(); return; }
    if (e.code === "KeyQ" && paleta) { usarPaleta = !usarPaleta; return; }
    if (e.code === "Digit0" || e.code === "Numpad0") { alternarDebug(); return; }
    const op = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3 }[e.code];
    if (debug.ativo && op !== undefined) { alternar(est, op); mostrarDebug(); return; }
    const k = mapa[e.code]; if (!k) return;
    e.preventDefault(); if (!soToque) modoToque(false); modoControle(false); primeiroGesto(); entrada.apertar(k);
  });
  addEventListener("keyup", e => { const k = mapa[e.code]; if (k) entrada.soltar(k); });
  cv.addEventListener("pointerdown", e => { if (clicarNaTela(e.clientX, e.clientY)) e.preventDefault(); });

  const textoDe = k => (noControle() && textos[k + ".controle"]) || (noToque() && textos[k + ".toque"]) || textos[k];
  const fila = criarFilaMensagens(); let jogoDasMensagens = est;
  function mensagens(dt) {
    if (jogoDasMensagens !== est) { fila.limpar(); jogoDasMensagens = est; }
    for (const ev of est.eventos) {
      if (ev.tipo === "som") { const n = SOM[ev.nome]; if (n) som.tocar(n); if (ev.nome === "dano" && noControle()) controle.vibrar(); }
      else if (ev.tipo === "texto" && textos[ev.chave]) {
        fila.adicionar(textoDe(ev.chave), ev.chave);
      }
    }
    est.eventos.length = 0;
    const m = fila.avancar(pausado ? 0 : dt), el = ui("mensagem");
    const texto = m && textoDe(m.chave) || m?.texto || "";   // a dica muda na hora em que o jogador troca de controle, teclado ou toque
    if (el.textContent !== texto) el.textContent = texto;
    el.classList.toggle("coleta", !!m?.coleta);
  }

  // Camada dos textos do debug, na resolução do aparelho, por cima do jogo (que continua em 320 × 240). Não recebe cliques.
  const hd = document.createElement("canvas"), hx = hd.getContext("2d");
  hd.style.cssText = "position:fixed;pointer-events:none;z-index:1;left:0;top:0;width:0;height:0;background:transparent;image-rendering:auto";
  cv.parentElement.appendChild(hd);
  function textosAltos() {
    const lista = desenhar.textosDebug || [];
    if (!lista.length) { if (hd.width) { hd.width = 0; hd.style.width = "0px"; } return; }
    const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (hd.width !== W || hd.height !== H) { hd.width = W; hd.height = H; }
    Object.assign(hd.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    const kx = W / cv.width, ky = H / cv.height;   // de pixel do jogo para pixel do aparelho
    hx.clearRect(0, 0, W, H); hx.textBaseline = "alphabetic";
    for (const q of lista) {
      const px = Math.max(9 * dpr, q.tam * ky * 0.9);   // nunca menor que 9 px de tela
      hx.font = `${q.negrito ? "bold " : ""}${px}px ui-monospace,Consolas,monospace`; hx.textAlign = q.alinhar;
      const x = q.x * kx, y = q.y * ky;
      if (q.fundo) {
        const w = hx.measureText(q.texto).width + 4 * dpr, x0 = q.alinhar === "center" ? x - w / 2 : q.alinhar === "right" ? x - w : x - 2 * dpr;
        hx.fillStyle = q.fundo; hx.fillRect(x0, y - px * 0.95, w, px * 1.25);
      }
      hx.fillStyle = q.cor; hx.fillText(q.texto, x, y);
    }
  }

  let antes = performance.now(), sobra = 0;
  function quadro(t) {
    const dt = Math.min(0.05, (t - antes) / 1000); antes = t;
    controle.ler(pausado);
    if (!pausado) { sobra += dt; while (sobra >= PASSO) { passo(est, teclas); entrada.lidas(); sobra -= PASSO; } }
    if (est.fimDeJogo && (noToque() || noControle()) && !pausado) pausar(true);   // sem teclado, o menu oferece recomeçar
    mensagens(dt);
    desenhar(est);
    if (pausado && !noToque() && !noControle()) { cx.fillStyle = "rgba(0,0,0,.5)"; cx.fillRect(0, 0, cv.width, cv.height); cx.fillStyle = "#fff"; cx.font = "bold 12px Georgia"; cx.textAlign = "center"; cx.fillText("Pausa (P)", cv.width / 2, TELA_H / 2); }
    if (usarPaleta) aplicarPaleta(cx, paleta);
    textosAltos();
    requestAnimationFrame(quadro);
  }
  requestAnimationFrame(quadro);

  // ---------- estado salvo (pedido do autor, 25/12/2026) ----------
  // Ao entrar em cada tela, o progresso fica guardado no navegador; ao recarregar a página, o jogo volta a essa tela.
  // ?sala=... ou ?novo começam sem ele.
  const CHAVE_ESTADO = "lab.estado";
  setInterval(() => {
    if (est.sala === salaSalva || est.fimDeJogo || est.heroi.morto) return;
    salaSalva = est.sala;
    try { localStorage.setItem(CHAVE_ESTADO, JSON.stringify(fotografar(est))); } catch {}
  }, 250);
  const pedidos = new URLSearchParams(location.search);
  if (!pedidos.has("sala") && !pedidos.has("novo")) {
    let f = null; try { f = JSON.parse(localStorage.getItem(CHAVE_ESTADO)); } catch {}
    const e = f && novo(null);
    if (e && restaurar(e, f)) { est = e; salaSalva = est.sala; jogoDasMensagens = est; fila.adicionar(`De volta à tela ${est.sala}.`); }
  }
}

iniciar();
