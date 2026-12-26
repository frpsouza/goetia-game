// Gera jogar.html: o protótipo inteiro num arquivo só, que abre com dois cliques (file://),
// sem servidor. Junta os módulos de src/ num script comum e embute mapas, ajustes e artes.
// Uso: node prototipos/laboratorio/empacotar.mjs   (rodar de novo depois de mudar código, dados ou artes)

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const AQUI = dirname(fileURLToPath(import.meta.url));
const ler = p => readFileSync(join(AQUI, p), "utf8");
const ORDEM = ["mundo", "decoracao", "ajustes", "particulas", "placar", "depurar", "entidades", "grandes", "jogo", "salvar", "estantes", "caixotes", "acido", "frascos", "pintura", "desenho", "som", "toque", "controle"];   // principal.js vai por último, sem exportar nada

// ---------- código ----------
let codigo = "const M = {};\n";
for (const nome of ORDEM) {
  const nomes = Object.keys(await import(pathToFileURL(join(AQUI, "src", nome + ".js")).href));
  codigo += `M.${nome} = (() => {\n${transformar(ler(`src/${nome}.js`), nome)}\nreturn { ${nomes.join(", ")} };\n})();\n`;
}
codigo += `(() => {\n${transformar(ler("src/principal.js"), "principal")}\n})();\n`;

function transformar(fonte, nome) {
  const s = fonte
    .replace(/^import\s*\{([^}]*)\}\s*from\s*"\.\/([\w-]+)\.js";?\s*$/gm, (_, nomes, mod) => `const {${nomes}} = M.${mod};`)
    .replace(/^import\s*"\.\/[\w-]+\.js";.*$/gm, "")
    .replace(/^export\s+(?=(async\s+)?function|const|let|class)/gm, "")
    .replace(/await import\("\.\/som\.js"\)/g, "M.som")
    .replace(/import\.meta\.url/g, "location.href");
  if (/^\s*(import|export)\b/m.test(s)) throw new Error(`${nome}.js: import ou export que o empacotador não entende`);
  return s;
}

// ---------- arquivos embutidos (caminhos relativos a esta pasta, como o jogo os pede) ----------
const arquivos = {};
const embutirJson = p => { arquivos[p] = JSON.parse(ler(p)); return arquivos[p]; };
const MIME = { ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".gif": "image/gif" };
const embutirImg = p => { arquivos[p] = `data:${MIME[extname(p)]};base64,` + readFileSync(join(AQUI, p)).toString("base64"); };

for (const p of ["../../docs/levels/laboratorio-layout-v1.json", "dados/telas.json", "dados/ajustes.json", "dados/textos.json", "dados/paleta.json"]) embutirJson(p);
const LAB = "../../assets/animations/laboratorio/", NOVAS = "../../assets/animations/novas-criaturas/";
for (const nome of ["bolha-solta", "bolha-estouro"]) {
  const url = "sons/" + nome + ".mp3";
  arquivos[url] = "data:audio/mpeg;base64," + readFileSync(join(AQUI, url)).toString("base64");
}
const mLab = embutirJson(LAB + "manifest.json"), mNovas = embutirJson(NOVAS + "manifest.json");
const desenho = ler("src/desenho.js");
for (const [, base, f] of desenho.matchAll(/\b(IMG|SPR) \+ "([^"]+)"/g))
  embutirImg((base === "IMG" ? "../../assets/posters/img/" : "../../assets/sprites/laboratorio/sprites/") + f);
// os heróis de 32 px (ARTE-006, 016 e 018) ficam no repositório, mas o jogo usa só os de 48 (ARTE-030)
const trocados = new Set((mLab.items || []).filter(i => i.id.endsWith("-48")).flatMap(i => [i.id.slice(0, -3), i.id.slice(0, -3) + "-acoes"]));
for (const i of mLab.items || []) if (i.atlas && !trocados.has(i.id)) embutirImg(LAB + i.atlas);
const usadas = new Set([...desenho.matchAll(/\[ATLAS_NOVAS, "([^"]+)"\]/g)].map(m => m[1]));
for (const c of mNovas.creatures || []) if (usadas.has(c.id) && c.atlas) embutirImg(NOVAS + c.atlas);

// ---------- página ----------
const seguro = t => t.replace(/<\/(script)/gi, "<\\/$1");
const html = ler("index.html").replace(
  '<script type="module" src="src/principal.js"></script>',
  `<script>globalThis.LAB_ARQUIVOS = ${seguro(JSON.stringify(arquivos))};</script>\n<script>\n${seguro(codigo)}</script>`);
if (html === ler("index.html")) throw new Error("index.html sem a linha do script principal");
const saida = html.replace(/<!doctype html>\r?\n/i, "<!doctype html>\n<!-- Gerado por empacotar.mjs a partir de index.html e src/. Não editar à mão. -->\n");
writeFileSync(join(AQUI, "jogar.html"), saida);
console.log(`jogar.html: ${(saida.length / 1e6).toFixed(1)} MB, ${Object.keys(arquivos).length} arquivos embutidos`);
