// Decoração de manuscritos (ARTE-029): lugares por tela e nomes para o debug. Sem DOM; pintura.js desenha, depurar.js rotula.

import { origem } from "./mundo.js";

// x em pixels dentro da tela da planta; y = topo.
export const DECOR = {
  A3: [["rolo", 250, 32]], A4: [["crocodilo", 420, 24]], B5: [["crocodilo", 200, 22], ["vitral", 560, 72]], D5: [["vitral", 562, 60], ["selo", 320, 214]], E5: [["rolo", 330, 28]],
  G4: [["rolo", 540, 24]], D4: [["vitral", 130, 56], ["vitral", 510, 56]], C4: [["crocodilo", 150, 28], ["rolo", 575, 28]], B4: [["vitral", 430, 56]], B3: [["esfera", 72, 118], ["vitral", 555, 104]],
  D3: [["vitral", 380, 50]], E3: [["rolo", 60, 28], ["esfera", 540, 118]], G2: [["rolo", 330, 26], ["esfera", 200, 118]], E2: [["crocodilo", 380, 22]], D2: [["vitral", 130, 56], ["selo", 320, 214]],
  C2: [["rolo", 150, 24]], D1: [["selo", 220, 214], ["esfera", 560, 118], ["rolo", 70, 26]], E1: [["vitral", 210, 60], ["vitral", 440, 60]],
};
// nomes para a opção 4 do debug; x = meio, y = meio da peça, em pixels do mundo
const NOME_ORN = { rolo: "rolo pintado", vitral: "vitral do pavão", crocodilo: "crocodilo empalhado", esfera: "esfera armilar", selo: "selo do ouroboros" };
const ALTURA_ORN = { rolo: 84, vitral: 52, crocodilo: 25, esfera: 46, selo: 12 };   // rótulo no meio da peça
export function decoracoes(est) {
  const nomeVitral = { n: "nigredo", a: "albedo", r: "rubedo" };
  return Object.entries(DECOR).flatMap(([id, ls]) => { const o = origem(id); return ls.map(([n, x, y]) => ({
    texto: NOME_ORN[n] + (n === "vitral" ? " (" + (nomeVitral[est.mundo.salas[id]?.stage] || "nigredo") + ")" : ""), x: o.x + x, y: o.y + y + (ALTURA_ORN[n] ?? 0) })); });
}
