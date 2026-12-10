// Testspieler fuer den Wertstoffhof: baut eine feste Anlage an einem Hauptband und kauft, was frei und bezahlbar ist. Werkzeug fuer das Balancing, wie tests/bot.js fuer die Wiese.
// Aufruf: node tests/hofbot.js [--minutes 60] [--shot datei.png]. Seine Zeiten sind eine Untergrenze: Er plant nicht und zoegert nicht.
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const root = path.join(__dirname, '..'); const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.webmanifest': 'application/manifest+json' };
(async () => {
  const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html'))); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'text/plain' }); r.end(d); } }); });
  await new Promise(r => server.listen(0, r)); const url = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.addInitScript(() => { try { localStorage.setItem('festivalhangover-stufe', 'hof'); } catch (e) { } });
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('FEHLER', e.message)); await page.goto(url); await page.waitForFunction(() => window.__G && window.__G.st);
  const out = await page.evaluate((minutes) => {
    const G = window.__G, S = G.st, P = G.pile, Y = 25, log = [], buys = [], W = G.MW; let lv = 0;
    const cell = (x, y) => G.grid[y * W + x], belt = (x, y, d) => G.setBelt(x, y, d), sorter = (x, y, f, d) => { const s = G.beltSwap('sort', x, y); if (s) { s.filter = f; s.dir = d; } return s; };
    const note = t => buys.push(Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0') + ' ' + t);
    // Grundanlage: Greifer, Hauptband in den Restmuell, davor Grobsortierer in die Endlager
    const base = () => { G.build('gr', 37, 24); for (let x = 36; x > 2; x--)belt(x, Y, 2);
      sorter(6, Y, 101, 3); for (let y = 24; y > 17; y--)belt(6, y, 3); belt(6, 17, 2); belt(5, 17, 2); belt(4, 17, 2);
      sorter(9, Y, 103, 1); for (let y = 26; y < 41; y++)belt(9, y, 1); for (let x = 9; x > 3; x--)belt(x, 41, 2); note('Grundanlage'); };
    const tailM = () => { sorter(8, Y, 100, 3); for (let y = 24; y > 10; y--)belt(8, y, 3); for (let x = 8; x > 3; x--)belt(x, 10, 2); note('Endlager Metall angeschlossen'); };
    const tailG = () => { sorter(7, Y, 102, 1); for (let y = 26; y < 34; y++)belt(7, y, 1); for (let x = 7; x > 3; x--)belt(x, 34, 2); note('Endlager Glas angeschlossen'); };
    // Maschinenplatz am Hauptband: oben (up) oder unten, Sortierer werfen hinein, die Ware geht zwei Felder weiter zurueck aufs Band
    const slot = (k, x, up, ins) => { const my = up ? Y - 2 : Y + 1, by = up ? Y - 1 : Y + 1; if (!G.build(k, x, my)) return false; ins.forEach((f, i) => sorter(x + i, Y, f, up ? 3 : 1)); belt(x - 1, by, 2); belt(x - 2, by, up ? 1 : 3); note(k); return true; };
    // Oben und unten wechseln sich ab, jeder Verbraucher sitzt bandabwaerts von seinem Lieferanten
    const PLAN = [['mue', 33, 1, [5]], ['pap', 28, 0, [15]], ['ofen', 29, 1, [4]], ['gie', 25, 1, [19]], ['ext', 20, 0, [22]], ['shr', 24, 0, [17]], ['walz', 21, 1, [11, 18]], ['ent', 32, 0, [6]], ['bre', 16, 0, [2]], ['fol', 17, 1, [10, 23]], ['hut', 12, 0, [25]], ['pf', 13, 1, [16]]];
    const done = new Set(); let gr = 1, tm = false, tg = false, ent = false;
    base();
    for (let t = 0; t < minutes * 60 && !S.hof.over; t++) { G.step(1);
      if (S.hof.lv !== lv) { lv = S.hof.lv; log.push({ stufe: lv + 1, t: Math.round(S.t), geld: Math.round(S.money / 100), haufen: P.buf.length, abgewiesen: S.hof.lost, eil: S.hof.done + '/' + S.hof.miss }); }
      if (!tm && lv >= 2 && S.money > 3000) { tailM(); tm = true; } if (!tg && lv >= 5 && S.money > 3000) { tailG(); tg = true; }
      for (const p of PLAN) { if (done.has(p[0]) || !G.isOpen(p[0])) continue; if (S.money < G.price(p[0]) + 1500) break; if (slot(p[0], p[1], p[2], p[3])) done.add(p[0]); break; }
      // Zufuhr: Greifer nachkaufen, wenn der Haufen waechst, spaeter das Hauptband verdoppeln und schneller machen
      if (P.buf.length > 90 && gr < 3 && S.money > 5000 * Math.pow(1.6, gr) + 1000) { if (gr === 1) { G.build('gr', 37, 22); belt(36, 23, 2); belt(35, 23, 1); belt(35, 24, 1); } else { G.build('gr', 37, 26); belt(36, 26, 2); belt(35, 26, 3); } gr++; note('Greifer ' + gr); }
      if (P.buf.length > 120 && gr >= 3 && S.up.belt < 2 && G.buyUp(4)) note('schnellere Bänder ' + S.up.belt);
    }
    const sold = {}; S.sold.forEach((v, i) => { if (v) sold[i] = v; });
    return { ende: S.hof.over ? 'geschlossen nach ' + Math.round(S.hof.over) + ' s' : 'läuft noch nach ' + Math.round(S.t) + ' s', stufe: S.hof.lv + 1, geld: Math.round(S.money / 100), umsatz: Math.round(S.earned / 100), eil: S.hof.done + ' erledigt, ' + S.hof.miss + ' verpasst', fehlwuerfe: S.hof.bad, restmuell: S.hof.rest, abgewiesen: S.hof.lost, haufen: P.buf.length, log, buys, sold, jam: G.blds.map(b => G.jam(b) ? b.k + '@' + b.x + ': ' + G.jam(b) : '').filter(Boolean) };
  }, +arg('minutes', 60));
  console.log('Ergebnis:', out.ende, '· Stufe', out.stufe, '· Kasse', out.geld, '€ · Umsatz', out.umsatz, '€ · Eilaufträge', out.eil, '· Fehlwürfe', out.fehlwuerfe, '· Restmüll', out.restmuell, '· abgewiesen', out.abgewiesen, '· Haufen', out.haufen);
  for (const l of out.log) console.log('  Stufe ' + l.stufe + ' nach ' + Math.floor(l.t / 60) + ':' + String(l.t % 60).padStart(2, '0') + ' · Kasse ' + l.geld + ' € · Haufen ' + l.haufen + ' · abgewiesen ' + l.abgewiesen + ' · Eil ' + l.eil);
  console.log('Käufe:', out.buys.join(' | ')); console.log('Verkauft:', JSON.stringify(out.sold)); if (out.jam.length) console.log('Stau:', out.jam.join(' | '));
  const shot = arg('shot', ''); if (shot) { await page.evaluate(() => { const c = window.__G.cam; c.z = 0.72; c.x = 23 * 32; c.y = 25 * 32; window.__G.ui.pau = true; }); await page.waitForTimeout(500); await page.screenshot({ path: shot }); }
  await browser.close(); server.close();
})();
