// Kombinationen aus Verteiler, Sortierer, Bruecke, Maschine und Lager (Till am 08.12.2026: systematisch durchgehen).
// Baut 270 kurze Ketten auf der Uebungswiese: Zulauf (Band oder Maschine), ein bis drei Kleinteile, Ende (Band, Maschine, Lager), gerade und als Abzweig.
// Erwartet: Ware kommt an, nichts laeuft zurueck in den Zulauf. Dazu ein Fall mit Band und Verteiler an derselben Maschine: Dann nimmt sie nur das Band (E-033 a).
// Aufruf: node tests/kombi.js (rund zehn Sekunden). Laeuft auch am Ende des Rauchtests. Wer pushOut, crossAway oder accept in logik.js aendert, schaut hier zuerst.
const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const sv=spawn('python3',['-m','http.server','8130'],{cwd:require('path').join(__dirname,'..'),stdio:'ignore'});await new Promise(r=>setTimeout(r,800));
const b=await chromium.launch();const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8130/');await p.waitForFunction(()=>window.__G&&__G.st);
const res=await p.evaluate(()=>{const G=__G,out=[];G.startTut();const K=['split','sort','cross'];
  const seqs=[];for(const a of K){seqs.push([a]);for(const b of K){seqs.push([a,b]);for(const c of K)seqs.push([a,b,c])}}
  const wipe=()=>{for(const q of G.blds.slice())if(q.k!=='auto')G.demolish(q.x,q.y);for(const t of G.belts.slice())G.demolish(t.x,t.y);G.st.money=1e9};
  const small=(k,x,y)=>{if(k==='cross')G.crossOver(x,y);else{G.setRot(1);G.beltSwap(k,x,y);const o=G.grid[y*G.MW+x];if(k==='sort'&&o)o.filter=1}};
  const run=(src,seq,end,side)=>{wipe();const y=12,x0=34;let n=0,n2=0;
    // Zulauf
    if(src==='belt')for(let x=x0-4;x<x0;x++)G.setBelt(x,y,0);else{G.build('pd',x0-2,y);}
    const M=G.blds.find(q=>q.k==='pd');
    let ex,ey,ed; // Ende der Kette: Feld und Richtung
    if(!side){for(let i=0;i<seq.length;i++){G.setBelt(x0+i,y,0)}for(let i=0;i<seq.length;i++)small(seq[i],x0+i,y);ex=x0+seq.length;ey=y;ed=0}
    else{G.setBelt(x0,y,0);G.beltSwap('split',x0,y);for(let x=x0+1;x<x0+5;x++)G.setBelt(x,y,0); // gerade weiter
      for(let i=0;i<seq.length;i++)G.setBelt(x0,y-1-i,3);for(let i=0;i<seq.length;i++)small(seq[i],x0,y-1-i);ex=x0;ey=y-1-seq.length;ed=3}
    let E=null;if(end==='belt'){for(let i=0;i<3;i++)G.setBelt(ex+(ed===0?i:0),ey-(ed===3?i:0),ed)}
    else{const k=end==='mach'?'pal':'lager';const bx=ed===0?ex:ex,by=ed===0?ey:ey-1;G.build(k,bx,by);E=G.blds.find(q=>q.k===k)}
    for(let i=0;i<160;i++){if(src==='belt'){const t=G.belts.find(q=>q.x===x0-4&&q.y===y);if(t&&t.item<0){t.item=4;t.prog=0;t.from=0}}else if(M){M.buf[0]=24}if(E&&end==='mach')E.buf[5]=8;
      G.step(0.25);if(end==='belt'){const lx=ex+(ed===0?2:0),ly=ey-(ed===3?2:0);const t=G.belts.find(q=>q.x===lx&&q.y===ly);if(t&&t.item>=0){t.item=-1;n++}}
      if(side){const t=G.belts.find(q=>q.x===x0+4&&q.y===y);if(t&&t.item>=0){t.item=-1;n2++}}}
    if(E)n=end==='mach'?(E.buf[4]||0)+E.made*4:E.buf.length;let leak=0;for(const t of G.belts)if(t.item===7)leak++;for(const q of G.blds){if(q.item===7)leak++;if(q.it&&(q.it[0]===7||q.it[1]===7))leak++}
    const built=seq.every((k,i)=>{const o=G.grid[(side?y-1-i:y)*G.MW+(side?x0:x0+i)];return o&&o.k===k})&&(end==='belt'||!!E);
    return {src,seq:seq.join('>'),end,side:!!side,n,n2,built,leak}};
  for(const src of ['belt','mach'])for(const seq of seqs)for(const end of ['belt','mach','lager'])out.push(run(src,seq,end,false));
  const s2=[];for(const a of K){s2.push([a]);for(const b of K)s2.push([a,b])}
  for(const seq of s2)for(const end of ['belt','mach','lager'])out.push(run('belt',seq,end,true));
  {wipe();G.build('pd',32,12);const M=G.blds.find(q=>q.k==='pd');for(let y=11;y>7;y--)G.setBelt(32,y,3);for(let x=34;x<40;x++)G.setBelt(x,12,0);G.setRot(1);G.beltSwap('split',34,12);let up=0,side=0;
    for(let i=0;i<160;i++){M.buf[0]=24;G.step(0.25);for(const t of G.belts)if(t.item===4){if(t.x===32&&t.y===8){t.item=-1;up++}if(t.y===12&&t.x===39){t.item=-1;side++}}}
    out.push({src:'mach',seq:'Band und Verteiler',end:'belt',side:false,n:up,n2:0,built:true,leak:side})}
  G.endTut();return out});
const need=r=>r.end==='mach'?4:5;
// Seit E-033 a (Version 85) gibt eine Maschine ohne Band auch in Verteiler und Sortierer ab: Es gibt keine erwarteten Ausfaelle mehr.
const bad=res.filter(r=>(!r.built||r.leak||r.n<need(r)||(r.side&&r.n2<5)));
console.log('Faelle',res.length,'nicht gebaut',res.filter(r=>!r.built).length,'ohne Durchfluss',bad.length);
for(const r of bad)console.log(JSON.stringify(r));
await b.close();sv.kill();process.exit(bad.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});
