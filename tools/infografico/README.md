# Gerador do infográfico

`assets/posters/index.html` é **gerado** por `gerar.py`. Não edite a página à mão: a próxima geração apagaria a mudança. Por isso o gerador para e avisa quando percebe uma edição manual.

## Uso

Na pasta do repositório:

```
python tools/infografico/gerar.py
python tools/infografico/conferir.py
```

- `gerar.py` só precisa do Python 3.8 ou mais novo. `--checar` diz se a página está em dia, sem gravar nada.
- `conferir.py` é opcional: abre a página em cinco larguras, procura imagens quebradas e toca em todas as figuras. Instale antes com `pip install playwright` e `python -m playwright install chromium`.
- No Windows, se `python` não funcionar, use `py`.
- Depois, faça commit de `gerar.py`, `ultima-versao.sha256` e `assets/posters/`. O GitHub Pages publica o que entra no `main`.

## Onde mexer em `gerar.py`

| O que mudar | Onde |
|---|---|
| Texto, altura ou papel de um personagem | a chamada dele: `c('imagem','Nome',altura,'papel','texto')`; altura `1` = 100% do herói |
| Criatura animada | `ca('id','imagem',...)`; o `id` é o do `manifest.json` de `novas-criaturas` |
| Frascos e itens da fase | listas usadas por `fr(...)` |
| Receptáculos e djinns | lista usada por `rec(...)` |
| Cores, fontes e medidas | `CSS`, no começo, e os blocos `<style>` de cada seção |
| Miniatura do mapa do laboratório | bloco `lab-mapa` |

## Imagem nova

1. Recorte da prancha original, com fundo transparente e **sem margem vazia**: a altura da imagem é a altura do personagem na escala.
2. Salve em `assets/posters/img/nome.webp`. Não altere a prancha original.
3. Use `nome` na chamada do personagem e gere de novo.

A página `assets/posters/laboratorio.html` é separada, feita à mão, e pode ser editada diretamente.
