// Montagmorgen: Bauen
// Bauen, Abriss, Verbesserungen, Speichern und Laden.
import {TY,UF_N,BT,DX,DY,GOALS,MH,MORE,MW,SAVE_KEY,T,TENT_COST,UPS,WIDE_COST,WORLD_SEED,euro} from './konstanten.js';
import {eqOn,hofOn,saveKey,cam,isOpen,isSt,st,toast,ui,upPrice} from './zustand.js';
import {site,placeSite,dropSite,pile,ends,openBack,AUTO,belts,blds,blocked,cells,goneTents,grid,items,loadTents,setTentGone,tentAt,tentTiles} from './welt.js';
import {away,ufPair,msg,pop,straightOut} from './logik.js';
import {sfx} from './ton.js';

// add: so viele zusaetzliche derselben Art schon mitgerechnet (Kopieren kauft mehrere auf einmal)
function price(k,add=0){const n=blds.filter(b=>b.k===k).length+add;if(k==='station')return Math.round(1500*Math.pow(1.12,n)/10)*10;
  if(k==='ab')return Math.round(BT.ab.cost*Math.pow(1.2,n)/10)*10;
  if(k==='gr')return Math.round(BT.gr.cost*Math.pow(1.6,n)/10)*10; // jeder weitere Greifer kostet deutlich mehr: Die Zufuhr ist die Stellschraube des Hofs
  if(BT[k].inp)return Math.round(BT[k].cost*Math.pow(MORE,n)*(eqOn('lehre')?0.85:1)/10)*10;return BT[k].cost}
function freeTile(x,y){if(x<0||y<0||x>=MW||y>=MH)return false;const i=y*MW+x;return!grid[i]&&!blocked[i]&&!cells[i].length}
function canBuild(x,y,w,h){for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!freeTile(x+i,y+j))return false;return true}
function placeB(b){for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++)grid[(b.y+j)*MW+b.x+i]=b;blds.push(b);ui.topoDirty=ui.orderDirty=true}
function mkB(k,x,y,paid){const D=BT[k],b={k,x,y,w:D.w,h:D.h,paid,rr:0,inD:0};
  if(k==='cross'){b.it=[-1,-1];b.dr=[0,1];b.wt=[0,0]}
  else if(k==='split'||k==='sort'){b.item=-1;b.wait=0;b.dir=ui.rot;b.filter=hofOn()?100:0;b.from=0}
  else if(k==='uf'){b.dir=ui.rot;b.q=[];b.en=false;b.pt=null}
  else if(k==='station'||k==='ab'){b.buf=[];b.cool=0;b.helpers=[];b.empty=false}
  else if(k==='gr'){b.buf=[];b.cool=0;b.gt=0;b.sw=-9;b.sm=0}
  else if(k==='lager'){b.buf=[];b.cool=0} // Zwischenlager (E-028 a): Warteschlange, vorn kommt zuerst heraus
  else{b.buf={};for(const t in D.inp)b.buf[t]=0;b.out=0;b.t=-1;b.anim=0;b.made=0;if(k==='ent'){b.oq=[];b.ow=0;b.cool=0;b.ut=7}}
  return b}
function build(k,x,y){const D=BT[k],p=price(k),mx=(x+D.w/2)*T,my=y*T-4;if(!canBuild(x,y,D.w,D.h)){msg(blockReason(x,y,D.w,D.h),mx,my);return null}if(st.money<p){msg('Zu wenig Geld',mx,my);return null}
  st.money-=p;const b=mkB(k,x,y,p);placeB(b);rec({t:'add',o:b});sfx('build',(x+D.w/2)*T,(y+D.h/2)*T);return b}
function blockReason(x,y,w,h,ign){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=MW||Y>=MH)return'Außerhalb';const q=Y*MW+X;if(grid[q]&&grid[q]!==ign)return'Belegt';if(blocked[q])return'Hier steht ein Zelt';if(cells[q].length)return'Erst sauber machen'}return''}
function setBelt(x,y,d){if(x<0||y<0||x>=MW||y>=MH)return false;const o=grid[y*MW+x];if(o){if(o.k==='belt'&&o.dir!==d){rec({t:'dir',o,d:o.dir});o.dir=d;ui.topoDirty=ui.orderDirty=true}return o.k==='belt'}
  if(!freeTile(x,y)){msg(blockReason(x,y,1,1),x*T+16,y*T-4);return false}if(st.money<50){msg('Zu wenig Geld',x*T+16,y*T-4);return false}
  st.money-=50;const t={k:'belt',x,y,dir:d,item:-1,prog:0,from:d,feed:[d]};grid[y*MW+x]=t;belts.push(t);ui.topoDirty=ui.orderDirty=true;rec({t:'add',o:t});sfx('belt',x*T+16,y*T+16);return true}
// Doppelband (E-015): gibt einem vorhandenen Bandfeld eine zweite Spur. Gleiches Tempo, doppelte Menge.
function widen(x,y,quiet){if(x<0||y<0||x>=MW||y>=MH)return false;const o=grid[y*MW+x];if(!o||o.k!=='belt'){if(!quiet)msg('Erst ein Band legen, dann verbreitern',x*T+16,y*T-4);return false}if(o.b)return false;
  if(st.money<WIDE_COST){if(!quiet)msg('Zu wenig Geld',x*T+16,y*T-4);return false}st.money-=WIDE_COST;o.b={item:-1,prog:0,from:o.dir};rec({t:'wide',o});sfx('belt',x*T+16,y*T+16);return true}
// Zelt oder Pavillon abbauen: kostet TENT_COST, keine Erstattung, gibt die Felder frei. Nur beim Antippen, nicht beim Ziehen.
function removeTent(f,x,y){if(st.money<TENT_COST){msg('Abbauen kostet '+euro(TENT_COST),x*T+16,y*T-4);return false}st.money-=TENT_COST;setTentGone(f,true);sfx('tent',f.x,f.y);pop(f.x,f.y-20,'−'+euro(TENT_COST),'#ff9a7a');rec({t:'tent',o:f});return true}
// Was ein Bauteil gerade traegt, wandert beim Abriss in die Tuete der Spielfigur (auch ueber ihr Fassungsvermoegen). Nichts geht verloren.
function unloadTo(o,bag){const n0=bag.length;
  if(o.k==='belt'||o.k==='split'||o.k==='sort'){if(o.item>=0){bag.push(o.item);o.item=-1}if(o.b&&o.b.item>=0){bag.push(o.b.item);o.b.item=-1}}
  else if(o.k==='uf'){for(const q of o.q)bag.push(q.ty);o.q.length=0}
  else if(o.k==='cross'){for(let a=0;a<2;a++)if(o.it[a]>=0){bag.push(o.it[a]);o.it[a]=-1}}
  else if(isSt(o)){for(const m of o.buf)bag.push(m);o.buf.length=0;for(const h of o.helpers){for(const m of h.load)bag.push(m);h.load.length=0}}
  else if(o.k==='lager'||o.k==='gr'){for(const m of o.buf)bag.push(m);o.buf.length=0}
  else if(o.k==='ent'){if(o.t>=0){bag.push(o.ut);o.t=-1}for(const k in o.buf){for(let i=0;i<o.buf[k];i++)bag.push(+k);o.buf[k]=0}for(const m of o.oq)bag.push(m);o.oq.length=0}
  else if(BT[o.k].inp){const R=BT[o.k];if(o.t>=0){if(R.any){const u=o.ut!=null&&R.inp[o.ut]!=null?o.ut:Object.keys(R.inp)[0];o.buf[u]+=R.inp[u]}else for(const k in R.inp)o.buf[k]+=R.inp[k];o.t=-1}for(const k in o.buf){for(let i=0;i<o.buf[k];i++)bag.push(+k);o.buf[k]=0}for(let i=0;i<o.out;i++)bag.push(R.out);o.out=0}
  return bag.length-n0}
const fixB=o=>o.k==='auto'||o.k==='pile'||o.k==='end'||o.k==='site'; // steht fest: nicht abreissen, nicht versetzen, nicht speichern
function demolish(x,y,noTent){if(x<0||y<0||x>=MW||y>=MH)return;const o=grid[y*MW+x];if(!o){const f=noTent?null:tentAt(x,y);if(f)removeTent(f,x,y);return}if(fixB(o))return;
  sfx('demo',x*T+16,y*T+16);const got=unloadTo(o,hofOn()?pile.buf:st.player.bag);if(got)pop(x*T+16,y*T-6,'+'+got+(hofOn()?' zurück auf den Haufen':' in die Tüte'),'#cfe8ff'); // im Hof gibt es keine Tuete: Ware geht zurueck auf den Haufen
  if(o.k==='belt'){grid[y*MW+x]=null;belts.splice(belts.indexOf(o),1);st.money+=50+(o.b?WIDE_COST:0)}
  else{for(let j=0;j<o.h;j++)for(let i=0;i<o.w;i++)grid[(o.y+j)*MW+o.x+i]=null;blds.splice(blds.indexOf(o),1);st.money+=o.paid;
    if(isSt(o))for(const h of o.helpers)if(h.target)h.target.claimed=h.target.cl=false}
  if(ui.sel===o)ui.sel=null;if(ui.move===o)ui.move=null;ui.topoDirty=ui.orderDirty=true;rec({t:'del',o})}
// Rueckgaengig: Ein Schritt sammelt alles, was eine Geste gebaut, gedreht, abgerissen oder versetzt hat.
// Ohne offenen Schritt (Knopf im Panel, Skript ueber __G) ist jede Aenderung ein eigener Schritt.
function pushStep(s){ui.undo.push(s);if(ui.undo.length>40)ui.undo.shift()}
function stepEnd(){const s=ui.step;ui.step=null;if(s&&s.length)pushStep(s)}
function stepBegin(){stepEnd();ui.step=[]}
function rec(e){if(ui.undoing)return;if(ui.step)ui.step.push(e);else pushStep([e])}
function restore(o){const px=(o.x+(o.w||1)/2)*T,py=o.y*T-4;
  if(o.k==='belt'){if(!freeTile(o.x,o.y)){msg('Platz ist nicht mehr frei',px,py);return}{const c=50+(o.b?WIDE_COST:0);if(st.money<c){msg('Zu wenig Geld',px,py);return}st.money-=c}grid[o.y*MW+o.x]=o;belts.push(o);ui.topoDirty=ui.orderDirty=true;return}
  if(!canBuild(o.x,o.y,o.w,o.h)){msg('Platz ist nicht mehr frei',px,py);return}if(st.money<o.paid){msg('Zu wenig Geld',px,py);return}
  st.money-=o.paid;if(isSt(o))for(const h of o.helpers){h.target=null;if(h.state==='walk'||h.state==='pick')h.state='seek'}placeB(o)}
function undo(){stepEnd();const s=ui.undo.pop();if(!s)return false;ui.undoing=true;
  for(let i=s.length-1;i>=0;i--){const e=s[i],o=e.o;
    if(e.t==='tent'){if(tentTiles(o).some(q=>grid[q]))msg('Platz ist nicht mehr frei',o.x,o.y-20);else{setTentGone(o,false);st.money+=TENT_COST}continue}
    const here=grid[o.y*MW+o.x]===o;
    if(e.t==='add'){if(here)demolish(o.x,o.y)}else if(e.t==='dir'){if(here){o.dir=e.d;ui.topoDirty=ui.orderDirty=true}}else if(e.t==='del'){if(!here)restore(o)}else if(e.t==='wide'){if(here&&o.b){if(o.b.item>=0)st.player.bag.push(o.b.item);delete o.b;st.money+=WIDE_COST}}else if(e.t==='move'){if(here)moveB(o,e.x,e.y)}}
  ui.undoing=false;return true}
// Versetzen: Gebaeude behaelt Inhalt und Einstellungen, kostet nichts. Baender und die Annahme lassen sich nicht versetzen.
// Sortierer und Verteiler duerfen beim Versetzen auch auf ein Bandfeld, wie beim Bauen (beltSwap): Das Band wird erstattet.
const onBelt=(b,x,y)=>(b.k==='sort'||b.k==='split')&&x>=0&&y>=0&&x<MW&&y<MH&&!!grid[y*MW+x]&&grid[y*MW+x].k==='belt';
function canMove(b,x,y){return b.k!=='belt'&&!fixB(b)&&(blockReason(x,y,b.w,b.h,b)===''||onBelt(b,x,y))}
function moveB(b,x,y){if(!canMove(b,x,y))return false;for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++)grid[(b.y+j)*MW+b.x+i]=null;b.x=x;b.y=y;b.inD=0;
  for(let j=0;j<b.h;j++)for(let i=0;i<b.w;i++)grid[(y+j)*MW+x+i]=b;ui.topoDirty=ui.orderDirty=true;return true}
function moveTo(b,x,y){const ox=b.x,oy=b.y;if(ox===x&&oy===y)return false;const swap=onBelt(b,x,y),own=swap&&!ui.step;let it=-1,d=0;
  if(swap){const o=grid[y*MW+x];d=o.dir;if(b.item<0&&o.item>=0){it=o.item;o.item=-1}if(own)stepBegin();demolish(x,y,true)} // ein Stueck auf dem Band faehrt im Bauteil weiter
  if(!moveB(b,x,y)){msg(blockReason(x,y,b.w,b.h,b)||'Lässt sich nicht versetzen',(x+b.w/2)*T,y*T-4);if(own)stepEnd();return false}if(it>=0){b.item=it;b.from=d;b.wait=0.15}rec({t:'move',o:b,x:ox,y:oy});if(own)stepEnd();sfx('build',(x+b.w/2)*T,(y+b.h/2)*T);return true}
// Ersetzt ein Bandfeld durch eine Kreuzung. Das Band laeuft geradeaus durch, ein Stueck darauf faehrt mit.
function crossOver(x,y){const o=grid[y*MW+x];if(!o||o.k!=='belt')return null;if(st.money<BT.cross.cost-50){msg('Zu wenig Geld',x*T+16,y*T-4);return null}
  const own=!ui.step,it=o.item,d=o.dir;o.item=-1;if(own)stepBegin();demolish(x,y);const b=build('cross',x,y);if(b){b.dr[d%2]=d;if(it>=0){b.it[d%2]=it;b.wt[d%2]=0.15}}if(own)stepEnd();return b}
// Setzt einen Verteiler oder Sortierer direkt auf ein Bandfeld: Das Band wird erstattet, ein Stueck darauf wandert ins neue Bauteil.
function beltSwap(k,x,y){const o=grid[y*MW+x];if(!o||o.k!=='belt')return null;if(st.money<BT[k].cost-50){msg('Zu wenig Geld',x*T+16,y*T-4);return null}
  const own=!ui.step,it=o.item,d=o.dir;o.item=-1;if(own)stepBegin();demolish(x,y);const b=build(k,x,y);if(b&&k==='uf'){b.dir=d;ui.orderDirty=true;if(it>=0)pile.buf.push(it)}else if(b&&it>=0){b.item=it;b.from=d;b.wait=0.15}if(own)stepEnd();return b}
// Ein Band laesst sich queren, wenn der neue Weg rechtwinklig kommt und das Band dort gerade laeuft (kein Knick, kein seitlicher Zulauf).
function straightBelt(o,d){return!!o&&o.k==='belt'&&o.dir%2!==d%2&&o.feed.every(f=>f===o.dir)}
function toggleCross(){ui.planCross=!ui.planCross;const p=ui.plan;if(p)ui.plan=planBelt(p.ax,p.ay,p.bx,p.by)}
// Bandplaner. Ein Ende ist ein freies Feld, ein Band oder ein Gebaeude. planEnds liefert die moeglichen ersten bzw. letzten
// Bandfelder, d ist die dort erzwungene Bandrichtung (-1 = frei). An Gebaeuden schliessen Baender nur im rechten Winkel an.
function planEnds(x,y,start){if(x<0||y<0||x>=MW||y>=MH)return[];const o=grid[y*MW+x],r=[];
  if(!o){if(freeTile(x,y))r.push({x,y,d:-1});return r}
  if(o.k==='belt'){if(start){const nx=x+DX[o.dir],ny=y+DY[o.dir];if(freeTile(nx,ny))r.push({x:nx,y:ny,d:-1})}
    else for(let d=0;d<4;d++){if(d===(o.dir+2)%4)continue;const nx=x-DX[d],ny=y-DY[d];if(freeTile(nx,ny))r.push({x:nx,y:ny,d})}return r}
  if(start&&fixB(o))return r;
  for(let d=0;d<4;d++){if(o.k==='uf'&&d!==(start?o.dir:(o.dir+2)%4))continue;const n=d%2?o.w:o.h;for(let k=0;k<n;k++){const nx=d===0?o.x+o.w:d===2?o.x-1:o.x+k,ny=d===1?o.y+o.h:d===3?o.y-1:o.y+k;
    if(freeTile(nx,ny))r.push({x:nx,y:ny,d:start?d:(d+2)%4})}}return r}
// Kuerzester freier Weg, bei gleicher Laenge der mit den wenigsten Knicken. Zustand = Feld*9+h:
// h 0..3 Fahrtrichtung, 4..7 erzwungener naechster Schritt (Ausgang eines Gebaeudes oder Feld auf einer Kreuzung), 8 freier Start.
// Mit ui.planCross darf der Weg gerade Baender rechtwinklig queren. Eine Kreuzung zaehlt wie sieben Bandfelder, so viel kostet sie mehr.
function planBelt(ax,ay,bx,by){if(ui.topoDirty)topo();const S=planEnds(ax,ay,true),G=planEnds(bx,by,false);if(!S.length||!G.length)return null;
  const goal=new Map();for(const g of G){const i=g.y*MW+g.x;if(!goal.has(i))goal.set(i,[]);goal.get(i).push(g.d)}
  const dist=new Float64Array(MW*MH*9).fill(1e18),par=new Int32Array(MW*MH*9).fill(-1),hc=[],hn=[];
  const put=(n,c)=>{let i=hc.length;hc.push(c);hn.push(n);while(i>0){const p=(i-1)>>1;if(hc[p]<=c)break;hc[i]=hc[p];hn[i]=hn[p];i=p}hc[i]=c;hn[i]=n};
  const take=()=>{const n=hn[0],c=hc.pop(),m=hn.pop(),L=hc.length;if(L){let i=0;for(;;){let k=2*i+1;if(k>=L)break;if(k+1<L&&hc[k+1]<hc[k])k++;if(hc[k]>=c)break;hc[i]=hc[k];hn[i]=hn[k];i=k}hc[i]=c;hn[i]=m}return n};
  for(const s of S){const n=(s.y*MW+s.x)*9+(s.d<0?8:4+s.d);dist[n]=0;put(n,0)}
  let end=-1,endDir=-1,best=1e18;
  while(hc.length){const c=hc[0],n=take();if(c>dist[n])continue;if(c>=best)break;const i=(n/9)|0,h=n%9,x=i%MW,y=(i/MW)|0,gs=goal.get(i);
    if(gs)for(const e of gs){let ok=true,extra=0,dir=e;if(e<0)dir=h<4?h:h<8?h-4:ui.rot;else if(h<4){if(e===(h+2)%4)ok=false;else if(e!==h)extra=1}else if(h<8&&e!==h-4)ok=false;
      if(ok&&c+extra<best){best=c+extra;end=n;endDir=dir}}
    for(let d=0;d<4;d++){if(h<4&&d===(h+2)%4)continue;if(h>=4&&h<8&&d!==h-4)continue;const nx=x+DX[d],ny=y+DY[d],tn=h<4&&d!==h?1:0;let m,nc;
      if(freeTile(nx,ny)){m=(ny*MW+nx)*9+d;nc=c+1000+tn}else if(ui.planCross&&isOpen('cross')&&nx>=0&&ny>=0&&nx<MW&&ny<MH&&straightBelt(grid[ny*MW+nx],d)){m=(ny*MW+nx)*9+4+d;nc=c+7000+tn}else continue;
      if(nc<dist[m]){dist[m]=nc;par[m]=n;put(m,nc)}}}
  if(end<0)return null;const path=[];for(let n=end,d=endDir;n>=0;){const i=(n/9)|0,h=n%9;path.push({x:i%MW,y:(i/MW)|0,d,cross:!!grid[i]});d=h<4?h:h-4;n=par[n]}
  path.reverse();const crosses=path.filter(t=>t.cross).length;return{ax,ay,bx,by,path,crosses,cost:(path.length-crosses)*50+crosses*(BT.cross.cost-50)}}
// Baut den Vorschlag als einen Rueckgaengig-Schritt. 'stale' heisst: Ein Feld des Wegs ist inzwischen belegt.
function buildPlan(p){const e=p.path[p.path.length-1];if(ui.topoDirty)topo();if(!p.path.every(t=>t.cross?straightBelt(grid[t.y*MW+t.x],t.d):freeTile(t.x,t.y)))return'stale';if(st.money<p.cost){msg('Zu wenig Geld',e.x*T+16,e.y*T-4);return'money'}
  stepBegin();for(const t of p.path){if(t.cross)crossOver(t.x,t.y);else setBelt(t.x,t.y,t.d)}stepEnd();return'ok'}
function confirmPlan(){const p=ui.plan;if(!p)return;const r=buildPlan(p);if(r==='ok'){ui.plan=null;ui.planA=null}
  else if(r==='stale'){ui.plan=planBelt(p.ax,p.ay,p.bx,p.by);msg(ui.plan?'Weg neu berechnet':'Kein freier Weg mehr',p.bx*T+16,p.by*T-4)}}
// Kreuzung, die seitlich in ein Band muendet (Version 74): Fuehrt auf ihrer Achse etwas in Richtung d hinein, bekommt das Band dahinter einen Zulauf gezeichnet, sonst sah die Kurve unter der Bruecke abgeschnitten aus.
function crossIn(o,d){const x=o.x-DX[d],y=o.y-DY[d];if(x<0||y<0||x>=MW||y>=MH)return false;const n=grid[y*MW+x];return!!(n&&((n.k==='belt'&&n.dir===d)||n.k==='cross'||n.k==='split'||n.k==='sort'||isSt(n)))}
// Unterfuehrung in einem Zug: vom Eingang zum Ausgang ziehen. Beide duerfen auf ein Bandfeld, dazwischen darf alles stehen.
function buildUf(ax,ay,bx,by){const dx=bx-ax,dy=by-ay,n=Math.abs(dx)+Math.abs(dy),d=dx>0?0:dx<0?2:dy>0?1:3,mx=bx*T+16,my=by*T-4;if((dx&&dy)||n<1||n>UF_N){msg('Gerade ziehen, höchstens '+UF_N+' Felder',mx,my);return false}
  const ok=(x,y)=>{const o=x>=0&&y>=0&&x<MW&&y<MH?grid[y*MW+x]:null;return o?o.k==='belt':freeTile(x,y)};if(!ok(ax,ay)||!ok(bx,by)){msg('Eingang oder Ausgang ist belegt',mx,my);return false}if(st.money<2*BT.uf.cost){msg('Zu wenig Geld',mx,my);return false}
  const own=!ui.step,r=ui.rot;ui.rot=d;if(own)stepBegin();for(const [x,y] of [[ax,ay],[bx,by]]){const o=grid[y*MW+x],b=o?beltSwap('uf',x,y):build('uf',x,y);if(b)b.dir=d}ui.rot=r;ui.topoDirty=ui.orderDirty=true;if(own)stepEnd();ufPair();return true}
function topo(){ui.topoDirty=false;ufPair();for(const t of belts){t.feed=[];for(let d=0;d<4;d++){if(d===(t.dir+2)%4)continue;const x=t.x-DX[d],y=t.y-DY[d];if(x<0||y<0||x>=MW||y>=MH)continue;const o=grid[y*MW+x];
      if(o&&((o.k==='belt'&&o.dir===d)||(o.k==='uf'&&o.pt&&!o.en&&o.dir===d)||(o.k!=='belt'&&o.k!=='uf'&&t.dir===d)||((o.k==='split'||o.k==='sort')&&t.dir%2!==d%2&&!(o.k==='sort'&&o.dir===d)&&!straightOut(o))||(o.k==='cross'&&t.dir!==d&&crossIn(o,d))))t.feed.push(d)}if(!t.feed.length)t.feed.push(t.dir)}}
function buyUp(i){const u=UPS[i],p=upPrice(u);if(st.up[u.k]>=u.max||st.money<p)return false;st.money-=p;st.up[u.k]++;sfx('buy');return true}
// Spielstand Version 2: merkt sich auch, was auf Baendern, in Sortierern, Verteilern, Kreuzungen, Maschinen und in der
// Warteschlange der Annahme liegt. Was Sammler gerade tragen, wird ins Lager ihrer Station gelegt. Version 1 laedt weiterhin.
function save(){if(ui.tut||ui.noSave)return;try{const bits=new Uint8Array(Math.ceil(items.length/8));items.forEach((it,i)=>{if(!it.alive)bits[i>>3]|=1<<(i&7)});let s='';for(let i=0;i<bits.length;i++)s+=String.fromCharCode(bits[i]);
  localStorage.setItem(saveKey(),JSON.stringify({v:2,hof:hofOn()?Object.assign({},st.hof,{sp:site?[site.x,site.y,site.w,site.h]:0,pb:pile.buf,eb:ends.map(q=>[q.n,q.bad])}):undefined,eq:st.eq||undefined,kb:st.kb||undefined,ws:ui.seed,seed:WORLD_SEED,n:items.length,money:st.money,earned:st.earned,t:st.t,up:st.up,sold:st.sold,ph:st.ph,viaBelt:st.viaBelt,rest:st.rest,px:st.player.x,py:st.player.y,bag:st.player.bag,dead:btoa(s),tents:goneTents(),o2:st.o2?1:0,
    auto:{q:AUTO.q,acc:AUTO.acc},belts:belts.map(t=>t.b?[t.x,t.y,t.dir,t.item,t.prog,t.from,[t.b.item,t.b.prog,t.b.from]]:[t.x,t.y,t.dir,t.item,t.prog,t.from]),
    blds:blds.filter(b=>!fixB(b)).map(b=>({uq:b.k==='uf'?b.q:undefined,off:b.off||undefined,oq:b.oq,ut:b.ut,k:b.k,x:b.x,y:b.y,dir:b.dir,filter:b.filter,paid:b.paid,buf:isSt(b)?b.buf.concat(...b.helpers.map(h=>h.load)):b.buf,out:b.out,made:b.made,t:b.t,item:b.item,from:b.from,it:b.it,dr:b.dr,ind:b.inD||undefined}))}))}catch(e){}}
function load(){try{const raw=localStorage.getItem(saveKey());if(!raw)return;const d=JSON.parse(raw);if(d.v!==1&&d.v!==2)return;if(d.seed!=null&&d.seed!==WORLD_SEED)return;if((d.ws||0)!==ui.seed)return;
  if((d.n==null?8260:d.n)!==items.length){toast('Die Wiese ist neu angelegt. Der alte Spielstand passt nicht mehr.');return}
  st.eq=d.eq||'';st.kb=d.kb||0;st.money=d.money;st.earned=d.earned;st.t=d.t;Object.assign(st.up,d.up);st.sold=d.sold;while(st.sold.length<TY.length)st.sold.push(0);if(d.hof&&hofOn()){st.hof=d.hof;pile.buf=d.hof.pb||[];ends.forEach((q,i)=>{const e=d.hof.eb&&d.hof.eb[i];if(e){q.n=e[0];q.bad=e[1]}});{const h=st.hof,D={id:h.lv+h.done,fo:{},fn:0,fd:0,et:0,lm:{}};for(const k in D)if(h[k]==null)h[k]=D[k];dropSite();const q=h.sp;delete h.sp;if(q)placeSite(q)}delete st.hof.pb;delete st.hof.eb}st.ph=d.ph==null?GOALS.length-1:d.ph;st.viaBelt=d.viaBelt||0;st.rest=d.rest||null;
  // Die Verbesserung der Annahme gibt es nicht mehr (die Annahme soll der Engpass bleiben). Bezahlte Stufen werden erstattet.
  {let r=0;for(const u of UPS)while(st.up[u.k]>u.max){st.up[u.k]--;r+=upPrice(u)}if(r){st.money+=r;toast('Gestrichene Stufen erstattet: '+euro(r))}}// E-015: Stufen ueber dem Hoechstwert zurueckzahlen
  if(st.up.auto){let r=0;for(let l=0;l<st.up.auto;l++)r+=Math.round(500*Math.pow(1.6,l)/10)*10;st.money+=r;toast('Ausbau der Annahme erstattet: '+euro(r))}delete st.up.auto;
  const p=st.player;p.x=p.tx=d.px;p.y=p.ty=d.py;p.bag=d.bag||[];
  loadTents(d.tents);const s=atob(d.dead);items.forEach((it,i)=>{if(s.charCodeAt(i>>3)&(1<<(i&7))){it.alive=false;if(!it.z||st.o2){const c=cells[it.c];c.splice(c.indexOf(it),1)}st.left[it.m]--}});if(d.o2)openBack(); // Stuecke hinter dem Bauzaun (z) liegen erst nach dem Oeffnen in cells
  if(d.auto){AUTO.q=d.auto.q||[];AUTO.acc=d.auto.acc||0}
  for(const t of d.belts){const o={k:'belt',x:t[0],y:t[1],dir:t[2],item:t[3]==null?-1:t[3],prog:t[4]||0,from:t[5]==null?t[2]:t[5],feed:[t[2]]};if(t[6])o.b={item:t[6][0],prog:t[6][1],from:t[6][2]};grid[o.y*MW+o.x]=o;belts.push(o)}
  for(const q of d.blds){const b=mkB(q.k,q.x,q.y,q.paid);if(q.ind)b.inD=q.ind;if(q.dir!=null)b.dir=q.dir;if(q.filter!=null)b.filter=q.filter;if(q.off)b.off=true;
    if(q.k==='station'||q.k==='ab'||q.k==='lager'||q.k==='gr')b.buf=q.buf||[];else if(q.k==='uf')b.q=q.uq||[];else if(q.k==='cross'){if(q.it)b.it=q.it;if(q.dr)b.dr=q.dr}
    else if(q.k==='split'||q.k==='sort'){if(q.item!=null&&q.item>=0){b.item=q.item;b.from=q.from||0;b.wait=0.15}}
    else if(BT[q.k].inp){Object.assign(b.buf,q.buf);b.out=q.out||0;b.made=q.made||0;if(q.t!=null)b.t=q.t;if(q.ut!=null)b.ut=q.ut;if(q.k==='ent')b.oq=q.oq||[]}placeB(b)}
  if(hofOn()&&!site)placeSite();ufPair();
  cam.x=p.x;cam.y=p.y}catch(e){}}

// Kopieren (G-04): copyRect nimmt alles auf, was ganz im Rechteck steht, pasteClip setzt es als einen Schritt woanders hin. Ware wird nicht kopiert, bezahlt wird der volle Preis.
function copyRect(ax,ay,bx,by){const x0=Math.max(0,Math.min(ax,bx)),x1=Math.min(MW-1,Math.max(ax,bx)),y0=Math.max(0,Math.min(ay,by)),y1=Math.min(MH-1,Math.max(ay,by)),L=[];
  for(const t of belts)if(t.x>=x0&&t.x<=x1&&t.y>=y0&&t.y<=y1)L.push({k:'belt',x:t.x,y:t.y,w:1,h:1,dir:t.dir,wide:!!t.b});
  for(const b of blds)if(!fixB(b)&&b.x>=x0&&b.y>=y0&&b.x+b.w-1<=x1&&b.y+b.h-1<=y1)L.push({k:b.k,x:b.x,y:b.y,w:b.w,h:b.h,dir:b.dir,filter:b.filter,off:!!b.off});
  if(!L.length)return null;const mx=Math.min(...L.map(q=>q.x)),my=Math.min(...L.map(q=>q.y));for(const q of L){q.x-=mx;q.y-=my}
  return{L,w:Math.max(...L.map(q=>q.x+q.w)),h:Math.max(...L.map(q=>q.y+q.h))}}
function turnClip(c){return{w:c.h,h:c.w,L:c.L.map(q=>({...q,x:c.h-q.y-q.h,y:q.x,w:q.h,h:q.w,dir:q.dir==null?q.dir:(q.dir+1)%4}))}}
function clipCost(c){const n={};let s=0;for(const q of c.L){if(q.k==='belt')s+=50+(q.wide?WIDE_COST:0);else{s+=price(q.k,n[q.k]||0);n[q.k]=(n[q.k]||0)+1}}return s}
const clipOk=(q,x,y)=>isOpen(q.k)&&(!q.wide||isOpen('wide'))&&canBuild(x+q.x,y+q.y,q.w,q.h);
function pasteClip(c,x,y){const mx=(x+c.w/2)*T,my=y*T-4,bad=c.L.find(q=>!clipOk(q,x,y));if(bad){msg(!isOpen(bad.k)?BT[bad.k].name+' ist noch gesperrt':'Passt hier nicht: '+(blockReason(x+bad.x,y+bad.y,bad.w,bad.h)||'gesperrt'),mx,my);return false}
  const p=clipCost(c);if(st.money<p){msg('Zu wenig Geld: '+euro(p)+' nötig',mx,my);return false}
  const own=!ui.step,r=ui.rot;if(own)stepBegin();for(const q of c.L){if(q.k==='belt'){setBelt(x+q.x,y+q.y,q.dir);if(q.wide)widen(x+q.x,y+q.y,true)}else{if(q.dir!=null)ui.rot=q.dir;const b=build(q.k,x+q.x,y+q.y);if(b){if(q.filter!=null)b.filter=q.filter;if(q.off)b.off=true}}}ui.rot=r;ui.topoDirty=ui.orderDirty=true;if(own)stepEnd();ui.cpN=Math.max(ui.cpN||0,c.L.length);pop(mx,my,'−'+euro(p),'#ffe27a',true);return true}
export {copyRect,turnClip,clipCost,clipOk,pasteClip,buildUf,fixB,beltSwap,build,buildPlan,buyUp,canBuild,canMove,confirmPlan,crossOver,toggleCross,planBelt,planEnds,demolish,freeTile,load,moveTo,placeB,price,rec,save,setBelt,stepBegin,stepEnd,topo,undo,widen};
