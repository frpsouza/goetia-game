// Desenho no canvas, com as artes que já existem; retângulos onde a arte ainda não chegou.

import { W, H, VX, chave, vizinha, ligada, motivoFechada } from "./planta.js";
import { retDjinn, retEspirito } from "./entidades.js";
import { chefeDaSala } from "./jogo.js";

const A = new URL("../../../assets/", import.meta.url).href;   // relativo a este módulo, vale para qualquer página
const ATLAS_LAB = A + "animations/laboratorio/";
const ATLAS_NOVAS = A + "animations/novas-criaturas/";
const IMG = A + "posters/img/";
const SPR = A + "sprites/laboratorio/sprites/";

// Imagens grandes reduzidas uma vez para a altura no jogo.
const REDUZIR = {
  heroi: [IMG + "abramelin.webp", 64], candil: [IMG + "candil.webp", 20], fogo: [IMG + "fogo.webp", 54],
  jarro: [IMG + "jarro.webp", 22], vento: [IMG + "vento.webp", 64], incensario: [IMG + "incensario.webp", 22],
  fumaca: [IMG + "fumaca.webp", 48], tigela: [IMG + "tigela.webp", 14], aprisionado: [IMG + "aprisionado.webp", 42],
  "elixir-solar": [IMG + "frasco-solar.webp", 18], mercurio: [IMG + "frasco-mercurio.webp", 18], marte: [IMG + "frasco-marte.webp", 18],
  lunar: [IMG + "frasco-lunar.webp", 18], jupiter: [IMG + "frasco-jupiter.webp", 18], antidoto: [IMG + "frasco-antidoto.webp", 18],
  pedra: [IMG + "frasco-filosofal.webp", 20], verde: [IMG + "frasco-verde.webp", 20], volatil: [IMG + "frasco-volatil.webp", 22],
};
const SOLTAS = {
  "materia-negra": SPR + "materia-negra.png", prata: SPR + "prata.png", anel: SPR + "anel-prata.png", valvula: SPR + "valvula-bronze.png",
  vapor: SPR + "vapor-albedo.png", vaporR: SPR + "vapor-rubedo.png", halito: SPR + "halito-astarot.png",
  "astarot-pe": SPR + "astarot-a-pe-idle.png", "astarot-bote": SPR + "astarot-a-pe-bote.png", "sapo-atordoado": SPR + "sapo-atordoado.png",
};
const ATLAS = {
  garrafa: [ATLAS_LAB, "garrafa"], "diabo-solto": [ATLAS_LAB, "diabo-solto"], bael: [ATLAS_LAB, "bael"], "bael-rastro": [ATLAS_LAB, "bael-rastro"],
  astarot: [ATLAS_LAB, "astarot-montado"], maquina: [ATLAS_LAB, "maquina"], corvo: [ATLAS_LAB, "corvo"],
  heroi: [ATLAS_LAB, "abramelin"], candil: [ATLAS_LAB, "candil"], "djinn-fogo": [ATLAS_LAB, "djinn-fogo"], jarro: [ATLAS_LAB, "jarro"], "djinn-vento": [ATLAS_LAB, "djinn-vento"],
  incensario: [ATLAS_LAB, "incensario"], "djinn-fumaca": [ATLAS_LAB, "djinn-fumaca"], tigela: [ATLAS_LAB, "tigela"], "espirito-tigela": [ATLAS_LAB, "espirito-tigela"], sapo: [ATLAS_NOVAS, "sapo-do-nigredo"], homunculo: [ATLAS_NOVAS, "homunculo"],
};

function carregar(url) {
  return new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
}

function reduzir(img, alt) {
  const esc = alt / img.height, w = Math.max(1, Math.round(img.width * esc));
  // reduções sucessivas pela metade deixam a arte limpa
  let src = img, sw = img.width, sh = img.height;
  while (sh / 2 > alt) {
    const c = document.createElement("canvas"); c.width = Math.round(sw / 2); c.height = Math.round(sh / 2);
    const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, sw, sh, 0, 0, c.width, c.height);
    src = c; sw = c.width; sh = c.height;
  }
  const c = document.createElement("canvas"); c.width = w; c.height = alt;
  const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, sw, sh, 0, 0, w, alt);
  return c;
}

export async function carregarRecursos() {
  const r = { img: {}, atlas: {} };
  const [mLab, mNovas] = await Promise.all([
    fetch(ATLAS_LAB + "manifest.json").then(x => x.json()).catch(() => ({ items: [] })),
    fetch(ATLAS_NOVAS + "manifest.json").then(x => x.json()).catch(() => ({ creatures: [] })),
  ]);
  const info = { [ATLAS_LAB]: Object.fromEntries((mLab.items || []).map(i => [i.id, i])),
                 [ATLAS_NOVAS]: Object.fromEntries((mNovas.creatures || []).map(i => [i.id, i])) };
  const tarefas = [];
  for (const [k, [url, alt]] of Object.entries(REDUZIR)) tarefas.push(carregar(url).then(i => { if (i) r.img[k] = reduzir(i, alt); }));
  for (const [k, url] of Object.entries(SOLTAS)) tarefas.push(carregar(url).then(i => { if (i) r.img[k] = i; }));
  for (const [k, [base, id]] of Object.entries(ATLAS)) {
    const m = info[base][id]; if (!m) continue;
    tarefas.push(carregar(base + m.atlas).then(i => { if (i) r.atlas[k] = { img: i, fw: m.frameWidth, fh: m.frameHeight, ox: m.origin.x, oy: m.origin.y, frames: m.frames }; }));
  }
  const cen = info[ATLAS_LAB].cenario, fundo = info[ATLAS_LAB]["fundo-laboratorio"], ef = info[ATLAS_LAB].efeitos;
  if (ef) tarefas.push(carregar(ATLAS_LAB + ef.atlas).then(i => { if (i) r.efeitos = { img: i, e: ef.effects }; }));
  if (cen) tarefas.push(carregar(ATLAS_LAB + cen.atlas).then(i => { if (i) r.cenario = { img: i, p: cen.pieces }; }));
  if (fundo) tarefas.push(carregar(ATLAS_LAB + fundo.atlas).then(i => { if (i) r.fundo = i; }));
  await Promise.all(tarefas);
  return r;
}

const COR_ESTAGIO = { n: ["#2c2620", "#3b342c"], a: ["#45423c", "#5e5a52"], r: ["#3f2b26", "#5a3f37"] };

export function criarDesenho(cx, rec) {
  cx.imageSmoothingEnabled = false;

  // quadro de atlas; atlas olham para a esquerda: olhar > 0 espelha
  function quadro(nome, i, x, y, olhar = -1, alpha = 1) {
    const a = rec.atlas[nome]; if (!a) return false;
    i = typeof i === "string" ? Math.max(0, a.frames.indexOf(i)) : i;
    cx.save(); cx.globalAlpha *= alpha; cx.translate(Math.round(x), Math.round(y));
    if (olhar > 0) cx.scale(-1, 1);
    cx.drawImage(a.img, i * a.fw, 0, a.fw, a.fh, -a.ox, -a.oy, a.fw, a.fh);
    cx.restore(); return true;
  }
  function imagem(nome, x, y, { olhar = 0, alpha = 1, giro = 0 } = {}) {   // x centro, y base
    const im = rec.img[nome]; if (!im) return false;
    cx.save(); cx.globalAlpha *= alpha; cx.translate(Math.round(x), Math.round(y));
    if (giro) cx.rotate(giro);
    if (olhar) cx.scale(olhar, 1);
    cx.drawImage(im, -Math.round(im.width / 2), -im.height);
    cx.restore(); return true;
  }
  // quadro i do efeito `nome`, com o apoio em (x, y); larguraAlvo estica na horizontal (nuvem, poça)
  function efeito(nome, i, x, y, { espelho = false, larguraAlvo = 0, alpha = 1 } = {}) {
    const E = rec.efeitos; if (!E || !E.e[nome]) return false;
    const d = E.e[nome], k = ((i % d.frames) + d.frames) % d.frames;
    const esc = larguraAlvo ? larguraAlvo / d.frameWidth : 1;
    cx.save(); cx.globalAlpha *= alpha; cx.translate(Math.round(x), Math.round(y)); cx.scale(espelho ? -esc : esc, 1);
    cx.drawImage(E.img, k * d.frameWidth, d.y, d.frameWidth, d.frameHeight, -d.origin.x, -d.origin.y, d.frameWidth, d.frameHeight);
    cx.restore(); return true;
  }
  const caixa = (cor, x, y, w, h) => { cx.fillStyle = cor; cx.fillRect(Math.round(x), Math.round(y), w, h); };

  function cenario(est) {
    const s = est.planta.salas[est.sala], [c1, c2] = COR_ESTAGIO[s.stage];
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2);
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    if (rec.fundo) {   // fundo passivo, escurecido, com a luz do estágio por cima
      cx.globalAlpha = 0.75; cx.drawImage(rec.fundo, 0, 0); cx.globalAlpha = 0.35; cx.fillStyle = g; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1;
    } else {
      cx.fillStyle = "rgba(0,0,0,.16)";
      for (let x = 20; x < W; x += 110) { cx.fillRect(x, 40, 70, H - 80); }
    }
    const C = rec.cenario;
    const peca = (n, x, y, w, h, sx = 0, sy = 0, sw, sh) => { const q = C.p[n]; cx.drawImage(C.img, q.x + sx, q.y + sy, sw ?? q.w, sh ?? q.h, Math.round(x), Math.round(y), w ?? (sw ?? q.w), h ?? (sh ?? q.h)); };
    for (const r of est.geo.sol) {
      if (C && !r.parede) {   // piso de blocos: a primeira fileira com a borda iluminada, as de baixo sem ela
        cx.save(); cx.beginPath(); cx.rect(r.x, r.y, r.w, H - r.y); cx.clip();
        for (let x = r.x; x < r.x + r.w; x += 32) {
          peca("bloco", x, r.y);
          for (let y = r.y + 32; y < H; y += 22) peca("bloco", x, y, 32, 22, 0, 10, 32, 22);
        }
        const sombra = cx.createLinearGradient(0, r.y + 20, 0, r.y + 120);
        sombra.addColorStop(0, "rgba(10,6,12,.25)"); sombra.addColorStop(1, "rgba(10,6,12,.75)");
        cx.fillStyle = sombra; cx.fillRect(r.x, r.y + 20, r.w, H - r.y);
        cx.restore(); continue;
      }
      if (r.parede) { caixa("#14110d", r.x, r.y, r.w, r.h); continue; }
      caixa("#5f5242", r.x, r.y, r.w, r.h);
      cx.fillStyle = "#4f4436"; for (let x = r.x; x < r.x + r.w; x += 32) for (let y = r.y + 10; y < H; y += 16) cx.fillRect(x + ((y / 16) % 2) * 16, y, 1, 15);
      caixa("#c9a56a", r.x, r.y, r.w, 3);
    }
    for (const r of est.geo.plat) if (r.vapor) {
      cx.globalAlpha = 0.85; caixa("#dfe6ea", r.x, r.y, r.w, r.h); caixa("#ffffff", r.x, r.y, r.w, 2);
      cx.globalAlpha = 0.35; for (let i = 0; i < 4; i++) caixa("#ffffff", r.x + 6 + i * (r.w - 12) / 3, r.y + r.h + ((est.t * 30 + i * 11) % 40), 3, 6);
      cx.globalAlpha = 1;
    }
    for (const r of est.geo.plat) if (!r.vapor && C) {
      const e = C.p["plataforma-esq"], d = C.p["plataforma-dir"], m = C.p["plataforma-meio"];
      cx.save(); cx.beginPath(); cx.rect(r.x, r.y, r.w, 20); cx.clip();
      for (let x = r.x + e.w; x < r.x + r.w - d.w; x += m.w) peca("plataforma-meio", x, r.y);
      peca("plataforma-esq", r.x, r.y); peca("plataforma-dir", r.x + r.w - d.w, r.y);
      cx.restore();
    }
    for (const r of est.geo.plat) if (!r.vapor && !C) { caixa("#7a5a36", r.x, r.y, r.w, r.h); caixa("#d8b47a", r.x, r.y, r.w, 2); caixa("#4a3420", r.x, r.y + r.h - 2, r.w, 2); }
    for (const gr of est.geo.grades) if (C) {
      const q = C.p["grade-fechada"];
      peca("grade-fechada", gr.lado === "L" ? -12 : W - q.w + 12, gr.y + gr.h - q.h);
    } else {
      cx.fillStyle = "#6d6a66"; for (let i = 0; i < 3; i++) cx.fillRect(gr.x + i * 4, gr.y, 2, gr.h);
      cx.fillRect(gr.x, gr.y, 10, 2); cx.fillRect(gr.x, gr.y + gr.h / 2, 10, 2);
    }
    // passagens verticais
    for (const lado of ["U", "D"]) {
      const v = vizinha(est.planta, est.sala, lado); if (!ligada(est.planta, est.sala, v)) continue;
      const x = (VX[chave(est.sala, v)] ?? 50) / 100 * W, fechada = motivoFechada(est.planta, est, est.sala, v);
      cx.fillStyle = fechada ? "#8a5a5a" : "#7fb0ff"; cx.font = "bold 11px ui-monospace,monospace"; cx.textAlign = "center";
      cx.fillText((lado === "U" ? "▲ " : "▼ ") + (fechada ? "fechada" : v), x, lado === "U" ? 38 : H - 4);
      if (!fechada) { cx.globalAlpha = 0.25; caixa("#7fb0ff", x - 14, lado === "U" ? 24 : H - 30, 28, 30); cx.globalAlpha = 1; }
    }
  }

  function entidade(e, est) {
    const pisca = e.piscar > 0 && Math.floor(est.t * 30) % 2 === 0;
    if (pisca) cx.globalAlpha = 0.4;
    switch (e.tipo) {
      case "garrafa": {
        if (e.fase === "reposta") break;
        const osc = e.fase === "aviso" ? (Math.floor(est.t * 10) % 2 ? "oscila-esq" : "oscila-dir") : null;
        const f = e.fase === "quebrada" ? (e.t > 0.1 ? "ruptura-a" : "ruptura-b") : e.fase === "caindo" ? "tombada" : osc || (Math.floor(est.t * 2) % 2 ? "selo-aceso" : "idle");
        if (!quadro("garrafa", f, e.x, e.y)) caixa("#3a8a4a", e.x - 7, e.y - 26, 14, 26);
        break;
      }
      case "diabo": {
        const f = e.fase === "aviso" ? "anticipation" : e.fase === "surgindo" ? "idle" : (Math.floor(est.t * 8) % 2 ? "motion-a" : "motion-b");
        if (!quadro("diabo-solto", f, e.x, e.y, e.olhar)) caixa("#c0392b", e.x - 10, e.y - 22, 20, 22);
        break;
      }
      case "djinn": {
        const recip = { fogo: "candil", vento: "jarro", fumaca: "incensario" }[e.sub], casa = e.casa;
        const aviso = e.fase === "aviso-receptaculo";
        const dxA = aviso ? Math.sin(est.t * 40) : 0;
        if (rec.atlas[recip]) quadro(recip, e.fase === "selado" ? "selado" : aviso ? "aviso" : "aberto", casa.x + dxA, casa.y);
        else imagem(recip, casa.x + dxA, casa.y) || caixa("#b07a40", casa.x - 9, casa.y - 20, 18, 20);
        if (aviso) { cx.globalAlpha = 0.5; caixa(e.sub === "fogo" ? "#ffb040" : "#d0d0ff", casa.x - 3, casa.y - 30, 6, 8); cx.globalAlpha = 1; }
        if (["selado", "aviso-receptaculo", "dissipando"].includes(e.fase) && e.fase !== "dissipando") break;
        if (e.fase === "some" && e.proximo) { cx.globalAlpha = 0.25 + 0.2 * Math.sin(est.t * 12); caixa("#b8a0d8", e.proximo.x - 16, e.proximo.y - 8, 32, 6); cx.globalAlpha = 1; break; }
        const alpha = e.fase === "surgindo" ? 1 - e.t / 0.6 : e.fase === "dissipando" ? e.t / 0.6 : 1;
        const r = retDjinn(e), bob = Math.sin(est.t * 3) * 2;
        const pronto = e.fase === "mira" ? 1 : 0;
        if (rec.atlas["djinn-" + e.sub]) {
          // pose pela fase: avisos em anticipation; golpe em attack logo depois de agir
          let f = "idle";
          if (e.fase === "surgindo" || e.fase === "dissipando") f = e.fase;
          else if (e.fase === "mira") f = "anticipation";
          else if (e.sub === "fogo") f = e.t > est.aj["djinn-fogo"].recarga_s - 0.3 ? "attack" : "idle";
          else if (e.sub === "vento") f = e.fase === "sopro" ? "attack" : "idle";
          else if (e.sub === "fumaca") f = e.garra > 0 ? "anticipation" : e.garra === false && e.recargaGarra > 0.9 ? "attack" : "idle";
          quadro("djinn-" + e.sub, f, e.x, r.y + r.h + bob, e.olhar, alpha * (pisca ? .4 : 1));
        } else if (!imagem(e.sub, e.x, r.y + r.h + bob, { olhar: e.olhar > 0 ? -1 : 1, alpha: alpha * (pisca ? .4 : 1) })) caixa("#e67e22", r.x, r.y, r.w, r.h);
        if (pronto) { cx.globalAlpha = 0.5 + 0.5 * Math.sin(est.t * 30); caixa("#fff1a0", e.x - 3, r.y - 8, 6, 6); cx.globalAlpha = 1; }
        if (e.sub === "vento" && e.fase === "sopro" && rec.efeitos) {
          const prog = 1 - e.t / est.aj["djinn-vento"].duracao_s;
          efeito("redemoinho", Math.floor(est.t * 12), e.x + e.sentido * (30 + prog * 230), e.y, { espelho: e.sentido > 0 });
        } else if (e.sub === "vento" && (e.fase === "mira" || e.fase === "sopro")) {
          cx.strokeStyle = e.fase === "sopro" ? "rgba(200,240,255,.7)" : "rgba(200,240,255,.35)";
          for (let i = 0; i < 6; i++) { const x = e.x + e.sentido * ((est.t * 300 + i * 47) % 280); cx.beginPath(); cx.moveTo(x, e.y - 20 - i * 16); cx.lineTo(x + e.sentido * 18, e.y - 20 - i * 16); cx.stroke(); }
        }
        break;
      }
      case "tigela": {
        const perto = Math.abs(est.heroi.x + est.heroi.w / 2 - e.x) < 120;
        if (rec.atlas.tigela) quadro("tigela", e.fase === "contida" ? (perto && Math.floor(est.t * 6) % 2 ? "aviso" : "selado") : "partida", e.x, e.y);
        else imagem("tigela", e.x, e.y, { alpha: e.fase === "contida" ? 1 : 0.5 }) || caixa("#a06a40", e.x - 11, e.y - 14, 22, 14);
        if (e.fase === "contida") { cx.globalAlpha = 0.25 + 0.15 * Math.sin(est.t * 3); cx.strokeStyle = "#d9c8ff"; cx.beginPath(); cx.arc(e.x, e.y - 8, 16, 0, 7); cx.stroke(); cx.globalAlpha = 1; break; }
        const alpha = e.fase === "surgindo" ? 1 - e.t / 0.8 : e.fase === "dissipando" ? e.t / 0.6 : 1;
        const yEsp = e.y - 6 + Math.sin(est.t * 3) * 2, olharEsp = est.heroi.x + est.heroi.w / 2 > e.x ? 1 : -1;
        if (rec.atlas["espirito-tigela"]) {
          const intervalo = est.aj["espirito-tigela"].intervalo_ondas_s;
          const f = e.fase === "surgindo" || e.fase === "dissipando" ? e.fase : e.t < 0.4 ? "anticipation" : e.t > intervalo - 0.25 ? "attack" : "idle";
          quadro("espirito-tigela", f, e.x, yEsp, olharEsp, alpha);
        } else imagem("aprisionado", e.x, yEsp, { alpha }) || caixa("#9b6fd6", e.x - 12, e.y - 48, 24, 42);
        break;
      }
      case "homunculo": {
        const f = e.fase === "aviso" ? "anticipation" : (Math.floor(est.t * 3) % 2 ? "idle" : "motion-a");
        if (!quadro("homunculo", f, e.x, e.y)) caixa("#d07aae", e.x - 9, e.y - 24, 18, 24);
        if (e.fase === "aviso") { cx.globalAlpha = 0.4; caixa("#a0e0ff", e.x - 10, e.y - 26, 20, 26); cx.globalAlpha = 1; }
        break;
      }
      case "frasco-veneno": {
        const dx = e.fase === "aviso" ? Math.sin(est.t * 50) * 2 : 0, giro = e.fase === "caindo" ? est.t * 8 : 0;
        imagem(e.sub === "volatil" ? "volatil" : "verde", e.x + dx, e.y, { giro }) || caixa("#58b040", e.x - 6, e.y - 20, 12, 20);
        break;
      }
      case "poca-fixa": {
        if (efeito("poca", Math.floor(est.t * 3), e.x, e.y, { larguraAlvo: e.w, alpha: e.ativa ? 0.95 : 0.3 })) break;
        cx.globalAlpha = e.ativa ? 0.85 : 0.3; caixa("#5fae3a", e.x - e.w / 2, e.y - 5, e.w, 5); caixa("#8ee05a", e.x - e.w / 2 + 6, e.y - 6, e.w - 12, 2); cx.globalAlpha = 1;
        if (e.ativa) for (let i = 0; i < 3; i++) caixa("#9ef06a", e.x - 20 + i * 18, e.y - 8 - ((est.t * 20 + i * 7) % 14), 3, 3);
        break;
      }
      case "item": {
        if (e.escondido) break;
        const y = e.y - 2 + Math.sin(est.t * 4 + e.x) * 2;
        const halo = cx.createRadialGradient(e.x, y - 9, 1, e.x, y - 9, 16);
        halo.addColorStop(0, "rgba(255,233,160,.45)"); halo.addColorStop(1, "rgba(255,233,160,0)");
        cx.fillStyle = halo; cx.fillRect(e.x - 16, y - 25, 32, 32); cx.globalAlpha = pisca ? .4 : 1;
        imagem(e.item, e.x, y) || (rec.img[e.item] ? cx.drawImage(rec.img[e.item], Math.round(e.x - rec.img[e.item].width / 2), Math.round(y - rec.img[e.item].height)) : caixa("#e2b53a", e.x - 7, y - 16, 14, 16));
        break;
      }
      case "retorno": {
        const aceso = est.retorno.id === e.id && est.retorno.sala === est.sala;
        if (rec.cenario) { const q = rec.cenario.p[aceso ? "retorno-aceso" : "retorno-apagado"]; cx.drawImage(rec.cenario.img, q.x, q.y, q.w, q.h, Math.round(e.x - q.w / 2), Math.round(e.y - q.h + 3), q.w, q.h); if (aceso) { cx.globalAlpha = 0.15; caixa("#ffe9a0", e.x - 12, e.y - 40, 24, 37); cx.globalAlpha = 1; } break; }
        cx.strokeStyle = aceso ? "#9ff0ff" : "#8a9a9a"; cx.lineWidth = 2; cx.beginPath(); cx.ellipse(e.x, e.y - 3, 16, 4, 0, 0, 7); cx.stroke(); cx.lineWidth = 1;
        if (aceso) { cx.globalAlpha = 0.2; caixa("#9ff0ff", e.x - 12, e.y - 40, 24, 37); cx.globalAlpha = 1; }
        break;
      }
      case "maquina": {
        const i = est.flags.rubedo || est.flags.astarot ? 2 : (est.flags.albedo && !e.fria ? 1 : 0);
        cx.globalAlpha = 0.9;
        if (!quadro("maquina", i, e.x, e.y)) caixa("#7a5530", e.x - 60, e.y - 190, 120, 190);
        cx.globalAlpha = 1;
        if (i > 0 && !e.fria) imagem(i === 2 ? "vaporR" : "vapor", e.x - 30, e.y - 170, { alpha: 0.5 + 0.2 * Math.sin(est.t * 2) });
        break;
      }
      case "valvula": {
        if (e.id === "TV1" && rec.cenario) {
          const q = rec.cenario.p[est.flags.albedo || e.ligada ? "alavanca-ligada" : "alavanca-desligada"];
          cx.drawImage(rec.cenario.img, q.x, q.y, q.w, q.h, Math.round(e.x - q.w / 2), Math.round(e.y - q.h - 10), q.w, q.h);
        } else if (!imagem("valvula", e.x, e.y)) caixa("#b08040", e.x - 10, e.y - 20, 20, 20);
        if (e.ligada) { cx.globalAlpha = 0.5; caixa("#fff", e.x - 12, e.y - 24, 24, 24); cx.globalAlpha = 1; }
        break;
      }
      case "jato": {
        const x0 = e.x - e.w / 2;
        caixa("#3a3a3a", x0 + 8, H - 10, e.w - 16, 10);
        if (e.fase === "aviso") for (let i = 0; i < 4; i++) caixa("#e8e8e8", x0 + 10 + i * 6, H - 14 - ((est.t * 60 + i * 9) % 18), 3, 3);
        if (e.fase === "sopro") { cx.globalAlpha = 0.55; const g = cx.createLinearGradient(0, H, 0, H - e.h); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = g; cx.fillRect(x0, H - e.h, e.w, e.h); cx.globalAlpha = 1; }
        break;
      }
      case "passagem": break;
      case "sapo": {
        if (e.atordoado > 0) { imagem("sapo-atordoado", e.x, e.y) || quadro("sapo", "idle", e.x, e.y, e.olhar); }
        else {
          const f = e.fase === "aviso" || e.fase === "vapores" ? "anticipation" : (Math.floor(est.t * 1.5) % 2 ? "idle" : "motion-a");
          if (!quadro("sapo", f, e.x, e.y, e.olhar)) caixa("#5a7a3a", e.x - 75, e.y - 120, 150, 120);
        }
        // parasitas no dorso
        quadro("corvo", Math.floor(est.t * 6) % 2 ? 1 : 2, e.x + 10, e.y - 120, e.olhar);
        break;
      }
      case "bael": {
        const inv = e.invisivel > 0;
        const f = e.fase === "aviso" ? "anticipation" : e.fase === "bote" ? "attack" : (Math.floor(est.t * 6) % 2 ? "motion-a" : "motion-b");
        if (inv) { for (let i = 0; i < 3; i++) quadro("bael-rastro", 0, e.x - 40 - i * 30 * e.olhar, e.y, e.olhar, 0.6); }
        if (!quadro("bael", f, e.x, e.y, e.olhar, inv ? 0.08 : 1)) caixa("#7a4a8a", e.x - 50, e.y - 100, 100, 100);
        if (e.fase === "aviso" && !inv) { cx.globalAlpha = 0.6 + 0.4 * Math.sin(est.t * 30); const dx = { sapo: -30, homem: 0, gato: 30 }[e.cabeca] * -e.olhar; caixa("#ffe060", e.x + dx - 6, e.y - 110, 12, 6); cx.globalAlpha = 1; }
        break;
      }
      case "astarot": {
        if (e.montado) {
          const f = e.fase === "inspira" ? "anticipation" : (Math.floor(est.t * 3) % 2 ? "motion-a" : "motion-b");
          if (!quadro("astarot", f, e.x, e.y, e.olhar)) caixa("#6a3a3a", e.x - 75, e.y - 140, 150, 140);
        } else {
          const nome = e.fase === "aviso-bote" ? "astarot-bote" : "astarot-pe";
          if (!imagem(nome, e.x, e.y, { olhar: e.olhar > 0 ? -1 : 1 })) caixa("#6a3a3a", e.x - 25, e.y - 96, 50, 96);
        }
        if (e.fase === "inspira") { cx.globalAlpha = 0.35 * (1 - e.t); caixa("#000", 0, 0, W, H); cx.globalAlpha = 1; }
        break;
      }
    }
    cx.globalAlpha = 1;
  }

  function perigos(est) {
    for (const p of est.perigos) {
      const x = p.x - p.w / 2, y = p.y - p.h, f = Math.min(1, p.t / 0.3), fim = Math.min(1, (p.dur - p.t) / 0.4);
      cx.globalAlpha = f * fim;
      if (p.tipo === "poca" && efeito("poca", Math.floor(est.t * 3), p.x, p.y, { larguraAlvo: p.w })) { /* desenhado */ }
      else if (p.tipo === "nuvem" && rec.efeitos) {
        const n = Math.min(2, Math.floor(p.t / 0.25));
        efeito("nuvem", n === 2 ? 2 - (Math.floor(est.t * 4) % 2) : n, p.x, p.y, { larguraAlvo: p.w });
      } else if (p.tipo === "vapores" && rec.efeitos) {
        for (let k = 0; k < 10; k++) efeito("nuvem", k + Math.floor(est.t * 3), x + (k + 0.5) * p.w / 10, p.y, { larguraAlvo: p.w / 8, alpha: 0.85 });
      } else if (p.tipo === "poca") { caixa("#5fae3a", x, p.y - 5, p.w, 5); caixa("#9ef06a", x + 8, p.y - 6, p.w - 16, 2); }
      else if (p.tipo === "nuvem" || p.tipo === "vapores") {
        cx.fillStyle = "rgba(150,90,200,.45)";
        for (let i = 0; i < 7; i++) { cx.beginPath(); cx.ellipse(x + (i + .5) * p.w / 7, y + p.h * (0.5 + 0.2 * Math.sin(est.t * 3 + i)), p.w / 9, p.h / 2.2, 0, 0, 7); cx.fill(); }
      } else if (p.tipo === "halito") {
        cx.fillStyle = "rgba(70,90,40,.55)"; cx.fillRect(x, y, p.w, p.h);
        for (let i = 0; i < 6; i++) { const im = rec.img.halito; if (im) cx.drawImage(im, (i * 120 + est.t * 40) % (W + 100) - 100, y - 10 + (i % 2) * 20); }
        caixa("rgba(200,230,140,.5)", 0, y, W, 2);
      } else if (p.tipo === "lingua") { caixa("#c0506a", x, y + 6, p.w, 10); caixa("#f08aa0", x, y + 8, p.w, 3); }
      else if (p.tipo === "onda") { cx.strokeStyle = "#d9c8ff"; cx.lineWidth = 3; cx.beginPath(); cx.arc(p.x, p.y, p.h, Math.PI, 0); cx.stroke(); cx.lineWidth = 1; }
      else if (p.tipo === "vapor") { const g = cx.createLinearGradient(0, p.y, 0, y); g.addColorStop(0, "rgba(255,255,255,.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); cx.fillStyle = g; cx.fillRect(x, y, p.w, p.h); }
      else if (p.tipo === "garra" || p.tipo === "vibora") { caixa("rgba(255,255,255,.6)", x, y, p.w, p.h); }
      cx.globalAlpha = 1;
    }
  }

  function tiros(est) {
    for (const p of est.tiros) {
      if (p.tipo === "selo" && efeito("selo", Math.floor(est.t * 15), p.x, p.y)) continue;
      if (p.tipo === "brasa" && efeito("brasa", Math.floor(est.t * 10), p.x, p.y, { espelho: p.vx > 0 })) continue;
      if (p.tipo === "selo") {
        cx.save(); cx.translate(p.x, p.y); cx.rotate(est.t * 12);
        cx.strokeStyle = "#ffe7a0"; cx.lineWidth = 2; cx.strokeRect(-5, -5, 10, 10); cx.rotate(Math.PI / 4); cx.strokeRect(-5, -5, 10, 10);
        cx.restore(); cx.lineWidth = 1;
      } else {
        const cor = { brasa: "#ff8a30", fumaca: "#9a9590", cuspe: "#7ad040", pulso: "#a0e0ff" }[p.tipo] || "#fff";
        cx.fillStyle = cor; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill();
        if (p.tipo === "pulso") { cx.strokeStyle = "#e0f8ff"; cx.beginPath(); cx.arc(p.x, p.y, p.r + 3 + Math.sin(est.t * 20) * 2, 0, 7); cx.stroke(); }
      }
    }
  }

  function heroi(est) {
    const h = est.heroi;
    if (h.morto) { cx.globalAlpha = Math.max(0, h.tMorte / 1.5); }
    else if (h.inv > 0 && Math.floor(est.t * 20) % 2) cx.globalAlpha = 0.35;
    const x = h.x + h.w / 2, y = h.y + h.h, esc = h.h / 64;
    const corre = ["run-a", "run-b", "run-c", "run-b"][Math.floor(est.t * 10) % 4];
    const pose = h.inv > est.aj.heroi.invencivel_s - 0.35 ? "hurt" : h.tAtaque > 0 ? "attack"
      : !h.chao ? (h.vy < 0 ? "jump" : "fall") : Math.abs(h.vx) > 20 ? corre : "idle";
    const a = rec.atlas.heroi, im = rec.img.heroi;
    if (a) {
      cx.save(); cx.translate(Math.round(x), Math.round(y));
      cx.scale(h.olhar > 0 ? -esc : esc, esc);
      const i = Math.max(0, a.frames.indexOf(pose));
      cx.drawImage(a.img, i * a.fw, 0, a.fw, a.fh, -a.ox, -a.oy, a.fw, a.fh);
      cx.restore();
    } else if (im) {
      cx.save(); cx.translate(Math.round(x), Math.round(y));
      cx.scale(h.olhar * esc, esc);
      cx.drawImage(im, -Math.round(im.width / 2), -im.height);
      cx.restore();
    } else caixa("#f3e6c8", h.x, h.y, h.w, h.h);
    if (h.envenenado > 0) { cx.globalAlpha = 0.25 + 0.15 * Math.sin(est.t * 10); caixa("#58d040", h.x - 6, h.y, h.w + 12, h.h); }
    if (h.lunar > 0) { cx.globalAlpha = 0.3; cx.strokeStyle = "#e0f0ff"; cx.beginPath(); cx.ellipse(x, h.y + h.h / 2, 24, h.h / 2 + 6, 0, 0, 7); cx.stroke(); }
    if (h.protegidoAnel > 0) { cx.globalAlpha = 0.5; cx.strokeStyle = "#f0f0f0"; cx.lineWidth = 2; cx.beginPath(); cx.arc(x, h.y + h.h / 2, 30, 0, 7); cx.stroke(); cx.lineWidth = 1; }
    cx.globalAlpha = 1;
  }

  function hud(est) {
    const h = est.heroi, max = est.aj.heroi.vida, s = est.planta.salas[est.sala];
    caixa("rgba(0,0,0,.45)", 0, 0, W, 24);
    for (let i = 0; i < max; i++) {
      const cheio = Math.max(0, Math.min(1, h.vida - i));
      caixa("#3a1e1e", 8 + i * 16, 6, 12, 12);
      if (cheio > 0) caixa(h.envenenado > 0 ? "#6ad040" : "#e04848", 8 + i * 16, 6 + 12 * (1 - cheio), 12, 12 * cheio);
    }
    cx.font = "bold 12px ui-monospace,monospace"; cx.textAlign = "left"; cx.fillStyle = "#efe6d6";
    let x = 16 + max * 16;
    const icone = (nome, ativo, rotulo) => {
      if (!ativo) return;
      const im = rec.img[nome];
      if (im) cx.drawImage(im, x, 4, Math.round(im.width * 16 / im.height), 16); else caixa("#e2b53a", x, 4, 12, 16);
      x += 22; if (rotulo) { cx.fillText(rotulo, x - 2, 16); x += cx.measureText(rotulo).width + 6; }
    };
    icone("materia-negra", est.flags.materia); icone("prata", est.flags.prata); icone("anel", est.flags.anel, est.flags.anel ? "" : "");
    if (est.flags.anel) { caixa("#555", x - 2, 9, 30, 6); caixa("#f0f0f0", x - 2, 9, 30 * h.anelCarga / 3, 6); x += 34; }
    const tempos = [["mercurio", h.mercurio], ["marte", h.marte], ["lunar", h.lunar]];
    for (const [n, t] of tempos) icone(n, t > 0, Math.ceil(t) + "s");
    if (h.encolhido > 0) { cx.fillText("encolhido " + Math.ceil(h.encolhido) + "s", x, 16); x += 110; }
    cx.textAlign = "right"; cx.fillStyle = "#c9b99f"; cx.fillText(`${est.sala} · ${s.title}`, W - 8, 16);
    const c = chefeDaSala(est);
    if (c) {
      caixa("rgba(0,0,0,.55)", 120, H - 22, 400, 14); caixa("#7a1e2e", 122, H - 20, 396 * c.vida / c.vidaMax, 10);
      cx.textAlign = "center"; cx.fillStyle = "#fff"; cx.font = "bold 11px ui-monospace,monospace";
      cx.fillText({ sapo: "Sapo do nigredo", bael: "Bael", astarot: "Astarot" }[c.chefe] + (c.atordoado > 0 ? " · atordoado" : ""), W / 2, H - 26);
    }
    if (est.fimDeJogo) {
      caixa("rgba(0,0,0,.7)", 0, 0, W, H);
      cx.textAlign = "center"; cx.fillStyle = "#ffe7a0"; cx.font = "bold 22px Georgia,serif";
      cx.fillText("Fim do protótipo do Laboratório", W / 2, H / 2 - 8);
      cx.font = "14px Georgia,serif"; cx.fillStyle = "#efe6d6"; cx.fillText("Aperte R para recomeçar.", W / 2, H / 2 + 18);
    }
  }

  return function desenhar(est) {
    cenario(est);
    for (const e of est.entidades) if (e.tipo === "maquina" || e.tipo === "jato" || e.tipo === "retorno") entidade(e, est);
    for (const e of est.entidades) if (!(e.tipo === "maquina" || e.tipo === "jato" || e.tipo === "retorno")) entidade(e, est);
    perigos(est);
    heroi(est);
    tiros(est);
    for (const f of est.faiscas || []) efeito("acerto", Math.floor(f.t / 0.08), f.x, f.y);
    hud(est);
  };
}
