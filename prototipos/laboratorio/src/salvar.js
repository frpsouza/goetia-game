// Estado salvo, para retomar os testes de onde pararam (pedido do autor, 25/12/2026). Sem DOM.
// Guarda o progresso (sala, posição e poderes do herói, chefes, itens, portas, chaves, placar), não cada inimigo:
// ao carregar, a sala é montada de novo, como depois de uma morte, sem o que já foi resolvido.

import { prepararAte, centrarCamera } from "./jogo.js";
import { criarEntidades } from "./entidades.js";

export const VERSAO_ESTADO = 1;
const DO_HEROI = ["x", "y", "vida", "olhar", "arma", "armaT", "armaSub", "mercurio", "marte", "lunar", "anelCarga", "envenenado", "encolhido", "carrega"];

export function fotografar(est) {
  const h = est.heroi, p = est.placar;
  return {
    versao: VERSAO_ESTADO, salvoEm: new Date().toISOString(), sala: est.sala, t: Math.round(est.t * 100) / 100,
    heroi: Object.fromEntries(DO_HEROI.filter(k => h[k] !== undefined && h[k] !== null).map(k => [k, h[k]])),
    flags: { ...est.flags }, resolvidos: [...est.resolvidos], vistos: [...(est.vistos || [])], chaves: [...(est.chaves || [])],
    retorno: est.retorno, golemVencido: !!est.golemVencido,
    placar: p && { pontos: p.pontos, inimigos: p.inimigos, chefes: [...p.chefes], cont: p.cont, conquistas: p.conquistas, mortes: p.mortes },
  };
}

// Devolve true se carregou. est deve ser um jogo recém-criado (criarJogo).
export function restaurar(est, f) {
  if (!f || f.versao !== VERSAO_ESTADO || !est.mundo.salas[f.sala]) return false;
  prepararAte(est, f.sala);   // herói padrão, câmera e sala montada; flags e placar são trocados abaixo
  est.flags = { ...f.flags };
  est.resolvidos = new Set(f.resolvidos || []);
  est.vistos = new Set(f.vistos || []);
  est.chaves = new Set(f.chaves || []);
  est.golemVencido = !!f.golemVencido;
  est.t = f.t || 0;
  if (f.retorno) est.retorno = f.retorno;
  if (f.placar && est.placar) Object.assign(est.placar, { ...f.placar, chefes: new Set(f.placar.chefes || []), cont: { ...f.placar.cont }, conquistas: [...(f.placar.conquistas || [])] });
  Object.assign(est.heroi, f.heroi || {}, { vx: 0, vy: 0, inv: 1, morto: false });
  est.sala = f.sala;
  est.entidades = criarEntidades(est);
  est.tiros = []; est.perigos = [];
  centrarCamera(est, true);
  return true;
}
