// Montagmorgen: Welt
// Erzeugt Lager, Hindernisse und Stuecke aus festen Zufallssamen. Haelt die Weltdaten und die raeumliche Suche.
import {BACK_ITEMS,FRONT_W,MAXC,HARD_ITEMS,MH,MW,N_CRATES,N_ITEMS,T,WH,WORLD_SEED,WW,rng} from './konstanten.js';
import {hofOn,locked,ort,st,ui} from './zustand.js';
import {placeB} from './bauen.js';
import {eraseItem} from './grafik.js';

let grid,belts,blds,items,cells,blocked,camps,foot,AUTO,solid,pile=null,ends=[],site=null;
// Stufe Schwer (E-023): feste Hindernisse, um die Baender und Wege herum muessen. Ein See und Baumgruppen als Ellipsen, solid haelt je Feld 0 frei, 1 See, 2 Wald.
const OBS=[{t:'see',x:1730,y:845,rx:235,ry:150},{t:'wald',x:2345,y:250,rx:128,ry:92},
  {t:'wald',x:434,y:848,rx:82,ry:64,p:5},{t:'wald',x:939,y:848,rx:327,ry:64,p:5},{t:'wald',x:1436,y:848,rx:74,ry:64,p:5},{t:'wald',x:2006,y:848,rx:52,ry:64,p:5},{t:'wald',x:2360,y:848,rx:206,ry:64,p:5}]; // Waldstreifen quer (Version 60, von Till so gewuenscht): teilt die Wiese ab dem Hof in oben und unten, Durchgaenge nur an den drei Laengswegen, der See liegt im Streifen. p macht die Ellipse eckig
const obsList=()=>ui.hard&&!ui.tut?(ui.seed?genObs(ui.seed):OBS):[],inO=(o,x,y,m)=>Math.abs((x-o.x)/(o.rx+m))**(o.p||2)+Math.abs((y-o.y)/(o.ry+m))**(o.p||2)<1,inObs=(x,y,m)=>obsList().some(o=>inO(o,x,y,m))||(seaOn()&&y+m>seaY(x));
// Meer am unteren Rand des Strands (G-05)
const seaOn=()=>!!ort().sea&&!ui.tut,seaY=x=>1496+16*Math.sin(x/210)+9*Math.sin(x/77+1);
const PYS=[WH*0.27,WH*0.74],PXS=[WW*0.22,WW*0.52,WW*0.83,3230],nPX=()=>ui.big&&!ui.tut?4:MW<70?2:3,FW=()=>ui.big&&!ui.tut?FRONT_W*T:WW; // vierter Laengsweg nur auf der langen Wiese, FW: Breite des vorderen Abschnitts
const pathY=(k,x)=>PYS[k]+26*Math.sin(x/160+k*2),pathX=(k,y)=>PXS[k]+20*Math.sin(y/90+k);
function pathDist(x,y){let d=1e9;for(let k=0;k<2;k++)d=Math.min(d,Math.abs(y-pathY(k,x)));for(let k=0;k<nPX();k++)d=Math.min(d,Math.abs(x-pathX(k,y)));return d}
const inYard=(x,y)=>x<9.5*T&&y>21.5*T&&y<31.5*T;
// Gewuerfelte Wiese (E-032 a, Version 78, Till am 07.12.2026): Auf Schwer entstehen Wald und Seen je Partie neu aus ui.seed, der Nummer der Wiese. 0 ist die feste Wiese von frueher (alte Spielstaende, Tests).
// Bauform wie die feste Wiese: Riegel aus eckigen Waldstuecken zwischen den Wegen (die Wege bleiben als Durchgaenge frei), dazu Seen und Waeldchen in den Feldern dazwischen. okObs() prueft jede Anordnung, sonst wird neu gewuerfelt.
let obsC=null,obsS=-1;
function genObs(seed){if(obsS===seed)return obsC;obsS=seed;for(let a=0;a<60;a++){const L=tryObs(rng(seed*7919+a*104729+13));if(okObs(L))return obsC=L}return obsC=OBS}
function tryObs(r){const L=[],F=FRONT_W*T,X=[350,PXS[0],PXS[1],PXS[2],F+56],Y=[-20,PYS[0],PYS[1],WH+20],ri=(a,b)=>a+r()*(b-a);
  const free=(x,y,rx,ry)=>pathDist(x,y)>Math.max(rx,ry)+44&&!(x-rx<350&&y+ry>19*T&&y-ry<34*T)&&!L.some(o=>Math.abs(o.x-x)<o.rx+rx+30&&Math.abs(o.y-y)<o.ry+ry+30);
  const nH=r()<0.8?1:r()<0.5?2:0;for(let k=0;k<nH;k++){const b=r(),y=b<0.6?ri(620,1060):b<0.8?ri(170,290):ri(1390,1500),ry=ri(54,70),n=2+(r()*3|0),i0=r()*(5-n)|0; // Querriegel ueber zwei bis vier Felder
    if(L.some(o=>Math.abs(o.y-y)<180))continue;
    for(let i=i0;i<i0+n;i++){const a=X[i]+(i?56:0),e=X[i+1]-56,w=e-a;if(b<0.6&&w>420&&r()<0.35){const rx=ri(150,Math.min(240,w/2-70)),cx=ri(a+rx+50,e-rx-50);L.push({t:'see',x:cx,y:y+ri(-20,20),rx,ry:ri(110,150)}); // See im Riegel, links und rechts Wald
        for(const [p,q] of [[a,cx-rx+16],[cx+rx-16,e]])if(q-p>70)L.push({t:'wald',x:(p+q)/2,y,rx:(q-p)/2,ry,p:5})}
      else L.push({t:'wald',x:(a+e)/2,y,rx:w/2,ry,p:5})}}
  if(r()<0.55){const i=r()*4|0,a=X[i]+(i?56:0),e=X[i+1]-56,x=ri(a+130,e-130),rx=ri(52,66),j0=r()*3|0,n=r()<0.5?1:2; // Laengsriegel in einem Feld, Luecken an den Querwegen
    for(let j=j0;j<Math.min(3,j0+n);j++){const p=Y[j]+62,q=Y[j+1]-62;if(i===0&&j===1)continue;if(L.some(o=>Math.abs(o.x-x)<o.rx+rx+90&&Math.abs(o.y-(p+q)/2)<o.ry+(q-p)/2-20&&o.rx<o.ry*1.5))continue;L.push({t:'wald',x,y:(p+q)/2,rx,ry:(q-p)/2,p:5})}}
  const add=(t,n,x0,x1,rx0,rx1,ry0,ry1)=>{for(let k=0,g=0;k<n&&g<200;g++){const rx=ri(rx0,rx1),ry=ri(ry0,ry1),x=ri(x0+rx,x1-rx),y=ri(60+ry,WH-60-ry);if(!free(x,y,rx,ry))continue;L.push(t==='see'?{t,x,y,rx,ry}:{t,x,y,rx,ry,p:r()<0.5?2:3});k++}};
  add('see',1+(r()*2|0),360,F-60,110,200,80,130);add('wald',2+(r()*3|0),360,F-60,60,115,50,85);
  if(MW>FRONT_W){add('see',r()<0.6?1:0,F+150,WW-60,100,170,80,120);add('wald',1+(r()*2|0),F+150,WW-60,60,110,50,85)} // auch auf der Buehnenwiese
  return L}
function okObs(L){const N=MW*MH,S=new Uint8Array(N);let nf=0;for(const o of L)for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++)if(!S[ty*MW+tx]&&inO(o,tx*T+16,ty*T+16,0)){S[ty*MW+tx]=1;if(tx<FRONT_W)nf++}
  const f=nf/(FRONT_W*MH);if(f<0.055||f>0.12)return false; // Flaeche vorn aehnlich der festen Wiese
  for(let ty=19;ty<34;ty++)for(let tx=0;tx<11;tx++)if(S[ty*MW+tx])return false; // Hof und Vorplatz frei
  const q=[26*MW+5];S[q[0]]=2;let n=1;while(q.length){const c=q.pop(),x=c%MW,y=(c/MW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const d=ny*MW+nx;if(S[d])continue;S[d]=2;n++;q.push(d)}}
  for(let i=0;i<N;i++)if(!S[i])return false; // jede freie Stelle ist vom Hof aus erreichbar
  return true}
function genWorld(){
  const r=rng(WORLD_SEED+ui.seed*7919);camps=[];foot=[];let tries=0;solid=new Uint8Array(MW*MH);
  for(const o of obsList())for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++)if(inO(o,tx*T+16,ty*T+16,0))solid[ty*MW+tx]=o.t==='see'?1:2;
  if(seaOn())for(let ty=0;ty<MH;ty++)for(let tx=0;tx<MW;tx++)if(ty*T+16>seaY(tx*T+16))solid[ty*MW+tx]=1;
  const O=ui.tut||hofOn()?{mix:[0.45,0.3,0.25]}:ort(),MX=O.mix;
  const HUES=['#d9482b','#2f7fc1','#e2a21d','#4d9b54','#7b4fa8','#d8d2c0','#1f9c9c','#e06a9a'];
  // Uebungswiese des Tutorials (E-024): ein Lager mit einem Zelt nahe am Hof, wenig Pfand, sonst leeres Gras
  if(ui.tut){const c={x:660,y:850,objs:[]},o={t:'tent',x:660,y:850,col:HUES[1],s:1,flip:false};c.objs.push(o,{t:'chair',x:712,y:872,col:HUES[0],flip:true},{t:'grill',x:612,y:880});foot.push({x:o.x,y:o.y-7,r:25,o});camps.push(c)}
  while(!ui.tut&&!hofOn()&&camps.length<(O.camps||105)&&tries++<40000){
    const x=80+r()*(FW()-160),y=70+r()*(WH-140);
    if(pathDist(x,y)<56||inYard(x-70,y)||inYard(x,y)||inObs(x,y,78))continue;
    if(camps.some(c=>Math.hypot(c.x-x,c.y-y)<150))continue;
    const c={x,y,objs:[]},nt=1+(r()*2.4|0)+(O.zelte||0);
    for(let k=0;k<nt;k++){const a=r()*6.28,d=k?34+r()*12:0;
      const o={t:'tent',x:x+Math.cos(a)*d*1.3,y:y+Math.sin(a)*d*0.8,col:HUES[r()*HUES.length|0],s:0.85+r()*0.3,flip:r()<0.5};
      c.objs.push(o);foot.push({x:o.x,y:o.y-7*o.s,r:25*o.s,o})}
    if(r()<0.5){const a=r()*6.28,o={t:'pav',x:x+Math.cos(a)*52,y:y+Math.sin(a)*34,col:r()<0.5?'#f1efe6':'#3c78b4'};c.objs.push(o);foot.push({x:o.x,y:o.y-8,r:24,o})}
    const nc=1+(r()*3|0);for(let k=0;k<nc;k++){const a=r()*6.28;c.objs.push({t:'chair',x:x+Math.cos(a)*(40+r()*18),y:y+Math.sin(a)*(26+r()*12),col:HUES[r()*HUES.length|0],flip:r()<0.5})}
    if(r()<0.45){const a=r()*6.28;c.objs.push({t:'grill',x:x+Math.cos(a)*50,y:y+Math.sin(a)*32})}
    if(r()<0.4){const a=r()*6.28;c.objs.push({t:'fire',x:x+Math.cos(a)*58,y:y+Math.sin(a)*36})}
    camps.push(c)}
  blocked=new Uint8Array(MW*MH);calcBlocked();
  items=[];cells=[];for(let i=0;i<MW*MH;i++)cells.push([]);
  const gauss=()=>(r()+r()+r()-1.5)/1.5;let guard=0;const NI=hofOn()?0:ui.tut?90:O.n1||(ui.hard?HARD_ITEMS:N_ITEMS),NC=hofOn()?0:ui.tut?4:O.n1?Math.round(O.n1*(O.cr||0.0325)):ui.hard?Math.round(HARD_ITEMS*0.0325):N_CRATES,NT=NI+NC;
  while(items.length<NT&&guard++<NT*40){
    let x,y;const crate=items.length>=NI,mode=crate||ui.tut?0:r();
    if(mode<0.66){const c=camps[r()*camps.length|0],a=r()*6.28,d=26+Math.abs(gauss())*(crate?30:52);x=c.x+Math.cos(a)*d*1.3;y=c.y+Math.sin(a)*d*0.85}
    else if(mode<0.84){if(r()<0.5){x=r()*FW();y=pathY(r()*2|0,x)+gauss()*28}else{y=r()*WH;x=pathX(r()*3|0,y)+gauss()*28}}
    else{x=r()*FW();y=r()*WH}
    if(x<10||y<12||x>FW()-10||y>WH-10||inYard(x,y)||inObs(x,y,8)||solid[((y/T)|0)*MW+((x/T)|0)])continue;
    if(foot.some(f=>Math.hypot(f.x-x,(f.y-y)*1.35)<f.r))continue;
    const t=r(),m=crate?3:t<MX[0]?0:t<MX[0]+MX[1]?1:2;
    const it={i:items.length,x,y,m,v:r()*4|0,rot:r()*12|0,alive:true,claimed:false,c:((y/T)|0)*MW+((x/T)|0)};
    items.push(it);cells[it.c].push(it)}
  ui.fT=items.length;if(ui.big&&!ui.tut)genBack(HUES,gauss);
  st.left=[0,0,0,0];items.forEach(it=>st.left[it.m]++);st.total=items.length;
  grid=new Array(MW*MH).fill(null);belts=[];blds=[];
  AUTO={k:'auto',x:1,y:25,w:2,h:3,q:[],acc:0,spin:0,bon:0,rr:0};placeB(AUTO);
  // Wertstoffhof (E-034 a): keine Lager, kein Pfand. Zwei Tore der Anlieferung stehen fest, das zweite oeffnet mit dem dritten Auftrag. Sie geben ihre Ladung wie ein Zwischenlager auf Baender ab.
  // Wertstoffhof (E-035 b): ein zentraler Haufen, auf den die Lkw abkippen, und links vier Endlager, je Stoffgruppe eins. Beides steht fest.
  pile=null;ends=[];site=null;if(hofOn()){pile={k:'pile',x:40,y:23,w:6,h:6,buf:[],paid:0,rr:0,inD:0};placeB(pile);[[1,9],[1,16],[1,33],[1,40]].forEach(([x,y],g)=>{const q={k:'end',g,x,y,w:3,h:3,n:0,bad:0,lt:-9,paid:0,rr:0,inD:0};ends.push(q);placeB(q)});placeSite()}
}
// Festivalplatz (G-02): steht im neuen Hof unten rechts. Ein Spielstand von vor Version 102 hat dort vielleicht schon gebaut: Dann sucht placeSite() den naechsten freien Platz, notfalls einen kleineren.
function dropSite(){if(!site)return;for(let j=0;j<site.h;j++)for(let i=0;i<site.w;i++)grid[(site.y+j)*MW+site.x+i]=null;blds.splice(blds.indexOf(site),1);site=null}
function placeSite(q){const X=64,Y=38,free=(x,y,w,h)=>{for(let j=-1;j<=h;j++)for(let i=-1;i<=w;i++){const a=x+i,b=y+j;if(a<0||b<0||a>=MW||b>=MH||grid[b*MW+a])return false}return true};
  if(!q)for(const [w,h] of [[12,9],[10,8],[8,7],[7,6]]){let bd=1e9;for(let y=1;y<MH-h;y++)for(let x=1;x<MW-w;x++){const d=Math.hypot(x-X,y-Y);if(d<bd&&!(y<30&&y+h>22&&x+w>46)&&free(x,y,w,h)){bd=d;q=[x,y,w,h]}}if(q)break}
  if(!q)return false;site={k:'site',x:q[0],y:q[1],w:q[2],h:q[3],lt:-9,paid:0,rr:0,inD:0};placeB(site);return true}
// Lange Partie (E-025 b): hinter dem vorderen Abschnitt liegt die Buehnenwiese. Eigene Zufallsfolge, damit vorn alles bleibt wie auf Schwer.
// Ihre Stuecke tragen z und liegen erst nach dem Oeffnen in cells: Bis dahin findet sie weder near() noch ein Helfer.
function genBack(HUES,gauss){const r=rng(WORLD_SEED+71+ui.seed*7919),x0=FW(),n0=camps.length;let tries=0;
  while(camps.length<n0+58&&tries++<30000){const x=x0+120+r()*(WW-x0-200),y=70+r()*(WH-140);if(pathDist(x,y)<56||inObs(x,y,78)||camps.some(c=>Math.hypot(c.x-x,c.y-y)<138))continue;
    const c={x,y,objs:[]},nt=1+(r()*2.4|0);for(let k=0;k<nt;k++){const a=r()*6.28,d=k?34+r()*12:0,o={t:'tent',x:x+Math.cos(a)*d*1.3,y:y+Math.sin(a)*d*0.8,col:HUES[r()*HUES.length|0],s:0.85+r()*0.3,flip:r()<0.5};c.objs.push(o);foot.push({x:o.x,y:o.y-7*o.s,r:25*o.s,o})}
    if(r()<0.5){const a=r()*6.28,o={t:'pav',x:x+Math.cos(a)*52,y:y+Math.sin(a)*34,col:r()<0.5?'#f1efe6':'#3c78b4'};c.objs.push(o);foot.push({x:o.x,y:o.y-8,r:24,o})}
    const nc=1+(r()*3|0);for(let k=0;k<nc;k++){const a=r()*6.28;c.objs.push({t:'chair',x:x+Math.cos(a)*(40+r()*18),y:y+Math.sin(a)*(26+r()*12),col:HUES[r()*HUES.length|0],flip:r()<0.5})}
    if(r()<0.45){const a=r()*6.28;c.objs.push({t:'grill',x:x+Math.cos(a)*50,y:y+Math.sin(a)*32})}camps.push(c)}
  const B=camps.slice(n0),NI=BACK_ITEMS,NT=NI+Math.round(NI*0.0325),i0=items.length;let guard=0;
  while(items.length<i0+NT&&guard++<NT*40){let x,y;const crate=items.length>=i0+NI,mode=crate?0:r();
    if(mode<0.66){const c=B[r()*B.length|0],a=r()*6.28,d=26+Math.abs(gauss())*(crate?30:56);x=c.x+Math.cos(a)*d*1.3;y=c.y+Math.sin(a)*d*0.85}
    else if(mode<0.84){if(r()<0.5){x=x0+r()*(WW-x0);y=pathY(r()*2|0,x)+gauss()*28}else{y=r()*WH;x=pathX(3,y)+gauss()*28}}else{x=x0+r()*(WW-x0);y=r()*WH}
    if(x<x0+40||y<12||x>WW-10||y>WH-10||solid[((y/T)|0)*MW+((x/T)|0)]||inObs(x,y,8))continue;if(foot.some(f=>Math.hypot(f.x-x,(f.y-y)*1.35)<f.r))continue;
    const t=r(),m=crate?3:t<0.45?0:t<0.75?1:2;items.push({i:items.length,x,y,m,v:r()*4|0,rot:r()*12|0,alive:true,claimed:false,z:1,c:((y/T)|0)*MW+((x/T)|0)})}}
// Der Bauzaun geht auf: Die Stuecke hinten werden auffindbar, die Felder frei.
function openBack(){if(st.o2)return;st.o2=true;for(const it of items)if(it.z&&it.alive)cells[it.c].push(it);calcBlocked()}
function frontDone(){let n=0;for(let i=0;i<ui.fT;i++)if(items[i].alive)n++;return ui.fT?1-n/ui.fT:0}
// Zelte und Pavillons sperren Felder. Abgebaute (o.gone) sperren nichts mehr.
const covers=(f,tx,ty)=>Math.hypot(tx*T+16-f.x,(ty*T+16-f.y)*1.2)<f.r*0.95;
function calcBlocked(){const lk=locked();blocked.set(solid);if(locked())for(let ty=0;ty<MH;ty++)for(let tx=FRONT_W;tx<MW;tx++)blocked[ty*MW+tx]=1; // hinter dem Bauzaun ist alles gesperrt: kein Bauen, kein Weg
  for(const f of foot){if(f.o.gone)continue;const x0=Math.max(0,((f.x-f.r)/T)|0),x1=Math.min(MW-1,((f.x+f.r)/T)|0),y0=Math.max(0,((f.y-f.r)/T)|0),y1=Math.min(MH-1,((f.y+f.r)/T)|0);
    for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(covers(f,tx,ty))blocked[ty*MW+tx]=1}}
const shut=x=>locked()&&x>=FRONT_W*T;
// Trifft das Feld ein Zelt? Gilt fuer gesperrte Felder und fuer Felder unter dem gezeichneten Zelt, das hoeher ragt als sein Fussabdruck.
function tentAt(tx,ty){if(shut(tx*T))return null;let best=null,bd=1e9;const px=tx*T+16,py=ty*T+16;for(const f of foot){if(f.o.gone)continue;const dx=px-f.x,dy=py-f.y;if(!covers(f,tx,ty)&&!(Math.abs(dx)<30&&dy>-36&&dy<18))continue;const d=Math.hypot(dx,dy+8);if(d<bd){bd=d;best=f}}return best}
function tentTiles(f){const r=[];const x0=Math.max(0,((f.x-f.r)/T)|0),x1=Math.min(MW-1,((f.x+f.r)/T)|0),y0=Math.max(0,((f.y-f.r)/T)|0),y1=Math.min(MH-1,((f.y+f.r)/T)|0);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++)if(covers(f,tx,ty))r.push(ty*MW+tx);return r}
function setTentGone(f,gone){f.o.gone=gone;if(gone){ui.falls.push({o:f.o,t:performance.now()});if(ui.falls.length>30)ui.falls.shift()}else ui.falls=ui.falls.filter(e=>e.o!==f.o); // die Grafik laesst das Zelt zusammenfallen
  calcBlocked();const c=camps.find(q=>q.objs.includes(f.o)),R=c?{x:Math.floor((c.x-108)/4)*4,y:Math.floor((c.y-92)/4)*4,w:216,h:184}:{x:Math.floor((f.x-60)/4)*4,y:Math.floor((f.y-52)/4)*4,w:120,h:92}; // das ganze Lager: mit dem letzten Zelt verschwinden auch Stuehle, Grill und Feuerstelle
  ui.groundDirty=ui.groundDirty?true:R} // Vielfache von 4: bei Ebenenfaktor 1,25 liegen die Kanten auf ganzen Pixeln
// Zelte fuer den Abbautrupp (E-019): wie viele stehen noch, und das naechste freie im Umkreis R um cx,cy
function tentsLeft(){let n=0;for(const f of foot)if(!f.o.gone)n++;return n}
function nearTent(x,y,cx,cy,R){let best=null,bd=1e9;for(const f of foot){if(f.o.gone||f.cl||shut(f.x)||Math.hypot(f.x-cx,f.y-cy)>R)continue;const d=Math.hypot(f.x-x,f.y-y);if(d<bd){bd=d;best=f}}return best}
function goneTents(){const r=[];foot.forEach((f,i)=>{if(f.o.gone)r.push(i)});return r}
function loadTents(list){for(const i of list||[])if(foot[i])foot[i].o.gone=true;calcBlocked()}
function near(x,y,R,fn){const x0=Math.max(0,((x-R)/T)|0),x1=Math.min(MW-1,((x+R)/T)|0),y0=Math.max(0,((y-R)/T)|0),y1=Math.min(MH-1,((y+R)/T)|0);
  for(let gy=y0;gy<=y1;gy++)for(let gx=x0;gx<=x1;gx++){const c=cells[gy*MW+gx];for(let k=c.length-1;k>=0;k--){const it=c[k];if(Math.hypot(it.x-x,it.y-y)<=R)fn(it)}}}
function nearestIn(px,py,cx,cy,R){let best=null,bd=1e9;near(cx,cy,R,it=>{if(it.claimed)return;const d=Math.hypot(it.x-px,it.y-py);if(d<bd){bd=d;best=it}});return best}
// Wege um Zelte: Sichtlinie in Schritten von 6 px, 12 px breit, damit Figuren keine Zeltecken schneiden.
// Das eigene Feld und das Zielfeld zaehlen nicht als Hindernis, die Breite gilt nicht direkt an Start und Ziel.
function los(ax,ay,bx,by){const d=Math.hypot(bx-ax,by-ay);if(d<1)return true;const n=Math.ceil(d/6),ta=((ay/T)|0)*MW+((ax/T)|0),tb=((by/T)|0)*MW+((bx/T)|0),ox=-(by-ay)/d*6,oy=(bx-ax)/d*6;
  const hit=(x,y)=>{if(x<0||y<0||x>=WW||y>=WH)return false;const q=((y/T)|0)*MW+((x/T)|0);return blocked[q]&&q!==ta&&q!==tb};
  for(let i=1;i<n;i++){const k=i/n,x=ax+(bx-ax)*k,y=ay+(by-ay)*k;if(hit(x,y))return false;if(k*d>14&&(1-k)*d>14&&(hit(x+ox,y+oy)||hit(x-ox,y-oy)))return false}return true}
// A* ueber die Felder, acht Richtungen, diagonal nur ohne Ecken zu schneiden. Liefert Feldmitten ohne das Startfeld.
// Ist das Ziel nicht erreichbar (mitten im Zelt), endet der Weg am naechsten erreichbaren Feld.
const pG=new Float32Array(MAXC),pF=new Int32Array(MAXC),pS=new Uint32Array(MAXC);let pStamp=0;
function findPath(ax,ay,bx,by){const cl=(v,m)=>v<0?0:v>=m?m-1:v,sx=cl((ax/T)|0,MW),sy=cl((ay/T)|0,MH),gx=cl((bx/T)|0,MW),gy=cl((by/T)|0,MH),s=sy*MW+sx,g=gy*MW+gx;if(s===g)return[];
  pStamp++;const heap=[],hv=[],h=q=>{const dx=Math.abs(q%MW-gx),dy=Math.abs(((q/MW)|0)-gy);return Math.max(dx,dy)+0.414*Math.min(dx,dy)};
  const push=(q,f)=>{let i=heap.length;heap.push(q);hv.push(f);while(i>0){const p=(i-1)>>1;if(hv[p]<=f)break;heap[i]=heap[p];hv[i]=hv[p];i=p}heap[i]=q;hv[i]=f};
  const popMin=()=>{const q=heap[0],lq=heap.pop(),lf=hv.pop(),n=heap.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&hv[c+1]<hv[c])c++;if(hv[c]>=lf)break;heap[i]=heap[c];hv[i]=hv[c];i=c}heap[i]=lq;hv[i]=lf}return q};
  const free=q=>!blocked[q]||q===g;pG[s]=0;pF[s]=-1;pS[s]=pStamp;push(s,h(s));let best=s,bh=h(s),n=0,found=false;
  while(heap.length&&n++<3000){const q=popMin();if(q===g){found=true;break}const hq=h(q);if(hq<bh){bh=hq;best=q}const x=q%MW,y=(q/MW)|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const m=ny*MW+nx;if(!free(m))continue;
      if(dx&&dy&&(blocked[y*MW+nx]||blocked[ny*MW+x]))continue;const c=pG[q]+(dx&&dy?1.414:1);if(pS[m]===pStamp&&pG[m]<=c)continue;pS[m]=pStamp;pG[m]=c;pF[m]=q;push(m,c+h(m))}}
  const pts=[];for(let q=found?g:best;q!==s&&q>=0;q=pF[q])pts.push({x:(q%MW)*T+16,y:((q/MW)|0)*T+16});pts.reverse();if(found&&pts.length)pts[pts.length-1]={x:bx,y:by};return pts}
// Nachschub fuer das Tutorial: n Stueck der Sorte m rund um das Lager der Uebungswiese. Die Grafik baut danach die Pfandebene neu.
function addItems(n,m){const r=rng(777+items.length);let k=0,g=0;while(k<n&&g++<n*40){const a=r()*6.28,d=40+r()*90,x=660+Math.cos(a)*d*1.3,y=850+Math.sin(a)*d*0.85,c=((y/T)|0)*MW+((x/T)|0);if(grid[c]||blocked[c])continue;
    const it={i:items.length,x,y,m,v:r()*4|0,rot:r()*12|0,alive:true,claimed:false,c};items.push(it);cells[c].push(it);st.left[m]++;st.total++;k++}}
function removeItem(it){if(!it.alive)return;it.alive=false;const c=cells[it.c];c.splice(c.indexOf(it),1);st.left[it.m]--;eraseItem(it)}

export {seaOn,seaY,site,placeSite,dropSite,pile,ends,genObs,FW,frontDone,nPX,openBack,shut,addItems,obsList,solid,AUTO,belts,blds,blocked,camps,cells,foot,nearTent,tentsLeft,findPath,genWorld,los,goneTents,grid,loadTents,setTentGone,tentAt,tentTiles,items,near,nearestIn,pathDist,pathX,pathY,removeItem};
