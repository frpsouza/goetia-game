// Testes sem tela do mundo contínuo: node prototipos/laboratorio/testes/testar.mjs
// O percurso da rota inteira fica no robô de alcance (testes/alcance.mjs).
import { readFileSync } from "node:fs";
import { criarFilaMensagens, juntarTextos } from "../src/ajustes.js";
import { quadroCaldeirao } from "../src/desenho.js";
import { criarJogo, passo, prepararAte } from "../src/jogo.js";
import { COLS, LINHAS, origem, escadaB, finoB, solidoB, T as TB } from "../src/mundo.js";
import { novoDebug, saidas, alvoDoCaminho, dicaProxima, comandosProntos, cliqueDebug, retSeta, linhaOpcao, retSalaMapa, rotulos } from "../src/depurar.js";
import { direcoes, leiaute, criarTeclas } from "../src/toque.js";
import { ferir, envenenar, soltarHomunculo } from "../src/entidades.js";
import { COMPORTAMENTOS, retEnt, atingir, mudarSapo, retGarganta, retCorpo, retPonta, retDorso, SAPO_PADROES } from "../src/entidades.js";

const ler = p => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const planta = ler("../../../docs/levels/laboratorio-layout-v1.json");
const telas = ler("../dados/telas.json");
const ajustes = ler("../dados/ajustes.json");
const novo = sala => { const est = criarJogo(planta, ajustes, telas); if (sala) prepararAte(est, sala); return est; };

let falhas = 0;
const ok = (c, msg) => { console.log((c ? "ok  " : "FALHA ") + msg); if (!c) falhas++; };
const rodar = (est, ent, s) => { for (let i = 0; i < s * 120; i++) passo(est, typeof ent === "function" ? ent(i) : ent); };
const apertar = (est, tecla) => { passo(est, { [tecla]: true }); passo(est, {}); };
// põe o herói de pé com o centro em x e os pés em yPes
const por = (est, x, yPes) => { const h = est.heroi; Object.assign(h, { x: Math.round(x - h.w / 2), y: yPes - h.h, rx: 0, ry: 0, vx: 0, vy: 0, chao: true, escada: false }); };

// 1. mapas: 30 telas de 40 × 15, letras conhecidas, plataformas móveis com par
{
  const conhecidas = new Set("#.=-%bstHEk~v[]^_AFPKBCTLDcglgeuxiqWOMmNVRZ*");
  let ruins = [];
  for (const [id, m] of Object.entries(telas.telas)) {
    if (m.length !== LINHAS || m.some(r => r.length !== COLS)) ruins.push(id + " tamanho");
    const letras = m.flatMap((r, l) => [...r].map((ch, c) => ({ ch, l, c })));
    for (const x of letras) if (!conhecidas.has(x.ch)) ruins.push(`${id} letra ${x.ch} em ${x.c},${x.l}`);
    for (const a of letras.filter(x => x.ch === "[")) if (!letras.some(b => b.ch === "]" && b.l === a.l && b.c > a.c)) ruins.push(`${id} [ sem ]`);
    for (const a of letras.filter(x => x.ch === "^")) if (!letras.some(b => b.ch === "_" && b.c === a.c && b.l > a.l)) ruins.push(`${id} ^ sem _ na mesma coluna`);
  }
  ok(Object.keys(telas.telas).length === 30 && !ruins.length, "mapas: 30 telas bem formadas" + (ruins.length ? " — " + ruins.join("; ") : ""));
}

// 2. todas as telas da rota começam com o herói no chão e rodam sem erro
for (const id of planta.route) {
  const est = novo(id);
  let erro = null; try { rodar(est, {}, 0.5); } catch (e) { erro = e; }
  ok(!erro && est.heroi.chao && est.sala === id, `${id}: começa no chão${erro ? " — " + erro.stack : ""}`);
}

// 3. a válvula da torre, girada com a mão, liga o albedo e abre C4|D4
{
  const est = novo("D4");
  const v = est.entidades.find(e => e.id === "TV1");
  ok(!!v && !est.flags.albedo && est.portaoFechado("C4|D4"), "D4: passagem para C4 fechada antes do albedo");
  por(est, v.x - 14, v.y); est.heroi.olhar = 1;
  apertar(est, "ataque");
  ok(est.flags.albedo && !est.portaoFechado("C4|D4"), "D4: a mão na válvula com matéria negra liga o albedo e abre C4");
  ok(!est.tiros.some(t => t.doHeroi), "D4: usar a mão não dispara a bola");
}

// 4. longe de tudo, a ação dispara a bola de energia
{
  const est = novo("A3");
  apertar(est, "ataque");
  ok(est.tiros.some(t => t.tipo === "bola" && t.doHeroi), "A3: a ação longe de comandos dispara a bola");
}

// 5. garrafa: o sensor a derruba, a mão a apanha, a ação a lança e o homúnculo sai onde ela quebra
function apanhar(conteudo) {
  for (const id of planta.route) {
    const est = novo(id);
    const g = est.entidades.find(e => e.tipo === "garrafa" && e.conteudo === conteudo && !e.porChefe && !e.demonstracao && e.alvoY && e.sala === id);
    if (!g) continue;
    est.heroi.lunar = 0; est.heroi.inv = 0;
    por(est, g.x, g.alvoY);
    let pegou = false;
    for (let i = 0; i < 400 && !est.heroi.carrega; i++) {
      const perto = g.fase === "caindo" && g.y > est.heroi.y - 30;
      passo(est, { ataque: perto && !pegou }); if (perto) pegou = true;
    }
    return { est, g, id };
  }
  return null;
}
{
  const r = apanhar("homunculo");
  ok(r && r.est.heroi.carrega?.conteudo === "homunculo", `garrafa: a mão apanha a garrafa que cai${r ? " (" + r.id + ")" : ""}`);
  if (r?.est.heroi.carrega) {
    const est = r.est; est.heroi.recarga = 0;
    rodar(est, {}, 0.1); apertar(est, "ataque");
    ok(!est.heroi.carrega && est.tiros.some(t => t.tipo === "garrafa"), "garrafa: a ação lança a garrafa apanhada");
    rodar(est, {}, 2);
    ok(est.entidades.some(e => e.tipo === "homunculo-solto"), "garrafa: o homúnculo sai onde a garrafa lançada quebra");
  }
}
{
  const r = apanhar("elixir-solar");
  ok(r && r.est.heroi.carrega, `elixir: a mão apanha a garrafa de elixir${r ? " (" + r.id + ")" : ""}`);
  if (r?.est.heroi.carrega) {
    const est = r.est; est.heroi.vida = 2; rodar(est, {}, 0.1); apertar(est, "ataque");
    ok(!est.heroi.carrega && est.heroi.vida === 4 && !est.tiros.some(t => t.tipo === "garrafa"), "elixir: a ação bebe o elixir (+2 de vida), não o lança");
  }
}

// 5b. frasco de veneno: a mão apanha, a ação joga longe, ele quebra, fere quem está na nuvem e se dissipa até sumir
for (const [sub, sala] of [["veneno", "E5"], ["volatil", "C3"]]) {
  const est = novo(sala), v = est.entidades.find(e => e.tipo === "frasco-veneno" && e.sub === sub && e.sala === sala);
  ok(!!v, `${sala}: há um frasco (${sub})`); if (!v) continue;
  const h = est.heroi; por(est, v.x, v.y); h.inv = 0; apertar(est, "ataque");
  ok(h.arma === "veneno" && h.armaSub === v.sub && h.armaT > 0 && v.morta, `${sala}: a mão apanha o frasco de veneno`);
  // joga no piso de uma sala vazia, para medir o alcance
  est.entidades = []; const m = est.mundo, o = origem(sala); let x0 = null;
  for (let c = 2; c < COLS - 20 && x0 === null; c++) { let livre = true; for (let i = 0; i < 18; i++) for (let l = 7; l < 13; l++) if (m.bloco(o.x / TB + c + i, o.y / TB + l)) livre = false; if (livre && m.bloco(o.x / TB + c, o.y / TB + 13) === 1) x0 = o.x + c * TB + 8; }
  if (x0 === null) { ok(true, `${sala}: sem trecho livre para medir o alcance`); }
  else { por(est, x0, o.y + 13 * TB); h.olhar = 1; }
  h.recarga = 0; const de = h.x + h.w / 2; rodar(est, {}, 0.05); apertar(est, "ataque");
  ok(est.tiros.some(t => t.tipo === "frasco"), `${sala}: a ação joga o frasco`);
  { const n0 = h.armaT; ok(h.arma === "veneno" && n0 > 5, `${sala}: o poder continua, dá para arremessar de novo`); }
  let n = null; for (let i = 0; i < 400 && !n; i++) { passo(est, {}); n = est.perigos.find(p => p.tipo === "veneno"); }
  ok(!!n, `${sala}: o frasco quebra e solta a nuvem`); if (!n) continue;
  if (x0 !== null) ok(Math.abs(n.x - de) > 150, `${sala}: vai longe (${Math.round(Math.abs(n.x - de))} px)`);
  const larva = { id: "t", tipo: "larva", x: n.x, y: n.y, w: 14, h: 7, fase: "rasteja", t: 9, vida: 2, piscar: 0, olhar: 1, area: { x0: n.x - 300, x1: n.x + 300, y0: n.y - 300, y1: n.y + 300 } };
  est.entidades.push(larva); rodar(est, {}, 1.5); ok(larva.morta || larva.vida < 2, `${sala}: a nuvem fere a larva`);
  const w1 = n.w; rodar(est, {}, 2); ok(n.w < w1 && est.perigos.includes(n), `${sala}: a nuvem encolhe aos poucos`);
  rodar(est, {}, 4); ok(!est.perigos.includes(n), `${sala}: a nuvem some`);
}

// 6. porta trancada: sem a chave da sala não abre; com ela, a mão abre
{
  const est = novo("A5");
  const p = est.entidades.find(e => e.tipo === "porta" && e.sala === "A5");
  const k = est.entidades.find(e => e.item === "chave" && e.sala === "A5");
  ok(!!p && p.solido && p.trancada && !!k, "A5: há uma porta trancada e uma chave na sala");
  if (p && k) {
    const r = retEnt(p); por(est, r.x - 8, r.y + r.h); apertar(est, "ataque");
    ok(p.solido && p.fase === "fechada", "A5: sem a chave, a mão não abre a porta");
    por(est, k.x, k.y); rodar(est, {}, 0.1);
    ok(est.chaves?.has("A5") && k.morta, "A5: o herói pega a chave");
    por(est, r.x - 8, r.y + r.h); rodar(est, {}, 0.6); apertar(est, "ataque");
    ok(!p.solido && p.fase === "aberta", "A5: com a chave, a mão abre a porta");
    est.heroi.lunar = 0; est.heroi.inv = 0; est.heroi.vida = 1; ferir(est, 9); const morreu = est.heroi.morto; rodar(est, {}, 5);
    const d = est.entidades.find(e => e.tipo === "porta" && e.sala === "A5");
    ok(morreu && !est.heroi.morto && d && d !== p && d.fase === "aberta" && !d.solido, "A5: depois da morte, a porta continua no lugar e aberta");
    ok(!est.entidades.some(e => e.item === "chave" && e.sala === "A5"), "A5: a chave já usada não volta");
  }
}

// 7. alavanca: desliga as máquinas da tela
{
  const est = novo("D5");
  const l = est.entidades.find(e => e.tipo === "alavanca" && e.sala === "D5");
  if (l) { por(est, l.x - 10, l.y); apertar(est, "ataque"); }
  const maqs = est.entidades.filter(e => e.sala === "D5" && ["alambique", "atanor", "prensa", "caldeirao", "fole", "cadinho", "tanque"].includes(e.tipo));
  ok(!!l && maqs.length && maqs.every(m => m.desligada > 0), "D5: a alavanca desliga as máquinas da tela");
}

// 8. a arena se fecha atrás do herói sem prendê-lo no portão
{
  const est = novo("E5");
  const o = origem("F5");
  por(est, o.x - 40, est.heroi.y + est.heroi.h);
  est.heroi.lunar = 999;
  rodar(est, { dir: true }, 2);
  ok(est.sala === "F5" && est.heroi.x > o.x + 60 && est.portaoFechado("E5|F5"), "F5: a arena fecha depois que o herói passa, sem prendê-lo");
}

// 9. ácido: um de dano e volta ao último chão firme
{
  const est = novo("E2");
  const h = est.heroi, o = origem("E2");
  rodar(est, {}, 0.2);
  const vida = h.vida;
  h.x = o.x + 19 * 16 + 2; h.y = o.y + 9 * 16; h.chao = false; h.vy = 0;
  rodar(est, {}, 1.5);
  ok(h.vida === vida - 1 && h.chao, "E2: o ácido tira um de vida e devolve ao chão firme");
}

// 10. chefes morrem com a bola de energia (o vapor das válvulas revela Bael)
for (const [sala, chefe] of [["G5", "sapo"], ["G3", "bael"], ["G1", "astarot"]]) {
  const est = novo(sala);
  const h = est.heroi; h.lunar = 1e9;
  let t = 0;
  while (!est.flags[chefe] && t < 240) {
    const c = est.entidades.find(e => e.chefe === chefe)   // o chefe desta arena, não o primeiro do mundo;
    if (!c) break;
    if (c.invisivel > 0) { const v = est.entidades.find(e => e.tipo === "valvula" && e.sala === c.sala); if (v) COMPORTAMENTOS.valvula.mao(v, est); }
    const lado = c.x > h.x ? -1 : 1;
    if (h.chao) { h.x = Math.round(c.x + lado * 90 - h.w / 2); h.olhar = -lado; }
    h.vida = ajustes.heroi?.vida ?? 6;
    const q0 = Math.round(t * 120); rodar(est, i => ({ ataque: (q0 + i) % 40 < 20 }), 0.5); t += 0.5;   // ritmo contínuo entre as rodadas
  }
  ok(est.flags[chefe], `${chefe}: vencido em ${t.toFixed(1)} s de bolas de energia`);
}

// 11. Sapo: máquina de estados, padrões por fase e pontos fracos
{
  const preparar = () => {
    const est = novo("G5"), s = est.entidades.find(e => e.tipo === "sapo"), h = est.heroi;
    h.lunar = 1e9;
    por(est, s.x - 120, s.y);
    rodar(est, {}, 0.05);
    return { est, s, h };
  };
  const centro = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  const bola = (est, s, r) => atingir(est, s, 1, "bola", centro(r));

  // couro duro fora das janelas
  { const { est, s } = preparar(); mudarSapo(s, est, "respira"); const v = s.vida; bola(est, s, retCorpo(s)); bola(est, s, retGarganta(s));
    ok(s.vida === v, "Sapo: em repouso, a bola ricocheteia no couro e na garganta"); }
  // garganta enquanto incha; três acertos o engasgam
  { const { est, s } = preparar(); mudarSapo(s, est, "incha"); const v = s.vida;
    for (let i = 0; i < 3; i++) bola(est, s, retGarganta(s));
    ok(s.vida === v - 3 && s.fase === "engasgado", "Sapo: a garganta inchada leva dano e três acertos o engasgam (cancela a língua)"); }
  // ponta da língua estendida
  { const { est, s } = preparar(); mudarSapo(s, est, "lingua-estendida"); s.lingua = 1; const v = s.vida; bola(est, s, retPonta(s, est.aj.sapo));
    ok(s.vida === v - 1, "Sapo: a ponta da língua estendida é ponto fraco"); }
  // garrafa: atordoa; dorso vale o triplo
  { const { est, s } = preparar(); atingir(est, s, 3, "garrafa", centro(retCorpo(s))); const v = s.vida; bola(est, s, retDorso(s));
    ok(s.fase === "atordoado" && s.vida === v - 3, "Sapo: a garrafa o atordoa e os parasitas do dorso levam o triplo"); }
  // padrão da fase 1, na ordem
  { const { est, s, h } = preparar(); const vistos = [];
    for (let i = 0; i < 120 * 40 && vistos.length < 12; i++) { const f = s.fase; passo(est, {}); h.vida = 6; if (s.fase !== f && ["incha", "agacha", "cuspe", "inspira"].includes(s.fase)) vistos.push(s.fase + (s.alta ? "-alta" : "")); }
    const esperado = SAPO_PADROES[1].map(a => ({ lingua: "incha", linguaAlta: "incha-alta", impacto: "agacha", cuspe: "cuspe", vapores: "inspira" })[a]);
    ok(esperado.every((x, i) => vistos[i] === x), `Sapo: fase 1 segue o padrão (${vistos.slice(0, 5).join(", ")})`); }
  // troca de fase com rugido; a fase 3 tem cuspe e língua alta
  { const { est, s } = preparar(); mudarSapo(s, est, "respira"); s.vida = Math.floor(s.vidaMax / 3); s.t = 0; rodar(est, {}, 1 / 120);
    ok(s.fase === "furia" && s.faseLuta === 3, "Sapo: ao perder vida muda de fase com um rugido de fúria"); }
  // língua baixa pega quem está de pé e não quem salta; a alta, o contrário
  for (const alta of [false, true]) for (const saltando of [false, true]) {
    const { est, s, h } = preparar(); h.lunar = 0; h.inv = 0; h.vida = 6;
    s.faseLuta = alta ? 3 : 1; s.alta = alta; mudarSapo(s, est, "incha");
    let ferido = false;
    for (let i = 0; i < 120 * 2.2; i++) {
      const pular = saltando && s.fase === "incha" && s.t < 0.15 && h.chao;
      passo(est, { pulo: pular }); if (h.vida < 6) ferido = true;
    }
    ok(ferido === (alta === saltando), `Sapo: língua ${alta ? "alta" : "baixa"} ${ferido ? "atinge" : "não atinge"} quem ${saltando ? "salta" : "fica de pé"}`);
  }
  // o salto do Sapo solta ondas no piso e sacode as prateleiras
  { const { est, s } = preparar(); mudarSapo(s, est, "agacha"); rodar(est, {}, 2);
    ok(est.perigos.some(p => p.tipo === "onda") || est.entidades.some(g => g.tipo === "garrafa" && g.porChefe && g.fase !== "parada"), "Sapo: o pouso solta ondas e derruba a garrafa da prateleira"); }
}

// 12. coyote time e buffer de salto; sem salto duplo (decisão do autor)
{
  const naViga = () => {   // G4: viga de 6 blocos na linha 8 (colunas 7 a 12); herói de pé perto da ponta direita
    const est = novo("G4"), o = origem("G4"), h = est.heroi; h.lunar = 1e9;
    por(est, o.x + 13 * 16 - 8, o.y + 8 * 16); rodar(est, {}, 0.1);
    return { est, h };
  };
  const sairDaPonta = (est, h) => { let n = 0; while (h.chao && n++ < 120) passo(est, { dir: true }); return n; };
  { const { est, h } = naViga(); sairDaPonta(est, h); rodar(est, { dir: true }, 0.05); apertar(est, "pulo");
    ok(h.vy < 0, "coyote: logo depois de sair da ponta ainda dá para saltar"); }
  { const { est, h } = naViga(); sairDaPonta(est, h); rodar(est, { dir: true }, 0.2); apertar(est, "pulo");
    ok(h.vy > 0, "coyote: passada a folga, apertar o salto no ar não faz nada"); }
  { const est = novo("A3"), h = est.heroi; rodar(est, {}, 0.2); apertar(est, "pulo"); rodar(est, {}, 0.3); const v = h.vy; apertar(est, "pulo");
    ok(h.vy >= v, "sem salto duplo: no meio do salto, o segundo aperto não dá impulso"); }
  { // buffer: salto apertado pouco antes de pousar vale no pouso
    const est = novo("A3"), h = est.heroi; rodar(est, {}, 0.2);
    apertar(est, "pulo");
    let i = 0; while (!(h.vy > 0 && h.y + h.h > est.heroi.seguro.y - 6) && i++ < 400) passo(est, {});
    apertar(est, "pulo"); rodar(est, {}, 0.15);
    ok(h.vy < 0 || h.y + h.h < est.heroi.seguro.y - 4, "buffer: o salto apertado pouco antes do pouso sai no pouso"); }
}

// 13. modo debug (tecla 0): invulnerável, caminho e troca de sala
{ const est = novo("A3"); est.debug = { ...novoDebug(), ativo: true, invulneravel: true };
  const v = est.heroi.vida; ferir(est, 2); envenenar(est);
  ok(est.heroi.vida === v && !(est.heroi.envenenado > 0), "debug: invulnerável não perde vida nem envenena");
  est.debug.ativo = false; ferir(est, 1);
  ok(est.heroi.vida === v - 1, "debug: desligado, o dano volta");
  const e2 = novo("A3"); e2.debug = { ...novoDebug(), ativo: true, caminho: true, telas: true };
  const a = alvoDoCaminho(e2), esc = e2.mundo.escadas["A3|A4"];
  ok(a && Math.abs(a.x - (esc.col * 16 + 8)) < 1 && a.y > esc.topo, "debug: em A3 a seta aponta para a escada que desce a A4");
  const lados = saidas(e2).map(s => s.lado + s.destino).join(" ");
  ok(lados.includes("DA4"), "debug: A3 tem saída para baixo (A4): " + lados);
  const r = retSeta("D");
  ok(cliqueDebug(e2, r.x + 5, r.y + 5, prepararAte) && e2.sala === "A4", "debug: clicar na seta pula para A4");
  ok(alvoDoCaminho(e2) && e2.heroi.vida === e2.aj.heroi.vida, "debug: depois do pulo a seta acha o próximo destino");
  const l = linhaOpcao(1); cliqueDebug(e2, l.x + 4, l.y + 4, prepararAte);
  ok(e2.debug.invulneravel, "debug: clicar na opção 2 liga a invulnerabilidade");
  const q = retSalaMapa("D3"); cliqueDebug(e2, q.x + 2, q.y + 2, prepararAte);
  ok(e2.sala === "D3", "debug: clicar numa sala do minimapa pula para ela");
  const l4 = linhaOpcao(3); cliqueDebug(e2, l4.x + 4, l4.y + 4, prepararAte);
  const rs = rotulos(e2);
  ok(e2.debug.nomes && rs[0].texto.startsWith("Abramelin") && rs.length > 1 && rs.every(q => q.texto && isFinite(q.x) && isFinite(q.y)), "debug: opção 4 lista os nomes dos elementos (" + rs.slice(1, 4).map(q => q.texto).join(", ") + ")");
  const e3 = novo("F5"); e3.debug = { ...novoDebug(), ativo: true, caminho: true };
  const s3 = e3.entidades.find(e => e.chefe === "sapo"), a3 = alvoDoCaminho(e3);
  ok(s3 && a3 && Math.abs(a3.x - s3.x) < 1, "debug: na arena a seta aponta para o chefe");
}

// Dicas e sinais de interação (inclusive sem debug).
{
  const d = novo("D2"), m = d.entidades.find(e => e.id === "M2");
  d.flags.prata = false;
  ok(!comandosProntos(d).includes(m) && !d.debug, "Rubedo: sem prata, sem sinal");
  d.flags.prata = true;
  ok(comandosProntos(d).includes(m) && alvoDoCaminho(d).dica.includes("Rubedo"), "Rubedo: sinal fora do debug e dica com os ingredientes");
  COMPORTAMENTOS.maquina.mao(m, d);
  rodar(d, {}, 0.1);
  ok(!comandosProntos(d).includes(m) && alvoDoCaminho(d).dica.includes("anel"), "Rubedo: depois da destilação aponta ao anel");
  const a = novo("A5"), porta = a.entidades.find(e => e.tipo === "porta" && e.sala === a.sala);
  ok(!comandosProntos(a).includes(porta), "porta trancada: sem chave não sinaliza");
  (a.chaves ||= new Set()).add(a.sala);
  ok(comandosProntos(a).includes(porta), "porta trancada: com chave sinaliza");
  COMPORTAMENTOS.porta.mao(porta, a);
  ok(!comandosProntos(a).includes(porta), "porta aberta: sinal desaparece");
  const b = novo("D4"), v = b.entidades.find(e => e.id === "TV1");
  b.flags.materia = false;
  ok(!comandosProntos(b).includes(v), "Albedo: sem matéria não sinaliza");
  b.flags.materia = true;
  ok(comandosProntos(b).includes(v), "Albedo: matéria obtida sinaliza válvula");
  const g = novo("G4"); g.flags.materia = false;
  ok(alvoDoCaminho(g).dica.includes("G5"), "caminho: se esqueceu matéria, indica voltar à G5");
  const z = novo("G2"); z.flags.prata = false;
  ok(alvoDoCaminho(z).dica.includes("G3"), "caminho: se esqueceu prata, indica voltar à G3");
}
{
  const est = novo("D5"), l = est.entidades.find(e => e.tipo === "alavanca" && e.sala === "D5");
  const p = est.entidades.find(e => e.tipo === "prensa" && e.sala === "D5");
  const a = est.entidades.find(e => e.tipo === "alambique" && e.sala === "D5");
  est.perigos.push({tipo:"gas", fonte:a.id}, {tipo:"gas", fonte:"outra"});
  p.fase = "desce"; p.y = p.teto + 45;
  por(est,l.x,l.y);
  ok(comandosProntos(est).includes(l) && dicaProxima(est)?.includes("desliga"), "alavanca: mostra função antes de acionar");
  COMPORTAMENTOS.alavanca.mao(l,est);
  ok(p.fase === "sobe" && !est.perigos.some(p=>p.fonte===a.id) && est.perigos.some(p=>p.fonte==="outra"), "alavanca: interrompe prensa e gás da máquina, não outros perigos");
  ok(!comandosProntos(est).includes(l) && dicaProxima(est)?.includes("paradas"), "alavanca: sinal some e dica mostra duração");
}

// 14. escada que termina numa plataforma fina: descendo, o herói pousa nela e não atravessa
{ const est = novo("A3"), m = est.mundo; let achou = null;
  for (let cy = 2; cy < m.h / TB - 1 && !achou; cy++) for (let cx = 0; cx < m.w / TB && !achou; cx++)
    if (escadaB(m.bloco(cx, cy)) && escadaB(m.bloco(cx, cy - 1)) && escadaB(m.bloco(cx, cy - 2)) && finoB(m.bloco(cx, cy + 1))) achou = { cx, cy };
  if (!achou) ok(true, "escada: nenhuma escada termina em plataforma fina (nada a testar)");
  else {
    const h = est.heroi; est.entidades = [];
    h.x = achou.cx * TB + (TB - h.w) / 2; h.y = (achou.cy - 1) * TB - h.h + 4; h.escada = true; h.vx = h.vy = 0; h.inv = 0;
    est.sala = null; rodar(est, { baixo: true }, 1.5);
    const topo = (achou.cy + 1) * TB;
    ok(!h.escada && h.y + h.h === topo, `escada: descendo, pousa na plataforma fina no fim da escada (pés ${h.y + h.h}, topo ${topo})`);
  }
}

{
  const est = novo("C3");
  const e = est.entidades.find(e => e.tipo === "caldeirao" && e.sala === "C3");
  const ciclo = [];
  for (let i = 0; i < 300; i++) {   // a primeira pausa varia por caldeirão (até +1,2 s)
    const q = quadroCaldeirao(e, est.aj.maquinas);
    if (ciclo.at(-1) !== q) ciclo.push(q);
    COMPORTAMENTOS.caldeirao.atualizar(e, est, 1 / 60);
  }
  ok(new Set(ciclo).size === 16 && ciclo.join(",").includes("4,5,6,7,8,9,10,11,12,13,14,15,0"),
    "C3: caldeirão percorre 16 quadros e volta à fervura após escorrer");
  ok(quadroCaldeirao({ ...e, desligada: 1 }, est.aj.maquinas) === 0, "C3: caldeirão desligado fica imóvel");
}

// 15. salto rente a uma caixa: encostado nela, o arco segue e o herói passa para o outro lado
{ const est = novo("A3"), m = est.mundo, h = est.heroi; est.entidades = [];
  const cols = m.w / TB, pes = h.y + h.h, cx = Math.floor((h.x + h.w) / TB) + 1, cy = pes / TB;
  for (const l of [cy - 1, cy - 2]) m.grade[l * cols + cx] = 2;   // duas caixas empilhadas logo à frente
  for (const l of [cy - 1, cy - 2, cy - 3, cy - 4, cy - 5]) for (const c of [cx + 1, cx + 2, cx + 3]) m.grade[l * cols + c] = 0;
  rodar(est, { dir: true }, 0.3);   // anda até encostar
  const encostado = h.x + h.w === cx * TB;
  rodar(est, i => ({ dir: true, pulo: i < 3 }), 1.2);
  ok(encostado && h.x > cx * TB + TB, `caixa: salto rente à pilha de 32 px passa para o outro lado (x ${Math.round(h.x)}, caixa ${cx * TB})`);
}

// 16. a larva não atravessa uma porta fechada (A5)
{ const est = novo("A5"), h = est.heroi;
  const porta = est.entidades.find(e => e.tipo === "porta" && e.sala === "A5");
  const larva = est.entidades.find(e => e.tipo === "larva" && e.sala === "A5" && e.x > porta.x);
  if (!porta || !larva) ok(false, "larva: faltou a porta ou uma larva depois dela na A5");
  else {
    est.entidades = [porta, larva];
    h.x = porta.x - 60; h.y = larva.y - h.h; h.inv = 999;   // herói do outro lado, atraindo a larva
    rodar(est, {}, 6);
    let parada = 0, maior = 0, voltas = 0, antes = larva.x + "," + larva.y, lado = larva.olhar, longe = 0, saltos = 0, subiu = 0, colada = 0, junto = 0;
    for (let i = 0; i < 20 * 120; i++) {
      rodar(est, {}, 1 / 120); const agora = larva.x + "," + larva.y;
      colada = larva.x - porta.x < 20 ? colada + 1 : 0; junto = Math.max(junto, colada); parada = agora === antes ? parada + 1 : 0; maior = Math.max(maior, parada); antes = agora;
      longe = Math.max(longe, larva.x - porta.x); if (larva.olhar !== lado) { voltas++; lado = larva.olhar; }
      if (larva.fase === "salto" || larva.fase === "aviso") saltos++; subiu = Math.max(subiu, (larva.base ?? larva.y) - larva.y);
    }
    ok(maior < 30 && voltas >= 4 && !saltos && subiu > 20, `larva: diante da porta fechada, escala, solta-se e volta, sem parar nem saltar (${voltas} viradas, subiu ${Math.round(subiu)} px)`);
    ok(longe > 48 && junto < 4 * 120, `larva: em ronda, vai até cerca de 1/6 da tela e não fica presa na porta (até ${(junto / 120).toFixed(1)} s seguidos a menos de 20 px)`);
    ok(larva.x >= porta.x + porta.w / 2, `larva: fica do seu lado da porta fechada (larva ${Math.round(larva.x)}, porta ${Math.round(porta.x)})`);
  }
}

// 16b. a larva não entra no ácido (C5); se cair nele, queima e morre (pedido do autor, 25/12/2026)
{ const est = novo("C5"), h = est.heroi, o = origem("C5");
  const larva = est.entidades.find(e => e.tipo === "larva" && e.sala === "C5");
  const naPoca = e => est.mundo.bloco(Math.floor(e.x / TB), Math.floor((e.y + 2) / TB)) === 8;
  if (!larva) ok(false, "larva: faltou a larva da C5");
  else {
    ok(!naPoca(larva), `larva: a da C5 começa em chão firme (x ${Math.round(larva.x)})`);
    est.entidades = [larva]; h.x = o.x + 17 * TB; h.y = larva.y - h.h; h.inv = 999;   // herói do outro lado da poça de ácido
    let caiu = false; for (let i = 0; i < 15 * 120; i++) { rodar(est, {}, 1 / 120); if (larva.fase === "queimando" || larva.morta) caiu = true; }
    ok(!caiu && larva.x > o.x + 25 * TB - 8, `larva: com o herói além do ácido, não entra na poça (x ${Math.round(larva.x)}, fase ${larva.fase})`);
    Object.assign(larva, { x: o.x + 23 * TB + 8, y: o.y + 14 * TB, fase: "rasteja", t: 0 }); h.x = o.x + 30 * TB;
    rodar(est, {}, 0.2); const queimou = larva.fase === "queimando", resiste = (COMPORTAMENTOS.larva.atingido(larva, est, 9), !larva.morta);
    rodar(est, {}, 1);
    ok(queimou && resiste && larva.morta !== false && !est.entidades.includes(larva), `larva: no ácido queima, não leva golpe e some em menos de 1,2 s (fase ${larva.fase})`);
  }
}

// 16c. a larva escala uma pilha de duas caixas e desce do outro lado, atrás do herói (pedido do autor, 25/12/2026)
{ const est = novo("C5"), h = est.heroi, o = origem("C5"), m = est.mundo, cols = m.w / TB;
  const larva = est.entidades.find(e => e.tipo === "larva" && e.sala === "C5");
  const cx = o.x / TB + 31, cy = o.y / TB + 13;
  for (const l of [cy - 1, cy - 2]) m.grade[l * cols + cx] = 2;
  est.entidades = [larva]; Object.assign(larva, { x: o.x + 28 * TB, olhar: 1, t: 0 }); h.x = o.x + 36 * TB; h.y = larva.y - h.h; h.inv = 999;
  const fases = new Set(); let alto = 0;
  for (let i = 0; i < 8 * 120 && larva.x < (cx + 1) * TB + 8; i++) { rodar(est, {}, 1 / 120); fases.add(larva.fase); alto = Math.max(alto, cy * TB - larva.y); }
  ok(fases.has("sobe") && fases.has("baixa") && !fases.has("salto") && alto >= 30 && larva.x > (cx + 1) * TB && larva.y === cy * TB,
    `larva: sobe a pilha de caixas e desce do outro lado (${[...fases].join(", ")}; subiu ${Math.round(alto)} px; x ${Math.round(larva.x)})`);
}

// ---------- controles do celular ----------
{
  const d = (x, y, antes) => { const r = direcoes(x, y, antes); return ["esq", "dir", "cima", "baixo"].filter(k => r[k]).join("+"); };
  ok(d(5, 4) === "" && d(40, 0) === "dir" && d(-40, 0) === "esq" && d(0, -40) === "cima" && d(0, 40) === "baixo", "joystick: zona morta e quatro direções");
  ok(d(35, 25) === "dir" && d(-35, 25) === "esq", "joystick: polegar torto anda sem agachar");
  ok(d(30, 26, { dir: true }) === "dir" && d(26, 28, { dir: true, baixo: true }) === "dir+baixo", "joystick: folga na divisa, sem piscar");
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [768, 1024], [568, 320], [667, 375], [844, 390], [1024, 768]]) {
    const l = leiaute(w, h, 2), dentro = (p, r) => p.x >= r && p.x <= w - r && p.y >= r && p.y <= h - r, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    ok(l.jogo.x >= 0 && l.jogo.y >= 0 && l.jogo.x + l.jogo.w <= w && l.jogo.y + l.jogo.h <= h && dentro(l.base, 62) && dentro(l.ataque, 40) && dentro(l.pulo, 40) && dentro(l.debug, 24) && dentro(l.pausa, 24) && dentro(l.reiniciar, 24) && dist(l.reiniciar, l.pausa) >= 50 && dist(l.reiniciar, l.pulo) >= 64
      && l.opcoes.w >= 56 && l.opcoes.y + 23 <= h && l.opcoes.y - 23 >= (l.emPe ? l.pausa.y + 24 : 0) && (l.emPe ? l.opcoes.y + 23 <= l.pulo.y - 40 : l.opcoes.x0 >= l.base.x + 62 && l.opcoes.x1 <= l.ataque.x - 40) && dist(l.debug, l.base) >= 86
      && dist(l.base, l.ataque) >= 102 && dist(l.ataque, l.pulo) >= 80, `celular ${w} × ${h}: jogo e controles cabem sem se encostar`);
  }
  for (const [w, h] of [[320, 568], [360, 640], [390, 844], [412, 915], [768, 1024], [844, 390], [740, 360], [568, 320]]) {   // modo zoom
    const z = leiaute(w, h, 2, true), n = leiaute(w, h, 2), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const topo = Math.min(z.base.y - 62, z.ataque.y - 40, z.pulo.y - 40, z.debug.y - 24);
    ok(z.vw >= 208 && z.vw <= 320 && z.vh >= 180 && z.vh <= 240 && z.k >= n.k * 1.25 && z.jogo.x >= 0 && z.jogo.x + z.jogo.w <= w && z.jogo.y + z.jogo.h <= Math.max(topo, z.opcoes.y + 23) + (z.emPe ? 0 : h)
       && dist(z.zoom, z.debug) >= 50 && dist(z.zoom, z.reiniciar) >= 50 && dist(z.zoom, z.pausa) >= 50 && dist(z.zoom, z.base) >= 86,
       `zoom ${w} × ${h}: visão de ${z.vw} × ${z.vh}, ${Math.round((z.k / n.k - 1) * 100)}% maior, sem cobrir os controles`);
  }
  const t = criarTeclas(); t.apertar("pulo"); t.soltar("pulo");
  const visto = t.teclas.pulo; t.lidas();
  ok(visto && !t.teclas.pulo, "toque mais curto que um quadro chega ao jogo e depois solta");
}

{
  const est = novo("E5");
  const laje = est.entidades.find(e => e.sala === "E5" && e.tipo === "desmorona");
  const topo = laje.casaY - laje.h;
  por(est, laje.x, topo);
  rodar(est, {}, .4);
  ok(laje.fase === "cai" && !laje.solido, "E5: a laje perde o apoio depois do aviso");
  por(est, laje.x - 24, topo);
  rodar(est, {}, 3.6);
  ok(laje.fase === "firme" && laje.solido && laje.y === laje.casaY, "E5: laje volta mesmo após cair fora da câmera");
  por(est, laje.x, topo + 5);
  Object.assign(laje, { fase: "cai", solido: false, t: 0, vy: 0, y: laje.casaY + 300 });
  COMPORTAMENTOS.desmorona.atualizar(laje, est, 1 / 120);
  ok(!laje.solido, "E5: laje espera o herói desocupar o vão");
}

{   // debug no celular: opções fora do jogo, mapa grande no alto, seta de descer acima dos botões
  const est = novo("A3"); est.debug = novoDebug(); Object.assign(est.debug, { ativo: true, telas: true, toque: true, folga: 30 });
  const l = linhaOpcao(1); cliqueDebug(est, l.x + 60, l.y + 1, prepararAte); ok(!est.debug.invulneravel, "debug no celular: o painel antigo não recebe toques");
  const s = retSeta("D", 30); ok(s.y + s.h <= 240 - 30, "debug no celular: a seta de descer fica acima dos botões");
  const q = retSalaMapa("D3", est.debug); cliqueDebug(est, q.x + 2, q.y + 2, prepararAte); ok(est.sala === "D3", "debug no celular: o mapa grande troca de sala");
}

{   // bolhas de ácido: aviso na superfície, sobem até a altura do salto, ferem uma vez no contato e estouram com o tiro
  const est = novo("A4"), a = est.aj.bolha;
  const poco = est.entidades.find(e => e.tipo === "poco-acido" && e.sala === "A4");
  ok(!!poco, "bolha: o poço da A4 tem emissor");
  por(est, poco.x0 - 40, poco.y - TB);
  let avisou = false, b = null;
  for (let i = 0; i < 6 * 120 && !b; i++) { passo(est, {}); if (poco.fase === "aviso") avisou = true; b = est.entidades.find(e => e.tipo === "bolha-acido"); }
  ok(b && avisou, "bolha: a superfície avisa antes de a bolha sair");
  const vida0 = est.heroi.vida;
  rodar(est, {}, 1.5);
  ok(!b.morta && Math.abs(b.cy - (poco.y - a.altura)) < 1 && b.x >= poco.x0 - a.oscila && b.x <= poco.x1 + a.oscila, "bolha: sobe até a altura do salto e flutua sobre o poço");
  ok(est.heroi.vida === vida0, "bolha: quem espera na margem não se fere");
  ok(!est.entidades.some(e => e.tipo === "bolha-acido" && e !== b), "bolha: uma de cada vez por poço");
  rodar(est, {}, a.vida_s);
  ok(b.morta, "bolha: estoura sozinha depois de alguns segundos");
  let c = null; for (let i = 0; i < 6 * 120 && !c; i++) { passo(est, {}); c = est.entidades.find(e => e.tipo === "bolha-acido" && !e.morta); }
  rodar(est, {}, 1.2);
  const h = est.heroi; Object.assign(h, { x: Math.round(c.x - h.w / 2), y: Math.round(c.y - h.h + 4), vx: 0, vy: 0, chao: false, inv: 0 });
  COMPORTAMENTOS["bolha-acido"].atualizar(c, est, 1 / 120);
  ok(c.morta && h.vida === vida0 - a.dano, "bolha: o contato fere uma vez e estoura a bolha");
  let d = null; for (let i = 0; i < 8 * 120 && !d; i++) { passo(est, {}); d = est.entidades.find(e => e.tipo === "bolha-acido" && !e.morta); }
  ok(d && atingir(est, d, 1, "bola", { x: d.x, y: d.y - 5 }) && d.morta, "bolha: o tiro estoura a bolha");
}

{   // coluna de vapor do ácido: avisa, jorra, envenena quem está dentro e some
  const est = novo("A4"), a = est.aj.bolha, poco = est.entidades.find(e => e.tipo === "poco-acido" && e.sala === "A4");
  por(est, poco.x0 - 40, poco.y); let v = null, avisou = false;
  for (let i = 0; i < 30 * 120 && !v; i++) { passo(est, {}); avisou ||= poco.fase === "aviso" && poco.golpe === "vapor"; v = est.perigos.find(p => p.tipo === "vapor-acido"); }
  ok(v && avisou, "vapor do ácido: ferve antes e jorra"); rodar(est, {}, 0.6);
  ok(v.h === a.vapor_altura && !est.heroi.envenenado, "vapor do ácido: sobe até a altura do salto e poupa quem está na margem");
  const h = est.heroi; Object.assign(h, { x: v.x - h.w / 2, y: v.y - h.h - 8, vx: 0, vy: 0, inv: 0, chao: false }); passo(est, {});
  ok(h.envenenado > 0, "vapor do ácido: envenena quem o atravessa");
  por(est, poco.x0 - 40, poco.y); rodar(est, {}, a.vapor_s); ok(!est.perigos.includes(v), "vapor do ácido: some");
}

{   // frascos de poder: parábola que explode, arco que cresce e atravessa, tempo que acaba
  const est = novo("A3"), h = est.heroi;
  ok(["enxofre", "quintessencia"].every(n => est.entidades.filter(e => e.item === n).length >= 2), "poder: há frascos dos dois tipos no mapa");
  const i = est.entidades.find(e => e.item === "enxofre" && e.sala === "A3"); por(est, i.x, i.y); passo(est, {}); ok(h.arma === "enxofre" && i.morta, "poder: encostar no frasco dá o fogo de enxofre");
  est.entidades = est.entidades.filter(e => e.sala !== "A3"); const chaoY = i.y, larva = x => ({ id: "l" + x, tipo: "larva", x, y: chaoY, w: 14, h: 7, fase: "rasteja", t: 9, vida: 5, piscar: 0, olhar: 1, vx: 0, vy: 0, sala: "A3", area: { x0: 0, x1: 640, y0: 480, y1: 720 } });
  por(est, i.x - 40, chaoY); h.olhar = 1; h.recarga = 0; apertar(est, "ataque"); const p = est.tiros.find(t => t.tipo === "enxofre"), y0 = p.y; let topo = y0, x = p.x;
  while (!p.morto) { passo(est, {}); topo = Math.min(topo, p.y); x = p.x; }
  ok(topo < y0 - 20 && x > h.x + 90 && est.faiscas.some(f => f.explosao), "poder: o enxofre voa em parábola e explode no chão");
  const l = larva(x + 15); est.entidades.push(l); rodar(est, {}, 0.6); l.x = x + 15; h.olhar = 1; apertar(est, "ataque"); rodar(est, {}, 1.2); ok(l.vida < 5, "poder: a explosão fere quem está perto");
  h.arma = "quintessencia"; h.armaT = 3; h.recarga = 0; est.entidades = est.entidades.filter(e => e !== l);
  const a = larva(h.x + 60), b = larva(h.x + 100); est.entidades.push(a, b); apertar(est, "ataque"); const q = est.tiros.find(t => t.tipo === "arco"), alt0 = q.alto; rodar(est, {}, 0.6);
  ok(a.vida <= 3 && b.vida <= 3 && a.vida === b.vida, "poder: o arco atravessa e fere cada inimigo uma vez"); ok(q.alto > alt0 * 2, "poder: o arco cresce na vertical");
  rodar(est, {}, 3); ok(!h.arma, "poder: acaba com o tempo"); h.recarga = 0; apertar(est, "ataque"); ok(est.tiros.some(t => t.tipo === "bola"), "poder: volta a bola de energia");
}

// salto para o lado a partir da escada
{ const est = novo("A3"), h = est.heroi, m = est.mundo; est.entidades = []; let e = null;
  const livre = (x, y) => ![0, 1, 2, 3].some(i => [-3, -2, -1, 0, 1, 2, 3].some(j => m.bloco(x + j, y - i) !== 0 && !(j === 0 && escadaB(m.bloco(x, y - i)))));
  for (let y = 6; y < m.h / TB - 4 && !e; y++) for (let x = 5; x < m.w / TB - 5 && !e; x++)
    if ([0, 1, 2, 3].every(i => escadaB(m.bloco(x, y - i))) && livre(x, y)) e = { x, y };
  ok(e, "escada: há um trecho com espaço dos dois lados para testar o salto");
  if (e) for (const d of [-1, 1]) for (const cima of [false, true]) {
    Object.assign(h, { x: e.x * TB + (TB - h.w) / 2, y: e.y * TB - h.h + 8, rx: 0, ry: 0, vx: 0, vy: 0, chao: false, escada: true, tEscada: 0, inv: 0, bufferSalto: 0 });
    const x0 = h.x, y0 = h.y, t = { cima, esq: d < 0, dir: d > 0 }; let topo = y0;
    passo(est, { ...t, pulo: true }); for (let i = 0; i < 24; i++) { passo(est, t); topo = Math.min(topo, h.y); }
    ok(!h.escada && (h.x - x0) * d > 12 && topo < y0 - 15 && h.olhar === d, `escada: salta para ${d < 0 ? "a esquerda" : "a direita"}${cima ? " mesmo com ↑ apertado" : ""}`);
  }
  if (e) { Object.assign(h, { x: e.x * TB + (TB - h.w) / 2, y: e.y * TB - h.h + 8, vx: 0, vy: 0, chao: false, escada: true, tEscada: 0 }); const y0 = h.y;
    passo(est, { pulo: true }); rodar(est, {}, 0.1); ok(!h.escada && h.vx === 0 && h.y > y0, "escada: Salto sem lado solta e cai"); }
}

{   // poço largo: duas bolhas alternadas, com janela livre para atravessar; tamanhos em rodízio
  const est = novo("B4"), a = est.aj.bolha;
  const par = est.entidades.filter(e => e.tipo === "poco-acido" && e.sala === "B4");
  ok(par.length === 2 && par[1].segue === par[0], "bolha: o poço largo da B4 tem dois emissores, o segundo segue o primeiro");
  por(est, par[0].x0 - 30, par[0].y - TB);
  const tAviso = [[], []], tamanhos = new Map(); let livre = 0, maiorLivre = 0, comecou = false;
  for (let i = 0; i < 40 * 120; i++) {
    const antes = par.map(e => e.fase);
    passo(est, {}); est.heroi.vida = 6;
    par.forEach((e, k) => { if (e.fase === "aviso" && antes[k] !== "aviso") tAviso[k].push(est.t); });
    const bolhas = est.entidades.filter(e => e.tipo === "bolha-acido" && !e.morta && e.sala === "B4");
    for (const b of bolhas) tamanhos.set(b.tamanho, b.duracao);
    const vapor = est.perigos.some(p => p.tipo === "vapor-acido");
    if (bolhas.length) comecou = true;
    if (comecou && !bolhas.length && !vapor /* o aviso não fere: só a bolha e o vapor fecham a passagem */) { livre += 1 / 120; maiorLivre = Math.max(maiorLivre, livre); } else livre = 0;
  }
  const atrasos = tAviso[1].map(t => t - Math.max(...tAviso[0].filter(u => u <= t)));
  ok(tAviso[1].length >= 3 && atrasos.every(d => Math.abs(d - a.par_atraso_s) < 0.05), "bolha: o segundo emissor avisa " + a.par_atraso_s + " s depois do primeiro");
  ok(maiorLivre >= 0.8, `bolha: sobra janela livre para atravessar (${maiorLivre.toFixed(2)} s)`);
  ok(tamanhos.has("pequena") && tamanhos.has("grande") && tamanhos.get("pequena") < a.vida_s && tamanhos.get("grande") > a.vida_s, "bolha: pequenas estouram cedo e grandes ficam mais no ar");
}

{   // Sapo não fica travado: tiro contínuo no papo engasga uma vez por rodada, e ele ainda ataca com a língua
  const est = novo("G5"), s = est.entidades.find(e => e.tipo === "sapo"), h = est.heroi; h.lunar = 1e9;
  const vistos = new Set(); let engasgos = 0, antes = s.fase;
  for (let i = 0; i < 30 * 120 && !est.flags.sapo; i++) {
    const lado = s.x > h.x ? -1 : 1;
    if (h.chao) { h.x = Math.round(s.x + lado * 90 - h.w / 2); h.olhar = -lado; }
    passo(est, { ataque: i % 40 < 20 }); vistos.add(s.fase);
    if (s.fase === "engasgado" && antes !== "engasgado") engasgos++;
    antes = s.fase;
  }
  ok(vistos.has("lingua") && vistos.has("salto"), "Sapo: com tiro contínuo no papo, ainda ataca com a língua e salta");
  ok(engasgos >= 1 && engasgos <= 3, `Sapo: engasga no máximo uma vez por rodada (${engasgos} em 30 s)`);
}

{   // zoom deitado: a visão tem 180 px de altura e a câmera acompanha o herói, sem sair da sala
  const est = novo("C3"), h = est.heroi, y0 = origem("C3").y; est.entidades = []; h.lunar = 1e9; est.vistaW = 280; est.vistaH = 180;
  por(est, origem("C3").x + 200, y0 + 208); rodar(est, {}, 2); const baixo = est.cam.y - y0;
  let fora = 0; por(est, origem("C3").x + 520, y0 + 80); for (let i = 0; i < 240; i++) { passo(est, {}); if (i > 60 && (h.y < est.cam.y || h.y + h.h > est.cam.y + 180)) fora++; }
  ok(baixo > 55 && baixo <= 60.01 && est.cam.y - y0 < 30 && est.cam.y >= y0 && !fora, `zoom deitado: a câmera desce até o piso e sobe com o herói (${baixo.toFixed(0)} e ${(est.cam.y - y0).toFixed(0)} px)`);
}

{   // herói de 48 px (ARTE-030)
  const est = novo("A3"), h = est.heroi, m = est.mundo; ok(h.h === 48, "herói: 48 px de altura");
  const baixos = []; for (const id of Object.keys(m.salas)) { const o = origem(id), b = (c, l) => solidoB(m.bloco(o.x / 16 + c, o.y / 16 + l));
    for (let c = 0; c < 40; c++) for (let l = 1; l < 14; l++) if (b(c, l + 1) && !b(c, l)) { let n = 1; while (l - n > 0 && !b(c, l - n)) n++; if (n < 3) baixos.push(`${id} ${c},${l}`); } }
  ok(!baixos.length, `herói: nenhuma passagem com menos de três blocos entre maciços ${baixos.join(" ")}`);
  const est2 = novo("E1"), g = est2.heroi, o = origem("E1"); est2.entidades = []; por(est2, o.x + 200, o.y + 208); rodar(est2, {}, 0.1); g.olhar = 1; g.lunar = 1e9;
  const l = { id: "t", tipo: "larva", x: g.x + 60, y: o.y + 208, w: 12, h: 8, fase: "rasteja", t: 9, vida: 1, piscar: 0, olhar: 1, vx: 0, vy: 0, sala: "E1", area: { x0: o.x, x1: o.x + 640, y0: o.y, y1: o.y + 240 } }; est2.entidades.push(l);
  rodar(est2, { baixo: true }, 0.1); passo(est2, { baixo: true, ataque: true }); rodar(est2, { baixo: true }, 0.5); ok(l.morta, "herói: agachado, a bola acerta a larva");
}
{   // garrafa tremendo numa prateleira baixa: a mão a alcança antes de cair
  const est = novo("C4"), h = est.heroi, g = est.entidades.find(e => e.tipo === "garrafa" && e.conteudo === "elixir-solar" && e.sala === "C4"); h.lunar = 0; est.entidades = [g]; por(est, g.x, g.alvoY);
  for (let i = 0; i < 60 && g.fase !== "aviso"; i++) passo(est, {}); passo(est, { ataque: true }); ok(g.morta && h.carrega?.conteudo === "elixir-solar", "garrafa: ao alcance do braço, a mão a apanha enquanto treme");
}

// máquinas grandes, homúnculos e golem (conceitos aprovados em 24/12/2026)
{
  const so = (est, ...tipos) => { est.entidades = est.entidades.filter(e => tipos.includes(e.tipo)); };
  const pisar = (est, p) => { const h = est.heroi; por(est, p.x + p.w / 2, Math.round(p.y)); h.sobre = p; h.lunar = 0; h.inv = 0; };
  { const est = novo("C3"), h = est.heroi; so(est, "roda", "roda-prateleira"); por(est, origem("C3").x + 300, origem("C3").y + 208); rodar(est, {}, 0.1);
    const p = est.entidades.filter(e => e.tipo === "roda-prateleira").sort((a, b) => a.x - b.x)[0]; pisar(est, p); const x0 = h.x; let topo = h.y;
    for (let i = 0; i < 120 * 5.5; i++) { passo(est, {}); topo = Math.min(topo, h.y); }
    ok(h.chao && h.x > x0 + 70 && topo < origem("C3").y + 64 - 30, "roda de livros: a prateleira leva o herói por cima do poço até o outro lado"); }
  { const est = novo("C2"), h = est.heroi, o = origem("C2"); so(est, "pelicano", "rolha"); const p = est.entidades.find(e => e.tipo === "pelicano"), r = est.entidades.find(e => e.tipo === "rolha");
    por(est, p.x, o.y + 208); rodar(est, {}, 0.05); apertar(est, "ataque"); ok(p.fase === "sobe", "pelicano: a mão na fornalha atiça o fogo");
    pisar(est, r); rodar(est, {}, 3); ok(h.sobre === r && h.y + h.h < o.y + 80, "pelicano: a rolha sobe com o herói acima da prateleira alta"); }
  { const est = novo("G4"), h = est.heroi, o = origem("G4"); so(est, "turbina", "pilao"); const p = est.entidades.find(e => e.tipo === "pilao"), t = est.entidades.find(e => e.tipo === "turbina");
    por(est, p.x + p.w / 2, o.y + 208); h.lunar = 0; h.inv = 0; const v = h.vida; rodar(est, {}, 3.5); ok(h.vida < v, "pilão: a batida fere quem está embaixo");
    por(est, t.x + 10, o.y + 208); h.inv = 0; h.tAtaque = 0; rodar(est, {}, 0.1); apertar(est, "ataque"); rodar(est, {}, 2.5);
    ok(t.desligada > 0 && est.entidades.filter(e => e.tipo === "pilao").every(e => e.fase === "alto"), "pilão: fechar o vapor deixa todos parados no alto");
    rodar(est, {}, 6); const q = est.entidades.find(e => e.tipo === "pilao"); while (q.fase !== "baixo") passo(est, {}); pisar(est, q); rodar(est, {}, 1.5); ok(h.sobre === q && h.y + h.h <= o.y + 128, "pilão: quem está em cima sobe até a viga"); }
  { const est = novo("B3"), h = est.heroi, o = origem("B3"); so(est, "parafuso", "parafuso-degrau"); por(est, o.x + 220, o.y + 208); rodar(est, {}, 0.1);
    const d = est.entidades.filter(e => e.tipo === "parafuso-degrau" && !e.fora).sort((a, b) => a.x - b.x)[0]; pisar(est, d); rodar(est, {}, 10);
    ok(h.chao && h.y + h.h === o.y + 80, `parafuso d’água: o degrau leva o herói até a plataforma do alto (pés ${h.y + h.h - o.y})`); }
  { const est = novo("E4"), h = est.heroi, f = est.entidades.find(e => e.tipo === "ventos"); so(est, "ventos"); h.lunar = 0; h.vida = 6;
    const em = (sub, dx, dy) => { est.perigos = []; por(est, f.x + dx, f.y + dy); h.inv = 0; h.frio = 0; f.cabeca = ["calor", "frio", "vapor", "vento"].indexOf(sub); f.fase = "aviso"; f.t = 0.01; const a = { v: h.vida, x: h.x, y: h.y }; let topo = h.y; for (let i = 0; i < 60; i++) { passo(est, {}); topo = Math.min(topo, h.y); } return { ...a, topo }; };
    let a = em("frio", -70, 0); ok(h.frio > 0 && h.vida === a.v, "quatro ventos: o frio deixa lento sem ferir");
    const x0 = h.x; rodar(est, { esq: true }, 0.3); ok(x0 - h.x < 22, "quatro ventos: com frio, a corrida cai quase pela metade");
    a = em("vento", 70, 0); ok(h.x > a.x + 30, "quatro ventos: o vento empurra"); a = em("vapor", -80, -64); ok(a.topo < a.y - 30, "quatro ventos: o vapor levanta");
    a = em("calor", 70, -60); ok(h.vida < a.v, "quatro ventos: o calor fere"); }
  { const est = novo("E1"), h = est.heroi; est.entidades = []; h.lunar = 0; h.vida = 6; const o = origem("E1"); por(est, o.x + 200, o.y + 208); rodar(est, {}, 0.1);
    soltarHomunculo(est, o.x + 260, o.y + 208, 0.1); rodar(est, {}, 1.6); const e = est.entidades.find(q => q.tipo === "homunculo-solto");
    ok(h.agarrado === e, "homúnculo solto: corre e agarra a perna"); for (let i = 0; i < 6; i++) { passo(est, { dir: true }); passo(est, {}); } ok(!h.agarrado && e.vida === 1, "homúnculo solto: sacudir solta e o machuca");
    e.tonto = 0; e.fase = "corre"; h.inv = 0; for (let i = 0; i < 600 && h.vida === 6; i++) passo(est, {}); ok(h.vida === 5 && !h.agarrado, "homúnculo solto: preso por muito tempo, morde"); }
  { const est = novo("C4"), r = est.entidades.find(e => e.tipo === "retorta"); so(est, "retorta"); est.heroi.lunar = 1e9; const porte = () => est.entidades.find(e => e.tipo === "homunculo-solto")?.porte;
    atingir(est, r, 9, "bola", { x: r.x, y: r.y - 40 }); rodar(est, {}, 0.1); ok(porte() === 1, "retorta-mãe: quebrada cedo, solta um pequeno");
    est.entidades = [r]; Object.assign(r, { fase: "gestando", vida: 5, cresce: 0.99 }); est.sala = "C4"; por(est, r.x + 60, r.y); rodar(est, {}, 0.6); ok(porte() === 3, "retorta-mãe: se demora, sai o grande"); }
  { const est = novo("E3"), h = est.heroi, g = est.entidades.find(e => e.tipo === "golem"), o = origem("E3"); so(est, "golem", "golem-punho", "golem-ombro"); h.lunar = 0; h.vida = 6;
    por(est, g.x - 60, g.y); rodar(est, { dir: true }, 1); ok(h.x + h.w <= g.x - g.w / 2, "golem: o corpo barra a passagem"); h.lunar = 1e9;
    const bola = y => { est.tiros.push({ tipo: "bola", doHeroi: true, x: g.x - 60, y, vx: 220, vy: 0, r: 4, dano: 1, percorrido: 0, vida: 2, t: 0 }); rodar(est, {}, 0.4); };
    por(est, o.x + 200, g.y); rodar(est, {}, 0.5); bola(g.y - 60); ok(g.vida === 3, "golem: no corpo, a bola ricocheteia"); bola(g.y - 102); ok(g.vida === 2 && g.fase === "apagado" && !g.solido, "golem: apagar a letra da testa o desliga e abre a passagem");
    rodar(est, {}, 1); const om = est.entidades.find(e => e.tipo === "golem-ombro"); ok(!om.fora, "golem: ajoelhado, serve de degrau"); rodar(est, {}, 9.5); ok(g.solido && !["apagado", "acorda"].includes(g.fase), "golem: a letra volta e ele se ergue");
    for (let n = 0; n < 2; n++) { bola(g.y - 102); if (n === 0) rodar(est, {}, 10.5); } ok(g.fase === "desfeito", "golem: na terceira letra, não acorda mais"); }
}

// homúnculo diante da porta fechada (A5): não pula contra ela; faz ronda e fica do seu lado
{ const est = novo("A5"), h = est.heroi;
  const porta = est.entidades.find(e => e.tipo === "porta" && e.sala === "A5"), larva = est.entidades.find(e => e.tipo === "larva" && e.sala === "A5" && e.x > porta?.x);
  if (!porta || !larva) ok(false, "homúnculo: faltou a porta da A5");
  else {
    est.entidades = [porta]; soltarHomunculo(est, larva.x + 30, larva.y, 0, 1); est.entidades.push(...est.novas); est.novas = [];
    const u = est.entidades.find(e => e.tipo === "homunculo-solto");
    h.x = porta.x - 60; h.y = larva.y - h.h; h.inv = 999;
    rodar(est, {}, 3);
    let saltos = 0, voltas = 0, lado = u.olhar, menor = 1e9, maior = -1e9;
    for (let i = 0; i < 12 * 120; i++) { const f = u.fase; rodar(est, {}, 1 / 120); if (f !== "ar" && u.fase === "ar") saltos++; if (u.olhar !== lado) { voltas++; lado = u.olhar; } menor = Math.min(menor, u.x); maior = Math.max(maior, u.x); }
    ok(!u.morta && saltos === 0 && voltas >= 3 && menor > porta.x && maior - menor > 30, `homúnculo: diante da porta fechada, faz ronda sem pular (${saltos} saltos, ${voltas} viradas, trecho de ${Math.round(maior - menor)} px)`);
  }
}

// placar: inimigo vencido, item, garrafa apanhada, chefe e conquista
{
  const est = novo("A5"), p = est.placar;
  const larva = est.entidades.find(e => e.tipo === "larva");
  if (larva) { larva.vida = 0; larva.morta = true; } passo(est, {});
  ok(!larva || (p.pontos === 100 && p.inimigos === 1 && p.flutua.length === 1), `placar: larva vencida vale 100 (${p.pontos})`);
  const antes = p.pontos; est.entidades.push({ id: "x-fuga", tipo: "homunculo-solto", x: 0, y: 0, vida: 1, porte: 1, fugitivo: true, morta: true }); passo(est, {});
  ok(p.pontos === antes, "placar: o que foge ou some não conta");
  est.flags.sapo = true; passo(est, {});
  ok(p.chefes.has("sapo") && p.conquistas.includes("nigredo") && p.pontos >= antes + 5000 + 1000, `placar: Sapo vale 5000 e dá a conquista nigredo (${p.pontos})`);
  ok(p.conquistas.includes("intacto"), "placar: chefe vencido sem dano dá 'sem um arranhão'");
}

// estado salvo: fotografar, passar por JSON e restaurar num jogo novo
{
  const { fotografar, restaurar } = await import("../src/salvar.js");
  const a = novo("D4"); rodar(a, {}, 0.5);
  a.heroi.x += 40; a.heroi.vida = 3; a.heroi.arma = "enxofre"; a.heroi.armaT = 30; a.flags.teste = true; (a.chaves ||= new Set()).add("C4");
  a.placar.pontos = 1234; a.placar.chefes.add("golem"); a.golemVencido = true; const resolvido = [...a.resolvidos][0] ?? "nada"; a.resolvidos.add("X-teste");
  const f = JSON.parse(JSON.stringify(fotografar(a))), b = criarJogo(planta, ajustes, telas);
  const deu = restaurar(b, f);
  ok(deu && b.sala === "D4" && Math.abs(b.heroi.x - a.heroi.x) < 0.01 && b.heroi.vida === 3 && b.heroi.arma === "enxofre" && b.flags.teste && b.flags.sapo
     && b.chaves.has("C4") && b.resolvidos.has("X-teste") && (resolvido === "nada" || b.resolvidos.has(resolvido)) && b.placar.pontos === 1234 && b.placar.chefes.has("golem") && b.golemVencido,
     "estado salvo: sala, herói, flags, chaves, resolvidos e placar voltam iguais");
  rodar(b, {}, 1); ok(!b.heroi.morto && b.entidades.length > 0, "estado salvo: o jogo continua rodando depois de carregar");
  {   // jogos salvos antes da ARTE-030 (herói de 32 px, só o alto da cabeça) não podem deixar o herói preso no piso
    const ruins = []; let n = 0;
    for (const id of planta.route) for (const alt of [32, 48]) {
      const c = novo(id); rodar(c, {}, 0.5); if (!c.heroi.chao) continue; const pes = c.heroi.y + c.heroi.h, g = fotografar(c); n++;
      g.versao = 1; delete g.heroi.pes; g.heroi.y = pes - alt;
      const d = criarJogo(planta, ajustes, telas); d.heroi.lunar = 1e9; const x0 = g.heroi.x, foi = restaurar(d, g), y1 = d.heroi.y + d.heroi.h; d.entidades = d.entidades.filter(e => e.solido); d.heroi.lunar = 1e9;
      let andou = 0; for (const t of [{ dir: true }, { esq: true }]) { const a = d.heroi.x; rodar(d, t, 0.3); andou = Math.max(andou, Math.abs(d.heroi.x - a)); }
      if (!foi || y1 !== pes || andou < 10) ruins.push(`${id}/${alt}: pés ${pes} → ${y1}, andou ${andou.toFixed(0)}`);
    }
    ok(n > 40 && !ruins.length, `estado salvo antigo: em ${n} casos, o herói volta de pé no piso e anda ${ruins.join("; ")}`);
    const c = novo("C4"), g = fotografar(c); g.heroi.pes += 30; const d = criarJogo(planta, ajustes, telas); restaurar(d, g); rodar(d, {}, 0.5); const x = d.heroi.x; rodar(d, { dir: true }, 0.3);
    ok(d.heroi.chao && d.heroi.x > x + 10, "estado salvo: posição dentro da pedra volta ao começo da tela");
  }
  ok(!restaurar(criarJogo(planta, ajustes, telas), { versao: 99, sala: "D4" }), "estado salvo: recusa arquivo de outra versão");
}

// Coletas têm aviso imediato, legível e independente do debug.
{
  const f = criarFilaMensagens(), textos = juntarTextos(ler("../dados/textos.json"));
  for (const k of ["dica.mover", "dica.saltar", "dica.atacar", "dica.subir"]) f.adicionar(textos[k], k);
  f.avancar(0);
  f.adicionar(textos["item.prata"], "item.prata");
  ok(f.avancar(0)?.texto.includes("D2") && f.avancar(3)?.coleta, "aviso de coleta: prata interrompe instruções comuns e fica mais de 3 s");
  f.adicionar(textos["item.chave"], "item.chave");
  f.adicionar(textos["garrafa.marte"], "garrafa.marte");
  ok(f.avancar(6)?.texto.includes("porta trancada"), "aviso de coleta: chave não se perde com fila comum cheia");
  ok(f.avancar(6)?.texto.includes("dobrar o dano"), "aviso de coleta: essência de Marte identifica como beber e efeito");
  f.limpar();
  ok(!f.avancar(0), "aviso de coleta: reiniciar limpa as mensagens");
  const est = novo("A5"), chave = est.entidades.find(e => e.item === "chave" && e.sala === "A5");
  por(est, chave.x, chave.y); passo(est, {});
  ok(est.chaves.has("A5") && est.eventos.some(e=>e.chave==="item.chave"), "aviso de coleta: chave real emite mensagem sem debug");
}
// controle físico: mapa padrão, analógico, direcional de eixo único e botões aprendidos
{
  const { lerControle } = await import("../src/controle.js");
  const pad = (bs = [], axes = [0, 0, 0, 0], mapping = "standard", n = 17) => ({ mapping, axes, buttons: Array.from({ length: n }, (_, i) => ({ pressed: bs.includes(i), value: bs.includes(i) ? 1 : 0 })) });
  const so = (r, ...ks) => Object.keys(r).filter(k => r[k]).sort().join() === ks.sort().join();
  ok(so(lerControle(pad())) && so(lerControle(pad([0])), "pulo") && [1, 2, 5, 7].every(b => so(lerControle(pad([b])), "ataque")) && so(lerControle(pad([9])), "pausa"), "controle: salto, ação e pausa no mapa padrão");
  ok(so(lerControle(pad([14])), "esq") && so(lerControle(pad([15, 13])), "dir", "baixo") && so(lerControle(pad([12])), "cima"), "controle: direcional");
  ok(so(lerControle(pad([], [0.2, 0.15]))) && so(lerControle(pad([], [0.9, 0.25])), "dir") && so(lerControle(pad([], [-0.1, -1])), "cima") && so(lerControle(pad([], [-0.6, 0.8])), "esq", "baixo"), "controle: analógico, com zona morta");
  const eixo = v => lerControle(pad([], [0, 0, 0, 0, 0, 0, 0, 0, 0, v], "", 12));
  ok(so(eixo(-1), "cima") && so(eixo(-0.428), "dir") && so(eixo(0.143), "baixo") && so(eixo(0.714), "esq") && so(eixo(1), "cima", "esq") && so(eixo(1.286)) && so(eixo(3.286)), "controle sem mapa: direcional num eixo só");
  const a = { pulo: 3, ataque: 0, pausa: 7 }; ok(so(lerControle(pad([3], [0, 0], "", 12), a), "pulo") && so(lerControle(pad([0], [0, 0], "", 12), a), "ataque") && so(lerControle(pad([7], [0, 0], "", 12), a), "pausa"), "controle: botões configurados pelo jogador");
}

console.log(falhas ? `${falhas} falha(s)` : "tudo certo");
process.exit(falhas ? 1 : 0);
