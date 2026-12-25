// Montagmorgen: Schau
// Zeichnet, was seit Version 102 dazukam: Festivalplatz, Unterfuehrung, Forschung, Schlussszene. Benutzt die Bausteine aus grafik.js, haelt selbst keinen Spielzustand.
import {BT,DX,DY,FOR,H,T,TY,W,euro} from './konstanten.js';
import {cam,fo,hofLv,hofOn,st,ui} from './zustand.js';
import {site} from './welt.js';
import {blds} from './welt.js';
import {hofNeed,ideaCost,jam,research,stat} from './logik.js';
import {arrow,bigBtn,button,card,clearBtns,ctx,drawTent,lg,mini,rr,shade,tm,txt,wrap} from './grafik.js';

const TAU=Math.PI*2,hash=i=>{let t=Math.imul(i+1,0x6D2B79F5);t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296};

// Unterfuehrung: Rampe mit dunkler Oeffnung. Eingang faellt in Laufrichtung ab, der Ausgang steigt auf. dock: nur das Zeichen fuer die Kachel
function drawUf(b,dock){const x=b.x*T+16,y=b.y*T+16,off=dock?0:(st.t*24)%8,out=!b.en;ctx.save();ctx.translate(x,y);ctx.rotate(b.dir*Math.PI/2);
  ctx.fillStyle='rgba(10,20,8,.28)';ctx.fillRect(-14,-12,34,30);rr(ctx,-16,-15,32,30,4);ctx.fillStyle=lg(ctx,0,-15,0,15,['#9aa5ab','#5d676d']);ctx.fill();ctx.strokeStyle='#22282b';ctx.lineWidth=1.2;ctx.stroke();
  ctx.fillStyle='#30383d';ctx.fillRect(-16,-10,32,20);ctx.strokeStyle='rgba(255,255,255,.2)';ctx.lineWidth=1.4;ctx.beginPath();for(let p=-16+off;p<14;p+=8){ctx.moveTo(p,-5);ctx.lineTo(p+3,0);ctx.lineTo(p,5)}ctx.stroke();
  const a=out?-16:4,c=out?-4:16;ctx.fillStyle=out?lg(ctx,-16,0,-2,0,['#070a0b','rgba(7,10,11,0)']):lg(ctx,2,0,16,0,['rgba(7,10,11,0)','#070a0b']);ctx.fillRect(out?-16:2,-10,14,20);
  ctx.fillStyle='#e0b23a';ctx.fillRect(a,-14,12,3.4);ctx.fillRect(a,10.6,12,3.4);ctx.fillStyle='#22282b';for(let q=a+2;q<c;q+=5){ctx.fillRect(q,-14,2.2,3.4);ctx.fillRect(q,10.6,2.2,3.4)}ctx.restore();
  if(dock)return;arrow(x-DX[b.dir]*(out?-8:8),y-DY[b.dir]*(out?-8:8),b.dir,4.5,'#f0c21c');
  if(b.en&&b.pt&&(ui.sel===b||ui.sel===b.pt||ui.tool==='uf')){ctx.strokeStyle='rgba(255,226,122,.85)';ctx.lineWidth=2/cam.z;ctx.setLineDash([6,5]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(b.pt.x*T+16,b.pt.y*T+16);ctx.stroke();ctx.setLineDash([])}}

// Festivalplatz (G-02): waechst mit den Lieferungen. Je Ware ein Teil des Bilds: Buehne, Licht, Zelte, Becherstand, Plakatsaeule.
const fest=()=>st.hof&&st.t<st.hof.fd;
function siteP(){const h=st.hof,p={28:0,29:0,30:0,31:0,32:0};if(!h)return p;if(fest()){for(const k in p)p[k]=1;return p}
  if(h.lv>=11)for(const q of hofNeed())p[q.ty]=q.v/q.n;else for(const k in p)p[k]=Math.min(0.6,st.sold[k]/14);return p}
const TCOL=['#d9482b','#2f7fc1','#e2a21d','#4d9b54','#7b4fa8','#1f9c9c'],LCOL=['#ff5ea8','#6fd0ff','#ffe27a','#9be28a','#c08bff','#ff9a4a'];
function drawSite(b){const x=b.x*T,y=b.y*T,w=b.w*T,h=b.h*T,lv=hofLv(),open=lv>=8,p=siteP(),F=fest(),k=Math.min(w/384,h/288),now=performance.now()/1000;
  ctx.fillStyle='rgba(8,18,10,.28)';rr(ctx,x+7,y+9,w,h,12);ctx.fill();rr(ctx,x+1,y+1,w-2,h-2,12);ctx.fillStyle=open?lg(ctx,x,y,x+w,y+h,['#7fae50','#5f9040','#55843a']):lg(ctx,x,y,x,y+h,['#8d8f80','#7a7d6d']);ctx.fill();
  ctx.save();ctx.clip();for(let i=0;i<70;i++){const a=x+hash(i)*w,c=y+hash(i+300)*h;ctx.fillStyle=i%2?'rgba(40,70,20,.16)':'rgba(220,210,140,.12)';ctx.beginPath();ctx.ellipse(a,c,12+hash(i+90)*22,5+hash(i+50)*8,0,0,TAU);ctx.fill()}ctx.restore();
  ctx.strokeStyle='#e9ecec';ctx.lineWidth=2.4;rr(ctx,x+4,y+4,w-8,h-8,10);ctx.stroke();ctx.fillStyle='#d95f9b';for(let q=0;q<=b.w;q++){ctx.fillRect(x+4+q*(w-8)/b.w-2,y+1,4,8);ctx.fillRect(x+4+q*(w-8)/b.w-2,y+h-9,4,8)}for(let q=1;q<b.h;q++){ctx.fillRect(x+2,y+q*T-4,5,8);ctx.fillRect(x+w-7,y+q*T-4,5,8)}
  if(!open){txt('Hier entsteht das nächste Festival',x+w/2,y+h/2-4,Math.min(20,w/18),'#f3efe2','center',true);txt('ab Stufe 9',x+w/2,y+h/2+20,14,'#ffe27a','center',true);return}
  ctx.save();ctx.translate(x+w/2,y+h/2);ctx.scale(k,k);
  // Buehne: Podest, Traversen, Dach
  {const s=p[31],Y=-128;rr(ctx,-92,Y+58,184,34,4);ctx.fillStyle=lg(ctx,0,Y+58,0,Y+92,['#5a4632','#33271b']);ctx.fill();rr(ctx,-92,Y+50,184,16,3);ctx.fillStyle=s>0?'#8a6a48':'rgba(138,106,72,.35)';ctx.fill();
    const n=Math.round(s*10);ctx.strokeStyle='#c5ced3';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<n;i++){const sx=i%2?82:-82,r=(i/2)|0;if(r<4){const y0=Y+52-r*14;ctx.moveTo(sx-6,y0);ctx.lineTo(sx-6,y0-14);ctx.moveTo(sx+6,y0);ctx.lineTo(sx+6,y0-14);ctx.moveTo(sx-6,y0);ctx.lineTo(sx+6,y0-14)}}ctx.stroke();
    if(n>=9){rr(ctx,-96,Y-12,192,14,3);ctx.fillStyle=lg(ctx,0,Y-12,0,Y+2,['#4b5459','#22282b']);ctx.fill();ctx.fillStyle=F?lg(ctx,-80,0,80,0,['#7b2f8a','#d95f9b','#2f5fae']):'#232b30';ctx.fillRect(-74,Y+4,148,46);if(F){for(let i=0;i<14;i++){const bh=8+30*Math.abs(Math.sin(now*6+i*1.3));ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(-66+i*9.8,Y+48-bh,6,bh)}}
      for(const q of [-26,0,26]){const j=F?Math.abs(Math.sin(now*7+q))*4:0;if(F){ctx.fillStyle='#14181a';ctx.beginPath();ctx.arc(q,Y+34-j,5,0,TAU);ctx.fill();ctx.fillRect(q-5,Y+38-j,10,14)}}}
    const L=Math.round(p[32]*8);for(let i=0;i<L;i++){const lx=-77+i*22,ly=n>=9?Y+1:Y+46,c=LCOL[i%6];if(F){ctx.save();ctx.globalCompositeOperation='lighter';const a=Math.sin(now*1.7+i*0.9)*0.6;ctx.translate(lx,ly);ctx.rotate(a);const g=ctx.createLinearGradient(0,0,0,230);g.addColorStop(0,c+'cc');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(3,0);ctx.lineTo(34,230);ctx.lineTo(-34,230);ctx.closePath();ctx.fill();ctx.restore()}ctx.fillStyle='#14181a';ctx.beginPath();ctx.arc(lx,ly,5,0,TAU);ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(lx,ly,3,0,TAU);ctx.fill()}}
  // Zelte links und rechts, Becherstand, Plakatsaeule
  {const P=[[-150,-40],[150,-40],[-150,30],[150,30],[-110,72],[112,74],[-154,96],[154,98]],n=Math.round(p[29]*8);for(let i=0;i<n;i++)drawTent(ctx,{x:P[i][0],y:P[i][1],col:TCOL[i%6],s:0.82,flip:i%2>0})}
  if(p[28]>0){rr(ctx,-74,84,74,26,4);ctx.fillStyle='#8a5a34';ctx.fill();rr(ctx,-78,72,82,14,4);ctx.fillStyle='#e86fa6';ctx.fill();for(let i=0;i<4;i++){ctx.fillStyle='#fff1f6';ctx.fillRect(-74+i*20,72,10,14)}const n=Math.round(p[28]*10);for(let i=0;i<n;i++)mini(28,-66+(i%5)*14,96+((i/5)|0)*9,0.62,0,0)}
  if(p[30]>0){ctx.fillStyle='rgba(8,18,10,.3)';ctx.beginPath();ctx.ellipse(54,112,17,6,0,0,TAU);ctx.fill();rr(ctx,38,62,32,48,6);ctx.fillStyle=lg(ctx,38,0,70,0,['#fff6dc','#d9cba0']);ctx.fill();ctx.fillStyle='#4d6a8a';ctx.beginPath();ctx.ellipse(54,62,19,7,0,0,TAU);ctx.fill();const n=Math.round(p[30]*4);for(let i=0;i<n;i++){ctx.fillStyle=TCOL[i];ctx.fillRect(41+(i%2)*14,72+((i/2)|0)*17,12,14);ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillRect(43+(i%2)*14,75+((i/2)|0)*17,8,2)}}
  if(F)for(let i=0;i<90;i++){const a=(hash(i)-0.5)*250,c=-26+hash(i+700)*92,j=Math.abs(Math.sin(now*(5+hash(i+40)*2)+i))*5;ctx.fillStyle=TCOL[i%6];ctx.fillRect(a-2.5,c-j,5,8);ctx.fillStyle='#e8b98c';ctx.beginPath();ctx.arc(a,c-3-j,2.8,0,TAU);ctx.fill();if(i%3===0){ctx.strokeStyle='#e8b98c';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(a-2,c-j);ctx.lineTo(a-5,c-8-j);ctx.moveTo(a+2,c-j);ctx.lineTo(a+5,c-8-j);ctx.stroke()}}
  ctx.restore();
  if(st.t-b.lt<0.5){rr(ctx,x+1,y+1,w-2,h-2,12);ctx.strokeStyle='rgba(255,226,122,'+(1-(st.t-b.lt)*2)+')';ctx.lineWidth=5;ctx.stroke()}
  if(cam.z>=0.45){const q=h2p(p),s=F?'Festival läuft · '+Math.ceil(st.hof.fd-st.t)+' s ohne Lkw':'Festivalplatz · '+Math.floor(q*100)+' %';rr(ctx,x+w/2-104,y-26,208,22,8);ctx.fillStyle='rgba(16,20,22,.86)';ctx.fill();txt(s,x+w/2,y-11,12,F?'#ffe27a':'#f3efe2','center',true)}}
const h2p=p=>(p[28]+p[29]+p[30]+p[31]+p[32])/5;
// Am Festivaltag wird es im Hof kurz Abend, der Platz leuchtet. Laeuft innerhalb von drawWorld in Weltkoordinaten.
function nightFest(){if(!hofOn()||!site||!fest())return;const r=st.hof.fd-st.t,a=0.42*Math.min(1,r/8,(90-r)/3+0.2),cx=(site.x+site.w/2)*T,cy=(site.y+site.h/2)*T,R=site.w*T*1.5,g=ctx.createRadialGradient(cx,cy,R*0.3,cx,cy,R);
  g.addColorStop(0,'rgba(12,18,52,0)');g.addColorStop(1,'rgba(12,18,52,'+a.toFixed(3)+')');const hw=W/2/cam.z+40,hh=H/2/cam.z+40;ctx.fillStyle=g;ctx.fillRect(cam.x-hw,cam.y-hh,2*hw,2*hh)}

// Fenster Ideen (G-03): zwoelf Forschungen als Karten. Das Spiel steht, solange es offen ist.
function ideaBtn(x,y,w,h){const n=st.hof.id||0,can=FOR.some(f=>fo(f.k)<f.max&&ideaCost(f)<=n),k=0.5+0.5*Math.sin(performance.now()/300);rr(ctx,x,y,w,h,8);ctx.fillStyle=can?'#7a5a1c':'#3c454b';ctx.fill();ctx.strokeStyle=can?'rgba(255,226,122,'+(0.5+0.5*k)+')':'#6f7a80';ctx.lineWidth=can?1.6:1;ctx.stroke();txt('Ideen '+n,x+w/2,y+14.5,10.5,can?'#ffe27a':'#cfd8dc','center',true);button(x,y,w,h,()=>{ui.idea=true})}
function closeX(x,y,cb){rr(ctx,x,y,30,30,8);ctx.fillStyle='#3c454b';ctx.fill();txt('×',x+15,y+22,20,'#e6ecef','center',true);button(x,y,30,30,cb)}
function bulb(x,y,s,on){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle=on?'#ffe27a':'#59636a';ctx.beginPath();ctx.arc(0,-2,6,0,TAU);ctx.fill();ctx.fillStyle='#aab4ba';ctx.fillRect(-3,4,6,4.5);ctx.restore()}
function drawIdeas(){if(!ui.idea)return;if(!hofOn()||!st.hof){ui.idea=false;return}clearBtns();ctx.fillStyle='rgba(10,16,14,.7)';ctx.fillRect(0,0,W,H);button(0,0,W,H,()=>{},false);
  const n=st.hof.id||0,w=1040,ch=Math.min(104,(Math.min(H,640)-140)/4),h=ch*4+126,x=W/2-w/2,y=H/2-h/2;card(x,y,w,h,18,0.97);txt('Ideen',x+24,y+36,20,'#f3efe2','left',true);txt('Eine Idee gibt es für jede Stufe und jeden Eilauftrag, fünf für jedes Festival. Geld hilft hier nicht.',x+24,y+56,11.5,'#aeb7bc','left');
  bulb(x+w-120,y+33,1.5,n>0);txt(String(n),x+w-100,y+41,24,n?'#ffe27a':'#8f9aa0','left',true);closeX(x+w-44,y+14,()=>{ui.idea=false});
  FOR.forEach((f,i)=>{const cw=(w-48-24)/3,cx=x+24+(i%3)*(cw+12),cy=y+74+((i/3)|0)*(ch+6),l=fo(f.k),mx=l>=f.max,c=ideaCost(f),can=!mx&&c<=n;rr(ctx,cx,cy,cw,ch,11);ctx.fillStyle=mx?'rgba(111,165,68,.2)':can?'#2a5561':'rgba(255,255,255,.05)';ctx.fill();ctx.strokeStyle=mx?'#7fb25a':can?'#8fdcec':'rgba(255,255,255,.12)';ctx.lineWidth=can?1.6:1;ctx.stroke();
    txt(f.n,cx+14,cy+24,14,mx||can?'#fff':'#cfd8dc','left',true);ctx.font='12px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';wrap(f.d,cw-28).slice(0,3).forEach((q,j)=>txt(q,cx+14,cy+44+j*15,12,can?'#d7e9ee':'#aeb7bc','left'));
    if(mx)txt('erforscht',cx+cw-14,cy+24,11.5,'#9be28a','right',true);else{bulb(cx+cw-32,cy+20,0.95,can);txt(String(c),cx+cw-14,cy+25,15,can?'#ffe27a':'#8f9aa0','right',true)}
    if(f.max>1)for(let q=0;q<f.max;q++){rr(ctx,cx+14+q*20,cy+ch-14,16,5,2.5);ctx.fillStyle=q<l?'#9be28a':'rgba(255,255,255,.16)';ctx.fill()}button(cx,cy,cw,ch,()=>research(f.k),can)});
  txt('Tipp: Kräftige Greifer und flinke Weichen helfen sofort, die Unterführung beim nächsten Umbau.',x+24,y+h-16,11,'#8f9aa0','left')}

// Schlussszene: Das Festival oeffnet. Buehne, Lichtkegel, Feuerwerk, tanzende Menge. Das Spiel steht, bis man weiterklickt (ui.festT).
function drawFest(){if(!ui.festT)return;const t=(performance.now()-ui.festT)/1000,a=Math.min(1,t/1.2);clearBtns();button(0,0,W,H,()=>{},false);ctx.save();ctx.globalAlpha=a;ctx.fillStyle=lg(ctx,0,0,0,H,['#0b1030','#2a1a4e','#7a2f63','#e0784a']);ctx.fillRect(0,0,W,H);
  for(let i=0;i<110;i++){ctx.fillStyle='rgba(255,255,255,'+(0.3+0.5*Math.abs(Math.sin(t*0.8+i))).toFixed(2)+')';ctx.fillRect(hash(i)*W,hash(i+500)*H*0.5,1.8,1.8)}
  const by=H*0.66,cx=W/2;
  // Feuerwerk
  ctx.globalCompositeOperation='lighter';for(let i=0;i<7;i++){const q=(t*0.42+i/7)%1,n=Math.floor(t*0.42+i/7)*7+i,fx=120+hash(n+11)*(W-240),fy=60+hash(n+77)*H*0.3,r=q*130,c=LCOL[n%6];if(t<1.5)continue;for(let k=0;k<26;k++){const an=k/26*TAU,rr2=r*(0.75+0.25*hash(k+n)),px=fx+Math.cos(an)*rr2,py=fy+Math.sin(an)*rr2+q*q*40;ctx.globalAlpha=a*Math.max(0,1-q);ctx.fillStyle=c;ctx.beginPath();ctx.arc(px,py,2.6*(1-q)+0.6,0,TAU);ctx.fill()}}
  ctx.globalAlpha=a;for(let i=0;i<9;i++){const lx=cx-320+i*80,an=Math.sin(t*0.9+i*0.8)*0.55,c=LCOL[i%6];ctx.save();ctx.translate(lx,by-206);ctx.rotate(an);const g=ctx.createLinearGradient(0,0,0,620);g.addColorStop(0,c+'99');g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-5,0);ctx.lineTo(5,0);ctx.lineTo(80,620);ctx.lineTo(-80,620);ctx.closePath();ctx.fill();ctx.restore()}ctx.globalCompositeOperation='source-over';
  // Buehne
  ctx.fillStyle='#10131a';ctx.fillRect(cx-370,by-216,740,16);ctx.fillRect(cx-370,by-216,20,230);ctx.fillRect(cx+350,by-216,20,230);ctx.fillStyle=lg(ctx,cx-300,0,cx+300,0,['#4a2f8a','#d95f9b','#2f6fae']);ctx.fillRect(cx-300,by-170,600,130);ctx.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<40;i++){const bh=12+90*Math.abs(Math.sin(t*5+i*0.7)*Math.sin(t*2.1+i*1.9));ctx.fillRect(cx-292+i*14.8,by-42-bh,9,bh)}
  ctx.fillStyle='#1b1410';ctx.fillRect(cx-390,by-30,780,60);for(const q of [-90,0,90]){const j=Math.abs(Math.sin(t*7+q))*7;ctx.fillStyle='#07090c';ctx.beginPath();ctx.arc(cx+q,by-78-j,11,0,TAU);ctx.fill();rr(ctx,cx+q-13,by-68-j,26,42,8);ctx.fill()}
  // Menge
  for(let r=0;r<4;r++){const y0=by+34+r*(H-by-20)/4;ctx.fillStyle=['#2a1a3c','#1f1430','#150e22','#0b0814'][r];for(let i=0;i<34-r*4;i++){const sx=(i+hash(i+r*60)*0.8)*W/(33-r*4),j=Math.abs(Math.sin(t*(5.2+hash(i*3+r)*1.4)+i*1.7))*(7+r*2),s=10+r*3.4;ctx.beginPath();ctx.arc(sx,y0-j,s,0,TAU);ctx.fill();ctx.fillRect(sx-s*1.25,y0+s*0.8-j,s*2.5,H-y0+30);if((i+r)%3===0){ctx.lineWidth=s*0.5;ctx.lineCap='round';ctx.strokeStyle=ctx.fillStyle;ctx.beginPath();ctx.moveTo(sx-s,y0+s-j);ctx.lineTo(sx-s*1.5,y0-s*1.9-j);ctx.moveTo(sx+s,y0+s-j);ctx.lineTo(sx+s*1.5,y0-s*1.9-j);ctx.stroke()}}}
  const b=Math.max(0,Math.min(1,(t-1.4)/0.8));ctx.globalAlpha=b;ctx.shadowColor='rgba(0,0,0,.7)';ctx.shadowBlur=18;txt('FESTIVAL NR. '+ui.festN,cx,70,16,'#ffe27a','center',true);txt('Die Tore sind offen',cx,122,48,'#fff6e0','center',true);txt('Gebaut aus dem, was vom letzten übrig blieb.',cx,154,17,'#ffe9d0','center');ctx.shadowBlur=0;
  const c=Math.max(0,Math.min(1,(t-3)/0.8));if(c>0){ctx.globalAlpha=c;const w=640,h=124,x=cx-w/2,y=H-h-14;card(x,y,w,h,18,0.94);[['Zeit',tm(st.t)],['Umsatz',euro(st.earned)],['Eilaufträge',String(st.hof.done)],['Fehlwürfe',String(st.hof.bad)]].forEach((q,i)=>{txt(q[0],x+80+i*160,y+24,11,'#aeb7bc','center');txt(q[1],x+80+i*160,y+45,17,'#f3efe2','center',true)});
    bigBtn(cx-304,y+62,300,46,'Weiter: das nächste wird größer','go',()=>{ui.festT=0},15);bigBtn(cx+8,y+62,296,46,'Zum Startbildschirm','main',()=>{ui.festT=0;ui.start=true},15)}ctx.restore()}

// Zahlen (G-04): links, was je Minute entsteht, mit Verlauf ueber zehn Minuten. Rechts, wie ausgelastet die Maschinen sind und worauf die schwaechste wartet. Oeffnet ein Tipp auf die mittlere Kopfleiste oder die Taste I.
function drawStat(){if(!ui.sta)return;clearBtns();ctx.fillStyle='rgba(10,16,14,.7)';ctx.fillRect(0,0,W,H);button(0,0,W,H,()=>{},false);const w=1100,h=Math.min(H-24,600),x=W/2-w/2,y=H/2-h/2;card(x,y,w,h,18,0.97);txt('Zahlen',x+24,y+36,20,'#f3efe2','left',true);txt('Was deine Anlage gerade leistet, je Minute und über die letzten zehn Minuten',x+110,y+35,11.5,'#aeb7bc','left');closeX(x+w-44,y+14,()=>{ui.sta=false});
  const now=Math.floor(st.t/10),sum={},B=stat.b.filter(q=>q.k>now-60);for(const q of B)for(const k in q.n)sum[k]=(sum[k]||0)+q.n[k];const rh=34,rows=Math.floor((h-104)/rh),L=Object.keys(sum).sort((a,b)=>sum[b]*TY[b].val-sum[a]*TY[a].val).slice(0,rows),span=Math.max(1,Math.min(6,st.t/10));
  txt('Ware',x+60,y+66,10.5,'#8f9aa0','left',true);txt('je Minute',x+330,y+66,10.5,'#8f9aa0','right',true);txt('Verlauf',x+350,y+66,10.5,'#8f9aa0','left',true);txt('geliefert',x+560,y+66,10.5,'#8f9aa0','right',true);
  if(!L.length)txt('Noch nichts gefertigt.',x+60,y+100,13,'#aeb7bc','left');
  L.forEach((k,i)=>{const yy=y+74+i*rh;if(i%2===0){rr(ctx,x+16,yy,552,rh-2,7);ctx.fillStyle='rgba(255,255,255,.04)';ctx.fill()}mini(+k,x+38,yy+16,0.95,0,0);txt(TY[k].n,x+60,yy+21,13,'#f3efe2','left',true);let last=0;const v=new Array(20).fill(0);for(const q of B){const n=q.n[k]||0;if(q.k>=now-5)last+=n;v[Math.min(19,19-Math.floor((now-q.k)/3))]+=n}
    txt((last/span*6).toFixed(1).replace('.',','),x+330,yy+21,14,'#ffe27a','right',true);const m=Math.max(...v,1);ctx.fillStyle=TY[k].col;for(let j=0;j<20;j++){const bh=v[j]/m*22;ctx.fillRect(x+350+j*6.6,yy+27-bh,5,Math.max(1,bh))}txt(String(st.sold[k]||0),x+560,yy+21,13,'#cfd8dc','right',true)});
  const M={};for(const b of blds)if(BT[b.k].inp&&!BT[b.k].pow&&b.k!=='ent'){const q=M[b.k]=M[b.k]||{k:b.k,n:0,e:0,j:0,miss:{}};q.n++;q.e+=b.ef||0;if(jam(b))q.j++;else if(b.t<0&&!BT[b.k].any)for(const m in BT[b.k].inp)if(b.buf[m]<BT[b.k].inp[m])q.miss[m]=(q.miss[m]||0)+1}
  const Q=Object.values(M).sort((a,b)=>a.e/a.n-b.e/b.n),r2=Math.min(rh,(h-104)/Math.max(1,Q.length)),X=x+590;txt('Maschinen',X+10,y+66,10.5,'#8f9aa0','left',true);txt('Auslastung',X+200,y+66,10.5,'#8f9aa0','left',true);txt('fehlt gerade',X+340,y+66,10.5,'#8f9aa0','left',true);
  Q.forEach((q,i)=>{const yy=y+74+i*r2,e=q.e/q.n,D=BT[q.k],mm=Object.keys(q.miss).sort((a,b)=>q.miss[b]-q.miss[a])[0];if(i%2===0){rr(ctx,X,yy,494,r2-2,7);ctx.fillStyle='rgba(255,255,255,.04)';ctx.fill()}rr(ctx,X+10,yy+r2/2-9,18,18,4);ctx.fillStyle=D.col;ctx.fill();mini(D.out,X+19,yy+r2/2,0.6,0,0);txt((q.n>1?q.n+' × ':'')+D.name,X+38,yy+r2/2+4.5,12.5,'#f3efe2','left',true);
    rr(ctx,X+200,yy+r2/2-5,88,9,4.5);ctx.fillStyle='#0d1011';ctx.fill();if(e>0.02){rr(ctx,X+200,yy+r2/2-5,Math.max(9,88*e),9,4.5);ctx.fillStyle=e>0.75?'#7fb25a':e>0.35?'#e0b23a':'#c0664a';ctx.fill()}txt(Math.round(e*100)+' %',X+328,yy+r2/2+4.5,12,'#cfd8dc','right',true);
    if(q.j)txt('Ausgang staut',X+340,yy+r2/2+4.5,11.5,'#ff9a7a','left',true);else if(mm&&e<0.9){mini(+mm,X+350,yy+r2/2,0.75,0,0);txt(TY[mm].n,X+366,yy+r2/2+4.5,11.5,'#ffe27a','left')}else txt('läuft rund',X+340,yy+r2/2+4.5,11.5,'#9be28a','left')});
  txt('Rot heißt: Die Maschine wartet meist. Dann fehlt ihr die Ware rechts daneben, oder ihr Ausgang ist zu.',x+24,y+h-14,11,'#8f9aa0','left')}
export {drawStat,bulb,closeX,drawFest,drawIdeas,drawSite,drawUf,hash,ideaBtn,nightFest};
