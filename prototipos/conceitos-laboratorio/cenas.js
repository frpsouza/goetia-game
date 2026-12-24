// ---------- pincéis em pixel ----------
const W=320,H=200,PI=Math.PI,sin=Math.sin,cos=Math.cos,rnd=Math.round;
const tela=(w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;return c};
let c;const R=(k,x,y,w=1,h=1)=>{c.fillStyle=k;c.fillRect(rnd(x),rnd(y),rnd(w),rnd(h))};
const discos=new Map();
function disco(k,r){const id=k+r;let d=discos.get(id);if(!d){const n=Math.ceil(r)*2+1,o=n>>1;d=tela(n,n);const x=d.getContext("2d");x.fillStyle=k;for(let j=-o;j<=o;j++){const q=r*r-j*j;if(q<0)continue;const w=Math.floor(Math.sqrt(q)+.3);x.fillRect(o-w,o+j,2*w+1,1)}discos.set(id,d)}return d}
const D=(k,x,y,r)=>{const d=disco(k,r);c.drawImage(d,rnd(x)-(d.width>>1),rnd(y)-(d.height>>1))};
const L=(k,x0,y0,x1,y1,e=1)=>{const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)));for(let i=0;i<=n;i++)R(k,x0+(x1-x0)*i/n-e/2,y0+(y1-y0)*i/n-e/2,e,e)};
const A=(k,x,y,r,a0,a1,e=1)=>{const n=Math.ceil(Math.abs(a1-a0)*r);for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;R(k,x+cos(a)*r-e/2,y+sin(a)*r-e/2,e,e)}};
const az=(a,b=0)=>{let v=(Math.imul(a+17|0,374761393)^Math.imul(b+5|0,668265263))>>>0;v=Math.imul(v^v>>>13,1274126177)>>>0;return((v^v>>>16)>>>0)/4294967296};
const alfa=(a,f)=>{c.globalAlpha=a;f();c.globalAlpha=1};
const LAT=["#2a1608","#6a3c14","#a8692a","#e0a24a","#ffe0a0"],FER=["#14121a","#33303c","#5a5866","#8c8a98","#c8c8d4"],MAD=["#1c100a","#4a2c16","#7a5028","#a87440","#d0a060"],VID=["#16323a","#2f6a74","#6ab0b4","#c0ecec"];
const PED=["#1c1420","#3a2c34","#5e4a48","#8a6c58","#c89a68"];
// ---------- cenário comum ----------
const IM={};
function fundo(dx=0,esc=0){c.drawImage(IM.fundo,-dx,0);if(IM.fundo.width-dx<W)c.drawImage(IM.fundo,IM.fundo.width-dx,0);if(esc)alfa(esc,()=>R("#08060c",0,0,W,H))}
function piso(y,x0=0,x1=W){R(PED[0],x0,y,x1-x0,H-y);for(let l=0,yy=y+5;yy<H;l++,yy+=12)for(let x=x0-(l%2)*14;x<x1;x+=28){const w=Math.min(26,x1-x-1),i=Math.max(x,x0),q=az(x,l);R(q<.3?PED[1]:PED[2],i,yy,w-(i-x),10);R(PED[3],i,yy,w-(i-x),1);R(PED[1],i,yy+9,w-(i-x),1)}R(PED[4],x0,y,x1-x0,2);R(PED[3],x0,y+2,x1-x0,2)}
const tab=(x,y,w)=>{R(MAD[0],x-1,y-1,w+2,7);R(MAD[3],x,y,w,2);R(MAD[2],x,y+2,w,2);R(MAD[1],x,y+4,w,1);R(FER[2],x,y,3,5);R(FER[2],x+w-3,y,3,5)};
// Anselmo: 4 quadros de 33×36 (parado e três da corrida), pés na linha 35
const heroi=(x,y,v=1,p)=>{const q=p===undefined?0:[1,2,3,2][p%4];c.save();c.translate(rnd(x),rnd(y));c.scale(v<0?1:-1,1);c.drawImage(IM.heroi,q*33,0,33,36,-16,-35,33,36);c.restore()};
const gota=(k,b,x,y)=>{R(k,x-1,y,3,3);R(k,x,y-2,1,2);R(b,x-1,y,1,1)};
const chama=(x,y,t,h=10,n=5)=>{for(let i=0;i<n;i++){const a=h*(.5+.5*Math.abs(sin(t*9+i*1.9)));R("#c8401c",x+i*3-n*1.5,y-a,3,a);R("#ffa030",x+i*3-n*1.5,y-a*.6,3,a*.6);R("#fff0a0",x+i*3-n*1.5+1,y-a*.3,1,a*.3)}};
const vapor=(x,y,t,h,n=8,k="#c8d4d8")=>{for(let i=0;i<n;i++){const u=(i/n+t*.6)%1;alfa(.55*(1-u),()=>D(k,x+sin(u*7+i)*3*u*2,y-u*h,2+u*7|0))}};
function caminho(ps,passo=2){const o=[];for(let i=0;i<ps.length-1;i++){const[a,b]=[ps[i],ps[i+1]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/passo));for(let j=0;j<n;j++)o.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}o.push(ps[ps.length-1]);return o}
function curva(ps,r=8){const o=[ps[0]];for(let i=1;i<ps.length-1;i++){const[p,q,s]=[ps[i-1],ps[i],ps[i+1]],u=Math.hypot(p[0]-q[0],p[1]-q[1]),v=Math.hypot(s[0]-q[0],s[1]-q[1]),k=Math.min(r,u/2,v/2),a=[q[0]+(p[0]-q[0])*k/u,q[1]+(p[1]-q[1])*k/u],b=[q[0]+(s[0]-q[0])*k/v,q[1]+(s[1]-q[1])*k/v];for(let j=0;j<=6;j++){const t=j/6;o.push([(1-t)**2*a[0]+2*t*(1-t)*q[0]+t*t*b[0],(1-t)**2*a[1]+2*t*(1-t)*q[1]+t*t*b[1]])}}o.push(ps[ps.length-1]);return caminho(o)}
const tubo=(P,r=4)=>{for(const p of P)D("#0c1c22",p[0],p[1],r+1);for(const p of P)D(VID[0],p[0],p[1],r);for(const p of P)D(VID[1],p[0],p[1],r-1);for(const p of P)D(VID[0],p[0],p[1]+.6,r-2)};
const brilho=(P,r=4)=>P.forEach((p,i)=>{if(i%9<6)R(VID[3],p[0]-r*.4,p[1]-r*.6)});
function engr(x,y,r,dentes,a,k=LAT){for(let i=0;i<dentes;i++){const q=a+i*2*PI/dentes;for(let j=0;j<4;j++)D(k[0],x+cos(q)*(r+j-1),y+sin(q)*(r+j-1),2.6)}for(let i=0;i<dentes;i++){const q=a+i*2*PI/dentes;for(let j=0;j<3;j++)D(k[2],x+cos(q)*(r+j-1),y+sin(q)*(r+j-1),1.5)}D(k[0],x,y,r+1);D(k[2],x,y,r);D(k[1],x,y,r-3);for(let i=0;i<4;i++){const q=a+i*PI/2;L(k[2],x,y,x+cos(q)*(r-3),y+sin(q)*(r-3),3)}A(k[3],x,y,r-1,PI,PI*1.7);D(k[3],x,y,3);D(k[0],x,y,1)}
const sol=(x,y,r,t=0)=>{for(let i=0;i<12;i++){const a=i*PI/6+t;L(i%2?"#a8692a":"#e0a24a",x+cos(a)*r,y+sin(a)*r,x+cos(a)*(r+(i%2?4:7)),y+sin(a)*(r+(i%2?4:7)),2)}D("#6a3c14",x,y,r+1);D("#e0a24a",x,y,r);D("#ffe0a0",x-1,y-1,r-3);R("#6a3c14",x-r*.45,y-2,3,2);R("#6a3c14",x+r*.25,y-2,3,2);R("#6a3c14",x-2,y+r*.4,5,1);R("#a8692a",x,y-1,1,4)};
const lua=(x,y,r)=>{D("#33303c",x,y,r+1);D("#c8c8d4",x,y,r);D("#33303c",x+r*.55,y-1,r*.8);R("#33303c",x-r*.6,y-2,2,2)};
const caveira=(x,y)=>["..www..",".wwwww.","wkkwkkw","wkkwkkw","wwwkwww",".wwwww.",".wkwkw."].forEach((l,j)=>[...l].forEach((q,i)=>{if(q!==".")R(q==="w"?"#f4ead0":"#181014",x+i-3,y+j)}));

const CENAS={};
// ---------- 1. serpentina de vidro ----------
{const P=curva([[40,0],[40,34],[270,34],[270,62],[70,62],[70,90],[250,90],[250,118],[120,118],[120,132]],11),N=P.length;
CENAS.serpentina=t=>{fundo(20,.2);piso(176);for(const x of[60,160,250]){R(FER[1],x,0,2,132);R(FER[3],x,0,1,132);for(const y of[30,58,86,114])if(!(x>248&&y>100))R(LAT[2],x-2,y-3,6,2)}
 tubo(P);for(let i=0;i<14;i++){const s=((t*26+i*N/14)%N)|0,p=P[s];D("#a02a5a",p[0],p[1],2);R("#ff9ac0",p[0]-1,p[1]-1)}
 for(let i=0;i<5;i++){const s=((N*2-t*50-i*N/5)%N+N)%N|0;alfa(.4,()=>D("#d8f0f0",P[s][0],P[s][1]-1,1.5))}brilho(P);
 const f=(t*.7)%1,y=134+f*f*30;if(f<.94)gota("#a02a5a","#ff9ac0",120,y);
 const nv=(t*.09)%1;D("#0c1c22",120,163,13);D(VID[0],120,163,12);for(let j=0;j<nv*20;j++){const yy=174-j,w=Math.sqrt(Math.max(0,121-(yy-163)**2));R(j>nv*20-2?"#ff9ac0":"#a02a5a",120-w,yy,2*w,1)}R("#0c1c22",115,148,11,5);R(VID[2],116,148,9,3);A(VID[3],120,163,9,PI*1.05,PI*1.4);
 // balança: a retorta cheia abre a porta
 const ab=nv>.8?Math.min(1,(nv-.8)*12):0;R(FER[1],290,126-ab*40,14,50);for(let i=0;i<4;i++)R(FER[3],292+i*3,128-ab*40,1,46);R(PED[1],286,120,22,8);R(nv>.8?"#9cff9c":"#c8401c",295,122,4,4);
 // respingo no ponto fraco do cano
 const g=(t*.9+.4)%1,yg=66+g*g*108;if(g<.97)gota("#a02a5a","#ff9ac0",190,yg);else R("#ff9ac0",186,174,9,1);R("#a02a5a",188,65,4,2);
 const hx=160+sin(t*.6)*60;heroi(hx,176,cos(t*.6)>0?1:-1,t*10|0)}}
// ---------- 2. roda de livros (Ramelli) ----------
CENAS.roda=t=>{fundo(140,.25);piso(180,0,96);piso(180,226,W);R("#2b4e03",96,188,130,12);R("#75b704",96,187,130,2);for(let i=0;i<9;i++)R("#d0ea2d",98+i*14+sin(t*3+i)*3,186,5,1);
 const x=160,y=104,r=66,a=t*.35;R(MAD[1],x-4,y,8,84);R(MAD[2],x-3,y,3,84);
 for(const q of[r,r-9]){A(MAD[0],x,y,q,0,2*PI,5);A(MAD[2],x,y,q,0,2*PI,3);A(MAD[4],x,y,q-1,PI,PI*1.8)}for(let i=0;i<8;i++)L(MAD[1],x,y,x+cos(a+i*PI/4)*r,y+sin(a+i*PI/4)*r,3);
 engr(x,y,15,10,-a*2);const eh=[];for(let i=0;i<8;i++){const q=a+i*PI/4,bx=x+cos(q)*r,by=y+sin(q)*r;tab(bx-17,by,34);D(LAT[3],bx,by-1,2);const s=i*7;if(i%2===0){for(let j=0;j<4;j++){const hh=7+az(s,j)*6;R(["#7e2a24","#2e4a6c","#8a5e24","#54305e"][(i+j)%4],bx-14+j*4,by-hh,3,hh);R("#e2b85a",bx-14+j*4,by-hh+2,3,1)}}eh.push([bx,by])}
 const k=eh[1];heroi(k[0]+4,k[1],1);engr(262,40,20,12,a*2.4,FER);engr(292,62,13,8,-a*3.6+.2,LAT);tab(8,120,52);tab(258,112,54)};
// ---------- 3. pelicano gigante ----------
CENAS.pelicano=t=>{fundo(60,.25);piso(178);const x=160,n=.5-.5*cos(t*.7),nv=150-n*74;
 for(const s of[-1,1]){const P=curva([[x+s*16,34],[x+s*78,34],[x+s*78,128],[x+s*44,140]],22);tubo(P,6);for(let i=0;i<6;i++){const u=((t*30+i*P.length/6)%P.length)|0;D("#e8b040",P[u][0],P[u][1],2)}brilho(P,6)}
 D("#0c1c22",x,116,57);D(VID[0],x,116,55);R("#0c1c22",x-19,24,38,50);R(VID[0],x-17,24,34,50);D("#0c1c22",x,24,21);D(VID[0],x,24,19);
 for(let y=168;y>nv;y--){const w=Math.sqrt(Math.max(0,54*54-(y-116)**2));const u=(y-nv)/90;R(u<.05?"#ffe0a0":u<.35?"#d8862a":u<.7?"#a8501a":"#6a2c10",x-w,y,2*w,1)}
 for(let i=0;i<12;i++){const u=(t*.35+az(i))%1,yy=166-u*(166-nv);if(u<.95){const w=Math.sqrt(Math.max(0,48*48-(yy-116)**2));D("#ffd070",x+(az(i,2)*2-1)*w*.9,yy,1+az(i,4)*2)}}
 // rolha gigante flutua: plataforma
 R(MAD[0],x-27,nv-9,54,13);R("#c08a4a",x-26,nv-8,52,11);R("#e6b878",x-26,nv-8,52,3);for(let i=0;i<9;i++)R("#7e4e20",x-23+i*6,nv-3+(i%3)*2,2,1);heroi(x,nv-8,1);
 A(VID[2],x,116,54,PI*.55,PI*1.45,2);A(VID[3],x,116,50,PI*1.05,PI*1.35,2);A(VID[2],x,24,18,PI,PI*1.9,1);R(VID[3],x-13,40,2,20);
 R(LAT[0],x-50,166,100,12);R(LAT[2],x-49,167,98,9);for(let i=0;i<7;i++)R(LAT[4],x-44+i*14,170,2,2);chama(x,178,t,8,14);tab(14,74,46);tab(262,96,46);alfa(.8,()=>vapor(x,18,t,26,6))};
// ---------- 4. turbina de Branca e pilões ----------
CENAS.turbina=t=>{fundo(200,.25);piso(176);
 // caldeira em forma de busto, que sopra o vapor
 R(LAT[0],10,120,44,56);R(LAT[1],12,122,40,54);R(FER[0],20,150,24,18);chama(32,168,t,14,7);D(LAT[0],32,100,24);D(LAT[2],32,100,22);D(LAT[3],27,94,12);R(LAT[0],22,92,7,3);R(LAT[0],37,92,7,3);R("#ff9a30",24,93,3,2);R("#ff9a30",39,93,3,2);D(LAT[1],54,106,7);D(FER[0],57,106,4);for(let i=0;i<5;i++)A(LAT[1],14+i*9,80,6,PI,2*PI,3);
 for(let i=0;i<12;i++){const u=(i/12+t*1.4)%1;alfa(.7*(1-u*.6),()=>D("#d8e4e8",62+u*36,106+sin(i*3+t*9)*u*5,2+u*4))}
 const a=t*1.8,x=126,y=92;for(let i=0;i<12;i++){const q=a+i*PI/6;L(MAD[0],x,y,x+cos(q)*31,y+sin(q)*31,3);D(MAD[0],x+cos(q)*29,y+sin(q)*29,5);D(MAD[3],x+cos(q)*29,y+sin(q)*29,4)}D(MAD[0],x,y,18);D(MAD[2],x,y,16);engr(x,y,10,8,a);
 R(FER[0],126,89,186,7);R(FER[2],126,90,184,3);R(FER[4],126,90,184,1);
 for(let i=0;i<4;i++){const px=178+i*36,f=((t*.55+i*.25)%1),q=f<.7?f/.7:1-(f-.7)/.12,cai=f<.82?Math.max(0,q):0,py=136-cai*46;const cm=t*3.4+i*PI/2;L(LAT[2],px-9,92,px-9+cos(cm)*11,92+sin(cm)*11,4);
  R(MAD[0],px-4,30,12,py-30);R(MAD[2],px-3,30,9,py-30);R(MAD[4],px-3,30,2,py-30);R(FER[0],px-10,py-2,24,42);R(FER[2],px-9,py-1,22,39);R(FER[4],px-9,py-1,22,2);R(FER[3],px-9,py-1,2,39);R(FER[1],px-9,py+34,22,4);sol(px+2,py+16,4);R(PED[1],px-14,172,32,5);if(cai<.05)for(let j=0;j<5;j++)R("#c89a68",px-14+j*7,170-(j%3)*3,2,2)}
 R(MAD[1],160,22,156,8);R(MAD[3],160,22,156,2);heroi(150+((t*16)%4),176,1,t*10|0)};
// ---------- 5. parafuso d'água ----------
CENAS.parafuso=t=>{fundo(90,.25);piso(180,0,W);R("#2e4a6c",0,170,92,30);R("#7a9cc8",0,169,92,2);for(let i=0;i<8;i++)R("#c0dcf0",4+i*11+sin(t*2+i)*3,168,5,1);
 const x0=50,y0=172,x1=262,y1=48,l=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/l,uy=(y1-y0)/l,nx=-uy,ny=ux;
 for(let s=-6;s<l+6;s+=2)D(FER[0],x0+ux*s,y0+uy*s,4);for(let s=-6;s<l+6;s+=2)D(LAT[2],x0+ux*s,y0+uy*s,2.4);
 const passo=30;for(let s=0;s<l;s+=1.5){const f=(s/passo-t*.7)*2*PI,q=sin(f),z=cos(f);if(z<0)continue;const X=x0+ux*s+nx*q*19,Y=y0+uy*s+ny*q*19;D(MAD[0],X,Y,4)}for(let s=0;s<l;s+=1.5){const f=(s/passo-t*.7)*2*PI,q=sin(f),z=cos(f);if(z<0)continue;const X=x0+ux*s+nx*q*19,Y=y0+uy*s+ny*q*19;D(z>.6?MAD[4]:MAD[3],X,Y,2.4)}
 // cada volta leva um degrau
 let hp=null;for(let i=0;i<8;i++){const s=((i+t*.7)%8)*passo;if(s>l-8||s<16)continue;const X=x0+ux*s-6,Y=y0+uy*s-14;tab(X-13,Y,26);if(i%3===1)hp=[X,Y];else if(i%3===0){D("#2e4a6c",X,Y-5,5);D("#7a9cc8",X-1,Y-6,2)}}if(hp)heroi(hp[0],hp[1],1);
 R(PED[2],262,62,58,10);R(PED[4],262,62,58,2);R(PED[1],262,72,58,6);engr(270,34,17,10,t*1.4);engr(298,24,11,7,-t*2.1+.3,FER);for(let i=0;i<5;i++){const u=(t*.8+i/5)%1;gota("#2e4a6c","#c0dcf0",290+i*4,64+u*u*0-2)}R("#7a9cc8",300,60,20,3);tab(110,176,1)};
// ---------- 6. forno dos quatro ventos ----------
CENAS.ventos=t=>{fundo(10,.25);piso(178);const x=160,f=(t*.35)%4|0,u=(t*.35)%1;
 R(PED[0],x-34,60,68,118);for(let l=0;l<10;l++)for(let i=0;i<4;i++)R(az(l,i)<.4?"#6e3a30":"#8a4a38",x-33+i*17-(l%2)*6+(l%2?6:0),61+l*12,16,11);R(LAT[1],x-38,56,76,8);R(LAT[3],x-38,56,76,2);D(PED[0],x,42,22);D("#8a4a38",x,42,20);R(PED[0],x-6,4,12,20);R("#8a4a38",x-5,4,10,20);vapor(x,6,t,14,5,"#8a8290");
 R("#1a0a06",x-15,140,30,30);chama(x,170,t,26,9);R(LAT[2],x-17,136,34,4);sol(x,112,9);
 const cab=[[x-40,84,-1],[x+40,84,1],[x-40,130,-1],[x+40,130,1]];cab.forEach(([X,Y,s],i)=>{const on=i===f,inch=on?Math.min(1,u*2.5):0;D(LAT[0],X,Y,14+inch*2);D(LAT[2],X,Y,12.6+inch*2);D(LAT[3],X-2,Y-4,6);R(LAT[0],X+s*2-3,Y-5,3,on?3:1);R(LAT[0],X+s*8-2,Y-5,3,on?3:1);D(LAT[3],X+s*6,Y+4,3+inch*2);D(FER[0],X+s*12,Y+4,2+(on?1:0));for(let j=0;j<4;j++)D(LAT[1],X-s*(6+j*2),Y-10+j*5,4);
  if(on&&u>.4){const k=["#ff9a40","#a8dcff","#d8e4e8","#c0a0ff"][i];for(let j=0;j<16;j++){const w=(j/16+t*1.6)%1;alfa(.75*(1-w),()=>D(k,X+s*(16+w*104),Y+4+sin(j*2+t*8)*w*9,1+w*5))}}});
 tab(6,112,52);tab(262,112,52);tab(18,64,40);tab(262,64,40);const em=f===1&&u>.4?u*14:0;heroi(284+em,112,-1)};
// ---------- 7. decoração ----------
CENAS.decoracao=t=>{fundo(60,.1);piso(178);
 // rolo pendurado, do teto ao chão
 R(MAD[1],20,2,44,5);R(MAD[3],20,2,44,1);R("#8a7248",24,7,36,166);R("#e6d6ae",26,7,32,164);R("#cdb886",26,7,2,164);sol(42,24,8);for(let i=0;i<3;i++)R("#8a7248",31,38+i*3,22,1);D("#a02a2a",42,62,11);D("#e6d6ae",42,62,9);D("#417006",42,64,5);R("#417006",36,68,3,3);R("#417006",46,68,3,3);R("#d0ea2d",39,61);R("#d0ea2d",45,61);for(let i=0;i<3;i++)R("#8a7248",31,78+i*3,22,1);
 L("#2b4e03",34,104,50,96,4);L("#2b4e03",50,96,36,90,3);D("#417006",34,104,4);R("#a02a2a",31,107,2,6);L("#2b4e03",40,100,46,88,2);R("#e6d6ae",33,103);lua(42,126,8);D("#181014",35,148,4);D("#fffbe8",42,148,4);D("#a02a2a",49,148,4);R(MAD[1],20,171,44,5);
 // vitral da cauda do pavão
 const x=160,y=96;R(PED[0],x-46,28,92,102);R(PED[2],x-45,29,90,100);D(PED[2],x,42,45);D("#0c0a14",x,60,40);R("#0c0a14",x-40,60,80,66);const K=["#2e6ab0","#2a9a80","#c08a2a","#a02a5a","#6f48b4","#417006"];for(let i=0;i<13;i++){const q=PI+i*PI/12;for(const[r,z]of[[37,5],[27,4],[18,3]]){const X=x+cos(q)*r,Y=y+sin(q)*r*1.05;D(K[(i+z)%6],X,Y,z);R("#ffe0a0",X-1,Y-1,3,3);R("#16203a",X,Y,1,1)}}D("#2e6ab0",x,y+6,9);D("#2e6ab0",x,y-7,4);R("#e2b85a",x-1,y-14,1,4);R("#e2b85a",x+2,y-14,1,4);R("#e2b85a",x-5,y-7,2,2);R("#fff",x-2,y-8);for(const X of[-40,0])R(PED[0],x+X,60,1,66);alfa(.1+.03*sin(t),()=>{for(let j=0;j<44;j++)R(K[j%6],x-30-j*.6,132+j,60+j*1.2,1)});
 // crocodilo empalhado, esferas, brasões
 R(FER[2],240,0,1,30);R(FER[2],296,0,1,28);const b=sin(t*.8)*1.5;L("#3e5320",224,38+b,300,34-b,9);L("#617e30",226,35+b,298,31-b,3);L("#3e5320",300,34-b,316,40-b,4);L("#3e5320",224,38+b,206,42+b,5);for(let i=0;i<8;i++)R("#a9d16f",232+i*8,30+b-i*.4,3,2);R("#f4ead0",208,44+b,12,1);R("#ffb040",220,34+b,2,2);for(const X of[236,284])L("#3e5320",X,42,X-3,49,3);
 const a=t*.5;A(LAT[2],262,96,22,0,2*PI,2);for(const k of[.35,.8]){for(let i=0;i<70;i++){const q=i*2*PI/70;R(LAT[3],262+cos(q)*22*cos(a*k+k),96+sin(q)*22)}}for(let i=0;i<70;i++){const q=i*2*PI/70;R(LAT[4],262+cos(q)*22,96+sin(q)*6)}D("#2e4a6c",262,96,6);D("#7a9cc8",260,94,2);R(LAT[1],260,118,5,38);R(LAT[2],252,154,21,4);R(MAD[1],240,158,46,20);R(MAD[3],240,158,46,2);
 // piso com ouroboros
 A("#c08a2a",160,190,26,0,2*PI,2);heroi(110,178,1)};
// ---------- 8. ouroboros-basilisco ----------
{const m=17,x0=m,y0=m,x1=W-m,y1=H-m,P=curva([[160,y0],[x1,y0],[x1,y1],[x0,y1],[x0,y0],[160,y0]],30),N=P.length,cx=W/2,cy=H/2;
CENAS.ouroboros=t=>{fundo(150,.35);alfa(.5,()=>{A("#6a3c14",160,100,52,0,2*PI,1);for(let i=0;i<3;i++)A("#a8692a",160,100,44,i*2.1+t*.2,i*2.1+1.2+t*.2,1)});sol(160,54,7,t*.2);
 tab(74,118,46);tab(200,118,46);tab(134,146,52);tab(136,88,48);
 const ciclo=t%9,para=ciclo>5.4&&ciclo<8.2,av=(Math.floor(t/9)*5.4+Math.min(ciclo,5.4)+Math.max(0,ciclo-8.2)*1)*34/2,cb=(av%N+N)%N,T=N*.965|0;
 for(let i=T;i>=6;i-=1.5){const p=P[((cb-i)%N+N)%N|0],q=P[((cb-i-2)%N+N)%N|0],gr=i>T-60?3+(T-i)/60*9:12+sin(i*.09-t*4)*.8,dx=cx-p[0],dy=cy-p[1],l=Math.hypot(dx,dy)||1;D("#0a0810",p[0],p[1],gr+1);p.g=gr;p.n=[dx/l,dy/l]}
 for(let i=T;i>=6;i-=1.5){const p=P[((cb-i)%N+N)%N|0],g=p.g||10;D((i/12|0)%2?"#2c5230":"#3a6a38",p[0],p[1],g-.5)}
 for(let i=T;i>=6;i-=1.5){const id=((cb-i)%N+N)%N|0,p=P[id],g=p.g||10,n=p.n||[0,0];D((i/8|0)%2?"#c8b888":"#e8dcb4",p[0]+n[0]*g*.66,p[1]+n[1]*g*.66,g*.3);if((i/6|0)%2===0){R("#6aa04a",p[0]+n[0]*g*.12,p[1]+n[1]*g*.12,2,2);R("#a9d16f",p[0]-n[0]*g*.35,p[1]-n[1]*g*.35,2,2);R("#1a3420",p[0]-n[0]*g*.75,p[1]-n[1]*g*.75,3,2)}}
 // cabeça: basilisco de coroa e crista de galo
 const h=P[cb|0],d=P[(cb+4)%N|0],e=P[((cb-6)%N+N)%N|0];let fx=d[0]-e[0],fy=d[1]-e[1];const fl=Math.hypot(fx,fy)||1;fx/=fl;fy/=fl;const ix=cx-h[0],iy=cy-h[1],il=Math.hypot(ix,iy)||1,nx=ix/il,ny=iy/il;const X=h[0]+fx*4+nx*(para?20:12),Y=h[1]+fy*4+ny*(para?20:12),B=para?4:2;
 // focinho em dois maxilares, crista de galo e coroa do lado de fora
 for(let i=0;i<4;i++){D("#7a1a1a",X-nx*13-fx*(i*6-5),Y-ny*13-fy*(i*6-5),5);D("#d04a3a",X-nx*14-fx*(i*6-5),Y-ny*14-fy*(i*6-5),3.4)}
 for(let i=-1;i<2;i++){D("#6a3c14",X-nx*20-fx*(i*6+3),Y-ny*20-fy*(i*6+3),3);D("#ffd070",X-nx*20-fx*(i*6+3),Y-ny*20-fy*(i*6+3),2)}
 for(const[k,d]of[["#0a0810",0],["#3a6a38",1.6]]){D(k,X,Y,18-d);for(const q of[-1,1])for(let i=0;i<5;i++)D(k,X+fx*(10+i*4)+nx*q*(B+4),Y+fy*(10+i*4)+ny*q*(B+4),9-i-d)}
 D("#6aa04a",X-nx*7,Y-ny*7,7);L("#8a1e2a",X+fx*8,Y+fy*8,X+fx*24,Y+fy*24,B);for(let i=0;i<3;i++)for(const q of[-1,1])R("#fff8e0",X+fx*(15+i*5)+nx*q*B,Y+fy*(15+i*5)+ny*q*B,2,2);
 const ox=X+nx*7-fx*2,oy=Y+ny*7-fy*2,lig=para&&ciclo>6.4;D("#181014",ox,oy,6);D(lig?"#fff8c0":"#ffb040",ox,oy,4.6);R("#a02a2a",ox-1,oy-3,2,7);
 const hx=160,hy=146;if(para&&!lig){alfa(.5+.4*sin(t*20),()=>L("#ffe0a0",ox,oy,hx,hy-18))}
 if(lig){const w=6+sin(t*30);for(let i=0;i<40;i++){const u=i/40;alfa(.5,()=>D("#fff0a0",ox+(hx-ox)*u,oy+(hy-20-oy)*u,2+u*w*.7))}
  // espelho de prata devolve o olhar
  for(let i=0;i<30;i++){const u=i/30;alfa(.45,()=>D("#c8f0ff",hx+(ox-hx)*u+6,hy-20+(oy-hy+20)*u,1.5+u*3))}}
 heroi(hx,hy,X>hx?1:-1);if(para){const s=X>hx?1:-1;D(LAT[2],hx+s*10,hy-19,7);D("#c8dce4",hx+s*10,hy-19,5.4);R("#fff",hx+s*10-2,hy-22,2,3)}}}
// ---------- 9. galo de três cabeças ----------
CENAS.galo=t=>{fundo(230,.25);piso(178);const x=196,y=126,f=(t*.45)%3|0,u=(t*.45)%1;
 // frasco coroado, partido, de onde ele saiu
 A(VID[1],x,112,62,PI*.12,PI*.88,3);A(VID[2],x,112,62,PI*.92,PI*1.18,3);A(VID[2],x,112,62,PI*1.86,PI*2.1,3);for(let i=0;i<7;i++)L(VID[3],x-62+i*3,96-(i%2)*8,x-60+i*3,102,1);
 for(const s of[-1,1]){const b=sin(t*4)*4;for(let i=0;i<7;i++)L(["#6e2a1c","#a8501a","#d8862a"][i%3],x+s*12,y-10,x+s*(66-i*4),y-58+i*13-b*(1.4-i/7),7)}
 for(let i=0;i<6;i++){const q=PI*.75+i*.17;for(const s of[-1,1])L(["#2a5a40","#3a8a5a","#1c3a2c"][i%3],x+s*8,y+14,x+s*(8+cos(q)*-40),y+14-sin(q)*16+i*4,4)}
 D("#3a1408",x,y,25);D("#a8501a",x,y,23.5);D("#d8862a",x-4,y-6,14);for(let i=0;i<14;i++)A("#6e2a1c",x-14+(i%5)*7,y-10+(i/5|0)*9,3,0,PI);
 for(const s of[-1,1]){L("#c08a2a",x+s*8,y+22,x+s*10,176,4);for(let i=-1;i<2;i++)L("#c08a2a",x+s*10,175,x+s*10+i*6,177,2)}
 const cor=["#181420","#e8e0d0","#a02a1c"],luz=["#4a4460","#ffffff","#e05a3a"];[-1,0,1].forEach((s,i)=>{const on=i===f,b=on?Math.min(1,u*3):0,X=x-6+s*26+(on?-b*8:0),Y=y-(s?46:60)+sin(t*3+i)*2;for(let j=0;j<9;j++)D("#3a1408",x+s*10+(X-x-s*10)*j/8,y-16+(Y-y+16)*j/8,8);for(let j=0;j<9;j++)D(cor[i],x+s*10+(X-x-s*10)*j/8,y-16+(Y-y+16)*j/8,6.6);D("#3a1408",X,Y,10);D(cor[i],X,Y,8.6);D(luz[i],X-2,Y-3,3);for(let k=0;k<3;k++)R("#e2b85a",X-6+k*5,Y-15,3,6);R("#e2b85a",X-6,Y-10,13,3);D("#d04a3a",X-5,Y+8,2.5);L("#e2b85a",X-8,Y,X-15,Y+2,on?4:3);D(on?"#fff0a0":"#181014",X-3,Y-1,2);
  if(on&&u>.35){const k=["#5a5468","#e8f4ff","#ff8a30"][i];for(let j=0;j<14;j++){const w=(j/14+t*1.5)%1;alfa(.8*(1-w),()=>i===1?L(k,X-16-w*110,Y+2+w*30-4,X-16-w*110,Y+2+w*30+4+w*6,2):D(k,X-16-w*(i?96:70),Y+3+w*(i?50:72),2+w*5))}}});
 tab(8,128,44);tab(16,82,40);heroi(66,178,1)},
// ---------- 10. homúnculo ----------
CENAS.homunculo=t=>{fundo(110,.25);piso(178);
 const fig=(x,y,s,k)=>{const p=k?["#4a2c16","#8a5a34","#b88858","#dcb080"]:["#5a3a30","#b88068","#dca890","#f4d0b8"],b=sin(t*2+x)*s*.6;D(p[0],x,y-s*9+b,s*4.4);D(p[2],x,y-s*9+b,s*4.4-1);D(p[3],x-s,y-s*10.4+b,s*1.8);L(p[0],x,y-s*5+b,x,y-s*1.5,s*4+2);L(p[1],x,y-s*5+b,x,y-s*1.5,s*4);for(const q of[-1,1]){L(p[1],x+q*s*2,y-s*4.6+b,x+q*s*4.4,y-s*2.6+b,s*1.3);L(p[1],x+q*s,y-s*1.4,x+q*s*2,y,s*1.4);D("#fff",x+q*s*1.7,y-s*8.7+b,s*1.1);D("#181014",x+q*s*1.7-.5*s*(x>160?1:-1)*.6,y-s*8.5+b,s*.6)}R(p[0],x-s,y-s*6.4+b,s*2,Math.max(1,s*.5));for(let i=0;i<3;i++)L("#417006",x+(i-1)*s,y-s*13+b,x+(i-1)*s*3,y-s*(16-Math.abs(i-1)*1.5)+b+sin(t*3+i),Math.max(1,s*.7))};
 // prateleira com os pequenos
 tab(6,72,86);for(let i=0;i<3;i++){const X=20+i*28;D("#0c1c22",X,58,12);D(VID[0],X,58,11);for(let j=0;j<14;j++){const yy=68-j,w=Math.sqrt(Math.max(0,100-(yy-58)**2));R("#2a5a6c",X-w,yy,2*w,1)}fig(X,67,.9,1);R(LAT[2],X-5,43,10,4);A(VID[3],X,58,9,PI*1.1,PI*1.4)}
 // retorta-mãe: cresce em três tempos
 const x=214,n=(t*.16)%1,s=1.6+Math.floor(n*3)*1.2;R(MAD[0],x-54,160,108,18);R(MAD[2],x-53,161,106,16);R(MAD[4],x-53,161,106,2);for(let i=0;i<5;i++)R(MAD[1],x-40+i*20,163,1,14);D("#0c1c22",x,104,58);D(VID[0],x,104,56);for(let y=158;y>62;y--){const w=Math.sqrt(Math.max(0,55*55-(y-104)**2));R(y<65?"#d89ab0":y<110?"#5a2a44":"#3e1c34",x-w,y,2*w,1)}for(let i=0;i<10;i++){const u=(t*.3+az(i))%1;D("#e8b0c8",x+(az(i,2)*2-1)*40,156-u*90,1+az(i,3)*1.5)}fig(x,154,s,0);R("#0c1c22",x-15,26,30,24);R(VID[0],x-13,26,26,24);R(LAT[1],x-18,20,36,8);R(LAT[3],x-18,20,36,2);R("#8a1e1e",x-5,17,10,5);
 A(VID[2],x,104,55,PI*.6,PI*1.4,2);A(VID[3],x,104,50,PI*1.05,PI*1.35,2);if(n>.88)for(const[a,b]of[[-20,-30],[10,-10],[26,-34]]){L("#fff",x+a,104+b,x+a+12,104+b+14,1);L("#fff",x+a+12,104+b+14,x+a+6,104+b+26,1)}
 const P=curva([[x+14,30],[300,30],[300,150]],10);tubo(P,3);for(let i=0;i<5;i++){const u=((t*24+i*P.length/5)%P.length)|0;D("#a02a5a",P[P.length-1-u][0],P[P.length-1-u][1],1.6)}
 // um deles solto, e o pulso
 const X=128-((t*14)%50);fig(X,178,1.1,1);const q=(t*.8)%1;alfa(1-q,()=>A("#d89ab0",x-40,130,10+q*70,PI*.75,PI*1.2,2));heroi(38,178,1)};
// ---------- 11. golem ----------
CENAS.golem=t=>{fundo(180,.25);piso(178);const x=204,f=(t*.3)%1,sob=f<.45?f/.45:f<.55?1-(f-.45)/.1:0,by=sin(t*2)*1;const B=["#24160e","#5a3a26","#7e563a","#a87a54","#cca078"];
 const bl=(X,Y,w,h,s=0)=>{R(B[0],X-1,Y-1,w+2,h+2);R(B[2],X,Y,w,h);R(B[3],X,Y,w,3);R(B[3],X,Y,3,h);R(B[1],X,Y+h-3,w,3);R(B[1],X+w-3,Y+2,3,h-2);for(let i=0;i<w*h/90;i++){const a=X+3+az(i,s)*(w-8),b=Y+4+az(s,i)*(h-9);R(az(i,s+3)<.5?B[1]:B[4],a,b,2+az(i,9)*3,1)}};
 for(const s of[-1,1])bl(x+s*17-10,138,20,40,s+4);bl(x-32,74+by,64,66,1);bl(x-20,130+by,40,16,8);
 // fornalha no peito e runas de argila
 D(B[0],x,106+by,14);D("#1a0a06",x,106+by,12);chama(x,116+by,t,14,6);A(B[4],x,106+by,13,PI,PI*1.8);L("#ff9a40",x-24,84+by,x-17,96+by);L("#ff9a40",x+18,122+by,x+25,130+by);
 const by2=66+by;bl(x-17,by2-24,34,34,2);R("#1a0a06",x-11,by2-6,8,5);R("#1a0a06",x+3,by2-6,8,5);R("#ffd070",x-9,by2-5,4,3);R("#ffd070",x+5,by2-5,4,3);R(B[0],x-8,by2+4,16,2);
 // inscrição: três letras; a primeira se apaga e ele para
 const ap=f>.8;const let3=(g,X,k)=>g.forEach((l,j)=>[...l].forEach((q,i)=>{if(q==="#")R(k,X+i,by2-19+j)}));const al=["#..#","##.#",".##.","#.##","#..#"],me=["#.##",".#.#","##.#","#..#","#.##"],ta=["####",".#.#",".#.#",".#.#","##.#"];const kk="#fff0a0";let3(ta,x-9,kk);let3(me,x-3,kk);if(!ap||(t*8|0)%2)let3(al,x+4,ap?"#a8692a":kk);
 // braços: o esquerdo sobe e esmaga
 const Y=100-sob*62;bl(x-52,Math.min(Y,92),19,40,5);bl(x-60,Y+34,32,28,6);bl(x+33,84+by,19,44,7);bl(x+31,124+by,30,28,3);for(const s of[-1,1])bl(x+s*40-13,70+by,26,20,8+s);
 if(f>.55&&f<.75){const w=(f-.55)/.2;for(let i=0;i<8;i++)R(PED[4],x-50-w*90-i*4,176-Math.abs(sin(i*2+w*9))*14*(1-w),4,4);alfa(1-w,()=>R("#fff0a0",x-56-w*100,170,10+w*20,3))}
 tab(6,122,48);tab(20,76,42);tab(262,60,50);const pul=f>.5&&f<.78?sin((f-.5)/.28*PI)*34:0;heroi(80,178-pul,1);};
