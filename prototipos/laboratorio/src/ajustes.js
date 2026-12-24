// Valores provisórios do Claude. O ChatGPT propõe os seus em dados/ajustes.json (TAREFA-003);
// o que vier de lá substitui estes, chave por chave. Medidas em pixels de uma tela de 640 × 360; tempos em segundos.

export const AJUSTES_PADRAO = {
  heroi:             { vida: 6, dano_ataque: 1, recarga_ataque_s: 0.35, velocidade_selo: 360, alcance_selo: 260, invencivel_s: 1.0,
                       salto: 148, corrida: 170 },
  garrafa:           { raio_gatilho: 90, aviso_s: 0.8, dano_contato: 1, pausa_ruptura_s: 0.3 },
  diabo:             { vida: 2, dano: 1, velocidade: 70, aviso_s: 0.5, recarga_s: 1.5 },
  "djinn-fogo":      { vida: 3, dano: 1, aviso_s: 0.7, recarga_s: 2.0, velocidade_brasa: 200 },
  "djinn-vento":     { vida: 3, empurrao: 260, aviso_s: 0.7, recarga_s: 2.5, duracao_s: 1.0 },
  "djinn-fumaca":    { vida: 3, dano: 1, aviso_s: 0.6, invisivel_s: 1.2 },
  "espirito-tigela": { vida: 2, dano: 1, intervalo_ondas_s: 1.6 },
  homunculo:         { vida: 2, dano: 1, aviso_s: 0.7, recarga_s: 2.5, encolhido_s: 3 },
  veneno:            { dano_por_s: 0.5, envenenado_s: 4, poca_s: 3, nuvem_s: 4 },
  sapo:              { vida: 12, dano: 1 },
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
  "dica.mover": "Setas ou A e D para andar.",
  "dica.saltar": "Espaço ou Z para saltar; segure para ir mais alto.",
  "dica.atacar": "X ou J lança um selo.",
  "dica.subir": "Seta para cima ou para baixo na passagem troca de andar.",
  "porta.D4-C4": "A máquina está fria. Falta a matéria negra.",
  "porta.G5-G4": "A escada só se solta com o Sapo vencido.",
  "porta.G3-G2": "A escada só se solta com Bael vencido.",
  "porta.D2-D1": "O elevador pede o anel de prata.",
  "porta.arena": "A grade desceu atrás de você.",
  "porta.saida": "A saída está selada enquanto Astarot reinar.",
  "item.elixir-solar": "Elixir solar: vida recuperada.",
  "item.mercurio": "Mercúrio: mais velocidade por um tempo.",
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
  "morte": "Abramelin caiu. De volta ao último retorno.",
  "envenenado": "Envenenado.",
  "curado": "O veneno passou.",
  "encolhido": "O pulso do homúnculo encolheu você!",
  "fim": "Fim do protótipo do Laboratório.",
};

export function juntarTextos(externos) {
  const r = { ...TEXTOS_PADRAO };
  if (externos && typeof externos === "object")
    for (const [k, v] of Object.entries(externos)) if (typeof v === "string" && v.trim()) r[k] = v.trim();
  return r;
}
