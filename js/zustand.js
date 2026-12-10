// Montagmorgen: Zustand
// Spielstand st, Bedienzustand ui, Kamera. Nur dieses Modul weist st neu zu (resetState).
import {HOF_LV,HOF_OPEN,BT,UNP,MEDALS,MEDALS_H,MEDALS_L,PROFIT,PROFIT_H,PROFIT_L,SAVE_KEY,OPEN,T,WH} from './konstanten.js';

let st;
function resetState(){st=newState()}
// walk: Schalter am Feld Laufen. An: Die Figur folgt dem Finger. Aus (Karte): Ziehen bewegt die Karte, die Figur bleibt stehen.
const ui={hof:false,seed:0,seedNext:0,port:false,big:false,fT:0,o2T:0,pau:false,tut:null,hard:false,walk:true,bestM:0,newBestM:false,start:false,endT:0,best:0,newBest:false,falls:[],tool:'walk',rot:0,sel:null,topoDirty:true,orderDirty:true,mmT:0,resetArm:0,undo:[],step:null,undoing:false,move:null,planA:null,plan:null,menu:false,saved:false,groundDirty:false,planCross:true,toast:null,newT:-9,goalMin:false,busyT:0};
const cam={x:300,y:WH/2,z:1,follow:true};
function newState(){return{o2:false,fp:0,money:0,earned:0,t:0,done:false,up:{bag:0,shoe:0,crew:0,range:0,belt:0},ph:0,viaBelt:0,rest:null,left:[0,0,0,0],total:0,tl:0,tt:0,hof:null,sold:new Array(28).fill(0),
  player:{x:5*T,y:26.5*T,tx:5*T,ty:26.5*T,bag:[],cool:0,ucool:0,ph:0,dir:0,walk:false},fly:[],pops:[],hint:0,lastMsg:-9}}
const upPrice=u=>Math.round(u.base*Math.pow(u.g,st.up[u.k])/10)*10;

// Abgeleitete Werte aus Verbesserungen und Zielen
// Abbautrupp: kein Umkreis, die Arbeiter laufen ueber die ganze Wiese (Wunsch von Till nach T-014). Weite Wege kosten Zeit, das ist die Grenze
const stR=()=>(8+3*st.up.range)*T,abR=()=>1e9,bspd=()=>3+1.5*st.up.belt,hofLv=()=>st.hof?st.hof.lv:0,isOpen=k=>hofOn()?!(HOF_OPEN[k]>hofLv()):!(OPEN[k]>st.ph),openAt=k=>hofOn()?(HOF_OPEN[k]==null?0:HOF_OPEN[k]+1):OPEN[k],isSt=b=>b.k==='station'||b.k==='ab';
// Sorten, die ein Sortierer waehlen kann. Mit jeder Presse kommt ihr Ballen dazu, mit dem Abbautrupp Plane und Gestaenge
// Im Hof kennt der Sortierer nur, was es auf der erreichten Stufe schon gibt: Ware aus den Lkw, Erzeugnisse freier Maschinen und den Inhalt gemischter Ware, sobald der Entpacker frei ist
const HSORT=[4,11,17,18,19,5,10,22,23,3,2,25,15,16,6,7,12,13],hofHas=()=>{const lv=hofLv(),h=new Set();for(let i=0;i<=lv;i++)for(const q of HOF_LV[i].add)h.add(q[0]);for(const k in HOF_OPEN)if(HOF_OPEN[k]<=lv&&BT[k]&&BT[k].inp&&k!=='ent')h.add(BT[k].out);if(HOF_OPEN.ent<=lv)for(const t of [...h])if(UNP[t])for(const m of UNP[t])h.add(m);return h};
const hofOn=()=>ui.hof&&!ui.tut,sorts=()=>{if(hofOn()){const h=hofHas();return[100,101,102,103].concat(HSORT.filter(t=>h.has(t)))}const a=[0,1,2,3];if(isOpen('pd'))a.push(4);if(isOpen('pp'))a.push(5);if(isOpen('ab'))a.push(8,9);if(isOpen('ks'))a.push(6);if(isOpen('cp'))a.push(10,11);if(isOpen('rampe'))a.push(7,12,13);return a},nSort=()=>sorts().length,nextSort=f=>{const a=sorts();return a[(a.indexOf(f)+1)%a.length]};
// Stufe (E-023): Schwer hat eigene Wertung, eigenen Spielstand und eigene Bestwerte (Anhang '-schwer2': die 2 seit Version 60, weil der Waldstreifen die Wiese geaendert hat, alte Staende und Bestwerte gelten nicht mehr)
// Lange Partie (E-025 b): ui.big, immer zusammen mit ui.hard (vorn dieselbe Wiese mit Wald und See). locked(): der hintere Abschnitt ist noch hinter dem Bauzaun
const medals=()=>ui.big?MEDALS_L:ui.hard?MEDALS_H:MEDALS,profit=()=>ui.big?PROFIT_L:ui.hard?PROFIT_H:PROFIT,lvl=()=>ui.hof?'-hof3':ui.big?'-lang1':ui.hard?'-schwer2':'',saveKey=()=>SAVE_KEY+lvl(),locked=()=>ui.big&&!ui.tut&&!st.o2;
function toast(txt){ui.toast={txt,t:performance.now()}}

export {hofLv,openAt,hofHas,hofOn,locked,medals,profit,lvl,saveKey,abR,bspd,cam,isOpen,isSt,nSort,nextSort,sorts,resetState,st,stR,toast,ui,upPrice};
