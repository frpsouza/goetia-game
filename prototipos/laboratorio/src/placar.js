// Placar e conquistas. Pedido do autor (24/12/2026): pontos por inimigos e chefes, por itens e garrafas, e conquistas.
// Sem DOM: roda no navegador e em Node. Os valores e a lista de conquistas são propostas para teste.

export const PONTOS = { larva: 100, corvo: 150, homunculo: 150, "homunculo-solto": 100, djinn: 300, tigela: 200, maquina: 500, valvula: 200, tanque: 300, retorta: 500 };
export const CHEFES = { sapo: 5000, golem: 3000, bael: 7000, astarot: 10000 };
export const ITENS = { chave: 500, "materia-negra": 1000, prata: 1000, anel: 1000, pedra: 2000, outro: 200 };
export const ACOES = { "garrafa-apanhada": 50, "garrafa-acerto": 100 };
export const BONUS_CONQUISTA = 1000;

// p = placar; est = estado do jogo
export const CONQUISTAS = [
  { id: "nigredo", nome: "Nigredo: o Sapo vencido", se: p => p.chefes.has("sapo") },
  { id: "met", nome: "Met: o golem desfeito", se: p => p.chefes.has("golem") },
  { id: "bael", nome: "Bael vencido", se: p => p.chefes.has("bael") },
  { id: "astarot", nome: "Astarot vencido", se: p => p.chefes.has("astarot") },
  { id: "intacto", nome: "Sem um arranhão: um chefe vencido sem levar dano", se: p => p.intacto },
  { id: "mao-leve", nome: "Mão leve: 10 garrafas apanhadas", se: p => (p.cont["garrafa-apanhada"] || 0) >= 10 },
  { id: "artilheiro", nome: "Artilheiro: 5 acertos com garrafas e frascos", se: p => (p.cont["garrafa-acerto"] || 0) >= 5 },
  { id: "cacador", nome: "Caçador: 50 inimigos", se: p => p.inimigos >= 50 },
  { id: "chaveiro", nome: "Chaveiro: 3 chaves", se: p => (p.cont.chave || 0) >= 3 },
  { id: "imortal", nome: "Imortal: o fim da fase sem morrer", se: (p, est) => est.fimDeJogo && p.mortes === 0 },
];

export function novoPlacar() {
  return { pontos: 0, inimigos: 0, chefes: new Set(), cont: {}, conquistas: [], mortes: 0, intacto: false, danoNoChefe: 0, vidaAntes: null,
           flutua: [], avisos: [] };
}

// Soma pontos; com (x, y) mostra "+N" no mundo, subindo.
export function marcar(est, motivo, pontos, x, y) {
  const p = est.placar; if (!p) return;
  p.pontos += pontos; p.cont[motivo] = (p.cont[motivo] || 0) + 1;
  if (x !== undefined) p.flutua.push({ texto: "+" + pontos, x, y, t: 0 });
}

// A cada passo, antes de as entidades mortas saírem da lista. chefe = chefe da arena ativa (ou null).
export function pontuar(est, dt, chefe) {
  const p = est.placar; if (!p) return;
  const h = est.heroi;
  for (const e of est.entidades) {
    if (!e.morta || e.contado) continue;
    e.contado = true;
    if (e.tipo === "item") { marcar(est, e.item === "chave" ? "chave" : "item", ITENS[e.item] ?? ITENS.outro, e.x, e.y - 12); continue; }
    if (e.tipo === "garrafa" && h.carrega?.id === e.id) { marcar(est, "garrafa-apanhada", ACOES["garrafa-apanhada"], e.x, e.y - 16); continue; }
    const v = PONTOS[e.tipo];
    if (!v || e.vida > 0 || e.fugitivo) continue;   // só o que o herói venceu; o que foge, cai ou some não conta
    p.inimigos++; marcar(est, "inimigo", v * (e.porte || 1), e.x, e.y - (e.h || 10));
  }
  // dano levado durante a luta com um chefe
  if (chefe && p.vidaAntes !== null && h.vida < p.vidaAntes) p.danoNoChefe++;
  if (!chefe) p.danoNoChefe = 0;
  p.vidaAntes = h.vida;
  for (const c of Object.keys(CHEFES)) {
    if (p.chefes.has(c) || !(c === "golem" ? est.golemVencido : est.flags[c])) continue;
    p.chefes.add(c); marcar(est, "chefe", CHEFES[c], h.x + h.w / 2, h.y - 8);
    if (c !== "golem" && p.danoNoChefe === 0) p.intacto = true;
  }
  for (const q of CONQUISTAS) {
    if (p.conquistas.includes(q.id) || !q.se(p, est)) continue;
    p.conquistas.push(q.id); p.pontos += BONUS_CONQUISTA; p.avisos.push({ texto: q.nome, t: 0 });
    est.eventos.push({ tipo: "som", nome: "item" });
  }
  for (const f of p.flutua) f.t += dt;
  p.flutua = p.flutua.filter(f => f.t < 1);
  if (p.avisos.length) { p.avisos[0].t += dt; if (p.avisos[0].t > 3) p.avisos.shift(); }   // um aviso de cada vez
}
