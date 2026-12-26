// Estado salvo, para retomar os testes de onde pararam (pedido do autor, 25/12/2026). Sem DOM.
// Guarda o progresso (sala, posição e poderes do herói, chefes, itens, portas, chaves, placar), não cada inimigo:
// ao carregar, a sala é montada de novo, como depois de uma morte, sem o que já foi resolvido.

import { prepararAte, centrarCamera } from "./jogo.js";
import { criarEntidades } from "./entidades.js";
import { T, B, solidoB, superficie } from "./mundo.js";

export const VERSAO_ESTADO = 2;   // 2: guarda os pés do herói ("pes"), não o alto da cabeça; a versão 1 ainda é aceita
const DO_HEROI = ["x", "vida", "olhar", "arma", "armaT", "armaSub", "mercurio", "marte", "lunar", "anelCarga", "envenenado", "encolhido", "carrega"];

export function fotografar(est) {
  const h = est.heroi, p = est.placar;
  return {
    versao: VERSAO_ESTADO, salvoEm: new Date().toISOString(), sala: est.sala, t: Math.round(est.t * 100) / 100,
    heroi: { ...Object.fromEntries(DO_HEROI.filter(k => h[k] !== undefined && h[k] !== null).map(k => [k, h[k]])), pes: h.y + h.h },
    flags: { ...est.flags }, resolvidos: [...est.resolvidos], vistos: [...(est.vistos || [])], chaves: [...(est.chaves || [])],
    retorno: est.retorno, golemVencido: !!est.golemVencido,
    placar: p && { pontos: p.pontos, inimigos: p.inimigos, chefes: [...p.chefes], cont: p.cont, conquistas: p.conquistas, mortes: p.mortes },
  };
}

// Põe o herói onde estava, com os pés no lugar certo seja qual for a altura dele. Se o ponto ficou dentro da pedra
// (herói de outro tamanho ou mapa mudado), fica no começo da tela, onde prepararAte o deixou.
function posicionar(est, x, pesPossiveis) {
  const h = est.heroi, m = est.mundo;
  const cabe = pes => { for (let py = pes - h.h; py < pes; py += 4) for (const px of [x, x + h.w - 1]) if (solidoB(m.bloco(Math.floor(px / T), Math.floor(py / T)))) return false;
    return ![x, x + h.w - 1].some(px => solidoB(m.bloco(Math.floor(px / T), Math.floor((pes - 1) / T)))); };
  const livres = pesPossiveis.filter(cabe), firme = livres.find(pes => [x, x + h.w - 1].some(px => superficie(m, px, pes - 2, est) === pes && m.bloco(Math.floor(px / T), Math.floor(pes / T)) !== B.ACIDO));
  const pes = firme ?? livres[0]; if (pes === undefined) return;
  h.x = x; h.y = pes - h.h; h.seguro = { x: h.x, y: pes };
}

// Devolve true se carregou. est deve ser um jogo recém-criado (criarJogo).
export function restaurar(est, f) {
  if (!f || ![1, VERSAO_ESTADO].includes(f.versao) || !est.mundo.salas[f.sala]) return false;
  prepararAte(est, f.sala);   // herói padrão, câmera e sala montada; flags e placar são trocados abaixo
  est.flags = { ...f.flags };
  est.resolvidos = new Set(f.resolvidos || []);
  est.vistos = new Set(f.vistos || []);
  est.chaves = new Set(f.chaves || []);
  est.golemVencido = !!f.golemVencido;
  est.t = f.t || 0;
  if (f.retorno) est.retorno = f.retorno;
  if (f.placar && est.placar) Object.assign(est.placar, { ...f.placar, chefes: new Set(f.placar.chefes || []), cont: { ...f.placar.cont }, conquistas: [...(f.placar.conquistas || [])] });
  const { x, y, pes, ...resto } = f.heroi || {};
  if (Number.isFinite(x)) posicionar(est, x, Number.isFinite(pes) ? [pes] : [32, 48, 20, 30, 18, 27].map(alt => y + alt));   // versão 1: só o alto da cabeça, com herói de 32 ou de 48 px
  Object.assign(est.heroi, resto, { vx: 0, vy: 0, inv: 1, morto: false });
  est.sala = f.sala;
  est.entidades = criarEntidades(est);
  est.tiros = []; est.perigos = [];
  centrarCamera(est, true);
  return true;
}
