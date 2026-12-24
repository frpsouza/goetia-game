# Protótipo: o Laboratório

Fase do Laboratório jogável no navegador, em JavaScript puro, sem bibliotecas nem compilação. Pedido do autor: percurso das 30 telas, portas e máquina funcionando, garrafas, djinns e venenos simples, ataque e vida, chefes como alvos simples. **Não fixa o motor do jogo final** ([proposta de motor](../../docs/propostas/motor-e-resolucao.md)).

[Jogar](https://frpsouza.github.io/goetia-game/prototipos/laboratorio/) (para abrir numa tela: `?sala=G5`) · localmente: `python -m http.server` na raiz do repositório e abrir `http://127.0.0.1:8000/prototipos/laboratorio/`.

## Arquivos

| Arquivo | O que faz | Dono |
|---|---|---|
| `src/planta.js` | Lê `docs/levels/laboratorio-layout-v1.json`; geometria das telas, passagens e portas | Claude |
| `src/jogo.js` | Estado, herói, física, troca de tela, progresso, morte e retorno | Claude |
| `src/entidades.js` | Garrafas, diabos, djinns, tigela, homúnculo, venenos, itens, válvulas, jatos, chefes | Claude |
| `src/desenho.js` | Desenho com as artes existentes; retângulos onde falta arte | Claude |
| `src/principal.js` | Carrega tudo, teclado e toque, laço | Claude |
| `src/ajustes.js` | Valores e textos provisórios | Claude |
| `src/som.js`, `sons.html` | Sons sintetizados ([TAREFA-001](../../docs/mural/mural-claude.md#tarefa-001--sons-sintetizados)) | ver mural |
| `dados/textos.json` | Textos ([TAREFA-002](../../docs/mural/mural-claude.md#tarefa-002--textos-do-protótipo)) | ver mural |
| `dados/ajustes.json` | Vida, dano e tempos ([TAREFA-003](../../docs/mural/mural-claude.md#tarefa-003--tabela-de-ajustes-dos-inimigos)) | ver mural |
| `testes/testar.mjs`, `testes/robo.mjs` | Testes sem tela e robô da rota | Claude |
| `testes/vitrine.html` | Todos os efeitos numa tela, para conferir o desenho sem jogar (`?sala=` muda o fundo) | Claude |

Sem `som.js`, `textos.json` ou `ajustes.json`, o jogo roda mudo e com os valores de `src/ajustes.js`.

## Testes

```
node prototipos/laboratorio/testes/testar.mjs
node prototipos/laboratorio/testes/robo.mjs
```

Conferem: as 30 telas começam com o herói no chão; a porta D4→C4 só abre com a válvula e a matéria negra; a garrafa de demonstração de A5 cai e quebra; os três chefes morrem com selos (Bael com a válvula que o revela); a poça envenena; o poço de A4 leva a A5.

O **robô** percorre a rota inteira, de A3 à saída, só com teclas e pela física do jogo, invulnerável e com os chefes vencidos à força: confere que cada passagem é alcançável com o salto e a corrida atuais. Calcula o alcance de cada salto pela mesma gravidade do herói. Foi ele que achou os dois trechos impossíveis (D4 → C4 e B4 → B3), resolvidos com as plataformas de vapor do albedo (`VAPOR` em `src/planta.js`). Mudou o salto, a corrida ou a planta? Rode o robô.

## Regras que o protótipo supõe (propostas, não decisões)

- Tela de 640 × 360, herói de 64 px, salto de 148 px, corrida de 170 px/s.
- Vida em seis corações; o veneno tira aos poucos, mas não mata.
- Ataque único de Abramelin: um selo lançado na horizontal.
- Plataformas de vapor: a planta diz que a máquina liga plataformas de vapor em D4 e um elevador de vapor em B4, mas não dá a posição. O protótipo põe uma plataforma em cada, só depois do albedo, onde o salto alcança.
- Arenas: ao entrar na primeira tela da arena, a grade de trás fecha até o chefe cair. O chefe fica na segunda tela.
- Sapo: língua no piso e vapores; garrafa que cai sobre ele o atordoa (golpes valem o triplo). Bael: veneno em arco, onda e invisibilidade, bote; invisível, só a válvula o revela. Astarot: hálito que cobre o piso (o ponto alto fica livre; anel, Essência lunar e válvulas protegem); com metade da vida desce do dragão.
- Ao morrer, volta ao último ponto de retorno com a vida cheia; itens e inimigos vencidos continuam resolvidos.
