// Robô de alcance: explora o mapa pela física real do herói (andar, saltar, escadas, descer de plataforma)
// e confere que cada etapa da rota chega ao seu destino. Sem inimigos nem garrafas; plataformas móveis e
// blocos que desmoronam ficam parados onde começam; portas contam como abertas (a mão as abre).
// Uso: node prototipos/laboratorio/testes/alcance.mjs [--detalhe]

import { readFileSync } from "node:fs";
import { criarJogo, passo, prepararAte } from "../src/jogo.js";

const ler = p => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const planta = ler("../../../docs/levels/laboratorio-layout-v1.json");
const telas = ler("../dados/telas.json");
const ajustes = ler("../dados/ajustes.json");
const detalhe = process.argv.includes("--detalhe");

// Etapas da rota: de onde parte, o progresso que já tem e aonde precisa chegar.
const ETAPAS = [
  { de: "A3", flags: {}, ate: ["G5"], nome: "entrada → Sapo" },
  { de: "G5", flags: { sapo: true, materia: true }, ate: ["D4"], nome: "Sapo → válvula da torre" },
  { de: "D4", flags: { sapo: true, materia: true, albedo: true }, ate: ["G3"], nome: "albedo → Bael" },
  { de: "G3", flags: { sapo: true, materia: true, albedo: true, bael: true, prata: true }, ate: ["D2"], nome: "Bael → máquina" },
  { de: "D2", flags: { sapo: true, materia: true, albedo: true, bael: true, prata: true, rubedo: true, anel: true }, ate: ["G1"], nome: "rubedo → Astarot" },
  { de: "G1", flags: { sapo: true, materia: true, albedo: true, bael: true, prata: true, rubedo: true, anel: true, astarot: true }, ate: ["SAIDA"], nome: "Astarot → saída" },
];

function preparar(etapa) {
  const est = criarJogo(planta, ajustes, telas);
  prepararAte(est, etapa.de);
  est.flags = { ...etapa.flags };
  est.heroi.vida = 99;
  // só o que muda o caminho, parado: plataformas móveis e blocos que desmoronam
  est.entidades = est.entidades.filter(e => e.movel || (e.solido && e.tipo === "desmorona"))
    .map(e => ({ ...e, tipo: "parado", sempre: false }));
  est.texto = () => {};
  for (let i = 0; i < 30; i++) passo(est, {});
  return est;
}

const CAMPOS = ["x", "y", "rx", "ry", "w", "h", "vx", "vy", "chao", "olhar", "escada", "agachado", "inv", "atravessar", "sobre", "vida", "tAtaque", "recarga", "tEscada"];
function foto(est) {
  const h = est.heroi, f = {};
  for (const k of CAMPOS) f[k] = h[k];
  return { f, seguro: h.seguro && { ...h.seguro }, sala: est.sala, antes: est._salaAntes, cam: { ...est.cam } };
}
function voltar(est, s) {
  Object.assign(est.heroi, s.f); est.heroi.seguro = s.seguro && { ...s.seguro };
  est.sala = s.sala; est._salaAntes = s.antes; est.cam = { ...s.cam }; est.anterior = {}; est.eventos = []; est.fimDeJogo = false;
}

// Roda uma ação; devolve o novo apoio (ou null). `teclas(i)` dá as teclas do quadro i.
function agir(est, teclas, maxQuadros, parar) {
  const h = est.heroi, vida = h.vida;
  for (let i = 0; i < maxQuadros; i++) {
    passo(est, teclas(i));
    if (h.vida < vida) return null;                // ácido ou queda: não serve
    if (est.fimDeJogo) return "SAIDA";
    if (parar(i)) break;
  }
  return h.chao && !h.escada ? "ok" : null;
}

function explorar(etapa) {
  const est = preparar(etapa);
  const h = est.heroi;
  if (!h.chao) return { erro: "não começou no chão" };
  const chave = () => `${Math.floor((h.x + h.w / 2) / 6)},${h.y + h.h}`;
  const vistos = new Map([[chave(), foto(est)]]);
  const fila = [chave()], salas = new Set([est.sala]);
  let saida = false;
  const apoios = [{ x: h.x, w: h.w, pes: h.y + h.h }];
  const acoes = [
    ...[-1, 1].map(d => ({ n: "anda", teclas: () => d < 0 ? { esq: true } : { dir: true }, max: 360,
      parar: (i, x0) => h.chao && Math.abs(h.x - x0) >= 6 || (i > 6 && h.chao && h.vx === 0) })),
    ...[-1, 0, 1].map(d => ({ n: "salta", teclas: i => ({ pulo: i === 0, esq: d < 0 && i === 0, dir: d > 0 && i === 0 }), max: 480,
      parar: i => i > 2 && h.chao })),
    { n: "sobe", teclas: () => ({ cima: true }), max: 600, parar: i => i > 2 && h.chao },
    { n: "desce", teclas: () => ({ baixo: true }), max: 600, parar: i => i > 2 && h.chao && !h.escada },
    // salto para o lado no meio da escada, em quatro alturas
    ...[-1, 1].flatMap(d => [40, 90, 140, 190].map(n => ({ n: "salta da escada", max: 480, parar: i => i > n + 2 && h.chao || i === n - 1 && !h.escada && h.chao,
      teclas: i => i < n ? { cima: true } : { pulo: i === n, esq: d < 0 && i === n, dir: d > 0 && i === n } }))),
    { n: "atravessa", teclas: i => ({ baixo: true, pulo: i === 4 }), max: 480, parar: i => i > 8 && h.chao },
  ];
  while (fila.length) {
    const k = fila.shift(), base = vistos.get(k);
    for (const a of acoes) {
      voltar(est, base);
      const x0 = h.x;
      const r = agir(est, a.teclas, a.max, i => a.parar(i, x0));
      if (r === "SAIDA") { saida = true; continue; }
      if (!r) continue;
      // anda: solta a tecla e espera assentar
      const nk = chave();
      if (!vistos.has(nk)) { vistos.set(nk, foto(est)); fila.push(nk); salas.add(est.sala); apoios.push({ x: h.x, w: h.w, pes: h.y + h.h }); }
    }
  }
  if (saida) salas.add("SAIDA");
  // chaves (*) das salas alcançadas: o herói precisa encostar nelas parado num apoio
  const T = 16, chaves = est.mundo.letras.filter(l => l.ch === "*" && salas.has(l.sala)).map(l => {
    const x = l.col * T + T / 2, alvo = { x: x - 4, w: 8 };
    const pega = apoios.some(a => a.x < alvo.x + alvo.w && a.x + a.w > alvo.x && Math.abs(a.pes - (l.lin + 1) * T) <= T);
    return { sala: l.sala, pega };
  });
  return { salas, nos: vistos.size, chaves };
}

let falhas = 0;
const t0 = Date.now();
for (const etapa of ETAPAS) {
  const r = explorar(etapa);
  if (r.erro) { console.log(`FALHA ${etapa.nome}: ${r.erro}`); falhas++; continue; }
  const faltam = etapa.ate.filter(s => !r.salas.has(s));
  console.log(`${faltam.length ? "FALHA" : "ok  "} ${etapa.nome}: ${r.nos} pontos de apoio, ${r.salas.size} telas` +
              (faltam.length ? ` — não chega a ${faltam.join(", ")}` : ""));
  if (detalhe || faltam.length) console.log("     alcança: " + [...r.salas].sort().join(" "));
  if (faltam.length) falhas++;
  for (const c of r.chaves) if (!c.pega) { console.log(`FALHA ${etapa.nome}: não alcança a chave de ${c.sala}`); falhas++; }
  if (r.chaves.length) console.log(`     chaves alcançadas: ${r.chaves.filter(c => c.pega).map(c => c.sala).join(" ")}`);
}
console.log(`${falhas ? falhas + " falha(s)" : "tudo certo"} em ${((Date.now() - t0) / 1000).toFixed(0)} s`);
process.exit(falhas ? 1 : 0);
