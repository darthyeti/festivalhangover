// Montagmorgen: Firma
// Alles, was ueber eine Partie hinaus bleibt (G-05 bis G-08): Sterne je Ort, Ausruestung, Erfolge, Uebertragung des Spielstands. Eigener Eintrag im Browser, kein Spielstand geht verloren.
import {BT,EQ,FOR,ORTE,TY} from './konstanten.js';
import {fo,hofOn,ort,st,toast,ui} from './zustand.js';
import {blds} from './welt.js';
import {jam} from './logik.js';
import {sfx} from './ton.js';

const KEY='festivalhangover-firma';let F={fest:0,hof:0,n:0,eq:'',erf:{},ok:{}};
try{const d=JSON.parse(localStorage.getItem(KEY)||'null');if(d)F=Object.assign(F,d)}catch(e){}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(F))}catch(e){}}
const num=k=>{try{return+localStorage.getItem(k)||0}catch(e){return 0}};

// Sterne: ein Stern fuers Aufraeumen, einer fuer mindestens Silber nach Zeit, einer fuer mindestens Silber nach Gewinn. Sie ergeben sich aus den Bestwerten, alte Bestwerte zaehlen also mit.
// Der Hof: Stufe 8, erstes Festival, drittes Festival.
const suf=v=>v===2?'-lang1':v===1?'-schwer2':v>3?'-'+ORTE[v].id+'1':'';
const bestT=v=>num('festivalhangover-best'+suf(v)),bestM=v=>num('festivalhangover-best'+suf(v)+'-geld');
let starC={t:-1e9,v:null};
function stars(v){if(performance.now()-starC.t>400||!starC.v){starC={t:performance.now(),v:ORTE.map((o,i)=>i===1?0:i===3?(num('festivalhangover-best-hof3')>=7000||F.hof>=7||F.fest>0?1:0)+(F.fest>0?1:0)+(F.fest>2?1:0):bestT(i)?1+(bestT(i)<=o.m[1].m*60?1:0)+(bestM(i)>=o.pf[1].e?1:0):0)}}return starC.v[v]}
const allStars=()=>ORTE.reduce((a,o,i)=>a+stars(i),0);
const ortFree=v=>v===8?F.fest>0:allStars()>=(ORTE[v].st||0);

// Ausruestung: genau ein Stueck je Partie auf der Wiese, frei nach Sternen
const eqFree=q=>allStars()>=q.st,eqNow=()=>{const q=EQ.find(e=>e.k===F.eq);return q&&eqFree(q)?q.k:''};
function eqNext(){const L=[''].concat(EQ.filter(eqFree).map(q=>q.k)),i=L.indexOf(eqNow());F.eq=L[(i+1)%L.length];keep()}

// Erfolge: k Kennung, n Name, d Bedingung in Worten, f Pruefung in der laufenden Partie. Laeuft einmal je Sekunde.
const wiese=()=>!hofOn()&&!ui.tut,won=v=>wiese()&&st.done&&ui.ort===v,mach=()=>blds.filter(b=>BT[b.k].inp).length;
const ERF=[
 {k:'band',n:'Läuft bei dir',d:'500 Stück kommen per Band an.',f:()=>wiese()&&st.viaBelt>=500},
 {k:'pal',n:'Auf Holz',d:'Liefere die erste Palette.',f:()=>wiese()&&st.sold[7]>0},
 {k:'pal60',n:'Palettenkönig',d:'60 Paletten in einer Partie.',f:()=>wiese()&&st.sold[7]>=60},
 {k:'lkw',n:'Abfahrt',d:'Belade den ersten Lkw an der Rampe.',f:()=>wiese()&&st.sold[14]>0},
 {k:'lkw10',n:'Spedition',d:'Zehn Lkw-Ladungen in einer Partie.',f:()=>wiese()&&st.sold[14]>=10},
 {k:'gold2',n:'Königsdisziplin',d:'Gold nach Zeit und Gewinn zugleich.',f:()=>wiese()&&st.done&&st.t<=ort().m[0].m*60&&st.money>=ort().pf[0].e},
 {k:'mini',n:'Weniger ist mehr',d:'Ein Festival mit höchstens fünf Maschinen aufräumen.',f:()=>wiese()&&st.done&&mach()<=5&&ui.ort!==4},
 {k:'dorf',n:'Dorfgespräch',d:'Räume das Dorffest auf.',f:()=>won(4)},
 {k:'strand',n:'Strandgut',d:'Räume das Strandfestival auf.',f:()=>won(5)},
 {k:'regen',n:'Gummistiefel',d:'Räume das Schlammfestival auf.',f:()=>won(6)},
 {k:'nacht',n:'Bis die Sonne kommt',d:'Räume die Elektronacht auf.',f:()=>won(7)},
 {k:'eigen',n:'Kreislauf geschlossen',d:'Räume dein eigenes Festival auf.',f:()=>won(8)},
 {k:'rein',n:'Sauber getrennt',d:'Erreiche im Hof Stufe 8 ohne einen Fehlwurf.',f:()=>hofOn()&&st.hof.lv>=7&&!st.hof.bad},
 {k:'eil',n:'Eilbote',d:'Zehn Eilaufträge erledigt, keinen verpasst.',f:()=>hofOn()&&st.hof.done>=10&&!st.hof.miss},
 {k:'strom',n:'Unter Strom',d:'Ein Heizkraftwerk versorgt acht Maschinen zugleich.',f:()=>hofOn()&&blds.filter(b=>b.pw).length>=8},
 {k:'fest',n:'Die Tore sind offen',d:'Eröffne im Hof das nächste Festival.',f:()=>hofOn()&&st.hof.fn>=1},
 {k:'fest3',n:'Tourmanager',d:'Eröffne drei Festivals auf demselben Hof.',f:()=>hofOn()&&st.hof.fn>=3},
 {k:'klug',n:'Ideenreich',d:'Erforsche alles.',f:()=>hofOn()&&FOR.every(f=>fo(f.k)>=f.max)},
 {k:'kopie',n:'Aus eins mach zwei',d:'Kopiere mindestens 25 Bauteile auf einmal.',f:()=>ui.cpN>=25},
 {k:'ruhe',n:'Alles im Fluss',d:'Zwölf Maschinen laufen, nichts staut.',f:()=>mach()>=12&&blds.filter(b=>b.t>=0).length>=10&&!blds.some(b=>jam(b))}];
let erfT=0;
function erfTick(){if(ui.tut)return;const now=performance.now();if(now-erfT<1000)return;erfT=now;
  if(hofOn()&&st.hof.lv>F.hof){F.hof=st.hof.lv;starC.v=null;keep()}
  if(hofOn()&&st.hof.fn>F.fest){F.fest=st.hof.fn;starC.v=null;keep()}
  if(navigator.webdriver&&!ui.erfOn)return;for(const e of ERF)if(!F.erf[e.k]&&e.f()){F.erf[e.k]=Date.now();keep();toast('Erfolg: '+e.n);sfx('goal');break}}
// Meldung nach einer Partie, falls neue Orte oder neue Ausruestung frei wurden
function news(before){const a=[];const n=allStars();for(const o of ORTE)if(o.st&&before<o.st&&n>=o.st)a.push(o.n);for(const q of EQ)if(q.st&&before<q.st&&n>=q.st)a.push(q.n);return a}

// Uebertragung (G-08): alle Eintraege des Spiels in einen Text, gepackt, wenn der Browser es kann. FH1 gepackt, FH0 roh. Fremde Schluessel werden beim Einspielen nicht angenommen.
const mine=k=>/^(festivalhangover|montagmorgen2)[-\w]*$/.test(k);
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const pipe=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
async function exportCode(){const d={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(mine(k))d[k]=localStorage.getItem(k)}const u=new TextEncoder().encode(JSON.stringify(d));
  if(typeof CompressionStream!=='undefined')try{return'FH1'+b64(await pipe(u,new CompressionStream('deflate')))}catch(e){}return'FH0'+b64(u)}
async function readCode(txt){const s=String(txt).replace(/\s+/g,''),v=s.slice(0,3);if(v!=='FH0'&&v!=='FH1')throw Error('Das ist kein Spielstand von Festivalhangover.');let u;try{u=un64(s.slice(3));if(v==='FH1')u=await pipe(u,new DecompressionStream('deflate'))}catch(e){throw Error('Der Text ist unvollständig oder beschädigt.')}
  let d;try{d=JSON.parse(new TextDecoder().decode(u))}catch(e){throw Error('Der Text ist unvollständig oder beschädigt.')}const o={};let n=0;for(const k in d)if(mine(k)&&typeof d[k]==='string'){o[k]=d[k];n++}if(!n)throw Error('Der Text enthält keinen Spielstand.');return o}
// Ersetzt alles auf diesem Geraet. ui.noSave verhindert, dass die Seite beim Neuladen den alten Stand darueberschreibt.
function applyCode(o){const old=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(mine(k))old.push(k)}ui.noSave=true;const bak=old.map(k=>[k,localStorage.getItem(k)]);
  try{old.forEach(k=>localStorage.removeItem(k));for(const k in o)localStorage.setItem(k,o[k])}catch(e){for(const k in o)localStorage.removeItem(k);bak.forEach(q=>localStorage.setItem(q[0],q[1]));ui.noSave=false;throw Error('Der Speicher dieses Browsers ist voll.')}}
// Fenster aus normalen Seitenelementen: Kopieren und Einfuegen geht damit auf dem iPad wie gewohnt
function openMove(){if(document.getElementById('umzug'))return;const D=document.createElement('div');D.id='umzug';D.style.cssText='position:fixed;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;background:rgba(8,14,12,.8);font:15px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#f3efe2;touch-action:auto';
  const B='padding:11px 16px;border-radius:11px;border:1px solid rgba(255,255,255,.28);color:#fff;font:600 14px system-ui,-apple-system,sans-serif;background:',inp='box-sizing:border-box;width:100%;border-radius:10px;border:1px solid #59636a;background:#0f1415;color:#cfd8dc;padding:9px;font:12px ui-monospace,monospace;resize:none;-webkit-user-select:text;user-select:text';
  D.innerHTML='<div style="box-sizing:border-box;width:min(620px,94vw);max-height:96vh;overflow:auto;background:#1a2122;border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:18px 22px"><div style="font-weight:600;font-size:19px">Auf ein anderes Gerät umziehen</div>'+
   '<p style="color:#aeb7bc;margin:8px 0">Alle Partien, Bestwerte, Sterne und Erfolge in einem Text. Kopiere ihn hier, schick ihn dir selbst und füge ihn auf dem anderen Gerät unten ein.</p>'+
   '<textarea id="uz1" readonly rows="3" style="'+inp+'">Einen Moment …</textarea><div style="display:flex;gap:8px;margin:8px 0 14px"><button id="uzc" style="'+B+'#3f8f4f">Text kopieren</button><button id="uzf" style="'+B+'#2a5561">Als Datei sichern</button></div>'+
   '<textarea id="uz2" rows="3" placeholder="Text vom anderen Gerät hier einfügen" style="'+inp+'"></textarea><div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button id="uzi" style="'+B+'#94452f">Einspielen</button><label style="'+B+'#2a5561">Datei wählen<input id="uzl" type="file" accept=".txt,text/plain" style="display:none"></label><span style="flex:1"></span><button id="uzx" style="'+B+'#3c454b">Schließen</button></div><div id="uzm" style="min-height:20px;margin-top:9px;color:#ffe27a"></div></div>';
  document.body.appendChild(D);const $=q=>D.querySelector('#'+q),say=t=>{$('uzm').textContent=t;$('uzm').scrollIntoView({block:'nearest'})};for(const e of ['pointerdown','pointermove','pointerup','keydown','wheel'])D.addEventListener(e,q=>q.stopPropagation());let arm=null;
  exportCode().then(t=>{$('uz1').value=t});$('uzx').onclick=()=>D.remove();
  $('uzc').onclick=async()=>{const a=$('uz1');try{await navigator.clipboard.writeText(a.value);say('Kopiert.')}catch(e){a.focus();a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}say(ok?'Kopiert.':'Der Text ist markiert, bitte von Hand kopieren.')}};
  $('uzf').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('uz1').value],{type:'text/plain'}));a.download='festivalhangover-spielstand.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};
  $('uzl').onchange=async e=>{const f=e.target.files[0];if(f){$('uz2').value=await f.text();arm=null;say('Datei gelesen. Jetzt Einspielen.')}};$('uz2').oninput=()=>{arm=null;$('uzi').textContent='Einspielen'};
  $('uzi').onclick=async()=>{try{const o=await readCode($('uz2').value);if(!arm){arm=1;$('uzi').textContent='Ja, alles hier ersetzen';say('Das ersetzt alle Spielstände und Bestwerte auf diesem Gerät. Noch einmal tippen zum Bestätigen.');return}applyCode(o);location.reload()}catch(e){arm=null;$('uzi').textContent='Einspielen';say(e.message)}}}

export {ERF,F,allStars,applyCode,bestM,bestT,eqFree,eqNext,eqNow,erfTick,exportCode,news,openMove,ortFree,readCode,stars};
