# Paleta do Laboratório

Na raiz, com Python 3.9+ e Pillow 9.1+, execute
`python tools/paleta/gerar_paleta.py`. O script atualiza
`prototipos/laboratorio/dados/paleta.json` e a amostra `paleta.png`.
Leia os 16 × 16 quadrados da esquerda para a direita, de cima para baixo.

| Índice | Uso | Origem |
|---|---|---|
| 0 | Transparente | RGB preto, alfa zero |
| 1 e 2 | Texto branco e preto | Alfa opaco |
| 3 | Selo vermelho | Tom vivo amostrado em garrafa.png |
| 4 e 5 | Aviso âmbar e veneno verde | desenho.js, aviso de fogo e herói envenenado |
| 6 a 8 | Nigredo, Albedo e Rubedo | Proposta de negro violáceo, branco frio e rubro |
| 9 a 16 | Cores do código | Ácido, vapor, chave e fechadura |
| 17 a 24 | Verdes | Ácido |
| 25 a 29 | Roxos | Atlas com pigmentos violetas |
| 30 a 36 | Reflexos | Espuma e vidro violeta |
| 37 a 39 | Azuis | Bola de energia |
| 40 a 255 | Cores comuns | Corte pela mediana sobre os atlas |

Cada pixel com alfa maior que zero conta uma vez. Os índices 0 e 2
compartilham o RGB #000000. A transparência depende do índice.
Regere após mudanças nos atlas e use a mesma tabela para todas as cópias.

Para testar, acrescente `--aplicar pasta-de-teste` ao comando. Escolha uma
pasta separada. A cada execução, as cópias `*-p256.png` são atualizadas.
A conversão usa o vizinho de cor escolhido pelo Pillow, sem pontilhado.
Alfa abaixo de 128 vira transparente e o restante fica opaco. Confira
especialmente fumaça, brilhos e contornos antes de adotar as cópias no jogo.

Execute `python -B tools/paleta/conferir.py pasta-de-teste` depois de gerar
as cópias. O teste verifica dimensões, índices fixos, transparência e tabela.
Também procura desvios quentes no ácido com o Pillow e com a aproximação
RGB de 15 bits do jogo. Analisa os pixels do atlas com alfa de pelo menos
128, antes da mistura com o fundo da sala.
