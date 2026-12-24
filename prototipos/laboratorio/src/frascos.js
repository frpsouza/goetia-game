// Frasco de veneno com rótulo de caveira, em pixel art. Provisório: a arte definitiva é a ARTE-019.
// 15 × 18 px, com a base na última linha. A caveira clara ocupa 7 × 7 px no rótulo escuro, para se ler sem ampliar.

const CORES = {   // contorno, vidro, luz, líquido escuro
  verde: ["#14240c", "#58d040", "#fbe588", "#58d040"],
  volatil: ["#1a2438", "#2a6da0", "#c0e0f4", "#353f53"],
};
const DESENHO = [
  ".....rrrrr.....",
  ".....rRRRr.....",
  "......oGo......",
  "......LGo......",
  ".....oLGGo.....",
  "...ooLGGGGoo...",
  "..oLGGGGGGGGo..",
  ".oLGkkkkkkkGGo.",
  "oLGkkwwwwwkkGDo",
  "oLGkwwwwwwwkGDo",
  "oGGkwkkwkkwkGDo",
  "oGGkwkkwkkwkGDo",
  "oGGkwwwkwwwkGDo",
  "oGGkkwwwwwkkGDo",
  ".oGGkwkwkwkGDo.",
  ".oDGGkkkkkGDDo.",
  "..oDDDDDDDDDo..",
  "...ooooooooo...",
];
export function pintarVeneno(cx, sub) {
  const [o, G, L, D] = CORES[sub === "volatil" ? "volatil" : "verde"];
  const cor = { o, G, L, D, r: "#5a1a14", R: "#b8432c", w: "#f4ead0", k: "#120c10" };
  DESENHO.forEach((l, y) => [...l].forEach((c, x) => { if (cor[c]) { cx.fillStyle = cor[c]; cx.fillRect(x, y, 1, 1); } }));
}
export const VENENO_W = 15, VENENO_H = 18;
