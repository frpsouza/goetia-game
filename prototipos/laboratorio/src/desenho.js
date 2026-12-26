// Desenho em 320 × 240 com câmera que acompanha o herói. Artes montadas reduzidas à metade (herói de 32 px);
// blocos e efeitos sem arte ainda são desenhados no código. Máquinas usam o atlas quando existe.

import { T, TELA_W, TELA_H, B, origem, solidoB, motivoFechado } from "./mundo.js";
import { retDjinn, retLingua, retPonta, retGarganta, retDorso, bocaSapo, LARVA_QUEIMA_S } from "./entidades.js";
import { aparencia } from "./particulas.js";
import { pintarVeneno, pintarPoder, VENENO_W, VENENO_H, PODER_W, PODER_H } from "./frascos.js";
import { BOLHA_SOLTA, SOBRA, pintarPoca, quadroDaPoca } from "./acido.js";
import { MARGEM, arrumarCaixotes, pintarCaixote } from "./caixotes.js";
import { ABA, sorteio, pintarEstante, pintarPilha, pintarSobrePrateleira } from "./estantes.js";
import { chefeAtivo } from "./jogo.js";
import { CONQUISTAS } from "./placar.js";
import { ATRAS, usarArte, pintarGrande, pintarSopro, pintarBarro, pintarDecoracao, pintarSelos } from "./pintura.js";
import { OPCOES, PAINEL, linhaOpcao, retSeta, saidas, alvoDoCaminho, dicaProxima, comandosProntos, mapaDe, retSalaMapa, rotulos } from "./depurar.js";

// Na versão de um arquivo só (jogar.html) as artes vêm embutidas em LAB_ARQUIVOS, com caminhos relativos a esta pasta.
const EMB = globalThis.LAB_ARQUIVOS;
const A = EMB ? "../../assets/" : new URL("../../../assets/", import.meta.url).href;
const ATLAS_LAB = A + "animations/laboratorio/";
const ATLAS_NOVAS = A + "animations/novas-criaturas/";
const IMG = A + "posters/img/";
const SPR = A + "sprites/laboratorio/sprites/";
const ESC = 0.5;   // artes feitas para herói de 64 px

const REDUZIR = {
  "elixir-solar": [IMG + "frasco-solar.webp", 10], mercurio: [IMG + "frasco-mercurio.webp", 10], marte: [IMG + "frasco-marte.webp", 10],
  lunar: [IMG + "frasco-lunar.webp", 10], jupiter: [IMG + "frasco-jupiter.webp", 10], antidoto: [IMG + "frasco-antidoto.webp", 10],
  pedra: [IMG + "frasco-filosofal.webp", 11], verde: [IMG + "frasco-verde.webp", 11], volatil: [IMG + "frasco-volatil.webp", 11],
  "materia-negra": [SPR + "materia-negra.png", 10], prata: [SPR + "prata.png", 10], anel: [SPR + "anel-prata.png", 9],
  valvula: [SPR + "valvula-bronze.png", 12], "astarot-pe": [SPR + "astarot-a-pe-idle.png", 48], "astarot-bote": [SPR + "astarot-a-pe-bote.png", 48],
  "sapo-atordoado": [SPR + "sapo-atordoado.png", 56], vapor: [SPR + "vapor-albedo.png", 40], vaporR: [SPR + "vapor-rubedo.png", 40],
  halito: [SPR + "halito-astarot.png", 30],
};
// heróis com atlas montado: id → nome (Anselmo é o jogador; os outros por ?heroi=)
export const HEROI_PADRAO = "anselmo";   // escolha do autor (24/12/2026)
export const HEROIS = { abramelin: "Abramelin", maria: "Maria a Judia", "al-razi": "Al-Razi", anselmo: "Anselmo de Pádua", dee: "John Dee",
  paracelso: "Paracelso", agripa: "Agripa", flamel: "Nicolas Flamel", llull: "Ramon Llull" };
// ARTE-022 a 029 (tools/atlas-laboratorio/montar_grandes.py): um item de efeitos por prancha
const GRANDES = ["homunculo-solto", "garrafa-homunculo", "golem", "retorta-mae", "roda-livros", "parafuso-agua", "pelicano", "turbina-piloes",
  "forno-ventos", "sopros", "decoracao-manuscritos"];
const ATLAS = {
  garrafa: [ATLAS_LAB, "garrafa"], bael: [ATLAS_LAB, "bael"], "bael-rastro": [ATLAS_LAB, "bael-rastro"],
  astarot: [ATLAS_LAB, "astarot-montado"], maquina: [ATLAS_LAB, "maquina"], corvo: [ATLAS_LAB, "corvo"], larva: [ATLAS_LAB, "larva"],
  chave: [ATLAS_LAB, "chave"], porta: [ATLAS_LAB, "porta"],   // ARTE-020
  heroi: [ATLAS_LAB, "anselmo-48"], "larva-queimada": [ATLAS_LAB, "larva-queimada"], candil: [ATLAS_LAB, "candil"], "djinn-fogo": [ATLAS_LAB, "djinn-fogo"], jarro: [ATLAS_LAB, "jarro"],
  "djinn-vento": [ATLAS_LAB, "djinn-vento"], incensario: [ATLAS_LAB, "incensario"], "djinn-fumaca": [ATLAS_LAB, "djinn-fumaca"],
  tigela: [ATLAS_LAB, "tigela"], "espirito-tigela": [ATLAS_LAB, "espirito-tigela"], sapo: [ATLAS_NOVAS, "sapo-do-nigredo"], homunculo: [ATLAS_NOVAS, "homunculo"],
  alambique: [ATLAS_LAB, "alambique"], atanor: [ATLAS_LAB, "atanor"], prensa: [ATLAS_LAB, "prensa"], caldeirao: [ATLAS_LAB, "caldeirao-v2"],
  fole: [ATLAS_LAB, "fole"], cadinho: [ATLAS_LAB, "cadinho"], tanque: [ATLAS_LAB, "tanque-larvas"],
};

const carregar = url => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = EMB?.[url] ?? url; });
const lerJson = url => EMB ? Promise.resolve(EMB[url] ?? null) : fetch(url).then(x => x.json());
const tela = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; };

// Reduz por metades sucessivas e limpa a transparência (pixel art sem franja).
function reduzir(src, sx, sy, sw, sh, w, h) {
  let fonte = src, fx = sx, fy = sy, fw = sw, fh = sh;
  while (fw / 2 >= w * 1.5 && fh / 2 >= h * 1.5) {
    const c = tela(Math.round(fw / 2), Math.round(fh / 2)), x = c.getContext("2d");
    x.imageSmoothingQuality = "high"; x.drawImage(fonte, fx, fy, fw, fh, 0, 0, c.width, c.height);
    fonte = c; fx = 0; fy = 0; fw = c.width; fh = c.height;
  }
  const c = tela(w, h), x = c.getContext("2d");
  x.imageSmoothingQuality = "high"; x.drawImage(fonte, fx, fy, fw, fh, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), p = d.data;
  for (let i = 3; i < p.length; i += 4) p[i] = p[i] < 90 ? 0 : 255;
  x.putImageData(d, 0, 0);
  return c;
}

// A peça da escada tem acabamento no topo e no pé dos trilhos; repetida inteira, ele reaparece a cada volta e a escada
// parece feita de pedaços. Recorta do primeiro degrau até o começo do último: a repetição emenda degrau com degrau.
function escadaEmendavel(c) {
  try {
    const w = c.width, h = c.height, d = c.getContext("2d").getImageData(0, 0, w, h).data, meio = w >> 1;
    const cheio = y => d[(y * w + meio) * 4 + 3] > 100;
    const inicios = [];
    for (let y = 0; y < h; y++) if (cheio(y) && (y === 0 || !cheio(y - 1))) inicios.push(y);
    if (inicios.length < 2) return c;
    const y0 = inicios[0], y1 = inicios[inicios.length - 1];
    const n = document.createElement("canvas"); n.width = w; n.height = y1 - y0;
    n.getContext("2d").drawImage(c, 0, y0, w, y1 - y0, 0, 0, w, y1 - y0);
    return n;
  } catch { return c; }
}

export async function carregarRecursos(heroi = HEROI_PADRAO) {
  const r = { img: {}, atlas: {} };
  const [mLab, mNovas] = await Promise.all([
    lerJson(ATLAS_LAB + "manifest.json").then(x => x || { items: [] }).catch(() => ({ items: [] })),
    lerJson(ATLAS_NOVAS + "manifest.json").then(x => x || { creatures: [] }).catch(() => ({ creatures: [] })),
  ]);
  const info = { [ATLAS_LAB]: Object.fromEntries((mLab.items || []).map(i => [i.id, i])),
                 [ATLAS_NOVAS]: Object.fromEntries((mNovas.creatures || []).map(i => [i.id, i])) };
  const tarefas = [];
  for (const [k, [url, alt]] of Object.entries(REDUZIR))
    tarefas.push(carregar(url).then(i => { if (i) r.img[k] = reduzir(i, 0, 0, i.width, i.height, Math.max(1, Math.round(i.width * alt / i.height)), alt); }));
  // ARTE-030: heróis de 48 px; ?heroi= troca o desenho (mesmos nomes de quadros)
  const id0 = HEROIS[heroi] ? heroi : HEROI_PADRAO;
  const atlas = { ...ATLAS, heroi: [ATLAS_LAB, id0 + "-48"] };
  for (const [k, [base, id]] of Object.entries(atlas)) {
    const m = info[base][id]; if (!m) continue;
    tarefas.push(carregar(base + m.atlas).then(i => {
      if (!i) return;
      const E = m.gameScale || ESC, w = Math.round(m.frameWidth * E), h = Math.round(m.frameHeight * E);   // gameScale 1: já no tamanho do jogo
      const quadros = m.frames.map((_, n) => reduzir(i, n * m.frameWidth, 0, m.frameWidth, m.frameHeight, w, h));
      r.atlas[k] = { quadros, ox: Math.round(m.origin.x * E), oy: Math.round(m.origin.y * E), frames: m.frames, w, h };
    }));
  }
  const cen = info[ATLAS_LAB].cenario, fundo = info[ATLAS_LAB]["fundo-laboratorio"];
  r.efeitos = {};
  for (const ef of [info[ATLAS_LAB].efeitos, info[ATLAS_LAB]["efeitos-maquinas"], info[ATLAS_LAB]["bola-energia"], info[ATLAS_LAB].acido, info[ATLAS_LAB]["bolha-acido"],
                   ...GRANDES.map(n => info[ATLAS_LAB][n])]) if (ef) tarefas.push(carregar(ATLAS_LAB + ef.atlas).then(i => {
    if (!i) return;
    for (const [n, d] of Object.entries(ef.effects)) {
      const w = Math.round(d.frameWidth * ESC), h = Math.round(d.frameHeight * ESC);
      r.efeitos[n] = { quadros: Array.from({ length: d.frames }, (_, k) => reduzir(i, k * d.frameWidth, d.y, d.frameWidth, d.frameHeight, w, h)),
                       ox: Math.round(d.origin.x * ESC), oy: Math.round(d.origin.y * ESC), w, h };
    }
  }));
  const plat = info[ATLAS_LAB].plataformas;   // ARTE-014: peças reduzidas à metade, com a linha onde se pisa
  if (plat) tarefas.push(carregar(ATLAS_LAB + plat.atlas).then(i => {
    if (!i) return;
    r.plat = {};
    for (const [n, p] of Object.entries(plat.pieces))
      r.plat[n] = { c: reduzir(i, p.x, p.y, p.w, p.h, Math.max(1, Math.round(p.w * ESC)), Math.max(1, Math.round(p.h * ESC))), topo: Math.round(p.topo * ESC) };
    if (r.plat["escada-meio"]) r.plat["escada-meio"].c = escadaEmendavel(r.plat["escada-meio"].c);
  }));
  if (cen) tarefas.push(carregar(ATLAS_LAB + cen.atlas).then(i => {
    if (!i) return;
    const p = cen.pieces, pc = n => p[n] && reduzir(i, p[n].x, p[n].y, p[n].w, p[n].h, Math.round(p[n].w * ESC), Math.round(p[n].h * ESC));
    r.pecas = { bloco: p.bloco && reduzir(i, p.bloco.x, p.bloco.y, p.bloco.w, p.bloco.h, T, T), "alavanca-desligada": pc("alavanca-desligada"),
                "alavanca-ligada": pc("alavanca-ligada"), "retorno-apagado": pc("retorno-apagado"), "retorno-aceso": pc("retorno-aceso") };
  }));
  if (fundo) tarefas.push(carregar(ATLAS_LAB + fundo.atlas).then(i => { if (i) r.fundo = reduzir(i, 0, 0, i.width, i.height, Math.round(i.width * TELA_H / i.height), TELA_H); }));
  const barras = info[ATLAS_LAB].travessas;
  if (barras) tarefas.push(carregar(ATLAS_LAB + barras.atlas).then(i => {
    if (i) r.barras = i;
  }));
  const muro = info[ATLAS_LAB].alvenaria;
  if (muro) tarefas.push(carregar(ATLAS_LAB + muro.atlas).then(i => {
    if (i) r.muro = prepararAlvenaria(i);
  }));
  await Promise.all(tarefas);
  r.blocos = desenharBlocos(r);
  return r;
}

// As juntas atravessam a grade de colisão. Desencontrar os painéis de uma
// faixa para outra e misturar só nas margens, uma vez durante a carga.
function prepararAlvenaria(img) {
  const w = img.width - 2 * T, h = img.height - 2 * T;
  const faixa = tela(w, img.height), ctx = faixa.getContext("2d");
  ctx.drawImage(img, 0, 0);
  for (let i = 0; i < 2 * T; i++) {
    ctx.globalAlpha = 1 - i / (2 * T);
    ctx.drawImage(img, w + i, 0, 1, img.height, i, 0, 1, img.height);
  }
  // A faixa de baixo começa 11 blocos à direita na textura.
  const passo = 11 * T;
  const painel = tela(w, h), destino = painel.getContext("2d");
  destino.drawImage(faixa, 0, 0);
  for (let i = 0; i < 2 * T; i++) {
    destino.globalAlpha = 1 - i / (2 * T);
    destino.drawImage(faixa, w - passo, h + i, passo, 1, 0, i, passo, 1);
    destino.drawImage(faixa, 0, h + i, w - passo, 1, passo, i, w - passo, 1);
  }
  return { painel, w, h, passo };
}

function desenharBlocos(r) {
  const tipos = ["pedra", "pedra-topo", "caixote", "tabua", "viga", "prateleira", "tubo", "escada"];
  const c = tela(T * tipos.length, T), x = c.getContext("2d");
  const at = n => tipos.indexOf(n) * T;
  const f = (cor, px, py, w, h) => { x.fillStyle = cor; x.fillRect(px, py, w, h); };
  for (const [n, topo] of [["pedra", false], ["pedra-topo", true]]) {
    const o = at(n);
    if (r.pecas?.bloco) { x.drawImage(r.pecas.bloco, o, 0); if (!topo) f("rgba(12,8,10,.42)", o, 0, T, T); }
    else { f("#4a4038", o, 0, T, T); f("#5a5046", o + 1, 1, 7, 6); f("#3a322b", o, 8, T, 1); f("#3a322b", o + 8, 0, 1, 8); if (topo) f("#b89a6a", o, 0, T, 2); }
  }
  { const o = at("caixote"); f("#6e4a28", o, 0, T, T); f("#8a6036", o + 1, 1, 14, 14); f("#5a3a1e", o + 1, 7, 14, 2);
    x.strokeStyle = "#5a3a1e"; x.beginPath(); x.moveTo(o + 2, 2); x.lineTo(o + 14, 14); x.moveTo(o + 14, 2); x.lineTo(o + 2, 14); x.stroke(); f("#b08850", o + 1, 1, 14, 1); }
  { const o = at("tabua"); f("#6a4826", o, 0, T, 5); f("#c49a5c", o, 0, T, 1); f("#4a3018", o, 4, T, 1); f("#4a3018", o + 7, 1, 1, 3); }
  { const o = at("viga"); f("#3c3e44", o, 0, T, 5); f("#8a8e96", o, 0, T, 1); f("#24262a", o, 4, T, 1); f("#b0b4bc", o + 3, 2, 1, 1); f("#b0b4bc", o + 12, 2, 1, 1); }
  { const o = at("prateleira"); f("#5a3c20", o, 0, T, 4); f("#b88c50", o, 0, T, 1); f("#3a2612", o, 3, T, 1); f("#3a2612", o + 1, 4, 2, 4); f("#3a2612", o + 13, 4, 2, 4); }
  { const o = at("tubo"); f("#7a4424", o, 0, T, 8); f("#d08850", o, 1, T, 2); f("#f0b880", o, 1, T, 1); f("#4a2410", o, 7, T, 1); f("#5a3018", o + 14, 0, 2, 8); }
  { const o = at("escada"); f("#7a5a34", o + 2, 0, 2, T); f("#7a5a34", o + 12, 0, 2, T); f("#a07a48", o + 2, 3, 12, 2); f("#a07a48", o + 2, 11, 12, 2); }
  return { img: c, at };
}

const COR_ESTAGIO = { n: "rgba(20,14,10,.55)", a: "rgba(40,44,52,.45)", r: "rgba(56,18,14,.5)" };

// Quadro do atlas de máquina para cada fase (ordem das pranchas ARTE-011 e 012).
const POSE_MAQUINA = {
  alambique: { repouso: 0, aviso: [1, 2], efeito: 3, recarga: 4 },
  atanor: { repouso: 0, aviso: [1, 2], efeito: 3, recarga: 4 },
  prensa: { alto: 0, aviso: 1, desce: 2, embaixo: 2, sobe: 3 },
  fole: { repouso: 0, aviso: [1, 2], efeito: 3 },
  cadinho: { repouso: 0, aviso: 1, efeito: 2 },
  tanque: { repouso: 0, aviso: 1, efeito: 2, quebrado: 3 },
};

export function quadroCaldeirao(e, a) {
  if (e.desligada > 0) return 0;
  const etapa = f => Math.max(0, Math.min(3, Math.floor(f * 4)));
  if (e.fase === "aviso") return 4 + etapa(1 - e.t / a.aviso_s);
  if (e.fase === "efeito") return 8 + etapa(1 - e.t / 0.4);
  // O escoamento ocupa o primeiro meio segundo da pausa.
  const pausa = a.caldeirao_pausa_s - e.t;
  if (pausa >= 0 && pausa < 0.5) return 12 + etapa(pausa / 0.5);
  return Math.floor(Math.max(0, pausa - 0.5) * 6) % 4;   // fervura a 6 quadros/s, recomeçando do primeiro depois de escorrer
}

export function criarDesenho(cx, rec) {
  let VH = TELA_H, VW = TELA_W;
  cx.imageSmoothingEnabled = false;
  const caixa = (cor, x, y, w, h) => { cx.fillStyle = cor; cx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  function quadro(nome, i, x, y, olhar = -1, alpha = 1, escY = 1, giro = 0) {
    const a = rec.atlas[nome]; if (!a) return false;
    i = typeof i === "string" ? Math.max(0, a.frames.indexOf(i)) : i;
    const q = a.quadros[Math.max(0, Math.min(a.quadros.length - 1, i))];
    cx.save(); cx.globalAlpha *= alpha; cx.translate(Math.round(x), Math.round(y));
    if (olhar > 0) cx.scale(-1, 1);
    if (escY !== 1) cx.scale(1, escY);
    if (giro) { cx.translate(0, -a.oy / 2); cx.rotate(giro); cx.translate(0, a.oy / 2); }   // gira em torno do meio do corpo
    cx.drawImage(q, -a.ox, -a.oy);
    cx.restore(); return true;
  }
  function imagem(nome, x, y, { olhar = 0, alpha = 1, giro = 0 } = {}) {
    const im = rec.img[nome]; if (!im) return false;
    cx.save(); cx.globalAlpha *= alpha; cx.translate(Math.round(x), Math.round(y));
    if (giro) cx.rotate(giro);
    if (olhar) cx.scale(olhar, 1);
    cx.drawImage(im, -Math.round(im.width / 2), -im.height);
    cx.restore(); return true;
  }
  function efeito(nome, i, x, y, { espelho = false, larguraAlvo = 0, alpha = 1, escala = 1, rot = 0, escalaY = 1 } = {}) {
    const d = rec.efeitos?.[nome]; if (!d) return false;
    const q = d.quadros[((i % d.quadros.length) + d.quadros.length) % d.quadros.length];
    const esc = (larguraAlvo ? larguraAlvo / d.w : 1) * escala;
    cx.save(); cx.globalAlpha *= alpha; cx.translate(Math.round(x), Math.round(y)); if (rot) cx.rotate(rot); cx.scale(espelho ? -esc : esc, escala * escalaY);
    cx.drawImage(q, -d.ox, -d.oy);
    cx.restore(); return true;
  }
  usarArte(efeito, n => !!rec.efeitos?.[n]);   // pranchas ARTE-022 a 029, desenhadas por pintura.js
  // Larva caindo no ácido (ARTE-031): contorce, chamusca, enegrece, encolhe e vira cinza, afundando. Sem o atlas, desenho em código.
  function larvaQueimando(e, est) {
    const u = Math.min(1, 1 - e.t / LARVA_QUEIMA_S), treme = Math.round(Math.sin(est.t * 40) * (1 - u));
    if (quadro("larva-queimada", Math.min(4, Math.floor(u * 5)), e.x + treme, e.y + 1 + Math.round(u * u * 5), -e.olhar)) return;
    const fase = Math.min(3, Math.floor(u * 4));
    const cor = ["#d8c47a", "#e0782c", "#7a3214", "#24160e"][fase], borda = ["#8a7a4a", "#8a3a14", "#3a160a", "#0c0806"][fase];
    const w = Math.round(12 * (1 - u * 0.45)), h = Math.max(2, Math.round(7 * (1 - u * 0.55))), x0 = Math.round(e.x - w / 2);
    for (let i = 0; i < 4; i++) {
      const sx = x0 + Math.floor(i * w / 4), sw = Math.ceil(w / 4) + 1, bob = Math.round(Math.sin(est.t * 34 + i * 1.7) * 2 * (1 - u));
      caixa(borda, sx, e.y - h + bob - 1, sw, h + 1); caixa(cor, sx, e.y - h + bob, sw - 1, h - 1);
    }
    if (fase < 3) { cx.globalAlpha = 0.6 + 0.4 * Math.sin(est.t * 40); caixa("#ffb040", x0, e.y - 1, w, 1); cx.globalAlpha = 1; }   // brasa na linha do ácido
  }
  // ARTE-022: garrafa com o homúnculo encolhido; as inclinações são feitas aqui, girando o quadro parado
  function garrafaHomunculo(f, x, y) {
    if (f === "tombada") return efeito("garrafa-homunculo", 0, x - 7, y - 4, { rot: Math.PI / 2 });
    if (f === "oscila-esq" || f === "oscila-dir") return efeito("garrafa-homunculo", 0, x, y, { rot: f === "oscila-esq" ? -0.2 : 0.2 });
    return efeito("garrafa-homunculo", { idle: 0, "selo-aceso": 1, "ruptura-a": 2, "ruptura-b": 3 }[f] ?? 0, x, y);
  }
  // máquina com atlas: quadro pela fase (avisos alternam dois quadros)
  function maquina(nome, e, est, x = e.x, y = e.y) {
    const tab = POSE_MAQUINA[e.tipo], a = rec.atlas[nome]; if (!a || !tab) return false;
    let i = e.desligada > 0 ? tab.repouso ?? 0 : tab[e.fase] ?? tab.repouso ?? 0;
    if (Array.isArray(i)) i = i[Math.floor(est.t * 8) % i.length];
    if (e.fase === "repouso" && tab.recarga !== undefined && e.t > (e.pausa || 99)) i = tab.recarga;
    return quadro(nome, Math.min(i, a.quadros.length - 1), x, y, (e.olhar || -1) > 0 ? 1 : -1);
  }

  // ---------- cenário ----------

  function fundo(est) {
    const c = est.cam, s = est.mundo.salas[est.sala];
    caixa("#16110d", 0, 0, VW, VH);
    if (rec.fundo) {
      const w = rec.fundo.width, px = -Math.floor(c.x * 0.4) % w, py = Math.round((origem(est.sala).y - c.y) * 0.6);
      cx.globalAlpha = 0.6;
      for (let x = px - w; x < VW; x += w) cx.drawImage(rec.fundo, x, py);
      cx.globalAlpha = 1;
    }
    caixa(COR_ESTAGIO[s?.stage] || COR_ESTAGIO.n, 0, 0, VW, VH);
  }

  let caixotes = null;
  for (const n of ["enxofre", "quintessencia"]) { rec.img[n] = tela(PODER_W, PODER_H); pintarPoder(rec.img[n].getContext("2d"), n); }
  const venenos = {};
  for (const n of ["verde", "volatil"]) for (const q of ["repouso", "aviso", "racha", "cacos"]) { const c = venenos[`${n}-${q}`] = tela(VENENO_W, VENENO_H); pintarVeneno(c.getContext("2d"), n, q); if (q === "repouso") rec.img["pote-" + n] = c; }
  // (x, y) = centro da base; com giro, roda em quartos de volta para o pixel não borrar
  function frascoVeneno(sub, x, y, giro = 0, aviso = false) {
    const s = sub === "volatil" ? "volatil" : "verde";
    const c = venenos[`${s}-${aviso ? "aviso" : "repouso"}`];
    cx.save(); cx.translate(Math.round(x), Math.round(y) - VENENO_H / 2); cx.rotate(Math.round(giro / (Math.PI / 2)) * Math.PI / 2);
    cx.drawImage(c, -VENENO_W / 2, -VENENO_H / 2); cx.restore();
  }
  // estantes, pilhas e enfeites: pintados uma vez e guardados
  const moveis = new Map();
  const movel = (b, k, l, n) => {
    const id = b + "," + k + "," + l; let c = moveis.get(id);
    if (!c) {
      c = tela(b === B.ESTANTE ? T + 2 * ABA : b === B.LIVROS ? 20 : 2 * T, n * T); const x = c.getContext("2d");
      if (b === B.ESTANTE) pintarEstante(x, k, l, n); else if (b === B.LIVROS) pintarPilha(x, k, l, n); else pintarSobrePrateleira(x, k, l);
      moveis.set(id, c);
    }
    return c;
  };
  const hashB = (k, l) => { let v = (k * 374761393 + l * 668265263) >>> 0; v = Math.imul(v ^ (v >>> 13), 1274126177) >>> 0; return v / 4294967296; };
  // Uma imagem por poça, repintada 15 vezes por segundo; cada bloco copia a sua fatia, para a poça poder ter qualquer forma.
  const pocas = new Map();
  function pocaDe(est, m, k, l) {
    let l0 = l; while (m.bloco(k, l0 - 1) === B.ACIDO) l0--;
    let k0 = k; while (m.bloco(k0 - 1, l0) === B.ACIDO && m.bloco(k0 - 1, l0 - 1) !== B.ACIDO) k0--;
    const id = k0 + "," + l0; let q = pocas.get(id);
    if (!q) {
      let w = 1, d = 1; while (m.bloco(k0 + w, l0) === B.ACIDO) w++;
      while (m.bloco(k, l0 + d) === B.ACIDO) d++;
      const c = tela(w * T, d * T + SOBRA), x = c.getContext("2d");
      q = { k0, l0, c, x, dados: x.createImageData(c.width, c.height), t: -1 }; pocas.set(id, q);
    }
    const t = quadroDaPoca(est.t);
    if (q.t !== t) { q.t = t; pintarPoca(q.dados, q.k0 * T, q.c.width, q.c.height - SOBRA, t); q.x.putImageData(q.dados, 0, 0); }
    return q;
  }
  function acido(est, m, k, l, x, y) {
    const q = pocaDe(est, m, k, l), sx = (k - q.k0) * T, sy = (l - q.l0) * T, sup = l === q.l0;
    if (sup) {   // clarão no ar, mais forte rente ao líquido; pulsa com a fervura
      const g = cx.createLinearGradient(0, y - 20, 0, y + 6); g.addColorStop(0, "rgba(117,183,4,0)"); g.addColorStop(1, `rgba(117,183,4,${0.2 + 0.05 * Math.sin(est.t * 2.3 + q.k0)})`);
      cx.save(); cx.globalCompositeOperation = "lighter"; cx.fillStyle = g; cx.fillRect(x, y - 20, T, 26); cx.restore();
    }
    if (sup) cx.drawImage(q.c, sx, 0, T, T + SOBRA, x, y - SOBRA, T, T + SOBRA);
    else cx.drawImage(q.c, sx, sy + SOBRA, T, T, x, y, T, T);
    // luz do ácido na pedra ao lado
    for (const [viz, bx] of [[k - 1, x - 5], [k + 1, x + T]]) if (m.bloco(viz, l) === B.PEDRA) {
      cx.save(); cx.globalCompositeOperation = "lighter"; caixa("rgba(93,157,1,.28)", bx, y, 5, T); caixa("rgba(117,183,4,.25)", bx < x ? x - 2 : x + T, y, 2, T); cx.restore();
    }
    if (sup) {   // vapor ralo que sobe sem parar (enfeite; a coluna que envenena é bem mais densa)
      for (let n = 0; n < 2; n++) {   // cada fiapo é uma fita de pixels que serpenteia, afina e se desfaz no alto
        const r = hashB(k * 2 + n, l), v = 0.22 + r * 0.14, f = (est.t * v + r * 5) % 1, base = x + 2 + Math.floor(hashB(l + n, k) * 12), pe = y - f * 34;
        for (let j = 0; j < 14; j++) {
          const yy = pe - j, u = j / 14; if (yy > y + 3) continue;
          const larg = 1 + Math.round(2.4 * Math.sin(Math.PI * u)), xx = base + Math.sin(yy * 0.24 + est.t * 1.6 + r * 6) * (1.5 + f * 3);
          if (f > 0.55 && hashB(j, Math.floor(est.t * 6) + n) < (f - 0.55) * 2) continue;   // esgarça
          cx.globalAlpha = 0.5 * Math.sin(Math.PI * Math.min(1, f + 0.08)) * (1 - u * 0.5);
          caixa(j % 3 ? "#75b704" : "#a9d16f", Math.round(xx - larg / 2), Math.round(yy), larg, 1);
        }
      }
      cx.globalAlpha = 1;
    }
  }

  function pedraDoMundo(k, l, x, y) {
    const { painel, w, h, passo } = rec.muro;
    const u = k * T + Math.floor(l * T / h) * passo;
    cx.drawImage(painel, ((u % w) + w) % w, ((l * T % h) + h) % h, T, T, x, y, T, T);
  }

  function blocos(est) {
    const m = est.mundo, c = est.cam, Bk = rec.blocos;
    const c0 = Math.floor(c.x / T), c1 = Math.floor((c.x + VW) / T), l0 = Math.floor(c.y / T), l1 = Math.floor((c.y + VH) / T);
    const ox = -Math.round(c.x), oy = -Math.round(c.y);
    const peca = (n, x, y) => cx.drawImage(Bk.img, Bk.at(n), 0, T, T, x, y, T, T);
    const P = rec.plat;
    // fatia de 16 px de largura de uma peça (com volta), com a linha onde se pisa no alto do bloco
    const fatiaH = (p, sx, x, y) => {
      const w = p.c.width, h = p.c.height; sx = ((sx % w) + w) % w; const a = Math.min(T, w - sx);
      cx.drawImage(p.c, sx, 0, a, h, x, y - p.topo, a, h);
      if (a < T) cx.drawImage(p.c, 0, 0, T - a, h, x + a, y - p.topo, T - a, h);
    };
    // fatia de 16 px de altura (escadas), contínua ao longo da coluna
    const fatiaV = (p, sy, x, y) => {
      const w = p.c.width, h = p.c.height; sy = ((sy % h) + h) % h; const a = Math.min(T, h - sy), dx = Math.round((T - w) / 2);
      cx.drawImage(p.c, 0, sy, w, a, x + dx, y, w, a);
      if (a < T) cx.drawImage(p.c, 0, 0, w, T - a, x + dx, y + a, w, T - a);
    };
    // corrida de blocos finos: ponta esquerda, meio repetido, ponta direita
    // peça única fatiada: 16 px da ponta esquerda, 16 da direita e o miolo repetido
    const corridaUnica = (p, b, k, l, x, y) => {
      const esq = m.bloco(k - 1, l) !== b, dir = m.bloco(k + 1, l) !== b, w = p.c.width;
      fatiaH(p, esq ? 0 : dir ? w - T : T + (k * T) % Math.max(1, w - 2 * T), x, y);
      return { esq, dir };
    };
    const corrida = (fam, b, k, l, x, y) => {
      const esq = m.bloco(k - 1, l) !== b, dir = m.bloco(k + 1, l) !== b;
      if (esq) fatiaH(P[fam + "-esq"], 0, x, y);
      else if (dir) fatiaH(P[fam + "-dir"], P[fam + "-dir"].c.width - T, x, y);
      else fatiaH(P[fam + "-meio"], k * T, x, y);
    };
    // Uma peça por trecho, inclusive quando a câmera só vê o meio.
    const travessa = (b, k, l, y) => {
      if (k !== c0 && m.bloco(k - 1, l) === b) return;
      let a = k, z = k;
      while (m.bloco(a - 1, l) === b) a--;
      while (m.bloco(z + 1, l) === b) z++;
      const x = a * T + ox, w = (z - a + 1) * T;
      const v = hashB(a, l), modelo = b === B.TABUA ? 0 : b === B.VIGA ? 2 : b === B.TUBO ? 4 : 5;
      const linha = modelo + (modelo < 4 && v > .5 ? 1 : 0);
      const ponta = Math.min(7, Math.floor(w / 4));
      cx.save();
      cx.translate(x + (v < .25 || v > .75 ? w : 0), y);
      if (v < .25 || v > .75) cx.scale(-1, 1);
      const parte = (sx, sw, dx, dw) => cx.drawImage(rec.barras, sx, linha * T, sw, T, dx, 0, dw, T);
      parte(0, 7, 0, ponta);
      if (b === B.TUBO && w >= 4 * T) {
        // Manter os anéis com largura fixa, variando o vão entre eles.
        const anelA = Math.round(w * (.17 + .21 * v));
        const anelB = Math.round(w * (.57 + .2 * hashB(l, a)));
        parte(7, 30, ponta, anelA - ponta);
        parte(37, 9, anelA, 6);
        parte(46, 67, anelA + 6, anelB - anelA - 6);
        parte(113, 9, anelB, 6);
        parte(122, 31, anelB + 6, w - ponta - anelB - 6);
      } else parte(7, 146, ponta, w - 2 * ponta);
      parte(153, 7, w - ponta, ponta);
      cx.restore();
      if (b === B.PRATELEIRA) {
        for (let col = a; col < z; col += 2) {
          if (sorteio(col, l, 9)() < .3) continue;
          cx.drawImage(movel(b, col, l, 1), 0, 0, 2 * T, 14, col * T + ox, y - 14, 2 * T, 14);
        }
      }
      if (b !== B.TABUA) return;
      for (const lado of [0, 1]) {
        const col = lado ? z : a;
        let topo = l - 1;
        while (topo >= l - 6 && !solidoB(m.bloco(col, topo))) topo--;
        if (topo < l - 6) continue;
        const ch = P[lado ? "corrente-b" : "corrente-a"].c;
        const dx = x + (lado ? w - 4 : 4) - Math.round(ch.width / 2);
        for (let fim = y + 2, teto = (topo + 1) * T + oy; fim > teto; fim -= ch.height) {
          const h = Math.min(ch.height, fim - teto);
          cx.drawImage(ch, 0, ch.height - h, ch.width, h, dx, fim - h, ch.width, h);
        }
      }
    };
    // estantes e pilhas são peças inteiras, antes dos outros blocos: a estante é mais larga que a coluna que se escala
    for (let k = c0 - 1; k <= c1 + 1; k++) for (let l = l0; l <= l1; l++) {
      const b = m.bloco(k, l);
      if (b !== B.ESTANTE && b !== B.LIVROS) continue;
      let l2 = l; while (m.bloco(k, l2 - 1) === b) l2--;   // topo da peça, mesmo fora da tela
      let n = 1; while (m.bloco(k, l2 + n) === b) n++;
      const aba = b === B.ESTANTE ? ABA : 2;
      cx.drawImage(movel(b, k, l2, n), k * T + ox - aba, l2 * T + oy);
      l = l2 + n - 1;
    }
    if (caixotes?.mundo !== m) {   // uma vez por mundo: junta os blocos em peças e pinta cada uma
      caixotes = { mundo: m, pecas: arrumarCaixotes((k, l) => m.bloco(k, l) === B.CAIXOTE, 7 * 40, 5 * 15) };
      for (const q of caixotes.pecas) { q.img = tela(q.w + 2 * MARGEM, q.h); pintarCaixote(q.img.getContext("2d"), q.x, q.y, q.w, q.h); }
    }
    for (const q of caixotes.pecas) if (q.x + q.w + ox > -MARGEM && q.x + ox < VW + MARGEM && q.y + q.h + oy > 0 && q.y + oy < VH) cx.drawImage(q.img, q.x - MARGEM + ox, q.y + oy);
    for (let l = l0; l <= l1 + 6; l++) for (let k = c0 - 1; k <= c1; k++) {
      const b = m.bloco(k, l), x = k * T + ox, y = l * T + oy;
      // Uma corrente ainda pode estar visível até seis blocos acima da tábua.
      if (l > l1 && !(P && rec.barras && b === B.TABUA)) continue;
      if (b === B.CAIXOTE) continue;
      if (k < c0) continue;
      if (P && rec.barras && (b === B.TABUA || b === B.VIGA || b === B.TUBO || b === B.PRATELEIRA)) {
        travessa(b, k, l, y);
        continue;
      }
      switch (b) {
        case B.PEDRA: {
          const cima = m.bloco(k, l - 1), topo = !(cima === B.PEDRA || cima === B.LIVROS || cima === B.CAIXOTE);
          if (!rec.muro) peca(topo ? "pedra-topo" : "pedra", x, y);
          else {
            pedraDoMundo(k, l, x, y);
            const baixo = m.bloco(k, l + 1);
            if (baixo !== B.PEDRA) {
              caixa("rgba(15,8,19,.35)", x, y + T - 4, T, 3);
              caixa("#211524", x, y + T - 1, T, 1);
            }
            const esq = m.bloco(k - 1, l) !== B.PEDRA, dir = m.bloco(k + 1, l) !== B.PEDRA;
            if (esq) caixa("rgba(241,180,108,.35)", x, y, 1, T);
            if (dir) caixa("rgba(19,12,22,.62)", x + T - 2, y, 2, T);
            // Moldura na união com o teto e no pé livre dos pilares.
            if (!topo && (esq || dir)) {
              const encontro = (esq && m.bloco(k - 1, l - 1) === B.PEDRA) ||
                               (dir && m.bloco(k + 1, l - 1) === B.PEDRA);
              if (encontro || baixo === B.VAZIO) {
                const base = encontro ? y : y + T - 6;
                const inicio = x - (esq ? 2 : 0), largura = T + (esq ? 2 : 0) + (dir ? 2 : 0);
                caixa("#291b21", inicio, base, largura, 6);
                caixa("#92674b", inicio, base + 1, largura, 1);
                caixa("#573938", inicio, base + 2, largura, 2);
                caixa("#714b3d", x, base + 4, T, 1);
              }
            }
            if (topo) {
              // Lajes do piso com juntas de larguras irregulares, fixas no mundo.
              caixa("rgba(208,143,80,.48)", x, y, T, 4);
              caixa("rgba(24,13,24,.72)", x, y + 4, T, 1);
              for (let i = 0; i < T; i++) {
                const p = k * T + i, n = Math.floor(p / 24);
                const junta = p === n * 24 + Math.floor(hashB(n, l) * 15);
                if (junta) caixa("#39242a", x + i, y, 1, 5);
                else caixa(hashB(p, l) < .18 ? "#a5714a" : "#dbaf75", x + i, y, 1, 1);
              }
            }
          }
          // borda de tijolos quebrada onde um piso de pedra termina no vazio (com chão de pedra por baixo)
          if (P && topo && m.bloco(k, l + 1) === B.PEDRA && m.bloco(k, l + 2) === B.PEDRA) {
            if (m.bloco(k - 1, l) === B.VAZIO && m.bloco(k - 1, l + 1) === B.VAZIO) cx.drawImage(P["borda-esq"].c, x, y);
            else if (m.bloco(k + 1, l) === B.VAZIO && m.bloco(k + 1, l + 1) === B.VAZIO) cx.drawImage(P["borda-dir"].c, x + T - P["borda-dir"].c.width, y);
          }
          break;
        }
        case B.TABUA: {
          if (!P) { peca("tabua", x, y); break; }
          const { esq, dir } = corridaUnica(P["tampo-suspenso"], b, k, l, x, y);
          if (esq || dir) {   // tábua suspensa: correntes nas pontas até o teto, se houver um perto
            let topo = 0; for (let i = 1; i <= 6; i++) if (solidoB(m.bloco(k, l - i))) { topo = i; break; }
            const ch = P["corrente-a"].c, cxx = x + (esq ? 3 : T - 3) - Math.round(ch.width / 2);
            if (topo) for (let yy = y - P["tampo-suspenso"].topo - ch.height + 2; yy > y - topo * T + T - ch.height; yy -= ch.height) cx.drawImage(ch, cxx, yy);
          }
          break;
        }
        case B.VIGA: if (P) corrida("viga", b, k, l, x, y); else peca("viga", x, y); break;
        case B.PRATELEIRA: {
          if (P) {
            const meio = m.bloco(k - 1, l) === b && m.bloco(k + 1, l) === b, seg = k >> 1;
            if (!meio || sorteio(seg, l, 9)() < 0.3) { corrida("prateleira", b, k, l, x, y); break; }   // de vez em quando, a arte da ARTE-014
            const q = P["prateleira-meio"], w = q.c.width, sx = ((k * T) % w + w) % w;
            cx.drawImage(q.c, sx, q.topo, T, q.c.height - q.topo, x, y, T, q.c.height - q.topo);   // só a tábua
            cx.drawImage(movel(B.PRATELEIRA, seg, l, 1), (k & 1) * T, 0, T, 14, x, y - 14, T, 14);
            break;
          }
          peca("prateleira", x, y);
          const n = (k * 7 + l * 3) % 5;   // frascos e livros sobre a tábua (enfeite: não se pisa neles)
          if (n < 3) { caixa(["#4a7a6a", "#7a3a5a", "#8a7a3a"][n], x + 3 + n * 3, y - 6, 3, 6); caixa("#d8e8e0", x + 3 + n * 3, y - 6, 1, 2); }
          else { caixa("#5a2a22", x + 5, y - 7, 2, 7); caixa("#2a3a5a", x + 7, y - 6, 2, 6); }
          break;
        }
        case B.TUBO: if (P) fatiaH(P["tubo-reto"], k * T, x, y); else peca("tubo", x, y); break;
        case B.ESCADA:
          if (!P) { peca("escada", x, y); break; }
          fatiaV(P["escada-meio"], l * T, x, y);
          if (hashB(k, l) < .45) {
            const dx = x + (hashB(l, k) < .5 ? 1 : T - 4);
            const dy = y + 3 + Math.floor(hashB(k + 5, l) * 8);
            caixa("#492729", dx, dy, 3, 4);
            caixa("#d69c55", dx, dy + 1, 3, 1);
          }
          if (m.bloco(k, l - 1) !== B.ESCADA) { const t = P["escada-topo"].c; cx.drawImage(t, x + Math.round((T - t.width) / 2), y - t.height + 2); }
          break;
        case B.ACIDO: acido(est, m, k, l, x, y); break;
        case B.VAPOR:
          if (est.flags.albedo) { cx.globalAlpha = 0.8; caixa("#e8eef0", x, y, T, 5); caixa("#ffffff", x, y, T, 1); cx.globalAlpha = 0.3; caixa("#ffffff", x + 4, y + 6 + ((est.t * 20 + k * 5) % 10), 2, 3); cx.globalAlpha = 1; }
          else { cx.globalAlpha = 0.25; for (let i = 0; i < 4; i++) caixa("#c8d0d4", x + i * 4, y + 2, 2, 1); cx.globalAlpha = 1; }
          break;
      }
    }
    for (const p of m.portoes) {   // portões fechados
      if (!est.portaoFechado?.(p.k)) continue;
      const x = p.x + ox, y = p.y + oy;
      if (x > VW || x + p.w < 0 || y > VH || y + p.h < 0) continue;
      if (p.vertical) { caixa("#3a3a3e", x, y, p.w, 6); for (let i = 0; i < 4; i++) caixa("#8a8a90", x + 1 + i * 4, y, 2, 6); continue; }
      caixa("rgba(20,20,22,.6)", x, y, p.w, p.h);
      for (let i = 0; i < 3; i++) caixa("#7a7a80", x + 1 + i * 4, y, 2, p.h);
      caixa("#9a9aa0", x, y + 4, p.w, 2); caixa("#9a9aa0", x, y + p.h / 2, p.w, 2);
    }
  }

  // ---------- entidades ----------

  function caldeirao(e, est) {
    if (!quadro("caldeirao", quadroCaldeirao(e, est.aj.maquinas), e.x, e.y)) return false;
    if (e.desligada > 0) return true;
    const x = e.x, y = e.y, aviso = e.fase === "aviso", t = est.t;
    for (let i = -1; i <= 1; i++) {
      const h = 1 + Math.floor((1 + Math.sin(t * 16 + i * 4)) * (aviso ? 2 : 1.4));
      caixa("#ff9727", x + i * 4, y - 4 - h, 2, h);
      caixa("#ffe68a", x + i * 4, y - 5, 1, 1);
    }
    return true;
  }

  // chave de ferro (ARTE-020), com um reflexo de tempos em tempos; sem o atlas, a do código
  function chave(x, y, t = 0) {
    if (quadro("chave", (t % 1.05) > 0.9 ? 1 : 0, x, y)) return;
    x = Math.round(x); y = Math.round(y);
    caixa("#2a1a0a", x - 4, y - 11, 6, 6); caixa("#e8c060", x - 3, y - 10, 4, 4); caixa("#2a1a0a", x - 2, y - 9, 2, 2);   // argola
    caixa("#2a1a0a", x, y - 9, 6, 3); caixa("#e8c060", x + 1, y - 8, 5, 1);                                           // haste
    caixa("#e8c060", x + 3, y - 7, 1, 2); caixa("#e8c060", x + 5, y - 7, 1, 3);                                       // dentes
    caixa("#fff4c0", x - 2, y - 10, 1, 1);
  }

  // Antes da queda, a laje prolonga a alvenaria e a fissura cresce sob o pé.
  function laje(e, dx) {
    const k = (e.x - T / 2) / T, l = e.casaY / T - 1;
    const x = e.x - T / 2 + dx, y = Math.round(e.y) - T;
    const p = e.fase === "treme" ? 1 - e.t / .35 : 0;
    pedraDoMundo(k, l, x, y);
    caixa("rgba(176,91,43,.38)", x, y, T, T);
    caixa("#e4af70", x, y, T, 1);
    caixa("#42252a", x, y + 3, T, 1);
    caixa("#271924", x, y + T - 2, T, 2);
    const raiz = 4 + Math.floor(hashB(k, l) * 8);
    const lado = hashB(l, k) < .5 ? -1 : 1;
    for (let i = 0; i < 8 + p * 8; i++) {
      const d = i < 4 ? i : i < 9 ? 8 - i : i - 10;
      const px = x + Math.min(14, Math.max(1, raiz + lado * d));
      caixa("#20131d", px, y + i, p > .45 ? 3 : 2, 1);
      if (i < 5 || p > .2) caixa("#c58c5c", px - 1, y + i, 1, 1);
    }
    if (p > 0) {
      for (let j = 0; j < 4; j++) {
        const f = (p + j * .25) % 1;
        caixa(j % 2 ? "#99624a" : "#ca915e", x + 2 + j * 3 + lado * f * 3, y + T + f * f * 12, 2, 1);
      }
    }
  }

  function entidade(e, est) {
    const pisca = e.piscar > 0 && Math.floor(est.t * 30) % 2 === 0;
    const dl = e.desligada > 0;
    if (pisca) cx.globalAlpha = 0.4;
    const treme = e.fase === "aviso" && !dl ? Math.round(Math.sin(est.t * 50)) : 0;
    switch (e.tipo) {
      case "garrafa": {
        if (e.fase === "reposta") break;
        if (e.fase === "parada" && !e.porChefe && !e.demonstracao && e.alvoY) {   // sensor: lente e feixe tracejado até o piso
          const perto = Math.abs(est.heroi.x + est.heroi.w / 2 - e.x) < 48, fx = rec.efeitos?.feixe;
          if (fx && rec.efeitos.lente) {   // ARTE-013: lente de latão sob a prateleira e feixe tracejado até o piso; acendem com o herói perto
            cx.globalAlpha = perto ? 0.9 : 0.55;
            for (let y = e.y + 10; y < e.alvoY; y += fx.h) {
              const q = fx.quadros[perto && Math.floor(est.t * 8) % 2 ? 1 : 0], a = Math.min(fx.h, e.alvoY - y);
              cx.drawImage(q, 0, 0, fx.w, a, Math.round(e.x - fx.ox), Math.round(y), fx.w, a);
            }
            cx.globalAlpha = 1;
            efeito("lente", perto ? 1 : 0, e.x, e.y + 6);
          } else {
            caixa("#b08a40", e.x - 2, e.y - 17, 4, 3); caixa(Math.floor(est.t * 3) % 2 ? "#ff6050" : "#a03028", e.x - 1, e.y - 16, 2, 1);
            cx.globalAlpha = 0.35; for (let y = e.y + 2; y < e.alvoY; y += 6) caixa("#ff8070", e.x, y + ((est.t * 12) % 6), 1, 3); cx.globalAlpha = 1;
          }
        }
        const osc = e.fase === "aviso" ? (Math.floor(est.t * 10) % 2 ? "oscila-esq" : "oscila-dir") : null;
        const f = e.fase === "quebrada" ? (e.t > 0.1 ? "ruptura-a" : "ruptura-b") : e.fase === "caindo" ? "tombada" : osc || (Math.floor(est.t * 2) % 2 ? "selo-aceso" : "idle");
        if (!(e.conteudo === "homunculo" && garrafaHomunculo(f, e.x, e.y)) && !quadro("garrafa", f, e.x, e.y)) caixa("#3a8a4a", e.x - 4, e.y - 14, 8, 14);
        if (e.conteudo && e.conteudo !== "homunculo" && e.fase !== "quebrada") { cx.globalAlpha = 0.5 + 0.3 * Math.sin(est.t * 5); caixa("#ffd860", e.x - 2, e.y - 9, 4, 6); cx.globalAlpha = 1; }
        break;
      }
      case "djinn": {
        const recip = { fogo: "candil", vento: "jarro", fumaca: "incensario" }[e.sub], casa = e.casa;
        const aviso = e.fase === "aviso-receptaculo", dxA = aviso ? Math.round(Math.sin(est.t * 40)) : 0;
        quadro(recip, e.fase === "selado" ? "selado" : aviso ? "aviso" : "aberto", casa.x + dxA, casa.y) || caixa("#b07a40", casa.x - 5, casa.y - 10, 10, 10);
        if (e.fase === "selado" || aviso) break;
        if (e.fase === "some" && e.proximo) { cx.globalAlpha = 0.25 + 0.2 * Math.sin(est.t * 12); caixa("#b8a0d8", e.proximo.x - 8, e.proximo.y - 4, 16, 3); cx.globalAlpha = 1; break; }
        const alpha = e.fase === "surgindo" ? 1 - e.t / 0.6 : e.fase === "dissipando" ? e.t / 0.6 : 1;
        const r = retDjinn(e), bob = Math.round(Math.sin(est.t * 3));
        let f = "idle";
        if (e.fase === "surgindo" || e.fase === "dissipando") f = e.fase;
        else if (e.fase === "mira") f = "anticipation";
        else if (e.sub === "fogo") f = e.t > est.aj["djinn-fogo"].recarga_s - 0.3 ? "attack" : "idle";
        else if (e.sub === "vento") f = e.fase === "sopro" ? "attack" : "idle";
        else if (e.sub === "fumaca") f = e.garra > 0 ? "anticipation" : e.recargaGarra > 0.9 ? "attack" : "idle";
        quadro("djinn-" + e.sub, f, e.x, r.y + r.h + bob, e.olhar, alpha * (pisca ? .4 : 1)) || caixa("#e67e22", r.x, r.y, r.w, r.h);
        if (e.sub === "vento" && e.fase === "sopro") {
          const prog = 1 - e.t / est.aj["djinn-vento"].duracao_s;
          efeito("redemoinho", Math.floor(est.t * 12), e.x + e.sentido * (15 + prog * 120), e.y, { espelho: e.sentido > 0 });
        }
        break;
      }
      case "tigela": {
        const perto = Math.abs(est.heroi.x + est.heroi.w / 2 - e.x) < 70;
        quadro("tigela", e.fase === "contida" ? (perto && Math.floor(est.t * 6) % 2 ? "aviso" : "selado") : "partida", e.x, e.y) || caixa("#a06a40", e.x - 6, e.y - 7, 12, 7);
        if (e.fase === "contida") break;
        const alpha = e.fase === "surgindo" ? 1 - e.t / 0.8 : e.fase === "dissipando" ? e.t / 0.6 : 1;
        const inter = est.aj["espirito-tigela"].intervalo_ondas_s;
        const f = e.fase === "surgindo" || e.fase === "dissipando" ? e.fase : e.t < 0.4 ? "anticipation" : e.t > inter - 0.25 ? "attack" : "idle";
        quadro("espirito-tigela", f, e.x, e.y - 3 + Math.round(Math.sin(est.t * 3)), est.heroi.x > e.x ? 1 : -1, alpha);
        break;
      }
      case "homunculo": {
        quadro("homunculo", e.fase === "aviso" ? "anticipation" : (Math.floor(est.t * 3) % 2 ? "idle" : "motion-a"), e.x, e.y) || caixa("#d07aae", e.x - 5, e.y - 12, 9, 12);
        if (e.fase === "aviso") { cx.globalAlpha = 0.4; caixa("#a0e0ff", e.x - 6, e.y - 14, 12, 14); cx.globalAlpha = 1; }
        break;
      }
      case "frasco-veneno": {
        const dx = e.fase === "aviso" ? Math.round(Math.sin(est.t * 50)) : 0, giro = e.fase === "caindo" ? est.t * 8 : 0;
        frascoVeneno(e.sub, e.x + dx, e.y, giro, e.fase === "aviso" && Math.floor(est.t * 8) % 2 === 0);
        break;
      }
      case "poca-fixa":
        if (!efeito("poca", Math.floor(est.t * 3), e.x, e.y, { larguraAlvo: e.w, alpha: e.ativa ? 0.95 : 0.3 })) { cx.globalAlpha = e.ativa ? 0.85 : 0.3; caixa("#5fae3a", e.x - e.w / 2, e.y - 3, e.w, 3); }
        break;
      case "item": {
        if (e.escondido) break;
        const y = e.y - 1 + Math.round(Math.sin(est.t * 4 + e.x));
        const poder = { enxofre: "231,102,36", quintessencia: "111,72,180" }[e.item], meio = y - (poder ? 9 : 6), raio = (poder ? 17 : 11) + Math.sin(est.t * 5 + e.x);
        const luz = cx.createRadialGradient(e.x, meio, 1, e.x, meio, raio); luz.addColorStop(0, `rgba(${poder || "255,233,160"},${poder ? 0.6 : 0.4})`); luz.addColorStop(1, `rgba(${poder || "255,233,160"},0)`);
        cx.fillStyle = luz; cx.fillRect(e.x - raio, meio - raio, raio * 2, raio * 2); cx.globalAlpha = pisca ? .4 : 1;
        if (e.item === "chave") { chave(e.x, y, est.t + e.x * 0.01); break; }
        imagem(e.item, e.x, y) || caixa("#e2b53a", e.x - 4, y - 9, 8, 9);
        break;
      }
      case "retorno": {
        const aceso = est.retorno.id === e.id, q = rec.pecas?.[aceso ? "retorno-aceso" : "retorno-apagado"];
        if (q) cx.drawImage(q, Math.round(e.x - q.width / 2), Math.round(e.y - q.height + 2));
        else caixa(aceso ? "#9ff0ff" : "#8a9a9a", e.x - 8, e.y - 2, 16, 2);
        if (aceso) { cx.globalAlpha = 0.15; caixa("#ffe9a0", e.x - 6, e.y - 20, 12, 18); }
        break;
      }
      case "maquina": {
        const i = est.flags.rubedo || est.flags.astarot ? 2 : (est.flags.albedo && !e.fria ? 1 : 0);
        quadro("maquina", i, e.x, e.y) || caixa("#7a5530", e.x - 30, e.y - 95, 60, 95);
        if (i > 0 && !e.fria) imagem(i === 2 ? "vaporR" : "vapor", e.x - 15, e.y - 85, { alpha: 0.5 + 0.2 * Math.sin(est.t * 2) });
        break;
      }
      case "valvula":
        if (e.id === "TV1" && rec.pecas?.["alavanca-desligada"]) {
          const q = rec.pecas[est.flags.albedo || e.ligada ? "alavanca-ligada" : "alavanca-desligada"];
          cx.drawImage(q, Math.round(e.x - q.width / 2), Math.round(e.y - q.height - 6));
        } else imagem("valvula", e.x, e.y, { giro: e.ligada ? est.t * 6 : 0 }) || caixa("#b08040", e.x - 6, e.y - 12, 12, 12);
        break;
      case "jato": {
        caixa("#3a3a3a", e.x - 6, e.y - 5, 12, 5);
        if (e.fase === "aviso") for (let i = 0; i < 3; i++) caixa("#e8e8e8", e.x - 5 + i * 4, e.y - 8 - ((est.t * 40 + i * 6) % 10), 2, 2);
        if (e.fase === "sopro") { cx.globalAlpha = 0.5; const g = cx.createLinearGradient(0, e.y, 0, e.y - e.h); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = g; cx.fillRect(e.x - e.w / 2, e.y - e.h, e.w, e.h); }
        break;
      }
      case "desmorona": {
        if (e.y - e.casaY > 3 * T) break; // não desenhar os cacos atravessando o andar inferior
        const dx = e.fase === "treme" ? Math.round(Math.sin(est.t * 60)) : 0, y = e.y - e.h;
        if (rec.muro && e.fase !== "cai") { laje(e, dx); break; }
        const pd = rec.plat?.[e.fase === "firme" ? "desmorona-inteiro" : e.fase === "treme" ? "desmorona-rachando" : "desmorona-caindo"];
        if (pd) { cx.drawImage(pd.c, Math.round(e.x - pd.c.width / 2 + dx), Math.round(y - pd.topo)); break; }
        cx.drawImage(rec.blocos.img, rec.blocos.at("pedra-topo"), 0, T, T, Math.round(e.x - 8 + dx), Math.round(y), T, T);
        caixa("#1a1410", e.x - 4 + dx, y + 3, 1, 6); caixa("#1a1410", e.x - 3 + dx, y + 8, 5, 1); caixa("#1a1410", e.x + 3 + dx, y + 9, 1, 5);
        break;
      }
      case "porta": {
        const x = e.x - e.w / 2, y = e.y - e.h;
        if (rec.atlas.porta) {   // ARTE-020: trancada, a chave girando logo depois de abrir, e o batente vazio
          quadro("porta", e.fase !== "aberta" ? "trancada" : est.t - (e.abriuEm ?? -9) < 0.35 ? "girando" : "aberta", e.x, e.y);
          break;
        }
        if (e.fase === "aberta") { caixa("#3a2414", x - 2, y, 3, e.h); caixa("#3a2414", x + e.w - 1, y, 3, e.h); caixa("#3a2414", x - 2, y, e.w + 4, 3); break; }
        caixa("#5a3a1e", x, y, e.w, e.h); caixa("#7a5230", x + 1, y + 1, e.w - 2, e.h - 2);
        for (const yy of [8, 24, 40]) caixa("#3a3a40", x, y + yy, e.w, 2);
        caixa("#d8b060", x + e.w - 3, y + 26, 2, 3);
        if (e.trancada && !est.chaves?.has(e.sala)) {   // fechadura: espelho de latão com o buraco da chave
          caixa("#b08a3a", x + 2, y + 21, 6, 9); caixa("#e0c070", x + 2, y + 21, 6, 1);
          caixa("#1a1008", x + 4, y + 23, 2, 2); caixa("#1a1008", x + 4.5, y + 25, 1, 3);
        }
        break;
      }
      case "alavanca": {
        const q = rec.pecas?.[e.ligada ? "alavanca-ligada" : "alavanca-desligada"];
        if (q) cx.drawImage(q, Math.round(e.x - q.width / 2), Math.round(e.y - q.height - 4));
        else { caixa("#4a4a50", e.x - 4, e.y - 4, 8, 4); caixa("#c0a060", e.x + (e.ligada ? 1 : -3), e.y - 12, 2, 8); }
        if (e.ligada) { cx.globalAlpha = 0.5; caixa("#a0e0ff", e.x - 1, e.y - 18, 2, 2); }
        break;
      }
      case "plataforma": {
        const P = rec.plat;
        if (P && e.vertical) {   // tampo suspenso por correntes até o alto do trilho
          const teto = e.y0 - T;
          caixa("#392630", e.x, teto - 3, e.w, 5);
          caixa("#855642", e.x, teto - 3, e.w, 1);
          for (const gx of [6, e.w - 6]) {
            const ch = P[gx === 6 ? "corrente-a" : "corrente-b"].c;
            const centro = e.x + gx;
            for (let fim = Math.round(e.y); fim > teto; fim -= ch.height) {
              const h = Math.min(ch.height, fim - teto);
              cx.drawImage(ch, 0, ch.height - h, ch.width, h, Math.round(centro - ch.width / 2), fim - h, ch.width, h);
            }
            const roldana = P["engrenagem-" + (Math.floor((e.y - teto) / 3) % 3)].c;
            cx.drawImage(roldana, centro - 6, teto - 6, 12, 12);
          }
          const t = P["tampo-suspenso"]; cx.drawImage(t.c, Math.round(e.x + (e.w - t.c.width) / 2), Math.round(e.y - t.topo)); break;
        }
        if (P) {   // tampo preso a uma engrenagem que gira conforme o sentido
          const inicio = e.x0 + e.w / 2, fim = e.x1 + e.w / 2, trilho = e.y + 22;
          caixa("#382731", inicio, trilho, fim - inicio, 4);
          caixa("#745444", inicio, trilho, fim - inicio, 1);
          for (let u = inicio; u < fim; u += 5) caixa("#885540", u, trilho - 2, 2, 2);
          for (const u of [inicio, fim]) {
            caixa("#583631", u - 3, trilho - 3, 6, 8);
            caixa("#bb8252", u - 1, trilho, 2, 2);
          }
          const g = P["engrenagem-" + (Math.floor((e.x - e.x0) / 4) % 3)].c;
          cx.drawImage(g, Math.round(e.x + e.w / 2 - g.width / 2), Math.round(e.y + 2));
          const t = P["tampo-engrenagem"]; cx.drawImage(t.c, Math.round(e.x + (e.w - t.c.width) / 2), Math.round(e.y - t.topo)); break;
        }
        caixa("#4a4c52", e.x, e.y, e.w, e.h); caixa("#9a9ea6", e.x, e.y, e.w, 1); caixa("#2a2c30", e.x, e.y + e.h - 1, e.w, 1);
        const g = est.t * 4 * (e.dir || 1);
        for (const gx of [8, e.w - 8]) { caixa("#7a6040", e.x + gx - 3, e.y + 2, 6, 6); caixa("#3a2a1a", e.x + gx - 1 + Math.round(Math.cos(g) * 2), e.y + 4 + Math.round(Math.sin(g) * 2), 2, 2); }
        if (e.vertical) { cx.globalAlpha = 0.5; caixa("#5a5a60", e.x + e.w / 2 - 1, e.y0 - 16, 2, e.y - e.y0 + 16); }
        break;
      }
      case "alambique": {
        if (maquina("alambique", e, est, e.x + treme)) break;
        const y = e.y, x = e.x + treme;
        caixa("#3a2a1a", x - 10, y - 4, 20, 4);
        cx.fillStyle = dl ? "#6a4a30" : "#a0603a"; cx.beginPath(); cx.ellipse(x, y - 12, 10, 9, 0, 0, 7); cx.fill();
        caixa(dl ? "#5a4030" : "#8a5030", x - 3, y - 26, 6, 6); caixa("#8a5030", x + 3, y - 25, 10, 2); caixa("#8a5030", x + 11, y - 25, 2, 12);
        if (e.fase === "aviso") for (let i = 0; i < 3; i++) caixa("#9ef06a", x - 6 + i * 5, y - 20 - ((est.t * 30 + i * 4) % 8), 2, 2);
        break;
      }
      case "atanor": {
        if (!maquina("atanor", e, est)) {
          const x = e.x - e.w / 2, y = e.y - e.h;
          caixa("#5a3022", x, y, e.w, e.h); caixa("#7a4430", x + 2, y + 2, e.w - 4, 4);
          for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) caixa("#4a2618", x + k * 9 + (r % 2) * 4, y + 6 + r * 6, 1, 5);
          const bx = e.olhar > 0 ? x + e.w - 9 : x + 1;
          caixa("#1a0c08", bx, e.y - 14, 8, 10);
        }
        const brilho = dl ? 0 : e.fase === "aviso" ? 0.3 + 0.5 * (1 - e.t / est.aj.maquinas.aviso_s) : e.fase === "efeito" ? 0.6 : 0;
        if (brilho) { cx.globalAlpha = brilho; caixa("#ff9a30", e.x + e.olhar * (e.w / 2 - 4) - 4, e.y - 14, 8, 8); cx.globalAlpha = 1; }
        break;
      }
      case "prensa": {
        const topo = e.teto, y = e.y - e.h, x = e.x + (e.fase === "aviso" ? treme : 0);
        caixa("#5a5a60", e.x - 2, topo, 4, Math.max(0, y - topo)); for (let yy = topo; yy < y; yy += 4) caixa("#8a8a90", e.x - 2, yy, 4, 1);
        if (maquina("prensa", e, est, x, e.y)) break;
        caixa("#3a3a40", x - e.w / 2, y, e.w, e.h); caixa("#7a7a84", x - e.w / 2, y, e.w, 2);
        for (let k = 0; k < 6; k++) caixa("#2a2a2e", x - e.w / 2 + 2 + k * 4, y + e.h - 3, 2, 3);
        break;
      }
      case "caldeirao": {
        if (caldeirao(e, est)) break;
        const x = e.x + treme, y = e.y;
        caixa("#3a2a1a", x - 12, y - 4, 24, 4);
        cx.globalAlpha = dl ? 0.3 : 0.9; caixa("#ff8a30", x - 8, y - 6, 16, 3); cx.globalAlpha = 1;
        cx.fillStyle = "#26262a"; cx.beginPath(); cx.ellipse(x, y - 14, 12, 9, 0, 0, Math.PI); cx.fill(); caixa("#26262a", x - 12, y - 20, 24, 6);
        caixa("#c05030", x - 10, y - 20, 20, 2);
        break;
      }
      case "fole": {
        if (maquina("fole", e, est)) break;
        const abre = e.fase === "aviso" ? 1 - e.t / est.aj.maquinas.aviso_s : e.fase === "efeito" ? 0 : 0.3;
        const x = e.x, y = e.y - 10, d = e.olhar;
        cx.fillStyle = "#6a4426"; cx.beginPath();
        cx.moveTo(x - d * 20, y - 2 - abre * 8); cx.lineTo(x + d * 12, y - 1); cx.lineTo(x + d * 12, y + 1); cx.lineTo(x - d * 20, y + 2 + abre * 8); cx.closePath(); cx.fill();
        caixa("#3a2a1a", x - 14, e.y - 3, 28, 3);
        break;
      }
      case "cadinho": {
        caixa("#5a5a60", e.x - 1, e.teto, 2, Math.max(0, e.y - e.h - e.teto));
        if (!maquina("cadinho", e, est)) { caixa("#4a3a30", e.x - 6, e.y - e.h, 12, e.h - 2); caixa("#ff8a30", e.x - 4, e.y - e.h + 1, 8, 2); }
        if (e.fase === "aviso") { const r = 1 + Math.round((1 - e.t / 0.5) * 2); caixa("#ffb040", e.x - r / 2, e.y - 1, r, r + 1); }
        break;
      }
      case "tanque": {
        if (maquina("tanque", e, est)) break;
        const x = e.x - e.w / 2, y = e.y - e.h;
        if (e.fase === "quebrado") { caixa("#3a2a1a", x, e.y - 10, e.w, 10); break; }
        caixa("#4a3420", x, y, e.w, e.h); for (const yy of [4, e.h / 2, e.h - 6]) caixa("#2a2a2e", x, y + yy, e.w, 2);
        if (e.fase === "aviso") for (let i = 0; i < 3; i++) caixa("#6a7a3a", x + 5 + i * 7, y - 4 - ((est.t * 20 + i * 5) % 6), 3, 3);
        break;
      }
      case "corvo": {
        const f = e.fase === "pousado" ? "idle" : e.fase === "aviso" ? "anticipation" : e.fase === "mergulho" ? "attack" : (Math.floor(est.t * 10) % 2 ? "motion-a" : "motion-b");
        quadro("corvo", f, e.x, e.y, e.olhar) || caixa("#202024", e.x - 7, e.y - 12, 14, 12);
        break;
      }
      case "poco-acido": {   // aviso: a superfície incha no ponto da bolha, ou ferve numa faixa larga antes do vapor
        if (e.fase !== "aviso") break;
        const f = Math.min(1, 1 - e.t / e.tAviso);
        if (e.golpe === "vapor") {
          for (let i = 0; i < 7; i++) {
            const h1 = Math.round((2 + 6 * f) * Math.abs(Math.sin(est.t * 11 + i * 2.1))), x = Math.round(e.bx - 10 + i * 3);
            caixa("#75b704", x, e.y + 3 - h1, 3, h1 + 1); caixa("#e8ffb0", x, e.y + 3 - h1, 2, 1);
          }
          break;
        }
        if (efeito("bolha-aviso", Math.min(2, Math.floor(f * 3)), e.bx, e.y + 5)) break;   // ARTE-021
        const lw = 4 + Math.round(f * 12), alt = Math.round(f * 7);
        for (let i = 0; i < lw; i++) {
          const u = (i + 0.5) / lw * 2 - 1, hcol = Math.round(alt * Math.sqrt(1 - u * u)), x = Math.round(e.bx - lw / 2 + i), yt = e.y + 4 - hcol;
          caixa("#75b704", x, yt, 1, hcol + 1); caixa("#e8ffb0", x, yt, 1, 1);
        }
        caixa("#e8ffb0", Math.round(e.bx - lw / 4), e.y + 6 - alt, 2, 1);
        break;
      }
      case "bolha-acido": {   // 14 px com caveira; a prancha da ARTE-021 entra no lugar quando chegar
        if (efeito("bolha-flutua", Math.floor(e.t * 6), e.x, e.y - e.h / 2, { escala: e.esc ?? 1 })) break;   // ARTE-021
        const x0 = Math.round(e.x - 7), y0 = Math.round(e.y - 14), mole = Math.floor(e.t * 5) % 2;
        BOLHA_SOLTA.forEach((linha, l) => [...linha].forEach((ch, k) => {
          if (ch === ".") return;
          const dx = mole && l >= 5 && l <= 8 ? (k === 0 ? -1 : k === 13 ? 1 : 0) : 0;   // respira
          cx.globalAlpha = ch === "g" ? 0.72 : ch === "d" ? 0.85 : 1;
          caixa({ O: "#d0ea2d", g: "#417006", d: "#5d9d01", H: "#ffffff", w: "#e8ffb0", k: "#0c1a06" }[ch], x0 + k + dx, y0 + l, 1, 1);
        }));
        cx.globalAlpha = 1;
        break;
      }
      case "larva": {
        if (e.fase === "queimando") { larvaQueimando(e, est); break; }
        const f = e.fase === "aviso" ? "anticipation" : e.fase === "salto" ? "attack" : (Math.floor(est.t * 6) % 2 ? "motion-a" : "motion-b");
        const giro = e.fase === "sobe" ? Math.PI / 2 : e.fase === "baixa" ? -Math.PI / 2 : e.fase === "cai" ? Math.PI : 0;   // na parede, de barriga para ela
        quadro("larva", f, e.x, e.y, e.olhar, 1, 1, giro) || caixa("#8a7a4a", e.x - 6, e.y - 8, 12, 8);
        break;
      }
      case "sapo": {   // poses pela máquina de estados; o brilho marca o ponto fraco do momento
        const a = est.aj.sapo, y = e.y - (e.altura || 0), pulso = 0.55 + 0.45 * Math.sin(est.t * 18);
        const treme = e.fase === "engasgado" || e.fase === "furia" || e.fase === "entrada" ? Math.round(Math.sin(est.t * 70) * 1.5) : 0;
        const pose = { incha: "anticipation", inspira: "anticipation", agacha: "anticipation", cuspe: "anticipation", engasgado: "anticipation", furia: "attack", entrada: "attack",
                       lingua: "attack", "lingua-estendida": "attack", recolhe: "attack", salto: "motion-b", exausto: "motion-b" }[e.fase]
                     || (Math.floor(est.t * 1.5) % 2 ? "idle" : "motion-a");
        if (e.lingua > 0) {   // língua por baixo do corpo
          const l = retLingua(e, a), b = bocaSapo(e), ly = l.y + l.h / 2, x2 = b.x + e.olhar * 6;
          for (let k = 0; k <= 10; k++) { const f = k / 10; caixa(k % 3 ? "#e27d69" : "#bf5d4c", b.x + (x2 - b.x) * f - 3, b.y + (ly - b.y) * f - 3, 6, 6); }   // da ponta da língua do sprite até a faixa
          caixa("#71332b", l.x, l.y + 2, l.w, l.h - 3); caixa("#e27d69", l.x, l.y + 3, l.w, l.h - 6); caixa("#f8a890", l.x, l.y + 4, l.w, 1);   // cores da língua do sprite
          const pt = retPonta(e, a);
          if (e.fase === "lingua-estendida") { cx.globalAlpha = pulso; caixa("#ffd070", pt.x - 1, pt.y - 1, pt.w + 2, pt.h + 2); cx.globalAlpha = 1; }
          caixa("#71332b", pt.x, pt.y + 1, pt.w, pt.h - 2); caixa("#f07c66", pt.x + 1, pt.y + 2, pt.w - 2, pt.h - 4);
        }
        if (e.fase === "atordoado") imagem("sapo-atordoado", e.x, y, { olhar: e.olhar > 0 ? -1 : 0 }) || quadro("sapo", "idle", e.x, y, e.olhar);
        else quadro("sapo", pose, e.x + treme, y, e.olhar) || caixa("#5a7a3a", e.x - e.w / 2, y - e.h, e.w, e.h);
        if (e.fase === "incha") {   // aviso: a faixa por onde a língua vai passar pisca, baixa ou alta
          const l = retLingua({ ...e, lingua: 1 }, a);
          cx.globalAlpha = 0.25 + 0.35 * pulso; caixa("#ffe060", l.x, e.alta ? l.y + 4 : e.y - 2, l.w, 2); cx.globalAlpha = 1;
        }
        if (["incha", "exausto", "engasgado"].includes(e.fase)) { const g = retGarganta(e); cx.globalAlpha = 0.35 + 0.4 * pulso; caixa("#ffb040", g.x, g.y + 4, g.w, g.h - 8); cx.globalAlpha = 1; }
        if (e.fase === "atordoado") {
          const d = retDorso(e); cx.globalAlpha = 0.4 + 0.5 * pulso; caixa("#ffd060", d.x, d.y, d.w, 3); cx.globalAlpha = 1;
          for (let k = 0; k < 3; k++) { const ang = est.t * 5 + k * 2.1; caixa("#fff6b0", e.x + Math.cos(ang) * 18 - 1, y - e.h - 8 + Math.sin(ang) * 4, 3, 3); }
        }
        if (e.fase !== "atordoado") quadro("corvo", Math.floor(est.t * 6) % 2 ? 1 : 2, e.x + 5, y - 66, e.olhar);
        break;
      }
      case "bael": {
        const inv = e.invisivel > 0;
        const f = e.fase === "aviso" ? "anticipation" : e.fase === "bote" ? "attack" : (Math.floor(est.t * 6) % 2 ? "motion-a" : "motion-b");
        if (inv) for (let i = 0; i < 3; i++) quadro("bael-rastro", 0, e.x - 20 - i * 15 * e.olhar, e.y, e.olhar, 0.6);
        quadro("bael", f, e.x, e.y, e.olhar, inv ? 0.08 : 1) || caixa("#7a4a8a", e.x - 24, e.y - 50, 48, 50);
        if (e.fase === "aviso" && !inv) { cx.globalAlpha = 0.6 + 0.4 * Math.sin(est.t * 30); const dx = { sapo: -15, homem: 0, gato: 15 }[e.cabeca] * -e.olhar; caixa("#ffe060", e.x + dx - 3, e.y - 56, 6, 3); }
        break;
      }
      case "astarot": {
        if (e.montado) quadro("astarot", e.fase === "inspira" ? "anticipation" : (Math.floor(est.t * 3) % 2 ? "motion-a" : "motion-b"), e.x, e.y, e.olhar) || caixa("#6a3a3a", e.x - 36, e.y - 68, 72, 68);
        else imagem(e.fase === "aviso-bote" ? "astarot-bote" : "astarot-pe", e.x, e.y, { olhar: e.olhar > 0 ? -1 : 1 }) || caixa("#6a3a3a", e.x - 12, e.y - 48, 24, 48);
        break;
      }
    }
    if (dl && e.tipo !== "alavanca") { cx.globalAlpha = 0.6; caixa("#a0e0ff", e.x - 1, e.y - (e.h || 20) - 6 - (Math.floor(est.t * 4) % 2), 2, 2); }
    cx.globalAlpha = 1;
  }

  // vapor do frasco quebrado: os fiapos chegam um a um, formam a caveira, que sobe, ondula e se desfaz
  const CAVEIRA = ["..XXXXXXX..", ".XXXXXXXXX.", "XXXXXXXXXXX", "XX..XXX..XX", "XX..XXX..XX", "XXXXX.XXXXX",
                   ".XXXX.XXXX.", "..XXXXXXX..", "..X.X.X.X..", "..XXXXXXX.."];
  function caveiraDeVapor(p, est) {
    const forma = Math.min(1, p.t / 0.6), some = Math.min(1, (p.dur - p.t) / 0.7), roxo = p.sub === "volatil";
    const x0 = Math.round(p.x - 11), y0 = Math.round(p.y - 20 - p.t * 8);
    CAVEIRA.forEach((linha, l) => [...linha].forEach((ch, k) => {
      if (ch !== "X") return;
      const r = hashB(k, l), chega = Math.min(1, Math.max(0, forma * 1.7 - r * 0.7));
      const dx = Math.round(Math.sin(est.t * 3 + l * 0.7) * (1 - chega) * 7 + Math.sin(est.t * 2.2 + l * 0.9) * 0.7 * chega);
      const dy = Math.round((1 - chega) * 10);
      cx.globalAlpha = Math.max(0, chega * some * (0.7 + 0.3 * Math.sin(est.t * 5 + r * 6)));
      caixa(roxo ? (r < 0.3 ? "#8a6ad0" : "#d4c4f4") : (r < 0.3 ? "#58d040" : "#c8f0a0"), x0 + k * 2 + dx, y0 + l * 2 + dy, 2, 2);
    }));
    cx.globalAlpha = 1;
  }

  function perigos(est) {
    for (const p of est.perigos) {
      const x = p.x - p.w / 2, y = p.y - p.h, f = Math.min(1, p.t / 0.25), fim = Math.min(1, (p.dur - p.t) / 0.35);
      cx.globalAlpha = p.dissipa ? f * Math.min(1, (p.forca ?? 1) * 1.3) : f * fim;
      switch (p.tipo) {
        case "caveira": caveiraDeVapor(p, est); break;
        case "poca": efeito("poca", Math.floor(est.t * 3), p.x, p.y, { larguraAlvo: p.w }) || caixa("#5fae3a", x, p.y - 3, p.w, 3); break;
        case "vapor-acido": {   // coluna densa que jorra do poço, engrossa no alto e se desfaz
          const vai = Math.min(1, p.t / 0.35), some = Math.min(1, (p.dur - p.t) / 0.5), a = Math.max(0, some);
          for (let i = 0; i < 16; i++) {
            const u = (i / 16 + est.t * 0.9) % 1, sobe = u * 46 * vai, raio = 4 + u * 6, px = p.x + Math.sin(i * 2.4 + est.t * 3) * (2 + u * 6), py = p.y + 3 - sobe;
            cx.globalAlpha = a * (0.85 - 0.6 * u); cx.fillStyle = i % 3 ? "#75b704" : "#5d9d01"; cx.beginPath(); cx.arc(Math.round(px), Math.round(py), raio, 0, 7); cx.fill();
            cx.globalAlpha = a * (0.8 - 0.7 * u); cx.fillStyle = "#d0ea2d"; cx.beginPath(); cx.arc(Math.round(px - raio * 0.3), Math.round(py - raio * 0.3), raio * 0.4, 0, 7); cx.fill();
          }
          break;
        }
        case "veneno": {   // frasco jogado: poça e bolas de fumaça que sobem, se espalham e somem
          const roxo = p.sub === "volatil", forca = p.forca ?? 1, a = cx.globalAlpha;
          if (p.poca && !roxo) efeito("poca", Math.floor(est.t * 3), p.x, p.y, { larguraAlvo: p.w * 0.7, alpha: a });
          for (let i = 0; i < 9; i++) {
            const u = (i * 4 % 9 + 0.2 + 0.6 * hashB(i, 3)) / 9, v = hashB(i, 7), fase = (est.t * (0.25 + 0.2 * v) + u) % 1;   // cada bola sobe e recomeça
            const px = p.x + (u - 0.5) * p.w * 0.95 + Math.sin(est.t * 1.6 + i * 2) * 3, py = p.y - 3 - fase * p.h, raio = (6 + 5 * v) * (0.55 + 0.45 * forca) * (0.7 + 0.5 * fase);
            cx.globalAlpha = a * 0.8 * Math.sin(Math.PI * Math.min(1, fase + 0.12));
            cx.fillStyle = roxo ? "#6f48b4" : "#58d040"; cx.beginPath(); cx.arc(Math.round(px), Math.round(py), raio, 0, 7); cx.fill();
            cx.fillStyle = roxo ? "#a98ae6" : "#76db2b"; cx.beginPath(); cx.arc(Math.round(px - raio * 0.3), Math.round(py - raio * 0.35), raio * 0.45, 0, 7); cx.fill();
          }
          break;
        }
        case "gas": if (efeito("gas", p.t < 0.3 ? 0 : 1 + Math.floor(est.t * 4) % 2, p.x, p.y, { larguraAlvo: p.w })) break;   // eslint-disable-line no-fallthrough
        // sem arte: cai no desenho da nuvem
        case "nuvem":
          for (let i = 0; i < 5; i++) {
            cx.fillStyle = p.tipo === "gas" ? "rgba(120,170,60,.55)" : "rgba(111,72,180,.55)";
            cx.beginPath(); cx.ellipse(x + (i + .5) * p.w / 5, y + p.h * (0.55 + 0.15 * Math.sin(est.t * 3 + i)) - (p.tipo === "gas" ? p.t * 6 : 0), p.w / 6, p.h / 2.6, 0, 0, 7); cx.fill();
          }
          break;
        case "vapores": for (let k = 0; k < 16; k++) efeito("nuvem", k + Math.floor(est.t * 3), x + (k + 0.5) * p.w / 16, p.y, { larguraAlvo: p.w / 12, alpha: 0.85 }) || caixa("rgba(150,90,200,.4)", x + k * p.w / 16, y, p.w / 16, p.h); break;
        case "halito": {
          caixa("rgba(70,90,40,.5)", x, y, p.w, p.h);
          const im = rec.img.halito; if (im) for (let i = 0; i < 12; i++) cx.drawImage(im, x + ((i * 110 + est.t * 30) % p.w), y - 6 + (i % 2) * 10);
          caixa("rgba(200,230,140,.6)", x, y, p.w, 1);
          break;
        }
        case "lingua": { const de = p.olhar > 0 ? x : x + p.w, l = p.w * Math.min(1, p.t / 0.12); caixa("#c0506a", p.olhar > 0 ? de : de - l, y + 3, l, 5); caixa("#f08aa0", p.olhar > 0 ? de : de - l, y + 4, l, 1); break; }
        case "onda": cx.strokeStyle = "#d9c8ff"; cx.lineWidth = 2; cx.beginPath(); cx.arc(p.x, p.y, p.h, Math.PI, 0); cx.stroke(); cx.lineWidth = 1; break;
        case "vapor": { const g = cx.createLinearGradient(0, p.y, 0, y); g.addColorStop(0, "rgba(255,255,255,.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = g; cx.fillRect(x, y, p.w, p.h); break; }
        case "fogo": {
          const d = p.olhar || 1, base = d > 0 ? x : x + p.w;
          if (efeito("fogo", p.t < 0.12 ? 0 : p.dur - p.t < 0.2 ? 2 : 1, base, p.y - p.h / 2, { espelho: d > 0, larguraAlvo: p.w })) break;
          for (let i = 0; i < 9; i++) {
            const k = i / 8, len = p.w * Math.min(1, p.t / 0.15), px = base + d * k * len;
            const r = 3 + Math.sin(est.t * 30 + i) * 1.5 + k * 3;
            caixa(i % 3 ? "#ff7a20" : "#ffd060", px - r / 2, p.y - p.h / 2 - r / 2 + Math.sin(est.t * 20 + i * 2) * 2, r, r);
          }
          break;
        }
        case "sopro": pintarSopro(cx, p, est.t); break;
        case "vento": {
          if (efeito("sopro", Math.floor(est.t * 10), (p.olhar || 1) > 0 ? x : x + p.w, p.y - (p.bico ?? p.h / 2), { espelho: (p.olhar || 1) > 0, larguraAlvo: p.w })) break;
          cx.strokeStyle = "rgba(220,235,255,.6)"; const d = p.olhar || 1;
          for (let i = 0; i < 6; i++) { const xx = x + ((est.t * 160 * d + i * 23) % p.w + p.w) % p.w; cx.beginPath(); cx.moveTo(xx, y + 6 + i * 7); cx.lineTo(xx + d * 10, y + 6 + i * 7); cx.stroke(); }
          break;
        }
        case "poeira": if (efeito("poeira", p.t < 0.17 ? 0 : 1, p.x, p.y, { larguraAlvo: p.w })) break;
          for (let i = 0; i < 5; i++) caixa("rgba(200,180,150,.7)", x + i * 7 + p.t * 20 * (i - 2), p.y - 3 - p.t * 10, 3, 3); break;
        case "respingo": if (p.sub && efeito(p.sub === "metal" ? "metal-respingo" : "agua-respingo", 0, p.x, p.y)) break;
          for (let i = 0; i < 4; i++) caixa("#ffb060", p.x - 6 + i * 4, p.y - 2 - Math.sin(p.t * 10 + i) * 3, 2, 2); break;
        case "garra": case "vibora": caixa("rgba(255,255,255,.55)", x, y, p.w, p.h); break;
      }
      cx.globalAlpha = 1;
    }
  }

  function tiros(est) {
    for (const p of est.tiros) {
      switch (p.tipo) {
        case "bola": {   // bola de energia (ARTE-015); sem a arte, núcleo claro e halo desenhados aqui
          if (efeito("bola-voo", Math.floor(est.t * 14), p.x, p.y, { espelho: p.vx < 0 })) break;
          const fl = Math.sin(est.t * 40) * 0.8;
          cx.globalAlpha = 0.35; caixa("#b080ff", p.x - 6 - fl, p.y - 6 - fl, 12 + 2 * fl, 12 + 2 * fl);
          cx.globalAlpha = 0.5; for (let i = 1; i <= 3; i++) caixa("#c8a0ff", p.x - Math.sign(p.vx) * i * 4 - 1, p.y - 1 + Math.sin(est.t * 30 + i) * 1.5, 2, 2);
          cx.globalAlpha = 1; caixa("#e0c8ff", p.x - 4, p.y - 3, 8, 6); caixa("#e0c8ff", p.x - 3, p.y - 4, 6, 8); caixa("#ffffff", p.x - 2, p.y - 2, 4, 4);
          break;
        }
        case "enxofre": {   // frasco em chamas: núcleo claro e língua de fogo para trás
          const v = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / v, uy = p.vy / v;
          for (let i = 5; i >= 0; i--) {
            const r = 5 - i * 0.7 + Math.sin(est.t * 50 + i * 2) * 0.7, x = p.x - ux * i * 3, y = p.y - uy * i * 3;
            cx.fillStyle = i > 3 ? "#712d36" : i > 1 ? "#e76624" : "#ffb040"; cx.beginPath(); cx.arc(Math.round(x), Math.round(y), Math.max(1, r), 0, 7); cx.fill();
          }
          caixa("#fff4c0", p.x - 2, p.y - 2, 4, 4); caixa("#ffffff", p.x - 1, p.y - 1, 2, 2);
          break;
        }
        case "arco": {   // lua crescente de energia, com dois ecos atrás
          const s = Math.sign(p.vx), H = Math.round(p.alto / 2);
          for (const [atras, alfa, f] of [[15, 0.25, 0.7], [8, 0.5, 0.85], [0, 1, 1]]) {
            if (p.percorrido < atras) continue;
            const h2 = Math.max(4, Math.round(H * f)); cx.globalAlpha = alfa;
            for (let j = -h2; j <= h2; j++) {
              const u = j / h2, frente = Math.round((Math.sqrt(1 - u * u * 0.96) - 1) * (6 + h2 * 0.35)), g = 1 + Math.round((1 - u * u) * 5);
              const x = q => p.x + s * (frente - atras + 4 - q) - (s < 0 ? 0 : 1), y = p.y + j;
              for (let q = 0; q < g; q++) caixa(q === 0 ? "#f0e6ff" : q < 2 ? "#ffffff" : q < 4 ? "#a98ae6" : "#6f48b4", x(q), y, 1, 1);
            }
          }
          cx.globalAlpha = 1; break;
        }
        case "frasco": frascoVeneno(p.sub, p.x, p.y + 11, est.t * 14 * Math.sign(p.vx)); break;
        case "garrafa": (p.conteudo === "homunculo" && garrafaHomunculo("tombada", p.x, p.y + 6)) || quadro("garrafa", "tombada", p.x, p.y + 6) || caixa("#3a8a4a", p.x - 3, p.y - 5, 6, 10); break;
        case "barro": pintarBarro(cx, p, est.t); break;
        case "brasa": if (!efeito("brasa", Math.floor(est.t * 10), p.x, p.y, { espelho: p.vx > 0 })) caixa("#ff8a30", p.x - 3, p.y - 3, 6, 6); break;
        case "metal": if (efeito("metal-gota", Math.floor(est.t * 6), p.x, p.y)) break; caixa("#ff9a30", p.x - 2, p.y - 3, 4, 5); caixa("#ffe080", p.x - 1, p.y - 2, 2, 2); break;
        case "gota": if (p.fervente) {   // gota do caldeirão: halo quente pulsando, para não se confundir com a espuma
            cx.globalAlpha = 0.45 + 0.25 * Math.sin(est.t * 30); caixa("#ff5a30", p.x - 3, p.y - 4, 6, 7); cx.globalAlpha = 1;
          }
          if (efeito("agua-gota", Math.floor(est.t * 6), p.x, p.y)) break; caixa("#e05030", p.x - 2, p.y - 2, 4, 4); caixa("#ffb080", p.x - 1, p.y - 2, 1, 1); break;
        default: {
          const cor = { fumaca: "#9a9590", cuspe: "#7ad040", pulso: "#a0e0ff" }[p.tipo] || "#fff";
          cx.fillStyle = cor; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
          if (p.tipo === "pulso") { cx.strokeStyle = "#e0f8ff"; cx.beginPath(); cx.arc(p.x, p.y, p.r + 2 + Math.sin(est.t * 20), 0, 7); cx.stroke(); }
        }
      }
    }
  }

  function heroi(est) {
    const h = est.heroi;
    let alpha = 1;
    if (h.morto) alpha = Math.max(0, h.tMorte / 1.5);
    else if (h.inv > 0 && Math.floor(est.t * 20) % 2) alpha = 0.35;
    const x = h.x + h.w / 2, y = h.y + h.h;
    const corre = ["run-a", "run-b", "run-c", "run-b"][Math.floor(est.t * 10) % 4];
    const pose = h.morto ? (h.tMorte > 1.25 ? "hurt" : "morte") : h.inv > est.aj.heroi.invencivel_s - 0.35 ? "hurt" : h.poseMao > 0 && h.chao ? "mao" : h.tAtaque > 0 ? "attack"
      : h.escada ? (Math.floor(h.y / 6) % 2 ? "jump" : "fall") : !h.chao ? (h.vy < 0 ? "jump" : "fall") : Math.abs(h.vx) > 10 ? corre : "idle";
    const acoes = rec.atlas.heroi;
    // ARTE-016: escada de costas (o quadro anda com a posição: parado fica parado, descendo inverte), saída pelo topo, agachado
    let acao = null;
    if (acoes && !h.morto && pose !== "hurt") {
      if (h.tSaida > 0) acao = h.tSaida > 0.09 ? "saida-a" : "saida-b";
      else if (h.escada) acao = ["escada-a", "escada-b", "escada-c", "escada-d"][Math.floor(h.y / 7) % 4];
      else if (h.agachado && h.chao) acao = h.tAtaque > 0 ? "agachado-ataque" : "agachado";
    }
    const escY = h.encolhido > 0 ? 0.56 : h.agachado && !acao ? 0.66 : 1;
    if (acao) quadro("heroi", acao, x, y, h.escada ? -1 : h.olhar, alpha, h.encolhido > 0 ? 0.56 : 1);
    else if (!quadro("heroi", pose, x, y, h.olhar, alpha, escY)) caixa("#f3e6c8", h.x, h.y, h.w, h.h);
    if (h.carrega) {   // garrafa erguida acima da cabeça
      (h.carrega.conteudo === "homunculo" && garrafaHomunculo("idle", x, h.y + 2)) || quadro("garrafa", "idle", x, h.y + 2) || caixa("#3a8a4a", x - 3, h.y - 12, 6, 12);
      if (h.carrega.conteudo !== "homunculo") { cx.globalAlpha = 0.6; caixa("#ffd860", x - 2, h.y - 8, 4, 6); cx.globalAlpha = 1; }
    }
    if (h.frio > 0) { cx.globalAlpha = 0.28; caixa("#a8dcff", h.x - 3, h.y, h.w + 6, h.h); cx.globalAlpha = alpha; }
    if (h.envenenado > 0) { cx.globalAlpha = 0.25 + 0.15 * Math.sin(est.t * 10); caixa("#58d040", h.x - 3, h.y, h.w + 6, h.h); }
    if (h.lunar > 0) { cx.globalAlpha = 0.3; cx.strokeStyle = "#e0f0ff"; cx.beginPath(); cx.ellipse(x, h.y + h.h / 2, 12, h.h / 2 + 3, 0, 0, 7); cx.stroke(); }
    if (h.protegidoAnel > 0) { cx.globalAlpha = 0.5; cx.strokeStyle = "#f0f0f0"; cx.beginPath(); cx.arc(x, h.y + h.h / 2, 22, 0, 7); cx.stroke(); }
    cx.globalAlpha = 1;
  }

  function hud(est) {
    const h = est.heroi, max = est.aj.heroi.vida, s = est.mundo.salas[est.sala];
    caixa("rgba(0,0,0,.5)", 0, 0, VW, 12);
    for (let i = 0; i < max; i++) {
      const cheio = Math.max(0, Math.min(1, h.vida - i));
      caixa("#3a1e1e", 3 + i * 9, 2, 7, 7);
      if (cheio > 0) caixa(h.envenenado > 0 ? "#6ad040" : "#e04848", 3 + i * 9, 2 + 7 * (1 - cheio), 7, 7 * cheio);
    }
    let x = 8 + max * 9;
    cx.font = "8px ui-monospace,Consolas,monospace"; cx.textAlign = "left"; cx.fillStyle = "#efe6d6";
    const icone = (nome, ativo, rotulo) => {
      if (!ativo) return;
      const im = rec.img[nome];
      if (im) cx.drawImage(im, x, 1, Math.round(im.width * 10 / im.height), 10); else caixa("#e2b53a", x, 2, 6, 8);
      x += 11; if (rotulo) { cx.fillText(rotulo, x, 9); x += cx.measureText(rotulo).width + 3; }
    };
    icone("materia-negra", est.flags.materia); icone("prata", est.flags.prata); icone("anel", est.flags.anel);
    if (est.flags.anel) { caixa("#555", x, 4, 16, 3); caixa("#f0f0f0", x, 4, 16 * h.anelCarga / 3, 3); x += 20; }
    for (const [n, t] of [["mercurio", h.mercurio], ["marte", h.marte], ["lunar", h.lunar], [h.arma === "veneno" ? "pote-" + (h.armaSub === "volatil" ? "volatil" : "verde") : h.arma, h.arma ? h.armaT : 0]]) icone(n, t > 0, Math.ceil(t) + "");
    cx.textAlign = "right"; cx.fillStyle = "#c9b99f"; cx.fillText(`${est.sala} ${s?.title || ""}`, VW - 3, 9);
    const pl = est.placar;
    if (pl) {   // placar embaixo do nome da sala; conquista nova numa faixa no alto
      cx.fillStyle = "#ffe7a0"; cx.fillText(String(pl.pontos).padStart(7, "0"), VW - 3, 19);
      const a = pl.avisos[0];
      if (a) {
        cx.textAlign = "center"; const w = Math.min(VW - 8, cx.measureText(a.texto).width + 16), y = 30, al = Math.min(1, a.t * 4, (3 - a.t) * 2);
        cx.globalAlpha = al; caixa("rgba(20,12,4,.85)", VW / 2 - w / 2, y - 9, w, 13); caixa("#c08a2a", VW / 2 - w / 2, y + 3, w, 1);
        cx.fillStyle = "#ffe7a0"; cx.fillText("★ " + a.texto, VW / 2, y); cx.globalAlpha = 1;
      }
    }
    const c = chefeAtivo(est);
    if (c) {
      const base = VH - (est.debug?.ativo && est.debug.folga || 0);   // acima dos botões do debug no celular deitado
      caixa("rgba(0,0,0,.6)", 60, base - 10, 200, 7); caixa("#a02a3a", 61, base - 9, 198 * c.vida / c.vidaMax, 5);
      cx.textAlign = "center"; cx.fillStyle = "#fff";
      cx.fillText({ sapo: "Sapo do nigredo", bael: "Bael", astarot: "Astarot" }[c.chefe] + (c.fase === "atordoado" || c.atordoado > 0 ? " · atordoado" : ""), VW / 2, base - 12);
    }
    if (est.fimDeJogo) {
      caixa("rgba(0,0,0,.7)", 0, 0, VW, VH);
      cx.textAlign = "center"; cx.fillStyle = "#ffe7a0"; cx.font = "bold 12px Georgia,serif";
      cx.fillText("Fim do protótipo do Laboratório", VW / 2, VH / 2 - 4);
      cx.font = "9px Georgia,serif"; cx.fillStyle = "#efe6d6"; if (!est.toque && !est.controle) cx.fillText("Aperte R para recomeçar.", VW / 2, VH / 2 + 12);
      if (pl) cx.fillText(`${pl.pontos} pontos · ${pl.conquistas.length} de ${CONQUISTAS.length} conquistas`, VW / 2, VH / 2 + 26);
    }
  }

  // modo debug (tecla 0): painel de opções, seta do caminho e setas de troca de sala.
  // Os textos do debug não vão para a tela de 320 × 240: ficam numa lista, em coordenadas do jogo, e principal.js os escreve
  // numa camada por cima, na resolução do aparelho (pedido do autor, 24/12/2026). O HUD continua na resolução do jogo.
  const textosDebug = [];
  const tam = () => parseFloat(cx.font) || 8;
  function alto(texto, x, y, { fundo = null } = {}) {
    textosDebug.push({ texto, x, y, cor: cx.fillStyle, tam: tam(), negrito: cx.font.startsWith("bold"), alinhar: cx.textAlign, fundo });
  }
  function triangulo(x, y, ang, tam, cor) {
    cx.save(); cx.translate(x, y); cx.rotate(ang); cx.fillStyle = cor;
    cx.beginPath(); cx.moveTo(tam, 0); cx.lineTo(-tam * 0.7, -tam * 0.75); cx.lineTo(-tam * 0.3, 0); cx.lineTo(-tam * 0.7, tam * 0.75); cx.closePath();
    cx.fill(); cx.strokeStyle = "#000"; cx.lineWidth = 1; cx.stroke(); cx.restore();
  }
  function depuracao(est) {
    const d = est.debug; if (!d?.ativo) return;
    const c = est.cam, h = est.heroi;
    cx.font = "8px ui-monospace,Consolas,monospace"; cx.textBaseline = "alphabetic";
    if (d.caminho) {
      const a = alvoDoCaminho(est);
      if (a) {
        const ax = a.x - c.x, ay = a.y - c.y, hx = h.x + h.w / 2 - c.x, hy = h.y + h.h / 2 - c.y;
        const ang = Math.atan2(ay - hy, ax - hx), dist = Math.hypot(ax - hx, ay - hy);
        const pulso = 0.6 + 0.4 * Math.sin(est.t * 8);
        cx.globalAlpha = pulso;
        if (dist > 30) triangulo(hx + Math.cos(ang) * 26, hy + Math.sin(ang) * 26, ang, 8, "#7dffb0");
        if (ax > -4 && ax < VW + 4 && ay > -4 && ay < VH + 4) {   // o destino na tela: um anel
          cx.strokeStyle = "#7dffb0"; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(ax, ay, 6 + 2 * Math.sin(est.t * 6), 0, Math.PI * 2); cx.stroke();
        }
        cx.globalAlpha = 1;
      }
    }
    if (d.nomes) {   // um rótulo acima de cada elemento visível; sobe um pouco quando encostaria em outro
      cx.font = "7px ui-monospace,Consolas,monospace"; cx.textAlign = "center";
      const usados = [];
      for (const q of rotulos(est)) {
        const sx = Math.round(q.x - c.x), w = Math.ceil(cx.measureText(q.texto).width) + 4;
        let sy = Math.round(q.y - c.y) - 3;
        if (sx < -w || sx > VW + w || sy > VH + 20) continue;
        sy = Math.max(sy, 22);   // topo acima da tela (escada que vem de cima): o rótulo fica logo abaixo do HUD
        for (let n = 0; n < 4 && usados.some(u => Math.abs(u.x - sx) < (u.w + w) / 2 && Math.abs(u.y - sy) < 9); n++) sy -= 9;
        usados.push({ x: sx, y: sy, w });
        cx.fillStyle = q.heroi ? "#9cff9c" : q.perigo ? "#ff9a6a" : q.cenario ? "#9ad4ff" : q.decoracao ? "#d8b4ff" : "#f0e6c8"; alto(q.texto, sx, sy, { fundo: "rgba(0,0,0,.65)" });
      }
      cx.font = "8px ui-monospace,Consolas,monospace";
    }
    if (d.telas) {
      const ang = { R: 0, D: Math.PI / 2, L: Math.PI, U: -Math.PI / 2 };
      for (const s of saidas(est)) {
        const r = retSeta(s.lado, d.folga, VW, VH), mx = r.x + r.w / 2, my = r.y + r.h / 2;
        caixa("rgba(0,0,0,.55)", r.x, r.y, r.w, r.h);
        triangulo(mx, my, ang[s.lado], 8, "#ffd75a");
        cx.fillStyle = "#fff"; cx.textAlign = "center";
        if (s.lado === "U") { cx.textAlign = "left"; alto(s.destino, r.x + r.w + 3, my + 3); }   // à direita, longe do nome da sala
        else alto(s.destino, mx, s.lado === "D" ? r.y - 3 : r.y + r.h + 9);
      }
      // minimapa: salas da planta, ligações (vermelhas se o portão está fechado), rota percorrida e a sala atual piscando
      const MAPA = mapaDe(d), mm = est.mundo, rota = mm.rota, iAqui = rota.indexOf(est.sala);
      caixa("rgba(10,10,20,.78)", MAPA.x - 3, MAPA.y - 3, 7 * MAPA.cw + 4, 5 * MAPA.ch + 4);
      for (const k of mm.ligacoes) {
        const [a, b] = k.split("|"), ra = retSalaMapa(a, d), rb = retSalaMapa(b, d);
        const fechado = motivoFechado(k, est) && k !== "saida";
        cx.fillStyle = fechado ? "#ff4040" : "#e0d0a0";
        if (a[0] === b[0]) caixa(cx.fillStyle, ra.x + ra.w / 2 - 0.5, Math.min(ra.y, rb.y) + ra.h, 1, MAPA.ch - ra.h);
        else caixa(cx.fillStyle, Math.min(ra.x, rb.x) + ra.w, ra.y + ra.h / 2 - 0.5, MAPA.cw - ra.w, 1);
      }
      for (const id of Object.keys(mm.salas)) {
        const q = retSalaMapa(id, d), i = rota.indexOf(id), s = mm.salas[id];
        const cor = id === est.sala ? (Math.floor(est.t * 4) % 2 ? "#ffd75a" : "#fff4c0")
          : s.arena && !est.flags[s.arena] ? "#7a2a3a" : i < 0 ? "#3a3a48" : i < iAqui ? "#4a6a8a" : "#5a5a6a";
        caixa(cor, q.x, q.y, q.w, q.h);
      }
      // em qual sala o herói está
      const titulo = est.mundo.salas[est.sala]?.title || "";
      const w = Math.max(64, cx.measureText(titulo).width + 12);
      const mx = d.toque ? Math.min(226, VW - w / 2 - 3) : VW / 2;   // no celular, à direita do mapa grande, sem sair da visão estreita do zoom
      cx.font = "bold 12px ui-monospace,Consolas,monospace"; cx.textAlign = "center";
      caixa("rgba(0,0,0,.6)", mx - w / 2, 40, w, 26);
      cx.fillStyle = "#ffd75a"; alto("sala " + est.sala, mx, 52);
      cx.font = "8px ui-monospace,Consolas,monospace"; cx.fillStyle = "#efe6d6"; alto(titulo, mx, 62);
    }
    if (d.caminho) {
      const objetivo = alvoDoCaminho(est)?.dica, contexto = dicaProxima(est);
      cx.font = "8px ui-monospace,Consolas,monospace"; cx.textAlign = "center";
      const linhas = [];
      for (const frase of [...new Set([objetivo, contexto].filter(Boolean))]) {
        let linha = "";
        for (const palavra of frase.split(" ")) {
          if (linha && cx.measureText(linha + " " + palavra).width > VW - 16) { linhas.push(linha); linha = palavra; }
          else linha += (linha ? " " : "") + palavra;
        }
        if (linha) linhas.push(linha);
      }
      const base = VH - Math.max(64, (d.folga || 0) + 52);
      cx.fillStyle = "#baffca";
      linhas.forEach((linha, i) => alto(linha, VW / 2, base - (linhas.length - i - 1) * 10, { fundo: "rgba(0,0,0,.85)" }));
    }
    if (d.toque) return;   // no celular, as opções são os botões de baixo
    const p = PAINEL;
    caixa("rgba(10,10,20,.78)", p.x, p.y, p.w, 12 + OPCOES.length * p.linha + 2);
    cx.textAlign = "left"; cx.fillStyle = "#ff8a5a"; alto("DEBUG (0)", p.x + 3, p.y + 9);
    OPCOES.forEach((o, i) => {
      const r = linhaOpcao(i), on = !!d[o.k];
      caixa(on ? "#3a6a3a" : "#333", r.x + 3, r.y + 2, 6, 6);
      if (on) caixa("#9cff9c", r.x + 4, r.y + 3, 4, 4);
      cx.fillStyle = on ? "#fff" : "#aaa"; alto(o.rotulo, r.x + 12, r.y + 8);
    });
  }

  // partículas: quadrados de 1 a 3 px; as de brilho somam luz
  function particulas(est) {
    if (!est.particulas?.length) return;
    for (const q of est.particulas) {
      const v = aparencia(q);
      cx.globalCompositeOperation = v.brilho ? "lighter" : "source-over"; cx.globalAlpha = v.alfa;
      caixa(v.cor, q.x - v.tam / 2, q.y - v.tam / 2, v.tam, v.tam);
    }
    cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;
  }

  const fundoPrimeiro = new Set(["maquina", "jato", "retorno", "alavanca", "porta", "tanque", "atanor", "alambique", "caldeirao", "fole", "plataforma", "desmorona"]);
  const desenhar = function (est) {
    textosDebug.length = 0;
    VW = est.vistaW || TELA_W; VH = est.vistaH || TELA_H;   // visão: 320 × 240, ou menos no modo zoom do celular
    fundo(est);
    const c = est.cam;
    cx.save(); cx.translate(-Math.round(c.x), -Math.round(c.y)); pintarDecoracao(cx, est, c, VW, VH); cx.restore();
    blocos(est);
    const tr = est.tremor > 0 ? Math.round(Math.sin(est.t * 90) * 3 * Math.min(1, est.tremor / 0.35)) : 0;
    cx.save(); cx.translate(-Math.round(c.x) + tr, -Math.round(c.y));
    const visivel = e => e.tipo === "plataforma"
      ? (e.x1 ?? e.x) + e.w >= c.x && (e.x0 ?? e.x) <= c.x + VW &&
        (e.y1 ?? e.y) + 28 >= c.y && (e.y0 ?? e.y) - 22 <= c.y + VH
      : e.x > c.x - 120 - (e.largo || 0) && e.x < c.x + VW + 120 + (e.largo || 0) && e.y > c.y - 40 && e.y < c.y + VH + 140;
    pintarSelos(cx, est, c, VW);
    for (const n of ATRAS) for (const e of est.entidades) if (e.tipo === n && visivel(e)) pintarGrande(cx, e, est);
    for (const e of est.entidades) if (fundoPrimeiro.has(e.tipo) && visivel(e)) entidade(e, est);
    for (const e of est.entidades) if (!fundoPrimeiro.has(e.tipo) && !ATRAS.includes(e.tipo) && visivel(e)) { if (!pintarGrande(cx, e, est)) entidade(e, est); }
    perigos(est);
    heroi(est);
    tiros(est);
    if (est.placar?.flutua.length) {   // pontos ganhos, subindo e sumindo
      cx.font = "bold 8px ui-monospace,Consolas,monospace"; cx.textAlign = "center";
      for (const f of est.placar.flutua) { const y = Math.round(f.y - f.t * 18); cx.globalAlpha = Math.min(1, (1 - f.t) * 3); cx.fillStyle = "#000"; cx.fillText(f.texto, Math.round(f.x) + 1, y + 1); cx.fillStyle = "#ffe7a0"; cx.fillText(f.texto, Math.round(f.x), y); }
      cx.globalAlpha = 1; cx.font = "8px ui-monospace,Consolas,monospace";
    }
    particulas(est);
    for (const f of est.faiscas) {   // faíscas, saída da mão, impacto e ricochete da bola: um quadro a cada 0,08 s, sem repetir
      if (f.explosao) {   // clarão, bola de fogo que se rasga e anel
        const u = Math.min(1, f.t / 0.35), R = est.aj.enxofre.raio; if (u >= 1) continue;
        for (let i = 0; i < 9; i++) {
          const a = i * 2.4, d = R * 0.62 * u * (0.5 + 0.5 * hashB(i, 5)), r = (R * 0.5) * (1 - u) * (0.7 + 0.5 * hashB(i, 9)) + 1;
          cx.fillStyle = u < 0.25 ? "#fff4c0" : i % 3 === 0 ? "#712d36" : i % 3 === 1 ? "#e76624" : "#ffb040";
          cx.beginPath(); cx.arc(Math.round(f.x + Math.cos(a) * d), Math.round(f.y + Math.sin(a) * d - u * 6), r, 0, 7); cx.fill();
        }
        cx.globalAlpha = 1 - u; for (let i = 0; i < 28; i++) { const a = i * Math.PI / 14; caixa("#ffb040", Math.round(f.x + Math.cos(a) * R * (0.4 + 0.6 * u)), Math.round(f.y + Math.sin(a) * R * (0.4 + 0.6 * u)), 1, 1); }
        cx.globalAlpha = 1; continue;
      }
      if (f.bolha && efeito("bolha-estouro", Math.min(2, Math.floor(f.t / 0.08)), f.x, f.y, { escala: f.esc ?? 1 })) continue;   // ARTE-021
      if (f.bolha) {   // estouro da bolha: anel de gotas que se abre e some
        const r = 3 + f.t * 40; cx.globalAlpha = Math.max(0, 1 - f.t / 0.24);
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; caixa(i % 2 ? "#8ae040" : "#e8ffb0", Math.round(f.x + Math.cos(a) * r), Math.round(f.y + Math.sin(a) * r), 1, 1); }
        cx.globalAlpha = 1; continue;
      }
      if (f.frasco) { cx.globalAlpha = Math.min(1, (0.5 - f.t) / 0.15); cx.drawImage(venenos[`${f.frasco}-${f.t < 0.1 ? "racha" : "cacos"}`], Math.round(f.x) - VENENO_W / 2, Math.round(f.y) - VENENO_H); cx.globalAlpha = 1; continue; }
      const n = rec.efeitos?.[f.tipo]?.quadros.length;
      if (f.tipo && n && efeito(f.tipo, Math.min(n - 1, Math.floor(f.t / 0.08)), f.x, f.y, { espelho: !!f.espelho })) continue;
      efeito("acerto", Math.floor(f.t / 0.08), f.x, f.y) || caixa("#fff", f.x - 2, f.y - 2, 4, 4);
    }
    cx.restore();
    hud(est);
    // Sinal verde junto ao comando: só aparece quando ele pode ser usado com efeito.
    cx.font = "bold 8px ui-monospace,Consolas,monospace"; cx.textAlign = "center";
    for (const e of comandosProntos(est)) {
      const x = Math.round(e.x - c.x), y = Math.round(e.y - Math.min(e.h || 14, 42) - c.y - 9 + Math.sin(est.t * 5) * 2);
      if (x < 18 || x > VW - 18 || y < 20 || y > VH - 10) continue;
      triangulo(x, y, Math.PI / 2, 5, "#7dffb0");
      cx.fillStyle = "#baffca"; alto(est.toque || est.controle ? "AÇÃO" : "X · AÇÃO", x, y - 8, { fundo: "rgba(0,0,0,.85)" });
    }
    depuracao(est);
  };
  desenhar.textosDebug = textosDebug;   // lidos por principal.js depois de cada quadro
  return desenhar;
}
