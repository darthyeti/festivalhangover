// Montagmorgen: Logik
// Spielregeln: Baender, Maschinen, Sammelstationen, Spielfigur. Zeichnet nichts.
import {FOR,KW_R,KW_F,UF_N,FEST_T,HOF_LV,HOF_OPEN,GRP,GRP_OF,fm,UNP,HOF_OUT,HOF_BAD,HOF_REST,GR_R,GR_CAP,HOF_FINE,HOF_LOAD,HOF_WAIT,OPEN2,JUNK,TENT_LOAD,TENT_TIME,AUTO_CAP,AUTO_RATE,BT,DX,DY,GOALS,MH,MW,OPEN,RAW,ST_CAP,T,TY,euro} from './konstanten.js';
import {ort,eqOn,goalN,openAt,fo,byIdea,pileMax,grRate,lagCap,swT,hofOn,abR,bspd,isSt,locked,st,stR,toast,ui} from './zustand.js';
import {sfx} from './ton.js';
import {site,placeSite,pile,ends,frontDone,openBack,AUTO,belts,blds,findPath,foot,grid,los,near,nearTent,nearestIn,removeItem,setTentGone,tentsLeft} from './welt.js';

function pop(x,y,txt,col,big){st.pops.push({x,y,txt,col:col||'#ffe27a',t:0,big:!!big})}
function msg(txt,x,y){if(st.t-st.lastMsg>1){st.lastMsg=st.t;if(txt!=='Tüte voll')sfx('err');st.pops.push({x:x==null?st.player.x:x,y:y==null?st.player.y-34:y,txt,col:'#ff9a7a',t:0})}}
function pay(c,x,y,col,big){ui.busyT=st.t;st.money+=c;st.earned+=c;if(x!=null)pop(x,y,'+'+euro(c),col,big)}
function fly(ty,x0,y0,x1,y1,d){st.fly.push({ty,x0,y0,x1,y1,t:0,d:d||0.3,rot:Math.random()*6.28})}
// Ein Stueck kommt in Fahrtrichtung dir auf Feld x,y an
// Doppelband: Die zweite Spur haengt als b am Feld. pref waehlt sie zuerst, lane merkt sich die belegte Spur
let lane=null;
function tryPush(x,y,ty,dir,pref){if(x<0||y<0||x>=MW||y>=MH)return false;const o=grid[y*MW+x];if(!o)return false;
  if(o.k==='belt'){if(o.dir===(dir+2)%4)return false;const l=o.b&&pref&&o.b.item<0?o.b:o.item<0?o:o.b&&o.b.item<0?o.b:null;if(!l||((o.lf==null?o.from:o.lf)===dir&&rival(o,dir)))return false;l.item=ty;l.prog=0;l.from=dir;o.lf=dir;lane=l;return true}
  return accept(o,ty,dir)}
// Reissverschluss: Kam das letzte Stueck aus derselben Richtung und wartet ein anderes Band fertig am Feld, ist das zuerst dran
function rival(o,dir){for(let d=0;d<4;d++){if(d===dir)continue;const x=o.x-DX[d],y=o.y-DY[d];if(x<0||y<0||x>=MW||y>=MH)continue;const n=grid[y*MW+x];if(n&&n.k==='uf'&&n.pt&&!n.en&&n.dir===d&&n.pt.q.length&&n.pt.q[0].w<=0)return true; // auch der Ausgang einer Unterfuehrung wartet mit
    if(n&&n.k==='belt'&&n.dir===d&&((n.item>=0&&n.prog>=1)||(n.b&&n.b.item>=0&&n.b.prog>=1)))return true}return false}
function accept(b,ty,dir){
  if(b.k==='site')return siteIn(b,ty);if(b.k==='uf'){const L=(Math.abs(b.pt?b.pt.x-b.x+b.pt.y-b.y:0))/bspd();if(!b.en||dir!==b.dir||(b.q.length&&b.q[b.q.length-1].w>L-0.42/bspd())||b.q.length>=UF_N*2)return false;b.q.push({ty,w:L});ui.busyT=st.t;return true}
  if(b.k==='end'&&GRP_OF[ty]!==b.g&&fo('bad')){b.n++;b.lt=st.t;b.lty=ty;ui.busyT=st.t;pile.buf.push(ty);if(st.t-(b.rt||-9)>2){b.rt=st.t;pop((b.x+1.5)*T,b.y*T+8,'zurück auf den Haufen','#cfe8ff')}return true} // Eingangskontrolle (G-03)
  if(b.k==='end'){b.n++;b.lt=st.t;b.lty=ty;ui.busyT=st.t;const cx=(b.x+1.5)*T,cy=b.y*T+8; // Endlager (E-035 b): die eigene Stoffgruppe wird bezahlt, alles andere ist ein Fehlwurf
    if(GRP_OF[ty]===b.g){st.sold[ty]++;const v=TY[ty].val;if(v>=200){pay(v,cx,cy,'#ffd23e',v>=600);sfx(v>=600?'pal':'sale',cx,cy)}else{st.money+=v;st.earned+=v}}
    else{b.bad++;st.hof.bad++;st.money-=HOF_BAD;pop(cx,cy,'Fehlwurf −'+euro(HOF_BAD),'#ff8a7a');sfx('err');if(st.t-(st.hof.bt||-99)>25){st.hof.bt=st.t;toast('Fehlwurf: '+TY[ty].n+' gehört nicht ins Endlager '+GRP[b.g].n)}}return true}
  if(b.k==='auto'&&hofOn()){st.hof.rest++;if(fo('rest')){ui.busyT=st.t;return true}st.money-=HOF_REST;ui.busyT=st.t;if(st.t-(b.pt||-9)>0.6){b.pt=st.t;pop(b.x*T+40,b.y*T+20,'−'+euro(HOF_REST),'#ff9a7a')}return true} // im Hof ist die Annahme der Restmuell: nimmt alles, kostet je Stueck
  if(b.k==='auto'){if(ty>=RAW&&!JUNK(ty)){sfx(ty===7||ty>=12?'pal':'sale',b.x*T+32,b.y*T+48);st.viaBelt++;st.sold[ty]++;pay(TY[ty].val,b.x*T+50,b.y*T+20,'#ffd23e',true);return true}if(b.q.length<AUTO_CAP){st.viaBelt++;b.q.push(ty);return true}return false}
  if(b.k==='cross'){const a=dir%2;if(b.it[a]>=0)return false;b.it[a]=ty;b.dr[a]=dir;b.wt[a]=swT();return true}
  if(b.k==='split'||b.k==='sort'){if(b.item>=0)return false;b.item=ty;b.wait=swT();b.from=dir;return true}
  if(b.k==='lager'){if(b.buf.length>=lagCap())return false;b.buf.push(ty);b.inD|=1<<dir;return true} // inD merkt sich, aus welcher Richtung Ware hereinkommt: Diese Seite ist Zulauf, nie letzter Ausweg (E-033 a)
  const R=BT[b.k].inp;if(R&&R[ty]!=null&&b.buf[ty]<R[ty]*2){b.buf[ty]++;b.inD|=1<<dir;return true}return false}
// Ausgang = angrenzendes Band, das vom Gebaeude wegfuehrt. Ein Sortierer reicht an einen Nachbarn nur geradeaus weiter,
// in eine Kreuzung ebenso, sonst landet ein Stueck in einem Nachbarn ohne Ausweg. Haengt es laenger als zwei Sekunden fest, ist jeder Nachbar recht.
// Abnehmer direkt am Sortierer oder Verteiler: Annahme oder Maschine. Durchlaufende Ware geht geradeaus hinein, wie von einem Band (seit Version 49).
// Vorher kam Ware aus einem Sortierer direkt vor der Annahme nie heraus: Tills Reihe aus drei Sortierern stand mit Stau.
const away=(o,d)=>o.dir===d&&(o.k==='belt'||(o.k==='uf'&&o.en)); // Band oder Eingang einer Unterfuehrung, der in Richtung d wegfuehrt
const sink=o=>o.k==='auto'||o.k==='end'||o.k==='site'||o.k==='lager'||!!(BT[o.k]&&BT[o.k].inp);
// Sortierer, Verteiler oder Kreuzung direkt an einer Station (Version 57): Die Station gibt hinein wie auf ein Band. Nur Stationen, in sie fuehrt nichts hinein.
// Maschinen nicht: Dort waere ein anliegender Sortierer oft ihr Zulauf, die fertige Ware liefe in ihn zurueck.
const small=o=>o.k==='split'||o.k==='sort'||o.k==='cross';
// Verteiler seitlich in eine Kreuzung (Version 75): erlaubt, wenn hinter der Kreuzung in dieser Richtung ein Band wegfuehrt. Vorher ging es nur geradeaus,
// Tills linker Palettierer bekam deshalb nie PET-Ballen: Der Abzweig des Verteilers begann mit einer Bruecke. Der Sortierer bleibt bei geradeaus, sein Rest soll nicht abbiegen.
function crossAway(o,d,hard,ty,b){let x=o.x,y=o.y;for(let n=0;n<6;n++){x+=DX[d];y+=DY[d];if(x<0||y<0||x>=MW||y>=MH)return false;const q=grid[y*MW+x];if(!q)return false;if(q.k==='cross')continue;return q.k==='belt'?q.dir!==(d+2)%4:q.k==='uf'?away(q,d):!hard?sink(q)||q.k==='split'||q.k==='sort':q.k==='auto'||q.k==='end'||q.k==='site'||(q.k==='lager'&&b.k!=='lager')||!!(BT[q.k]&&BT[q.k].inp&&(ty==null||BT[q.k].inp[ty]!=null))}return false} // seit Version 80 zaehlt auch eine Maschine, ein Kleinteil oder ein Band, das dort abknickt
// Seit Version 101 (Till am 22.12.2026) geht auch geradeaus nichts mehr in eine Kreuzung, hinter der nichts weiterfuehrt: Am Ende von Tills Reihe aus Verteilern und Kreuzungen
// blieb ein Stueck Granulat fuer immer in der letzten Kreuzung liegen, deshalb warnte die ganze Reihe.
function pushOut(b,ty,ex){const c=[],pass=b.k==='split'||b.k==='sort';
  for(let d=0;d<4;d++){if(d===ex)continue;const n=d%2?b.w:b.h;for(let k=0;k<n;k++){const x=d===0?b.x+b.w:d===2?b.x-1:b.x+k,y=d===1?b.y+b.h:d===3?b.y-1:b.y+k;
    if(x<0||y<0||x>=MW||y>=MH)continue;const o=grid[y*MW+x];if(o&&(away(o,d)||(pass&&(o.k==='split'||o.k==='sort')&&(b.wait<-2||(b.k==='sort'?d===b.from:d!==(b.from+2)%4)))||(pass&&o.k==='cross'&&(d===b.from||(b.k==='split'&&d!==(b.from+2)%4))&&crossAway(o,d))||(pass&&sink(o)&&d===b.from)||(isSt(b)&&small(o))||(!pass&&!isSt(b)&&o.k==='cross'&&crossAway(o,d,true,ty,b))))c.push(x,y,d)}}
  if(pass&&!c.length)c.push(...sideOuts(b,ex));
  if(!pass&&!isSt(b)&&!c.length)c.push(...lastOuts(b,ty)); // E-033 a: ohne Band und Bruecke nimmt eine Maschine auch einen anliegenden Verteiler oder Sortierer
  const n=c.length/3;for(let i=0;i<n;i++){const j=((b.rr+i)%n)*3;if(tryPush(c[j],c[j+1],ty,c[j+2])){b.rr=(b.rr+i+1)%n;return true}}return false}
// Kurve direkt am Verteiler oder Sortierer: Ohne geraden Ausgang nimmt auch ein Band daneben, das quer wegfuehrt
function sideOuts(b,ex){const c=[];for(let d=0;d<4;d++){if(d===ex)continue;const x=b.x+DX[d],y=b.y+DY[d];if(x<0||y<0||x>=MW||y>=MH)continue;const o=grid[y*MW+x];if(o&&o.k==='belt'&&o.dir%2!==d%2)c.push(x,y,d)}return c}
// Hat ein Verteiler oder Sortierer einen geraden Ausgang fuer durchlaufende Ware? Sonst gilt die Kurve
function straightOut(b){const ex=b.k==='sort'?b.dir:-1;for(let d=0;d<4;d++){if(d===ex)continue;const x=b.x+DX[d],y=b.y+DY[d];if(x<0||y<0||x>=MW||y>=MH)continue;const o=grid[y*MW+x];if(o&&(away(o,d)||o.k==='split'||o.k==='sort'||o.k==='cross'||sink(o)))return true}return false}
// Zahl der moeglichen Ausgaenge eines Gebaeudes, gleiche Nachbarschaft wie pushOut
// Letzter Ausweg fuer Maschinen und Lager (E-033 a, Version 85, Till am 10.12.2026): Fuehrt kein Band und keine Bruecke weg, zaehlt ein anliegender Verteiler oder Sortierer als Ausgang,
// auch hinter einer Bruecke. Mit einem Band am Ausgang bleibt alles wie vorher, sonst liefe fertige Ware in bestehenden Anlagen in die Zufuhr.
// outVia() unterscheidet Ausgang und Zulauf: Geradeaus hinter den Kleinteilen muss ein Band wegfuehren oder ein Abnehmer stehen, der die Sorte braucht, oder das letzte Kleinteil hat seitlich ein Band, das wegfuehrt.
// Dazu merkt sich jedes Gebaeude in inD, von welcher Seite schon Ware hereinkam (auch ueber einen Abzweig von der Seite): Dorthin gibt es nie ab. inD steht im Spielstand.
// Zeigt dort ein Band auf die Kleinteile zu, ist es der Zulauf: Dann gibt die Maschine nichts hinein. Die einfache Fassung schob am Ende jeder Kette die Ware zurueck, Lager blieben leer (tests/kombi.js).
function outVia(o,d,ty,b){let x=o.x,y=o.y,q=o,s=null;for(let n=0;n<8&&q&&small(q);n++){if(q.k!=='cross')s=q;x+=DX[d];y+=DY[d];q=x<0||y<0||x>=MW||y>=MH?null:grid[y*MW+x]}
  if(!s||(q&&small(q)))return false;if(q&&q.k==='uf')return away(q,d);if(q&&q.k==='belt')return q.dir!==(d+2)%4;
  if(q&&q!==b&&sink(q))return q.k==='auto'||q.k==='end'||q.k==='site'||(q.k==='lager'&&b.k!=='lager')||!!(BT[q.k]&&BT[q.k].inp&&(ty==null||BT[q.k].inp[ty]!=null));
  for(const e of [(d+1)%4,(d+3)%4]){const tx=s.x+DX[e],ty2=s.y+DY[e];if(tx<0||ty2<0||tx>=MW||ty2>=MH)continue;const t=grid[ty2*MW+tx];if(t&&away(t,e))return true}return false}
function lastOuts(b,ty){const c=[];for(let d=0;d<4;d++){if(b.inD>>((d+2)%4)&1)continue;const n=d%2?b.w:b.h;for(let k=0;k<n;k++){const x=d===0?b.x+b.w:d===2?b.x-1:b.x+k,y=d===1?b.y+b.h:d===3?b.y-1:b.y+k;
    if(x<0||y<0||x>=MW||y>=MH)continue;const o=grid[y*MW+x];if(o&&small(o)&&outVia(o,d,ty,b))c.push(x,y,d)}}return c}
function outCount(b){let c=0;const pass=b.k==='split'||b.k==='sort';
  for(let d=0;d<4;d++){const n=d%2?b.w:b.h;for(let k=0;k<n;k++){const x=d===0?b.x+b.w:d===2?b.x-1:b.x+k,y=d===1?b.y+b.h:d===3?b.y-1:b.y+k;
    if(x<0||y<0||x>=MW||y>=MH)continue;const o=grid[y*MW+x];if(o&&(away(o,d)||(pass&&(o.k==='split'||o.k==='sort'||o.k==='cross'||sink(o)))||(isSt(b)&&small(o))||(!pass&&!isSt(b)&&o.k==='cross'&&crossAway(o,d,true,null,b))))c++}}return c+(pass?sideOuts(b,-1).length/3:!isSt(b)&&!c?lastOuts(b).length/3:0)}
// Wartet ein Stueck nur, weil die Maschine am Ende der Strecke von dieser Sorte genug hat (oder ein Zwischenlager voll ist)? Dann ist das Rueckstau, kein Fehler.
// Seit Version 71 warnt eine Kreuzung in dem Fall nicht mehr: Tills Kistenpacker waren mit Leerkaesten satt, die Kreuzung davor zeigte dauernd ein Warnzeichen.
// Seit Version 100 (Till am 22.12.2026) gilt das auch durch eine Reihe von Verteilern und Sortierern hindurch: Wartet das naechste Kleinteil selbst nur vor satten Abnehmern, ist auch das Rueckstau.
// Tills Reihen von Verteilern vor sieben Folienanlagen warnten alle, obwohl die Ware dort mit Absicht wartete. dep begrenzt die Tiefe (Ringe aus Kleinteilen).
function sated(x,y,d,ty,dep=0){for(let n=0;n<80;n++){x+=DX[d];y+=DY[d];if(x<0||y<0||x>=MW||y>=MH)return false;const o=grid[y*MW+x];if(!o)return false;
    if(o.k==='belt'){if(o.dir===(d+2)%4)return false;d=o.dir;continue}if(o.k==='cross')continue;if(o.k==='uf'){if(!away(o,d))return false;x=o.pt.x;y=o.pt.y;continue}if(o.k==='lager')return o.buf.length>=lagCap();if(o.k==='split'||o.k==='sort')return dep<12&&o.item>=0&&satedOut(o,dep+1);
    const R=BT[o.k]&&BT[o.k].inp;return!!(R&&R[ty]!=null&&o.buf[ty]>=R[ty]*2)}return false}
// Dasselbe fuer Sortierer und Verteiler (Version 72): Alle Wege, auf denen das wartende Stueck weiterkoennte, enden vor einem satten Abnehmer.
// Die eigene Sorte am Sortierer geht in Pfeilrichtung, fremde Ware ueberall sonst hin. Kann die eigene Sorte ueberlaufen (drains), staut es dahinter wirklich.
function satedOut(b,dep=0){const ty=b.item,own=b.k==='sort'&&!b.off&&fm(b.filter,ty);if(own){if(!sated(b.x,b.y,b.dir,ty,dep))return false;if(!drains(b))return true}let n=0; // eigene Sorte mit Ueberlauf: Rueckstau nur, wenn auch der Weiterweg vor satten Abnehmern endet
  for(let d=0;d<4;d++){if(d===(b.from+2)%4||(b.k==='sort'&&d===b.dir))continue;const x=b.x+DX[d],y=b.y+DY[d];if(x<0||y<0||x>=MW||y>=MH)continue;const o=grid[y*MW+x];
    if(!o||((o.k==='belt'||o.k==='uf')&&!away(o,d))||isSt(o)||(o.k==='cross'&&!crossAway(o,d)))continue;if(!sated(b.x,b.y,d,ty,dep))return false;n++}return n>0||own}
// Genauer Grund fuer das Auswahlfenster (Version 101): welche Sorte wartet und was am Ende ihres Wegs steht. Zwei Zeilen oder null.
// Till am 22.12.2026: Fuenfzehn Kreuzungen meldeten 'Stau hinter der Kreuzung', aus dem Text war nicht zu lesen, was dort warum wartet.
function trace(x,y,d,ty){for(let n=0;n<200;n++){x+=DX[d];y+=DY[d];if(x<0||y<0||x>=MW||y>=MH)return'Das Band endet ohne Abnehmer.';const o=grid[y*MW+x];if(!o)return'Das Band endet ohne Abnehmer.';
    if(o.k==='belt'){if(o.dir===(d+2)%4)return'Ein Band läuft entgegen.';d=o.dir;continue}if(o.k==='cross')continue;if(o.k==='uf'){if(!away(o,d))return'Die Unterführung nimmt hier nichts an.';x=o.pt.x;y=o.pt.y;continue}if(o.k==='site')return'Stau vor dem Festivalplatz.';if(o.k==='lager')return'Das Zwischenlager dahinter ist voll.';
    if(o.k==='end')return'Stau vor dem Endlager '+GRP[o.g].n+'.';if(o.k==='auto')return hofOn()?'Stau vor dem Restmüll.':'Stau vor der Annahme.';if(o.k==='split')return'Der Verteiler dahinter ist belegt.';if(o.k==='sort')return'Der Sortierer dahinter ist belegt.';
    const D=BT[o.k],R=D&&D.inp;if(!R)return(D?D.name:'Das Bauteil dahinter')+' nimmt nichts an.';return R[ty]==null?D.name+' nimmt das nicht.':o.buf[ty]>=R[ty]*2?D.name+' hat genug davon.':D.name+' ist gerade voll.'}return'Der Weg führt im Kreis.'}
function jamWhy(b){if(b.k==='cross'){for(let a=0;a<2;a++)if(b.it[a]>=0&&b.wt[a]<-1&&!sated(b.x,b.y,b.dr[a],b.it[a]))return['Es wartet: '+TY[b.it[a]].n,trace(b.x,b.y,b.dr[a],b.it[a])];return null}
  if((b.k==='split'||b.k==='sort')&&b.item>=0&&b.wait<-1){const own=b.k==='sort'&&!b.off&&fm(b.filter,b.item);let d=own?b.dir:b.from;if(!own&&b.k==='sort'&&d===b.dir)return['Es wartet: '+TY[b.item].n,'Kein Weiterweg geradeaus.'];
    return['Es wartet: '+TY[b.item].n,trace(b.x,b.y,d,b.item)]}return null}
// Warum ein Gebaeude gerade nicht weiterkommt, leer wenn alles laeuft. Aendert nichts am Zustand.
function jam(b){const stuck=()=>outCount(b)?'Stau am Ausgang':'Kein Ausgang: Band wegführen';
  if(b.k==='auto')return hofOn()?'':b.q.length>=AUTO_CAP?(st.ph>=2?'Voll. Pressen entlasten':'Warteschlange voll'):'';
  if(b.k==='station')return b.buf.length>=ST_CAP?stuck():b.empty&&!b.buf.length&&st.left[0]+st.left[1]+st.left[2]+st.left[3]>0?'Umkreis leer: versetzen':''; // ist die Wiese leer, gibt es nichts mehr zu warnen
  if(b.k==='ab')return b.buf.length>=ST_CAP?stuck():'';
  if(b.k==='pile')return b.buf.length+hofN()>pileMax()?'Haufen voll, Lkw warten':'';if(b.k==='end'||b.k==='site'||b.k==='kw')return'';
  if(b.k==='uf')return!b.pt?'Gegenstück fehlt':b.en&&b.q.length&&b.q[0].w<-1.5&&!sated(b.pt.x,b.pt.y,b.dir,b.q[0].ty)?'Stau am Ausgang':'';
  if(b.k==='gr')return!grNear(b)?'Zu weit vom Haufen':!outCount(b)?'Kein Ausgang: Band wegführen':b.buf.length>=GR_CAP&&b.cool<-1?'Stau am Ausgang':'';
  if(b.k==='ent')return b.oq.length&&b.ow>1.5?stuck():'';
  if(b.k==='lager')return!outCount(b)?'Kein Ausgang: Band wegführen':b.buf.length>=lagCap()?'Lager voll':'';
  // Sortierer am Ende einer Strecke: Eine fremde Sorte (Ueberlauf von weiter vorn) kommt nie wieder heraus. Das ist kein Stau, es fehlt der Weiterweg
  if(b.k==='sort'&&b.item>=0&&(b.off||!fm(b.filter,b.item))&&b.wait<-1&&!straightOut(b)&&!sideOuts(b,b.dir).length)return'Falsche Sorte, kein Weiterweg';
  if(b.k==='split'||b.k==='sort')return b.item>=0&&b.wait<-1&&!satedOut(b)?stuck():'';
  if(b.k==='cross'){for(let a=0;a<2;a++)if(b.it[a]>=0&&b.wt[a]<-1&&!sated(b.x,b.y,b.dr[a],b.it[a]))return'Stau hinter der Kreuzung';return''}
  return BT[b.k].inp&&b.out>=2?stuck():''}
// Ueberlauf am Sortierer: Ist der Auswurf voll, laeuft die eigene Sorte nur weiter, wenn der Weiterweg irgendwo ankommt, wo sie
// angenommen wird (Annahme oder passende Maschine). Sonst wartet sie, bis der Auswurf frei ist. Ohne diese Pruefung landet sie in
// einem Sortierer ohne Weiterweg und blockiert die Strecke fuer immer (Tills Zeltkette, Version 29).
// Das Ergebnis haengt nur am Aufbau und wird gemerkt, bis sich Baender oder Bauteile aendern (beltOrder leert den Speicher).
const drainC=new Map();
// Seit Version 98 (Till am 16.12.2026) zaehlt auch ein Ring: Fuehrt der Weiterweg zurueck zu diesem Sortierer, kommt das Stueck nach einer Runde wieder vorbei.
// Vorher hielt ein voller Abzweig den ganzen Ring um den Haufen an. Von den Endlagern zaehlt nur das der eigenen Stoffgruppe, sonst lief der Ueberlauf in einen Fehlwurf.
function drains(b){const c=drainC.get(b);if(c&&c.f===b.filter&&c.d===b.dir&&c.from===b.from)return c.v;const ty=b.filter,seen=new Set([b.y*MW+b.x]),st=[];let v=false;
  const outs=(o,inD,skip)=>{for(let d=0;d<4;d++){if(d===(inD+2)%4||d===skip)continue;const x=o.x+DX[d],y=o.y+DY[d];if(x<0||y<0||x>=MW||y>=MH)continue;const n=grid[y*MW+x];if(n&&!(n.k==='belt'&&n.dir===(d+2)%4)&&!(n.k==='uf'&&!away(n,d)))st.push(x,y,d)}};
  outs(b,b.from,b.dir);
  while(st.length&&!v){const d=st.pop(),y=st.pop(),x=st.pop();if(x<0||y<0||x>=MW||y>=MH)continue;const o=grid[y*MW+x];if(!o)continue;
    if(o===b||o.k==='auto'){v=true;break}if(o.k==='uf'){if(away(o,d)){const z=-(y*MW+x)*2-1e6;if(!seen.has(z)){seen.add(z);st.push(o.pt.x+DX[d],o.pt.y+DY[d],d)}}continue}if(o.k==='site'){if(ty<100?GRP_OF[ty]===5:ty===105)v=true;continue}if(o.k==='end'){if(ty<100?GRP_OF[ty]===o.g:ty-100===o.g)v=true;continue}if(o.k!=='belt'&&o.k!=='split'&&o.k!=='sort'&&o.k!=='cross'){const R=BT[o.k].inp;if(o.k==='lager'||(R&&(ty>=100?Object.keys(R).some(k=>fm(ty,+k)):R[ty]!=null)))v=true;continue}
    const q=(y*MW+x)*2+(o.k==='cross'?d%2:0);if(seen.has(-q-1))continue;seen.add(-q-1);
    if(o.k==='belt')st.push(x+DX[o.dir],y+DY[o.dir],o.dir);else if(o.k==='cross')st.push(x+DX[d],y+DY[d],d);else outs(o,d,o.k==='sort'&&(o.off||(o.filter!==ty&&!(ty<100&&fm(o.filter,ty))))?o.dir:-1)}
  drainC.set(b,{f:b.filter,d:b.dir,from:b.from,v});return v}
// Baender werden vom Ende jeder Kette her abgearbeitet. So rueckt eine volle Strecke im selben Takt dicht auf,
// unabhaengig davon, in welcher Reihenfolge sie gebaut wurde.
// Unterfuehrung (G-03): Eingang und Ausgang sind dasselbe Bauteil. Von hinten nach vorn sucht jedes freie Stueck das naechste mit gleicher Richtung, hoechstens UF_N Felder entfernt.
function ufPair(){const L=blds.filter(b=>b.k==='uf');if(!L.length)return;for(const b of L){b.pt=null;b.en=false}L.sort((a,b)=>(a.x*DX[a.dir]+a.y*DY[a.dir])-(b.x*DX[b.dir]+b.y*DY[b.dir]));
  for(const b of L){if(b.pt)continue;for(let n=1;n<=UF_N;n++){const x=b.x+DX[b.dir]*n,y=b.y+DY[b.dir]*n;if(x<0||y<0||x>=MW||y>=MH)break;const o=grid[y*MW+x];if(o&&o.k==='uf'&&o.dir===b.dir&&!o.pt){b.pt=o;o.pt=b;b.en=true;break}}}
  for(const b of L)if(!b.en&&b.q.length&&b.pt){for(const q of b.q)q.w=0;b.pt.q.unshift(...b.q);b.q=[]}} // Richtung umgekehrt oder neu verbunden: Ware wechselt zum neuen Eingang, sonst laege sie unsichtbar fest
let order=[];
function beltOrder(){ui.orderDirty=false;ufPair();drainC.clear();order=[];const seen=new Set(),stack=[];
  for(const t0 of belts){let t=t0;while(t&&!seen.has(t)){seen.add(t);stack.push(t);const x=t.x+DX[t.dir],y=t.y+DY[t.dir],o=x<0||y<0||x>=MW||y>=MH?null:grid[y*MW+x];t=o&&o.k==='belt'?o:null}
    while(stack.length)order.push(stack.pop())}}
function updBelts(dt){if(ui.orderDirty||order.length!==belts.length)beltOrder();const v=bspd();for(const t of order){if(!t.b)mvLane(t,t,v,dt);else if(t.alt=!t.alt){mvLane(t,t,v,dt);mvLane(t,t.b,v,dt)}else{mvLane(t,t.b,v,dt);mvLane(t,t,v,dt)}}}
function mvLane(t,l,v,dt){if(l.item<0)return;l.prog+=v*dt;if(l.prog<0.999999)return;
    // Der Ueberschuss geht mit aufs naechste Feld, sonst haengt der Durchsatz an der Bildrate
    const c=Math.max(0,Math.min(t.prog-1,v*dt)),x=t.x+DX[t.dir],y=t.y+DY[t.dir];if(tryPush(x,y,l.item,t.dir,l!==t)){l.item=-1;ui.busyT=st.t;const o=grid[y*MW+x];if(o.k==='belt')lane.prog=c}else l.prog=1}
// Tempo einer Maschine (G-03): Forschung und Heizkraftwerk. b.pw setzt power() einmal je Sekunde.
const mSpd=b=>1+0.1*fo('mach')+(b.pw?KW_F:0)+(eqOn('turbo')?0.15:0);
// Schlamm (G-05): Im Matsch laufen Figuren langsamer, bei Regen noch mehr. Alle vier Minuten regnet es 75 Sekunden. Baender stoert das nicht.
const raining=()=>!!ort().mud&&!ui.tut&&!hofOn()&&st.t%240>165,legs=()=>!ort().mud||ui.tut||hofOn()?1:raining()?0.55:0.8;let rainT=false;let powT=0;
function power(){const P=blds.filter(q=>q.k==='kw'&&q.t>=0);for(const b of blds)if(BT[b.k].inp&&b.k!=='kw')b.pw=P.length>0&&P.some(p=>Math.max(Math.abs(p.x-b.x),Math.abs(p.y-b.y))<=KW_R)}
// Statistik (G-04): was je Zehn-Sekunden-Abschnitt fertig wurde, die letzten zehn Minuten. Wird nicht gespeichert.
const stat={k:-1,b:[]};function made(ty){const k=Math.floor(st.t/10);if(k<stat.k)stat.b.length=0;if(k!==stat.k||!stat.b.length){stat.k=k;stat.b.push({k,n:{}});while(stat.b.length>61)stat.b.shift()}const n=stat.b[stat.b.length-1].n;n[ty]=(n[ty]||0)+1}
function updBld(b,dt){
  // Kreuzung: je Achse ein Platz, das Stueck faehrt in seiner Richtung geradeaus weiter
  if(b.k==='cross'){for(let a=0;a<2;a++){if(b.it[a]<0)continue;b.wt[a]-=dt;if(b.wt[a]<=0&&tryPush(b.x+DX[b.dr[a]],b.y+DY[b.dr[a]],b.it[a],b.dr[a]))b.it[a]=-1}return}
  if(b.k==='split'||b.k==='sort'){if(b.item<0)return;b.wait-=dt;if(b.wait>0)return;
    if(b.k==='sort'&&!b.off&&fm(b.filter,b.item)){if(tryPush(b.x+DX[b.dir],b.y+DY[b.dir],b.item,b.dir))b.item=-1;else if(b.wait<-0.5&&drains(b)&&pushOut(b,b.item,b.dir))b.item=-1}
    else if(pushOut(b,b.item,b.k==='sort'?b.dir:-1))b.item=-1;return}
  if(isSt(b)){updStation(b,dt);return}
  if(b.k==='pile'||b.k==='end'||b.k==='site')return;
  if(b.k==='uf'){if(!b.q.length)return;for(const q of b.q)q.w-=dt;const q=b.q[0];if(b.en&&q.w<=0&&tryPush(b.pt.x+DX[b.dir],b.pt.y+DY[b.dir],q.ty,b.dir)){b.q.shift();ui.busyT=st.t}return}
  if(b.k==='kw'){const R=BT.kw;if(b.t<0){if(b.buf[15]>=R.inp[15]){b.buf[15]-=R.inp[15];b.t=0}}else{b.t+=dt;b.anim+=dt;ui.busyT=st.t;if(b.t>=R.time){b.made++;b.t=-1;if(b.buf[15]>=R.inp[15]){b.buf[15]-=R.inp[15];b.t=0}}}return}
  // Greifer (E-035 b): holt GR_RATE Stueck je Sekunde vom Haufen, irgendeines. Er ist der Engpass der Zufuhr, wie frueher die Annahme.
  if(b.k==='gr'){b.cool=Math.max(-2,b.cool-dt);if(b.buf.length&&b.cool<=0&&pushOut(b,b.buf[0],-1)){b.buf.shift();b.cool=1/bspd()}
    if(b.buf.length<GR_CAP&&pile.buf.length&&grNear(b)){b.gt-=dt;if(b.gt<=0){const P=pile.buf,i=Math.random()*P.length|0,m=P[i];P[i]=P[P.length-1];P.pop();b.buf.push(m);b.gt=1/grRate();b.sw=st.t;b.sm=m;made(m);ui.busyT=st.t}}return}
  // Entpacker: ein Stueck gemischte Ware hinein, der Inhalt kommt einzeln heraus. Erst wenn alles draussen ist, kommt das naechste dran.
  if(b.k==='ent'){if(b.oq.length){b.cool=Math.max(-dt,b.cool-dt);if(b.cool<=0){if(pushOut(b,b.oq[0],-1)){b.oq.shift();b.cool+=1/bspd();b.ow=0}else b.ow+=dt}return}
    if(b.t<0){for(const k in b.buf)if(b.buf[k]>0){b.buf[k]--;b.ut=+k;b.t=0;break}}else{ui.busyT=st.t;const v=mSpd(b)*(fo('ent')?2:1);b.t+=dt*v;b.anim+=dt*v;if(b.t>=BT.ent.time){b.t=-1;b.made++;b.oq=UNP[b.ut].slice();for(const m of b.oq)made(m);b.ow=0;sfx('press',(b.x+1)*T,(b.y+1)*T)}}return}
  if(b.k==='lager'){b.cool=Math.max(-dt,b.cool-dt);if(b.buf.length&&b.cool<=0&&pushOut(b,b.buf[0],-1)){b.buf.shift();b.cool+=1/bspd()}return}
  if(b.k==='auto'){b.acc+=AUTO_RATE*dt;if(b.bon>0)b.bon-=dt;
    if(b.q.length){b.spin+=dt*9;while(b.acc>=1&&b.q.length){const m=b.q.shift();b.acc-=1;b.bon=0.5;st.sold[m]++;sfx('coin',b.x*T+32,b.y*T+48);pay(TY[m].val,b.x*T+40+Math.random()*24,b.y*T+34,'#e9eef0')}}else b.acc=Math.min(b.acc,1);return}
  const R=BT[b.k];b.ef=(b.ef||0)+((b.t>=0?1:0)-(b.ef||0))*Math.min(1,dt/45); // Auslastung, gleitend ueber eine Dreiviertelminute (G-04)
  if(b.t<0){if(b.out<2){if(R.any){for(const k in R.inp)if(b.buf[k]>=R.inp[k]){b.buf[k]-=R.inp[k];b.ut=+k;b.t=0;break}}else{let ok=true;for(const k in R.inp)if(b.buf[k]<R.inp[k])ok=false;if(ok){for(const k in R.inp)b.buf[k]-=R.inp[k];b.t=0}}}} // any (E-037 a): eine der Zutaten reicht, ut merkt sich, welche gerade verarbeitet wird
  else{ui.busyT=st.t;const v=mSpd(b);b.t+=dt*v;b.anim+=dt*v;if(b.t>=R.time){b.t=-1;b.made++;made(R.out);if(R.sell){st.sold[R.out]++;pay(TY[R.out].val,(b.x+b.w/2)*T,b.y*T+10,'#ffd23e',true);sfx('pal',(b.x+1.5)*T,(b.y+1.5)*T)}else{b.out++;sfx('press',(b.x+1)*T,(b.y+1)*T)}}}
  if(b.out>0&&pushOut(b,R.out,-1))b.out--}
// Naechster Wegpunkt fuer eine Figur m auf dem Weg nach tx,ty. null heisst: geradeaus, kein Zelt im Weg.
// Sonst fuehrt ein Weg aussen um die Zelte (E-004). Der Weg haengt an der Figur und wird neu gesucht, wenn das Ziel das Feld wechselt.
function wayTo(m,tx,ty){if(los(m.x,m.y,tx,ty)){m.path=null;return null}const q=((ty/T)|0)*MW+((tx/T)|0);let p=m.path;
  if(!p||p.q!==q||(p.pts.length&&!los(m.x,m.y,p.pts[0].x,p.pts[0].y)))p=m.path={q,pts:findPath(m.x,m.y,tx,ty)};const a=p.pts;
  while(a.length>1&&los(m.x,m.y,a[1].x,a[1].y))a.shift();if(a.length&&Math.hypot(a[0].x-m.x,a[0].y-m.y)<3)a.shift();
  if(!a.length){if(p.ex==null){p.ex=m.x;p.ey=m.y}else if(Math.hypot(m.x-p.ex,m.y-p.ey)>40){m.path=null;return wayTo(m,tx,ty)}return null}return a[0]}
function mkHelper(b){const cx=(b.x+1)*T,cy=(b.y+1)*T;return{ab:b.k==='ab',x:cx+20,y:cy+26,wx:cx,wy:cy+30,state:'seek',load:[],target:null,cool:0,ph:Math.random()*6,dir:0,walk:false}}
function updStation(b,dt){const cx=(b.x+1)*T,cy=(b.y+1)*T,want=b.k==='ab'?2:3+st.up.crew+(eqOn('trupp')?1:0);while(b.helpers.length<want)b.helpers.push(mkHelper(b));
  b.cool=Math.max(-dt,b.cool-dt);if(b.buf.length&&b.cool<=0&&pushOut(b,b.buf[b.buf.length-1],-1)){b.buf.pop();b.cool+=1/bspd()}
  let idle=0;for(const h of b.helpers){updHelper(h,b,cx,cy,dt);if(h.state==='idle')idle++}
  b.empty=idle===b.helpers.length}
function updHelper(h,b,cx,cy,dt){const cap=10,sp=85*legs();h.walk=false;
  const go=(tx,ty,stop)=>{const w=wayTo(h,tx,ty);if(w){const dx=w.x-h.x,dy=w.y-h.y,d=Math.hypot(dx,dy),s=Math.min(d,sp*dt);h.x+=dx/d*s;h.y+=dy/d*s;h.dir=Math.atan2(dy,dx);h.walk=true;h.ph+=dt*11;return false}
    const dx=tx-h.x,dy=ty-h.y,d=Math.hypot(dx,dy);if(d<=stop)return true;const s=Math.min(d-stop,sp*dt);h.x+=dx/d*s;h.y+=dy/d*s;h.dir=Math.atan2(dy,dx);h.walk=true;h.ph+=dt*11;return d-s<=stop+0.01};
  // Abbautrupp (E-019): Ziel ist ein Zelt statt eines Stuecks. Der Abbau dauert TENT_TIME, das Material kommt als Ladung zurueck
  if(h.ab&&(h.state==='seek'||h.state==='walk'||h.state==='pick')){const f=h.target;
    if(h.state==='seek'){if(h.load.length)h.state='return';else{const n=nearTent(h.x,h.y,cx,cy,abR());if(n){n.cl=true;h.target=n;h.state='walk'}else h.state='idle'}}
    else if(f.o.gone){f.cl=false;h.target=null;h.state='seek'}
    else if(h.state==='walk'){if(go(f.x,f.y+6,f.r+10)){h.state='pick';h.cool=TENT_TIME}}
    else{h.cool-=dt;ui.busyT=st.t;h.ph+=dt*9;if(h.cool<=0){setTentGone(f,true);sfx('tent',f.x,f.y);f.cl=false;for(const m of TENT_LOAD[f.o.t]||TENT_LOAD.tent){h.load.push(m);fly(m,f.x,f.y-10,h.wx,h.wy-4,0.3)}h.target=null;h.state='return'}}}
  else if(h.state==='seek'){if(h.load.length>=cap)h.state='return';else{const it=nearestIn(h.x,h.y,cx,cy,stR());
      if(it){it.claimed=true;h.target=it;h.state='walk'}else h.state=h.load.length?'return':'idle'}}
  else if(h.state==='walk'){const it=h.target;if(!it.alive)h.state='seek';else if(go(it.x,it.y,13)){h.state='pick';h.cool=0.2}}
  else if(h.state==='pick'){h.cool-=dt;if(h.cool<=0){const it=h.target;if(it.alive){removeItem(it);h.load.push(it.m);fly(it.m,it.x,it.y,h.wx,h.wy-4,0.2)}h.target=null;h.state='seek'}}
  else if(h.state==='return'){if(go(cx+8,cy+38,3)){h.state='unload';h.cool=0.1}}
  else if(h.state==='unload'){h.cool-=dt;if(h.cool<=0){if(!h.load.length)h.state='seek';else if(b.buf.length<ST_CAP){const m=h.load.pop();b.buf.push(m);made(m);fly(m,h.wx,h.wy-4,cx,cy-6,0.25);h.cool=0.08}else h.cool=0.3}}
  else{h.idleT=(h.idleT||0)+dt;if(h.idleT>2){h.idleT=0;h.state='seek'}else go(cx-26+(h.ph%4)*16,cy+44,4)}
  const dx=h.x-h.wx,dy=h.y-h.wy,d=Math.hypot(dx,dy);if(d>21){const k=(d-21)/d;h.wx+=dx*k;h.wy+=dy*k}}
function updPlayer(dt){const p=st.player,sp=(110+18*st.up.shoe)*legs(),cap=25+10*st.up.bag+(eqOn('karre')?40:0),dx=p.tx-p.x,dy=p.ty-p.y,d=Math.hypot(dx,dy);p.walk=false;
  if(d>3){const w=wayTo(p,p.tx,p.ty),ex=w?w.x-p.x:dx,ey=w?w.y-p.y:dy,e=Math.hypot(ex,ey)||1,s=Math.min(e,sp*dt);p.x+=ex/e*s;p.y+=ey/e*s;p.dir=Math.atan2(ey,ex);p.walk=true;p.ph+=dt*12}
  p.cool-=dt;if(p.cool<=0&&p.bag.length<cap){let best=null,bd=1e9;near(p.x,p.y,28,it=>{const q=Math.hypot(it.x-p.x,it.y-p.y);if(q<bd){bd=q;best=it}});
    if(best){sfx('pick',p.x,p.y);removeItem(best);p.bag.push(best.m);fly(best.m,best.x,best.y,p.x,p.y-12,0.18);p.cool=0.085}}
  else if(p.cool<=0&&p.bag.length>=cap){let any=false;near(p.x,p.y,28,()=>{any=true});if(any)msg('Tüte voll')}
  p.ucool-=dt;if(p.ucool<=0&&p.bag.length){const ax=(AUTO.x+1)*T,ay=(AUTO.y+1.5)*T;
    if(Math.hypot(p.x-ax,p.y-ay)<88){if(AUTO.q.length<AUTO_CAP){const m=p.bag.pop();AUTO.q.push(m);fly(m,p.x,p.y-12,ax,ay-10,0.3);p.ucool=0.07}}
    else for(const b of blds){if(!isSt(b))continue;const cx=(b.x+1)*T,cy=(b.y+1)*T;if(Math.hypot(p.x-cx,p.y-cy)<62&&b.buf.length<ST_CAP){const m=p.bag.pop();b.buf.push(m);fly(m,p.x,p.y-12,cx,cy-6,0.25);p.ucool=0.07;break}}}}
// Spielende: Die Wiese ist leer, kein Zelt steht mehr (E-019), Tuete, Stationen und Annahme auch, und seit drei Sekunden bewegt sich nichts mehr
// (kein Band, keine Maschine, kein Verkauf). Was dann noch in der Anlage haengt, wird zu seinem Wert gutgeschrieben.
function finish(){if(hofOn())return;let n=0,v=0;const add=(ty,k)=>{if(ty>=0&&k>0){n+=k;v+=TY[ty].val*k;st.sold[ty]+=k}};
  for(const t of belts){add(t.item,1);t.item=-1;if(t.b){add(t.b.item,1);t.b.item=-1}}
  for(const b of blds){if(b.k==='cross'){add(b.it[0],1);add(b.it[1],1);b.it=[-1,-1]}else if(b.k==='split'||b.k==='sort'){add(b.item,1);b.item=-1}
    else if(b.k==='lager'){for(const m of b.buf)add(m,1);b.buf.length=0}
    else if(BT[b.k].inp){for(const k in b.buf){add(+k,b.buf[k]);b.buf[k]=0}add(BT[b.k].out,b.out);b.out=0}}
  if(eqOn('kredit')&&!st.kb){st.money-=6000;st.kb=1} // der Vorschuss geht zurueck (G-06)
  st.money+=v;st.earned+=v;st.rest={n,v};st.done=true;sfx('win')}
// Ziele: Ist das aktuelle erreicht, beginnt das naechste und schaltet seine Bauteile frei.
// Wertstoffhof (E-034 a, E-035 b, Stufen seit Version 89). Lkw kippen auf einen zentralen Haufen, Greifer holen die Ware herunter. Kein Einsammeln.
// Fortschritt in Stufen (HOF_LV): Jede Stufe hat ein Lieferziel. Wer es erreicht, bekommt die Praemie, neue Maschinen und neue Ware im Lkw. Verpassen kann man ein Stufenziel nicht.
// Daneben laufen ab Stufe 2 Eilauftraege mit Frist und Lohn (h.o), sie bringen das Geld fuer den Ausbau. Ein verpasster Eilauftrag kostet nichts ausser dem Lohn.
// st.hof: lv Stufe (ab 0), lt Beginn der Stufe, ls Stand des Stufenziels bei Beginn, tt Sekunden bis zum naechsten Lkw, w wartende Lkw, lost abgewiesene, done und miss Eilauftraege, bad Fehlwuerfe, rest Stueck im Restmuell,
// tr Zeit des letzten Abkippens, o der Eilauftrag (ty, n, s0, dl, r) oder null, on Zeitpunkt des naechsten, oc Zaehler, over Zeitpunkt der Schliessung. Nach HOF_OUT abgewiesenen Lkw ist Schluss.
// Takt: Jede Stufe hat ihre Pause zwischen zwei Lkw (30 bis 10 s). Wer in einer Stufe trödelt, bekommt je Minute eine Viertelsekunde weniger (hoechstens 4 s). Im Endausbau sinkt die Pause bis auf 5 s, danach waechst die Ladung.
// Seit Version 102 (G-01) beginnt der wachsende Druck erst nach dem ersten Festival (h.et). In Kapitel 2 sinkt der Takt nie unter 8 Sekunden: Dort soll der Bau tragen, nicht das Ueberleben.
const hofGap=()=>{const h=st.hof,L=HOF_LV[h.lv],m=(st.t-(h.et||h.lt))/60;return fo('disp')+(h.lv<7?L.tt-Math.min(4,m*0.25):h.et?Math.max(7,L.tt-m*0.3):Math.max(8,L.tt-m*0.25))};
const hofN=()=>{const h=st.hof;return h&&h.et?Math.min(60,HOF_LOAD+Math.floor(Math.max(0,(st.t-h.et)/60-10))):HOF_LOAD};
function grNear(b){const dx=Math.max(pile.x-(b.x+b.w),b.x-(pile.x+pile.w),0),dy=Math.max(pile.y-(b.y+b.h),b.y-(pile.y+pile.h),0);return Math.max(dx,dy)<=GR_R}
function newHof(){return{id:0,fo:{},fn:0,fd:0,et:0,lm:{},lv:0,lt:0,ls:0,tt:5,w:0,lost:0,done:0,miss:0,bad:0,rest:0,tr:-99,o:null,on:0,oc:0,over:0}}
// Eilauftrag: eine Sorte, die eine freie Maschine herstellt, aber nicht das laufende Stufenziel. Menge und Lohn wachsen langsam mit der Zahl der Auftraege.
// Zwischenprodukte (Version 91, Till am 11.12.2026): Was eine freie Maschine weiterverarbeitet, kommt hoechstens in jedem zweiten Auftrag, ist gekennzeichnet (z) und besser bezahlt.
// Dafuer schaltet man den Sortierer vor der naechsten Maschine aus. Vorher bestrafte so ein Auftrag, wer seine Linie schon vertieft hatte.
function nextOrder(h){const P=[],Z=new Set();for(const k in HOF_OPEN)if(HOF_OPEN[k]<=h.lv&&BT[k]&&BT[k].inp&&k!=='ent'&&k!=='kw'){for(const q in BT[k].inp)Z.add(+q);if(BT[k].out!==HOF_LV[h.lv].ty)P.push(BT[k].out)}if(!P.length){h.o=null;h.on=st.t+30;return}
  const F=P.filter(t=>!Z.has(t)),M=P.filter(t=>Z.has(t)),A=h.oc%2&&M.length?M:F.length?F:P,ty=A[((h.oc>>1)*3+1)%A.length],z=Z.has(ty)?1:0,n=Math.max(3,Math.round((TY[ty].val>=1000?3:TY[ty].val>=400?5:8)*(1+h.oc*0.06))),v=TY[ty].val*n;h.oc++;h.o={ty,n,z,r:Math.round((v*(z?1.3:0.8)+4000)*(fo('eil')?1.5:1)/500)*500,dl:st.t+Math.round((210+n*22)*(fo('eil')?1.4:1)),s0:st.sold[ty]}}
// Was ein Lkw bringt: die Ware aller erreichten Stufen, nach Gewicht gemischt
function hofLoad(h){const M=[];for(let i=0;i<=h.lv;i++)M.push(...HOF_LV[i].add);let sum=0;for(const q of M)sum+=q[1];const a=[],n=hofN();
  for(let i=0;i<n;i++){let x=Math.random()*sum;for(const q of M){x-=q[1];if(x<0){a.push(q[0]);break}}}return a}
function updHof(dt){const h=st.hof,L=HOF_LV[h.lv],free=()=>pile.buf.length+hofN()<=pileMax(),drop=()=>{pile.buf.push(...hofLoad(h));h.tr=st.t;{const in1=hofN()/hofGap(),cap=blds.filter(q=>q.k==='gr'&&grNear(q)).length*grRate();if(cap>0&&in1>cap&&st.t-(ui.grW||-999)>120){ui.grW=st.t;const f=v=>v.toFixed(1).replace('.',',');toast('Die Lkw bringen mehr, als die Greifer holen: '+f(in1)+' gegen '+f(cap)+' Stück je Sekunde')}}sfx('build',(pile.x+3)*T,(pile.y+3)*T)};
  if(h.w>0&&st.t>=h.fd&&st.t-h.tr>2&&free()){drop();h.w--}
  if(st.t<h.fd)h.tt=Math.max(h.tt,4);else h.tt-=dt;if(h.tt<=0){h.tt+=hofGap();if(!h.w&&free())drop();else if(h.w<HOF_WAIT)h.w++;else{h.lost++;st.money-=HOF_FINE;sfx('err');toast(h.lost>=HOF_OUT?'Zu viele Lkw abgewiesen: Der Hof wird geschlossen':'Haufen voll: Lkw abgewiesen, '+euro(HOF_FINE)+' Strafe ('+h.lost+' von '+HOF_OUT+')');if(h.lost>=HOF_OUT){h.over=st.t;ui.sel=null;sfx('win')}}}
  if(st.t-powT>1||st.t<powT){powT=st.t;power();if(!site)placeSite()}
  if(L.multi){if(hofNeed().every(q=>q.v>=q.n))openFest(h,L)}
  else if(st.sold[L.ty]-h.ls>=L.need){pay(L.r,(pile.x+3)*T,pile.y*T-10,'#9be28a',true);h.lv++;h.id++;h.lt=st.t;const N=HOF_LV[h.lv];h.ls=N.ty!=null?st.sold[N.ty]:0;if(N.multi)h.lm=festSnap();h.tt=Math.max(h.tt,8);ui.newT=performance.now();ui.lvT=performance.now();sfx('goal');
    const neu=N.open.map(k=>BT[k]?BT[k].name:'Doppelband'),ware=N.add.map(q=>TY[q[0]].n);toast('Stufe '+(h.lv+1)+' · '+euro(L.r)+' Prämie'+(neu.length?' · Neu: '+neu.join(', '):'')+(ware.length?' · Im Lkw: '+ware.join(', '):''));if(h.lv===1)h.on=st.t+40}
  const o=h.o;if(o){if(st.sold[o.ty]-o.s0>=o.n){h.done++;h.id++;pay(o.r,(pile.x+3)*T,pile.y*T-10,'#ffe27a',true);sfx('goal');toast('Eilauftrag erledigt: '+euro(o.r)+' Lohn und eine Idee');h.o=null;h.on=st.t+45}
    else if(st.t>o.dl){h.miss++;toast('Eilauftrag verpasst: '+o.n+' '+TY[o.ty].n+' waren gefragt');h.o=null;h.on=st.t+45}}
  else if(h.lv>=1&&st.t>=h.on)nextOrder(h)}
// Festivalbau (G-01, G-02). hofNeed(): offene Lieferziele der Stufe als Liste {ty,n,v}. Jedes weitere Festival verlangt 40 % mehr als das erste.
const festSnap=()=>{const o={};for(const k in HOF_LV[HOF_LV.length-1].multi)o[k]=st.sold[k];return o};
function hofNeed(){const h=st.hof,L=HOF_LV[h.lv];if(!L.multi)return[{ty:L.ty,n:L.need,v:Math.max(0,Math.min(L.need,st.sold[L.ty]-h.ls))}];return Object.keys(L.multi).map(k=>{const n=Math.ceil(L.multi[k]*(1+0.4*(h.fn||0)));return{ty:+k,n,v:Math.max(0,Math.min(n,st.sold[k]-(h.lm[k]||0)))}})}
function siteIn(b,ty){b.lt=st.t;ui.busyT=st.t;const cx=(b.x+b.w/2)*T,cy=b.y*T+10;if(GRP_OF[ty]===5){st.sold[ty]++;pay(TY[ty].val,cx,cy,'#ffd23e',true);sfx('pal',cx,cy);return true}
  if(fo('bad')){pile.buf.push(ty);return true}st.hof.bad++;st.money-=HOF_BAD;pop(cx,cy,'Fehlwurf −'+euro(HOF_BAD),'#ff8a7a');sfx('err');if(st.t-(st.hof.bt||-99)>25){st.hof.bt=st.t;toast('Fehlwurf: '+TY[ty].n+' gehört nicht auf den Festivalplatz')}return true}
// Die Tore gehen auf: Lohn, fuenf Ideen, ein Festivaltag ohne Lkw. ui.festT startet die Schlussszene (schau.js).
function openFest(h,L){h.fn=(h.fn||0)+1;h.id+=5;h.fd=st.t+FEST_T;h.lm=festSnap();if(!h.et){h.et=st.t+FEST_T;h.ft=st.t}pay(L.r*(1+0.5*(h.fn-1)),(site?site.x+6:pile.x)*T,(site?site.y:pile.y)*T,'#9be28a',true);ui.festT=performance.now();ui.festN=h.fn;ui.sel=null;sfx('fest');toast('Festival Nr. '+h.fn+' ist eröffnet · Heute fahren keine Lkw')}
// Forschen: kostet Ideen, jede weitere Stufe eine mehr
const ideaCost=f=>f.c+fo(f.k);function research(k){const f=FOR.find(q=>q.k===k),h=st.hof;if(!f||!h||fo(k)>=f.max||h.id<ideaCost(f))return false;h.id-=ideaCost(f);h.fo[k]=fo(k)+1;sfx('goal');ui.newT=performance.now();ui.orderDirty=true;toast(f.n+(f.max>1?' '+h.fo[k]:'')+(byIdea(k)?' ist freigeschaltet und steht im Baumenü':' wirkt ab sofort'));return true}
function goals(){if(hofOn())return;st.tl=tentsLeft();st.tt=foot.length;
  if(locked()&&Math.abs(st.t-ui.o2T)>1){ui.o2T=st.t;st.fp=frontDone();if(st.fp>=OPEN2){openBack();ui.topoDirty=ui.orderDirty=true;ui.openT=performance.now();toast('Der Bauzaun ist offen · Die Bühnenwiese muss auch noch sauber werden');sfx('goal')}} // lange Partie (E-025 b): einmal je Sekunde zaehlen, wie sauber der vordere Abschnitt ist
  while(st.ph<GOALS.length-1&&GOALS[st.ph].val(st)>=goalN(st.ph)){st.ph++;const neu=Object.keys(OPEN).filter(k=>openAt(k)===st.ph).map(k=>BT[k]?BT[k].name:k==='copy'?'Kopieren':'Doppelband');
    toast(st.ph===GOALS.length-1?'Alles freigeschaltet · Jetzt muss alles Pfand und jedes Zelt von der Wiese':'Ziel erreicht'+(neu.length?' · Neu: '+neu.join(', '):''));sfx('goal');ui.newT=performance.now()}}
let jamT=0,jamN=0; // Warnton: einmal je Sekunde zaehlen, wie viele Bauteile stocken
function update(dt){if(st.done||(st.hof&&st.hof.over))return;st.t+=dt;if(hofOn())updHof(dt);{const r=raining();if(r!==rainT){rainT=r;if(ort().mud&&st.t>1)toast(r?'Es regnet · Im Matsch geht alles langsamer, Bänder laufen weiter':'Der Regen lässt nach')}}updBelts(dt);for(const b of blds)updBld(b,dt);updPlayer(dt);
  for(let k=st.fly.length-1;k>=0;k--){st.fly[k].t+=dt;if(st.fly[k].t>=st.fly[k].d)st.fly.splice(k,1)}
  for(let k=st.pops.length-1;k>=0;k--){st.pops[k].t+=dt;if(st.pops[k].t>1.3)st.pops.splice(k,1)}
  if(ui.resetArm>0)ui.resetArm-=dt;
  goals();
  if(st.t-jamT>1||st.t<jamT){jamT=st.t;let n=0;for(const b of blds)if(jam(b))n++;if(n>jamN)sfx('warn');jamN=n}
  if(ui.busyT>st.t)ui.busyT=st.t;
  if(!ui.tut&&st.left[0]+st.left[1]+st.left[2]+st.left[3]===0&&!st.tl&&!st.player.bag.length&&!AUTO.q.length&&st.t-ui.busyT>3&&blds.every(b=>!isSt(b)||(!b.buf.length&&b.helpers.every(h=>!h.load.length))))finish()}

export {raining,accept,ideaCost,research,hofNeed,stat,ufPair,away,mSpd,hofGap,grNear,hofN,newHof,jam,jamWhy,msg,pop,straightOut,tryPush,update};
