// Rauchtest: startet das Spiel im Headless-Browser und prueft es ueber den Testzugang __G.
// Teil 2: Wertstoffhof und Saison. Aufruf: node tests/hof.js, oder alles zusammen: node tests/alle.js
// ES-Module laden nicht von file://, deshalb liefert der Test das Repo ueber einen lokalen Server aus.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mp3': 'audio/mpeg' };

function serve() {
  return new Promise(resolve => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p === '/') p = '/index.html';
      const file = path.join(ROOT, p);
      if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(fs.readFileSync(file));
    });
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

(async () => {
  const server = await serve(); const browser = await chromium.launch(); const errors = []; const url = 'http://127.0.0.1:' + server.address().port + '/';
  // Wertstoffhof (E-034 a): eigener Modus, Lkw liefern, Auftrag wird erfuellt, volles Tor weist Lkw ab, Spielstand laedt
  const ctxH = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctxH.addInitScript(() => { try { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('festivalhangover-stufe', 'hof'); } } catch (e) { } });
  const pageH = await ctxH.newPage(); pageH.on('pageerror', e => errors.push('hof: ' + e.message)); await pageH.goto(url); await pageH.waitForFunction(() => window.__G && window.__G.st);
  const hof = await pageH.evaluate(() => { const G = window.__G, S = G.st, P = G.pile, o = { on: G.ui.hof, items: G.items.length, ends: G.ends.length, m0: S.money, o0: S.hof.lv, lock: [G.isOpen('mue'), G.isOpen('ofen'), G.isOpen('gr')], srt: G.ui && window.__G.nSort(), dock: G.DOCK.xs.length }; S.money = 1e7; const y = P.y + 2;
    const far = G.build('gr', P.x - 12, y + 8); G.step(40); o.far = G.jam(far); o.farN = far.buf.length; G.demolish(far.x, far.y);
    G.build('gr', P.x - 3, y); for (let x = P.x - 4; x > 5; x--)G.setBelt(x, y, 2); G.setRot(3); let so = G.beltSwap('sort', 30, y); so.filter = 5; so.dir = 3; G.build('mue', 30, y - 2); for (let x = 29; x > 4; x--)G.setBelt(x, y - 2, 2);
    for (let yy = y - 2; yy > 17; yy--)G.setBelt(5, yy, 3); G.setBelt(5, 17, 2); G.setBelt(4, 17, 2);
    for (let yy = y; yy < 41; yy++)G.setBelt(5, yy, 1); G.setBelt(5, 41, 2); G.setBelt(4, 41, 2); G.step(200); o.done = S.hof.lv; o.open2 = G.isOpen('pap'); o.srt2 = G.nSort(); o.flakes = S.sold[22]; o.k = G.ends[1].n; o.kBad = G.ends[1].bad; o.pBad = G.ends[3].bad; o.pN = G.ends[3].n;
    { const so2 = G.grid[y * G.MW + 30], mu = G.blds.find(b => b.k === 'mue'); so2.off = true; G.ui.orderDirty = true; G.step(25); const m0 = mu.made, k0 = G.ends[3].bad; G.step(40); o.off = [mu.made - m0, G.ends[3].bad > k0, G.ends[1].bad, G.jam(so2)]; so2.off = false; G.ui.orderDirty = true; G.step(30); o.on = mu.made > m0; }
    { for (let x = 44; x < 50; x++)G.setBelt(x, 14, 0); G.setRot(3); const sg = G.beltSwap('sort', 47, 14); sg.filter = 104; sg.dir = 3; for (const m of [7, 15, 12]) { G.tryPush(44, 14, m, 0); G.step(1.2); } G.step(2); o.mix = [G.grid[13 * G.MW + 47], G.grid[14 * G.MW + 49].item]; G.setBelt(47, 13, 3); G.setBelt(47, 12, 3); G.tryPush(44, 14, 13, 0); G.step(3); o.mix = [G.grid[12 * G.MW + 47].item, G.grid[13 * G.MW + 47].item].filter(v => v >= 0); }
    const e = G.build('ent', 50, 10); G.tryPush(50, 10, 7, 0); G.setBelt(52, 10, 0); G.setBelt(53, 10, 0); G.step(8); o.ent = e.made; o.entOut = [G.grid[10 * G.MW + 52].item, G.grid[10 * G.MW + 53].item];
    { const m2 = G.build('mue', 44, 4); m2.buf[3] = 1; G.step(5); const one = m2.made; m2.buf[3] = 4; G.step(8); o.kast = [one, m2.made, m2.buf[3]]; m2.buf[5] = 1; m2.out = 0; G.step(4); o.kast.push(m2.made); }
    { const put = (x, y, m, d) => { const t = G.grid[y * G.MW + x]; if (t && t.k === 'belt' && t.item < 0) { t.item = m; t.prog = 0; t.from = d; } }; // Ring (Version 98): voller Abzweig haelt den Ring nicht an, eine Sackgasse schon, fremdes Endlager ist kein Weiterweg
      for (let x = 60; x < 66; x++)G.setBelt(x, 4, 0); for (let yy = 4; yy < 8; yy++)G.setBelt(66, yy, 1); for (let x = 66; x > 60; x--)G.setBelt(x, 8, 2); for (let yy = 8; yy > 4; yy--)G.setBelt(60, yy, 3); G.setRot(3); const rs = G.beltSwap('sort', 63, 4); rs.filter = 5; rs.dir = 3; G.setBelt(63, 3, 3); G.setBelt(63, 2, 3);
      let pass = 0, last = -1; for (let i = 0; i < 300; i++) { if (i < 40) put(61, 4, i % 3 ? 5 : 15, 0); G.step(0.25); const t = G.grid[4 * G.MW + 64]; if (t.item !== last) { if (t.item === 15) pass++; last = t.item; } }
      for (let x = 60; x < 68; x++)G.setBelt(x, 12, 0); const ds = G.beltSwap('sort', 63, 12); ds.filter = 5; ds.dir = 3; G.setBelt(63, 11, 3); for (let i = 0; i < 160; i++) { put(60, 12, 5, 0); G.step(0.25); }
      const E = G.ends[0], ey = E.y + 1, b0 = E.bad; for (let x = 12; x > E.x + E.w - 1; x--)G.setBelt(x, ey, 2); const es = G.beltSwap('sort', 8, ey); es.filter = 5; es.dir = 3; G.setBelt(8, ey - 1, 3); for (let i = 0; i < 160; i++) { put(12, ey, 5, 2); G.step(0.25); }
      o.ring = [pass > 20, G.jam(rs), ds.item, G.grid[12 * G.MW + 65].item, E.bad - b0]; }
    { const put = (x, y, m, d) => { const t = G.grid[y * G.MW + x]; if (t && t.k === 'belt' && t.item < 0) { t.item = m; t.prog = 0; t.from = d; } }; // Warnzeichen (Version 100): Reihe von Sortierern vor satten Maschinen warnt nicht, mit fremder Sorte schon
      const row = (y, m) => { for (let x = 70; x < 78; x++)G.setBelt(x, y, 0); const S = []; G.setRot(1); for (const x of [73, 75, 77]) { const q = G.beltSwap('sort', x, y); q.filter = 5; q.dir = 1; S.push(q); G.build('mue', x, y + 1); } for (let i = 0; i < 300; i++) { put(70, y, m, 0); G.step(0.25); } return S.map(q => G.jam(q) ? 1 : 0).join(''); };
      o.warn = [row(4, 5), row(10, 15)]; }
    { const put = (x, y, m, d) => { const t = G.grid[y * G.MW + x]; if (t && t.k === 'belt' && t.item < 0) { t.item = m; t.prog = 0; t.from = d; } }; // Version 101: Reihe Kreuzung, Verteiler, Kreuzung am Bandende: nichts bleibt in der letzten Kreuzung liegen, keine Warnung
      const y = 32; for (let x = 60; x < 74; x++)G.setBelt(x, y, 0); const R = []; G.setRot(0); for (let i = 0; i < 3; i++) { const x = 66 + 2 * i; G.setBelt(x, y - 1, 3); G.build('fol', x, y - 3); G.setBelt(x - 1, y - 1, 1); G.setBelt(x - 1, y + 1, 1); R.push(G.crossOver(x - 1, y) || G.grid[y * G.MW + x - 1]); R.push(G.beltSwap('split', x, y)); }
      G.setBelt(71, y - 1, 1); G.setBelt(71, y + 1, 1); R.push(G.crossOver(71, y) || G.grid[y * G.MW + 71]); G.demolish(72, y); G.demolish(73, y); for (let i = 0; i < 300; i++) { put(60, y, 23, 0); G.step(0.25); }
      o.row = [R.filter(q => G.jam(q)).length, R[R.length - 1].it.join(), !!G.jamWhy]; }
    o.demo = G.demolish(P.x, P.y); o.still = G.grid[P.y * G.MW + P.x] === P; G.save(); o.t = S.t; o.pile = P.buf.length; return o; });
  await pageH.waitForTimeout(400); await pageH.reload(); await pageH.waitForFunction(() => window.__G && window.__G.st); const hof2 = await pageH.evaluate(() => { const G = window.__G; return { t: G.st.t, done: G.st.hof.lv, on: G.ui.hof, pile: G.pile.buf.length, k: G.ends[1].n, gr: G.blds.filter(b => b.k === 'gr').length }; });
  const hof3 = await pageH.evaluate(() => { const G = window.__G; for (const b of G.blds.slice()) if (b.k === 'gr') G.demolish(b.x, b.y); G.step(1500); return { over: G.st.hof.over > 0, lost: G.st.hof.lost, t0: G.st.t, t1: (G.step(5), G.st.t) }; });
  // Kapitel 2 (Version 102): Forschung, Unterfuehrung, Heizkraftwerk, Festivalplatz, Festival, Spielstand, alter Stand ohne Platz
  const ctxK = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctxK.addInitScript(() => { try { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('festivalhangover-stufe', 'hof'); } } catch (e) { } });
  const pageK = await ctxK.newPage(); pageK.on('pageerror', e => errors.push('kreis: ' + e.message)); await pageK.goto(url); await pageK.waitForFunction(() => window.__G && window.__G.st);
  const kr = await pageK.evaluate(() => { const G = window.__G, S = G.st, h = S.hof, o = {}; S.money = 1e8; o.lock = [G.isOpen('uf'), G.isOpen('kw'), G.isOpen('bec'), G.research('uf')]; h.id = 40; h.lv = 11; h.lm = {}; o.res = [G.research('uf'), G.research('uf'), G.research('kw'), G.research('gr'), h.id, G.isOpen('uf'), G.isOpen('kw')];
    for (let x = 10; x < 14; x++)G.setBelt(x, 30, 0); G.buildUf(14, 30, 19, 30); for (let x = 20; x < 24; x++)G.setBelt(x, 30, 0); G.build('mue', 16, 30); for (let i = 0; i < 40; i++) { const t = G.grid[30 * G.MW + 10]; if (t.item < 0) { t.item = 15; t.prog = 0; } G.step(0.25); } o.uf = G.belts.filter(t => t.y === 30 && t.x > 19 && t.item === 15).length; const e = G.grid[30 * G.MW + 14]; o.ufJam = G.jam(e); G.demolish(19, 30); G.step(0.1); o.ufAlone = G.jam(e);
    const m = G.build('mue', 30, 4), kw = G.build('kw', 34, 4); m.buf[5] = 2; G.step(2); const t0 = m.t; kw.buf[15] = 8; G.step(2.5); o.pw = [m.pw, t0 >= 0 || m.made > 0];
    const b = G.build('bec', 40, 34); b.buf[23] = 4; G.step(25); o.bec = b.made; const P = G.site; o.site = [P.w, G.into(P, 28), S.sold[28], h.bad, G.into(P, 5), h.bad];
    { for (let x = 4; x < 12; x++)G.setBelt(x, 46, 0); G.setRot(1); const s = G.beltSwap('sort', 6, 46); s.filter = 105; s.dir = 1; s.off = true; G.widen(4, 46); G.build('mue', 6, 47); const c = G.copyRect(4, 46, 11, 48), n0 = G.blds.length + G.belts.length, m0 = S.money, k = G.clipCost(c), a = G.pasteClip(c, 20, 46), q = G.grid[46 * G.MW + 22], n1 = G.blds.length + G.belts.length; o.copy = [a, n1 - n0, m0 - S.money === k, q.k, q.filter, q.off, !!G.grid[46 * G.MW + 20].b, G.pasteClip(c, 21, 46)]; G.undo(); o.copy.push(G.blds.length + G.belts.length === n0, S.money === m0); const t = G.turnClip(c); o.copy.push(G.pasteClip(t, 34, 40), G.grid[42 * G.MW + 36].dir, G.stat.b.length > 0); }
    o.need = G.hofNeed().map(q => q.n).join(); for (const k of [28, 29, 30, 31, 32]) S.sold[k] += 30; const m0 = S.money; G.step(0.5); o.fest = [h.fn, S.money > m0, h.fd > S.t, G.hofNeed()[0].n, !!G.ui.festT]; const w0 = G.pile.buf.length; G.step(60); o.day = G.pile.buf.length === w0; G.save(); return o; });
  await pageK.waitForTimeout(300); await pageK.screenshot(); await pageK.reload(); await pageK.waitForFunction(() => window.__G && window.__G.st);
  const kr2 = await pageK.evaluate(() => { const G = window.__G, h = G.st.hof, r = { fn: h.fn, fo: h.fo.uf, site: G.site.x, sold: G.st.sold[28] }; G.setBelt(66, 36, 0); G.save(); const k = 'montagmorgen2-v1-hof3', d = JSON.parse(localStorage.getItem(k)); for (const q of ['sp', 'id', 'fo', 'fn', 'fd', 'et', 'lm']) delete d.hof[q]; d.hof.lv = 7; d.hof.done = 3; d.belts.push([66, 40, 0, -1, 0, 0]); window.__old = JSON.stringify(d); return r; });
  await pageK.evaluate(() => { const s = window.__old; localStorage.setItem('alt', s); window.addEventListener('pagehide', () => localStorage.setItem('montagmorgen2-v1-hof3', s)); document.addEventListener('visibilitychange', () => localStorage.setItem('montagmorgen2-v1-hof3', s)); });
  await pageK.reload(); await pageK.waitForFunction(() => window.__G && window.__G.st); const kr3 = await pageK.evaluate(() => { const G = window.__G, h = G.st.hof, s = G.site; G.step(2); return { id: h.id, belt: !!G.grid[40 * G.MW + 66] && G.grid[40 * G.MW + 66].k, site: !!s && !(s.x <= 66 && s.x + s.w > 66 && s.y <= 40 && s.y + s.h > 40) }; });
  await browser.close();
  server.close();
  const checks = [
    ['Wertstoffhof: Stufen schalten Maschinen und Sorten frei, ausgeschalteter Sortierer laesst alles durch, Haufen, Greifer nur nah am Haufen, Grobsortierer, Endlager mit Fehlwurf, Ring laeuft bei vollem Abzweig weiter, kein Warnzeichen bei Rueckstau vor satten Maschinen, nichts bleibt in einer Kreuzung am Bandende liegen, Entpacker, Muehle nimmt zwei Leerkaesten oder einen PET-Ballen, Auftrag, Spielstand, Schliessung nach zehn abgewiesenen Lkw', hof.on && hof.items === 0 && hof.ends === 4 && hof.dock === 19 && hof.o0 === 0 && hof.lock.join() === 'true,false,true' && hof.open2 && hof.srt2 > hof.srt && !!hof.far && hof.farN === 0 && hof.done >= 1 && hof.flakes >= 10 && hof.k === hof.flakes && hof.kBad === 0 && hof.pN > 0 && hof.pBad === 0 && hof.mix.length > 0 && hof.mix.every(m => m === 7 || m === 12 || m === 13) && hof.off[0] === 0 && hof.off[1] && hof.off[2] === 0 && !hof.off[3] && hof.on && hof.ent === 1 && hof.row.join() === '0,-1,-1,true' && hof.warn.join() === '000,111' && hof.ring.join() === 'true,,5,-1,0' && hof.kast.join() === '0,2,0,3' && hof.entOut.every(m => m === 4 || m === 5) && hof.still && hof2.on && hof2.t >= hof.t && hof2.done === hof.done && Math.abs(hof2.pile - hof.pile) < 3 && hof2.k >= hof.k && hof2.gr === 1 && hof3.over && hof3.lost === 10 && hof3.t0 === hof3.t1, JSON.stringify([hof, hof2, hof3])],
    ['Kapitel 2 im Hof: Ideen schalten Unterfuehrung und Heizkraftwerk frei, Festivalplatz nimmt nur Festivalgueter, Festival oeffnet mit Festivaltag ohne Lkw, das naechste wird groesser, Kopieren mit Einstellungen, Preis, Drehen und Rueckgaengig, Spielstand laedt, alter Stand bekommt Ideen und einen freien Platz', kr.lock.join() === 'false,false,false,false' && kr.res.join() === 'true,false,true,true,33,true,true' && kr.uf >= 3 && kr.ufJam === 'Stau am Ausgang' && kr.ufAlone === 'Gegenstück fehlt' && kr.pw.join() === 'true,true' && kr.copy.join() === 'true,9,true,sort,105,true,true,false,true,true,true,2,true' && kr.bec === 2 && kr.site.join() === '12,true,1,0,true,1' && kr.need === '20,10,8,10,10' && kr.fest.join() === '1,true,true,28,true' && kr.day && kr2.fn === 1 && kr2.fo === 1 && kr2.site === 64 && kr3.id >= 10 && kr3.belt === 'belt' && kr3.site, JSON.stringify([kr, kr2, kr3])],
    ['Keine Fehler im Browser', !errors.length, errors.join(' | ')],
  ];
  let bad = 0; for (const [n, ok, info] of checks) { console.log((ok ? 'OK   ' : 'FEHL ') + n + (ok ? '' : '  -> ' + info)); if (!ok) bad++; }
  process.exit(bad ? 1 : 0);
})();
