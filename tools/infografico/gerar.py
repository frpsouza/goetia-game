"""Gera assets/posters/index.html, o infográfico dos personagens.

    python tools/infografico/gerar.py            gera a página
    python tools/infografico/gerar.py --checar   só diz se a página está em dia
    python tools/infografico/gerar.py --forcar   gera mesmo que a página tenha sido editada à mão

Só usa a biblioteca padrão do Python 3.8 ou mais novo. Ver README.md nesta pasta.
"""
import hashlib, json, sys
from pathlib import Path
AQUI=Path(__file__).resolve().parent
RAIZ=AQUI.parents[1]
SAIDA=RAIZ/'assets/posters/index.html'
SELO=AQUI/'ultima-versao.sha256'
M={x['id']:x for x in json.loads((RAIZ/'assets/animations/novas-criaturas/manifest.json').read_text(encoding='utf-8'))['creatures']}
AT='../animations/novas-criaturas/atlas/'
ROT={'homunculo':{'ambient':'No frasco'},'diabo-na-garrafa':{'movement':'Agitação','release':'Libertação'},'sapo-do-nigredo':{'ambient':'Respiração'},'nasnas':{'movement':'Salto'},'zawbaa':{'movement':'Giro'}}
def sp(i,nome=''):
    m=M[i];a=f'role="img" aria-label="{nome}, animação"' if nome else 'aria-hidden="true"'
    return f'<span class="sp" data-a="{i}" {a} style="--fw:{m["frameWidth"]};--fh:{m["frameHeight"]};--oy:{m["origin"]["y"]};background-image:url({AT}{i}.png)"></span>'
def ca(i,img,nome,p,papel,txt,cls='',lens=False):
    z=f'<button class="z ver" type="button" tabindex="-1" aria-hidden="true">{sp(i)}</button>' if lens else ''
    return f'<article class="c {cls}" style="--p:{p}"><div class="f"><button class="ver" type="button" data-anima="{i}" data-arte="{img}" aria-label="Ver animação de {nome}">{sp(i,nome)}</button></div>{z.replace("tabindex",f"data-anima={chr(34)}{i}{chr(34)} data-arte={chr(34)}{img}{chr(34)} tabindex") }<div class="k"><h3>{nome}</h3><p class="papel">{papel}</p><p>{txt}</p></div></article>\n'
def c(img,nome,p,papel,txt,cls='',alt='',lens=False,tag='h3'):
    z=f'<button class="z ver" type="button" tabindex="-1" aria-hidden="true"><img src="img/{img}.webp" alt=""></button>' if lens else ''
    return f'<article class="c {cls}" style="--p:{p}"><div class="f"><button class="ver" type="button" aria-label="Ver {nome} em tamanho real"><img src="img/{img}.webp" alt="{alt or nome}"></button></div>{z}<div class="k"><{tag}>{nome}</{tag}><p class="papel">{papel}</p>{txt if txt.startswith("<p") else "<p>"+txt+"</p>"}</div></article>\n'
CSS='''@font-face{font-family:Alegreya;font-weight:400;src:url(fonts/alegreya-latin-400-normal.woff2)}
@font-face{font-family:Alegreya;font-weight:700;src:url(fonts/alegreya-latin-700-normal.woff2)}
@font-face{font-family:Alegreya;font-weight:500;font-style:italic;src:url(fonts/alegreya-latin-500-italic.woff2)}
@font-face{font-family:"Alegreya SC";font-weight:800;src:url(fonts/alegreya-sc-latin-800-normal.woff2)}
@font-face{font-family:"Jacquard 24";src:url(fonts/jacquard-24-latin-400-normal.woff2)}
/* --h: altura de um herói (100%). Toda figura mede --h x --p, na página inteira.
   --w: largura da coluna das figuras em cada seção, em alturas de herói. */
:root{color-scheme:dark;--h:clamp(76px,7.6vw,112px);--gap:34px;--creme:#f3dfb3;--ouro:#e9b75c;--noite:#281f1e;--ocre:#d8a24a;--fio:#b98a5a}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--noite);color:#ead6b0;font:18px/1.36 Alegreya,Georgia,serif;overflow-x:clip}
h1,h2,h3,p,ol{margin:0;padding:0;text-wrap:pretty}
h2,h3{font-family:"Alegreya SC",Georgia,serif;font-weight:800;line-height:1;color:var(--creme)}
h2{font-size:clamp(34px,4vw,50px);color:var(--ouro)}h3{font-size:29px}
img{display:block;flex:none;width:auto}
.papel{font-style:italic;font-weight:500;color:var(--ouro)}
.w{max-width:1440px;margin:auto;padding-inline:clamp(16px,3.2vw,48px)}
.faixa{padding-block:46px}
.tit{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 22px;margin-bottom:28px}
.g{display:grid;grid-template-columns:repeat(var(--n,2),minmax(0,1fr));gap:40px 36px;align-items:end}
/* figura à esquerda, legenda à direita, ligadas por um fio */
.c{display:grid;grid-template-columns:calc(var(--h)*var(--w)) minmax(0,1fr);column-gap:var(--gap);align-items:end}
.f{position:relative;min-height:calc(var(--h) + 2px);display:flex;align-items:flex-end;justify-content:center;border-bottom:2px solid var(--fio)}
.f::before{content:"";position:absolute;left:0;right:0;bottom:var(--h);border-top:1px dashed var(--fio)}
.f img{position:relative;height:calc(var(--h)*var(--p))}
.k{position:relative;border-left:1px solid var(--fio);padding:2px 0 2px 14px;display:flex;flex-direction:column;gap:4px}
.k::before,.k::after{content:"";position:absolute;bottom:min(calc(var(--h)*var(--p)*.45),62%)}
.k::before{right:100%;width:var(--gap);border-top:1px solid var(--fio)}
.k::after{right:calc(100% + var(--gap) - 4px);width:7px;height:7px;margin-bottom:-3px;border-radius:50%;background:var(--ouro)}
/* botões das figuras: abrem a imagem em tamanho real */
.ver{all:unset;display:block;position:relative;cursor:zoom-in;-webkit-tap-highlight-color:transparent}
.f .ver::after{content:"";position:absolute;inset:-10px -8px 0}
.ver:hover img{filter:brightness(1.15)}.ver:focus-visible{outline:3px solid var(--creme);outline-offset:4px;border-radius:4px}
dialog{box-sizing:border-box;max-width:min(96vw,1100px);max-height:94vh;max-height:94dvh;padding:18px 22px 22px;border:2px solid #e9b75c;border-radius:6px;background:#3a1d3b;color:#ead6b0;overflow:auto;text-align:center}
dialog::backdrop{background:rgb(16 8 14/.82)}
dialog img{margin:14px auto;max-width:100%;max-height:calc(94vh - 170px);max-height:calc(94dvh - 170px);object-fit:contain}
dialog h2{color:#f3dfb3;font-size:34px;padding-inline:52px}dialog p{color:#e9b75c;font-style:italic;font-weight:500}
#fechar{z-index:1;position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;border-radius:50%;background:#f3dfb3;color:#3a1d3b;font:700 28px/1 Alegreya,serif;cursor:pointer}
dialog button:focus-visible{outline:3px solid #e9b75c;outline-offset:2px}
#rolo{overflow-x:auto}.larga #pimg{max-width:none;height:min(724px,calc(94dvh - 170px));max-height:none}#anim{display:none}.modo-anima #anim{display:block}.modo-anima #pimg{display:none}#parte{display:none;margin:0}.arte #parte{display:block;max-height:var(--ph)}.arte #psp{display:none}
#palco{display:grid;place-items:center;margin:12px auto;background:#281f1e;border-radius:4px;overflow:hidden}
#palco .sp{--u:var(--zoom);margin:0}
.abas{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:6px}
.abas button{min-height:44px;padding:8px 14px;border:1px solid #e9b75c;border-radius:22px;background:none;color:#f3dfb3;font:700 17px/1.1 Alegreya,serif;cursor:pointer}
.abas button[aria-pressed=true]{background:#f3dfb3;color:#3a1d3b}
#poses{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:14px}
#poses button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;padding:6px 2px;border:2px solid transparent;border-radius:4px;background:#281f1e;color:#ead6b0;font:15px/1.15 Alegreya,serif;cursor:pointer;overflow:hidden}
#poses button.on{border-color:#e9b75c}#poses .sp{--u:var(--mini);margin:0}
@media(max-width:720px){dialog{padding-inline:12px}dialog h2{font-size:27px;padding-inline:46px}.abas{gap:6px}.abas button{padding:8px 11px;font-size:16px}#poses{gap:4px}#poses button{font-size:14px}}
html:has(dialog[open]){overflow:hidden}
/* lupa para as figuras pequenas */
.z{display:none;width:78px;height:78px;border-radius:50%;border:1px solid var(--fio);background:#3a2d2a;overflow:hidden;align-items:center;justify-content:center}
.z img{height:62px;max-width:72px;object-fit:contain}
@media(max-width:1100px){.g{--n:2!important}}
@media(max-width:720px){:root{--h:60px;--gap:20px}body{font-size:17px}h3{font-size:25px}.g{--n:1!important;gap:30px}.faixa{padding-block:36px}
.comz{grid-template-columns:calc(var(--h)*var(--w)) 78px minmax(0,1fr);column-gap:12px}.comz .z{display:flex}.comz .k{align-self:center;border:0;padding:0}.comz .k::before,.comz .k::after{display:none}}'''
body='''
<style>
.palco{background:#3a1d3b;border-bottom:5px solid #c9612b}
header{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:20px 50px;align-items:end;padding-top:34px}
h1{font:400 clamp(100px,15vw,200px)/.8 "Jacquard 24",serif;color:var(--creme)}
header p{max-width:32em;margin-top:22px;font-size:19px}
.regua{--h:clamp(34px,3.6vw,50px);display:flex;align-items:flex-end;gap:14px;position:relative;margin:0}
.regua::before{content:"";position:absolute;left:0;right:0;bottom:calc(var(--h) + 44px);border-top:1px dashed var(--fio)}
.regua div{position:relative;display:flex;flex-direction:column;align-items:center;font-size:15px;line-height:22px;text-align:center}
.regua img{height:calc(var(--h)*var(--p));filter:brightness(0) invert(.82) sepia(.35)}
.regua .eu img{filter:none}.regua .eu{color:var(--ouro);font-weight:700}
@media(max-width:1000px){header{grid-template-columns:minmax(0,1fr)}.regua{justify-content:space-between}}
@media(max-width:720px){.regua{--h:25px;gap:4px;font-size:14px}.regua .so{display:none}.regua div{font-size:14px}}
</style>
<section class="palco">
<div class="w">
<header>
<div><h1>Goétia</h1>
<p>Demônios em cima, heróis embaixo, todos na mesma escala. A linha tracejada marca a altura de um herói, que vale 100%. Toque em um personagem para ver a imagem em tamanho real.</p></div>
<div class="regua" role="img" aria-label="Comparação de alturas: Homúnculo 30%, Kabersa 65%, herói 100%, Bebal 165%, Sapo do nigredo 250%, Paimon 285%">
<div class="so"><img style="--p:.3" src="img/homunculo.webp" alt="">Homúnculo<br>30%</div>
<div><img style="--p:.65" src="img/kabersa.webp" alt="">Kabersa<br>65%</div>
<div class="eu"><img style="--p:1" src="img/maria.webp" alt="">Herói<br>100%</div>
<div><img style="--p:1.65" src="img/bebal.webp" alt="">Bebal<br>165%</div>
<div><img style="--p:2.5" src="img/sapo.webp" alt="">Sapo<br>250%</div>
<div><img style="--p:3.26" src="img/paimon.webp" alt="">Paimon<br>285%</div>
</div>
</header>

<style>
.rainha{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1.15fr);grid-template-areas:"nome fig lista" "desc fig lista";grid-template-rows:1fr auto;column-gap:50px;padding-top:40px;border-bottom:2px solid var(--fio)}
.nome{grid-area:nome;align-self:end}.nome h2{font-size:clamp(38px,7.4vw,106px);line-height:.85;color:var(--creme)}.nome .papel{font-size:22px;margin-top:10px}
.desc{grid-area:desc;padding:10px 0 30px}
.fig{grid-area:fig;position:relative;align-self:end;display:flex;align-items:flex-end;padding-right:calc(var(--h)*.75)}
.fig .p{position:relative}.fig .p img{height:calc(var(--h)*3.26);position:relative}
.fig .p::before{content:"";position:absolute;left:50%;bottom:0;width:calc(var(--h)*3.5);height:calc(var(--h)*3.5);transform:translateX(-50%);background:#d9762f;border-radius:50%;clip-path:inset(0)}
.fig .s{position:absolute;right:0;bottom:0;height:var(--h);filter:brightness(0)}
.fig::before{content:"";position:absolute;left:-26px;right:-6px;bottom:var(--h);border-top:1px dashed var(--fio)}
.n{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--creme);color:#3a1d3b;font:700 17px/1 Alegreya,serif;flex:none}
.p .n{pointer-events:none;position:absolute;transform:translate(-50%,-50%);border:2px solid #3a1d3b;width:30px;height:30px}
.lista{grid-area:lista;list-style:none;display:flex;flex-direction:column;gap:11px;padding-bottom:30px;align-self:end}
.lista li{display:flex;gap:12px}
@media(max-width:1100px){.rainha{grid-template-columns:auto minmax(0,1fr);grid-template-areas:"fig nome" "desc desc" "lista lista";column-gap:28px;border:0}.nome{padding-bottom:20px}.fig{border-bottom:2px solid var(--fio)}.desc{padding:20px 0 16px}}
@media(max-width:720px){.rainha{column-gap:12px;padding-top:30px}.nome .papel{font-size:17px;margin-top:6px}.fig{padding-right:0}.fig .s{display:none}.p .n{width:23px;height:23px;font-size:14px;border-width:1px}.fig::before{left:0;right:0}}
</style>
<div class="rainha">
<div class="nome"><h2>Paimon</h2><p class="papel">Rainha e chefe final. 285%</p></div>
<p class="desc">Coroa dourada, cabelos escuros, vestes púrpuras e vermelhas. Luta montada em um dromedário e é a maior figura do combate. Comanda os espíritos menores e espera os heróis no santuário real, ao ocaso.</p>
<div class="fig"><div class="p"><button class="ver" type="button" aria-label="Ver Paimon em tamanho real"><img src="img/paimon.webp" alt="Paimon, rainha coroada com cetro astral, montada em um dromedário"></button>
<span class="n" style="left:19%;top:8%">1</span><span class="n" style="left:92%;top:95%">2</span><span class="n" style="left:41%;top:27%">3</span><span class="n" style="left:84%;top:35%">4</span><span class="n" style="left:62%;top:12%">5</span></div>
<img class="s" src="img/abramelin.webp" alt="Silhueta de um herói, para comparar a altura"></div>
<ol class="lista">
<li><span class="n">1</span><p><b>Discos astrais:</b> projéteis dourados em leque, disparados do cetro, com trajetória legível.</p></li>
<li><span class="n">2</span><p><b>Selo de invocação:</b> círculos no chão libertam espíritos menores, em número limitado.</p></li>
<li><span class="n">3</span><p><b>Voz imperiosa:</b> onda sonora que exige recuo ou salto.</p></li>
<li><span class="n">4</span><p><b>Conjunção planetária:</b> esferas em órbita protegem a rainha por algum tempo.</p></li>
<li><span class="n">5</span><p><b>Ira real:</b> com cerca de 25% de vida, combina magias e invocações.</p></li>
<li><p><b>Como vencer:</b> ataque nos intervalos de conjuração.</p></li>
</ol>
</div>
<div class="g" style="--w:1.6;padding-block:44px">
'''
body+=c('bebal','Bebal',1.65,'Rei bovino, primeiro miniboss. 165%','<p>Touro coroado de três olhos. Guarda sozinho o Salão das Trombetas.</p><p><b>Trombeta:</b> rajadas de ondas sonoras horizontais, anunciadas por gesto e som.</p><p><b>Como vencer:</b> salte ou desvie das ondas e ataque entre as rajadas.</p>','gr','Bebal, touro coroado de manto vermelho, soprando uma trombeta')
body+=c('abalam','Abalam',1.65,'Monarca serpentino, segundo miniboss. 165%','<p>Torso humano, cauda de serpente e asas douradas. Guarda sozinho a Câmara dos Címbalos.</p><p><b>Címbalos:</b> ondas circulares, voo e pousos de impacto, com preparação visível.</p><p><b>Como vencer:</b> espere o pouso. Ele fica vulnerável ao tocar o solo.</p>','gr','Abalam, monarca com cauda de serpente e asas, segurando címbalos')
body+='''</div>
</div>
</section>

<style>
.gr h3{font-size:clamp(34px,4vw,50px)}
@media(max-width:720px){.gr{align-items:center}.gr .k::before,.gr .k::after{bottom:50%}}
.rota{list-style:none;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));row-gap:26px}
.rota li{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:2px;line-height:1.2}
.rota li:not(:first-child)::before{content:"";position:absolute;top:44px;right:calc(50% + 46px);width:calc(100% - 92px);border-top:3px dotted var(--ouro)}
.rota .z{display:flex;width:90px;height:90px;margin-bottom:8px}.rota .z img{height:74px;max-width:80px}
.rota .q{background:#3a1d3b;border:3px solid var(--ouro)}
.rota b{font-size:19px;color:var(--creme)}
@media(max-width:720px){.rota{grid-template-columns:repeat(3,minmax(0,1fr))}.rota li:nth-child(4)::before{display:none}.rota li{font-size:15px}.rota b{font-size:17px}.rota li:not(:first-child)::before{width:calc(100% - 94px);right:calc(50% + 47px)}}
</style>
<section class="w faixa">
<div class="tit"><h2>O caminho até Paimon</h2><p>Seis zonas. Bebal e Abalam são enfrentados um de cada vez e não voltam na luta final.</p></div>
<ol class="rota">
'''
for i,(im,a,b,q) in enumerate([('zalanes','Espíritos','Necrópole',0),('bebal','Bebal','Salão das Trombetas',1),('ebaron','Espíritos','Galerias',0),('abalam','Abalam','Câmara dos Címbalos',1),('aglafos','Espíritos','Corredor dos Selos',0),('paimon','Paimon','Santuário real',1)]):
    body+=f'<li><button class="z ver{" q" if q else ""}" type="button" aria-label="Ver {im.capitalize()} em tamanho real" data-nome="{im.capitalize()}" data-papel="{b}"><img src="img/{im}.webp" alt=""></button><b>{a}</b><span>{b}</span></li>\n'
body+='''</ol>
</section>

<style>
.lords{--n:6;--w:1.72}.lords>.c{grid-column:span 2}.lords>.c:nth-child(-n+2){grid-column:span 3}
@media(max-width:1100px){.lords>.c,.lords>.c:nth-child(-n+2){grid-column:auto}}
</style>
<section class="w faixa">
<div class="tit"><h2>Senhores da Goécia</h2><p>Fora do domínio de Paimon. De cima para baixo, em ordem de título na <i>Ars Goetia</i></p></div>
<div class="g lords">
'''
for a in [('bael','Bael',1.75,'Rei. 175%','Cabeça coroada sobre patas de aranha. Na tradição, concede a invisibilidade.'),('vassago','Vassago',1.65,'Príncipe. 165%','Arauto cadavérico de cauda serpentina, com corvo. Revela passado, futuro e coisas perdidas.'),('agares','Agares',1.5,'Duque. 150%','Leão de chifres, asas e cauda de réptil. Ensina línguas e traz de volta os fugitivos.'),('valefor','Valefor',1.5,'Duque. 150%','Besta curvada de grandes presas. Tenta os homens ao roubo.'),('barbatos','Barbatos',1.5,'Duque. 150%','Fera alada com trombeta e estandarte. Entende a voz dos animais.'),('samigina','Samigina',1.45,'Marquês. 145%','Cavalo escamoso e figura de manto rubro. Dá notícia das almas dos mortos.'),('amon','Amon',1.45,'Marquês. 145%','Ancião enrolado em serpente. Conhece passado e futuro e reconcilia amigos.'),('marbas','Marbas',1.45,'Presidente. 145%','Leão de rosto humano. Revela segredos, causa e cura doenças.')]: body+=c(*a)
body+='''</div>
</section>

<style>
.menores{--n:4;--w:.72;--gap:22px}.menores .c{line-height:1.25}.menores h3{font-size:24px}
</style>
<section class="w faixa">
<div class="tit"><h2>Espíritos menores</h2><p>A corte de Paimon, de 45% a 65% da altura de um herói</p></div>
<div class="g menores">
'''
for im,n,p,t in [('zalanes','Zalanes',.5,'Bufão de emboscada: os guizos avisam antes da investida.'),('rukum','Rukum',.5,'Ave-réptil que mergulha do poleiro em rasante.'),('ugola','Ugola',.55,'Muitas bocas, que inflam antes do grito.'),('ebaron','Ebaron',.6,'Espectro que sai da parede. Só é ferido quando sólido.'),('aglafos','Aglafos',.6,'Anjo de capuz vazio, que mergulha do alto após um halo.'),('agafali','Agafali',.6,'Monge de quatro braços. Lança projéteis altos e baixos.'),('dison','Dison',.6,'Dois torsos em um corpo. Ataca para os dois lados.'),('achaniel','Achaniel',.6,'Asas cobertas de olhos, que disparam feixes diagonais.'),('sudoron','Sudoron',.55,'Bode viajante que lança gotas alquímicas da taça.'),('kabersa','Kabersa',.65,'Bruto da balança. Seu golpe faz o piso tremer.'),('came','Came',.55,'Penitente de chifres, que agarra pela borda das pontes.'),('roffles','Roffles',.45,'Leão de rosto aflito, que salta entre plataformas.'),('menolik','Menolik',.55,'Harpia que derrama partículas mágicas do alto.'),('tacaros','Tacaros',.5,'Santo com asas de mariposa, em voo de zigue-zague.'),('astolit','Astolit',.55,'Esqueleto de manto verde. Ataca com garras e recua.'),('sperion','Sperion',.65,'Corvo bispo. Papel em aberto.')]:
    body+=c(im,n,p,f'{round(p*100)}%',t,'comz',lens=True)
body+='''</div>
</section>

<style>
.sub{font-size:22px;margin:38px 0 22px}
.oriente{--w:1.85}.medieval{--w:2.2}
.alq{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:36px;align-items:end;--w:1}
.alq>.c{--w:2.92}.alq>div{display:grid;gap:30px}
.sp{--u:calc(var(--h)/64);display:block;flex:none;width:calc(var(--fw)*var(--u));height:calc(var(--fh)*var(--u));margin-bottom:calc((var(--oy) - var(--fh))*var(--u));background-size:500% 100%;background-repeat:no-repeat;image-rendering:pixelated}
.f .ver{flex:none}.ver:hover .sp{filter:brightness(1.15)}
.z .sp{--u:2.3px;margin:0}.z .sp[data-a^=diabo]{--u:1.8px}
.pausa{margin-left:auto;align-self:center;min-height:44px;padding:8px 18px;border:1px solid var(--ouro);border-radius:22px;background:none;color:var(--creme);font:700 17px/1.2 Alegreya,serif;cursor:pointer}
.pausa:hover{background:#3a2d2a}.pausa:focus-visible{outline:3px solid var(--creme);outline-offset:2px}
.sempre{grid-template-columns:calc(var(--h)*var(--w)) 78px minmax(0,1fr);column-gap:22px}.sempre .z{display:flex}.sempre .k{align-self:center;border:0;padding:0}.sempre .k::before,.sempre .k::after{display:none}
@media(max-width:900px){.alq{grid-template-columns:minmax(0,1fr)}}
@media(max-width:720px){.sempre{column-gap:12px}}
</style>
<section class="w faixa">
<div class="tit" style="margin:0"><h2>Novas criaturas</h2><p>Propostas para outras fases, fora da corte de Paimon. Toque em uma delas para ver cada movimento.</p><button class="pausa" type="button" id="pausa" aria-pressed="false">Pausar animações</button></div>
<p class="papel sub">Folclore do Oriente Médio</p>
<div class="g oriente">
'''
body+=ca('zawbaa','zawbaa','Zawba’a',1.8,'Chefe. 180%','Rei djinn dos redemoinhos. Cada uma das quatro cabeças acende antes do seu ataque.')
body+=ca('al-hilhal','hilhal','Al-Hilhal',1.5,'Miniboss. 150%','Cão djinn de pelo que goteja sangue. Investe e deixa poças que retardam o passo.')
body+=ca('ghul','ghul','Ghul',.9,'Inimigo comum. 90%','Devorador da necrópole. A terra treme antes de ele emergir.')
body+=ca('nasnas','nasnas','Nasnas',.6,'Inimigo comum. 60%','Meio homem de uma perna só, que ataca aos saltos.')
body+='</div>\n<p class="papel sub">Alquimia</p>\n<div class="alq">\n'
body+=ca('sapo-do-nigredo','sapo','Sapo do nigredo',2.5,'Chefe imóvel. 250%','A putrefação da matéria. Solta vapores e varre o piso com a língua. Suba no dorso e destrua os parasitas.')
body+='<div>\n'+ca('ouroboros','ouroboros','Ouroboros',.95,'Chefe. Anel de 95%, corpo de 300%','Dragão de oito segmentos quebráveis. Regenera um deles ao morder a cauda.')
body+=ca('diabo-na-garrafa','diabo','Diabo na garrafa',.45,'Armadilha e perseguidor. 45%','O frasco oscila e cai da prateleira. Ao quebrar, solta o diabo.','sempre',lens=True)+ca('homunculo','homunculo','Homúnculo',.3,'Especial. 30%','Um pulso do frasco encolhe o herói.','sempre',lens=True)
body+='</div>\n</div>\n<p class="papel sub">Bestiário medieval</p>\n<div class="g medieval">\n'
body+=ca('manticora','manticora','Mantícora',1.4,'Miniboss. 140%','Dá saltos longos e arma a cauda antes de lançar espinhos.')+ca('bonnacon','bonnacon','Bonnacon',1.3,'Perigo móvel. 130%','Foge do herói e deixa um rastro ardente no piso. Ataque pela frente, onde os chifres curvos não ferem.')
body+='''</div>
</section>

<style>
.lab{background:#22142e}
.cena{position:relative;overflow-x:auto;border-block:3px solid #c9612b;scrollbar-color:#e9b75c #22142e}
.cena>div{position:relative;width:100%;min-width:930px;max-width:1700px;margin:auto}
.cena img{width:100%;height:auto}
.cena .n{position:absolute;transform:translate(-50%,-50%);pointer-events:none;width:32px;height:32px;border:2px solid #22142e}
.arraste{display:none;font-size:16px;margin-top:10px}
.passos{list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px 32px;margin-top:30px}
.passos li{display:flex;gap:12px}
.lab .sub{margin-top:44px}
.frascos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:30px 36px}.frascos.quatro{grid-template-columns:repeat(4,minmax(0,1fr))}
.fr{grid-template-columns:78px minmax(0,1fr);--gap:20px;align-items:center;line-height:1.28}
.fr .f{min-height:0;border:0}.fr .f::before{display:none}.fr .f img{height:auto;width:auto;max-height:104px;max-width:84px}
.fr .k::before,.fr .k::after{bottom:50%}.fr h3{font-size:24px}
@media(max-width:1100px){.passos,.frascos,.frascos.quatro{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:930px){.arraste{display:block}}
@media(max-width:720px){.passos,.frascos,.frascos.quatro{grid-template-columns:minmax(0,1fr)}.frascos{gap:24px}.passos{gap:14px}}
</style>
<style>
/* Miniatura de navegação para a planta do laboratório */
.lab-mapa{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:clamp(15px,3vw,32px);align-items:center;margin:24px 0 30px;padding:15px;border:1px solid var(--fio);border-radius:5px;background:#2b2036;color:var(--creme);text-decoration:none}
.lab-mapa img{width:100%;height:auto;border:1px solid #8d755b;border-radius:3px}
.lab-mapa h3{color:var(--ouro);font-size:clamp(25px,3vw,38px);margin-bottom:6px}
.lab-mapa p{max-width:42ch;color:#ead6b0}.lab-mapa .lab-abre{display:inline-block;margin-top:12px;color:var(--ouro);font-weight:700;text-decoration:underline;text-underline-offset:4px}
.lab-mapa:hover{border-color:var(--ouro);background:#34243d}.lab-mapa:focus-visible{outline:3px solid var(--creme);outline-offset:4px}
@media(max-width:640px){.lab-mapa{grid-template-columns:1fr;gap:12px;padding:12px}}
</style>
<section class="lab" id="laboratorio">
<div class="w" style="padding-block:46px 24px"><div class="tit" style="margin:0"><h2>Laboratório dos Espíritos Aprisionados</h2><p>Proposta de cenário, ainda sem lugar definido na campanha. Prateleiras em três alturas, onde cada recipiente pode ser recompensa, veneno ou armadilha.</p></div><a class="lab-mapa" href="laboratorio.html" aria-label="Abrir o mapa completo do Laboratório dos Espíritos Aprisionados">
<img src="../levels/laboratorio-layout-v1.png" width="2050" height="1300" loading="lazy" alt="Miniatura da planta de 7 por 5 telas, com seis pisos, a rota e as três arenas">
<div><h3>Mapa do laboratório</h3><p>Três andares superiores, térreo e dois subsolos. Explore a rota até Astarot e veja onde ficam os inimigos, itens e mecanismos.</p><span class="lab-abre">Abrir mapa e legendas →</span></div>
</a><p class="arraste papel">Arraste a cena para o lado.</p></div>
<div class="cena" tabindex="0" role="region" aria-label="Cena do laboratório, com pontos numerados"><div>
<button class="ver" type="button" data-larga="1" data-nome="Laboratório alquímico" data-papel="Estudo de cenário" aria-label="Ver a cena do laboratório em tamanho real"><img src="img/laboratorio.webp" width="2172" height="724" alt="Laboratório em pixel art com estantes, alambique, escadas, Abramelin e Maria, frascos com diabos e um homúnculo"></button>
<span class="n" style="left:43.6%;top:28%">1</span><span class="n" style="left:49.6%;top:51%">2</span><span class="n" style="left:50.6%;top:86%">3</span><span class="n" style="left:63.6%;top:80%">4</span><span class="n" style="left:85.2%;top:17%">5</span><span class="n" style="left:57%;top:43%">6</span>
</div></div>
<div class="w" style="padding-bottom:50px">
<ol class="passos">
<li><span class="n">1</span><p><b>Aviso:</b> o diabo bate no vidro, a garrafa oscila e o selo pisca. Recue ou atravesse antes da queda.</p></li>
<li><span class="n">2</span><p><b>Queda:</b> o frasco tomba da prateleira e fere quem estiver embaixo.</p></li>
<li><span class="n">3</span><p><b>Ruptura:</b> o vidro se parte no primeiro piso. É a hora de reagir.</p></li>
<li><span class="n">4</span><p><b>Liberto:</b> o diabo persegue por pouco tempo e sopra fumaça. Ataque, salte ou mude de nível.</p></li>
<li><span class="n">5</span><p><b>Homúnculo:</b> na bancada elevada, dispara pulsos que encolhem o herói.</p></li>
<li><span class="n">6</span><p><b>Destilação:</b> uma válvula solta jatos de vapor, depois de borbulhar e fazer uma pausa.</p></li>
</ol>
'''
body+='''<style>
.grande{font-size:clamp(28px,3.2vw,40px);color:var(--ouro);margin:56px 0 8px}
.rota.sete7{grid-template-columns:repeat(7,minmax(0,1fr));margin-top:26px}
.rota .z{box-sizing:border-box}.rota .maq img{width:100%;height:100%;max-width:none;object-fit:contain;padding:9px}
.rota .branco{border:3px solid #f6efe2}.rota .rubro{border:3px solid #d8402f}
.fases{list-style:none;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 32px;margin:34px 0 44px}
.fases li{display:flex;gap:12px}.fases li{align-items:center}.fases .ver img{width:116px;height:124px;object-fit:contain;object-position:bottom}
.larga2{grid-column:1/-1}
@media(max-width:1000px){.chefes3{--n:1!important}}
@media(max-width:1000px){.rota.sete7{grid-template-columns:repeat(4,minmax(0,1fr))}.rota.sete7 li:nth-child(4)::before{display:block}.rota.sete7 li:nth-child(5)::before{display:none}}
@media(max-width:720px){.rota.sete7{grid-template-columns:repeat(3,minmax(0,1fr))}.rota.sete7 li:nth-child(5)::before{display:block}.rota.sete7 li:nth-child(3n+1)::before{display:none}.fases{grid-template-columns:minmax(0,1fr);gap:14px}}
.astarot .f{gap:16px}
@media(max-width:720px){.astarot{grid-template-columns:minmax(0,1fr);row-gap:14px}.astarot .k{border-left:0;padding:0}.astarot .k::before,.astarot .k::after{display:none}}
</style>
<h3 class="grande">O caminho até Astarot</h3>
<p>Cada chefe vencido religa um estágio da máquina de destilação, que muda a cor da sala.</p>
<ol class="rota sete7">
<li><button class="z ver" type="button" aria-label="Ver Diabo na garrafa em tamanho real" data-nome="Diabo na garrafa" data-papel="Arte conceitual"><img src="img/diabo.webp" alt=""></button><b>Garrafas</b><span>Depósito</span></li>
<li><button class="z ver q" type="button" aria-label="Ver Sapo do nigredo em tamanho real" data-nome="Sapo do nigredo" data-papel="Arte conceitual"><img src="img/sapo.webp" alt=""></button><b>Sapo</b><span>Primeiro miniboss</span></li>
<li><span class="z maq branco"><img src="img/maq-branco.webp" alt=""></span><b>Máquina</b><span>O vapor volta</span></li>
<li><button class="z ver" type="button" aria-label="Ver Homúnculo em tamanho real" data-nome="Homúnculo" data-papel="Arte conceitual"><img src="img/homunculo.webp" alt=""></button><b>Homúnculo</b><span>Galeria dos experimentos</span></li>
<li><button class="z ver q" type="button" aria-label="Ver Bael em tamanho real" data-nome="Bael" data-papel="Segundo miniboss. 175%"><img src="img/bael-tres.webp" alt=""></button><b>Bael</b><span>Segundo miniboss</span></li>
<li><span class="z maq rubro"><img src="img/maq-rubro.webp" alt=""></span><b>Máquina</b><span>Destila o anel de prata</span></li>
<li><button class="z ver q" type="button" aria-label="Ver Astarot em tamanho real" data-nome="Astarot" data-papel="Chefe final. Cerca de 240% montado"><img src="img/astarot.webp" alt=""></button><b>Astarot</b><span>Câmara dos selos</span></li>
</ol>
<ol class="fases">
<li><button class="ver" type="button" data-nome="Máquina de destilação" data-papel="Nigredo" aria-label="Ver a máquina apagada em tamanho real"><img src="img/maq-negro.webp" alt="Máquina de destilação apagada"></button><p><b>Negro:</b> a máquina está fria e fecha a subida, até o Sapo cair.</p></li>
<li><button class="ver" type="button" data-nome="Máquina de destilação" data-papel="Albedo" aria-label="Ver a máquina no estágio branco em tamanho real"><img src="img/maq-branco.webp" alt="Máquina de destilação no estágio branco"></button><p><b>Branco:</b> o vapor ergue plataformas e revela Bael quando ele fica invisível.</p></li>
<li><button class="ver" type="button" data-nome="Máquina de destilação" data-papel="Rubedo" aria-label="Ver a máquina no estágio vermelho em tamanho real"><img src="img/maq-rubro.webp" alt="Máquina de destilação no estágio vermelho"></button><p><b>Vermelho:</b> a máquina destila o anel e solta jatos na luta final.</p></li>
</ol>
<div class="g chefes3">
'''
def cw(w,x): return x.replace('style="--p',f'style="--w:{w};--p',1)
body+=cw(2.92,ca('sapo-do-nigredo','sapo','Sapo do nigredo',2.5,'Primeiro miniboss. 250%','A língua sacode as prateleiras. Faça uma garrafa cair sobre ele, suba no dorso e destrua os parasitas.'))
body+=cw(1.72,c('bael-tres','Bael',1.75,'Segundo miniboss. 175%','<p>Três cabeças: sapo, homem e gato. Uma cospe veneno, outra dá ordens, a última dá o bote.</p><p><b>Como vencer:</b> ataque a cabeça que acabou de agir. Se ele sumir, solte o vapor.</p>'))
body+='''<article class="c larga2 astarot" style="--p:2.4;--w:5.2"><div class="f"><button class="ver" type="button" data-nome="Astarot" data-papel="Montado, cerca de 240%" aria-label="Ver Astarot montado em tamanho real"><img src="img/astarot.webp" alt="Astarot, coroado e alado, com uma víbora na mão, montado em um dragão"></button><button class="ver" type="button" data-nome="Astarot" data-papel="A pé, 150%. Bote da víbora" aria-label="Ver Astarot a pé em tamanho real"><img style="--p:1.42" src="img/astarot-ape.webp" alt="Astarot a pé, lançando a víbora"></button></div><div class="k"><h3>Astarot</h3><p class="papel">Chefe final do laboratório. Cerca de 240% montado, 150% a pé</p><p>Grande duque com uma víbora na mão, montado em um dragão.</p><p><b>Montado:</b> o dragão cruza a câmara e derruba garrafas.</p><p><b>Hálito:</b> uma nuvem toma a sala. O anel de prata protege por poucos segundos.</p><p><b>Como vencer:</b> derrube o dragão e ataque logo depois do bote da víbora.</p></div></article>
</div>
'''
def fr(i,n,pp,tx): return f'<article class="c fr" style="--p:1"><div class="f"><button class="ver" type="button" aria-label="Ver {n} em tamanho real"><img src="img/frasco-{i}.webp" alt="{n}"></button></div><div class="k"><h3>{n}</h3><p class="papel">{pp}</p><p>{tx}</p></div></article>\n'
body+='<p class="papel sub">Itens da fase: cada chefe entrega o que a máquina precisa</p>\n<div class="frascos">\n'
for a in [('materia','Matéria negra','Deixada pelo Sapo','Primeiro ingrediente. Leve à máquina.'),('prata','Prata','Deixada por Bael','Destilada com a matéria negra, vira o anel.'),('anel','Anel de prata','Sai da máquina','Protege do hálito de Astarot por poucos segundos.')]: body+=fr(*a)
body+='</div>\n'
body+='<p class="papel sub">Frascos de recompensa: líquido límpido e símbolo de metal ou planeta</p>\n<div class="frascos">\n'
for a in [('solar','Elixir solar','Ouro','Recupera a vida.'),('mercurio','Mercúrio','Metal líquido','Aumenta a velocidade por algum tempo.'),('marte','Essência de Marte','Ferro','Aumenta o dano dos ataques por algum tempo.'),('lunar','Essência lunar','Prata','Protege por algum tempo.'),('jupiter','Essência de Júpiter','Estanho','Recupera energia mágica, se o jogo tiver esse medidor.'),('filosofal','Pedra filosofal','Recompensa rara','Fortalece as magias por algum tempo.')]: body+=fr(*a)
body+='</div>\n<p class="papel sub">Venenos: caveira, líquido turvo ou lacre escuro</p>\n<div class="frascos quatro">\n'
for a in [('verde','Veneno verde','Poça tóxica','Quebra e cobre o piso. Salte, mude de altura ou espere sumir.'),('volatil','Veneno volátil','Nuvem tóxica','Quebra e solta vapor que envenena. Saia da área antes que ela cresça.'),('corrompido','Elixir corrompido','Falsa recompensa','Solta um item suspeito, que envenena quem o recolhe.'),('antidoto','Antídoto','Cura','Cancela o envenenamento. Tem uma flor clara no rótulo.')]: body+=fr(*a)
body+='''</div>
<style>.recep .f{gap:6px}.recep .c{align-items:center}.recep .k{gap:3px}</style>
<p class="papel sub">Receptáculos de encantamento: soltam espíritos quando o selo cede</p>
<div class="g recep" style="--w:1.5">
'''
def rec(i,ni,h,e,ne,p,tx):
    b=lambda cls,im,nn,hh,ex='': f'<button class="{cls}" type="button" data-nome="{nn}" data-papel="{ne if im==i else ni}" aria-label="Ver {nn} em tamanho real"{ex}><img src="img/{im}.webp" alt="{nn if not ex else chr(32)}"{f' style="--p:{hh}"' if hh else ""}></button>'
    return f'<article class="c sempre" style="--p:{p}"><div class="f">{b("ver",i,ni,h)}{b("ver",e,ne,p)}</div>{b("z ver",i,ni,0,' tabindex="-1" aria-hidden="true"')}<div class="k"><h3>{ne}</h3><p class="papel">{ni}. {round(p*100)}%</p><p>{tx}</p></div></article>\n'
for a in [('candil','Candil de bronze',.28,'fogo','Djinn do fogo',.85,'O pavio chia e a luz cresce. Lança brasas em arco: mude de piso e ataque na recarga.'),('jarro','Jarro lacrado',.32,'vento','Djinn do vento',1,'O selo vibra e cede. O redemoinho empurra o herói: procure um patamar alto.'),('incensario','Incensário em forma de ave',.35,'fumaca','Djinn da fumaça',.75,'Some e reaparece em um de dois pontos marcados. Só é ferido quando está sólido.'),('tigela','Tigela de encantamento',.25,'aprisionado','Espírito aprisionado',.65,'A tigela protege o lugar. Se for quebrada, solta o espírito, que emite ondas no chão. Ataque entre elas.')]: body+=rec(*a)
body+='''</div>
</div>
</section>

<style>
.herois{background:var(--ocre);color:var(--noite);--fio:#6b4517;--ouro:#281f1e;--creme:#281f1e}
.herois .tit h2{font-size:clamp(48px,6vw,72px)}
.herois .z{background:#e6bb6c}
.sete{--n:12;--w:.78;--gap:22px;margin-top:44px}.sete .c{grid-column:span 4}.sete .c:nth-child(-n+4){grid-column:span 3}.sete h3{font-size:25px}
.nota a{color:inherit}.nota{margin-top:38px;font-size:16px;max-width:75em}
@media(max-width:1100px){.sete .c,.sete .c:nth-child(-n+4){grid-column:auto}}
</style>
<section class="herois">
<div class="w faixa">
<div class="tit"><h2>Heróis</h2><p>Alquimistas, cabalistas e magos eruditos. Todos a 100%</p></div>
<div class="g" style="--w:.78">
'''
body+=c('maria','Maria a Judia',1,'Alquimista da tradição antiga, heroína da fase de Paimon','<p>Atlética, de túnica clara drapeada, manto índigo, véu, bolsas e frascos.</p><p><b>Combate:</b> arremesso de elixires, reações alquímicas e movimentos ágeis.</p>','gr')
body+=c('abramelin','Abramelin',1,'Cabalista, herói da fase de Paimon','<p>Erudito de manto azul e púrpura, cabeça coberta, com livro e diagramas mágicos.</p><p><b>Combate:</b> selos, projéteis místicos, proteção e efeitos de área.</p>','gr')
body+='</div>\n<div class="g sete">\n'
for im,n,pp,t in [('arabe','Al-Razi','Médico e alquimista persa','Do mundo islâmico medieval, com frascos e astrolábio.'),('europeu','Anselmo de Pádua','Mago erudito','Entre a Idade Média e o Renascimento, de capa e medalhão.'),('dee','John Dee','Erudito elisabetano','Traz um livro e um espelho negro.'),('paracelso','Paracelso','Médico e alquimista','Leva bolsa e frascos no cinto.'),('agripa','Agripa','Filósofo do oculto','De manto rubro e livro aberto.'),('flamel','Nicolas Flamel','Escriba parisiense','Na lenda, tem a pedra filosofal na mão.'),('lulio','Ramon Llull','Filósofo maiorquino','Com livro e disco de círculos concêntricos.')]: body+=c(im,n,1,pp,t)
body+='''</div>
<p class="nota">Pré-produção. Ataques são propostas e as habilidades dos sete heróis acima ainda não foram definidas. As novas criaturas ainda dependem de aprovação e teste. A escala dos senhores da Goécia e a altura individual de cada espírito são sugestões deste pôster. As lupas mostram figuras ampliadas, fora da escala. Na cena do laboratório e nos frascos, os tamanhos também são ampliados, e os efeitos são propostas para teste. As lutas do laboratório também são propostas. As animações das novas criaturas são preliminares, com cinco poses cada: <a href="https://frpsouza.github.io/goetia-game/assets/animations/novas-criaturas/">ver spritesheets, GIFs e metadados</a>.</p>
</div>
</section>

<dialog id="popup" aria-labelledby="pnome">
<button type="button" id="fechar" aria-label="Fechar">×</button>
<h2 id="pnome"></h2><p id="ppapel"></p>
<div id="anim"><div id="palco"><span class="sp" id="psp" role="img"></span><img id="parte" src="img/ghul.webp" alt=""></div><div class="abas" id="abas"></div><div id="poses"></div></div>
<div id="rolo"><img id="pimg" src="img/paimon.webp" alt=""></div>
</dialog>
<script>
{
const d=document.getElementById('popup'),nome=document.getElementById('pnome'),papel=document.getElementById('ppapel'),img=document.getElementById('pimg');
document.addEventListener('click',e=>{
  const b=e.target.closest('.ver');if(!b)return;
  const card=b.closest('.c,.rainha'),i=b.querySelector('img');
  nome.textContent=b.dataset.nome||card.querySelector('h2,h3').textContent;
  papel.textContent=b.dataset.papel||card.querySelector('.papel').textContent;
  const anima=b.dataset.anima;
  d.classList.toggle('modo-anima',!!anima);d.classList.toggle('larga',!!b.dataset.larga);d.classList.remove('arte');
  if(anima){const c=document.getElementById('parte');c.src='img/'+b.dataset.arte+'.webp';c.alt=nome.textContent+', arte conceitual'}
  else{img.src=i.getAttribute('src');img.alt=i.alt||nome.textContent}
  d.showModal();d.scrollTop=0;const rolo=document.getElementById('rolo');rolo.scrollLeft=(rolo.scrollWidth-rolo.clientWidth)*.55;
  if(anima)abrir(anima);
});
const cena=document.querySelector('.cena');cena.scrollLeft=cena.scrollWidth*.54-cena.clientWidth/2;
// animações das novas criaturas: quadros e tempos do manifest.json
const DADOS=/*DADOS*/;
const calmo=matchMedia('(prefers-reduced-motion:reduce)');
const quadro=(el,n)=>{el.style.backgroundPositionX=n*25+'%'};
function tocar(el,seq,aoMudar){
  let k=0,t=0;
  const passo=()=>{const [f,ms]=seq[k];quadro(el,f);aoMudar&&aoMudar(f);k=(k+1)%seq.length;t=setTimeout(passo,ms)};
  passo();return()=>clearTimeout(t);
}
// na página: repouso, movimento, ataque, em ciclo
const demo=a=>{const s=[[0,900]];for(let i=0;i<(a.id==='homunculo'||a.id==='sapo-do-nigredo'?3:4);i++)s.push(...a.mov.map(([f,m])=>[f,a.lento?m*2:m]));return s.concat(a.atq,[[0,700]])};
const vis=new Set(),parar=new Map(),botao=document.getElementById('pausa');let pausado=calmo.matches;
function atualizar(){
  document.querySelectorAll('.c .sp').forEach(el=>{
    const roda=!pausado&&vis.has(el)&&!d.open;
    if(roda&&!parar.has(el))parar.set(el,tocar(el,demo(DADOS[el.dataset.a])));
    if(!roda&&parar.has(el)){parar.get(el)();parar.delete(el);if(pausado)quadro(el,0)}
  });
  botao.textContent=pausado?'Animar':'Pausar animações';botao.setAttribute('aria-pressed',pausado);
}
const olho=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));atualizar()});
document.querySelectorAll('.c .sp').forEach(el=>olho.observe(el));
botao.addEventListener('click',()=>{pausado=!pausado;atualizar()});
calmo.addEventListener('change',()=>{pausado=calmo.matches;atualizar()});
atualizar();
// no popup: escolher a animação ou congelar uma pose
const psp=document.getElementById('psp'),abas=document.getElementById('abas'),poses=document.getElementById('poses'),palco=document.getElementById('palco');
let fim=null,atual=null;
const marcar=f=>[...poses.children].forEach((b,i)=>b.classList.toggle('on',i===f));
const ativa=b=>[...abas.children].forEach(x=>x.setAttribute('aria-pressed',x===b));
function medir(){
  if(!atual)return;const a=DADOS[atual],W=Math.min(innerWidth*.96-48,760),H=innerHeight*.94-330;
  let z=Math.min(W/a.w,Math.max(H,150)/a.h,9);if(z>=2)z=Math.floor(z);
  d.style.setProperty('--zoom',z+'px');d.style.setProperty('--ph',a.h*z+'px');palco.style.height=a.h*z+'px';palco.style.width=Math.max(a.w*z,Math.min(W,420))+'px';
  d.style.setProperty('--mini',Math.min((Math.min(W,Math.max(a.w*z,420))-24)/5/a.w*.92,70/a.h)+'px');
}
function abrir(id){
  atual=id;const a=DADOS[id];atualizar();
  const base=document.querySelector('.c .sp[data-a="'+id+'"]');
  psp.style.cssText=base.style.cssText;psp.setAttribute('aria-label',a.nome+', sprite animado');
  abas.replaceChildren();poses.replaceChildren();
  const aba=(txt,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.addEventListener('click',()=>{fim&&fim();fim=null;ativa(b);d.classList.remove('arte');fn()});abas.append(b);return b};
  const roda=s=>()=>{fim=tocar(psp,s,marcar)};
  aba('Repouso',()=>{quadro(psp,0);marcar(0)});
  const m=aba(a.nmov,roda(a.mov));
  aba(a.natq,roda(a.atq.concat([[0,600]])));
  aba('Conceito',()=>{d.classList.add('arte');marcar(-1)});
  a.poses.forEach((n,i)=>{const b=document.createElement('button'),s=document.createElement('span');b.type='button';
    s.className='sp';s.style.cssText=base.style.cssText;quadro(s,i);s.setAttribute('aria-hidden','true');b.append(s,n);
    b.addEventListener('click',()=>{fim&&fim();fim=null;ativa(null);d.classList.remove('arte');quadro(psp,i);marcar(i)});poses.append(b)});
  medir();(calmo.matches?abas.firstChild:m).click();
}
addEventListener('resize',medir);
d.addEventListener('close',()=>{fim&&fim();fim=null;atual=null;atualizar()});
document.getElementById('fechar').addEventListener('click',()=>d.close());
d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
}
</script>
</body>
</html>
'''
D={};CUR={'Movimento':'Passo','Respiração':'Respira','Agitação':'Agita','No frasco':'Gesto','Libertação':'Solta'}
for i,m in M.items():
    A=m['animations'];z=lambda a:[list(x) for x in zip(a['frames'],a['durationsMs'])]
    km='movement' if 'movement' in A else 'ambient';ka='release' if 'release' in A else 'attack';R=ROT.get(i,{})
    nm=R.get(km,'Movimento');na=R.get(ka,'Ataque')
    D[i]=dict(id=i,nome=m['name'],w=m['frameWidth'],h=m['frameHeight'],mov=z(A[km]),atq=z(A[ka]),lento=km=='ambient',nmov=nm,natq=na,poses=['Repouso',*(CUR.get(nm,nm)+k for k in(' 1',' 2')),'Preparo',CUR.get(na,na)])
body=body.replace('/*DADOS*/',json.dumps(D,ensure_ascii=False,separators=(',',':')))
PAGINA='''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Goétia: infográfico dos personagens</title>
<meta name="claude:search" content="Infográfico em pixel art com os personagens do jogo Goétia: demônios em cima, heróis embaixo, todos na mesma escala de altura, cada um com a legenda ao lado. Mostra os ataques numerados de Paimon, o caminho da fase, os senhores da Goécia, espíritos menores, dez novas criaturas com sprites animados, o laboratório alquímico com seus chefes, frascos e djinns e nove heróis. Página para ler e rolar, como um pôster ou bestiário.">
<style>
'''+CSS+'\n</style>\n</head>\n<body>\n'+body.lstrip('\n')

def ler(p): return p.read_text(encoding='utf-8') if p.exists() else ''   # normaliza CRLF do Windows
def selo(t): return hashlib.sha256(t.encode('utf-8')).hexdigest()

def main():
    atual=ler(SAIDA)
    if '--checar' in sys.argv:
        if atual==PAGINA: print('Em dia.');return 0
        print('Diferente: o gerador e a página não batem.');return 1
    if atual and atual!=PAGINA and selo(atual)!=ler(SELO).strip() and '--forcar' not in sys.argv:
        print('Parei: assets/posters/index.html foi editado à mão depois da última geração.')
        print('Passe a mudança para este gerador (git diff mostra qual é) e rode de novo com --forcar.');return 1
    with open(SAIDA,'w',encoding='utf-8',newline='\n') as f: f.write(PAGINA)
    with open(SELO,'w',encoding='utf-8',newline='\n') as f: f.write(selo(PAGINA)+'\n')
    print('Página gerada:',SAIDA.relative_to(RAIZ));return 0

if __name__=='__main__': sys.exit(main())
