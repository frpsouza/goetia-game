// Controle físico (USB ou Bluetooth), no computador e no celular, pela Gamepad API do navegador.
// As contas (lerControle, botoesApertados) não usam DOM e têm teste; ligarControle junta o controle às mesmas teclas do teclado e do toque.
//
// Padrão (Xbox, PlayStation e parecidos): direcional ou analógico esquerdo anda; botão de baixo (A ou ✕) salta;
// os da direita e da esquerda (B/X ou ○/□) e RB/RT fazem a ação; Start pausa; Select liga o debug; LB liga o zoom do celular.

import { direcoes, RAIO } from "./toque.js";

export const PADRAO = { pulo: [0], ataque: [2, 1, 5, 7], pausa: [9], debug: [8], zoom: [4] };
const DIRS = ["esq", "dir", "cima", "baixo"];

export const botoesApertados = gp => [...gp.buttons].map(b => !!(b?.pressed || b?.value > 0.5));

// O direcional de controles sem mapa padrão costuma vir num eixo só: −1 é cima e o valor cresce no sentido do relógio, até 1. Solto, passa de 1.
function chapeu(v) {
  if (!(v >= -1.05 && v <= 1.05)) return null;
  const i = Math.round((v + 1) * 3.5) % 8;
  return { cima: i === 7 || i < 2, dir: i >= 1 && i <= 3, baixo: i >= 3 && i <= 5, esq: i >= 5 && i <= 7 };
}

// Estado do controle → { esq, dir, cima, baixo, pulo, ataque, pausa, debug, zoom }. `aprendido` = { pulo: n, ataque: n, pausa: n }.
export function lerControle(gp, aprendido = null, antes = {}) {
  const b = botoesApertados(gp), eixo = i => gp.axes[i] || 0, padrao = gp.mapping === "standard";
  const r = direcoes(eixo(0) * RAIO * 0.62, eixo(1) * RAIO * 0.62, antes);   // zona morta perto de 0,4 do curso
  if (padrao || b.length > 15) { r.cima ||= b[12]; r.baixo ||= b[13]; r.esq ||= b[14]; r.dir ||= b[15]; }
  if (!padrao) {
    const c = gp.axes.length > 9 ? chapeu(gp.axes[9]) : null; if (c) for (const d of DIRS) r[d] ||= c[d];
    if (gp.axes.length === 8) { r.esq ||= eixo(6) < -0.5; r.dir ||= eixo(6) > 0.5; r.cima ||= eixo(7) < -0.5; r.baixo ||= eixo(7) > 0.5; }
  }
  if (r.esq && r.dir) r.esq = r.dir = false;
  if (r.cima && r.baixo) r.cima = r.baixo = false;
  for (const [k, ns] of Object.entries(PADRAO)) {
    const meu = aprendido?.[k];
    r[k] = meu !== undefined ? !!b[meu] : ns.some(n => b[n] && !Object.values(aprendido || {}).includes(n));   // botão escolhido pelo jogador não faz outra coisa
  }
  for (const k of Object.keys(r)) r[k] = !!r[k];
  return r;
}

// opcoes: { entrada, usado() ao mexer no controle, comando("pausa" | "debug" | "zoom"), menu(tecla) com a pausa aberta, ligou(), desligou() }
export function ligarControle({ entrada, usado, comando, menu, ligou, desligou }) {
  const CHAVE = "lab.controles", pads = () => { try { return [...(navigator.getGamepads?.() || [])].filter(p => p?.connected); } catch { return []; } };
  let mapas = {}; try { mapas = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch {}
  let ativo = null, antes = {}, presos = new Set(), licao = null;
  const botoes = new Map();   // índice do controle → botões do quadro anterior
  addEventListener("gamepadconnected", () => ligou());
  addEventListener("gamepaddisconnected", e => { botoes.delete(e.gamepad.index); if (ativo === e.gamepad.index) { ativo = null; soltar(); licao = null; desligou(); } });
  function soltar() { for (const k of [...DIRS, "pulo", "ataque"]) if (antes[k]) entrada.soltar(k); antes = {}; }

  return {
    ha: () => pads().length > 0,
    // esquece o que está apertado: o botão que fechou o menu só volta a valer depois de solto
    largar() { presos = new Set(Object.keys(antes).filter(k => antes[k])); soltar(); },
    // ensina os botões de um controle que o navegador não conhece: passo(nome | null) pede cada um; null = acabou
    aprender(passo) { licao = passo ? { passo, falta: ["pulo", "ataque", "pausa"], novo: {} } : null; if (licao) passo(licao.falta[0]); },
    aprendendo: () => !!licao,
    vibrar(ms = 140) { const p = pads().find(q => q.index === ativo); p?.vibrationActuator?.playEffect?.("dual-rumble", { duration: ms, strongMagnitude: 0.6, weakMagnitude: 0.4 })?.catch?.(() => {}); },
    // uma vez por quadro, antes de passo()
    ler(pausado) {
      const todos = pads(); let novoBotao = -1;
      for (const p of todos) {   // vale o controle em que se apertou um botão por último
        const b = botoesApertados(p), a = botoes.get(p.index) || [], i = b.findIndex((v, n) => v && !a[n]);   // o primeiro aperto já vale: o navegador só mostra o controle depois dele
        botoes.set(p.index, b); if (i >= 0) { if (ativo !== p.index) soltar(); ativo = p.index; novoBotao = i; }
      }
      const gp = todos.find(p => p.index === ativo) || todos.find(p => p.mapping === "standard") || todos[0]; if (!gp) return;   // controle sem mapa padrão também vale
      if (licao) {
        if (novoBotao >= 0 && !Object.values(licao.novo).includes(novoBotao)) {
          licao.novo[licao.falta.shift()] = novoBotao;
          if (licao.falta.length) licao.passo(licao.falta[0]);
          else { mapas[gp.id] = licao.novo; try { localStorage.setItem(CHAVE, JSON.stringify(mapas)); } catch {} const f = licao.passo; licao = null; antes = lerControle(gp, mapas[gp.id]); this.largar(); f(null); }
        }
        return;
      }
      const lido = lerControle(gp, mapas[gp.id], antes);
      for (const k of [...presos]) if (lido[k]) lido[k] = false; else presos.delete(k);
      const novas = Object.keys(lido).filter(k => lido[k] && !antes[k]);
      if (novas.length) { if (ativo === null) ativo = gp.index; usado(); }
      const velho = antes; antes = lido;
      for (const k of ["pausa", "debug", "zoom"]) if (novas.includes(k)) { comando(k); if (antes !== lido) return; }
      if (pausado) { for (const k of novas) if (["cima", "baixo", "pulo", "ataque"].includes(k)) { menu(k); if (antes !== lido) return; } return; }
      for (const k of [...DIRS, "pulo", "ataque"]) if (lido[k] !== !!velho[k]) (lido[k] ? entrada.apertar : entrada.soltar)(k);
    },
  };
}
