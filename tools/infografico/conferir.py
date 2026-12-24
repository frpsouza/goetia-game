"""Abre o infográfico em cinco larguras e confere se nada quebrou.

    pip install playwright && python -m playwright install chromium
    python tools/infografico/conferir.py [pasta]     com uma pasta, salva também as capturas de tela
"""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
PAGINA=(Path(__file__).resolve().parents[2]/'assets/posters/index.html').as_uri()
PASTA=Path(sys.argv[1]) if len(sys.argv)>1 else None
falhas=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    for larg,alt in [(1440,900),(1000,800),(600,900),(390,844),(360,740)]:
        g=b.new_page(viewport={'width':larg,'height':alt})
        g.on('pageerror',lambda e:falhas.append(f'{larg}px erro: {e}'))
        g.on('requestfailed',lambda r:falhas.append(f'{larg}px não carregou: {r.url}'))
        g.goto(PAGINA)
        g.evaluate("document.querySelectorAll('img[loading=lazy]').forEach(i=>i.loading='eager')")
        g.wait_for_timeout(900)
        if g.evaluate('document.documentElement.scrollWidth')>larg: falhas.append(f'{larg}px: a página passa da largura da tela')
        for i in g.evaluate("[...document.images].filter(i=>i.id!='pimg'&&!i.naturalWidth).map(i=>i.src)"): falhas.append(f'{larg}px imagem quebrada: {i}')
        if PASTA: PASTA.mkdir(parents=True,exist_ok=True); g.screenshot(path=str(PASTA/f'{larg}.png'),full_page=True)
        n=0
        if larg in (1440,390):
            for q in g.locator('.ver:visible').all():
                q.scroll_into_view_if_needed(); q.click()
                if not g.evaluate("document.getElementById('popup').open&&!!document.getElementById('pnome').textContent"): falhas.append(f'{larg}px: a figura {n+1} não abriu')
                g.keyboard.press('Escape'); n+=1
        print(f'{larg}px conferido'+(f', {n} figuras abertas' if n else ''))
        g.close()
    b.close()
print('\n'.join(falhas) or 'Tudo certo.')
sys.exit(bool(falhas))
