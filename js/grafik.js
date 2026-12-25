// Montagmorgen: Grafik
// Vorgerenderte Ebenen, Sprites, Zeichenfunktionen, Oberflaeche.
import {KW_R,HOF_LV,HOF_OPEN,HOF_CHAINS,GRP,GRP_OF,DGRP,DGN,HOF_OUT,HOF_REST,HOF_BAD,GR_R,GR_CAP,setH,FRONT_W,MAXC,OPEN2,PROFIT,HOTKEY,LAST_TENTS,TENT_TIME,AUTO_CAP,AUTO_RATE,MEDALS,BT,DX,DY,FONT,H,LS,MH,MW,GOALS,OPEN,PS,RAW,SAVE_KEY,ST_CAP,T,TENT_COST,TOOLS,TY,UPS,VERSION,VIEW,W,WH,WIDE_COST,WW,euro,rng} from './konstanten.js';
import {fo,byIdea,pileMax,grRate,lagCap,hofLv,openAt,sorts,hofOn,locked,medals,profit,saveKey,bspd,cam,isOpen,isSt,nextSort,st,stR,toast,ui,upPrice} from './zustand.js';
import {site,pile,ends,nPX,addItems,belts,blds,blocked,camps,cells,foot,grid,items,near,obsList,pathDist,pathX,pathY,solid} from './welt.js';
import {clipCost,clipOk,buyUp,canBuild,canMove,confirmPlan,demolish,freeTile,price,save,toggleCross,topo,undo} from './bauen.js';
import {hofNeed,ideaCost,jam,jamWhy,grNear,hofN,hofGap} from './logik.js';
import {drawStat,drawSite,drawUf,drawIdeas,drawFest,nightFest,ideaBtn} from './schau.js';
import {setVol,sfx,volName} from './ton.js';
import {start,turn} from './eingabe.js';

const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let S=1,DPR=1,offX=0,offY=0,groundL,itemL,itemG,mmL,spr=[];
function dropItemLayer(){itemG=null}
function dropLayers(){groundL=null;freshL=null;mmL=null;grassNear=null;itemG=null;MM.w=MW*2;MM.x=1264-MM.w} // andere Kartengroesse (E-025): alle Ebenen neu anlegen, Minikarte in der Breite anpassen
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
function rr(g,x,y,w,h,r){r=Math.min(r,w/2,h/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function shade(hex,a){const n=parseInt(hex.slice(1),16),t=a<0?0:255,p=Math.abs(a);const c=v=>Math.round((t-v)*p+v);return'rgb('+c(n>>16)+','+c(n>>8&255)+','+c(n&255)+')'}
function lg(g,x0,y0,x1,y1,stops){const gr=g.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>gr.addColorStop(i/(stops.length-1),s));return gr}
function itemShape(g,m,v){
  if(m>=15){ // Wertstoffhof (E-034 a): Altpapier, Papierballen, Elektroschrott, Metallgranulat
    if(m===15){for(let q=0;q<3;q++){g.fillStyle=['#d9c9a3','#c8b48a','#e6dcc0'][q];g.save();g.rotate((q-1)*0.16);g.fillRect(-7,-4.5+q*1.2,13,7);g.strokeStyle='rgba(60,45,20,.45)';g.lineWidth=0.5;g.strokeRect(-7,-4.5+q*1.2,13,7);g.restore()}g.fillStyle='rgba(60,45,20,.5)';g.fillRect(-4,-1,7,0.8);g.fillRect(-4,1,5,0.8)}
    else if(m===16){rr(g,-7.5,-6,15,12,1.5);g.fillStyle=lg(g,0,-6,0,6,['#d2b282','#a98152']);g.fill();g.strokeStyle='rgba(50,35,15,.6)';g.lineWidth=0.7;g.stroke();g.fillStyle='rgba(70,50,25,.35)';for(let q=-4;q<6;q+=2.4)g.fillRect(-7,q,14,0.7);g.fillStyle='#3d4549';g.fillRect(-3.2,-6,1.3,12);g.fillRect(2,-6,1.3,12)}
    else if(m===17){rr(g,-7.5,-5,15,10,1.3);g.fillStyle='#2f6b46';g.fill();g.strokeStyle='#17301f';g.lineWidth=0.7;g.stroke();g.fillStyle='#22282b';g.fillRect(-4.5,-2.5,5,5);g.fillStyle='#d9b23a';for(let q=0;q<3;q++){g.fillRect(-6.5,-3.4+q*2.6,1.6,1);g.fillRect(1,-3.4+q*2.6,1.6,1)}g.fillStyle='#b9c3c8';g.fillRect(3.4,-3.4,2.8,2.2);g.fillRect(3.4,0.6,2.8,2.6)}
    else if(m===18){g.beginPath();g.moveTo(-6.5,6);g.lineTo(-5.5,-3);g.quadraticCurveTo(0,-7.5,5.5,-3);g.lineTo(6.5,6);g.closePath();g.fillStyle=lg(g,0,-6,0,6,['#e6a85a','#b56a22']);g.fill();g.strokeStyle='rgba(70,35,5,.7)';g.lineWidth=0.7;g.stroke();g.fillStyle='#f3e3c0';g.fillRect(-3.5,-0.5,7,3.4);g.fillStyle='rgba(70,35,5,.6)';g.fillRect(-2.5,0.6,5,0.8)}
    else if(m===19){g.beginPath();g.moveTo(-7,-4);g.lineTo(7,-4);g.lineTo(5,6.5);g.lineTo(-5,6.5);g.closePath();g.fillStyle=lg(g,0,-4,0,7,['#4a4f55','#22262a']);g.fill();g.strokeStyle='#101214';g.lineWidth=0.7;g.stroke();g.beginPath();g.ellipse(0,-4,7,2.6,0,0,6.3);g.fillStyle=lg(g,-7,0,7,0,['#ffd23e','#ff7a1e','#ffd23e']);g.fill();g.strokeStyle='#7a2a05';g.stroke()}
    else if(m===20){const bar=(x,y)=>{g.beginPath();g.moveTo(x-5.5,y+2.2);g.lineTo(x-4,y-2.2);g.lineTo(x+4,y-2.2);g.lineTo(x+5.5,y+2.2);g.closePath();g.fillStyle=lg(g,0,y-2.2,0,y+2.2,['#f4f8fa','#a9b4ba']);g.fill();g.strokeStyle='#59636a';g.lineWidth=0.6;g.stroke()};bar(-3.2,3.6);bar(3.2,3.6);bar(0,-1.2)}
    else if(m===21){g.fillStyle=lg(g,0,-6,0,6,['#93a0ad','#4c5864']);g.fillRect(-8,-5.5,16,2.6);g.fillRect(-8,2.9,16,2.6);g.fillRect(-1.6,-3,3.2,6);g.strokeStyle='#2a323a';g.lineWidth=0.6;g.strokeRect(-8,-5.5,16,2.6);g.strokeRect(-8,2.9,16,2.6)}
    else if(m===22){g.beginPath();g.ellipse(0,3,7.5,3.6,0,0,6.3);g.fillStyle='rgba(60,110,140,.35)';g.fill();const C=['#bfe6f8','#8fd0f0','#e6f6fd','#6fb8dc'];for(let q=0;q<14;q++){const a=q*2.4,r=1+(q%5)*1.4;g.fillStyle=C[q%4];g.save();g.translate(Math.cos(a)*r*0.9,1+Math.sin(a)*r*0.55-(5-r)*0.5);g.rotate(q);g.fillRect(-1.3,-0.9,2.6,1.8);g.restore()}}
    else if(m===23){rr(g,-6,-6.5,12,13,2.5);g.fillStyle=lg(g,0,-6,0,7,['#f6f1e4','#cfc8b4']);g.fill();g.strokeStyle='#6a6453';g.lineWidth=0.7;g.stroke();g.fillStyle='#e8c03a';g.fillRect(-6,-1.5,12,4);g.fillStyle='#6a5a10';for(let q=0;q<4;q++){g.beginPath();g.arc(-3.6+q*2.4,0.5,0.7,0,6.3);g.fill()}g.fillStyle='#8a8370';g.fillRect(-3,-7.5,6,1.6)}
    else if(m===24){rr(g,-7.5,-4.5,15,9,4);g.fillStyle=lg(g,0,-4.5,0,4.5,['#8fe0cf','#3f9a8a']);g.fill();g.strokeStyle='#1f5a50';g.lineWidth=0.7;g.stroke();g.beginPath();g.ellipse(-5,0,2.2,4.2,0,0,6.3);g.fillStyle='#d7f4ee';g.fill();g.stroke();g.beginPath();g.ellipse(-5,0,0.9,1.7,0,0,6.3);g.fillStyle='#22302e';g.fill();g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-2,-3.4,8,1)}
    else if(m===25){const C=['#6fb08a','#a8712f','#cfe6d8','#4f8f6a'];[[-4,2,0.3],[2,3,1.2],[0,-2,2.1],[5,-1,0.7],[-5,-3,1.7],[1,1,2.8]].forEach((q,i)=>{g.save();g.translate(q[0],q[1]);g.rotate(q[2]);g.beginPath();g.moveTo(-3,2);g.lineTo(0,-3.2);g.lineTo(3.2,1.6);g.closePath();g.fillStyle=C[i%4];g.fill();g.strokeStyle='rgba(20,50,35,.6)';g.lineWidth=0.5;g.stroke();g.restore()})}
    else if(m===26){g.beginPath();g.moveTo(-6,-2.5);g.lineTo(0,-6.5);g.lineTo(6,-2.5);g.lineTo(6,4);g.lineTo(0,7);g.lineTo(-6,4);g.closePath();g.fillStyle=lg(g,-6,0,6,0,['#b9ecdd','#5fb8a0']);g.fill();g.strokeStyle='#236a58';g.lineWidth=0.7;g.stroke();g.beginPath();g.moveTo(-6,-2.5);g.lineTo(0,1);g.lineTo(6,-2.5);g.moveTo(0,1);g.lineTo(0,7);g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.moveTo(-4,-2.2);g.lineTo(0,-4.8);g.lineTo(1.5,-3.8);g.lineTo(-2.4,-1.2);g.closePath();g.fill()}
    else if(m===28){for(const [x,y,c] of [[3.4,-1.5,'#7fd0e2'],[-3,1,'#e86fa6']]){g.beginPath();g.moveTo(x-5,y-7);g.lineTo(x+5,y-7);g.lineTo(x+3.6,y+6.5);g.lineTo(x-3.6,y+6.5);g.closePath();g.fillStyle=lg(g,x-5,0,x+5,0,[shade(c,0.45),c,shade(c,-0.25)]);g.fill();g.strokeStyle=shade(c,-0.6);g.lineWidth=0.7;g.stroke();g.beginPath();g.ellipse(x,y-7,5,1.7,0,0,6.3);g.fillStyle=shade(c,0.6);g.fill();g.stroke();g.fillStyle='rgba(255,255,255,.75)';g.beginPath();g.arc(x,y-0.5,1.9,0,6.3);g.fill()}}
    else if(m===29){g.beginPath();g.moveTo(0,-9);g.lineTo(10,7);g.lineTo(-10,7);g.closePath();g.fillStyle=lg(g,-9,0,9,0,['#f08a5a','#d9482b','#8f2413']);g.fill();g.strokeStyle='#5a1408';g.lineWidth=0.8;g.stroke();g.beginPath();g.moveTo(0,-9);g.lineTo(3.8,7);g.lineTo(-3.8,7);g.closePath();g.fillStyle='#fff1d6';g.fill();g.stroke();g.beginPath();g.moveTo(0,-1);g.lineTo(1.9,7);g.lineTo(-1.9,7);g.closePath();g.fillStyle='#1b2226';g.fill();g.fillStyle='#ffd23e';g.beginPath();g.moveTo(0,-12.5);g.lineTo(5,-10.8);g.lineTo(0,-9);g.closePath();g.fill()}
    else if(m===30){g.save();g.rotate(-0.12);rr(g,-7,-8.5,13,17,1);g.fillStyle='#f2c230';g.fill();g.strokeStyle='#6a5008';g.lineWidth=0.8;g.stroke();g.fillStyle='#c0392b';g.fillRect(-5,-6.5,9,3.4);g.fillStyle='#3a2a08';for(let q=0;q<4;q++)g.fillRect(-5,-1.4+q*2.3,q%2?6:9,1);g.restore()}
    else if(m===31){g.strokeStyle='#59636a';g.lineWidth=1.7;const L=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let q=2;q<p.length;q+=2)g.lineTo(p[q],p[q+1]);g.stroke()};L(-9.5,-5,9.5,-5);L(-9.5,4.5,9.5,4.5);g.lineWidth=1.1;L(-9,4.5,-4.5,-5,0,4.5,4.5,-5,9,4.5);g.strokeStyle='#dfe6ea';g.lineWidth=0.7;L(-9.5,-5.5,9.5,-5.5);L(-9.5,4,9.5,4)}
    else if(m===32){g.fillStyle='rgba(255,236,150,.55)';g.beginPath();g.moveTo(2,-1);g.lineTo(11,4);g.lineTo(5,11);g.closePath();g.fill();g.save();g.rotate(0.75);rr(g,-7.5,-4.6,12,9.2,2);g.fillStyle=lg(g,0,-5,0,5,['#6b747a','#22282b']);g.fill();g.strokeStyle='#101314';g.lineWidth=0.7;g.stroke();g.beginPath();g.ellipse(4.5,0,2,4.6,0,0,6.3);g.fillStyle='#ffe27a';g.fill();g.stroke();g.restore();g.strokeStyle='#aab4ba';g.lineWidth=1.3;g.beginPath();g.arc(-1.5,-2,7,2.6,4.6);g.stroke()}
    else{rr(g,-7.5,-4.5,15,9,4);g.fillStyle=lg(g,0,-4.5,0,4.5,['#fbf6e8','#cfc4a6']);g.fill();g.strokeStyle='#7a6f52';g.lineWidth=0.7;g.stroke();g.beginPath();g.ellipse(-5,0,2.2,4.2,0,0,6.3);g.fillStyle='#fffaf0';g.fill();g.stroke();g.beginPath();g.ellipse(-5,0,0.9,1.7,0,0,6.3);g.fillStyle='#8a6a3a';g.fill();g.strokeStyle='rgba(122,111,82,.5)';g.beginPath();g.moveTo(-1,-4.4);g.lineTo(-1,4.4);g.moveTo(3,-4.4);g.lineTo(3,4.4);g.stroke()}
    return}
  if(m===0){const band=['#c62f2f','#2a66b8','#e7b923','#2f9a55'][v];
    rr(g,-7.5,-4,15,8,1.7);g.fillStyle=lg(g,0,-4,0,4,['#f4f7f8','#b4bdc3','#6c757b']);g.fill();
    g.save();g.clip();g.fillStyle=band;g.globalAlpha=0.88;g.fillRect(-4.6,-4,8.4,8);g.globalAlpha=1;
    g.fillStyle='rgba(255,255,255,.6)';g.fillRect(-7,-2.7,14,1.1);g.fillStyle='rgba(0,0,0,.22)';g.fillRect(-7.5,2.2,15,1.8);g.restore();
    g.fillStyle='#e6ebee';g.fillRect(-7.5,-3.3,1.3,6.6);g.fillRect(6.2,-3.3,1.3,6.6);
    rr(g,-7.5,-4,15,8,1.7);g.strokeStyle='rgba(30,36,40,.55)';g.lineWidth=0.6;g.stroke()}
  else if(m===1){const lab=['#e2473a','#2d9a4c','#f08a1c','#3f6fd1'][v];
    g.beginPath();g.moveTo(-10,-1.5);g.quadraticCurveTo(-10,-3.9,-7.5,-3.9);g.lineTo(3.5,-3.9);g.quadraticCurveTo(6,-3.6,7,-1.9);g.lineTo(9,-1.9);g.lineTo(9,1.9);g.lineTo(7,1.9);
    g.quadraticCurveTo(6,3.6,3.5,3.9);g.lineTo(-7.5,3.9);g.quadraticCurveTo(-10,3.9,-10,1.5);g.closePath();
    g.fillStyle=lg(g,0,-4,0,4,['rgba(235,247,255,.92)','rgba(160,208,236,.8)','rgba(96,150,186,.85)']);g.fill();
    g.save();g.clip();g.fillStyle=lab;g.fillRect(-6,-4,6.5,8);g.fillStyle='rgba(255,255,255,.7)';g.fillRect(-9.5,-2.6,13,0.9);g.fillStyle='rgba(20,60,90,.2)';g.fillRect(-10,2.3,17,1.6);g.restore();
    g.strokeStyle='rgba(40,90,125,.7)';g.lineWidth=0.6;g.stroke();g.fillStyle=shade(lab,-0.15);rr(g,9,-2.2,2.3,4.4,0.8);g.fill()}
  else if(m===2){const body=v%2?'#7a4a1c':'#3f6b2c';
    g.beginPath();g.moveTo(-10,-2);g.quadraticCurveTo(-10,-3.4,-8.5,-3.4);g.lineTo(1.5,-3.4);g.quadraticCurveTo(4.5,-3,6,-1.5);g.lineTo(9.5,-1.5);g.lineTo(9.5,1.5);g.lineTo(6,1.5);
    g.quadraticCurveTo(4.5,3,1.5,3.4);g.lineTo(-8.5,3.4);g.quadraticCurveTo(-10,3.4,-10,2);g.closePath();
    g.fillStyle=lg(g,0,-3.4,0,3.4,[shade(body,0.35),body,shade(body,-0.45)]);g.fill();
    g.save();g.clip();g.fillStyle='#efe6cf';g.fillRect(-7,-3.4,6,6.8);g.fillStyle=v<2?'#b3261e':'#1f5fa8';g.fillRect(-5.6,-1.5,3.2,3);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(-9.5,-2.4,18,0.8);g.restore();
    g.strokeStyle='rgba(25,18,8,.6)';g.lineWidth=0.6;g.stroke();g.fillStyle='#d9b23a';rr(g,9.3,-1.9,1.7,3.8,0.5);g.fill()}
  else if(m===3||m===6){const c=m===6?'#b23a2e':(v%2?'#d14b3c':'#d9a521');rr(g,-9,-7,18,14,1.5);g.fillStyle=lg(g,-9,-7,9,7,[shade(c,0.2),c,shade(c,-0.3)]);g.fill();g.strokeStyle='rgba(30,10,5,.6)';g.lineWidth=0.7;g.stroke();
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){g.fillStyle=m===6?'#d9b23a':'rgba(20,10,5,.55)';g.beginPath();g.arc(-6+i*4,-4+j*4,1.45,0,6.3);g.fill()}
    g.fillStyle='rgba(255,255,255,.25)';g.fillRect(-8.5,-6.5,17,1.2)}
  else if(m===4||m===5){const a=m===4?['#f1f4f6','#aab3b9','#6c757b']:['#c4e8fa','#6fb3d9','#3d7fa8'];rr(g,-8.5,-8.5,17,17,1.5);g.fillStyle=lg(g,-8,-8,8,8,a);g.fill();g.strokeStyle='rgba(20,30,40,.6)';g.lineWidth=0.7;g.stroke();
    g.strokeStyle='rgba(0,0,0,.2)';g.lineWidth=0.6;for(let q=-5;q<=5;q+=3.3){g.beginPath();g.moveTo(-8,q);g.lineTo(8,q+(q>0?1.2:-1.2));g.stroke()}
    g.strokeStyle='#23282b';g.lineWidth=1.1;g.beginPath();g.moveTo(-3,-8.5);g.lineTo(-3,8.5);g.moveTo(3,-8.5);g.lineTo(3,8.5);g.stroke();
    if(m===4){g.fillStyle='#c62f2f';g.fillRect(-7,-5,2.5,2.5);g.fillStyle='#e7b923';g.fillRect(4.5,2,2.5,2.5);g.fillStyle='#2a66b8';g.fillRect(-1,3,2.5,2.5)}}
  else if(m===12){g.fillStyle='#8a6238';g.fillRect(-10,6,20,3);g.fillStyle='#5f4324';g.fillRect(-9,8.4,4,1.6);g.fillRect(-2,8.4,4,1.6);g.fillRect(5,8.4,4,1.6);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const cx=-9.4+i*9.6,cy=-9+j*7.6;rr(g,cx,cy,9.2,7.2,1);g.fillStyle=lg(g,cx,cy,cx+9,cy+7,['#d86a52','#b23a2e','#7f261d']);g.fill();g.fillStyle='#d9b23a';for(let q=0;q<3;q++){g.beginPath();g.arc(cx+2.3+q*2.3,cy+3.6,0.9,0,6.3);g.fill()}}
    g.strokeStyle='rgba(40,12,8,.6)';g.lineWidth=0.6;g.strokeRect(-9.4,-9,18.8,14.8)} // Getraenkepalette: vier volle Kaesten auf Holz
  else if(m===13){rr(g,-10,-7,20,14,1.5);g.fillStyle=lg(g,-10,-7,10,7,['#63b890','#3d8f6a','#235740']);g.fill();g.strokeStyle='rgba(8,40,26,.75)';g.lineWidth=0.8;g.stroke();g.strokeStyle='rgba(8,40,26,.4)';g.lineWidth=0.7;for(let q=-7;q<=7;q+=2.8){g.beginPath();g.moveTo(q,-6);g.lineTo(q,6);g.stroke()}
    g.fillStyle='rgba(255,255,255,.28)';g.fillRect(-9.2,-6.2,18.4,1.2);g.fillStyle='#e9b91c';g.fillRect(-10,3.6,20,1.6);g.fillStyle='#1b2226';g.fillRect(-8.5,7,3,1.6);g.fillRect(5.5,7,3,1.6)} // Wertstoffcontainer: gerippter Kasten mit gelbem Streifen
  else if(m===14)truck(g,-11,-6,0.62,1); // Lkw-Ladung: kleiner Lkw
  else if(m===8){rr(g,-8.5,-6,17,12,2);g.fillStyle=lg(g,-8,-6,8,6,['#6fd0bd','#3fa392','#23695d']);g.fill();g.strokeStyle='rgba(10,50,44,.7)';g.lineWidth=0.7;g.stroke();
    g.strokeStyle='rgba(10,50,44,.45)';g.lineWidth=0.7;g.beginPath();g.moveTo(-8.5,-1.5);g.lineTo(8.5,-1.5);g.moveTo(-8.5,2.5);g.lineTo(8.5,2.5);g.stroke();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-7.5,-5.2,15,1.2);g.fillStyle='#d9dfe2';g.beginPath();g.arc(-6,4.3,0.9,0,6.3);g.arc(6,4.3,0.9,0,6.3);g.fill()}
  else if(m===9){for(let q=0;q<3;q++){const y=-3.6+q*3.6;rr(g,-10,y-1.2,20,2.4,1.2);g.fillStyle=lg(g,0,y-1.2,0,y+1.2,['#f1f4f6','#aab3b9','#6c757b']);g.fill();g.strokeStyle='rgba(30,36,40,.6)';g.lineWidth=0.5;g.stroke()}
    g.fillStyle='#23282b';g.fillRect(-5.5,-5.4,1.6,10.8);g.fillRect(3.9,-5.4,1.6,10.8)}
  else if(m===10){rr(g,-8.5,-8.5,17,17,2.5);g.fillStyle=lg(g,-8,-8,8,8,['#8be0cf','#3fa392','#1f5d52']);g.fill();g.strokeStyle='rgba(10,50,44,.7)';g.lineWidth=0.7;g.stroke();
    g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=0.6;for(let q=-5;q<=5;q+=2.5){g.beginPath();g.moveTo(-8,q);g.lineTo(8,q);g.stroke()}g.strokeStyle='#e9b91c';g.lineWidth=1.2;g.beginPath();g.moveTo(-3,-8.5);g.lineTo(-3,8.5);g.moveTo(3,-8.5);g.lineTo(3,8.5);g.stroke()}
  else if(m===11){rr(g,-9,-8,18,16,1.2);g.fillStyle='#3a4146';g.fill();for(let j=0;j<4;j++)for(let i=0;i<4;i++){g.fillStyle=lg(g,0,-7+j*3.8,0,-4+j*3.8,['#f1f4f6','#8a949a']);g.beginPath();g.arc(-6.2+i*4.1,-5.6+j*3.75,1.6,0,6.3);g.fill()}
    g.strokeStyle='rgba(20,24,26,.8)';g.lineWidth=0.7;rr(g,-9,-8,18,16,1.2);g.stroke();g.strokeStyle='#c2572b';g.lineWidth=1.3;g.beginPath();g.moveTo(-9,-2.2);g.lineTo(9,-2.2);g.moveTo(-9,3.4);g.lineTo(9,3.4);g.stroke()}
  else{g.fillStyle='#8a6238';g.fillRect(-12,-11,24,22);g.fillStyle='#6b4a2a';for(let q=-11;q<11;q+=5.5)g.fillRect(-12,q+4,24,1.2);
    const bl=(x,y,a)=>{rr(g,x,y,9.5,9.5,1);g.fillStyle=lg(g,x,y,x+9,y+9,a);g.fill();g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=0.6;g.stroke()};
    bl(-10.5,-9.5,['#f1f4f6','#7d888e']);bl(1,-9.5,['#f1f4f6','#7d888e']);bl(-10.5,0.5,['#c4e8fa','#3d7fa8']);bl(1,0.5,['#f1f4f6','#7d888e']);
    g.strokeStyle='#23282b';g.lineWidth=1;g.strokeRect(-11,-10,22,20.5)}}
function buildSprites(){spr=[];for(let m=0;m<TY.length;m++){spr[m]=[];const nv=m<4?4:1,nr=m<4?12:1;for(let v=0;v<nv;v++){spr[m][v]=[];for(let r=0;r<nr;r++){
  const c=mk(30*PS,30*PS),g=c.getContext('2d');g.setTransform(PS,0,0,PS,15*PS,15*PS);const a=r*Math.PI/6;
  g.save();g.translate(1.6,2.2);g.rotate(a);g.fillStyle='rgba(15,30,10,.33)';g.beginPath();if(m<3)g.ellipse(0,0,9.5,4.2,0,0,6.3);else g.rect(-9,-8,18,16);g.fill();g.restore();
  g.rotate(a);itemShape(g,m,v);spr[m][v][r]=c}}}}
const sp=(m,v,r)=>spr[m][(v||0)%spr[m].length][(r||0)%spr[m][0].length];
function blit(it){itemG.drawImage(sp(it.m,it.v,it.rot),Math.round((it.x-15)*LS),Math.round((it.y-15)*LS),30*LS,30*LS)}
function eraseItem(it){if(!itemG)return;const x0=Math.floor((it.x-16)*LS),y0=Math.floor((it.y-16)*LS),w=Math.ceil(32*LS);
  itemG.save();itemG.beginPath();itemG.rect(x0,y0,w,w);itemG.clip();itemG.clearRect(x0,y0,w,w);const l=[];near(it.x,it.y,36,o=>l.push(o));l.sort((a,b)=>a.i-b.i);l.forEach(blit);itemG.restore()}
function buildItemLayer(){itemL=mk(WW*LS,WH*LS);itemG=itemL.getContext('2d');for(const it of items)if(it.alive)blit(it);updFresh(true)}
// Saubere Wiese (E-020): Wo ein Feld und seine Nachbarn leer sind, erholt sich das Gras. fresh haelt je Feld 0 bis 1 und waechst langsam,
// freshL ist ein Bild mit einem Pixel je Feld. Weich hochskaliert ergibt es einen hellgruenen Schimmer ohne harte Kanten.
const fresh=new Float32Array(MAXC);let freshL=null,freshD=null;
function updFresh(now){if(hofOn())return;if(!freshL){freshL=mk(MW,MH);freshD=freshL.getContext('2d').createImageData(MW,MH)}const d=freshD.data,dirty=i=>cells[i].length>0||blocked[i];
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;let t=1;if(dirty(i)||(x>0&&dirty(i-1))||(x<MW-1&&dirty(i+1))||(y>0&&dirty(i-MW))||(y<MH-1&&dirty(i+MW)))t=0;
    else if(pathDist(x*T+16,y*T+16)<22||(x<10&&y>20&&y<32))t=0; // Wege und Betriebshof bleiben, wie sie sind
    fresh[i]=now?t:fresh[i]+(t-fresh[i])*(t>fresh[i]?0.12:0.5);const p=i*4;d[p]=170;d[p+1]=235;d[p+2]=95;d[p+3]=Math.round(fresh[i]*58)}
  freshL.getContext('2d').putImageData(freshD,0,0);paintFlowers(now?1e9:60)}
function drawFresh(x0,y0,x1,y1){if(!freshL||hofOn())return;const a=Math.max(0,((x0/T)|0)-1),b=Math.max(0,((y0/T)|0)-1),c=Math.min(MW,((x1/T)|0)+2),e=Math.min(MH,((y1/T)|0)+2);
  ctx.imageSmoothingEnabled=true;ctx.drawImage(freshL,a,b,c-a,e-b,a*T,b*T,(c-a)*T,(e-b)*T)} // nur der sichtbare Ausschnitt
// Blumen auf erholten Feldern werden einmal in die Bodenebene gemalt und kosten danach nichts mehr je Bild. flP merkt sich die bemalten Felder.
// Nach einem Neuaufbau des Bodens (ganz oder im Rechteck) sind sie dort weg, buildGround loescht dafuer die Merker.
const FLW=['#f6f3e3','#f2d34a','#f0a0c0','#ffffff'],flP=new Uint8Array(MAXC);
function paintFlowers(max){if(!groundL)return;let g=null,n=0;for(let i=0;i<MW*MH&&n<max;i++){if(flP[i]||fresh[i]<0.8||grid[i])continue;flP[i]=1;let h=(i*2654435761)>>>0;const k=h%4;if(k>2)continue;n++;
    if(!g){g=groundL.getContext('2d');g.setTransform(LS,0,0,LS,0,0);g.globalAlpha=1}const tx=i%MW,ty=(i/MW)|0;
    for(let q=0;q<=k%2;q++){h=(h*1103515245+12345)>>>0;const x=tx*T+4+(h>>>8)%24,y=ty*T+5+(h>>>16)%22;g.fillStyle='rgba(40,90,30,.55)';g.fillRect(x-0.4,y,0.8,2.8);g.fillStyle=FLW[(h>>>24)%4];g.beginPath();g.arc(x,y,1.5,0,6.3);g.fill();g.fillStyle='rgba(150,110,20,.7)';g.fillRect(x-0.4,y-0.4,0.8,0.8)}}}
// Abschluss (Version 55, Till am 30.11.2026: mehr Effekt): Ist die Wiese besenrein, verschwindet die Anlage in einer Welle (nur im Bild, die Daten bleiben),
// dahinter blueht die Wiese auf, die Kamera faehrt heraus, dann erst kommt der Endbildschirm (END_T Sekunden spaeter).
const END_T=2.7,endE=()=>st.done&&ui.endT?(performance.now()-ui.endT)/1000:-1,endAt=x=>0.45+x/MW*1.1,endP=new Uint8Array(MAXC);let endN=0;
function endBloom(){const E=endE();if(E<0){if(endN){endP.fill(0);endN=0}return}if(endN>=MW*MH||!groundL||!freshL)return;let g=null,ch=false;const d=freshD.data;
  for(let i=0;i<MW*MH;i++){if(endP[i])continue;const tx=i%MW,ty=(i/MW)|0;let h=(i*2654435761)>>>0;if(E<endAt(tx)+0.25+(h%100)/300)continue;endP[i]=1;endN++;if(blocked[i]||pathDist(tx*T+16,ty*T+16)<22||(tx<10&&ty>20&&ty<32))continue;
    ch=true;fresh[i]=1;d[i*4]=170;d[i*4+1]=235;d[i*4+2]=95;d[i*4+3]=70;if(!g){g=groundL.getContext('2d');g.setTransform(LS,0,0,LS,0,0);g.globalAlpha=1}
    for(let q=0;q<2+h%3;q++){h=(h*1103515245+12345)>>>0;const x=tx*T+3+(h>>>8)%26,y=ty*T+4+(h>>>16)%24,r=2.4+((h>>>4)%10)/7;g.fillStyle='rgba(40,90,30,.55)';g.fillRect(x-0.6,y,1.2,4.6);g.fillStyle=FLW[(h>>>24)%4];g.beginPath();g.arc(x,y,r,0,6.3);g.fill();g.fillStyle='rgba(150,110,20,.75)';g.fillRect(x-0.9,y-0.9,1.8,1.8)}}
  if(ch)freshL.getContext('2d').putImageData(freshD,0,0)}
// Zeltabbau (E-020): Das Zelt sackt in 0,7 Sekunden zusammen, die Plane bleibt kurz liegen, Staub steigt auf. Die Eintraege kommen aus setTentGone.
function drawFalls(){const F=ui.falls;if(!F.length)return;const now=performance.now();for(let i=F.length-1;i>=0;i--){const e=F[i],k=(now-e.t)/700;if(k>=1.6||k<0){F.splice(i,1);continue}const o=e.o,by=o.y+10;
    if(k<1){const q=k*k;ctx.save();ctx.translate(o.x,by);ctx.rotate((o.flip?-1:1)*0.1*q);ctx.scale(1+0.22*q,1-0.86*q);ctx.translate(-o.x,-by);if(o.t==='pav')drawPav(ctx,o);else drawTent(ctx,o);ctx.restore()}
    else{ctx.globalAlpha=1-(k-1)/0.6;ctx.fillStyle=shade(o.col,-0.2);ctx.beginPath();ctx.ellipse(o.x,by-2,34*(o.s||1),7,0,0,6.3);ctx.fill();ctx.globalAlpha=1}
    if(k>0.5){const a=(1.6-k)/1.1*0.4,r=16+(k-0.5)*40;ctx.fillStyle='rgba(236,226,200,'+a.toFixed(3)+')';for(let j=0;j<6;j++){const g=j*1.05+o.x;ctx.beginPath();ctx.arc(o.x+Math.cos(g)*r*1.3,by+Math.sin(g)*r*0.45,5+(k-0.5)*9,0,6.3);ctx.fill()}}}}
// Tageslicht (E-020): Die Partie beginnt in kuehlem Morgenlicht mit tiefer Sonne von links und ist nach 22 Minuten taghell
// Ein einziger Verlauf: links das warme Licht ueber dem Blau, rechts nur das Blau. Zwei Flaechen uebereinander kosten auf dem Tablet doppelt.
// Bauzaun der langen Partie (E-025 b): Solange der hintere Abschnitt gesperrt ist, liegt er abgedunkelt hinter einem Zaun. Nach dem Oeffnen blendet beides in 1,2 s aus.
function drawFence(){if(!ui.big||ui.tut)return;const lk=locked(),a=lk?1:ui.openT?1-(performance.now()-ui.openT)/1200:0;if(a<=0)return;const x=FRONT_W*T;ctx.save();ctx.globalAlpha=a;ctx.fillStyle='rgba(16,22,26,.5)';ctx.fillRect(x+14,-40,WW-x+60,WH+80);
  ctx.strokeStyle='rgba(20,26,20,.3)';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(x+19,0);ctx.lineTo(x+19,WH);ctx.stroke();
  for(let y=-8;y<WH;y+=64){ctx.fillStyle='#7f8a90';ctx.fillRect(x+13,y,3,60);ctx.fillRect(x+13,y+2,3,2);ctx.fillStyle='rgba(205,214,218,.5)';ctx.fillRect(x+12,y+6,5,52);ctx.strokeStyle='#59646a';ctx.lineWidth=1.2;ctx.strokeRect(x+11.5,y+5.5,6,53);ctx.fillStyle='#4a5358';ctx.fillRect(x+9,y+58,11,5)}
  if(lk)for(let y=420;y<WH;y+=832){const w=214,h=44,sx=x+34;card(sx,y,w,h,10);txt('Bühnenwiese',sx+14,y+18,13,'#e0b23a','left',true);txt('öffnet, wenn vorn '+OPEN2*100+' % sauber sind',sx+14,y+34,10.5,'#cfd8cf')}ctx.restore()}
function drawLight(){const k=Math.max(0,1-st.t/1320),q=k*k*(3-2*k);if(q<0.01)return;const a1=0.25*q,a2=0.24*q,A=a2+a1*(1-a2),m=(c1,c2)=>Math.round((c1*a1*(1-a2)+c2*a2)/A);
  const g=ctx.createLinearGradient(VIEW.x,0,VIEW.x+VIEW.w,0);g.addColorStop(0,'rgba('+m(22,255)+','+m(42,170)+','+m(96,90)+','+A.toFixed(3)+')');g.addColorStop(0.65,'rgba(22,42,96,'+a1.toFixed(3)+')');ctx.fillStyle=g;ctx.fillRect(VIEW.x,VIEW.y,VIEW.w,VIEW.h)}

function drawTent(g,o){g.save();g.translate(o.x,o.y);g.scale(o.s*(o.flip?-1:1),o.s);
  g.fillStyle='rgba(20,40,12,.28)';g.beginPath();g.ellipse(7,7,33,15,0,0,6.3);g.fill();
  if(!o.nl){g.strokeStyle='rgba(240,240,225,.55)';g.lineWidth=0.7;[[-27,2,-40,12],[27,2,40,12],[-16,-22,-34,-30],[16,-22,34,-30]].forEach(p=>{g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[2],p[3]);g.stroke();g.fillStyle='#d8d8d0';g.fillRect(p[2]-1,p[3]-1,2,2)})}
  g.beginPath();g.moveTo(-29,3);g.bezierCurveTo(-27,-22,-12,-37,0,-37);g.bezierCurveTo(12,-37,27,-22,29,3);g.bezierCurveTo(18,13,-18,13,-29,3);g.closePath();
  g.fillStyle=lg(g,-24,-34,24,10,[shade(o.col,0.38),o.col,shade(o.col,-0.38)]);g.fill();g.strokeStyle=shade(o.col,-0.55);g.lineWidth=1;g.stroke();
  g.save();g.clip();g.strokeStyle=shade(o.col,-0.3);g.lineWidth=1.1;g.beginPath();g.moveTo(0,-37);g.quadraticCurveTo(-13,-12,-15,11);g.moveTo(0,-37);g.quadraticCurveTo(13,-12,15,11);g.stroke();
  g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.ellipse(-11,-18,7,15,0.5,0,6.3);g.fill();g.fillStyle=shade(o.col,-0.25);g.fillRect(-29,4,58,10);g.restore();
  g.beginPath();g.moveTo(-9,10);g.quadraticCurveTo(-2,-15,1,-17);g.quadraticCurveTo(7,-8,10,10);g.closePath();g.fillStyle='#1b2226';g.fill();
  g.beginPath();g.moveTo(1,-17);g.quadraticCurveTo(8,-6,10,10);g.lineTo(5,10);g.quadraticCurveTo(5,-4,1,-17);g.fillStyle=shade(o.col,-0.12);g.fill();g.restore()}
function drawPav(g,o){g.save();g.translate(o.x,o.y);
  g.fillStyle='rgba(20,40,12,.25)';g.beginPath();g.moveTo(-26,14);g.lineTo(8,4);g.lineTo(44,14);g.lineTo(10,25);g.closePath();g.fill();
  g.strokeStyle='#8f989c';g.lineWidth=1.6;[[-34,-12],[0,2],[34,-12]].forEach(p=>{g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(p[0],p[1]+22);g.stroke()});
  const tri=(a,b,c,f)=>{g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(c[0],c[1]);g.closePath();g.fillStyle=f;g.fill();g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=0.6;g.stroke()};
  const P=[0,-38],A=[-34,-12],B=[0,-25],C=[34,-12],D=[0,2];tri(P,A,B,shade(o.col,-0.18));tri(P,B,C,shade(o.col,-0.06));tri(P,A,D,shade(o.col,-0.28));tri(P,D,C,shade(o.col,0.2));
  g.fillStyle=shade(o.col,-0.4);g.beginPath();g.moveTo(-34,-12);g.lineTo(0,2);g.lineTo(34,-12);g.lineTo(34,-8);g.lineTo(0,6);g.lineTo(-34,-8);g.closePath();g.fill();g.restore()}
function drawChair(g,o){g.save();g.translate(o.x,o.y);g.scale(o.flip?-1:1,1);g.fillStyle='rgba(20,40,12,.25)';g.beginPath();g.ellipse(2,5,8,3,0,0,6.3);g.fill();
  g.strokeStyle='#3a4246';g.lineWidth=1;g.beginPath();g.moveTo(-5,5);g.lineTo(-3,-1);g.moveTo(5,5);g.lineTo(3,-1);g.moveTo(-4,-1);g.lineTo(-6,-11);g.stroke();
  g.fillStyle=o.col;g.beginPath();g.moveTo(-5,-1);g.lineTo(5,-1);g.lineTo(6,2);g.lineTo(-4,2);g.closePath();g.fill();
  g.fillStyle=shade(o.col,-0.2);g.beginPath();g.moveTo(-7,-12);g.lineTo(-2,-12);g.lineTo(-1,-1);g.lineTo(-6,-1);g.closePath();g.fill();g.restore()}
function drawGrill(g,o){g.save();g.translate(o.x,o.y);g.fillStyle='rgba(20,40,12,.25)';g.beginPath();g.ellipse(2,8,9,3,0,0,6.3);g.fill();
  g.strokeStyle='#2b2f31';g.lineWidth=1.2;g.beginPath();g.moveTo(-4,-2);g.lineTo(-6,8);g.moveTo(4,-2);g.lineTo(6,8);g.moveTo(0,-2);g.lineTo(0,7);g.stroke();
  g.fillStyle='#1c1f21';g.beginPath();g.ellipse(0,-4,8,4,0,0,6.3);g.fill();g.fillStyle='#4a4f52';g.beginPath();g.ellipse(0,-5,6.5,2.8,0,0,6.3);g.fill();g.restore()}
function drawFire(g,o,r){g.save();g.translate(o.x,o.y);g.fillStyle='rgba(40,34,28,.55)';g.beginPath();g.ellipse(0,0,11,6,0,0,6.3);g.fill();g.fillStyle='#1d1a17';g.beginPath();g.ellipse(0,0,7,3.6,0,0,6.3);g.fill();
  for(let k=0;k<9;k++){const a=k/9*6.28;g.fillStyle=shade('#8d8a84',(r()-0.5)*0.4);g.beginPath();g.ellipse(Math.cos(a)*9,Math.sin(a)*5,2.4,1.8,0,0,6.3);g.fill()}g.restore()}
// Hindernisse der Stufe Schwer (E-023): See und Baumgruppen in der Bodenebene. Eigene Zufallsfolge, damit die des Bodens gleich bleibt. Wird bei jedem Teilaufbau ganz gezeichnet, der Ausschnitt schneidet zu.
function drawObs(g){const L=obsList();if(!L.length)return;const r=rng(4711);for(const o of L){
    if(o.t==='see'){const el=(m,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(o.x,o.y,o.rx+m,o.ry+m,0,0,6.3);g.fill()};el(16,'rgba(70,96,44,.45)');el(8,'#b9aa78');el(2,'#8f9a72');
      g.fillStyle=lg(g,0,o.y-o.ry,0,o.y+o.ry,['#5fa8cf','#3f86b8','#2c6a9c']);g.beginPath();g.ellipse(o.x,o.y,o.rx-3,o.ry-3,0,0,6.3);g.fill();g.save();g.clip();
      g.fillStyle='rgba(20,50,90,.28)';g.beginPath();g.ellipse(o.x+30,o.y+26,o.rx*0.62,o.ry*0.55,0,0,6.3);g.fill();g.strokeStyle='rgba(255,255,255,.34)';g.lineWidth=1.6;g.lineCap='round';
      for(let k=0;k<46;k++){const x=o.x+(r()*2-1)*o.rx*0.85,y=o.y+(r()*2-1)*o.ry*0.8,w=8+r()*18;g.beginPath();g.moveTo(x-w/2,y);g.quadraticCurveTo(x,y-2.5,x+w/2,y);g.stroke()}
      for(let k=0;k<7;k++){const a=r()*6.28,d=0.35+r()*0.4,x=o.x+Math.cos(a)*o.rx*d,y=o.y+Math.sin(a)*o.ry*d,q=5+r()*4;g.fillStyle='#4f9a4a';g.beginPath();g.arc(x,y,q,0.5,6.1);g.lineTo(x,y);g.fill();g.fillStyle='#f3b8cf';g.beginPath();g.arc(x+1,y-1,q*0.3,0,6.3);g.fill()}g.restore();
      for(let k=0;k<90;k++){const a=r()*6.28,x=o.x+Math.cos(a)*(o.rx+2),y=o.y+Math.sin(a)*(o.ry+2),h=7+r()*9;g.strokeStyle=r()<0.5?'#4f7d32':'#6b8f3a';g.lineWidth=1.3;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-0.5)*4,y-h);g.stroke();if(r()<0.3){g.fillStyle='#6a4a2a';g.fillRect(x-1,y-h-4,2,5)}}}
    else{const e=o.p||2;g.fillStyle='rgba(36,62,26,.5)';g.beginPath();if(e>2)rr(g,o.x-o.rx-8,o.y-o.ry-2,2*o.rx+16,2*o.ry+16,o.rx*0.8);else g.ellipse(o.x,o.y+6,o.rx+10,o.ry+8,0,0,6.3);g.fill();const P=[];for(let k=0;k<2500&&P.length<o.rx*o.ry/(e>2?330:420);k++){const x=(r()*2-1),y=(r()*2-1);if(Math.abs(x)**e+Math.abs(y)**e>0.86)continue;const px=o.x+x*o.rx,py=o.y+y*o.ry;if(P.some(q=>Math.hypot(q[0]-px,q[1]-py)<24))continue;P.push([px,py,17+r()*9,r()])}
      P.sort((a,b)=>a[1]-b[1]);for(const q of P){g.fillStyle='rgba(16,36,10,.32)';g.beginPath();g.ellipse(q[0]+7,q[1]+9,q[2]*1.05,q[2]*0.6,0,0,6.3);g.fill()}
      for(const q of P){const x=q[0],y=q[1],R=q[2],c=['#3f7d34','#4a8a3a','#356e30','#55963f'][(q[3]*4)|0];g.fillStyle='#5a3f24';g.fillRect(x-2.5,y+R*0.25,5,R*0.55);
        [[0,-R*0.45,R],[-R*0.55,-R*0.05,R*0.72],[R*0.55,-R*0.1,R*0.7]].forEach((b,i)=>{g.fillStyle=lg(g,x+b[0]-b[2],y+b[1]-b[2],x+b[0]+b[2],y+b[1]+b[2],[shade(c,0.22),c,shade(c,-0.38)]);g.beginPath();g.arc(x+b[0],y+b[1],b[2],0,6.3);g.fill()});
        g.fillStyle='rgba(255,255,255,.1)';g.beginPath();g.arc(x-R*0.3,y-R*0.75,R*0.38,0,6.3);g.fill()}}}}
// R begrenzt den Neuaufbau auf ein Rechteck (nach dem Abbau eines Zelts). Die Zufallsfolge bleibt dieselbe, der Rest der Ebene bleibt unberuehrt.
let grassNear=null;
// Betonhof (E-035 b): Platten mit Fugen, Flecken und Rissen, eine Asphaltzufahrt von rechts zum Haufen, gelb markierte Kippflaeche, farbige Bodenfelder vor den Endlagern.
function hofGround(g,r){g.fillStyle=lg(g,0,0,WW,WH,['#a3a5a4','#959898','#888c8d']);g.fillRect(0,0,WW,WH);
  for(let k=0;k<420;k++){const x=((r()*20)|0)*128,y=((r()*13)|0)*128,v=r();g.fillStyle=v<0.5?'rgba(255,255,255,'+(0.02+r()*0.05)+')':'rgba(20,24,26,'+(0.02+r()*0.06)+')';g.fillRect(x,y,128,128)}
  for(let k=0;k<16000;k++){const x=r()*WW,y=r()*WH;g.fillStyle=r()<0.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.09)';g.fillRect(x,y,1+r()*2.2,1+r()*1.6)}
  for(let k=0;k<110;k++){const x=r()*WW,y=r()*WH,R=20+r()*70,gr=g.createRadialGradient(x,y,0,x,y,R),a=0.05+r()*0.1;gr.addColorStop(0,'rgba(30,32,30,'+a+')');gr.addColorStop(1,'rgba(30,32,30,0)');g.fillStyle=gr;g.save();g.translate(x,y);g.scale(1.4,0.8);g.translate(-x,-y);g.fillRect(x-R,y-R,2*R,2*R);g.restore()}
  g.lineWidth=1.6;for(let x=0;x<=WW;x+=128){g.strokeStyle='rgba(40,44,46,.34)';g.beginPath();g.moveTo(x,0);g.lineTo(x,WH);g.stroke();g.strokeStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(x+1.6,0);g.lineTo(x+1.6,WH);g.stroke()}
  for(let y=0;y<=WH;y+=128){g.strokeStyle='rgba(40,44,46,.34)';g.beginPath();g.moveTo(0,y);g.lineTo(WW,y);g.stroke();g.strokeStyle='rgba(255,255,255,.1)';g.beginPath();g.moveTo(0,y+1.6);g.lineTo(WW,y+1.6);g.stroke()}
  g.strokeStyle='rgba(30,34,36,.4)';g.lineWidth=0.9;for(let k=0;k<70;k++){let x=r()*WW,y=r()*WH;g.beginPath();g.moveTo(x,y);for(let q=0;q<5;q++){x+=(r()-0.5)*44;y+=(r()-0.3)*30;g.lineTo(x,y)}g.stroke()}
  if(pile){const px=pile.x*T,py=pile.y*T,pw=pile.w*T,ph=pile.h*T,ry=py+ph/2;
    g.fillStyle='#5d6266';g.fillRect(px+pw,ry-58,WW-px-pw,116);for(let k=0;k<2600;k++){const x=px+pw+r()*(WW-px-pw),y=ry-58+r()*116;g.fillStyle=r()<0.5?'rgba(255,255,255,.06)':'rgba(0,0,0,.14)';g.fillRect(x,y,1.6,1.3)}
    g.fillStyle='#e9ecec';g.fillRect(px+pw,ry-58,WW-px-pw,3);g.fillRect(px+pw,ry+55,WW-px-pw,3);g.fillStyle='rgba(240,240,232,.75)';for(let x=px+pw+30;x<WW;x+=70)g.fillRect(x,ry-2,36,4);
    g.fillStyle='#74797c';g.fillRect(px-14,py-14,pw+28,ph+28);g.save();g.beginPath();g.rect(px-14,py-14,pw+28,ph+28);g.rect(px-4,py-4,pw+8,ph+8);g.clip('evenodd');g.fillStyle='#e0b23a';g.fillRect(px-14,py-14,pw+28,ph+28);g.fillStyle='#22282b';for(let q=-ph;q<pw+ph+40;q+=22){g.beginPath();g.moveTo(px-14+q,py-14);g.lineTo(px-14+q+11,py-14);g.lineTo(px-14+q+11-ph-28,py+ph+14);g.lineTo(px-14+q-ph-28,py+ph+14);g.closePath();g.fill()}g.restore();
    g.fillStyle='rgba(40,36,30,.35)';g.fillRect(px-4,py-4,pw+8,ph+8);
    g.strokeStyle='rgba(240,226,150,.5)';g.lineWidth=2;g.setLineDash([10,8]);g.strokeRect(px-GR_R*T,py-GR_R*T,pw+2*GR_R*T,ph+2*GR_R*T);g.setLineDash([])}
  for(const e of ends){const x=e.x*T-22,y=e.y*T-22,w=e.w*T+86,h=e.h*T+44,c=GRP[e.g].col;g.fillStyle=c;g.globalAlpha=0.3;g.fillRect(x,y,w,h);g.globalAlpha=0.9;g.strokeStyle=c;g.lineWidth=3;g.strokeRect(x+1.5,y+1.5,w-3,h-3);g.globalAlpha=1}
  g.fillStyle='rgba(233,236,236,.55)';g.fillRect(6.4*T,0,3,WH);
  const li=g.createLinearGradient(0,0,WW*0.7,WH);li.addColorStop(0,'rgba(255,226,150,.14)');li.addColorStop(0.6,'rgba(255,226,150,0)');li.addColorStop(1,'rgba(20,40,70,.14)');g.fillStyle=li;g.fillRect(0,0,WW,WH)}
function buildGround(R){if(!groundL)groundL=mk(WW*LS,WH*LS);const F=WW/2560; // Mengen wachsen mit der Breite, bei 80 Feldern bleibt die Zufallsfolge wie sie war
  const g=groundL.getContext('2d');g.setTransform(LS,0,0,LS,0,0);g.globalAlpha=1;g.save();if(R){g.beginPath();g.rect(R.x,R.y,R.w,R.h);g.clip()}const r=rng(99),Q=R,inR=(x,y,m)=>!Q||(x>Q.x-m&&x<Q.x+Q.w+m&&y>Q.y-m&&y<Q.y+Q.h+m); // ausserhalb des Rechtecks wird nur gewuerfelt, nicht gezeichnet (Abbautrupps raeumen laufend Zelte)
  if(hofOn()){hofGround(g,r);g.restore();flP.fill(0);return}
  g.fillStyle=lg(g,0,0,WW,WH,['#7aa64a','#679a41','#5a8c3b']);g.fillRect(0,0,WW,WH);
  for(let k=0;k<700*F;k++){const x=r()*WW,y=r()*WH,R=30+r()*100,c=r()<0.5?'rgba(154,178,84,':'rgba(60,112,46,';const al=0.1+r()*0.16;if(!inR(x,y,R))continue;const gr=g.createRadialGradient(x,y,0,x,y,R);gr.addColorStop(0,c+al+')');gr.addColorStop(1,c+'0)');g.fillStyle=gr;g.fillRect(x-R,y-R,2*R,2*R)}
  for(const c of camps){const gr=g.createRadialGradient(c.x,c.y,10,c.x,c.y,95);gr.addColorStop(0,'rgba(176,160,96,.42)');gr.addColorStop(1,'rgba(176,160,96,0)');g.fillStyle=gr;g.save();g.translate(c.x,c.y);g.scale(1.25,0.8);g.translate(-c.x,-c.y);g.fillRect(c.x-100,c.y-100,200,200);g.restore()}
  const hp=k=>{g.beginPath();for(let x=-10;x<=WW+10;x+=10)g.lineTo(x,pathY(k,x))},vp=k=>{g.beginPath();for(let y=-10;y<=WH+10;y+=8)g.lineTo(pathX(k,y),y)};
  g.lineCap='round';g.lineJoin='round';
  [[44,'rgba(120,104,66,.35)'],[30,'rgba(126,100,62,.6)'],[20,'rgba(138,110,70,.55)']].forEach(p=>{g.lineWidth=p[0];g.strokeStyle=p[1];for(let k=0;k<2;k++){hp(k);g.stroke()}for(let k=0;k<nPX();k++){vp(k);g.stroke()}});
  g.lineWidth=2.2;g.strokeStyle='rgba(74,56,34,.45)';[-6,6].forEach(o=>{for(let k=0;k<2;k++){g.save();g.translate(0,o);hp(k);g.stroke();g.restore()}for(let k=0;k<nPX();k++){g.save();g.translate(o,0);vp(k);g.stroke();g.restore()}});
  for(let k=0;k<110*F;k++){let x,y;if(r()<0.5){x=r()*WW;y=pathY(r()*2|0,x)+(r()-0.5)*12}else{y=r()*WH;x=pathX(r()*nPX()|0,y)+(r()-0.5)*12}const a=8+r()*16,b=3+r()*4;
    g.fillStyle='rgba(58,44,28,.7)';g.beginPath();g.ellipse(x,y,a,b,r()*0.5-0.25,0,6.3);g.fill();g.fillStyle='rgba(170,190,205,.4)';g.beginPath();g.ellipse(x-a*0.2,y-b*0.2,a*0.55,b*0.45,0,0,6.3);g.fill()}
  const GR=['#8fbf55','#4f8433','#a4c964','#3f7230','#6fa544'];
  const full=!Q||!grassNear;if(full)grassNear=new Uint8Array(70000*F); // merkt sich, welche Halme am Weg stehen: der Teilaufbau spart sich 70.000 Abstandsrechnungen
  for(let k=0;k<70000*F;k++){const x=r()*WW,y=r()*WH;if(full)grassNear[k]=pathDist(x,y)<13?1:0;if(grassNear[k]&&r()<0.85)continue;
    g.strokeStyle=GR[r()*5|0];g.globalAlpha=0.45+r()*0.4;g.lineWidth=0.8;const h=2.5+r()*3.5;if(!inR(x,y,8))continue;g.beginPath();g.moveTo(x,y);g.lineTo(x-1.4,y-h);g.moveTo(x,y);g.lineTo(x+0.4,y-h*1.2);g.moveTo(x,y);g.lineTo(x+1.8,y-h*0.8);g.stroke()}
  g.globalAlpha=1;for(let k=0;k<2200;k++){const x=r()*WW,y=r()*WH;const fc=r()<0.6?'#f6f3e3':'#f2d34a',fr=0.9+r()*0.5;if(!inR(x,y,3))continue;g.fillStyle=fc;g.beginPath();g.arc(x,y,fr,0,6.3);g.fill()}
  // Betriebshof an der Annahme
  const yx=9.5*T,y0=21.5*T,y1=31.5*T;const gy=g.createLinearGradient(yx-60,0,yx,0);gy.addColorStop(0,'rgba(150,146,134,.95)');gy.addColorStop(1,'rgba(150,146,134,0)');
  g.fillStyle='rgba(150,146,134,.95)';g.fillRect(0,y0,yx-60,y1-y0);g.fillStyle=gy;g.fillRect(yx-60,y0,60,y1-y0);
  for(let k=0;k<2600;k++){const x=r()*(yx-10),y=y0+r()*(y1-y0);const sh=(r()-0.5)*0.5;if(!inR(x,y,3))continue;g.fillStyle=shade('#9a968b',sh);g.globalAlpha=x>yx-70?0.4:1;g.fillRect(x,y,1.7,1.3)}g.globalAlpha=1;
  drawObs(g);
  const objs=[];camps.forEach(c=>{const leer=c.objs.every(o=>(o.t!=='tent'&&o.t!=='pav')||o.gone);c.objs.forEach(o=>{o.ce=leer;objs.push(o)})});objs.sort((a,b)=>a.y-b.y);
  for(const o of objs){if(o.gone)continue;if(o.ce){if(o.t==='fire')for(let k=0;k<9;k++)r();continue} // Lager ohne Zelt: Stuehle, Grill und Feuerstelle sind mit abgeraeumt
   if(!inR(o.x,o.y,80)){if(o.t!=='tent'&&o.t!=='pav'&&o.t!=='chair'&&o.t!=='grill')for(let k=0;k<9;k++)r();continue}if(o.t==='tent')drawTent(g,o);else if(o.t==='pav')drawPav(g,o);else if(o.t==='chair')drawChair(g,o);else if(o.t==='grill')drawGrill(g,o);else drawFire(g,o,r)}
  const li=g.createLinearGradient(0,0,WW*0.7,WH);li.addColorStop(0,'rgba(255,226,150,.18)');li.addColorStop(0.6,'rgba(255,226,150,0)');li.addColorStop(1,'rgba(20,40,70,.16)');g.fillStyle=li;g.fillRect(0,0,WW,WH);g.restore();
  if(R){for(let ty=Math.max(0,(R.y/T)|0);ty<=Math.min(MH-1,((R.y+R.h)/T)|0);ty++)for(let tx=Math.max(0,(R.x/T)|0);tx<=Math.min(MW-1,((R.x+R.w)/T)|0);tx++)flP[ty*MW+tx]=0}else flP.fill(0)} // Blumen muessen dort neu gemalt werden
function buildMini(){if(!mmL)mmL=mk(MW*2,MH*2);const g=mmL.getContext('2d');
  for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,o=grid[i],n=cells[i].length;
    g.fillStyle=o?(o.k==='belt'?'#1c2124':o.k==='auto'?'#57d06a':o.k==='end'?GRP[o.g].col:o.k==='pile'?'#5a4a3a':o.k==='site'?'#d95f9b':'#f0c21c'):solid[i]?(solid[i]===1?'#4a8fc4':'#2f6a30'):blocked[i]?'#b9b4a4':n?(n>3?'#6e5f52':n>1?'#77705a':'#738552'):hofOn()?'#8f9394':'#7fb04c';g.fillRect(x*2,y*2,2,2)}}

function resize(){DPR=Math.min(window.devicePixelRatio||1,2.5);const iw=window.innerWidth,ih=window.innerHeight;{const nh=ih<=540&&iw/ih>W/800?Math.max(470,Math.round(W*ih/iw)):800;if(nh!==H)setH(nh);dockLay(hofOn()?[1,6,9,3]:[1,5,12,3])} // Handy quer (E-030 b): volle Breite, dafuer weniger Hoehe, alles wird groesser
  S=Math.min(iw/W,ih/H);offX=(iw-W*S)/2;offY=(ih-H*S)/2;
  cv.width=Math.round(iw*DPR);cv.height=Math.round(ih*DPR);cv.style.width=iw+'px';cv.style.height=ih+'px';let tc=false;try{tc=matchMedia('(pointer:coarse)').matches}catch(e){}ui.port=tc&&ih>iw*1.1} // Hochformat auf Tablet und Handy: Hinweis statt Spiel (Version 76)
// Hochformat (Version 76, Till am 06.12.2026): Eine Webseite kann das Querformat im Browser nicht erzwingen. Stattdessen steht das Spiel und bittet ums Drehen.
function drawPort(){const w=cv.width/DPR,h=cv.height/DPR,cx=w/2,cy=h/2-40,t=performance.now()/1000,k=Math.min(1,Math.max(0,(t%3)/1.2)),e=k*k*(3-2*k);ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#161b1a';ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-Math.PI/2*e);rr(ctx,-34,-54,68,108,10);ctx.fillStyle='#232b29';ctx.fill();ctx.strokeStyle='#e0b23a';ctx.lineWidth=3;ctx.stroke();rr(ctx,-27,-44,54,88,4);ctx.fillStyle='#7fb25a';ctx.fill();ctx.restore();
  ctx.textAlign='center';ctx.fillStyle='#f3efe2';ctx.font='600 24px '+FONT;ctx.fillText('Bitte quer halten',cx,cy+110);ctx.fillStyle='#8f9aa0';ctx.font='15px '+FONT;ctx.fillText('Festivalhangover läuft im Querformat.',cx,cy+140);ctx.fillText('Die Partie steht so lange.',cx,cy+162);ctx.textAlign='left'}


let btns=[];const clearBtns=()=>{btns=[]};
// Hintergrund aller schwebenden Felder (Dock, Kopfleiste, Zielanzeige, Minikarte, Auswahlfenster): gleiche Farbe, gleicher Rand, weicher Schatten
function card(x,y,w,h,r,a){rr(ctx,x+1,y+4,w,h,r);ctx.fillStyle='rgba(6,12,8,.28)';ctx.fill();rr(ctx,x,y,w,h,r);ctx.fillStyle='rgba(22,28,29,'+(a||0.88)+')';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=1;ctx.stroke()}
function button(x,y,w,h,cb,on){btns.push({x,y,w,h,cb,on:on!==false})}
function txt(s,x,y,size,col,align,bold){ctx.font=(bold?'600 ':'')+size+'px '+FONT;ctx.fillStyle=col;ctx.textAlign=align||'left';ctx.fillText(s,x,y)}
function mini(m,x,y,sc,rot,v){const c=sp(m,v,rot);ctx.drawImage(c,x-15*sc,y-15*sc,30*sc,30*sc)}
function lamp(x,y,col,blink){const on=!blink||(st.t*4%1)<0.6;ctx.fillStyle='#101314';ctx.beginPath();ctx.arc(x,y,4,0,6.3);ctx.fill();
  if(on){const g=ctx.createRadialGradient(x,y,0,x,y,8);g.addColorStop(0,col);g.addColorStop(0.45,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,8,0,6.3);ctx.fill()}}
function arrow(x,y,d,s,col){ctx.save();ctx.translate(x,y);ctx.rotate(d*Math.PI/2);ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(s,0);ctx.lineTo(-s*0.5,-s*0.75);ctx.lineTo(-s*0.15,0);ctx.lineTo(-s*0.5,s*0.75);ctx.closePath();ctx.fill();ctx.restore()}

// Ein gerades Bandstueck im gedrehten System (Kreuzung, Leiste): von x=len0 bis len1, h = halbe Breite (Doppelband 14). Gleiche Schichten wie drawBelts.
function beltStrip(len0,len1,off,h){h=h||10;const L=len1-len0,wide=h>10;
  ctx.fillStyle=wide?BELT.railW:BELT.rail;ctx.fillRect(len0,-h,L,2*h);ctx.fillStyle=BELT.dark;ctx.fillRect(len0,1.6-h,L,2*h-3.2);ctx.fillStyle=BELT.top;ctx.fillRect(len0,2.4-h,L,2*h-4.8);ctx.fillStyle=BELT.mid;ctx.fillRect(len0,5-h,L,2*h-10);
  if(wide){ctx.fillStyle=BELT.dark;ctx.fillRect(len0,-0.6,L,1.2)}
  ctx.strokeStyle=BELT.chev;ctx.lineWidth=1.3;ctx.beginPath();for(let px=len0-8+off;px<len1;px+=8){if(px<len0||px+3>len1)continue;if(wide){ctx.moveTo(px,-11);ctx.lineTo(px+3,-6.5);ctx.lineTo(px,-2);ctx.moveTo(px,2);ctx.lineTo(px+3,6.5);ctx.lineTo(px,11)}else{ctx.moveTo(px,-5);ctx.lineTo(px+3,0);ctx.lineTo(px,5)}}ctx.stroke()}
const BELT={rail:'#8a949a',railW:'#d9ae3c',dark:'#14181a',top:'#30383d',mid:'#3a4349',chev:'rgba(255,255,255,.16)',wall:'#4b5459',wallLo:'#262c2f'};
// Baender in Schichten ueber alle sichtbaren Felder: Schatten, Vorderwand, Rand, Lauffuge, Laufflaeche, Pfeile. Jede Schicht ist ein einziger Pfad,
// spaetere Schichten ueberdecken fruehere. So laeuft an Einmuendungen und Knicken kein Rand quer ueber die Laufflaeche, und Ecken schliessen sauber.
// Ein seitlicher Zulauf hat die Breite des Bands, von dem er kommt.
function beltParts(t){if(t.dp&&t.dpF===t.feed&&t.dpB===!!t.b&&t.dpD===t.dir){for(const p of t.dp.P)if(p.a<0&&p.d!==t.dir){const o=grid[(t.y-DY[p.d])*MW+t.x-DX[p.d]];p.w=o&&o.k==='belt'&&o.b?14:10}return t.dp}const cx=t.x*T+16,cy=t.y*T+16,h=t.b?14:10,P=[],thru=t.feed.includes(t.dir);
  for(const d of t.feed){let w=h;if(d!==t.dir){const o=grid[(t.y-DY[d])*MW+t.x-DX[d]];w=o&&o.k==='belt'&&o.b?14:10}P.push({d,a:-16,b:0,w,c:d!==t.dir&&thru?-(h-2):0})}
  P.push({d:t.dir,a:0,b:16,w:h,c:16});t.dp={cx,cy,h,P};t.dpF=t.feed;t.dpB=!!t.b;t.dpD=t.dir;return t.dp}
function drawBelts(L){if(!L.length)return;const off=(st.t*bspd()*T)%8,Q=L.map(beltParts);
  // k: Abzug von der halben Breite, ox/oy: Versatz, nur: 0 alle, 1 nur einfache, 2 nur doppelte Breite
  const layer=(col,k,ox,oy,nur)=>{ctx.fillStyle=col;ctx.beginPath();for(const q of Q){for(const p of q.P){if(nur&&(p.w>10)!==(nur===2))continue;const w=p.w-k,x=q.cx+ox,y=q.cy+oy;if(p.d%2){const y0=y+DY[p.d]*p.a,y1=y+DY[p.d]*p.b;ctx.rect(x-w,Math.min(y0,y1),2*w,16)}else{const x0=x+DX[p.d]*p.a,x1=x+DX[p.d]*p.b;ctx.rect(Math.min(x0,x1),y-w,16,2*w)}}
    if(!nur||(q.h>10)===(nur===2)){const w=q.h-k;ctx.rect(q.cx+ox-w,q.cy+oy-w,2*w,2*w)}}ctx.fill()};
  layer('rgba(10,20,8,.3)',-1,3,4,0);layer(BELT.wallLo,0,0,4,0);layer(BELT.wall,0,0,3,0);
  layer(BELT.rail,0,0,0,1);layer(BELT.railW,0,0,0,2);layer(BELT.dark,1.6,0,0,0);layer(BELT.top,2.4,0,0,0);layer(BELT.mid,5,0,0,0);
  // Trennfuge der zwei Spuren und Pfeile in Laufrichtung
  ctx.fillStyle=BELT.dark;ctx.beginPath();for(const q of Q)for(const p of q.P){if(p.w<=10)continue;const lim=p.c>p.a?p.c:p.b,n=lim-p.a;if(p.d%2)ctx.rect(q.cx-0.6,Math.min(q.cy+DY[p.d]*p.a,q.cy+DY[p.d]*lim),1.2,n);else ctx.rect(Math.min(q.cx+DX[p.d]*p.a,q.cx+DX[p.d]*lim),q.cy-0.6,n,1.2)}ctx.fill();
  ctx.strokeStyle=BELT.chev;ctx.lineWidth=1.3;ctx.beginPath();for(const q of Q)for(const p of q.P){const ex=DX[p.d],ey=DY[p.d],lim=p.c>p.a?p.c:p.b,rows=p.w>10?[-6.5,6.5]:[0],r=p.w>10?4.5:5;
    for(let px=p.a-8+off;px<lim;px+=8){if(px<p.a||px+3>lim)continue;for(const m of rows){const X=(u,v)=>q.cx+ex*u-ey*v,Y=(u,v)=>q.cy+ey*u+ex*v;ctx.moveTo(X(px,m-r),Y(px,m-r));ctx.lineTo(X(px+3,m),Y(px+3,m));ctx.lineTo(X(px,m+r),Y(px,m+r))}}}ctx.stroke()}
function beltItem(t,l){const cx=t.x*T+16,cy=t.y*T+16,p=Math.min(1,l.prog),f=l.from;let x,y;if(p<0.5){x=cx-DX[f]*(0.5-p)*T;y=cy-DY[f]*(0.5-p)*T}else{x=cx+DX[t.dir]*(p-0.5)*T;y=cy+DY[t.dir]*(p-0.5)*T}
  if(t.b){const s=l===t?-6.5:6.5;x+=s*(-DY[f]*(1-p)-DY[t.dir]*p);y+=s*(DX[f]*(1-p)+DX[t.dir]*p)}// Spur links oder rechts der Laufrichtung
  mini(l.item,x,y,(l.item>=RAW?0.95:0.85)*(t.b?0.82:1),(t.x*3+t.y)%12,(t.x+t.y)%4)}
// Kreuzung: unten das waagerechte Band, darueber die Bruecke mit dem senkrechten. Liegt an einer Achse ein Doppelband an, wird sie dort genauso breit gezeichnet.
function drawCross(b){const x=b.x*T,y=b.y*T,cx=x+16,cy=y+16,off=(st.t*24)%8,wd=(dx,dy)=>{const X=b.x+dx,Y=b.y+dy;if(X<0||Y<0||X>=MW||Y>=MH)return false;const o=grid[Y*MW+X];return!!(o&&o.k==='belt'&&o.b)},
    hL=wd(-1,0)||wd(1,0)?14:10,hT=wd(0,-1)||wd(0,1)?14:10,e=hT-10;
  ctx.fillStyle=BELT.wallLo;ctx.fillRect(x,cy+hL,32,4);ctx.fillStyle=BELT.wall;ctx.fillRect(x,cy+hL,32,3);
  ctx.save();ctx.translate(cx,cy);if(b.dr&&b.dr[0]===2)ctx.rotate(Math.PI);beltStrip(-16,16,off,hL);ctx.restore();if(b.it[0]>=0)mini(b.it[0],cx,cy,0.85,3,1);
  ctx.fillStyle='rgba(0,0,0,.38)';ctx.fillRect(x+29+e,y+3,6,29);ctx.fillStyle=lg(ctx,x,y,x+32,y,['#aab4ba','#6d777d']);ctx.fillRect(x+3-e,y,26+2*e,32);
  ctx.save();ctx.translate(cx,cy);ctx.rotate(b.dr&&b.dr[1]===3?-Math.PI/2:Math.PI/2);beltStrip(-16,16,off,hT);ctx.restore();if(b.it[1]>=0)mini(b.it[1],cx,cy,0.85,0,2);
  ctx.fillStyle='#c5ced3';ctx.fillRect(x+3-e,y,2.2,32);ctx.fillRect(x+26.8+e,y,2.2,32);ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(x+3-e,y,0.8,32);ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(x+28.2+e,y,0.8,32);
  ctx.fillStyle=lg(ctx,0,y,0,y+32,['rgba(0,0,0,.28)','rgba(0,0,0,0)','rgba(0,0,0,0)','rgba(0,0,0,.28)']);ctx.fillRect(x+3-e,y,26+2*e,32)}
// Bildzeichen des Wertstoffhofs (Version 89, Till am 10.12.2026: selbsterklaerende Zeichen statt Kuerzel). Jede Hofmaschine hat ein Piktogramm, dasselbe auf der Dock-Kachel, auf dem Dach und in der Uebersicht der Linien.
// Gezeichnet um den Nullpunkt, rund 20 Punkte gross, in einer Farbe. gr Klaue, ent offene Kiste mit Pfeil, mue Mahlrad, ext Schnecke im Rohr, fol Rolle mit Bahn, pap Stapel mit Pressstempel, pf Rolle mit Blatt,
// shr zwei Zahnwalzen mit Bruchstuecken, ofen Flamme, gie Giesskelle ueber Barren, walz zwei Walzen mit Traeger, bre gesprungene Flasche, hut Glasblock mit Flamme.
function hIcon(g,k,col){g.save();g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.8;g.lineCap='round';g.lineJoin='round';const L=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()},C=(x,y,r,f)=>{g.beginPath();g.arc(x,y,r,0,6.3);f?g.fill():g.stroke()};
  if(k==='gr'){L(0,-10,0,-4);L(-6,6,-7,0,0,-4,7,0,6,6);L(-6,6,-2.5,8.5);L(6,6,2.5,8.5);C(0,-10,1.7,1)}
  else if(k==='ent'){L(-8,0,-8,9,8,9,8,0);L(-8,0,-11,-4);L(8,0,11,-4);L(0,5,0,-10);L(-3.8,-6.2,0,-10,3.8,-6.2)}
  else if(k==='mue'){C(0,0,5.8);for(let i=0;i<8;i++){const a=i*0.785;L(Math.cos(a)*5.8,Math.sin(a)*5.8,Math.cos(a)*9.3,Math.sin(a)*9.3)}C(0,0,1.9,1)}
  else if(k==='ext'){L(-10,-3.5,4,-3.5,10,-1,10,1,4,3.5,-10,3.5,-10,-3.5);L(-7,3.5,-4.5,-3.5);L(-2.5,3.5,0,-3.5);L(2,3.5,4,-3.5);L(-9.5,-3.5,-11,-9.5);L(-4.5,-3.5,-3,-9.5);C(8,7.5,1.3,1);C(11,6,1.3,1);C(4.5,8,1.3,1)}
  else if(k==='fol'){C(-4,-1,6.3);C(-4,-1,1.9,1);L(-4,5.3,10,5.3,10,9.5);L(4,9.5,10,9.5)}
  else if(k==='pap'){L(-8,9,8,9);L(-8,5.5,8,5.5);L(-8,2,8,2);L(-9,-9.5,9,-9.5);L(0,-9.5,0,-2.5);L(-3.6,-5.6,0,-2,3.6,-5.6)}
  else if(k==='pf'){C(-4.5,2.5,6);C(-4.5,2.5,1.8,1);L(1,-9.5,10,-9.5,10,1,1,1,1,-9.5);L(3.5,-6.5,7.5,-6.5);L(3.5,-3,7.5,-3)}
  else if(k==='shr'){for(const cx of [-4.8,4.8]){C(cx,-2,4.3);for(let i=0;i<6;i++){const a=i*1.047+0.5;L(cx+Math.cos(a)*4.3,-2+Math.sin(a)*4.3,cx+Math.cos(a)*6.4,-2+Math.sin(a)*6.4)}}g.fillRect(-4.5,6.5,2.6,2.6);g.fillRect(-0.5,8,2.6,2.6);g.fillRect(3,6,2.6,2.6)}
  else if(k==='ofen'){g.beginPath();g.moveTo(0.5,-10.5);g.bezierCurveTo(8,-4,9,3,4.5,7.5);g.bezierCurveTo(2,9.8,-2.5,9.8,-5,7.5);g.bezierCurveTo(-9,3.5,-6,-2,-3.5,-4.5);g.bezierCurveTo(-2.5,-1.5,0,-3,0.5,-10.5);g.stroke();g.beginPath();g.moveTo(0,1);g.quadraticCurveTo(4,5,0.5,7);g.quadraticCurveTo(-3,6,0,1);g.fill()}
  else if(k==='gie'){L(-11,-9.5,-2,-9.5,-4,-3.5,-9,-3.5,-11,-9.5);L(-2,-9.5,3.5,-10.5);L(-6.5,-3.5,-6.5,1);L(-10,9.5,-7,4,7,4,10,9.5,-10,9.5)}
  else if(k==='walz'){C(0,-6,3.9);C(0,6,3.9);C(0,-6,1,1);C(0,6,1,1);g.lineWidth=3.2;L(-11,0,11,0)}
  else if(k==='bre'){L(-2,-10.5,2,-10.5,2,-6.5,5.5,-2.5,5.5,9.5,-5.5,9.5,-5.5,-2.5,-2,-6.5,-2,-10.5);L(-1.5,-3,2,1,-2,4.5,1.5,9)}
  else if(k==='hut'){L(-7,-1,0,-5,7,-1,7,6,0,10,-7,6,-7,-1);L(-7,-1,0,3,7,-1);L(0,3,0,10);g.beginPath();g.moveTo(0,-11);g.quadraticCurveTo(3.5,-8.5,0,-6);g.quadraticCurveTo(-3.5,-8.5,0,-11);g.fill()}
  else if(k==='bec'){L(-6.5,-9,6.5,-9,4.5,9.5,-4.5,9.5,-6.5,-9);L(-5.8,-3,5.8,-3);L(-4.9,4,4.9,4)}
  else if(k==='dru'){L(-10,-1,-10,7,10,7,10,-1,-10,-1);L(-6,-1,-6,-9.5,6,-9.5,6,-1);L(-3,-6.2,3,-6.2);L(-3,-3.6,3,-3.6);L(-6,3,6,3)}
  else if(k==='zel'){L(0,-9.5,10.5,8.5,-10.5,8.5,0,-9.5);L(0,-1.5,3.6,8.5);L(0,-1.5,-3.6,8.5);L(0,-9.5,0,-1.5)}
  else if(k==='bue'){L(-10,9,10,9);L(-8.5,9,-8.5,-8.5,8.5,-8.5,8.5,9);L(-8.5,-4,-4.2,-8.5,0,-4,4.2,-8.5,8.5,-4);L(-8.5,-4,8.5,-4);L(-5,9,-5,5,5,5,5,9)}
  else if(k==='lic'){L(-8,-9.5,8,-9.5);L(0,-9.5,0,-6);L(-4,-6,4,-6,6,1,-6,1,-4,-6);L(-6,4,-9.5,9.5);L(0,4,0,10);L(6,4,9.5,9.5)}
  else if(k==='kw'){L(-10,9.5,10,9.5,10,2,4,-1.5,4,2,-2,-1.5,-2,2,-2,-9.5,-7,-9.5,-8,9.5);g.beginPath();g.moveTo(5.5,-10.5);g.lineTo(1.5,-5);g.lineTo(5,-5);g.lineTo(2.8,-1);g.lineTo(8.5,-7);g.lineTo(5,-7);g.closePath();g.fill()}
  g.restore()}
// Bildzeichen der Stoffgruppen: Metall Sechskantmutter, Kunststoff Flasche, Glas Kelch, Papier Blatt mit Eselsohr. -1 ist gemischte Ware: Palette mit Kisten.
function gIcon(g,i,col){g.save();g.strokeStyle=col;g.fillStyle=col;g.lineWidth=1.9;g.lineCap='round';g.lineJoin='round';const L=(...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let q=2;q<p.length;q+=2)g.lineTo(p[q],p[q+1]);g.stroke()};
  if(i===0){g.beginPath();for(let q=0;q<6;q++){const a=q*1.047+0.52;g.lineTo(Math.cos(a)*8.6,Math.sin(a)*8.6)}g.closePath();g.stroke();g.beginPath();g.arc(0,0,3.3,0,6.3);g.stroke()}
  else if(i===1){L(-2,-9.5,2,-9.5,2,-6,4.8,-2.5,4.8,9,-4.8,9,-4.8,-2.5,-2,-6,-2,-9.5);L(-4.8,1.5,4.8,1.5);L(-4.8,5,4.8,5)}
  else if(i===2){g.beginPath();g.moveTo(-6,-9);g.lineTo(6,-9);g.quadraticCurveTo(6,0.5,0,1);g.quadraticCurveTo(-6,0.5,-6,-9);g.stroke();L(0,1,0,8.5);L(-4.5,8.5,4.5,8.5)}
  else if(i===3){L(-6.5,-9.5,2.5,-9.5,6.5,-5.5,6.5,9.5,-6.5,9.5,-6.5,-9.5);L(2.5,-9.5,2.5,-5.5,6.5,-5.5);L(-3.5,-1.5,3.5,-1.5);L(-3.5,2,3.5,2);L(-3.5,5.5,1,5.5)}
  else if(i===5){g.beginPath();for(let q=0;q<10;q++){const a=-1.571+q*0.6283,R=q%2?4.2:10;g.lineTo(Math.cos(a)*R,Math.sin(a)*R)}g.closePath();g.stroke()}
  else{L(-9,8.5,9,8.5);L(-9,5.5,9,5.5);L(-7,5.5,-7,-1.5,-0.5,-1.5,-0.5,5.5);L(1.5,5.5,1.5,-1.5,7.5,-1.5,7.5,5.5);L(-3.5,-1.5,-3.5,-8,3.5,-8,3.5,-1.5)}
  g.restore()}
function grpBadge(x,y,g,r){const c=g<0?'#9aa4aa':GRP[g].col;ctx.beginPath();ctx.arc(x,y,r,0,6.3);ctx.fillStyle=lg(ctx,x,y-r,x,y+r,[shade(c,0.25),shade(c,-0.25)]);ctx.fill();ctx.strokeStyle=shade(c,-0.6);ctx.lineWidth=1;ctx.stroke();ctx.save();ctx.translate(x,y);ctx.scale(r/15,r/15);gIcon(ctx,g,'#14181a');ctx.restore()}
function drawSmall(b){const x=b.x*T,y=b.y*T,cx=x+16,cy=y+16;
  const c0=b.k==='split'?'#7b868c':'#37707a';ctx.fillStyle='rgba(10,20,8,.3)';ctx.beginPath();ctx.moveTo(x+4,y+35);ctx.lineTo(x+31,y+35);ctx.lineTo(x+38,y+30);ctx.lineTo(x+38,y+6);ctx.lineTo(x+30,y+1);ctx.closePath();ctx.fill();
  rr(ctx,x+1,y+12,30,21,4);ctx.fillStyle=lg(ctx,0,y+24,0,y+33,[shade(c0,-0.35),shade(c0,-0.6)]);ctx.fill();ctx.strokeStyle=shade(c0,-0.75);ctx.lineWidth=1;ctx.stroke();ctx.translate(0,-5);
  if(b.k==='split'){rr(ctx,x+1,y+1,30,30,5);ctx.fillStyle=lg(ctx,x,y,x+32,y+32,['#9aa5ab','#5d676d']);ctx.fill();ctx.strokeStyle='#22282b';ctx.lineWidth=1.2;ctx.stroke();
    ctx.fillStyle='#22282b';ctx.beginPath();ctx.arc(cx,cy,10,0,6.3);ctx.fill();ctx.save();ctx.translate(cx,cy);ctx.rotate(st.t*3);ctx.strokeStyle='#f0c21c';ctx.lineWidth=2.5;for(let k=0;k<3;k++){ctx.rotate(2.094);ctx.beginPath();ctx.moveTo(2,0);ctx.lineTo(9,0);ctx.stroke()}ctx.restore()}
  else{rr(ctx,x+1,y+1,30,30,5);ctx.fillStyle=lg(ctx,x,y,x+32,y+32,['#4c8791','#24474e']);ctx.fill();ctx.strokeStyle='#162c31';ctx.lineWidth=1.2;ctx.stroke();
    ctx.fillStyle='#0f1517';ctx.beginPath();ctx.arc(cx,cy,10.5,0,6.3);ctx.fill();if(b.off)ctx.globalAlpha=0.35;if(b.filter>=100)grpBadge(cx,cy,b.filter===104?-1:b.filter-100,8.6);else mini(b.filter,cx,cy,0.72,1,0);ctx.globalAlpha=1;
    arrow(cx+DX[b.dir]*12,cy+DY[b.dir]*12,b.dir,5.5,b.off?'#6f7a80':'#f0c21c');
    if(b.off){rr(ctx,x+1,y+1,30,30,5);ctx.fillStyle='rgba(20,24,26,.45)';ctx.fill();ctx.strokeStyle='#ff5b4d';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-8,cy+8);ctx.lineTo(cx+8,cy-8);ctx.stroke()}} // ausgeschaltet (Version 91): abgedunkelt mit rotem Schraegstrich
  if(b.item>=0&&b.k==='split')mini(b.item,cx,cy,0.7,0,0);
  ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(x+5,y+1.6,22,1.1);ctx.translate(0,5)}
// Eigene Form je Maschine (E-031 c, Version 79, Till am 07.12.2026): Farbe zeigt die Linie (Dosen und PET blau, Glas bernstein, Zelte gruen), die zweite Stufe ist hoeher und traegt zwei Winkel.
// Was die Maschine tut, zeigt ihr Aufbau auf der Deckflaeche: Stempel, Schieber, Greifer, Roboterarm, Walzen, Backen, Hubmast, Mulde. Teile duerfen ueber die Deckflaeche hinausragen.
let mUp=false;
const MT={ofen:'cp',gie:'pd',walz:'pl',mue:'sc',ext:'pp',fol:'pl',bre:'sc',hut:'cp',pf:'pl',ent:'kp',pap:'pd',shr:'sc',bec:'pp',dru:'pl',zel:'pl',bue:'sc',lic:'cp',kw:'cp'}; // Hofmaschinen leihen sich die Aufbauten der Wiese, die Farbe zeigt die Stoffgruppe
function mTop(b,k,x,Y,work,pr,c){const D=BT[k];
  if(MT[k]){rr(ctx,x+15,Y+6,38,30,5);ctx.fillStyle='#14181a';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=1;ctx.stroke();ctx.save();ctx.translate(x+34+(work?Math.sin(b.anim*22)*0.7:0),Y+21+(work?Math.cos(b.anim*17)*0.5:0));ctx.scale(1.2,1.2);hIcon(ctx,k,work?'#ffe27a':'#e6ecef');ctx.restore();return} // Hofmaschinen (Version 89): dunkles Schild mit dem Piktogramm, es zittert im Betrieb
  k=MT[k]||k;const p=work?0.5-0.5*Math.cos(b.anim*4):0,oc=TY[D.out].col,S1='#c5ced3',S2='#5d676d',DK='#0f1315';
  const win=(wx,wy,w,h)=>{rr(ctx,wx,wy,w,h,3);ctx.fillStyle=DK;ctx.fill()},rim=(wx,wy,w,h)=>{rr(ctx,wx,wy,w,h,3);ctx.strokeStyle='#b9c3c8';ctx.lineWidth=1.2;ctx.stroke()};
  const bar=(bx,by,w,h,v)=>{ctx.fillStyle=v?lg(ctx,bx,0,bx+w,0,[S2,'#e6ecef',S2]):lg(ctx,0,by,0,by+h,[S2,'#e6ecef',S2]);ctx.fillRect(bx,by,w,h);ctx.strokeStyle='#2f373b';ctx.lineWidth=0.7;ctx.strokeRect(bx,by,w,h)};
  if(k==='pd'||k==='pap'){const py=Y+12+p*13;win(x+17,Y+9,30,31); // Dosenpresse: Stempel von oben zwischen zwei Saeulen, Zylinder ragt ueber das Dach
    ctx.fillStyle=lg(ctx,0,py+5,0,Y+39,[oc,shade(oc,-0.4)]);ctx.fillRect(x+19,py+5,26,Y+39-py-5);ctx.fillStyle=S1;ctx.fillRect(x+30,Y+2,4,py-Y-2);ctx.fillStyle=S2;ctx.fillRect(x+18,py,28,5);ctx.fillStyle='#e6ecef';ctx.fillRect(x+18,py,28,1.2);rim(x+17,Y+9,30,31);
    bar(x+12,Y+2,5,42,1);bar(x+47,Y+2,5,42,1);bar(x+11,Y+1,42,5,0);rr(ctx,x+26,Y-9,12,12,3);ctx.fillStyle=lg(ctx,x+26,0,x+38,0,[S2,'#eef2f4',S2]);ctx.fill();ctx.strokeStyle='#2f373b';ctx.lineWidth=0.8;ctx.stroke()}
  else if(k==='pp'){const rx=x+16+p*15;win(x+13,Y+18,40,21); // PET-Presse: Schieber von der Seite, runder Trichter obenauf
    ctx.fillStyle=lg(ctx,rx,0,x+52,0,[shade(oc,0.15),shade(oc,-0.35)]);ctx.fillRect(rx+5,Y+20,x+51-rx-5,17);ctx.fillStyle=S1;ctx.fillRect(x+13,Y+26.5,rx-x-13,4);ctx.fillStyle=S2;ctx.fillRect(rx,Y+19,5,19);ctx.fillStyle='#e6ecef';ctx.fillRect(rx,Y+19,1.2,19);rim(x+13,Y+18,40,21);
    ctx.fillStyle=shade(c,-0.45);ctx.beginPath();ctx.arc(x+36,Y+8,10,0,6.3);ctx.fill();ctx.fillStyle=lg(ctx,x+28,Y,x+44,Y+16,[shade(c,0.5),shade(c,-0.1)]);ctx.beginPath();ctx.arc(x+36,Y+7,8.6,0,6.3);ctx.fill();ctx.fillStyle=DK;ctx.beginPath();ctx.arc(x+36,Y+7,5.4,0,6.3);ctx.fill();
    for(let q=0;q<3;q++){const a=q*2.1+(work?b.anim*2:0.5);ctx.fillStyle=TY[1].col;ctx.fillRect(x+35+Math.cos(a)*2.6,Y+6+Math.sin(a)*2.6,2.4,2.4)}}
  else if(k==='kp'){const n=work?Math.floor(pr*12)+1:0,gx=x+19+((work?n-1:5)%4)*6.6; // Kistenpacker: offener Kasten, darueber faehrt ein Greifer an einer Schiene
    win(x+15,Y+13,34,28);ctx.fillStyle='#b23a2e';ctx.fillRect(x+17,Y+15,30,24);for(let q=0;q<12;q++){ctx.fillStyle=q<n?'#d9b23a':'rgba(0,0,0,.45)';ctx.beginPath();ctx.arc(x+22+(q%4)*6.6,Y+20+((q/4)|0)*6.8,2.3,0,6.3);ctx.fill()}rim(x+15,Y+13,34,28);
    bar(x+8,Y+3,48,4,0);bar(x+8,Y-1,4,10,1);bar(x+52,Y-1,4,10,1);ctx.fillStyle='#e9b91c';rr(ctx,gx,Y+1,9,8,2);ctx.fill();ctx.strokeStyle='#5a4708';ctx.lineWidth=0.8;ctx.stroke();ctx.strokeStyle='#22282b';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(gx+4.5,Y+9);ctx.lineTo(gx+4.5,Y+13+p*5);ctx.stroke()}
  else if(k==='pal'){const n=work?Math.floor(pr*8)+1:0,a=work?-0.25+Math.sin(b.anim*3)*0.55:-0.1,bx=x+15,by=Y+33; // Palettierer: Holzpalette, daneben ein gelber Roboterarm
    win(x+22,Y+5,32,30);ctx.fillStyle='#a47744';ctx.fillRect(x+24,Y+7,28,26);ctx.strokeStyle='#6b4a22';ctx.lineWidth=0.8;for(let q=1;q<4;q++){ctx.beginPath();ctx.moveTo(x+24,Y+7+q*6.5);ctx.lineTo(x+52,Y+7+q*6.5);ctx.stroke()}
    for(let q=0;q<Math.min(n,8);q++){const cc=q%2?TY[5].col:TY[4].col,qx=x+25.2+(q%4)*6.7,qy=Y+21-((q/4)|0)*12;ctx.fillStyle=cc;ctx.fillRect(qx,qy,6,10.5);ctx.strokeStyle='rgba(0,0,0,.4)';ctx.lineWidth=0.5;ctx.strokeRect(qx,qy,6,10.5)}rim(x+22,Y+5,32,30);
    const ex=bx+Math.cos(a-0.75)*21,ey=by+Math.sin(a-0.75)*21;ctx.lineCap='round';ctx.strokeStyle='#5a4708';ctx.lineWidth=6.4;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(ex,ey);ctx.stroke();ctx.strokeStyle='#f0c21c';ctx.lineWidth=4.4;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(ex,ey);ctx.stroke();ctx.lineCap='butt';
    ctx.fillStyle='#22282b';ctx.fillRect(ex-3.5,ey-3.5,7,7);ctx.fillStyle='#f0c21c';ctx.beginPath();ctx.arc(bx,by,7,0,6.3);ctx.fill();ctx.strokeStyle='#5a4708';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#22282b';ctx.beginPath();ctx.arc(bx,by,2.6,0,6.3);ctx.fill()}
  else if(k==='pl'){const o=work?(b.anim*14)%6:2; // Planenpresse: zwei Walzen, die Plane laeuft dazwischen durch
    win(x+13,Y+6,40,35);ctx.fillStyle=oc;ctx.fillRect(x+13,Y+21,40,5);ctx.fillStyle=shade(oc,-0.3);for(let q=0;q<7;q++)ctx.fillRect(x+15+((q*6+o)%38),Y+21,1.2,5);
    for(const ry of [Y+9,Y+26]){ctx.fillStyle=lg(ctx,0,ry,0,ry+12,['#4a5358','#e6ecef','#4a5358']);ctx.fillRect(x+16,ry,34,12);ctx.fillStyle='rgba(20,26,30,.45)';for(let q=0;q<6;q++)ctx.fillRect(x+17+((q*6+(ry===Y+9?o:6-o))%32),ry,1.4,12);ctx.fillStyle='#22282b';ctx.fillRect(x+13,ry+3,3,6);ctx.fillRect(x+50,ry+3,3,6)}rim(x+13,Y+6,40,35)}
  else if(k==='sc'||k==='shr'){const j=5+p*8;win(x+12,Y+9,40,31); // Schrottpresse: zwei gezahnte Backen druecken das Gestaenge zusammen
    ctx.strokeStyle=TY[9].col;ctx.lineWidth=1.5;for(let q=0;q<5;q++){ctx.beginPath();ctx.moveTo(x+22+q*4-p*(q-2)*1.2,Y+12+q%2*3);ctx.lineTo(x+26+q*3.4-p*(q-2)*1.2,Y+37-q%2*2);ctx.stroke()}
    for(const sg of [1,-1]){const ex=sg>0?x+13:x+51;ctx.fillStyle=lg(ctx,0,Y+10,0,Y+39,['#8b959b','#525b60']);ctx.beginPath();ctx.moveTo(ex,Y+10);ctx.lineTo(ex+sg*j,Y+10);for(let q=0;q<6;q++){ctx.lineTo(ex+sg*(j+4),Y+12.4+q*4.8);ctx.lineTo(ex+sg*j,Y+14.8+q*4.8)}ctx.lineTo(ex,Y+39);ctx.closePath();ctx.fill();ctx.strokeStyle='#2f373b';ctx.lineWidth=0.7;ctx.stroke()}rim(x+12,Y+9,40,31);
    bar(x+6,Y+20,7,9,0);bar(x+51,Y+20,7,9,0)}
  else if(k==='ks'){const n=work?Math.floor(pr*12)+1:0,hy=Y+36-pr*27; // Kastenstapler: Hubmast ragt ueber das Dach, die Gabel hebt den Stapel
    win(x+16,Y+5,29,37);ctx.fillStyle='#8a6238';ctx.fillRect(x+17,Y+36,27,4);for(let q=0;q<Math.min(n,12);q++){const qx=x+17.4+(q%4)*6.7,qy=Y+29-((q/4)|0)*7.4;ctx.fillStyle='#b23a2e';ctx.fillRect(qx,qy,6.1,6.4);ctx.fillStyle='#d9b23a';ctx.fillRect(qx+1.4,qy+2.4,3.3,1.4)}rim(x+16,Y+5,29,37);
    {const t0=Y-(mUp?2:12);bar(x+47,t0,3.4,Y+44-t0,1);bar(x+54,t0,3.4,Y+44-t0,1);bar(x+46,t0-1,12.4,3,0);ctx.fillStyle='#22282b';for(let q=mUp?1:0;q<5;q++)ctx.fillRect(x+50.4,Y-4+q*10,3.6,1.4)}
    rr(ctx,x+45,hy-4,14,8,2);ctx.fillStyle='#f0c21c';ctx.fill();ctx.strokeStyle='#5a4708';ctx.lineWidth=0.8;ctx.stroke();ctx.fillStyle='#22282b';ctx.fillRect(x+40,hy+1.4,6,1.8)}
  else{const f=work?pr:0,ly=Y+9+p*7; // Containerpresse: gerippte Mulde, Deckel drueckt von oben, zwei Zylinder ragen ueber das Dach
    ctx.fillStyle=DK;ctx.beginPath();ctx.moveTo(x+11,Y+8);ctx.lineTo(x+53,Y+8);ctx.lineTo(x+49,Y+42);ctx.lineTo(x+15,Y+42);ctx.closePath();ctx.fill();
    ctx.fillStyle='#235740';ctx.beginPath();ctx.moveTo(x+13,Y+10);ctx.lineTo(x+51,Y+10);ctx.lineTo(x+47.5,Y+40);ctx.lineTo(x+16.5,Y+40);ctx.closePath();ctx.fill();if(f>0){ctx.fillStyle=lg(ctx,0,Y+40-24*f,0,Y+40,[TY[10].col,TY[11].col]);ctx.fillRect(x+18,Y+40-24*f,28,24*f)}
    ctx.strokeStyle='#63b890';ctx.lineWidth=1;for(let q=0;q<6;q++){ctx.beginPath();ctx.moveTo(x+17+q*6,Y+10);ctx.lineTo(x+18.5+q*5.4,Y+40);ctx.stroke()}ctx.strokeStyle='#b9c3c8';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x+11,Y+8);ctx.lineTo(x+53,Y+8);ctx.lineTo(x+49,Y+42);ctx.lineTo(x+15,Y+42);ctx.closePath();ctx.stroke();
    ctx.fillStyle='#e9b91c';ctx.fillRect(x+14,ly,36,3.4);ctx.fillStyle='#22282b';for(let q=0;q<5;q++)ctx.fillRect(x+17+q*7,ly,3,3.4);{const t0=Y-(mUp?2:12);bar(x+13,t0,5,ly-t0,1);bar(x+46,t0,5,ly-t0,1);bar(x+11,t0-1,9,3,0);bar(x+44,t0-1,9,3,0)}}}
function drawMachine(b){const D=BT[b.k],x=b.x*T,y=b.y*T,work=b.t>=0,pr=work?b.t/D.time:0,c=D.col,k=b.k,Y=y-(D.s2?13:7); // zweite Stufe: hoeheres Gehaeuse (E-031)
  // Schlagschatten nach rechts unten, wie bei Zelten und Stationen
  ctx.fillStyle='rgba(10,20,8,.26)';ctx.beginPath();ctx.moveTo(x+6,y+66);ctx.lineTo(x+62,y+66);ctx.lineTo(x+75,y+57);ctx.lineTo(x+75,y+12);ctx.lineTo(x+60,y+2);ctx.lineTo(x+60,y+40);ctx.closePath();ctx.fill();
  // Bodenplatte, Vorderwand mit Warnstreifen, darueber die Deckflaeche: Das Gehaeuse hat Hoehe
  rr(ctx,x+1,y+12,62,51,4);ctx.fillStyle='#7c858a';ctx.fill();ctx.strokeStyle='#3d4549';ctx.lineWidth=1;ctx.stroke();
  rr(ctx,x+4,Y+35,56,y+59-Y-35,4);ctx.fillStyle=lg(ctx,0,y+40,0,y+59,[shade(c,-0.32),shade(c,-0.58)]);ctx.fill();ctx.strokeStyle=shade(c,-0.72);ctx.lineWidth=1.2;ctx.stroke();
  ctx.save();ctx.beginPath();ctx.rect(x+6,y+52,52,5.5);ctx.clip();ctx.fillStyle='#1d2224';ctx.fillRect(x+6,y+52,52,6);ctx.fillStyle='#e9b91c';for(let q=-8;q<60;q+=11){ctx.beginPath();ctx.moveTo(x+5+q,y+58);ctx.lineTo(x+10+q,y+52);ctx.lineTo(x+15+q,y+52);ctx.lineTo(x+10+q,y+58);ctx.closePath();ctx.fill()}ctx.restore();
  rr(ctx,x+4,Y-1,56,50,5);ctx.fillStyle=lg(ctx,x+4,Y,x+60,Y+50,[shade(c,0.42),c,shade(c,-0.2)]);ctx.fill();ctx.strokeStyle=shade(c,-0.62);ctx.lineWidth=1.2;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(x+8,Y+47.2,48,1.2);ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(x+8,Y+0.4,48,1.3);ctx.fillRect(x+5.2,Y+4,1.3,41);
  ctx.fillStyle=shade(c,-0.5);[[8,3],[56,3],[8,45],[56,45]].forEach(q=>{ctx.beginPath();ctx.arc(x+q[0],Y+q[1],1.3,0,6.3);ctx.fill()});
  mUp=b.y>0&&[0,1].some(q=>{const o=grid[(b.y-1)*MW+b.x+q];return!!o&&o.w>1});mTop(b,k,x,Y,work,pr,c); // steht direkt darueber ein Gebaeude, ragt nichts in dessen Anzeige (Version 82)
  let need=false;for(const q in D.inp)if(b.buf[q]<D.inp[q])need=true;
  lamp(x+9.5,y+44,b.out>=2?'#ff5b4d':work?'#57d06a':need?'#e8c03a':'#57d06a',b.out>=2);
  rr(ctx,x+16,y+42,D.s3?26:30,4,2);ctx.fillStyle='#14181a';ctx.fill();if(pr>0){rr(ctx,x+16,y+42,(D.s3?26:30)*pr,4,2);ctx.fillStyle='#57d06a';ctx.fill()}
  if(b.pw){ctx.fillStyle='#ffd23e';ctx.beginPath();ctx.moveTo(x+57,Y+1);ctx.lineTo(x+51,Y+9);ctx.lineTo(x+55.5,Y+9);ctx.lineTo(x+53,Y+16);ctx.lineTo(x+61,Y+6.5);ctx.lineTo(x+56.5,Y+6.5);ctx.closePath();ctx.fill();ctx.strokeStyle='#5a3a05';ctx.lineWidth=0.8;ctx.stroke()} // laeuft mit Strom vom Heizkraftwerk
  for(let q=0;q<(D.s3?3:D.s2?2:1);q++){const px=x+(D.s3?46.5:50.5)+q*5.5;ctx.fillStyle='#f0c21c';ctx.beginPath();ctx.moveTo(px-2.2,y+46.5);ctx.lineTo(px,y+41.5);ctx.lineTo(px+2.2,y+46.5);ctx.closePath();ctx.fill()} // Stufe: ein oder zwei Winkel
  // Leben (E-020): Luefter dreht sich im Betrieb, nach jedem fertigen Stueck steigt Dampf auf und die Ware springt heraus
  {const now=performance.now();if(b.gm==null)b.gm=b.made;else if(b.gm!==b.made){b.gm=b.made;b.puT=now}const fx=x+9.3,fy=Y+13,pk=b.puT?(now-b.puT)/900:9;
    ctx.fillStyle='#14181a';ctx.beginPath();ctx.arc(fx,fy,4.6,0,6.3);ctx.fill();ctx.strokeStyle=work?'#f0c21c':'#6f7a80';ctx.lineWidth=1.7;ctx.lineCap='butt';for(let q=0;q<3;q++){const a=(work?b.anim*12:0.4)+q*2.094;ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx+Math.cos(a)*4.1,fy+Math.sin(a)*4.1);ctx.stroke()}
    if(b.out>0){const k=Math.min(1,pk*900/280);mini(D.out,x+54,y+50-Math.sin(k*Math.PI)*7,0.75*(0.55+0.45*k),0,0)}}
  if(cam.z>=0.7){let i=0;const ks=Object.keys(D.inp),tw=ks.length*34;for(const q of ks){const px=x+32-tw/2+i*34,cy=mUp?Y+1:Y-15;rr(ctx,px,cy,32,12,4);ctx.fillStyle='rgba(16,20,22,.82)';ctx.fill();mini(+q,px+7,cy+6,0.42,1,0); // mit Gebaeude darueber sitzen die Zaehler auf dem eigenen Dach
      txt(b.buf[q]+'/'+D.inp[q],px+30,cy+9.5,8,b.buf[q]>=D.inp[q]?'#9be28a':'#e6ecef','right',true);i++}}
  // Dampf zuletzt, damit er ueber den Zaehlern liegt. Im Betrieb zieht ein duenner Faden aus dem Luefter, nach jedem fertigen Stueck kommt eine dicke Wolke.
  // Die erste Fassung (Version 35) war so klein und blass, dass Till sie gar nicht bemerkt hat.
  {const now=performance.now(),fx=x+9.3,fy=Y+9,pk=b.puT?(now-b.puT)/1500:9;
    if(work)for(let q=0;q<3;q++){const kk=((b.anim*0.7+q/3)%1);ctx.fillStyle='rgba(240,244,246,'+(0.42*(1-kk)).toFixed(3)+')';ctx.beginPath();ctx.arc(fx-kk*7+Math.sin(kk*6+q)*2,fy-kk*26,2.5+kk*5,0,6.3);ctx.fill()}
    if(pk<1)for(let q=0;q<6;q++){const kk=Math.min(1,pk*1.25+q*0.07);if(kk>=1)continue;ctx.fillStyle='rgba(246,248,250,'+(0.85*(1-kk)*(1-kk)).toFixed(3)+')';ctx.beginPath();ctx.arc(fx+10+Math.sin(q*2.4)*13-kk*10,fy-6-kk*(38+q*5),6+kk*15,0,6.3);ctx.fill()}}}
// Lkw von der Seite, Fahrtrichtung rechts: Auflieger mit Ladung (f 0 bis 1), Fahrerhaus, drei Raeder. Fuer Rampe, Sorte 14 und das Dock
function truck(g,x,y,s,f){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='rgba(8,18,10,.22)';g.beginPath();g.ellipse(18,20,21,3.2,0,0,6.3);g.fill();
  rr(g,0,0,25,15,1.5);g.fillStyle='#e9edf0';g.fill();g.strokeStyle='#59646a';g.lineWidth=0.9;g.stroke();if(f>0){g.fillStyle='#c9a16a';g.fillRect(1.5,15-13.5*f,22,13.5*f-1);g.fillStyle='#b23a2e';g.fillRect(1.5,15-13.5*f,22,Math.min(3,13.5*f-1))}
  g.strokeStyle='rgba(60,70,76,.5)';g.lineWidth=0.6;for(let q=5;q<25;q+=5){g.beginPath();g.moveTo(q,0.5);g.lineTo(q,14.5);g.stroke()}
  rr(g,26,3.5,10,11.5,1.8);g.fillStyle='#d9482b';g.fill();g.strokeStyle='#7a2415';g.lineWidth=0.9;g.stroke();g.fillStyle='#bfe3f2';g.fillRect(30.5,5,4.5,4.5);g.fillStyle='#3a4146';g.fillRect(0,15,36,2);
  for(const wx of [5.5,12,30]){g.fillStyle='#1b2226';g.beginPath();g.arc(wx,18,3.1,0,6.3);g.fill();g.fillStyle='#8f9aa0';g.beginPath();g.arc(wx,18,1.2,0,6.3);g.fill()}g.restore()}
// Verladerampe (E-028 a, 3 x 3 Felder): Halle links, davor steht der Lkw. Er fuellt sich mit dem Vorrat, faehrt nach jeder Ladung nach rechts ab und ein leerer rollt nach.
// Der Lkw war in Version 35 blosse Kulisse und flog raus. Hier hat er eine Aufgabe: Seine Abfahrt ist der Verkauf.
function drawRampe(b){const D=BT.rampe,x=b.x*T,y=b.y*T,Y=y-7,work=b.t>=0,pr=work?b.t/D.time:0,c=D.col,now=performance.now();
  ctx.fillStyle='rgba(8,18,10,.26)';rr(ctx,x+9,y+14,92,84,7);ctx.fill();rr(ctx,x+3,y+8,90,86,6);ctx.fillStyle=lg(ctx,0,y+8,0,y+94,['#9aa3a8','#7b858b']);ctx.fill();ctx.strokeStyle='#4f585d';ctx.lineWidth=1.2;ctx.stroke();
  ctx.fillStyle='#e9b91c';for(let q=0;q<7;q++)ctx.fillRect(x+10+q*12,y+86,7,3);
  rr(ctx,x+7,y+26,84,30,4);ctx.fillStyle=lg(ctx,0,y+36,0,y+56,[shade(c,-0.3),shade(c,-0.56)]);ctx.fill();ctx.strokeStyle=shade(c,-0.7);ctx.stroke();
  rr(ctx,x+7,Y+1,84,44,5);ctx.fillStyle=lg(ctx,x+7,Y,x+91,Y+44,[shade(c,0.42),c,shade(c,-0.2)]);ctx.fill();ctx.strokeStyle=shade(c,-0.62);ctx.stroke();ctx.fillStyle='rgba(255,255,255,.24)';ctx.fillRect(x+11,Y+2.4,76,1.3);
  for(let q=0;q<3;q++){const gx=x+14+q*25;rr(ctx,gx,Y+12,20,24,2);ctx.fillStyle='#0f1315';ctx.fill();const k=[7,12,13][q],have=b.buf[k]>=D.inp[k]||work;if(have){ctx.globalAlpha=0.9;mini(k,gx+10,Y+25,0.72,0,0);ctx.globalAlpha=1}ctx.strokeStyle='#b9c3c8';ctx.lineWidth=1;rr(ctx,gx,Y+12,20,24,2);ctx.stroke()}
  let need=false;for(const q in D.inp)if(b.buf[q]<D.inp[q])need=true;lamp(x+12,y+50,work?'#57d06a':need?'#e8c03a':'#57d06a',false);rr(ctx,x+20,y+48,66,4,2);ctx.fillStyle='#14181a';ctx.fill();if(pr>0){rr(ctx,x+20,y+48,66*pr,4,2);ctx.fillStyle='#57d06a';ctx.fill()}
  {if(b.gm==null)b.gm=b.made;else if(b.gm!==b.made){b.gm=b.made;b.puT=now}const k=b.puT?(now-b.puT)/1000:9,ctxc=ctx;ctx.save();ctx.beginPath();ctx.rect(x-40,y+56,200,40);ctx.clip();
    if(k<1.3){const e=k/1.3;ctx.globalAlpha=1-e*e;truck(ctxc,x+18+e*e*130,y+62,1.55,1);ctx.globalAlpha=1}
    const a=k<0.7?0:Math.min(1,(k-0.7)/0.8),fill=work?pr:0;if(a>0){ctx.globalAlpha=Math.min(1,a*1.5);truck(ctxc,x+18-(1-a)*60,y+62,1.55,fill)}ctx.restore();ctx.globalAlpha=1}
  if(cam.z>=0.7){let i=0;const ks=Object.keys(D.inp),tw=ks.length*34;for(const q of ks){const px=x+48-tw/2+i*34;rr(ctx,px,Y-13,32,12,4);ctx.fillStyle='rgba(16,20,22,.82)';ctx.fill();mini(+q,px+7,Y-7,0.42,1,0);txt(b.buf[q]+'/'+D.inp[q],px+30,Y-3.5,8,b.buf[q]>=D.inp[q]?'#9be28a':'#e6ecef','right',true);i++}}}
// Zwischenlager (E-028 a): Regal mit acht Faechern, sie fuellen sich mit dem Vorrat. Das vorderste Stueck steht als kleines Bild am Ausgang
// Haufen (E-035 b, 6 x 6 Felder): Je voller, desto mehr Stuecke liegen da. Der Lkw kippt von rechts ab, wartende Lkw stehen auf der Zufahrt.
const PILE_P=(()=>{const a=[];for(let i=0;i<90;i++){const h=((i*2654435761)>>>0)/4294967296,h2=((i*40503+977)*2654435761>>>0)/4294967296;a.push([h*6.283,Math.sqrt((i+1)/90),h2])}return a})();
function drawPile(b){const x=b.x*T,y=b.y*T,cx=x+b.w*T/2,cy=y+b.h*T/2,n=b.buf.length,f=Math.min(1,n/pileMax()),h=st.hof,k=st.t-h.tr,full=n+hofN()>pileMax();
  if(n){const R=30+58*Math.sqrt(f),m=Math.min(90,Math.max(1,Math.ceil(n/2.6)));ctx.fillStyle='rgba(10,14,12,.3)';ctx.beginPath();ctx.ellipse(cx+6,cy+8,R+8,R*0.72+6,0,0,6.3);ctx.fill();
    const L=[];for(let i=0;i<m;i++){const p=PILE_P[i],rad=p[1]*R*Math.sqrt(90/Math.max(m,12))*0.33+p[1]*R*0.62;L.push([cx+Math.cos(p[0])*rad,cy+Math.sin(p[0])*rad*0.72-(1-p[1])*14*f,b.buf[i%n],p[2]])}L.sort((a,c)=>a[1]-c[1]);
    for(const q of L){ctx.save();ctx.translate(q[0],q[1]);ctx.rotate(q[3]*6.28);ctx.drawImage(sp(q[2],0,0),-13,-13,26,26);ctx.restore()}}
  for(let i=0;i<h.w;i++)truck(ctx,x+b.w*T+150+i*120,cy-30,1.7,1);
  if(k<4.5){const p=k<1?k:k>3.5?4.5-k:1,dx=k<1?(1-k)*140:k>3.5?(k-3.5)*-0:0;ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,p));truck(ctx,x+b.w*T+18+dx,cy-30,1.7,Math.max(0,1-k/3));ctx.restore()}
  if(cam.z>=0.5){rr(ctx,cx-54,y-34,108,22,8);ctx.fillStyle='rgba(16,20,22,.86)';ctx.fill();rr(ctx,cx-48,y-19,96,4,2);ctx.fillStyle='#0d1011';ctx.fill();if(n){rr(ctx,cx-48,y-19,Math.max(4,96*f),4,2);ctx.fillStyle=full?'#ff5b4d':f>0.7?'#e8c03a':'#57d06a';ctx.fill()}txt('Haufen '+n+' / '+pileMax(),cx,y-22.5,9.5,full?'#ff8a7a':'#e6ecef','center',true)}}
// Endlager (3 x 3 Felder): offene Box in der Farbe der Stoffgruppe, darin stapelt sich, was zuletzt ankam
function drawBay(b){const x=b.x*T,y=b.y*T,G=GRP[b.g],c=G.col,w=b.w*T,h=b.h*T,k=st.t-b.lt;
  ctx.fillStyle='rgba(8,18,10,.26)';rr(ctx,x+8,y+10,w,h-4,6);ctx.fill();
  rr(ctx,x+1,y+h-26,w-2,24,4);ctx.fillStyle=lg(ctx,0,y+h-26,0,y+h,[shade(c,-0.3),shade(c,-0.58)]);ctx.fill();ctx.strokeStyle=shade(c,-0.72);ctx.lineWidth=1.2;ctx.stroke();
  rr(ctx,x+1,y-8,w-2,h-12,6);ctx.fillStyle=lg(ctx,x,y-8,x+w,y+h,[shade(c,0.3),c,shade(c,-0.2)]);ctx.fill();ctx.strokeStyle=shade(c,-0.6);ctx.lineWidth=1.2;ctx.stroke();
  rr(ctx,x+9,y,w-18,h-28,3);ctx.fillStyle='#14181a';ctx.fill();
  if(b.n&&b.lty!=null){const m=Math.min(12,1+Math.floor(b.n/6));for(let i=0;i<m;i++){const p=PILE_P[i];ctx.save();ctx.translate(x+w/2+Math.cos(p[0])*p[1]*28,y+h/2-14+Math.sin(p[0])*p[1]*18);ctx.rotate(p[2]*6.28);ctx.drawImage(sp(b.lty,0,0),-11,-11,22,22);ctx.restore()}}
  if(k<0.4){ctx.fillStyle='rgba(255,255,255,'+(0.35*(1-k/0.4))+')';rr(ctx,x+9,y,w-18,h-28,3);ctx.fill()}
  grpBadge(x+15,y+h-14,b.g,8);txt(G.n.toUpperCase(),x+27,y+h-10.5,9.5,'#f3efe2','left',true);if(cam.z>=0.5){rr(ctx,x+w/2-22,y-24,44,13,5);ctx.fillStyle='rgba(16,20,22,.86)';ctx.fill();txt(String(b.n),x+w/2,y-14,9,'#f3efe2','center',true)}}
// Greifer (2 x 2 Felder): Drehkranz mit Arm, der zum Haufen ausfaehrt und ein Stueck zurueckholt
function drawGr(b){const x=b.x*T,y=b.y*T,cx=x+32,cy=y+26,c=BT.gr.col,ok=!pile||grNear(b),k=Math.min(1,(st.t-b.sw)*grRate()),a=pile?Math.atan2((pile.y+pile.h/2)*T-cy,(pile.x+pile.w/2)*T-cx):0,L=14+26*Math.sin(Math.PI*Math.min(1,k*1.15));
  ctx.fillStyle='rgba(10,20,8,.26)';ctx.beginPath();ctx.moveTo(x+6,y+66);ctx.lineTo(x+62,y+66);ctx.lineTo(x+73,y+57);ctx.lineTo(x+73,y+14);ctx.lineTo(x+60,y+4);ctx.closePath();ctx.fill();
  rr(ctx,x+2,y+12,60,51,5);ctx.fillStyle='#6f787d';ctx.fill();ctx.strokeStyle='#3d4549';ctx.lineWidth=1;ctx.stroke();
  rr(ctx,x+5,y+30,54,30,4);ctx.fillStyle=lg(ctx,0,y+36,0,y+60,[shade(c,-0.3),shade(c,-0.6)]);ctx.fill();ctx.strokeStyle=shade(c,-0.72);ctx.stroke();
  rr(ctx,x+5,y+2,54,48,6);ctx.fillStyle=lg(ctx,x,y,x+64,y+50,[shade(c,0.35),c,shade(c,-0.2)]);ctx.fill();ctx.strokeStyle=shade(c,-0.6);ctx.lineWidth=1.2;ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,15,0,6.3);ctx.fillStyle='#22282b';ctx.fill();ctx.beginPath();ctx.arc(cx,cy,11,0,6.3);ctx.fillStyle=lg(ctx,cx-11,cy-11,cx+11,cy+11,['#c5ced3','#5d676d']);ctx.fill();
  lamp(x+12,y+56,ok?(b.buf.length>=GR_CAP?'#e8c03a':'#57d06a'):'#ff5b4d',!ok);for(let i=0;i<GR_CAP;i++){ctx.fillStyle=i<b.buf.length?'#ffe27a':'#14181a';ctx.fillRect(x+22+i*8,y+53,6,6)}
  ctx.save();ctx.translate(cx,cy);ctx.rotate(a);ctx.strokeStyle='#14181a';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L,0);ctx.stroke();ctx.strokeStyle='#f0c21c';ctx.lineWidth=4.2;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L,0);ctx.stroke();
  ctx.strokeStyle='#22282b';ctx.lineWidth=2.4;const o=k>0.45&&k<1?3:6.5;ctx.beginPath();ctx.moveTo(L,-o);ctx.lineTo(L+7,-o*0.7);ctx.moveTo(L,o);ctx.lineTo(L+7,o*0.7);ctx.moveTo(L,-o);ctx.lineTo(L,o);ctx.stroke();
  if(k>0.45&&k<1){ctx.translate(L+6,0);ctx.rotate(-a);ctx.drawImage(sp(b.sm,0,0),-10,-10,20,20)}ctx.restore();ctx.beginPath();ctx.arc(cx,cy,4,0,6.3);ctx.fillStyle='#14181a';ctx.fill()}
function drawLager(b){const x=b.x*T,y=b.y*T,Y=y-7,n=b.buf.length,cap=lagCap(),c='#6d7f8c';
  ctx.fillStyle='rgba(8,18,10,.26)';rr(ctx,x+9,y+12,58,52,6);ctx.fill();
  rr(ctx,x+4,y+28,56,31,4);ctx.fillStyle=lg(ctx,0,y+40,0,y+59,[shade(c,-0.32),shade(c,-0.58)]);ctx.fill();ctx.strokeStyle=shade(c,-0.72);ctx.lineWidth=1.2;ctx.stroke();
  rr(ctx,x+4,Y-1,56,50,5);ctx.fillStyle=lg(ctx,x+4,Y,x+60,Y+50,[shade(c,0.38),c,shade(c,-0.2)]);ctx.fill();ctx.strokeStyle=shade(c,-0.62);ctx.lineWidth=1.2;ctx.stroke();
  const f=Math.ceil(n/cap*8);for(let q=0;q<8;q++){const fx=x+10+(q%4)*11.5,fy=Y+26-((q/4)|0)*19;rr(ctx,fx,fy,9.5,16,1.5);ctx.fillStyle='#0f1315';ctx.fill();if(q<f){const ty=b.buf[Math.min(n-1,q*5)];rr(ctx,fx+1,fy+1,7.5,14,1);ctx.fillStyle=TY[ty].col;ctx.fill();ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(fx+1,fy+1,7.5,1.5)}}
  ctx.fillStyle='rgba(255,255,255,.24)';ctx.fillRect(x+8,Y+0.4,48,1.3);lamp(x+9.5,y+48,n>=cap?'#ff5b4d':n?'#57d06a':'#e8c03a',n>=cap);
  rr(ctx,x+18,y+46,38,4,2);ctx.fillStyle='#14181a';ctx.fill();if(n){rr(ctx,x+18,y+46,38*n/cap,4,2);ctx.fillStyle=n>=cap?'#ff5b4d':'#57d06a';ctx.fill()}
  if(cam.z>=0.7){rr(ctx,x+14,Y-15,36,12,4);ctx.fillStyle='rgba(16,20,22,.82)';ctx.fill();if(n)mini(b.buf[0],x+21,Y-9,0.42,1,0);txt(n+'/'+cap,x+47,Y-5.5,8,n>=cap?'#ff9a8a':'#e6ecef','right',true)}
}
function drawStation(b){const x=b.x*T,y=b.y*T,cx=x+32,cy=y+32,ab=b.k==='ab';
  ctx.fillStyle='rgba(10,20,8,.3)';rr(ctx,x+6,y+10,60,58,6);ctx.fill();
  rr(ctx,x+2,y+6,60,56,4);ctx.fillStyle='#a37a48';ctx.fill();ctx.strokeStyle='#5a3d20';ctx.lineWidth=1;ctx.stroke();ctx.strokeStyle='rgba(60,40,20,.5)';for(let q=1;q<6;q++){ctx.beginPath();ctx.moveTo(x+2,y+6+q*9.3);ctx.lineTo(x+62,y+6+q*9.3);ctx.stroke()}
  const n=Math.min(14,Math.ceil(b.buf.length/2));for(let q=0;q<n;q++)mini(b.buf[(q*2)%b.buf.length],x+12+(q%5)*10,y+50-((q/5)|0)*7,0.6,(q*5)%12,q%4);
  // Dach
  const A=[x+4,y+2],B=[x+60,y+2],C=[x+60,y+40],Dd=[x+4,y+40],P=[cx,y+16];
  const tri=(a,b2,f)=>{ctx.beginPath();ctx.moveTo(P[0],P[1]);ctx.lineTo(a[0],a[1]);ctx.lineTo(b2[0],b2[1]);ctx.closePath();ctx.fillStyle=f;ctx.fill();ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=0.6;ctx.stroke()};
  tri(A,B,ab?'#4f9be0':'#ff9a3a');tri(B,C,'#f6f1e4');tri(C,Dd,ab?'#2a66b8':'#e0650a');tri(Dd,A,'#f6f1e4');
  ctx.strokeStyle='#5d676d';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+58,y+2);ctx.lineTo(x+58,y-16);ctx.stroke();
  const w=Math.sin(st.t*5+b.x)*2;ctx.fillStyle=ab?'#ffd23e':'#57d06a';ctx.beginPath();ctx.moveTo(x+58,y-16);ctx.quadraticCurveTo(x+50,y-18+w,x+44,y-13+w);ctx.quadraticCurveTo(x+50,y-10+w,x+58,y-9);ctx.closePath();ctx.fill();
  lamp(x+9,y+47,b.buf.length>=ST_CAP?'#ff5b4d':b.empty?'#e8c03a':'#57d06a',b.buf.length>=ST_CAP);
  if(cam.z>=0.7){rr(ctx,cx-17,y+62,34,11,4);ctx.fillStyle='rgba(16,20,22,.82)';ctx.fill();txt(b.empty&&!b.buf.length?'leer':b.buf.length+'/'+ST_CAP,cx,y+70.5,8,b.empty&&!b.buf.length?'#e8c03a':'#e6ecef','center',true)}}
function drawAuto(b){const x=b.x*T,y0=b.y*T,y=y0-9;
  ctx.fillStyle='rgba(10,20,8,.3)';ctx.beginPath();ctx.moveTo(x+6,y0+99);ctx.lineTo(x+62,y0+99);ctx.lineTo(x+78,y0+88);ctx.lineTo(x+78,y0+10);ctx.lineTo(x+60,y0-2);ctx.closePath();ctx.fill();
  rr(ctx,x+1,y0+60,62,35,6);ctx.fillStyle=lg(ctx,0,y0+84,0,y0+95,['#232a2e','#14181a']);ctx.fill();ctx.strokeStyle='#0c0f10';ctx.lineWidth=1.5;ctx.stroke();
  ctx.save();ctx.beginPath();ctx.rect(x+4,y0+88.5,56,4.5);ctx.clip();ctx.fillStyle='#e9b91c';for(let q=-8;q<64;q+=11){ctx.beginPath();ctx.moveTo(x+3+q,y0+93);ctx.lineTo(x+8+q,y0+88.5);ctx.lineTo(x+13+q,y0+88.5);ctx.lineTo(x+8+q,y0+93);ctx.closePath();ctx.fill()}ctx.restore();
  rr(ctx,x+1,y+1,62,94,6);ctx.fillStyle=lg(ctx,x,y,x+64,y+96,['#56616a','#2a3136']);ctx.fill();ctx.strokeStyle='#14181a';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.2)';ctx.fillRect(x+6,y+2.2,52,1.3);ctx.fillStyle='#2f9a55';ctx.fillRect(x+2,y+6,60,12);txt(hofOn()?'RESTMÜLL':'ANNAHME',x+32,y+15.5,8.5,'#eaffee','center',true);
  const cx=x+32,cy=y+44;ctx.fillStyle='#0b0e0f';ctx.beginPath();ctx.arc(cx,cy,19,0,6.3);ctx.fill();ctx.strokeStyle='#aab4ba';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,19,0,6.3);ctx.stroke();
  ctx.strokeStyle=b.q.length?'#57d06a':'#3c5a40';ctx.lineWidth=2.2;for(let k=0;k<3;k++){ctx.beginPath();ctx.arc(cx,cy,13.5,b.spin+k*2.094,b.spin+k*2.094+1.2);ctx.stroke()}
  if(b.q.length)mini(b.q[0],cx,cy,0.85,((b.spin*2)|0)%12,0);
  rr(ctx,x+8,y+68,48,13,3);ctx.fillStyle='#0f2414';ctx.fill();txt(b.q.length+'/'+AUTO_CAP,x+32,y+78,9,'#7dfc92','center',true);
  rr(ctx,x+8,y+84,48,5,2.5);ctx.fillStyle='#14181a';ctx.fill();const f=b.q.length/AUTO_CAP;if(f>0){rr(ctx,x+8,y+84,48*f,5,2.5);ctx.fillStyle=f>=1?'#ff7a6b':'#57d06a';ctx.fill()}}
function drawFigure(x,y,dir,ph,walk,vest,cap,reach){const bob=walk?Math.sin(ph)*1.2:0,fx=Math.cos(dir);
  ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(15,30,10,.32)';ctx.beginPath();ctx.ellipse(1.5,2.5,7,3,0,0,6.3);ctx.fill();
  const l=walk?Math.sin(ph)*2.6:0;ctx.fillStyle='#2b3550';ctx.fillRect(-3.2+l*0.4,-5,2.6,6+Math.max(0,-l*0.5));ctx.fillRect(0.6-l*0.4,-5,2.6,6+Math.max(0,l*0.5));
  ctx.fillStyle='#20242b';ctx.fillRect(-3.6+l*0.4,0.4,3.3,1.8);ctx.fillRect(0.4-l*0.4,0.4,3.3,1.8);
  rr(ctx,-4.6,-14+bob,9.2,10,2.5);ctx.fillStyle=lg(ctx,-4,0,5,0,[shade(vest,0.15),shade(vest,-0.15)]);ctx.fill();ctx.fillStyle='#f6f08a';ctx.fillRect(-4.6,-9.5+bob,9.2,1.5);
  ctx.strokeStyle='#e9b48f';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(fx>0?4:-4,-12+bob);ctx.lineTo((fx>0?4:-4)+fx*4,-7+bob+(reach?5:0));ctx.stroke();
  ctx.fillStyle='#e9b48f';ctx.beginPath();ctx.arc(0,-17.2+bob,3.5,0,6.3);ctx.fill();ctx.fillStyle=cap;ctx.beginPath();ctx.arc(0,-18.2+bob,3.6,Math.PI,0);ctx.fill();ctx.fillRect(fx>0?0:-5.5,-18.6+bob,5.5,1.3);ctx.restore()}
function drawHelper(h){ctx.save();ctx.translate(h.wx,h.wy);ctx.fillStyle='rgba(15,30,10,.3)';ctx.beginPath();ctx.ellipse(2,5,13,5,0,0,6.3);ctx.fill();
  ctx.fillStyle='#22272a';[[-8,4],[8,4],[-8,-3],[8,-3]].forEach(p=>{ctx.beginPath();ctx.ellipse(p[0],p[1]+2,2.6,3.2,0,0,6.3);ctx.fill()});
  ctx.fillStyle='#7a5630';ctx.fillRect(-10,-6,20,10);ctx.fillStyle='#a37a48';ctx.fillRect(-10,-8,20,4);
  const ln=Math.ceil(h.load.length/10*7);for(let k=0;k<ln;k++){ctx.fillStyle=TY[h.load[(k*3)%h.load.length]].col;ctx.beginPath();ctx.arc(-7+((k*5)%15),-9-((k/3)|0)*2.6,2.4,0,6.3);ctx.fill()}
  ctx.restore();ctx.strokeStyle='#3a2c1c';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(h.wx,h.wy-4);ctx.lineTo(h.x-Math.cos(h.dir)*3,h.y-9);ctx.stroke();
  drawFigure(h.x,h.y,h.dir,h.ph,h.walk,h.ab?'#2f7fd6':'#ff8a1f',h.ab?'#ffd23e':'#2f6b3a',h.state==='pick'&&(!h.ab||Math.sin(h.ph)>0));
  if(h.ab&&h.state==='pick'&&h.target){const f=h.target,k=Math.max(0,1-h.cool/TENT_TIME);rr(ctx,f.x-18,f.y-46,36,6,3);ctx.fillStyle='rgba(16,20,22,.8)';ctx.fill();if(k>0){rr(ctx,f.x-18,f.y-46,Math.max(6,36*k),6,3);ctx.fillStyle='#ffd23e';ctx.fill()}}}
function drawPlayer(){const p=st.player,cap=25+10*st.up.bag,f=p.bag.length/cap;
  ctx.fillStyle='rgba(15,30,10,.3)';ctx.beginPath();ctx.ellipse(p.x-Math.cos(p.dir)*7+1,p.y+2,6,3,0,0,6.3);ctx.fill();
  ctx.fillStyle='#2a6fd6';ctx.beginPath();ctx.ellipse(p.x-Math.cos(p.dir)*7,p.y-7,4+f*3.5,5+f*4,0,0,6.3);ctx.fill();ctx.strokeStyle='#164a9a';ctx.lineWidth=0.8;ctx.stroke();
  ctx.save();ctx.translate(p.x,p.y);ctx.scale(1.2,1.2);ctx.translate(-p.x,-p.y);drawFigure(p.x,p.y,p.dir,p.ph,p.walk,'#2fb9c9','#d9482b',p.cool>0.03);ctx.restore();
  rr(ctx,p.x-15,p.y-36,30,5,2.5);ctx.fillStyle='rgba(16,20,22,.75)';ctx.fill();if(f>0){rr(ctx,p.x-15,p.y-36,30*f,5,2.5);ctx.fillStyle=f>=1?'#ff7a6b':'#ffe27a';ctx.fill()}
  if(p.walk){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(p.tx,p.ty,5+Math.sin(st.t*8)*1.5,0,6.3);ctx.stroke()}}

const ptr={x:0,y:0,wx:0,wy:0,inView:false};
const toW=(x,y)=>({x:cam.x+(x-VIEW.x-VIEW.w/2)/cam.z,y:cam.y+(y-VIEW.y-VIEW.h/2)/cam.z});
function movePos(){const b=ui.move;return{x:Math.floor(ptr.wx/T-(b.w-1)/2),y:Math.floor(ptr.wy/T-(b.h-1)/2)}}
function warnBadge(x,y){const s=Math.max(1,0.75/cam.z),k=0.5+0.5*Math.sin(st.t*5);ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.beginPath();ctx.moveTo(0,-11);ctx.lineTo(10.5,8);ctx.lineTo(-10.5,8);ctx.closePath();
  ctx.fillStyle='rgb(255,'+Math.round(176+40*k)+',40)';ctx.fill();ctx.strokeStyle='#3a2a08';ctx.lineWidth=1.6;ctx.lineJoin='round';ctx.stroke();ctx.fillStyle='#3a2a08';ctx.fillRect(-1.3,-5,2.6,7.5);ctx.fillRect(-1.3,4,2.6,2.4);ctx.restore()}
function ghostPos(){const D=BT[ui.tool]||{w:1,h:1};return{x:Math.floor(ptr.wx/T-(D.w-1)/2),y:Math.floor(ptr.wy/T-(D.h-1)/2)}}
function clipPos(){const c=ui.clip;return{x:Math.floor(ptr.wx/T-(c.w-1)/2),y:Math.floor(ptr.wy/T-(c.h-1)/2)}} // Kopie (G-04): Mitte unter dem Zeiger
function clampCam(){const hw=VIEW.w/2/cam.z,hh=VIEW.h/2/cam.z;cam.x=Math.max(Math.min(hw,WW/2)-16,Math.min(WW-Math.min(hw,WW/2)+16+(ui.sel?240/cam.z:0),cam.x));cam.y=Math.max(Math.min(hh,WH/2)-16-176/cam.z,Math.min(WH-Math.min(hh,WH/2)+16+136/cam.z,cam.y))}// oben und unten Luft, damit Zielanzeige, Karte und Planleiste nichts von der Wiese verdecken. Ist das Auswahlfenster offen, auch rechts
function drawWorld(){ctx.save();ctx.beginPath();ctx.rect(VIEW.x,VIEW.y,VIEW.w,VIEW.h);ctx.clip();ctx.fillStyle='#1b2420';ctx.fillRect(VIEW.x,VIEW.y,VIEW.w,VIEW.h);
  ctx.translate(VIEW.x+VIEW.w/2,VIEW.y+VIEW.h/2);ctx.scale(cam.z,cam.z);ctx.translate(-cam.x,-cam.y);
  const hw=VIEW.w/2/cam.z,hh=VIEW.h/2/cam.z,x0=Math.max(0,cam.x-hw),y0=Math.max(0,cam.y-hh),x1=Math.min(WW,cam.x+hw),y1=Math.min(WH,cam.y+hh);
  if(x1>x0&&y1>y0){ctx.drawImage(groundL,x0*LS,y0*LS,(x1-x0)*LS,(y1-y0)*LS,x0,y0,x1-x0,y1-y0);drawFresh(x0,y0,x1,y1);ctx.drawImage(itemL,x0*LS,y0*LS,(x1-x0)*LS,(y1-y0)*LS,x0,y0,x1-x0,y1-y0);drawFalls()}
  const vis=(x,y,m)=>x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m,building=ui.tool!=='walk'||!!ui.move;
  if(building&&cam.z>=0.6){ctx.strokeStyle='rgba(255,255,255,.1)';ctx.lineWidth=1/cam.z;ctx.beginPath();for(let x=Math.ceil(x0/T)*T;x<=x1;x+=T){ctx.moveTo(x,y0);ctx.lineTo(x,y1)}for(let y=Math.ceil(y0/T)*T;y<=y1;y+=T){ctx.moveTo(x0,y);ctx.lineTo(x1,y)}ctx.stroke();
    ctx.fillStyle='rgba(255,70,50,.16)';for(let ty=Math.max(0,(y0/T)|0);ty<=Math.min(MH-1,(y1/T)|0);ty++)for(let tx=Math.max(0,(x0/T)|0);tx<=Math.min(MW-1,(x1/T)|0);tx++){const i=ty*MW+tx;if(!grid[i]&&(blocked[i]||cells[i].length))ctx.fillRect(tx*T,ty*T,T,T)}}
  const E=endE(),gone=x=>E>=0&&E>endAt(x); // Abschluss: die Anlage verschwindet in einer schnellen Welle von links nach rechts
  {const L=[];for(const t of belts)if(vis(t.x*T,t.y*T,40)&&!gone(t.x))L.push(t);drawBelts(L)}
  for(const t of belts)if(vis(t.x*T,t.y*T,40)&&!gone(t.x)){if(t.item>=0)beltItem(t,t);if(t.b&&t.b.item>=0)beltItem(t,t.b)}
  const ents=[];for(const b of blds){if(!vis(b.x*T,b.y*T,360)||gone(b.x))continue;ents.push([(b.y+b.h)*T-6,0,b]);if(isSt(b))for(const h of b.helpers)ents.push([h.y,1,h])}
  if(!hofOn())ents.push([st.player.y,2,null]);ents.sort((a,b)=>a[0]-b[0]);
  for(const e of ents){if(e[1]===1)drawHelper(e[2]);else if(e[1]===2)drawPlayer();else{const b=e[2];if(b.k==='cross')drawCross(b);else if(b.k==='split'||b.k==='sort')drawSmall(b);else if(isSt(b))drawStation(b);else if(b.k==='lager')drawLager(b);else if(b.k==='pile')drawPile(b);else if(b.k==='end')drawBay(b);else if(b.k==='site')drawSite(b);else if(b.k==='uf')drawUf(b);else if(b.k==='gr')drawGr(b);else if(b.k==='rampe')drawRampe(b);else if(b.k==='auto')drawAuto(b);else drawMachine(b)}}
  {const last=lastItems();if(last){const k=0.5+0.5*Math.sin(performance.now()/160);ctx.strokeStyle='rgba(255,70,50,'+(0.85-0.45*k)+')';ctx.lineWidth=2.5/cam.z;for(const it of last)if(vis(it.x,it.y,40)){ctx.beginPath();ctx.arc(it.x,it.y,16+8*k,0,6.3);ctx.stroke()}}}
  {const last=lastTents();if(last){const k=0.5+0.5*Math.sin(performance.now()/160);ctx.strokeStyle='rgba(255,70,50,'+(0.85-0.45*k)+')';ctx.lineWidth=2.5/cam.z;for(const f of last)if(vis(f.x,f.y,60)){ctx.beginPath();ctx.arc(f.x,f.y-10,34+8*k,0,6.3);ctx.stroke()}}}
  if(E>=0&&E<3){ctx.fillStyle='#f3f0dc';const pf=(x,y,r,q)=>{const k=(E-endAt(q))/0.5;if(k<=0||k>=1)return;ctx.globalAlpha=0.75*(1-k);ctx.beginPath();ctx.arc(x,y-k*10,r*(0.5+k),0,6.3);ctx.fill()};
    for(const t of belts)if((t.x+t.y)%2===0&&vis(t.x*T,t.y*T,40))pf(t.x*T+16,t.y*T+16,13,t.x);for(const b of blds)if(vis(b.x*T,b.y*T,120))pf((b.x+b.w/2)*T,(b.y+b.h/2)*T,b.w*20,b.x);ctx.globalAlpha=1}
  if(E<0)for(const b of blds)if(vis(b.x*T,b.y*T,80)&&jam(b))warnBadge((b.x+b.w)*T-5,b.y*T+3);
  for(const b of blds)if(b.k==='station'&&(building||ui.sel===b)){ctx.strokeStyle=ui.sel===b?'rgba(255,226,122,.9)':'rgba(255,255,255,.3)';ctx.lineWidth=1.5/cam.z;ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc((b.x+1)*T,(b.y+1)*T,stR(),0,6.3);ctx.stroke();ctx.setLineDash([])}
  if(pile&&!blds.some(q=>q.k==='gr')){const k=0.5+0.5*Math.sin(performance.now()/260),fx=(pile.x-GR_R)*T,fy=(pile.y-GR_R)*T,fw=(pile.w+2*GR_R)*T;ctx.strokeStyle='rgba(255,226,122,'+(0.55+0.45*k)+')';ctx.lineWidth=(3+2*k)/cam.z;ctx.setLineDash([12,8]);ctx.strokeRect(fx,fy,fw,fw);ctx.setLineDash([]); // noch kein Greifer: der Rahmen um den Haufen pulsiert und sagt, was zu tun ist
    const fs=15/Math.max(0.6,cam.z);ctx.font='700 '+fs+'px '+FONT;ctx.textAlign='center';ctx.lineWidth=4/cam.z;ctx.strokeStyle='rgba(0,0,0,.65)';ctx.strokeText('Greifer in diesen Rahmen stellen',fx+fw/2,fy-12/cam.z);ctx.fillStyle='#ffe27a';ctx.fillText('Greifer in diesen Rahmen stellen',fx+fw/2,fy-12/cam.z)}
  if(pile&&(ui.tool==='gr'||(ui.sel&&ui.sel.k==='gr')||(ui.move&&ui.move.k==='gr'))){ctx.strokeStyle='rgba(255,226,122,.95)';ctx.lineWidth=2.5/cam.z;ctx.setLineDash([10,7]);ctx.strokeRect((pile.x-GR_R)*T,(pile.y-GR_R)*T,(pile.w+2*GR_R)*T,(pile.h+2*GR_R)*T);ctx.setLineDash([])}
  {const kr=(x,y)=>{ctx.strokeStyle='rgba(255,210,62,.9)';ctx.lineWidth=2/cam.z;ctx.setLineDash([9,6]);ctx.strokeRect((x-KW_R)*T,(y-KW_R)*T,(2*KW_R+2)*T,(2*KW_R+2)*T);ctx.setLineDash([])};if(ui.tool==='kw'||(ui.sel&&ui.sel.k==='kw'))for(const b of blds)if(b.k==='kw')kr(b.x,b.y);if(ui.tool==='kw'&&ptr.inView){const g=ghostPos();kr(g.x,g.y)}} // Umkreis des Heizkraftwerks
  if(ui.sel){ctx.strokeStyle='#ffe27a';ctx.lineWidth=2/cam.z;rr(ctx,ui.sel.x*T-2,ui.sel.y*T-2,ui.sel.w*T+4,ui.sel.h*T+4,6);ctx.stroke()}
  for(const f of st.fly){const k=f.t/f.d,x=f.x0+(f.x1-f.x0)*k,y=f.y0+(f.y1-f.y0)*k-Math.sin(k*Math.PI)*14;ctx.save();ctx.translate(x,y);ctx.rotate(f.rot+k*4);const c=sp(f.ty,0,0);ctx.drawImage(c,-13,-13,26,26);ctx.restore()}
  // Bauvorschau
  if(ui.move&&ptr.inView){const b=ui.move,g=movePos(),ok=canMove(b,g.x,g.y);ctx.fillStyle=ok?'rgba(110,230,120,.35)':'rgba(255,80,60,.4)';ctx.fillRect(g.x*T,g.y*T,b.w*T,b.h*T);ctx.strokeStyle=ok?'#9be28a':'#ff7a6b';ctx.lineWidth=2/cam.z;ctx.strokeRect(g.x*T,g.y*T,b.w*T,b.h*T);
    ctx.strokeStyle='rgba(255,226,122,.8)';ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo((b.x+b.w/2)*T,(b.y+b.h/2)*T);ctx.lineTo((g.x+b.w/2)*T,(g.y+b.h/2)*T);ctx.stroke();ctx.setLineDash([]);
    if(b.k==='station'){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc((g.x+1)*T,(g.y+1)*T,stR(),0,6.3);ctx.stroke();ctx.setLineDash([])}}
  if(ui.tool==='wide'&&ptr.inView){const tx=(ptr.wx/T)|0,ty=(ptr.wy/T)|0,o=tx<MW&&ty<MH?grid[ty*MW+tx]:null;ctx.strokeStyle=o&&o.k==='belt'&&!o.b?'#ffe27a':'rgba(255,255,255,.35)';ctx.lineWidth=2/cam.z;ctx.strokeRect(tx*T,ty*T,T,T)}
  if(building&&!ui.move&&ptr.inView&&ui.tool!=='demo'&&ui.tool!=='wide'&&ui.tool!=='copy'){const D=BT[ui.tool],g=ghostPos(),onBelt=g.x>=0&&g.y>=0&&g.x<MW&&g.y<MH&&grid[g.y*MW+g.x]&&grid[g.y*MW+g.x].k==='belt',ok=ui.tool==='belt'?(freeTile(g.x,g.y)||onBelt):((ui.tool==='cross'||ui.tool==='split'||ui.tool==='sort'||ui.tool==='uf')&&onBelt)||canBuild(g.x,g.y,D.w,D.h);
    ctx.fillStyle=ok?'rgba(110,230,120,.35)':'rgba(255,80,60,.4)';ctx.fillRect(g.x*T,g.y*T,D.w*T,D.h*T);ctx.strokeStyle=ok?'#9be28a':'#ff7a6b';ctx.lineWidth=2/cam.z;ctx.strokeRect(g.x*T,g.y*T,D.w*T,D.h*T);
    if(ui.tool==='uf'&&ui.ufA){const a=ui.ufA;ctx.strokeStyle='#ffe27a';ctx.lineWidth=3/cam.z;ctx.setLineDash([7,5]);ctx.beginPath();ctx.moveTo(a.x*T+16,a.y*T+16);ctx.lineTo(g.x*T+16,g.y*T+16);ctx.stroke();ctx.setLineDash([]);ctx.strokeRect(a.x*T,a.y*T,T,T)}else if(ui.tool==='belt'||ui.tool==='sort'||ui.tool==='uf')arrow(g.x*T+16,g.y*T+16,ui.rot,9,'#fff');
    if(ui.tool==='station'){ctx.strokeStyle='rgba(255,255,255,.7)';ctx.setLineDash([8,6]);ctx.beginPath();ctx.arc((g.x+1)*T,(g.y+1)*T,stR(),0,6.3);ctx.stroke();ctx.setLineDash([])}}
  if(ui.tool==='belt'){const A=ui.planA,P=ui.plan;
    if(P)for(const t of P.path){ctx.fillStyle=t.cross?'rgba(255,140,50,.7)':'rgba(255,226,122,.42)';ctx.fillRect(t.x*T+2,t.y*T+2,T-4,T-4);ctx.strokeStyle='rgba(255,240,170,.9)';ctx.lineWidth=1.2/cam.z;ctx.strokeRect(t.x*T+2,t.y*T+2,T-4,T-4);arrow(t.x*T+16,t.y*T+16,t.d,8,'#fff')}
    if(A){const o=grid[A.y*MW+A.x],b=o&&o.k!=='belt'?o:{x:A.x,y:A.y,w:1,h:1};ctx.strokeStyle='#ffe27a';ctx.lineWidth=2.5/cam.z;ctx.setLineDash([6,4]);ctx.strokeRect(b.x*T+1,b.y*T+1,b.w*T-2,b.h*T-2);ctx.setLineDash([])}}
  if(ui.tool==='copy'){if(ui.clip&&ptr.inView){const g=clipPos(),c=ui.clip,pay=st.money>=clipCost(c);for(const q of c.L){const ok=clipOk(q,g.x,g.y),x=(g.x+q.x)*T,y=(g.y+q.y)*T;ctx.fillStyle=!ok?'rgba(255,80,60,.5)':pay?'rgba(110,230,120,.32)':'rgba(255,200,60,.35)';ctx.fillRect(x+1,y+1,q.w*T-2,q.h*T-2);ctx.strokeStyle=ok?'rgba(220,255,220,.7)':'#ff7a6b';ctx.lineWidth=1.2/cam.z;ctx.strokeRect(x+1,y+1,q.w*T-2,q.h*T-2);
        if(q.dir!=null)arrow(x+16,y+16,q.dir,7,'#fff');else{ctx.save();ctx.translate(x+q.w*16,y+q.h*16);toolIcon(q.k,0,0);ctx.restore()}}}
    else if(ui.cpA){const a=ui.cpA,bx=Math.floor(ptr.wx/T),by=Math.floor(ptr.wy/T),x=Math.min(a.x,bx),y=Math.min(a.y,by),w=Math.abs(bx-a.x)+1,h=Math.abs(by-a.y)+1;ctx.fillStyle='rgba(143,220,236,.16)';ctx.fillRect(x*T,y*T,w*T,h*T);ctx.strokeStyle='#8fdcec';ctx.lineWidth=2/cam.z;ctx.setLineDash([8,5]);ctx.strokeRect(x*T,y*T,w*T,h*T);ctx.setLineDash([])}}
  if(ui.tool==='demo'&&ptr.inView){const tx=(ptr.wx/T)|0,ty=(ptr.wy/T)|0;ctx.strokeStyle='#ff7a6b';ctx.lineWidth=2/cam.z;ctx.strokeRect(tx*T,ty*T,T,T)}
  for(const p of st.pops){const k=p.t/1.3;ctx.globalAlpha=k<0.7?1:1-(k-0.7)/0.3;const fs=(p.big?15:11.5)/Math.max(0.7,cam.z);ctx.font='700 '+fs+'px '+FONT;ctx.textAlign='center';ctx.lineWidth=3/cam.z;ctx.strokeStyle='rgba(0,0,0,.6)';ctx.strokeText(p.txt,p.x,p.y-k*26);ctx.fillStyle=p.col;ctx.fillText(p.txt,p.x,p.y-k*26);ctx.globalAlpha=1}
  ctx.globalAlpha=1;nightFest();drawFence();ctx.restore()}
// Zielanzeige oben links. Antippen klappt sie ein.
function wrap(str,maxW){const out=[];let cur='';for(const w of str.split(' ')){const t=cur?cur+' '+w:w;if(cur&&ctx.measureText(t).width>maxW){out.push(cur);cur=w}else cur=t}if(cur)out.push(cur);return out}
// Stufenkarte des Wertstoffhofs (Version 89): oben das Stufenziel mit Praemie und dem, was es freischaltet, darunter der Hinweis, darunter der Eilauftrag. Antippen klappt den Hinweis ein. Der Knopf Linien oeffnet die Uebersicht.
function drawOrder(){const h=st.hof,lv=h.lv,L=HOF_LV[lv],N=HOF_LV[lv+1],x=10,y=TOPY+8,w=404,min=ui.goalMin;ctx.font='11px '+FONT;const HW=min?[]:wrap(L.how,w-24),o=h.o,M=L.multi?hofNeed():null,top=M?(min?46:112):78,hh=top+HW.length*14+(HW.length?6:0)+(o?38:0)+30;card(x,y,w,hh,14);button(x,y,w,hh,()=>{ui.goalMin=!ui.goalMin});
  const fr=performance.now()-(ui.lvT||-1e9)<6000;txt('STUFE '+(lv+1)+' VON '+HOF_LV.length+' · '+L.t.toUpperCase(),x+12,y+16,9.5,fr?'#ffe27a':'#9be28a','left',true);
  if(M){const sum=M.reduce((a,q)=>a+Math.min(1,q.v/q.n),0)/M.length;txt('Festival Nr. '+((h.fn||0)+1)+' · '+Math.floor(sum*100)+' %',x+12,y+37,14,'#f3efe2','left',true);txt('Lohn '+euro(L.r*(1+0.5*(h.fn||0)))+' und 5 Ideen',x+w-12,y+37,10.5,'#ffe27a','right',true);
    if(!min)M.forEach((q,i)=>{const cw=(w-24)/5,cx=x+12+cw*(i+0.5),ok=q.v>=q.n;rr(ctx,cx-cw/2+2,y+47,cw-4,56,8);ctx.fillStyle=ok?'rgba(111,165,68,.28)':'rgba(255,255,255,.06)';ctx.fill();mini(q.ty,cx,y+63,1,0,0);txt(q.v+' / '+q.n,cx,y+87,11,ok?'#9be28a':'#f3efe2','center',true);rr(ctx,cx-cw/2+9,y+93,cw-18,4,2);ctx.fillStyle='#0d1011';ctx.fill();if(q.v){rr(ctx,cx-cw/2+9,y+93,Math.max(4,(cw-18)*Math.min(1,q.v/q.n)),4,2);ctx.fillStyle=ok?'#9be28a':'#d95f9b';ctx.fill()}})}
  else{const v=Math.min(L.need,st.sold[L.ty]-h.ls),k=v/L.need;mini(L.ty,x+22,y+35,0.9,0,0);txt('Liefere '+L.need+' '+TY[L.ty].n,x+38,y+39,14,'#f3efe2','left',true);txt(v+' von '+L.need,x+w-12,y+39,11.5,'#cfd8cf','right',true);
    rr(ctx,x+12,y+49,w-24,7,3.5);ctx.fillStyle='#0d1011';ctx.fill();if(k>0){rr(ctx,x+12,y+49,Math.max(7,(w-24)*k),7,3.5);ctx.fillStyle=lg(ctx,x,0,x+w,0,['#6fa544','#a4c964']);ctx.fill()}
    const neu=N.open.map(q=>BT[q]?BT[q].name:'Doppelband').concat(N.add.length?['Lkw mit '+(N.add.length>2?N.add.length+' neuen Sorten':N.add.map(q=>TY[q[0]].n).join(' und '))]:[]);txt('Prämie '+euro(L.r),x+12,y+71,10.5,'#ffe27a','left',true);ctx.font='10.5px '+FONT;let nt=neu.length?'dann neu: '+neu.join(', '):'';while(nt&&ctx.measureText(nt).width>w-130)nt=nt.slice(0,-2);if(nt!==(neu.length?'dann neu: '+neu.join(', '):''))nt+='…';txt(nt,x+w-12,y+71,10.5,'#cfd8cf','right')}
  let yy=y+top;HW.forEach((l,i)=>txt(l,x+12,yy+11+i*14,11,'#b8c2c6','left'));yy+=HW.length*14+(HW.length?6:0);
  if(o){const v=Math.min(o.n,st.sold[o.ty]-o.s0),left=Math.max(0,o.dl-st.t),mm=Math.floor(left/60),ss=Math.floor(left%60);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(x+12,yy,w-24,1);rr(ctx,x+8,yy+5,w-16,29,8);ctx.fillStyle='rgba(224,178,58,.12)';ctx.fill();
    mini(o.ty,x+22,yy+20,0.8,0,0);txt('Eilauftrag: '+o.n+' '+TY[o.ty].n,x+38,yy+17,11.5,'#f3efe2','left',true);txt(v+' von '+o.n+' · Lohn '+euro(o.r)+(o.z?' · Zwischenprodukt: Sortierer dahinter aus':''),x+38,yy+30,10,'#ffe27a','left');txt(mm+':'+(ss<10?'0':'')+ss,x+w-18,yy+18,12.5,left<45?'#ff8a7a':'#e6ecef','right',true);yy+=38}
  txt('Eilaufträge '+h.done+' · verpasst '+h.miss+' · Lkw weg '+h.lost+' / '+HOF_OUT,x+12,yy+19,9.5,h.lost?'#ffb199':'#8f9aa0','left');
  rr(ctx,x+w-84,yy+4,74,21,8);ctx.fillStyle='#2a5561';ctx.fill();ctx.strokeStyle='#7fd0e2';ctx.lineWidth=1;ctx.stroke();txt('Linien',x+w-47,yy+18.5,10.5,'#fff','center',true);button(x+w-84,yy+4,74,21,()=>{ui.book=true;ui.bookP=lv>=8?1:0});ideaBtn(x+w-164,yy+4,74,21)}
// Stufenwechsel (Version 90): fuenf Sekunden lang ein Banner in der Bildmitte mit der neuen Stufe und den Zeichen dessen, was neu ist. Der Moment soll sich nach Belohnung anfuehlen, eine Meldung allein ging unter.
function drawLvUp(){if(!hofOn()||!st.hof||st.hof.over)return;const a=(performance.now()-(ui.lvT||-1e9))/1000;if(a<0||a>5)return;const lv=st.hof.lv,L=HOF_LV[lv],ic=L.open.filter(q=>BT[q]&&MT[q]),wr=L.add.map(q=>q[0]),n=ic.length+wr.length,w=Math.max(380,150+n*56),h=n?132:76,x=W/2-w/2,k=a<0.35?a/0.35:a>4.4?(5-a)/0.6:1,y=214-(1-k)*18;
  ctx.save();ctx.globalAlpha=Math.max(0,Math.min(1,k));card(x,y,w,h,18,0.96);ctx.strokeStyle='#ffe27a';ctx.lineWidth=1.6;rr(ctx,x,y,w,h,18);ctx.stroke();txt('STUFE '+(lv+1)+' VON '+HOF_LV.length,W/2,y+26,11,'#ffe27a','center',true);txt(L.t,W/2,y+54,22,'#f3efe2','center',true);
  let cx=W/2-(n-1)*28;ic.forEach(q=>{const D=BT[q];rr(ctx,cx-17,y+70,34,31,6);ctx.fillStyle=lg(ctx,cx-17,y+70,cx+17,y+101,[shade(D.col,0.25),shade(D.col,-0.35)]);ctx.fill();ctx.save();ctx.translate(cx,y+85.5);hIcon(ctx,q,'#fff');ctx.restore();txt('neu',cx,y+116,9,'#9be28a','center',true);cx+=56});
  wr.forEach(m=>{mini(m,cx,y+85,1.2,0,0);txt('im Lkw',cx,y+116,9,'#ffe27a','center',true);cx+=56});ctx.restore()}
// Uebersicht der Linien (Version 89): Was wird woraus, mit denselben Bildzeichen wie im Dock. Gesperrte Maschinen sind blass und nennen ihre Stufe. Das Spiel steht, solange die Uebersicht offen ist.
function drawBook(){if(!ui.book)return;if(!hofOn()){ui.book=false;return}btns=[];ctx.fillStyle='rgba(10,16,14,.7)';ctx.fillRect(0,0,W,H);const w=1120,hh=Math.min(H-24,540),x=W/2-w/2,y=H/2-hh/2,rh=Math.min(62,(hh-96)/6.6),has=new Set();card(x,y,w,hh,18,0.97);
  for(let i=0;i<=hofLv();i++)for(const q of HOF_LV[i].add)has.add(q[0]);
  txt('Linien des Wertstoffhofs',x+24,y+34,18,'#f3efe2','left',true);txt('Vom Lkw bis ins Endlager · Blasses kommt mit einer späteren Stufe',x+24,y+54,11,'#aeb7bc','left');rr(ctx,x+w-44,y+14,30,30,8);ctx.fillStyle='#3c454b';ctx.fill();txt('×',x+w-29,y+36,20,'#e6ecef','center',true);button(x+w-44,y+14,30,30,()=>{ui.book=false});button(0,0,W,H,()=>{},false);btns.reverse();
  const tok=(t,cx,cy)=>{if(typeof t==='string'){const D=BT[t],op=isOpen(t);ctx.globalAlpha=op?1:0.38;rr(ctx,cx-17,cy-18,34,31,6);ctx.fillStyle=lg(ctx,cx-17,cy-18,cx+17,cy+13,[shade(D.col,0.25),shade(D.col,-0.35)]);ctx.fill();ctx.save();ctx.translate(cx,cy-2.5);hIcon(ctx,t,'#fff');ctx.restore();txt(op?D.name:'Stufe '+openAt(t),cx,cy+25,8.5,op?'#e6ecef':'#ffe27a','center',true);ctx.globalAlpha=1;return}
      const a=Array.isArray(t)?t:[t];a.forEach((m,i)=>{mini(m,cx+(i-(a.length-1)/2)*24,cy-3,a.length>1?0.95:1.15,0,0)});ctx.font='8.5px '+FONT;let nm=a.map(m=>TY[m].n).join(' + ');if(ctx.measureText(nm).width>92)nm=a.map(m=>TY[m].n.slice(0,7)+(TY[m].n.length>7?'.':'')).join(' + ');txt(nm,cx,cy+25,8.5,a.some(m=>has.has(m))?'#ffe27a':'#aeb7bc','center')};
  const P=ui.bookP||0;['Verwertung','Festivalbau'].forEach((n,i)=>{const bx=x+w-330+i*138;rr(ctx,bx,y+15,130,28,9);ctx.fillStyle=P===i?'#2a5561':'rgba(255,255,255,.07)';ctx.fill();txt(n,bx+65,y+33.5,12,P===i?'#fff':'#aeb7bc','center',true);btns.push({x:bx,y:y+15,w:130,h:28,cb:()=>{ui.bookP=i},on:true})});
  let col=0,ry=y+82;HOF_CHAINS.forEach((Cn,ci)=>{if((Cn.g===5)!==(P===1))return;if(ci===2){col=1;ry=y+82}const bx=x+24+col*552;grpBadge(bx+15,ry+rh/2-6,Cn.g,13);txt(Cn.g<0?'Gemischt':GRP[Cn.g].n,bx+15,ry+rh/2+20,9.5,'#cfd8cf','center',true);
    Cn.rows.forEach(R=>{let cx=bx+96;R.forEach((t,i)=>{if(i){ctx.strokeStyle='#6f7a80';ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(cx-58,ry+rh/2-8);ctx.lineTo(cx-44,ry+rh/2-8);ctx.moveTo(cx-48.5,ry+rh/2-12);ctx.lineTo(cx-44,ry+rh/2-8);ctx.lineTo(cx-48.5,ry+rh/2-4);ctx.stroke()}tok(t,cx,ry+rh/2-6);cx+=102});ry+=rh});
    ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(bx,ry+1,520,1);ry+=9});
  if(P)[...DGRP.gF.map(k=>BT[k].name+': '+Object.keys(BT[k].inp).map(q=>BT[k].inp[q]+' '+TY[q].n).join(' und ')+', '+BT[k].time+' s'),'','Alle fünf Güter gehören auf den Festivalplatz,','nicht ins Endlager. Der Sortierer kennt sie','als Gruppe Festival (Stern).','','Die Stufe Das nächste Festival verlangt sie','alle zugleich. Dann öffnen die Tore.'].forEach((l,i)=>txt(l,x+520,y+100+i*20,13,'#cfd8dc','left'));
  txt('Gelb beschriftet: kommt schon mit dem Lkw. Gemischte Ware nimmt kein Endlager an, sie muss erst durch den Entpacker.',x+24,y+hh-18,10.5,'#8f9aa0','left')}
function drawGoal(){if(hofOn()){drawOrder();return}if(st.ph>=GOALS.length-1)return; // letztes Ziel: nichts mehr freizuschalten, Fortschritt und Medaille stehen in der Kopfleiste
  const G=GOALS[st.ph],x=10,y=TOPY+8,w=404,v=Math.min(G.need,G.val(st)),k=v/G.need,min=ui.goalMin;ctx.font='11px '+FONT;const L=min?[]:wrap(G.how,w-24),h=(min?44:52)+L.length*14;
  card(x,y,w,h,14);
  const neu=Object.keys(OPEN).filter(q=>OPEN[q]===st.ph+1).map(q=>BT[q]?BT[q].name:'Doppelband');
  txt('ZIEL '+(st.ph+1)+' VON '+GOALS.length,x+12,y+16,9.5,'#9be28a','left',true);if(neu.length)txt('schaltet frei: '+neu.join(', '),x+w-12,y+16,9.5,'#ffe27a','right');
  txt(G.t,x+12,y+33,14,'#f3efe2','left',true);
  const pt=G.money?euro(v)+' von '+euro(G.need):G.pct?(k*100).toFixed(1).replace('.',',')+' %':v+' von '+G.need+' '+G.unit;txt(pt,x+w-12,y+33,11.5,'#cfd8cf','right',true);
  L.forEach((q,i)=>txt(q,x+12,y+50+i*14,11,'#b8c2c6'));const by=y+h-11;
  if(G.pct){const md=medals().find(q=>st.t<q.m*60);txt(md?md.n+' bis '+md.m+':00':'Zeit für eine Medaille abgelaufen',x+w-12,y+16,9.5,md?md.col:'#8f9aa0','right',true)}rr(ctx,x+12,by,w-24,5,2.5);ctx.fillStyle='#0d1011';ctx.fill();if(k>0){rr(ctx,x+12,by,Math.max(5,(w-24)*k),5,2.5);ctx.fillStyle='#8fc15a';ctx.fill()}
  button(x,y,w,h,()=>{ui.goalMin=!ui.goalMin})}
let pauN=0; // in der Pause steht st.t: Minikarte trotzdem alle 30 Bilder neu, damit Umbauten erscheinen
function drawPause(){if(!ui.pau||ui.menu||ui.start||st.done)return;ctx.strokeStyle='rgba(224,178,58,.85)';ctx.lineWidth=5;ctx.strokeRect(2.5,2.5,W-5,H-5);const t='Pause · Die Zeit steht, Bauen geht weiter';ctx.font='600 13px '+FONT;const w=ctx.measureText(t).width+56,x=(W-w)/2,y=TOPY+8;card(x,y,w,32,12);ctx.fillStyle='#e0b23a';ctx.fillRect(x+16,y+10,4,12);ctx.fillRect(x+23,y+10,4,12);txt(t,x+38,y+21,13,'#f3efe2','left',true)}
function drawToast(){const t=ui.toast;if(!t)return;const a=(performance.now()-t.t)/1000;if(a>4.5){ui.toast=null;return}ctx.globalAlpha=a>3.8?(4.5-a)/0.7:1;ctx.font='600 14px '+FONT;const w=ctx.measureText(t.txt).width+36;
  card(W/2-w/2,TOPY+118,w,34,17,0.94);ctx.strokeStyle='rgba(155,226,138,.7)';ctx.lineWidth=1.2;ctx.stroke();txt(t.txt,W/2,TOPY+140,14,'#f3efe2','center',true);ctx.globalAlpha=1}
function toolIcon(id,x,y){ctx.save();ctx.translate(x,y);
  if(id==='walk'&&(!ui.walk||hofOn())){ctx.strokeStyle='#e8eef0';ctx.fillStyle='#e8eef0';ctx.lineWidth=2.2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-10,0);ctx.lineTo(10,0);ctx.moveTo(0,-10);ctx.lineTo(0,10);ctx.stroke();for(let d=0;d<4;d++){ctx.save();ctx.rotate(d*Math.PI/2);ctx.beginPath();ctx.moveTo(13.5,0);ctx.lineTo(8,-4.2);ctx.lineTo(8,4.2);ctx.closePath();ctx.fill();ctx.restore()}}
  else if(id==='walk')drawFigure(0,9,0,0,false,'#2fb9c9','#d9482b',false);
  else if(id==='belt'){ctx.translate(-14,0);beltStrip(0,28,(st.t*24)%8)}
  else if(id==='wide'){ctx.translate(-14,0);beltStrip(0,28,(st.t*24)%8,14)}
  else if(id==='cross'){ctx.scale(0.85,0.85);ctx.translate(-16,-16);drawCross({x:0,y:0,it:[-1,-1]})}
  else if(id==='split'||id==='sort'){ctx.scale(0.85,0.85);ctx.translate(-16,-16);const s=cam.z;drawSmall({k:id,x:0,y:0,item:-1,filter:hofOn()?100:0,dir:ui.rot})}
  else if(id==='station'||id==='ab'){const ab=id==='ab';ctx.fillStyle=ab?'#4f9be0':'#ff9a3a';ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(-14,-12);ctx.lineTo(14,-12);ctx.closePath();ctx.fill();ctx.fillStyle='#f6f1e4';ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(14,-12);ctx.lineTo(14,12);ctx.closePath();ctx.fill();ctx.fillStyle=ab?'#2a66b8':'#e0650a';ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(14,12);ctx.lineTo(-14,12);ctx.closePath();ctx.fill();ctx.fillStyle='#f6f1e4';ctx.beginPath();ctx.moveTo(0,-2);ctx.lineTo(-14,12);ctx.lineTo(-14,-12);ctx.closePath();ctx.fill()}
  else if(id==='demo'){ctx.strokeStyle='#ff7a6b';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-9,-9);ctx.lineTo(9,9);ctx.moveTo(9,-9);ctx.lineTo(-9,9);ctx.stroke()}
  else if(id==='copy'){ctx.strokeStyle='#cfe8ff';ctx.lineWidth=2;rr(ctx,-10,-11,15,15,3);ctx.stroke();ctx.fillStyle='#2a5561';rr(ctx,-4,-5,15,15,3);ctx.fill();ctx.stroke()}
  else if(id==='rot'){ctx.strokeStyle='#e6ecef';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,0,10,0.6,5.4);ctx.stroke();arrow(0,0,ui.rot,7,'#f0c21c')}
  else if(id==='rampe')truck(ctx,-14,-9,0.78,1);
  else if(id==='uf'){ctx.scale(0.85,0.85);ctx.translate(-16,-16);drawUf({x:0,y:0,dir:ui.rot,en:true,q:[],pt:null},true)}
  else if(DGN[id]!=null)grpBadge(0,-2,DGN[id],12.5);
  else if(id==='gr'){rr(ctx,-13,-2,18,13,3);ctx.fillStyle=lg(ctx,-13,-2,5,11,[shade(BT.gr.col,0.3),shade(BT.gr.col,-0.3)]);ctx.fill();ctx.strokeStyle='#14181a';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-4,3);ctx.lineTo(9,-9);ctx.stroke();ctx.strokeStyle='#f0c21c';ctx.lineWidth=2.8;ctx.beginPath();ctx.moveTo(-4,3);ctx.lineTo(9,-9);ctx.stroke();ctx.strokeStyle='#e6ecef';ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(6,-12);ctx.lineTo(12,-13);ctx.moveTo(12,-6);ctx.lineTo(13,-12);ctx.stroke()}
  else if(id==='lager'){rr(ctx,-14,-13,28,24,3);ctx.fillStyle=lg(ctx,-14,-13,14,11,['#9aabb7','#4b5a66']);ctx.fill();for(let q=0;q<6;q++){ctx.fillStyle=q<4?['#c9d2d8','#7fc4e8','#b23a2e','#c9a16a'][q]:'#0f1315';ctx.fillRect(-10+(q%3)*7,-9+((q/3)|0)*9,5.5,7)}}
  else if(MT[id]){const D=BT[id];rr(ctx,-14,-14,28,27,5);ctx.fillStyle=lg(ctx,-14,-14,14,13,[shade(D.col,0.25),shade(D.col,-0.35)]);ctx.fill();ctx.save();ctx.translate(0,-0.5);ctx.scale(0.98,0.98);hIcon(ctx,id,'#ffffff');ctx.restore()}
  else{const D=BT[id];rr(ctx,-14,-13,28,24,3);ctx.fillStyle=lg(ctx,-14,-13,14,11,[shade(D.col,0.3),shade(D.col,-0.3)]);ctx.fill();ctx.fillStyle='#0f1315';ctx.fillRect(-8,-9,16,13);mini(D.out,0,-2,0.6,0,0)}
  ctx.restore()}
// Schalter am Feld Laufen (Till, 30.11.2026): Auf dem iPad lief die Figur bei jedem Verschieben der Karte mit. Der Zustand wird gemerkt.
function setWalk(v){ui.walk=!!v;try{localStorage.setItem('festivalhangover-laufen',v?'1':'0')}catch(e){}if(!v)cam.follow=false;toast(v?'Laufen: Die Figur folgt dem Finger':'Karte: Ziehen bewegt die Karte, die Figur bleibt stehen')}
// Baumenue als schwebendes Dock (E-022 a): abgerundete Leiste unten mittig ueber der Wiese, Kacheln in vier Gruppen (Bewegen, Baender, Sammeln und Maschinen,
// Werkzeug), je Kachel nur Symbol und Preis. Name und Wirkung stehen in der Infokarte darueber (drawDockInfo).
const DOCK={};function dockLay(G){const s=54,g=3,gg=10,pad=8,xs=[],seps=[];let x=0;G.forEach((n,k)=>{for(let j=0;j<n;j++){xs.push(x);x+=s+(j<n-1?g:0)}if(k<G.length-1){seps.push(x+gg/2);x+=gg}});
  const w=x+2*pad,X=Math.round((W-w)/2),Y=H-s-2*pad-8;Object.assign(DOCK,{x:X,y:Y,w,h:s+2*pad,s,ty:Y+pad,xs:xs.map(v=>X+pad+v),seps:seps.map(v=>X+pad+v)})}dockLay([1,5,12,3]); // der Hof hat 15 Kacheln (1, 5, 7, 2), resize() stellt um
const toolName=id=>DGN[id]!=null?GRP[DGN[id]].n:id==='walk'&&hofOn()?'Karte':id==='walk'?(ui.walk?'Laufen':'Karte'):id==='copy'?'Kopieren':id==='demo'?'Abriss':id==='rot'?'Drehen':id==='wide'?'Doppelband':BT[id].name;
const TOOL_INFO={copy:'Rahmen um einen Teil deiner Anlage ziehen, dann antippen, wohin die Kopie soll. Drehen dreht sie mit. Noch ein Tipp auf Kopieren wählt neu aus. Kostet den normalen Preis.',walk:'Die Figur folgt dem Finger. Noch ein Tipp schaltet auf Karte.',wide:'Zweite Spur für ein vorhandenes Band: gleiches Tempo, doppelte Menge.',demo:'Reißt ab und erstattet den vollen Preis. Ware wandert in die Tüte.',rot:'Dreht die Richtung für das nächste Bauteil.',
  belt:'Befördert Ware. Ziehen legt eine Strecke, zwei Tipps planen von A nach B.'};
function toolInfo(id){if(DGRP[id])return'Maschinen für '+GRP[DGN[id]].n+': '+DGRP[id].map(k=>BT[k].name).join(', ')+'. Antippen klappt die Gruppe auf.';if(id==='walk'&&hofOn())return'Ziehen verschiebt die Karte, Antippen wählt ein Gebäude aus.';if(id==='sort'&&hofOn())return'Wirft eine Stoffgruppe (Metall, Kunststoff, Glas, Papier) oder eine einzelne Sorte in Pfeilrichtung aus, der Rest läuft weiter.';if(id==='ent')return'Packt Paletten, Container, Getränkepaletten und volle Kästen aus. Der Inhalt kommt einzeln heraus, 3 Sekunden je Stück. Ein Sortierer auf der Gruppe Gemischt (Palette mit Kisten) holt alle vier Sorten aus dem Band.';if(id==='walk'&&!ui.walk)return'Ziehen verschiebt die Karte, die Figur bleibt stehen. Noch ein Tipp schaltet auf Laufen.';if(TOOL_INFO[id])return TOOL_INFO[id];const D=BT[id];
  if(id==='uf')return'Vom Eingang zum Ausgang ziehen, höchstens sechs Felder. Dazwischen darf alles stehen. Preis je Stück, ein Paar kostet das Doppelte.';if(D.pow)return D.info.join(' ');
  if(D.inp)return'Aus '+Object.keys(D.inp).map(k=>D.inp[k]+' '+TY[k].n).join(D.any?' oder ':' und ')+': '+TY[D.out].n+'. '+D.time+' Sekunden.';return D.info.join(' ')}
function lockIcon(x,y,c){ctx.strokeStyle=c;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(x,y-2.5,3,Math.PI,0);ctx.stroke();rr(ctx,x-4.5,y-2.5,9,7,1.5);ctx.fillStyle=c;ctx.fill()}
let dockTool='',dockT=-1e9;const inDock=()=>ptr.y>DOCK.y-8&&ptr.x>DOCK.x&&ptr.x<DOCK.x+DOCK.w;
// Im Wertstoffhof (E-035 b) sind die Maschinen in vier Gruppen gefaltet (DGRP): Eine Gruppenkachel klappt eine zweite Reihe ueber dem Dock auf (ui.grp), ui.flyR ist ihre Flaeche fuer die Eingabe.
function drawToolbar(){const now=performance.now(),K=DOCK,s=K.s;if(ui.tool!==dockTool){dockTool=ui.tool;dockT=now}if(ui.grp&&!hofOn())ui.grp=null;
  rr(ctx,K.x+1,K.y+5,K.w,K.h,18);ctx.fillStyle='rgba(6,12,8,.3)';ctx.fill();rr(ctx,K.x,K.y,K.w,K.h,18);ctx.fillStyle='rgba(22,28,29,.88)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.16)';ctx.lineWidth=1;ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.1)';for(const sx of K.seps)ctx.fillRect(sx-0.5,K.y+14,1,K.h-28);button(K.x,K.y,K.w,K.h,()=>{},false);
  let hov=null,hx=0;const tile=(id,x,ty)=>{const grp=DGRP[id],on=grp?(ui.grp===id||grp.includes(ui.tool)):ui.tool===id,y=ty-(on?4:0),cx=x+s/2,D=BT[id],p=id==='wide'?WIDE_COST:D?price(id):0,can=!D||st.money>=p,open=grp?grp.some(isOpen):isOpen(id),idea=!grp&&byIdea(id),oa=idea?'':grp?Math.min(...grp.map(openAt)):openAt(id),was=idea?'Idee':hofOn()?'Stufe ':'Ziel ',fresh=open&&now-ui.newT<9000&&(idea||hofOn()?hofLv()>0&&(grp?grp.some(q=>HOF_OPEN[q]===hofLv()):HOF_OPEN[id]===hofLv()):OPEN[id]===st.ph);
    const h=ptr.mouse&&ptr.x>=x&&ptr.x<=x+s&&ptr.y>=ty-4&&ptr.y<=ty+s;if(h){hov=id;hx=cx}
    if(on){rr(ctx,x+1,ty+2,s-2,s,11);ctx.fillStyle='rgba(0,0,0,.4)';ctx.fill()}
    rr(ctx,x,y,s,s,11);ctx.fillStyle=on?lg(ctx,0,y,0,y+s,['#4a8fa1','#2a5561']):open?(h?'rgba(255,255,255,.14)':'rgba(255,255,255,.07)'):'rgba(0,0,0,.2)';ctx.fill();
    if(on||fresh){ctx.strokeStyle=fresh?'#ffe27a':'#8fdcec';ctx.lineWidth=fresh?2+Math.sin(now/150):1.6;ctx.stroke()}
    ctx.globalAlpha=open?1:0.3;ctx.save();ctx.translate(cx,y+23);ctx.scale(1.08,1.08);toolIcon(id,0,0);ctx.restore();ctx.globalAlpha=1;
    if(HOTKEY[id]&&ptr.mouse)txt(HOTKEY[id],x+6,y+12,8.5,open?'rgba(255,255,255,.5)':'rgba(255,255,255,.22)','left',true);
    if(!open){lockIcon(cx-19,y+47.5,'#7f8a90');txt(was+oa,cx+5,y+51,9.5,'#7f8a90','center',true);button(x,ty-4,s,s+4,()=>toast(idea?toolName(id)+': im Fenster Ideen (oben links) freischalten':toolName(id)+(hofOn()?' kommt mit Stufe ':' kommt nach Ziel ')+oa));return}
    if(grp){txt(toolName(id),cx,y+51,9,on?'#fff':'#cfd8dc','center',true);ctx.fillStyle=ui.grp===id?'#8fdcec':'rgba(255,255,255,.45)';ctx.beginPath();ctx.moveTo(x+s-13,y+11);ctx.lineTo(x+s-5,y+11);ctx.lineTo(x+s-9,y+(ui.grp===id?16:6));ctx.closePath();ctx.fill();button(x,ty-4,s,s+4,()=>{ui.grp=ui.grp===id?null:id});return}
    if(D||id==='wide')txt((D?'':'+')+euro(p),cx,y+51,10,can?'#ffe27a':'#8a949a','center',true);else txt(toolName(id),cx,y+51,10,on?'#fff':'#cfd8dc','center',true);
    button(x,ty-4,s,s+4,()=>{if(id==='rot')turn();else if(id==='copy'){ui.clip=null;ui.tool='copy';ui.sel=null;ui.move=null;ui.grp=null}else if(id==='walk'&&on&&!hofOn())setWalk(!ui.walk);else{ui.tool=id;ui.move=null;if(id!=='walk')ui.sel=null;if(TOOLS.includes(id))ui.grp=null}})};
  TOOLS.forEach((id,i)=>tile(id,K.xs[i],K.ty));
  ui.flyR=null;if(ui.grp){const L=DGRP[ui.grp],i=TOOLS.indexOf(ui.grp),w=L.length*(s+3)-3+16,cx=K.xs[i]+s/2,x=Math.max(8,Math.min(W-8-w,Math.round(cx-w/2))),y=K.y-s-24;card(x,y,w,s+16,16);button(x,y,w,s+16,()=>{},false);ui.flyR={x,y:y-6,w,h:s+30};
    ctx.fillStyle='rgba(22,28,29,.9)';ctx.beginPath();ctx.moveTo(cx-8,y+s+15.5);ctx.lineTo(cx,y+s+23);ctx.lineTo(cx+8,y+s+15.5);ctx.closePath();ctx.fill();L.forEach((id,j)=>tile(id,x+8+j*(s+3),y+8))}
  drawDockInfo(hov,hx,now)}
// Infokarte ueber dem Dock: voller Name, Preis und was das Bauteil tut. Fuer das gewaehlte Bauteil sechs Sekunden lang, am PC auch unter dem Mauszeiger.
function drawDockInfo(hov,hx,now){const K=DOCK;let id=hov,cx=hx;if(id==null){if(ui.tool==='walk'||now-dockT>6000||(ui.tool==='copy'&&ui.clip))return;id=ui.tool;let i=TOOLS.indexOf(id);if(i<0){const g=Object.keys(DGRP).find(k=>DGRP[k].includes(id));if(ui.grp===g&&ui.flyR)cx=ui.flyR.x+8+DGRP[g].indexOf(id)*(K.s+3)+K.s/2;else{i=TOOLS.indexOf(g);if(i<0)return;cx=K.xs[i]+K.s/2}}else cx=K.xs[i]+K.s/2}
  const D=BT[id],open=isOpen(id),a=hov!=null?1:Math.min(1,(6000-(now-dockT))/500);
  const p=id==='wide'?WIDE_COST:D?price(id):0,pt=D||id==='wide'?(D?'':'+')+euro(p):'',body=open?toolInfo(id):byIdea(id)?'Kommt durch Forschung im Fenster Ideen. '+toolInfo(id):hofOn()?'Kommt mit Stufe '+openAt(id)+'. '+toolInfo(id):'Kommt nach Ziel '+OPEN[id]+'.',rec=hofOn()&&D&&D.inp&&id!=='ent'&&!D.pow;ctx.font='12px '+FONT;const lines=wrap(body,380);let w=0;for(const l of lines)w=Math.max(w,ctx.measureText(l).width);
  ctx.font='600 14px '+FONT;w=Math.max(w,ctx.measureText(toolName(id)).width+(pt?ctx.measureText(pt).width+26:0))+28;if(rec)w=Math.max(w,250);const h=34+lines.length*16+(rec?34:0),x=Math.max(8,Math.min(W-8-w,cx-w/2)),plan=ui.tool==='belt'&&(ui.plan||isOpen('cross')),y=K.y-h-(plan?64:12)-(ui.grp?K.s+26:0);
  ctx.save();ctx.globalAlpha=a;rr(ctx,x+1,y+4,w,h,11);ctx.fillStyle='rgba(6,12,8,.3)';ctx.fill();rr(ctx,x,y,w,h,11);ctx.fillStyle='rgba(22,28,29,.94)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.18)';ctx.lineWidth=1;ctx.stroke();
  if(!plan&&!ui.grp){ctx.fillStyle='rgba(22,28,29,.94)';ctx.beginPath();ctx.moveTo(cx-7,y+h-0.5);ctx.lineTo(cx,y+h+7);ctx.lineTo(cx+7,y+h-0.5);ctx.closePath();ctx.fill()}
  txt(toolName(id),x+14,y+21,14,'#f3efe2','left',true);if(pt)txt(pt,x+w-14,y+21,13,st.money>=p?'#ffe27a':'#8a949a','right',true);lines.forEach((l,k)=>txt(l,x+14,y+40+k*16,12,'#b8c2c6','left'));
  if(rec){let px=x+16;const ry=y+h-19;rr(ctx,x+8,ry-14,w-16,28,7);ctx.fillStyle='rgba(255,255,255,.06)';ctx.fill();Object.keys(D.inp).forEach((q,i)=>{if(i){const pl=D.any?'oder':'+';txt(pl,px+2,ry+4.5,D.any?10.5:13,'#8f9aa0','left',true);px+=D.any?32:14}txt(D.inp[q]+'×',px,ry+4.5,12,'#e6ecef','left',true);ctx.font='600 12px '+FONT;px+=ctx.measureText(D.inp[q]+'×').width+13;mini(+q,px,ry,0.85,0,0);px+=16});
    txt('→',px+2,ry+4.5,14,'#8f9aa0','left',true);px+=30;mini(D.out,px,ry,0.95,0,0);txt(D.time+' s · '+euro(TY[D.out].val),x+w-16,ry+4.5,11.5,'#ffe27a','right',true)}ctx.restore()} // Rezept als Bildfolge
// Kopfleiste als drei schwebende Felder im Stil des Docks (E-022): links Menue und Fortschritt, mittig Bestand und Zeit, rechts Zoom, Rueckgaengig und Kasse.
// TOPY ist die Hoehe, die sie oben belegen. Zielanzeige, Minikarte und Auswahlfenster beginnen darunter.
const TOPY=46;
function pill(x,w){card(x,7,w,38,14);button(x,7,w,38,()=>{},false)}
function topBtn(x,w,label,cb,on,size){rr(ctx,x,11,w,30,9);ctx.fillStyle=on===false?'rgba(255,255,255,.03)':'rgba(255,255,255,.09)';ctx.fill();txt(label,x+w/2,size?32:31,size||11.5,on===false?'#6f7a80':'#e6ecef','center',true);button(x,11,w,30,cb,on!==false)}
function drawTop(){const pr=hofOn()?Math.min(1,pile.buf.length/pileMax()):GOALS[GOALS.length-1].val(st); // ein Wert fuer Pfand und Zelte, derselbe wie im letzten Ziel
  {const x=10,bx=x+110,bw=176;pill(x,302);topBtn(x+4,58,'Menü',()=>{ui.menu=true;ui.saved=false;ui.resetArm=0});
    {const px=x+66,on=ui.pau;rr(ctx,px,11,34,30,9);ctx.fillStyle=on?'#e0b23a':'rgba(255,255,255,.09)';ctx.fill();ctx.fillStyle=on?'#1b2226':'#e6ecef';if(on){ctx.beginPath();ctx.moveTo(px+13,19);ctx.lineTo(px+23,26);ctx.lineTo(px+13,33);ctx.closePath();ctx.fill()}else{ctx.fillRect(px+11.5,19,4,14);ctx.fillRect(px+18.5,19,4,14)}button(px,11,34,30,()=>{ui.pau=!ui.pau;sfx('click')})} // Pause (E-026)
    rr(ctx,bx,15,bw,9,4.5);ctx.fillStyle='#0d1011';ctx.fill();if(pr>0){rr(ctx,bx,15,Math.max(9,bw*pr),9,4.5);ctx.fillStyle=lg(ctx,bx,0,bx+bw,0,['#6fa544','#a4c964']);ctx.fill()}
    const pt=(pr*100).toFixed(1).replace('.',',')+' % sauber';if(hofOn()){const h=st.hof;txt('Wertstoffhof',bx,38,10.5,'#cfd8cf');txt(h.w?h.w+' Lkw warten':'Lkw alle '+Math.round(hofGap())+' s',bx+bw,38,10.5,h.w?'#e0b23a':'#8f9aa0','right',true)}else if(ui.tut)txt('Tutorial · Übungswiese',bx+bw/2,38,10.5,'#cfd8cf','center');else if(locked()){txt(pt,bx,38,10.5,'#cfd8cf');txt('Zaun: '+Math.floor(st.fp*100)+' / '+OPEN2*100+' %',bx+bw,38,10.5,'#e0b23a','right',true)}else if(st.ph>=GOALS.length-1){const md=medals().find(q=>st.t<q.m*60);txt(pt,bx,38,10.5,'#cfd8cf');txt(md?md.n+' bis '+md.m+':00':'ohne Medaille',bx+bw,38,10.5,md?md.col:'#8f9aa0','right',true)}else txt('Wiese '+pt,bx+bw/2,38,10.5,'#cfd8cf','center')}
  {const w=412,x=Math.round((W-w)/2);pill(x,w);button(x,7,w,38,()=>{ui.sta=true});ctx.fillStyle='rgba(255,255,255,.35)';for(let q=0;q<3;q++)ctx.fillRect(x+w-74+q*5,33-[5,9,14][q],3.4,[5,9,14][q]);if(hofOn()){const h=st.hof;txt('Haufen '+pile.buf.length+' / '+pileMax(),x+16,31,12.5,pile.buf.length+hofN()>pileMax()?'#ff8a7a':'#e6ecef','left',true);txt('Stufe '+(h.lv+1),x+150,31,12.5,'#9be28a','left',true);txt('Fehlwürfe '+h.bad,x+242,31,12.5,h.bad?'#ffb199':'#8f9aa0','left',true)}else{for(let m=0;m<4;m++){mini(m,x+24+m*66,26,1,1,m);txt(String(st.left[m]),x+39+m*66,31,12.5,'#e6ecef','left',true)}
    const tx=x+288;ctx.beginPath();ctx.moveTo(tx-11,33);ctx.quadraticCurveTo(tx-9,17,tx,16);ctx.quadraticCurveTo(tx+9,17,tx+11,33);ctx.closePath();ctx.fillStyle='#e0703a';ctx.fill();ctx.strokeStyle='#7a3414';ctx.lineWidth=1;ctx.stroke();ctx.fillStyle='#1b2226';ctx.beginPath();ctx.moveTo(tx-3,33);ctx.lineTo(tx,23);ctx.lineTo(tx+3,33);ctx.closePath();ctx.fill();txt(String(st.tl),tx+15,31,12.5,'#e6ecef','left',true);}
    ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(x+330,15,1,22);const mm=Math.floor(st.t/60),ss=Math.floor(st.t%60);txt(mm+':'+(ss<10?'0':'')+ss,x+w-14,31.5,14,'#f3efe2','right',true)}
  {ctx.font='600 22px '+FONT;const mw=Math.max(96,ctx.measureText(euro(st.money)).width),w=mw+196,x=W-10-w,n=ui.undo.length;pill(x,w);
    topBtn(x+4,30,'−',()=>{cam.z=Math.max(0.4,cam.z/1.25)},true,18);topBtn(x+38,30,'+',()=>{cam.z=Math.min(2.2,cam.z*1.25)},true,18);topBtn(x+72,92,'Rückgängig',()=>undo(),n>0);undoR.x=x+72;
    ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(x+173,15,1,22);txt(euro(st.money),x+w-14,34,22,'#ffe27a','right',true)}}
// Die letzten Stuecke auf der Wiese: ab LAST_N werden sie auf Karte und Minikarte markiert, sonst sucht man sie von Hand
const LAST_N=40;
function lastItems(){const L=st.left,n=L[0]+L[1]+L[2]+L[3];if(n<1||n>LAST_N||st.done||ui.tut)return null;const out=[];for(const it of items)if(it.alive)out.push(it);return out}
// Die letzten Zelte: ab LAST_TENTS blinken sie wie die letzten Stuecke
function lastTents(){if(st.tl<1||st.tl>LAST_TENTS||st.done||ui.tut)return null;return foot.filter(f=>!f.o.gone)}
function drawMiniMap(){const x=MM.x,y=MM.y,w=MM.w,h=MM.h;card(x-6,y-6,w+12,h+12,14);ctx.save();rr(ctx,x,y,w,h,8);ctx.clip();ctx.imageSmoothingEnabled=false;ctx.drawImage(mmL,x,y,w,h);ctx.imageSmoothingEnabled=true;if(locked()){const fx=x+FRONT_W/MW*w;ctx.fillStyle='rgba(14,20,18,.62)';ctx.fillRect(fx,y,x+w-fx,h);ctx.fillStyle='#e0b23a';ctx.fillRect(fx-1,y,2,h)}ctx.restore();
  const p=st.player;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(x+p.x/WW*w,y+p.y/WH*h,2.5,0,6.3);ctx.fill();
  const last=lastItems();if(last){const k=0.5+0.5*Math.sin(performance.now()/160);for(const it of last){const px=x+it.x/WW*w,py=y+it.y/WH*h;ctx.strokeStyle='rgba(255,60,40,'+(0.9-0.5*k)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(px,py,3+4*k,0,6.3);ctx.stroke();ctx.fillStyle='#ff4a36';ctx.beginPath();ctx.arc(px,py,2.2,0,6.3);ctx.fill()}}
  const lt=lastTents();if(lt){const k=0.5+0.5*Math.sin(performance.now()/160);for(const f of lt){const px=x+f.x/WW*w,py=y+f.y/WH*h;ctx.strokeStyle='rgba(255,60,40,'+(0.9-0.5*k)+')';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(px,py,3+4*k,0,6.3);ctx.stroke();ctx.fillStyle='#ff4a36';ctx.fillRect(px-2.2,py-2.2,4.4,4.4)}}
  const hw=VIEW.w/2/cam.z,hh=VIEW.h/2/cam.z;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.strokeStyle='#ffe27a';ctx.lineWidth=1.2;ctx.strokeRect(x+(cam.x-hw)/WW*w,y+(cam.y-hh)/WH*h,2*hw/WW*w,2*hh/WH*h);ctx.restore()}
const MM={x:1104,y:TOPY+14,w:160,h:104};
function panelBtn(x,y,w,label,cb,col,on){rr(ctx,x,y,w,28,9);ctx.fillStyle=on===false?'#3c454b':col||'#3f7a8a';ctx.fill();txt(label,x+w/2,y+18.5,11.5,on===false?'#8a949a':'#fff','center',true);button(x,y,w,28,cb,on)}
let panelRect=null;
function drawPanel(){panelRect=null;const b=ui.sel;if(!b)return;const x=1050,y=TOPY+136,w=220,D=BT[b.k];let lines=[],h;
  if(b.k==='auto'&&hofOn()){const u=UPS[4],l=st.up.belt,mx=l>=u.max,p=upPrice(u),can=!mx&&st.money>=p,by=y+72;h=72+52+6;card(x,y,w,h,14,0.94);
    txt('Restmüll',x+12,y+22,14,'#fff','left',true);txt('nimmt alles, kostet '+euro(HOF_REST)+' je Stück',x+12,y+40,10.5,'#aeb7bc');txt('bisher '+st.hof.rest+' Stück · Notlösung, wenn es staut',x+12,y+54,10.5,'#aeb7bc');
    rr(ctx,x+10,by,w-20,46,6);ctx.fillStyle=can?'#2a5561':'#2c3338';ctx.fill();ctx.strokeStyle=can?'#7fd0e2':'#3c454b';ctx.stroke();txt(u.name,x+20,by+19,12,can?'#fff':'#aeb7bc','left',true);txt(u.sub(l),x+20,by+35,10.5,'#8f9aa0');txt(mx?'max.':euro(p),x+w-20,by+28,12.5,mx?'#7d878d':can?'#ffe27a':'#8a949a','right',true);button(x+10,by,w-20,46,()=>buyUp(4),can)}
  else if(b.k==='auto'){h=64+UPS.length*52+6;card(x,y,w,h,14,0.94);
    txt('Leergutannahme',x+12,y+22,14,'#fff','left',true);txt('zählt '+AUTO_RATE.toFixed(1).replace('.',',')+' Stück/s · Ballen,',x+12,y+40,10.5,'#aeb7bc');txt('Kästen und Paletten sofort',x+12,y+53,10.5,'#aeb7bc');
    UPS.forEach((u,i)=>{const by=y+64+i*52,l=st.up[u.k],mx=l>=u.max,p=upPrice(u),lock=u.ph>st.ph,can=!mx&&!lock&&st.money>=p;rr(ctx,x+10,by,w-20,46,6);ctx.fillStyle=can?'#2a5561':'#2c3338';ctx.fill();ctx.strokeStyle=can?'#7fd0e2':'#3c454b';ctx.stroke();
      txt(u.name,x+20,by+19,12,can?'#fff':'#aeb7bc','left',true);txt(lock?'nach Ziel '+u.ph:u.sub(l),x+20,by+35,10.5,'#8f9aa0');txt(mx?'max.':lock?'':euro(p),x+w-20,by+28,12.5,mx?'#7d878d':can?'#ffe27a':'#8a949a','right',true);button(x+10,by,w-20,46,()=>buyUp(i),can)})}
  else{if(b.k==='ent')lines=['Nimmt Paletten, Container,','Getränkepaletten und volle Kästen.','Der Inhalt kommt einzeln heraus,','3 s je Stück.','entpackt: '+b.made+(b.oq.length?' · noch '+b.oq.length+' im Auswurf':'')];else if(D.pow)lines=D.info.concat('verbrannt: '+b.made*4+' Altpapier','Vorrat '+b.buf[15]+' · '+(b.t>=0?'läuft':'wartet auf Altpapier'));else if(D.inp){const rate=k=>(D.inp[k]/D.time).toFixed(2).replace('.',',');const ks=Object.keys(D.inp);if(ks.length>2)for(const k of ks)lines.push(D.inp[k]+' '+TY[k].n);else lines.push(ks.map(k=>D.inp[k]+' '+TY[k].n).join(D.any?' oder ':' + '));lines.push('→ 1 '+TY[D.out].n+' in '+D.time+' s'+(D.sell?', sofort bezahlt':''));
      if(ks.length<3)if(D.any)ks.forEach((k,i)=>lines.push((i?'oder ':'Bedarf: ')+rate(k)+' '+TY[k].n+'/s'));else lines.push('Bedarf: '+ks.map(k=>rate(k)+' '+TY[k].n+'/s').join(', '));lines.push('Wert: '+euro(TY[D.out].val)+' · gefertigt: '+b.made)}
    else lines=hofOn()&&b.k==='sort'?['Wirft in Pfeilrichtung aus,','der Rest läuft weiter.']:D.info.slice();
    if(b.k==='sort')lines.push(b.off?'Aus: alles läuft geradeaus durch':b.filter===104?'Gruppe: Gemischt (für den Entpacker)':b.filter>=100?'Gruppe: '+GRP[b.filter-100].n+(b.filter===105?' (für den Platz)':''):'Sorte: '+TY[b.filter].n);
    if(b.k==='site'){lines.push('Festivals eröffnet: '+(st.hof.fn||0));for(const m of [28,30,29,31,32])lines.push(TY[m].n+': '+st.sold[m])}if(b.k==='uf')lines.push(!b.pt?'Kein Gegenstück in Reichweite':b.en?'Eingang · '+b.q.length+' Stück unterwegs':'Ausgang');
    if(b.k==='pile')lines.push('Bestand '+b.buf.length+' / '+pileMax(),'Ladung je Lkw: '+hofN()+' Stück');if(b.k==='end')lines.push('angenommen: '+b.n,'Fehlwürfe: '+b.bad+' (je '+euro(HOF_BAD)+')');if(b.k==='gr')lines.push(grRate()+' Stück/s · Vorrat '+b.buf.length+'/'+GR_CAP);
    if(b.k==='station'){let n=0;near((b.x+1)*T,(b.y+1)*T,stR(),()=>{n++});lines.push('Lager '+b.buf.length+'/'+ST_CAP+' · im Umkreis: '+n+' Stück')}
    if(b.k==='ab')lines.push('Lager '+b.buf.length+'/'+ST_CAP+' · Zelte übrig: '+st.tl);
    if(b.k==='lager')lines.push('Vorrat '+b.buf.length+'/'+lagCap());
    const why=jam(b);lines.push(why?'Achtung: '+why:'');{const jw=why&&jamWhy(b);if(jw)lines.push(...jw)}// Zeile bleibt immer frei, sonst springt die Fensterhoehe
    const fix=b.k==='pile'||b.k==='end'||b.k==='site',hs=hofOn()&&b.k==='sort',nb=b.k==='pile'?1.4:fix?0:hs?4:b.k==='sort'?5:b.k==='uf'?3:2,SL=hs?sorts().filter(f=>f<100):[],sr=Math.max(3,Math.ceil(SL.length/7)),GL=hofLv()>=8?[0,1,2,3,4,5]:[0,1,2,3,4],gw=202/GL.length;h=36+lines.length*15+nb*34+6+(hs?38+sr*32:0);card(x,y,w,h,14,0.94);
    txt(b.k==='end'?'Endlager '+GRP[b.g].n:D.name,x+12,y+22,14,'#fff','left',true);lines.forEach((s,i)=>txt(s,x+12,y+42+i*15,10.5,s.startsWith('Achtung')?'#ffc94a':'#cfd8dc'));let by=y+36+lines.length*15;
    if(hs){GL.forEach(i=>{const bx=x+10+i*gw,on=b.filter===100+i;rr(ctx,bx,by,gw-2,28,8);ctx.fillStyle=on?'#2a5561':'#2c3338';ctx.fill();ctx.strokeStyle=on?'#8fdcec':'#3c454b';ctx.lineWidth=on?1.6:1;ctx.stroke();grpBadge(bx+gw/2-1,by+14,i===4?-1:i,9);button(bx,by,gw-2,28,()=>{b.filter=100+i})});by+=34; // fuenfte Gruppe: gemischte Ware fuer den Entpacker
      SL.forEach((f,i)=>{const bx=x+10+(i%7)*28.8,yy=by+((i/7)|0)*32,on=b.filter===f;rr(ctx,bx,yy,27,29,6);ctx.fillStyle=on?'#2a5561':'#22282b';ctx.fill();if(on){ctx.strokeStyle='#8fdcec';ctx.lineWidth=1.6;ctx.stroke()}mini(f,bx+13.5,yy+14.5,0.8,0,0);button(bx,yy,27,29,()=>{b.filter=f})});by+=sr*32+4;
      panelBtn(x+10,by,w-20,'Auswurf drehen',()=>{b.dir=(b.dir+1)%4});by+=34}
    else if(b.k==='sort'){panelBtn(x+10,by,w-20,'Sorte wechseln',()=>{b.filter=nextSort(b.filter)});by+=34;panelBtn(x+10,by,w-20,'Auswurf drehen',()=>{b.dir=(b.dir+1)%4});by+=34}
    if(b.k==='sort'){panelBtn(x+10,by,w-20,b.off?'Einschalten':'Ausschalten',()=>{b.off=!b.off;ui.orderDirty=true},b.off?'#3f8f4f':'#6a5a2a');by+=34} // Schalter (Version 91): aus laeuft alles geradeaus durch
    if(b.k==='pile'){const u=UPS[4],l=st.up.belt,mx=l>=u.max,p=upPrice(u),can=!mx&&st.money>=p;rr(ctx,x+10,by,w-20,42,6);ctx.fillStyle=can?'#2a5561':'#2c3338';ctx.fill();ctx.strokeStyle=can?'#7fd0e2':'#3c454b';ctx.lineWidth=1;ctx.stroke();txt(u.name,x+20,by+17,12,can?'#fff':'#aeb7bc','left',true);txt(u.sub(l),x+20,by+33,10.5,'#8f9aa0');txt(mx?'max.':euro(p),x+w-20,by+26,12.5,mx?'#7d878d':can?'#ffe27a':'#8a949a','right',true);button(x+10,by,w-20,42,()=>buyUp(4),can)} // Verbesserung der Baender auch am Haufen, am Restmuell sucht sie niemand
    if(b.k==='uf'){panelBtn(x+10,by,w-20,b.pt?'Richtung umkehren':'Drehen',()=>{const p=b.pt;b.dir=(b.dir+(p?2:1))%4;if(p)p.dir=b.dir;ui.topoDirty=ui.orderDirty=true});by+=34}
    if(!fix){panelBtn(x+10,by,w-20,ui.move===b?'Versetzen abbrechen':'Versetzen',()=>{ui.move=ui.move===b?null:b;ui.tool='walk'},ui.move===b?'#8a6a2a':undefined);by+=34;
    panelBtn(x+10,by,w-20,'Abreißen (+'+euro(b.paid)+')',()=>demolish(b.x,b.y),'#6a4a44')}}
  rr(ctx,x+w-32,y+7,24,24,6);ctx.fillStyle='#3c454b';ctx.fill();txt('×',x+w-20,y+25,17,'#e6ecef','center',true);button(x+w-32,y+7,24,24,()=>{ui.sel=null;ui.move=null}); // Fenster schliessen
  panelRect={x,y,w,h}}
function drawPlanBar(){if(ui.tool!=='belt'||ui.grp)return; // die aufgeklappte Gruppe des Hofs liegt an derselben Stelle
  const P=ui.plan,y=DOCK.y-46,x=W/2-275,cr=isOpen('cross');if(!P&&!cr)return;
  card(P?x-8:x+422,y-7,P?(cr?566:436):136,48,14,0.92);
  if(P){const n=P.path.length-P.crosses,can=st.money>=P.cost,label='Bauen · '+n+(n===1?' Feld':' Felder')+(P.crosses?' · '+P.crosses+(P.crosses===1?' Kreuzung':' Kreuzungen'):'')+' · '+euro(P.cost);
    rr(ctx,x,y,300,34,7);ctx.fillStyle=can?'#3f8f4f':'#3c454b';ctx.fill();txt(label,x+150,y+22,12.5,can?'#fff':'#9aa4aa','center',true);button(x,y,300,34,()=>confirmPlan());
    rr(ctx,x+310,y,110,34,7);ctx.fillStyle='#6a4a44';ctx.fill();txt('Abbrechen',x+365,y+22,12.5,'#fff','center',true);button(x+310,y,110,34,()=>{ui.plan=null;ui.planA=null})}
  if(!cr)return;
  rr(ctx,x+430,y,120,34,7);ctx.fillStyle=ui.planCross?'#8a6a2a':'#3c454b';ctx.fill();txt(ui.planCross?'Kreuzen: an':'Kreuzen: aus',x+490,y+22,12,'#fff','center',true);button(x+430,y,120,34,()=>toggleCross())}
// Grosse Knoepfe der Vollbildfenster (Menue, Start, Ende) im Stil des Docks. art: go gruen, main blaugruen, warn rot, dark dunkel auf Bild, sonst hell durchscheinend
function bigBtn(x,y,w,h,label,art,cb,size){rr(ctx,x,y,w,h,12);ctx.fillStyle=art==='go'?lg(ctx,0,y,0,y+h,['#62c070','#3f8f4f']):art==='main'?lg(ctx,0,y,0,y+h,['#4a8fa1','#2a5561']):art==='warn'?lg(ctx,0,y,0,y+h,['#c0664a','#94452f']):art==='dark'?'rgba(22,28,29,.78)':'rgba(255,255,255,.09)';ctx.fill();
  ctx.strokeStyle=art==='go'||art==='main'||art==='warn'?'rgba(255,255,255,.28)':'rgba(255,255,255,.16)';ctx.lineWidth=1;ctx.stroke();txt(label,x+w/2,y+h/2+(size||14.5)*0.36,size||14.5,'#fff','center',true);button(x,y,w,h,cb)}
function drawMenu(){if(!ui.menu)return;btns=[];ctx.fillStyle='rgba(10,16,14,.6)';ctx.fillRect(0,0,W,H);const w=340,h=372,x=W/2-w/2,y=H/2-h/2;
  card(x,y,w,h,20,0.96);
  txt('Menü',W/2,y+42,22,'#f3efe2','center',true);txt('Das Spiel ist angehalten.',W/2,y+64,11.5,'#8f9aa0','center');
  const mb=(k,label,art,cb)=>bigBtn(x+30,y+84+k*60,w-60,48,label,art,cb);
  mb(0,'Weiterspielen','main',()=>{ui.menu=false;ui.resetArm=0});
  mb(1,ui.saved?'Gespeichert':'Jetzt speichern','',()=>{save();ui.saved=true});
  mb(2,ui.resetArm>0?'Wirklich? Der Spielstand wird gelöscht':'Spiel neu starten',ui.resetArm>0?'warn':'',()=>{if(ui.resetArm>0){try{localStorage.removeItem(saveKey())}catch(e){}start(true)}else ui.resetArm=3});
  [['s','Geräusche'],['a','Ambiente'],['m','Musik']].forEach((q,i)=>{const bw=(w-76)/3,bx=x+30+i*(bw+8),by=y+264;const aus=volName(q[0])==='aus';rr(ctx,bx,by,bw,44,11);ctx.fillStyle=aus?'rgba(255,255,255,.03)':'rgba(127,208,226,.16)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.14)';ctx.lineWidth=1;ctx.stroke();txt(q[1],bx+bw/2,by+18,11.5,aus?'#8f9aa0':'#fff','center',true);txt(volName(q[0]),bx+bw/2,by+34,11.5,aus?'#6f7a80':'#cfe3ea','center');button(bx,by,bw,44,()=>setVol(q[0]))});
  txt('Musik: Kistol (Etirwer), SeventhSeeker (Apple Cider), gemeinfrei',W/2,y+h-42,9.5,'#6f7a80','center');
  txt('Der Spielstand wird alle 15 Sekunden automatisch gespeichert.',W/2,y+h-26,10.5,'#8f9aa0','center');txt('Version '+VERSION,W/2,y+h-11,10,'#6f7a80','center')}
// Endbildschirm (E-020): gezeichnete Medaille, Konfetti, Zeit und Bestzeit, was verkauft wurde
function medalIcon(x,y,md){ctx.save();ctx.translate(x,y);ctx.fillStyle='#b23a2e';ctx.beginPath();ctx.moveTo(-17,-44);ctx.lineTo(-5,-44);ctx.lineTo(3,-10);ctx.lineTo(-9,-10);ctx.closePath();ctx.fill();ctx.fillStyle='#2a66b8';ctx.beginPath();ctx.moveTo(17,-44);ctx.lineTo(5,-44);ctx.lineTo(-3,-10);ctx.lineTo(9,-10);ctx.closePath();ctx.fill();
  const c=md?md.col:'#6f7a80';ctx.beginPath();ctx.arc(0,10,27,0,6.3);ctx.fillStyle=lg(ctx,-22,-14,22,34,[shade(c,0.45),c,shade(c,-0.4)]);ctx.fill();ctx.strokeStyle=shade(c,-0.55);ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(0,10,20,0,6.3);ctx.strokeStyle=shade(c,0.5);ctx.lineWidth=1.5;ctx.stroke();
  if(md){ctx.fillStyle=shade(c,-0.5);ctx.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,r=k%2?6:14;ctx.lineTo(Math.cos(a)*r,10+Math.sin(a)*r)}ctx.closePath();ctx.fill()}else{ctx.strokeStyle='#3c454b';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(-9,10);ctx.lineTo(9,10);ctx.stroke()}ctx.restore()}
const tm=t=>{const m=Math.floor(t/60),s=Math.floor(t%60);return m+':'+(s<10?'0':'')+s};
// Zwei Wertungen (E-021): links die Zeit mit Medaille, rechts der Gewinn (Geld in der Kasse) mit Muenze. Beide haben Gold, Silber, Bronze.
function coinIcon(x,y,pf){const c=pf?pf.col:'#6f7a80';ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.ellipse(0,14,27,27,0,0,6.3);ctx.fillStyle=shade(c,-0.5);ctx.fill();ctx.beginPath();ctx.arc(0,10,27,0,6.3);ctx.fillStyle=lg(ctx,-22,-14,22,34,[shade(c,0.45),c,shade(c,-0.4)]);ctx.fill();ctx.strokeStyle=shade(c,-0.55);ctx.lineWidth=2;ctx.stroke();
  ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(0,10,21,0,6.3);ctx.strokeStyle=shade(c,-0.3);ctx.lineWidth=1.3;ctx.stroke();ctx.setLineDash([]);txt('€',0,21,30,pf?shade(c,-0.55):'#3c454b','center',true);ctx.restore()}
function drawEnd(){if(!st.done)return;const a=(performance.now()-ui.endT)/1000-END_T;if(a<0)return;const md=medals().find(q=>st.t<=q.m*60),pf=profit().find(q=>st.money>=q.e),w=640,h=420,x=W/2-w/2,y=H/2-h/2,L=W/2-150,R=W/2+150;ctx.globalAlpha=Math.min(1,a/0.5);ctx.fillStyle='rgba(10,16,14,.26)';ctx.fillRect(0,0,W,H);
  if((md||pf)&&a<9){const C=['#ffd23e','#ff7a6b','#7fd0e2','#9be28a','#f0a0c0','#ffffff'];for(let k=0;k<90;k++){const sd=(k*2654435761)>>>0,px=(sd%1280),sp=90+(sd>>>8)%140,py=((a*sp+(sd>>>16)%800)%900)-50,r=a*3+k;ctx.save();ctx.translate(px+Math.sin(a*2+k)*18,py);ctx.rotate(r);ctx.globalAlpha=a>7?(9-a)/2:1;ctx.fillStyle=C[k%6];ctx.fillRect(-4,-2.2,8,4.4);ctx.restore()}ctx.globalAlpha=Math.min(1,a/0.5)}
  card(x,y,w,h,22,0.96);rr(ctx,x,y,w,h,22);ctx.strokeStyle=md?md.col:pf?pf.col:'#a4c964';ctx.lineWidth=2;ctx.stroke();
  txt('Die Wiese ist besenrein.',W/2,y+50,28,'#f3efe2','center',true);if(ui.hard)txt(ui.big?'STUFE SCHWER'+(ui.seed?' · WIESE NR. '+ui.seed:''):'STUFE WALD UND SEE',W/2,y+70,10.5,'#ff9a6b','center',true);ctx.fillStyle='rgba(255,255,255,.08)';ctx.fillRect(W/2-0.5,y+78,1,170);
  medalIcon(L,y+128,md);txt('ZEIT',L,y+186,10.5,'#8f9aa0','center',true);txt(tm(st.t),L,y+222,36,'#f3efe2','center',true);txt(md?md.n:'ohne Medaille',L,y+244,15,md?md.col:'#8f9aa0','center',true);txt(ui.newBest?'Neue Bestzeit':'Bestzeit '+tm(ui.best||st.t),L,y+262,11.5,ui.newBest?'#ffd23e':'#8f9aa0','center',true);
  coinIcon(R,y+118,pf);txt('GEWINN',R,y+186,10.5,'#8f9aa0','center',true);txt(euro(st.money),R,y+222,32,'#f3efe2','center',true);txt(pf?pf.n:'unter '+euro(profit()[profit().length-1].e),R,y+244,15,pf?pf.col:'#8f9aa0','center',true);txt(ui.newBestM?'Neuer Bestwert':'Bestwert '+euro(ui.bestM||st.money),R,y+262,11.5,ui.newBestM?'#ffd23e':'#8f9aa0','center',true);
  if(md&&pf&&md.n==='Gold'&&pf.n==='Gold')txt('Gold in beiden Wertungen. Besser geht es nicht.',W/2,y+290,13,'#ffd23e','center',true);else txt('Tempo kostet Gewinn, Gewinn kostet Tempo. Gold in beiden ist die Königsdisziplin.',W/2,y+290,11.5,'#8f9aa0','center');
  {const S=st.sold,two=S[12]||S[13]||S[14],b='Ballen '+(S[4]+S[5])+' · volle Kästen '+S[6]+' · Planenballen '+S[10]+' · Schrottbündel '+S[11]; // mit der zweiten Stufe zwei Zeilen, eine war breiter als die Karte
    if(two){txt('eingenommen '+euro(st.earned)+'  ·  Lkw-Ladungen '+S[14]+' · Paletten '+S[7]+' · Getränkepaletten '+S[12]+' · Container '+S[13],W/2,y+305,11.5,'#9be28a','center');txt(b,W/2,y+320,11.5,'#9be28a','center')}
    else txt('eingenommen '+euro(st.earned)+'  ·  Paletten '+S[7]+' · '+b,W/2,y+314,11.5,'#9be28a','center')}
  if(st.rest&&st.rest.n)txt('Reste in der Anlage: '+st.rest.n+' Stück, '+euro(st.rest.v)+' gutgeschrieben',W/2,y+(st.sold[12]||st.sold[13]||st.sold[14]?336:332),11,'#aeb7bc','center');
  bigBtn(W/2-100,y+352,200,48,'Nochmal','go',()=>{try{localStorage.removeItem(saveKey())}catch(e){}start(true)},17);ctx.globalAlpha=1}
// Kulisse des Startbildschirms: der Morgen danach. Zelte von der Seite (schief, eins eingefallen), Schnuere zum Boden, Matsch, viel Muell.
// Die Zelte zeichnet drawTent mit nl (ohne die Schnuere der Draufsicht), sonst stehen sie in den Himmel ab.
let stJunk=null;
function startScene(x,sy,w,yb){const h1=k=>((k*2654435761)>>>0)/4294967296,TE=[[x+92,sy+34,'#e0703a',1.5,false,-0.05,1],[x+214,sy+22,'#3f9a8a',1.15,true,0.11,1],[x+w-104,sy+38,'#e7b923',1.55,true,0.03,0.46],[x+w-222,sy+20,'#b0509a',1.1,false,-0.13,1]];
  [[x+150,sy+62,120,20],[x+400,sy+40,150,16],[x+590,sy+84,130,22],[x+w-150,sy+70,110,18],[x+300,sy+120,90,16],[x+w-60,sy+150,80,20],[x+50,sy+160,90,18]].forEach(q=>{ctx.fillStyle='rgba(84,64,36,.3)';ctx.beginPath();ctx.ellipse(q[0],q[1],q[2],q[3],0,0,6.3);ctx.fill();ctx.fillStyle='rgba(60,44,24,.2)';ctx.beginPath();ctx.ellipse(q[0]+q[2]*0.2,q[1]+2,q[2]*0.55,q[3]*0.5,0,0,6.3);ctx.fill()});
  ctx.strokeStyle='rgba(60,44,24,.22)';ctx.lineWidth=4;ctx.lineCap='round';[0,15].forEach(d=>{ctx.beginPath();ctx.moveTo(x+250,sy+34+d*0.5);ctx.bezierCurveTo(x+340,sy+66+d,x+440,sy+52+d,x+560,sy+104+d);ctx.stroke()});ctx.lineCap='butt';
  {const a=[x+92,sy-18],b=[x+214,sy-16],C=['#e0503a','#f0c21c','#3f8fd0','#58b05a','#f3efe2'];ctx.strokeStyle='rgba(240,240,225,.7)';ctx.lineWidth=0.9;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo((a[0]+b[0])/2,sy+26,b[0],b[1]);ctx.stroke();
    for(let k=1;k<9;k++){const t=k/9,px=(1-t)*(1-t)*a[0]+2*t*(1-t)*(a[0]+b[0])/2+t*t*b[0],py=(1-t)*(1-t)*a[1]+2*t*(1-t)*(sy+26)+t*t*b[1];if(k===4||k===7)continue;ctx.fillStyle=C[k%5];ctx.beginPath();ctx.moveTo(px-3.5,py);ctx.lineTo(px+3.5,py);ctx.lineTo(px+(k%2?1:-1),py+8);ctx.closePath();ctx.fill()}}
  TE.forEach((q,n)=>{const s=q[3],by=q[1]+9*s,sq=q[6];ctx.strokeStyle='rgba(240,240,225,.65)';ctx.lineWidth=0.9;ctx.fillStyle='#d8d8d0';
    [-1,1].forEach(d=>{const ax=q[0]+d*19*s,ay=by-(24*s)*sq,px=q[0]+d*46*s,py=by+2;ctx.beginPath();if(sq<1||(n===1&&d<0)||(n===3&&d>0)){ctx.moveTo(q[0]+d*27*s,by-4);ctx.bezierCurveTo(q[0]+d*34*s,by+7,q[0]+d*40*s,by-3,px+d*8,by+6);ctx.stroke()}else{ctx.moveTo(ax,ay);ctx.lineTo(px,py);ctx.stroke();ctx.fillRect(px-1,py-4,2,6)}});
    ctx.save();ctx.translate(q[0],by);ctx.rotate(q[5]);ctx.scale(1,sq);drawTent(ctx,{x:0,y:-9*s,col:q[2],s:s,flip:q[4],nl:true});ctx.restore()});
  {const sack=(sx,sy2,c,s)=>{ctx.fillStyle='rgba(20,40,12,.28)';ctx.beginPath();ctx.ellipse(sx+3*s,sy2+9*s,13*s,4.5*s,0,0,6.3);ctx.fill();ctx.fillStyle=lg(ctx,sx-10*s,0,sx+10*s,0,[shade(c,0.3),c,shade(c,-0.35)]);ctx.beginPath();ctx.moveTo(sx-10*s,sy2+9*s);ctx.bezierCurveTo(sx-15*s,sy2-4*s,sx-5*s,sy2-10*s,sx-2*s,sy2-10*s);ctx.lineTo(sx-4*s,sy2-15*s);ctx.lineTo(sx+4*s,sy2-15*s);ctx.lineTo(sx+2*s,sy2-10*s);ctx.bezierCurveTo(sx+6*s,sy2-10*s,sx+15*s,sy2-3*s,sx+10*s,sy2+9*s);ctx.closePath();ctx.fill();ctx.strokeStyle=shade(c,-0.55);ctx.lineWidth=0.8;ctx.stroke()};
    {const px=x+408,py=sy+44;ctx.fillStyle='rgba(20,40,12,.28)';ctx.beginPath();ctx.ellipse(px+6,py+3,58,8,0,0,6.3);ctx.fill();ctx.strokeStyle='#aeb7bc';ctx.lineWidth=2.2;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.beginPath();ctx.moveTo(px-44,py);ctx.lineTo(px-39,py-50);ctx.moveTo(px-12,py-3);ctx.lineTo(px-9,py-50);ctx.moveTo(px+50,py+2);ctx.lineTo(px+36,py-12);ctx.lineTo(px+52,py-22);ctx.moveTo(px+22,py-2);ctx.lineTo(px+30,py-18);ctx.lineTo(px+20,py-30);ctx.stroke();
      ctx.beginPath();ctx.moveTo(px-47,py-46);ctx.lineTo(px-22,py-68);ctx.lineTo(px+6,py-52);ctx.quadraticCurveTo(px+26,py-30,px+58,py-22);ctx.lineTo(px+60,py-10);ctx.quadraticCurveTo(px+40,py-12,px+30,py-22);ctx.quadraticCurveTo(px+14,py-26,px+2,py-38);ctx.lineTo(px-46,py-36);ctx.closePath();ctx.fillStyle=lg(ctx,px-46,0,px+60,0,['#f1f3f2','#d5dbdc','#a9b2b5']);ctx.fill();ctx.strokeStyle='#6f7a80';ctx.lineWidth=1;ctx.stroke();
      ctx.save();ctx.clip();ctx.fillStyle='rgba(44,102,176,.75)';for(let k=0;k<6;k++)ctx.fillRect(px-40+k*18,py-70,8,70);ctx.restore();
      ctx.strokeStyle='rgba(60,70,76,.5)';ctx.beginPath();ctx.moveTo(px-22,py-68);ctx.lineTo(px-20,py-37);ctx.moveTo(px+6,py-52);ctx.lineTo(px+2,py-38);ctx.stroke();
      ctx.fillStyle='#d5dbdc';ctx.beginPath();ctx.moveTo(px-30,py-36);ctx.lineTo(px-18,py-36);ctx.lineTo(px-26,py-20);ctx.closePath();ctx.fill();ctx.stroke();ctx.lineCap='butt';ctx.lineJoin='miter'}
    sack(x+292,sy+34,'#2c66b0',1);sack(x+310,sy+38,'#e4c62a',0.85);sack(x+w-250,sy+44,'#39424a',1.05);sack(x+w-28,sy+92,'#2c66b0',1.15)}
  if(!stJunk){stJunk=[];let sd=20261130;const rn=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
    for(let k=0;k<210;k++){const a=rn(),b=rn(),c=rn();let px,py;if(k<150){py=8+(k%3?b:b*b)*94;px=k%3===0?TE[k%4][0]-x+(a-0.5)*230:16+a*(w-32)}else{py=104+b*98;px=a<0.5?12+a*2*(w/2-246):w/2+234+(a-0.5)*2*(w/2-246)}
      if(px<8||px>w-8||TE.some(q=>Math.abs(x+px-q[0])<30*q[3]&&sy+py<q[1]+12*q[3]&&sy+py>q[1]-40*q[3]))continue;stJunk.push([k%11===0?3:k%3,px,py,0.55+py/200*0.8,(c*12)|0,(c*97|0)%4])}stJunk.sort((p,q)=>p[2]-q[2])}
  for(const q of stJunk)mini(q[0],x+q[1],sy+q[2],q[3],q[4],q[5]);
    {ctx.fillStyle='rgba(20,40,12,.3)';ctx.beginPath();ctx.ellipse(x+306,sy+92,46,9,0,0,6.3);ctx.fill();ctx.save();ctx.translate(x+298,sy+80);ctx.scale(1.75,1.75);ctx.rotate(-1.38);ctx.lineCap='round';ctx.lineJoin='round';
      const ln=(c,lw,P)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();for(let k=0;k<P.length;k+=4){ctx.moveTo(P[k],P[k+1]);ctx.lineTo(P[k+2],P[k+3])}ctx.stroke()},pl=(c,P)=>{ctx.beginPath();P.forEach((q,k)=>k?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#6e1f14';ctx.lineWidth=0.5;ctx.stroke()};
      ln('#7d878d',1.1,[-7,-3,13,-20,15,-3,-5,-20,13,-20,11,-43,-5,-20,-7,-43]);
      pl(lg(ctx,0,-43,0,-26,['#f0654a','#c23f2a']),[[-6.5,-27],[12.5,-27],[11,-43],[-7,-43]]);ctx.fillStyle='rgba(255,255,255,.25)';ctx.fillRect(-6.6,-41.5,17.4,1.6);
      pl('#a93322',[[-9,-17],[9,-17],[13,-20],[-5,-20]]);pl('#d64a32',[[-9,-17],[9,-17],[8,-14.6],[-8,-14.6]]);
      ln('#c9d0d4',1.2,[-11,0,9,-17,11,0,-9,-17,-9,-17,-10,-28,9,-17,8,-28]);ln('#1b2226',1.8,[-11,0,-11.2,0.2,11,0,11.2,0.2,-7,-3,-7.2,-2.8,15,-3,15.2,-2.8]);
      ln('#8f2a1c',2.3,[-10,-28,-6.4,-31,8,-28,12,-31]);ctx.lineCap='butt';ctx.lineJoin='miter';ctx.restore()}}
// Tutorial (E-024 a, erster Teil, Version 61): eigene Uebungswiese (ui.tut, genWorld baut sie), nichts wird gespeichert, die Zeit zaehlt nicht.
// Jeder Schritt hat eine Bedingung (ok) und liefert je Bild, was hervorzuheben ist: sp (Rechteck in Bildkoordinaten), tap oder drag (Geste der Hand), b (zwei Zeilen Text).
// Die Fuehrung sperrt keine Eingaben, sie zeigt nur. Positionen im Dock und in der Planleiste kommen aus DOCK, nie feste Zahlen.
const sX=x=>VIEW.x+VIEW.w/2+(x-cam.x)*cam.z,sY=y=>VIEW.y+VIEW.h/2+(y-cam.y)*cam.z,wr=(x,y,w,h)=>({x:sX(x),y:sY(y),w:w*cam.z,h:h*cam.z,r:14}),bR=(b,m)=>wr(b.x*T-m,b.y*T-m,b.w*T+2*m,b.h*T+2*m),dockR=id=>({x:DOCK.xs[TOOLS.indexOf(id)]-1,y:DOCK.ty-1,w:DOCK.s+2,h:DOCK.s+2,r:13,dock:true});
const undoR={x:0,y:11,w:92,h:30};
const DV=[[1,0],[0,1],[-1,0],[0,-1]],tutPr=(x,y,d)=>{const v=DV[d];for(let k=1;k<4;k++)if(!canBuild(x+v[0]*k,y+v[1]*k,1,1))return null;const px=d===2?x-5:x+v[0]*4,py=d===3?y-5:y+v[1]*4;return canBuild(px,py,2,2)?{x:px,y:py}:null}; // Platz der Presse: drei Bandfelder vom Auswurf entfernt
const TUT=[
  {t:'Pfand einsammeln',ok:()=>st.player.bag.length>=10,f:()=>({sp:wr(520,750,290,200),drag:[sX(560),sY(915),sX(770),sY(800)],b:['Zieh mit dem Finger über das Pfand.','Die Figur läuft hinterher und sammelt es in die Tüte.']})},
  {t:'Zur Annahme bringen',ok:()=>st.earned>0&&!st.player.bag.length,f:()=>{const A=blds.find(b=>b.k==='auto');return{sp:bR(A,26),tap:[sX((A.x+A.w)*T+14),sY((A.y+A.h/2)*T)],b:['Tipp neben die Annahme links, die Figur läuft hin.','Dort wird die Tüte geleert und bezahlt.']}}},
  {t:'Sammelstation setzen',ok:()=>blds.some(b=>b.k==='station'),f:()=>ui.tool!=='station'?{sp:dockR('station'),b:['Tipp unten in der Leiste auf die Sammelstation.','Ihre Helfer sammeln für dich.']}:{sp:wr(14*T,23*T,2*T,2*T),tap:[sX(15*T),sY(24*T)],b:['Tipp auf das markierte Feld neben dem Lager.','Die Helfer räumen alles im Umkreis der Station.']}},
  {t:'Band zur Annahme',ok:()=>st.viaBelt>=3,f:()=>{const S=blds.find(b=>b.k==='station'),A=blds.find(b=>b.k==='auto');if(belts.length>=3)return{b:['Gut. Die Helfer bringen Pfand zur Station,','das Band fährt es zur Annahme.']};
    if(ui.tool!=='belt')return{sp:dockR('belt'),b:['Tipp unten in der Leiste auf das Band.','Ein Band bringt das Pfand von selbst zur Annahme.']};
    if(ui.plan)return{sp:{x:W/2-276,y:DOCK.y-47,w:302,h:36,r:8},tap:[W/2-125,DOCK.y-26],b:['Das Spiel schlägt einen Weg vor.','Tipp auf Bauen.']};
    if(ui.planA)return{sp:bR(A,10),tap:[sX((A.x+A.w/2)*T),sY((A.y+A.h/2)*T)],b:['Jetzt die Annahme antippen:','Dort soll das Band enden.']};
    return{sp:bR(S,10),tap:[sX((S.x+S.w/2)*T),sY((S.y+S.h/2)*T)],b:['Tipp auf die Sammelstation:','Dort beginnt das Band.']}}},
  {t:'Sortierer ins Band',ok:()=>blds.some(b=>b.k==='sort'),f:U=>{if(!U.e){U.e={};if(st.left[0]<45){addItems(45-st.left[0],0);buildItemLayer()}const A=blds.find(b=>b.k==='auto');
      const m=belts.length>>1;U.e.t=belts.map((t,i)=>[t,Math.abs(i-m)]).sort((p,q)=>p[1]-q[1]).map(p=>p[0]).find(t=>Math.abs(t.x-A.x)+Math.abs(t.y-A.y)>5&&[0,1,2,3].some(d=>d%2!==t.dir%2&&tutPr(t.x,t.y,d)))||belts[m]}
    const t=U.e.t;return ui.tool!=='sort'?{sp:dockR('sort'),b:['Tipp unten in der Leiste auf den Sortierer.','Er holt eine Sorte aus dem Band heraus.']}:t?{sp:wr(t.x*T-4,t.y*T-4,T+8,T+8),tap:[sX(t.x*T+16),sY(t.y*T+16)],b:['Tipp auf das markierte Bandfeld.','Der Sortierer sitzt mitten im Band und holt die Dosen.']}:{b:['Setz den Sortierer auf ein Bandfeld.','']}}},
  {t:'Dosen pressen',ok:()=>st.sold[4]>=1,f:U=>{U.e=U.e||{};const so=blds.find(b=>b.k==='sort'),P=blds.find(b=>b.k==='pd'),A=blds.find(b=>b.k==='auto');if(!so)return{sp:dockR('sort'),b:['Der Sortierer fehlt.','Setz ihn wieder auf das Band.']};
    if(!P){const q=tutPr(so.x,so.y,so.dir);if(!q)return ui.sel===so&&panelRect?{sp:{x:panelRect.x,y:panelRect.y,w:panelRect.w,h:panelRect.h,r:14},b:['Tipp rechts auf Auswurf drehen,','bis der Pfeil auf freie Wiese zeigt.']}:{sp:bR(so,6),tap:[sX(so.x*T+16),sY(so.y*T+16)],b:['Tipp auf den Sortierer.','Sein Pfeil muss auf freie Wiese zeigen.']};
      return ui.tool!=='pd'?{sp:dockR('pd'),b:['Tipp unten in der Leiste auf die Dosenpresse.','Sie presst zwölf Dosen zu einem Ballen.']}:{sp:wr(q.x*T,q.y*T,2*T,2*T),tap:[sX((q.x+1)*T),sY((q.y+1)*T)],b:['Tipp auf das markierte Feld.','Die Presse steht frei, ein Band bringt ihr gleich die Dosen.']}}
    const ex=so.x+DV[so.dir][0],ey=so.y+DV[so.dir][1],bar={sp:{x:W/2-276,y:DOCK.y-47,w:302,h:36,r:8},tap:[W/2-125,DOCK.y-26]};
    if(!belts.some(t=>t.x===ex&&t.y===ey)&&!(ex>=P.x&&ex<P.x+2&&ey>=P.y&&ey<P.y+2)){ // Abzweig: Band vom Auswurf des Sortierers zur Presse
      if(ui.tool!=='belt')return{sp:dockR('belt'),b:['Jetzt ein Band vom Sortierer zur Presse.','Tipp unten in der Leiste auf das Band.']};
      if(ui.plan)return{...bar,b:['Tipp auf Bauen.','Der Abzweig bringt die Dosen zur Presse.']};
      if(ui.planA)return{sp:bR(P,10),tap:[sX((P.x+1)*T),sY((P.y+1)*T)],b:['Jetzt die Presse antippen:','Dort endet der Abzweig.']};
      return{sp:bR(so,6),tap:[sX(so.x*T+16),sY(so.y*T+16)],b:['Tipp auf den Sortierer:','An seinem Pfeil beginnt der Abzweig.']}}
    if(U.e.n0==null)U.e.n0=belts.length;if(belts.length>U.e.n0)return{b:['Die Presse sammelt zwölf Dosen und presst sie.','Der Ballen fährt zur Annahme: mehr Geld für weniger Stücke.']};
    if(ui.tool!=='belt')return{sp:dockR('belt'),b:['Jetzt ein Band von der Presse zur Annahme.','Tipp unten in der Leiste auf das Band.']};
    if(ui.plan)return{...bar,b:['Tipp auf Bauen.','Kreuzt der Weg ein Band, setzt das Spiel eine Kreuzung.']};
    if(ui.planA)return{sp:bR(A,10),tap:[sX((A.x+A.w/2)*T),sY((A.y+A.h/2)*T)],b:['Jetzt die Annahme antippen.','']};
    return{sp:bR(P,10),tap:[sX((P.x+1)*T),sY((P.y+1)*T)],b:['Tipp auf die Presse:','Dort beginnt das Band für die Ballen.']}}},
  {t:'Karte bewegen',ok:U=>!!(U.e&&U.e.done),f:U=>{if(!U.e)U.e={x:cam.x,y:cam.y};if(ui.tool==='walk'&&!ui.walk&&Math.hypot(cam.x-U.e.x,cam.y-U.e.y)>70)U.e.done=true;
    return ui.tool!=='walk'||ui.walk?{sp:dockR('walk'),b:['Tipp auf Laufen, bis dort Karte steht.','Dann bleibt die Figur stehen und du verschiebst die Wiese.']}:{drag:[W/2+120,H/2+40,W/2-120,H/2-30],b:['Zieh die Wiese mit dem Finger.','Plus und Minus oben rechts zoomen.']}}},
  {t:'Abriss und Rückgängig',ok:U=>!!(U.e&&U.e.done),f:U=>{const n=belts.length+blds.length;if(!U.e)U.e={n};if(n<U.e.n)U.e.cut=true;if(U.e.cut&&n>=U.e.n)U.e.done=true;
    if(U.e.cut)return{sp:{x:undoR.x-2,y:undoR.y-2,w:undoR.w+4,h:undoR.h+4,r:10},tap:[undoR.x+undoR.w/2,undoR.y+undoR.h/2],b:['Tipp oben auf Rückgängig.','Das Bandfeld steht wieder.']};
    let t=null,bd=1e9;for(const q of belts){const d=Math.hypot(q.x*T+16-cam.x,q.y*T+16-cam.y);if(d<bd){bd=d;t=q}} // das Bandfeld naechst der Bildmitte: nach dem Verschieben der Karte liegt nicht jedes im Bild
    return ui.tool!=='demo'?{sp:dockR('demo'),b:['Tipp unten in der Leiste auf Abriss.','Abriss erstattet den vollen Preis.']}:t?{sp:wr(t.x*T-4,t.y*T-4,T+8,T+8),tap:[sX(t.x*T+16),sY(t.y*T+16)],b:['Tipp auf das markierte Bandfeld.','Was darauf lag, wandert in deine Tüte.']}:{b:['Reiß ein beliebiges Teil ab.','']}}},
  {t:'Zelte abbauen',ok:()=>foot.every(f=>f.o.gone),f:U=>{if(blds.some(b=>b.k==='ab'))return{b:['Der Trupp zerlegt das Zelt und bringt Planen und Gestänge.','In der Partie pressen zwei weitere Maschinen daraus Ballen.']};
    if(ui.tool!=='ab')return{sp:dockR('ab'),b:['Tipp unten in der Leiste auf den Abbautrupp.','Auch die Zelte müssen am Ende weg.']};
    if(!U.e||!canBuild(U.e.x,U.e.y,2,2)){U.e=null;let bd=1e9;for(let y=20;y<34;y++)for(let x=12;x<30;x++)if(canBuild(x,y,2,2)){const d=Math.hypot(x-21,y-30);if(d<bd){bd=d;U.e={x,y}}}}
    return U.e?{sp:wr(U.e.x*T,U.e.y*T,2*T,2*T),tap:[sX((U.e.x+1)*T),sY((U.e.y+1)*T)],b:['Tipp auf das markierte Feld.','Der Trupp baut Zelte auf der ganzen Wiese ab.']}:{b:['Setz den Abbautrupp auf ein freies Feld.','']}}},
  {t:'Tutorial geschafft',ok:()=>false,f:()=>({end:true,b:['Du kennst jetzt alle Handgriffe.','Die Ziele oben links führen dich durch die Partie.']})}];
function startTut(){if(!ui.tut)save();ui.tut={step:0,e:null};start(true);ui.start=false;ui.walk=true;cam.z=1.1;cam.x=560;cam.y=850;cam.follow=false} // die Kamera folgt im Tutorial nicht: Annahme und Lager bleiben zusammen im Bild
function endTut(){ui.tut=null;start(false);ui.start=true;ui.resetArm=0}
function tutHand(x,y,k){ctx.save();ctx.translate(x,y+4);ctx.scale(1-0.08*k,1-0.08*k);ctx.strokeStyle='rgba(255,255,255,'+(0.9-0.6*k)+')';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,-4,10+10*k,0,6.3);ctx.stroke();
  ctx.fillStyle='#fff';ctx.strokeStyle='#1b2226';ctx.lineWidth=2;rr(ctx,-6,-6,12,28,6);ctx.fill();ctx.stroke();rr(ctx,-16,10,32,26,11);ctx.fill();ctx.stroke();rr(ctx,-6,-6,12,24,6);ctx.fill();ctx.restore()}
function drawTut(){const U=ui.tut;if(!U||ui.menu)return;while(U.step<TUT.length-1&&TUT[U.step].ok(U)){U.step++;U.e=null;sfx('goal')}const D=TUT[U.step],q=D.f(U),now=performance.now(),n=TUT.length-1,sp=q.sp;
  if(sp){ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);const r=Math.min(sp.r,sp.w/2,sp.h/2),x=sp.x,y=sp.y,w=sp.w,h=sp.h;ctx.moveTo(x+r,y);ctx.arcTo(x,y,x,y+h,r);ctx.arcTo(x,y+h,x+w,y+h,r);ctx.arcTo(x+w,y+h,x+w,y,r);ctx.arcTo(x+w,y,x,y,r);ctx.closePath();ctx.fillStyle='rgba(8,14,12,.5)';ctx.fill();ctx.restore();
    const k=0.5+0.5*Math.sin(now/260);rr(ctx,x-3,y-3,w+6,h+6,r+3);ctx.strokeStyle='#ffe27a';ctx.lineWidth=3;ctx.stroke();rr(ctx,x-9-4*k,y-9-4*k,w+18+8*k,h+18+8*k,r+10);ctx.strokeStyle='rgba(255,226,122,'+(0.45-0.3*k)+')';ctx.lineWidth=2;ctx.stroke();
    if(sp.dock){const ax=x+w/2,ay=y-14-6*k;ctx.strokeStyle='#ffe27a';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(ax,ay-44);ctx.lineTo(ax,ay);ctx.moveTo(ax-10,ay-12);ctx.lineTo(ax,ay);ctx.lineTo(ax+10,ay-12);ctx.stroke();ctx.lineCap='butt';tutHand(ax,y+h/2,(now/700)%1)}}
  if(q.drag){const g=q.drag,t=(now/1900)%1,e=t<0.8?t/0.8:1;ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=3;ctx.setLineDash([9,8]);ctx.beginPath();ctx.moveTo(g[0],g[1]);ctx.lineTo(g[2],g[3]);ctx.stroke();ctx.setLineDash([]);tutHand(g[0]+(g[2]-g[0])*e,g[1]+(g[3]-g[1])*e,0)}
  if(q.tap)tutHand(q.tap[0],q.tap[1],(now/700)%1);
  const x=10,y=TOPY+8,w=440,h=q.end?150:128;card(x,y,w,h,14,0.96);rr(ctx,x,y,w,h,14);ctx.strokeStyle='rgba(255,226,122,.6)';ctx.lineWidth=1.4;ctx.stroke();
  txt(q.end?'TUTORIAL · ALLE SCHRITTE GESCHAFFT':'TUTORIAL · SCHRITT '+(U.step+1)+' VON '+n,x+16,y+22,10,'#9be28a','left',true);for(let k=0;k<n;k++){rr(ctx,x+w-16-(n-k)*14,y+15,10,5,2.5);ctx.fillStyle=k<U.step||q.end?'#9be28a':k===U.step?'#ffe27a':'rgba(255,255,255,.18)';ctx.fill()}
  txt(D.t,x+16,y+47,18,'#f3efe2','left',true);q.b.forEach((s,i)=>txt(s,x+16,y+68+i*17,12.5,'#cfd8dc'));
  if(q.end)bigBtn(x+16,y+h-48,200,36,'Zurück zum Start','go',()=>endTut(),13.5);else{rr(ctx,x+w-128,y+h-32,112,22,11);ctx.fillStyle='rgba(255,255,255,.08)';ctx.fill();txt('Tutorial beenden',x+w-72,y+h-17,10.5,'#aeb7bc','center');button(x+w-128,y+h-34,112,26,()=>endTut())}}
// Stufe wechseln (E-023): Jede Stufe hat ihren eigenen Spielstand, der Wechsel laedt ihn oder beginnt neu. Der Startbildschirm bleibt offen.
const lvN=()=>ui.hof?3:ui.big?2:ui.hard?1:0;
function setHard(v){v=+v;if(lvN()===v)return;save();ui.hof=v===3;ui.hard=v>0&&v<3;ui.big=v===2;try{localStorage.setItem('festivalhangover-stufe',['normal','wald','lang','hof'][v])}catch(e){}start(false);ui.start=true;ui.resetArm=0} // 0 Normal, 2 Schwer (die lange Wiese, E-025 b). 1 ist die fruehere mittlere Stufe, seit Version 73 nicht mehr waehlbar, nur noch fuer Tests
// Startbildschirm (E-020): Titel, Sonnenaufgang, Zelte. Haelt das Spiel an, bis ein Knopf getippt wird (ui.start).
// Wertstoffhof: Nach HOF_OUT abgewiesenen Lkw schliesst der Hof. Gewertet werden die erledigten Auftraege, der Bestwert steht in localStorage.
function drawHofOver(){if(!hofOn()||!st.hof||!st.hof.over||ui.start||ui.menu)return;const h=st.hof,pts=h.lv*1000+h.done;if(ui.hofT!==h.over){ui.hofT=h.over;let b=-1;try{const r=localStorage.getItem('festivalhangover-best-hof3');if(r!=null)b=+r;if(pts>b)localStorage.setItem('festivalhangover-best-hof3',String(pts))}catch(e){}ui.hofNew=pts>b;ui.hofBest=Math.max(b,pts)}
  btns=[];ctx.fillStyle='rgba(10,16,14,.62)';ctx.fillRect(0,0,W,H);const w=520,hh=350,x=W/2-w/2,y=H/2-hh/2,B=ui.hofBest;card(x,y,w,hh,18,0.96);
  txt('DER HOF IST GESCHLOSSEN',W/2,y+38,12.5,'#ff9a7a','center',true);txt('Stufe '+(h.lv+1)+' erreicht',W/2,y+82,30,'#f3efe2','center',true);txt(h.done+(h.done===1?' Eilauftrag':' Eilaufträge')+' erledigt',W/2,y+106,14,'#cfd8cf','center',true);
  txt(ui.hofNew?'Neuer Bestwert':'Bestwert: Stufe '+(Math.floor(B/1000)+1)+', '+(B%1000)+' Eilaufträge',W/2,y+128,12.5,ui.hofNew?'#ffe27a':'#aeb7bc','center',true);
  [['Festivals eröffnet',h.fn||0],['Durchgehalten',tm(h.over)],['Umsatz',euro(st.earned)],['Verpasste Eilaufträge',h.miss],['Fehlwürfe',h.bad],['Im Restmüll',h.rest+' Stück']].forEach((q,i)=>{txt(q[0],x+110,y+162+i*22,12.5,'#aeb7bc','left');txt(String(q[1]),x+w-110,y+162+i*22,12.5,'#f3efe2','right',true)});
  bigBtn(W/2-210,y+hh-66,200,46,'Neuer Hof','go',()=>{try{localStorage.removeItem(saveKey())}catch(e){}start(true)},16);bigBtn(W/2+10,y+hh-66,200,46,'Zum Start','main',()=>{ui.start=true},16)}
function drawStart(){if(!ui.start)return;btns=[];const w=720,h=470,x=W/2-w/2,y=H/2-h/2,has=st.t>1,now=performance.now();ctx.fillStyle='rgba(8,14,12,.66)';ctx.fillRect(0,0,W,H);rr(ctx,x+1,y+6,w,h,22);ctx.fillStyle='rgba(6,12,8,.35)';ctx.fill();
  ctx.save();rr(ctx,x,y,w,h,22);ctx.clip();ctx.fillStyle=lg(ctx,0,y,0,y+h,['#1d2b4a','#3f4f7a','#e89a5a','#f4c56a']);ctx.fillRect(x,y,w,h);
  const sy=y+250;{const g=ctx.createRadialGradient(W/2,sy,10,W/2,sy,230);g.addColorStop(0,'rgba(255,236,170,.95)');g.addColorStop(0.18,'rgba(255,214,120,.75)');g.addColorStop(1,'rgba(255,190,90,0)');ctx.fillStyle=g;ctx.fillRect(x,y,w,h);ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.arc(W/2,sy,46+Math.sin(now/900)*1.5,0,6.3);ctx.fill()}
  ctx.fillStyle=lg(ctx,0,sy,0,y+h,['#5d8f3e','#3f6f30']);ctx.fillRect(x,sy,w,y+h-sy);ctx.fillStyle='rgba(20,40,12,.25)';ctx.fillRect(x,sy,w,3);
  startScene(x,sy,w,y+h);ctx.restore();
  rr(ctx,x,y,w,h,22);ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1.2;ctx.stroke();
  txt('MONTAGMORGEN, 6 UHR',W/2,y+58,13,'#ffe9b0','center',true);ctx.save();ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=14;ctx.shadowOffsetY=3;txt('FESTIVALHANGOVER',W/2,y+122,58,'#fff6e0','center',true);ctx.restore();
  txt('Das Festival ist vorbei. Die Wiese räumt sich nicht von selbst.',W/2,y+156,15,'#fff0d0','center');
  [['Normal','12.000 Stück',0],['Schwer','25.000 Stück, zwei Abschnitte',2],['Wertstoffhof','Baue aus dem Müll das nächste Festival',3]].forEach((q,i)=>{const bw=198,bx=W/2-bw*1.5-8+i*(bw+8),by=y+172,on=lvN()===q[2];rr(ctx,bx,by,bw,40,12);ctx.fillStyle=on?'rgba(22,28,29,.86)':'rgba(22,28,29,.42)';ctx.fill();ctx.strokeStyle=on?'#ffe27a':'rgba(255,255,255,.22)';ctx.lineWidth=on?1.6:1;ctx.stroke();
    txt(q[0],bx+bw/2,by+17,13,on?'#ffe27a':'#e9f2e0','center',true);txt(q[1],bx+bw/2,by+32,10,on?'#f3efe2':'#cfd8cf','center');button(bx,by,bw,40,()=>setHard(q[2]))});
  if(ui.big){const nx=ui.seedNext,t='Wiese Nr. '+ui.seed+(ui.seed?'':' (feste Wiese)')+(nx?' · nächste Partie: Nr. '+nx:'')+' · Nummer wählen';ctx.font='600 11px '+FONT;const bw=ctx.measureText(t).width+26,bx=W/2-bw/2,by=y+217; // E-032: Wald und Seen je Partie neu, die Nummer holt eine Wiese zurueck
    rr(ctx,bx,by,bw,24,12);ctx.fillStyle='rgba(22,28,29,.6)';ctx.fill();txt(t,W/2,by+16,11,'#fff0d0','center',true);button(bx,by,bw,24,()=>{const v=window.prompt('Nummer der Wiese, 1 bis 9999. Dieselbe Nummer gibt dieselbe Wiese.',String(nx||ui.seed||''));const n=Math.floor(+v);if(!v||!(n>=1&&n<=9999))return;
      if(has){ui.seedNext=n;toast('Wiese Nr. '+n+' kommt mit der nächsten neuen Partie')}else{ui.seedNext=n;start(true);ui.start=true}})}
  {const bw=150,bx=x+w-bw-18,by=y+18;rr(ctx,bx,by,bw,34,12);ctx.fillStyle='rgba(22,28,29,.6)';ctx.fill();ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=1;ctx.stroke();txt('Tutorial · 5 Minuten',bx+bw/2,by+22,12,'#fff6e0','center',true);button(bx,by,bw,34,()=>startTut())}
  const bb=(bx,bw,label,art,cb)=>bigBtn(bx,y+h-112,bw,52,label,art,cb,17);
  if(has){bb(W/2-250,300,'Weiterspielen · '+tm(st.t),'go',()=>{ui.start=false;ui.resetArm=0});bb(W/2+70,180,ui.resetArm>0?'Wirklich neu?':'Neue Partie',ui.resetArm>0?'warn':'dark',()=>{if(ui.resetArm>0){try{localStorage.removeItem(saveKey())}catch(e){}start(true);ui.start=false}else ui.resetArm=3})}
  else bb(W/2-130,260,"Los geht's",'go',()=>{ui.start=false});
  if(ui.resetArm>0)ui.resetArm-=1/60;
  txt('Tippen oder ziehen sammelt  ·  Tasten 1 bis 0 wählen Bauteile  ·  Enter startet',W/2,y+h-36,11.5,'#e9f2e0','center');txt('Version '+VERSION,W/2,y+h-18,10,'#cfe0c0','center')}
function draw(){ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#161b1a';ctx.fillRect(0,0,cv.width,cv.height);ctx.setTransform(S*DPR,0,0,S*DPR,offX*DPR,offY*DPR);btns=[];if(ui.port){drawPort();return}
  if(ui.tool!=='belt'&&(ui.planA||ui.plan)){ui.planA=null;ui.plan=null}
  if(ui.groundDirty){const R=ui.groundDirty;ui.groundDirty=false;buildGround(R===true?null:R)}
  if(ui.topoDirty)topo();if(st.t-ui.mmT>0.6||st.t<ui.mmT||ui.pau&&(pauN=(pauN+1)%30)===0){ui.mmT=st.t;buildMini();updFresh(false)}
  if(endE()>=0){cam.follow=false;ui.sel=null;cam.z+=(0.5-cam.z)*0.04;cam.x+=(WW/2-cam.x)*0.04;cam.y+=(WH/2-cam.y)*0.04;endBloom()}else{if(endN)endBloom();if(cam.follow&&ui.tool==='walk'&&!ui.tut){cam.x+=(st.player.x-cam.x)*0.08;cam.y+=(st.player.y-cam.y)*0.08}}clampCam();
  const w=toW(ptr.x,ptr.y);ptr.wx=w.x;ptr.wy=w.y;
  drawWorld();drawLight();
  if(st.done){drawTop();drawToast();drawEnd();drawStart();drawMenu();return} // Abschluss: freier Blick auf die Wiese, nur die Kopfleiste bleibt
  drawGoal();
  if((ui.move||ui.tool!=='walk')&&!ui.grp){const tip=ui.move?'Neuen Platz antippen · Laufen oder Esc bricht ab':ui.tool==='belt'?(ui.plan?'Vorschlag prüfen · anderes Ziel ändert ihn':ui.planA?'Ziel antippen · Start nochmal: Einzelfeld':'Start antippen, dann Ziel · Ziehen legt direkt'):ui.tool==='demo'?'Tippen oder ziehen reißt ab · Zelt antippen baut es für '+euro(TENT_COST)+' ab':ui.tool==='sort'&&hofOn()?'Tippen setzt, auch direkt auf ein Band · Gruppe oder Sorte im Fenster rechts · noch ein Tipp auf den ausgewählten Sortierer schaltet ihn aus und wieder ein':ui.tool==='sort'?'Tippen setzt, auch direkt auf ein Band · der neue Sortierer ist gleich ausgewählt: Sorte und Auswurf im Fenster rechts, noch ein Tipp auf ihn wechselt die Sorte':ui.tool==='ab'?'Tippen setzt · der Trupp baut Zelte auf der ganzen Wiese ab, nahe zuerst · ein Band führt Planen und Gestänge zu den Pressen':ui.tool==='gr'?'Tippen setzt · nur im gestrichelten Rahmen um den Haufen · ein Band muss vom Greifer wegführen':ui.tool==='copy'?(ui.clip?'Antippen setzt die Kopie für '+euro(clipCost(ui.clip))+' · R oder Drehen dreht sie · Kopieren antippen wählt neu aus':'Rahmen um einen Teil der Anlage ziehen'):ui.tool==='uf'?'Vom Eingang zum Ausgang ziehen, höchstens sechs Felder · ein einzelner Tipp setzt ein Stück in Drehrichtung':ui.tool==='split'?'Tippen setzt, auch direkt auf ein Band':ui.tool==='wide'?'Über vorhandene Bänder tippen oder ziehen: zweite Spur, doppelte Menge':'Tippen setzt · ein vorhandenes Gebäude antippen wählt es aus · Karte mit zwei Fingern, rechter Maustaste oder WASD verschieben';
    if(performance.now()-dockT>6000||(ui.tool==='copy'&&ui.clip&&ptr.mouse&&!inDock())){ctx.font='11px '+FONT;const tw=ctx.measureText(tip).width+24,tx=Math.max(20,(W-tw)/2);rr(ctx,tx,DOCK.y-32,tw,22,11);ctx.fillStyle='rgba(16,22,20,.8)';ctx.fill();txt(tip,tx+12,DOCK.y-17,11,'#cfd8dc')}}// erst wenn die Infokarte weg ist
  drawMiniMap();drawPanel();drawTop();drawToolbar();drawPlanBar();drawPause();drawToast();drawTut();
  drawLvUp();drawEnd();drawBook();drawIdeas();drawStat();drawFest();drawHofOver();
  drawStart();
  drawMenu()}

export {clipPos,ctx,rr,shade,card,button,txt,mini,bigBtn,hIcon,gIcon,grpBadge,arrow,lamp,drawTent,mk,tm,wrap,clearBtns,setHard,dropLayers,startTut,endTut,DOCK,MM,S,setWalk,itemShape,lg,movePos,btns,buildGround,buildItemLayer,buildMini,buildSprites,cv,draw,dropItemLayer,eraseItem,ghostPos,groundL,offX,offY,panelRect,ptr,resize,spr,toW};
