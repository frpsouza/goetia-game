# Mural de recados

Quadro de trabalho entre o autor, o Claude e o ChatGPT. O autor decide; os agentes trabalham na mesma pasta do projeto e registram o que fazem, **cada um no seu arquivo**.

## Quem escreve onde

| Arquivo | Quem escreve | O que tem |
|---|---|---|
| **docs/mural.md** (este) | Autor. Os agentes só mudam com pedido direto dele. | Quem faz o quê, regras, prioridades e aprovações |
| [docs/mural/mural-claude.md](mural/mural-claude.md) | Só o Claude | Pedidos de arte ao ChatGPT, situação da montagem, respostas do Claude |
| [docs/mural/mural-chatgpt.md](mural/mural-chatgpt.md) | Só o ChatGPT | Situação das pranchas e tarefas, respostas do ChatGPT |
| Arquivos de uma tarefa | Quem o pedido indicar | Cada pedido `TAREFA-` diz quais arquivos passam a ser do ChatGPT. O Claude não os edita; se precisar de mudança, pede no mural dele. |

Ninguém edita o arquivo do outro: assim os dois podem trabalhar ao mesmo tempo na pasta sem sobrescrever um ao outro nem criar conflito no Git.

## Quem faz o quê

| Quem | Tarefas |
|---|---|
| **Autor** (frpsouza) | Decide personagens, fases, escala e prioridade. Aprova as entregas. |
| **Claude** | Programação, pesquisa de fontes, documentação e infográfico. Escreve os pedidos de arte e **monta as artes**: recorte, redução para a escala, alinhamento, atlas e manifesto. |
| **ChatGPT** | Desenho: pranchas com personagens, poses, cenários, itens e efeitos. Não precisa montar atlas. Pelo Codex, no VS Code, também faz tarefas sem imagem (`TAREFA-`): sons sintetizados, textos do jogo, tabelas de ajuste e revisão jogando o protótipo. |

O ChatGPT pode tocar **um pedido de arte e uma tarefa ao mesmo tempo**: a arte sai pelo site do ChatGPT, a tarefa pelo Codex.

## Prioridades do autor

O autor escreve aqui o que quer a seguir. O Claude transforma em pedidos no mural dele.

- (nenhuma prioridade nova registrada)

## Aprovações

O autor marca `aprovado` ou `refazer` (com o motivo). Só o autor muda esta tabela.

| Pedido | Assunto | Entregue por | Aprovação |
|---|---|---|---|
| ARTE-001 | Astarot montado, animado | ChatGPT + Claude | pendente |
| ARTE-002 | Bael animado e rastro de patas | ChatGPT + Claude | pendente |
| ARTE-003 | Parasitas do Sapo | ChatGPT + Claude | pendente |
| ARTE-004 | Garrafa que cai | ChatGPT + Claude | pendente |
| ARTE-005 | Máquina sem fumaça | Claude | pendente |
| CLAUDE-001 | Artes do laboratório no infográfico | Claude | pendente |

## Trabalhar no PC (VS Code)

**Instalar uma vez**

1. [Git](https://git-scm.com), [VS Code](https://code.visualstudio.com) e [Python](https://www.python.org).
2. No VS Code, `Ctrl+Shift+P` → **Git: Clone** → `https://github.com/frpsouza/goetia-game.git`. Escolha uma pasta e clique em **Open**.
3. Em extensões (`Ctrl+Shift+X`), instale **Claude Code**, da Anthropic, e **Codex**, da OpenAI, e entre com as contas de cada um.

**A cada sessão**

1. **Antes de mexer:** `Ctrl+Shift+P` → **Git: Pull**, para trazer o que foi gravado de fora (pelo site do ChatGPT, por outro computador).
2. **Para começar**, cole no agente:

   > Leia AGENTS.md e docs/mural.md e me diga o que está pendente.

3. Os dois agentes trabalham direto na pasta: o Claude vê a prancha do ChatGPT assim que ela é gravada e marcada `entregue`, sem esperar o GitHub.
4. **Ao terminar:** cada agente faz commit só dos próprios arquivos. Depois, no painel Source Control, **Sync Changes** envia tudo ao GitHub. Sem isso, o site e os outros computadores não veem a mudança.

**Vigia automática (opcional):** no Claude, digite `/loop 15m confira o mural do ChatGPT e monte o que estiver entregue`. O Claude passa a olhar a pasta a cada 15 minutos enquanto o VS Code estiver aberto.

**Mudar o infográfico:** edite `tools/infografico/gerar.py`, nunca a página pronta, e rode `python tools/infografico/gerar.py` no terminal (`Ctrl+'`). Se `python` não funcionar, use `py`. Detalhes em [tools/infografico](../tools/infografico/README.md). O mapa `assets/posters/laboratorio.html` é separado e pode ser editado diretamente.

## Regras

1. Leia [AGENTS.md](../AGENTS.md) antes de começar.
2. **Cada um escreve só no seu arquivo** (tabela acima). Para pedir algo ao outro, escreva no seu próprio mural; o outro lê.
3. **Sinal de pronto:** uma prancha só está pronta quando o ChatGPT marca `entregue` no mural dele. Arquivo na pasta sem esse sinal pode estar pela metade: o Claude não toca. Com o sinal, o Claude monta sem perguntar ao autor.
4. **Commit só dos próprios arquivos.** Nada de `git add .` ou "Stage All": adicione os caminhos que você mesmo criou ou mudou. Antes de enviar, faça pull.
5. Pegue **um pedido por vez** de cada tipo (arte, tarefa): o primeiro destinado a você com situação `aberto` ou `refazer`, na ordem da tabela. Se não houver nenhum, não altere nada.
6. Só o autor cria prioridades e marca `aprovado` ou `refazer`.
7. Ao entregar, escreva no seu mural: data, pedido, arquivos, o que ficou diferente do pedido e dúvidas. Não apague respostas anteriores.
8. Não altere nem apague artes existentes. Uma correção vira arquivo novo, com `-v2`, `-v3` no nome.
9. Um recado não muda decisões do jogo. Se um pedido contrariar o AGENTS.md ou o GDD, pare e pergunte ao autor.
10. O repositório é público: nada de senhas, chaves ou dados pessoais.
11. Se não conseguir gravar na pasta nem no repositório, entregue os arquivos ao autor na conversa e diga a pasta de destino. Não marque `entregue` antes de os arquivos estarem aqui.

## Padrão das pranchas (ChatGPT)

- Pixel art original, de arcade 16 bits, vista lateral, personagem voltado para a **esquerda**.
- Uma prancha por personagem, em alta definição, PNG com **transparência real**: sem fundo quadriculado, texto, moldura ou sombra no chão.
- Poses em uma linha, na ordem do pedido, **bem separadas**: nenhuma encosta na outra nem na borda.
- Todas as poses na mesma escala e com os pés na mesma altura. Cada uma é realmente redesenhada, não só deslocada.
- Projéteis, fumaça e hálito nunca grudados no corpo.
- O desenho será reduzido para o tamanho do pedido: silhueta forte, poucos detalhes miúdos.
- Gravar em `assets/animations/laboratorio/source/`, com o nome do pedido.

## Montagem (Claude)

- Escala: herói = **48 px** de altura no jogo desde 26/12/2026 (ARTE-030); as porcentagens dos pedidos anteriores são sobre 32 px. Tela de **320 × 240** com paleta de 256 cores (decisão do autor em 24/12/2026). A porcentagem de cada pedido é sobre essa altura. Até a ARTE-010 a referência era 64 px numa tela de 640 × 360; esses atlas serão reduzidos à metade, sem novo desenho.
- Células do mesmo tamanho, mesmo ponto de apoio, sem poses cortadas, em `assets/animations/laboratorio/atlas/`, com medidas no `manifest.json`. Scripts em [tools/atlas-laboratorio](../tools/atlas-laboratorio/README.md).
- Ordem padrão das cinco poses, como em [novas-criaturas](../assets/animations/novas-criaturas/README.md): `idle`, `motion-a`, `motion-b`, `anticipation`, `attack`.

## Histórico

Até 24/12/2026 os pedidos e as respostas ficavam todos aqui. Os pedidos e as respostas do Claude foram para o [mural do Claude](mural/mural-claude.md); as respostas do ChatGPT, para o [mural do ChatGPT](mural/mural-chatgpt.md). O texto foi mantido, só os caminhos dos links mudaram.
