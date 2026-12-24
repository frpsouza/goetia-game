# Sala de teste (descartável)

[Abrir no navegador](https://frpsouza.github.io/goetia-game/prototipos/sala-de-teste/)

Página única em JavaScript puro para sentir a escala e os saltos da [planta do Laboratório](../../docs/levels/laboratorio-layout.md). Caixas no lugar da arte. **Não é o protótipo do jogo** e não decide motor, resolução nem controles; ver [motor e resolução](../../docs/propostas/motor-e-resolucao.md).

- Lê `docs/levels/laboratorio-layout-v1.json`: mudou a planta, a sala muda junto.
- Permite trocar a resolução interna (384 × 216, 480 × 270, 640 × 360), a altura do salto e a velocidade. O herói tem sempre 64 px.
- Anda por todas as telas: passagens laterais onde a rota liga as telas, escadas e elevadores com ↑ e ↓ perto da marca azul, vãos no piso levam ao andar de baixo.
- Mostra a altura do último salto e do pouso.

Limitações: portões, inimigos, itens e máquinas não funcionam; todas as passagens estão abertas, menos a entrada externa de A3. Plataformas finas são atravessáveis por baixo (dá para desligar). A altura das passagens é a mesma suposição do [esboço das telas](../../tools/telas-laboratorio/README.md). Aberta como arquivo local, o navegador bloqueia a leitura do JSON: use o link acima ou um servidor local (`python -m http.server`, na pasta do repositório).

Testada por simulação sem tela (física do salto, paredes, passagens e as 30 telas); não foi jogada num navegador antes da publicação.
