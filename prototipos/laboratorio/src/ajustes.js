// Valores provisórios do Claude; dados/ajustes.json substitui estes, chave por chave.
// Medidas em pixels do mundo (tela de 320 × 240, herói de 32 px, blocos de 16 px); tempos em segundos.

export const AJUSTES_PADRAO = {
  heroi:             { vida: 6, dano_ataque: 1, recarga_ataque_s: 0.3, velocidade_tiro: 220, alcance_tiro: 180, invencivel_s: 1.0,
                       salto: 60, t_apice: 0.38, corrida: 96, coiote_s: 0.1, buffer_salto_s: 0.1 },
  garrafa:           { aviso_s: 0.7, dano_contato: 1, pausa_ruptura_s: 0.3, dano_lancada: 3 },
  "homunculo-solto": { vida: 2, dano: 1, velocidade: 62, morde_s: 1.6, sacudidas: 4, arrasto: 0.5 },   // solto do frasco: agarra a perna
  retorta:           { vida: 5, cresce_s: 22 },
  golem:             { letras: 3, dano: 1, aviso_s: 0.8, punho_s: 1.7, pausa_s: 1.0, apagado_s: 8 },
  grandes:           { roda_vel: 0.5, parafuso_vel: 34, pelicano_sobe_s: 2.6, pelicano_alto_s: 2.5, pelicano_pausa_s: 2.0,
                       pilao_dano: 2, pilao_sobe_s: 1.1, pilao_alto_s: 0.6, pilao_aviso_s: 0.35, pilao_baixo_s: 0.35,
                       vento_aviso_s: 0.8, vento_sopro_s: 1.1, vento_pausa_s: 0.7, vento_alcance: 104, frio_s: 2.5, frio_fator: 0.55 },
  "djinn-fogo":      { vida: 3, dano: 1, aviso_s: 0.7, recarga_s: 2.0 },
  "djinn-vento":     { vida: 3, empurrao: 120, aviso_s: 0.7, recarga_s: 2.5, duracao_s: 1.0 },
  "djinn-fumaca":    { vida: 3, dano: 1, aviso_s: 0.6, invisivel_s: 1.2 },
  "espirito-tigela": { vida: 2, dano: 1, intervalo_ondas_s: 1.6 },
  homunculo:         { vida: 2, dano: 1, aviso_s: 0.7, recarga_s: 2.5, encolhido_s: 3 },
  veneno:            { dano_por_s: 0.5, envenenado_s: 4, poca_s: 3, nuvem_s: 4, aviso_s: 0.9, lancado_s: 6, dano_inimigo: 1, intervalo_inimigo_s: 0.5, dura_s: 14, recarga_s: 0.7 },
  maquinas:          { aviso_s: 0.7, desligada_s: 6, gas_s: 1.8, alambique_pausa_s: 2.4, fogo_s: 1.0, atanor_pausa_s: 2.0,
                       prensa_dano: 2, prensa_subida: 50, prensa_pausa_s: 1.4, caldeirao_pausa_s: 2.4, sopro_s: 1.4,
                       fole_empurrao: 90, fole_pausa_s: 2.0, cadinho_pausa_s: 1.6 },
  tanque:            { vida: 5, intervalo_s: 3.5 },
  // frascos de poder: trocam o tiro do herói por um tempo
  enxofre:           { dura_s: 30, recarga_s: 0.5, dano: 2, dano_explosao: 1, raio: 24, vx: 170, vy: 200 },
  quintessencia:     { dura_s: 15, recarga_s: 0.38, dano: 2, velocidade: 250, alcance: 250, altura_min: 14, altura_max: 42, cresce_s: 0.6 },
  bolha:             { largura_min: 4, aviso_s: 0.6, intervalo_s: 1.6, subida: 45, altura: 44, oscila: 6, vida_s: 3.4, dano: 2, vapor_cada: 3, vapor_aviso_s: 0.9, vapor_s: 2, vapor_altura: 46,
                       duas_largura_min: 7, par_atraso_s: 1.2, variar_tamanho: 1 },
  sapo:              { vida: 40, dano: 1, recuo_s: 1.4, recuo_rapido_s: 0.7, incha_s: 0.9, incha_rapido_s: 0.6, lingua_s: 0.45,
                       lingua_estendida_s: 0.9, alcance_lingua: 280, engasgo_acertos: 3, engasgado_s: 1.2, atordoado_s: 2.5, vapores_s: 3, onda_vel: 150 },
  bael:              { vida: 16, dano: 1 },
  astarot:           { vida: 24, dano: 2 },
};

// Junta os valores do ChatGPT aos padrões: só números, só chaves conhecidas; chaves com "_" são notas.
export function juntarAjustes(externos) {
  const r = structuredClone(AJUSTES_PADRAO);
  if (!externos || typeof externos !== "object") return r;
  for (const [tipo, valores] of Object.entries(externos)) {
    if (tipo.startsWith("_") || !r[tipo] || typeof valores !== "object" || !valores) continue;
    for (const [k, v] of Object.entries(valores)) {
      if (k.startsWith("_") || !(k in r[tipo])) continue;
      if (typeof v === "number" && Number.isFinite(v) && v >= 0) r[tipo][k] = v;
    }
  }
  return r;
}

// Textos provisórios. O ChatGPT escreve os definitivos em dados/textos.json (TAREFA-002).
export const TEXTOS_PADRAO = {
  "dica.mover": "Setas ou A e D para andar; ↓ abaixa.",
  "dica.mover.toque": "Joystick: ande para os lados; para baixo, abaixa.",
  "dica.saltar": "Z salta. O salto não muda no ar.",
  "dica.saltar.toque": "Salto: a direção é a do joystick. Não muda no ar.",
  "dica.atacar": "X: bola de energia, ou a mão quando há algo perto.",
  "dica.atacar.toque": "Ação: bola de energia, ou a mão quando há algo perto.",
  "dica.subir": "↑ e ↓ sobem e descem escadas. ← ou → + Salto pula para o lado.",
  "dica.subir.toque": "Escada: joystick sobe e desce. De lado + Salto pula dela.",
  "porta.D4-C4": "A máquina está fria. Falta a matéria negra.",
  "porta.G5-G4": "A escada só se solta com o Sapo vencido.",
  "porta.G3-G2": "A escada só se solta com Bael vencido.",
  "porta.D2-D1": "O elevador pede o anel de prata.",
  "porta.arena": "A grade desceu atrás de você.",
  "porta.saida": "A saída está selada enquanto Astarot reinar.",
  "item.elixir-solar": "Elixir solar: vida recuperada.",
  "item.mercurio": "Mercúrio: mais velocidade por um tempo.",
  "item.enxofre": "Fogo de enxofre: o tiro voa em arco e explode onde cai.",
  "item.quintessencia": "Quintessência: arcos de energia que crescem e atravessam os inimigos.",
  "arma.fim": "O poder do frasco acabou.",
  "item.marte": "Essência de Marte: selos mais fortes por um tempo.",
  "item.lunar": "Essência lunar: proteção por um tempo.",
  "item.jupiter": "Essência de Júpiter: um pouco de vida.",
  "item.antidoto": "Antídoto: o veneno passou.",
  "item.corrompido": "Elixir corrompido! Envenenado.",
  "item.materia-negra": "Matéria negra. A máquina pode acordar.",
  "item.prata": "Prata. Falta destilar.",
  "item.anel": "Anel de prata: protege da nuvem por instantes.",
  "item.pedra": "Pedra filosofal.",
  "maquina.albedo": "O forno acende: albedo.",
  "maquina.rubedo": "A prata e a matéria negra destilam um anel.",
  "maquina.final": "A máquina chega ao último estágio.",
  "maquina.falta": "Falta algo para a máquina.",
  "chefe.sapo": "Sapo do nigredo",
  "chefe.bael": "Bael, rei de três cabeças",
  "chefe.astarot": "Astarot, grande duque",
  "vence.sapo": "O Sapo cai. Ficou a matéria negra.",
  "vence.bael": "Bael se desfaz. Ficou a prata.",
  "vence.astarot": "Astarot está selado no círculo.",
  "retorno": "Ponto de retorno.",
  "morte": "Anselmo caiu. De volta ao último retorno.",
  "envenenado": "Envenenado.",
  "curado": "O veneno passou.",
  "encolhido": "O pulso do homúnculo encolheu você!",
  "fim": "Fim do protótipo do Laboratório.",
  "dica.mao": "Perto de alavanca, válvula ou porta, o mesmo botão usa a mão.",
  "garrafa.apanhada": "Garrafa na mão! O botão de ação a lança.",
  "veneno.apanhado": "Veneno como arma! Por um tempo, o botão de ação arremessa potes.",
  "garrafa.elixir": "Elixir na mão! O botão de ação o bebe.",
  "porta.aberta": "A porta se abre.",
  "porta.trancada": "Trancada. A chave deve estar por perto.",
  "porta.destrancada": "A chave gira na fechadura.",
  "item.chave": "Uma chave de ferro.",
  "alavanca.desliga": "As máquinas param por alguns instantes.",
  "alavanca.nada": "A alavanca range, mas nada para.",
  "maquina.fria": "A máquina está fria.",
  "homunculo.agarra": "O homúnculo agarrou a perna! Mexa-se e salte para soltá-lo.",
  "retorta.quebra": "A retorta quebra antes da hora: o homúnculo sai pequeno.",
  "retorta.grande": "Tarde demais: o homúnculo saiu crescido.",
  "golem.acorda": "O golem guarda a passagem. A palavra na testa o move.",
  "golem.apaga": "Sem a primeira letra, o golem adormece. Passe!",
  "golem.fim": "O barro não acorda mais.",
  "pelicano.aticado": "O fogo sobe, e o líquido leva a rolha.",
  "turbina.fechada": "O vapor se fecha: os pilões param por instantes.",
  "frio": "O sopro frio deixa você lento.",
};

export function juntarTextos(externos) {
  const r = { ...TEXTOS_PADRAO };
  if (externos && typeof externos === "object")
    for (const [k, v] of Object.entries(externos)) if (typeof v === "string" && v.trim()) r[k] = v.trim();
  return r;
}
