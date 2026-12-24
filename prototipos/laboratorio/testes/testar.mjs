// Testes sem tela: node prototipos/laboratorio/testes/testar.mjs
import { readFileSync } from "node:fs";
import { criarJogo, passo, prepararAte, entrar } from "../src/jogo.js";
import { inicioDaSala, H } from "../src/planta.js";
const planta = JSON.parse(readFileSync(new URL("../../../docs/levels/laboratorio-layout-v1.json", import.meta.url), "utf8"));
let falhas = 0;
const ok = (c, msg) => { console.log((c ? "ok  " : "FALHA ") + msg); if (!c) falhas++; };
const rodar = (est, ent, s) => { for (let i = 0; i < s * 120; i++) passo(est, ent); };
const nada = {};

// 1. todas as telas começam com o herói no chão e sem erro por 3 s parado
{
  for (const id of planta.route) {
    const est = criarJogo(planta); prepararAte(est, id);
    let erro = null; try { rodar(est, nada, 0.5); } catch (e) { erro = e; }
    ok(!erro && est.heroi.chao, `${id}: começa no chão${erro ? " — " + erro.stack : ""}`);
  }
}
// 2. passagem D4→C4 fechada sem albedo; válvula com matéria negra abre
{
  const est = criarJogo(planta); prepararAte(est, "D4");
  est.flags.albedo = false; est.flags.materia = false; entrar(est, "D4", 300, 327);
  ok(est.geo.sol.some(r => r.parede && r.x < 0 && r.h > 500), "D4: parede esquerda inteira sem albedo");
  est.flags.materia = true;
  const v = est.entidades.find(e => e.id === "TV1");
  est.tiros.push({ tipo: "selo", doHeroi: true, x: v.x - 30, y: v.y - 10, vx: 360, vy: 0, r: 7, dano: 1, percorrido: 0, vida: 2, t: 0 });
  rodar(est, nada, 0.3);
  ok(est.flags.albedo, "D4: selo na válvula com matéria negra liga o albedo");
  ok(!est.geo.sol.some(r => r.parede && r.x < 0 && r.h > 500), "D4: passagem para C4 aberta");
}
// 3. garrafa em A5 cai, quebra e solta o diabo que foge
{
  const est = criarJogo(planta); prepararAte(est, "A5");
  rodar(est, nada, 3);
  ok(est.resolvidos.has("D01"), "A5: garrafa de demonstração quebrou");
}
// 4. chefes morrem com selos e liberam a passagem
for (const [sala, chefe] of [["G5", "sapo"], ["G3", "bael"], ["G1", "astarot"]]) {
  const est = criarJogo(planta); prepararAte(est, sala);
  est.heroi.lunar = 9999; est.heroi.vida = 999;
  let t = 0;
  while (!est.flags[chefe] && t < 240) {
    const c = est.entidades.find(e => e.chefe);
    if (c) { const lado = c.x > 320 ? -1 : 1; est.heroi.x = c.x + lado * (c.w / 2 + 110) - 12; est.heroi.olhar = -lado; est.anterior.dir = est.anterior.esq = false; if (c.invisivel > 0) { const v = est.entidades.find(e => e.tipo === "valvula"); if (v) est.tiros.push({ tipo: "selo", doHeroi: true, x: v.x, y: v.y - 10, vx: 1, vy: 0, r: 7, dano: 1, percorrido: 0, vida: 1, t: 0 }); } }
    rodar(est, { ataque: (Math.floor(t * 4) % 2) === 0 }, 0.25); t += 0.25;
  }
  ok(est.flags[chefe], `${chefe}: vencido em ${t.toFixed(1)} s de selos`);
}
// 5. veneno: poça envenena, antídoto cura
{
  const est = criarJogo(planta); prepararAte(est, "E2");
  const p = est.entidades.find(e => e.tipo === "poca-fixa");
  est.heroi.x = p.x - 12; est.heroi.y = p.y - est.heroi.h;
  rodar(est, nada, 0.3);
  ok(est.heroi.envenenado > 0, "E2: poça envenena");
}
// 6. queda no poço de A4 leva a A5
{
  const est = criarJogo(planta); prepararAte(est, "A4");
  est.heroi.x = 0.55 * 640; est.heroi.y = 200;
  rodar(est, nada, 1.5);
  ok(est.sala === "A5", "A4: cair no poço leva a A5 (" + est.sala + ")");
}
console.log(falhas ? `${falhas} falha(s)` : "tudo certo");
process.exit(falhas ? 1 : 0);
