// Prueft den Bogen des Wertstoffhofs von Stufe 1 bis zum zweiten Festival mit idealer Logistik: Statt ueber Baender wandert die Ware per Skript in die passende Maschine.
// So zeigt sich, ob Rezepte, Ladung und Ziele zusammenpassen und wo der Engpass liegt. Ein Mensch braucht deutlich laenger. Aufruf: node tests/kreis.js [--greifer 3] [--minutes 240]
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const root = path.join(__dirname, '..'); const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.mp3': 'audio/mpeg' };
(async () => {
  const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0].replace(/\/$/, '/index.html'))); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'text/plain' }); r.end(d); } }); });
  await new Promise(r => server.listen(0, r)); const url = 'http://localhost:' + server.address().port + '/';
  const browser = await chromium.launch(); const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctx.addInitScript(() => { try { localStorage.setItem('festivalhangover-stufe', 'hof'); } catch (e) { } });
  const page = await ctx.newPage(); const err = []; page.on('pageerror', e => err.push(e.message)); await page.goto(url); await page.waitForFunction(() => window.__G && window.__G.st);
  const out = await page.evaluate(([gr, minutes]) => {
    const G = window.__G, S = G.st, P = G.pile, log = [], KS = ['mue', 'pap', 'ofen', 'gie', 'ext', 'shr', 'walz', 'ent', 'bre', 'fol', 'hut', 'pf', 'bec', 'dru', 'zel', 'bue', 'lic'], M = [], GO = { 0: 0, 4: 0, 11: 0, 17: 0, 18: 0, 19: 0, 20: 0, 21: 0, 3: 1, 5: 1, 10: 1, 22: 1, 23: 1, 24: 1, 2: 2, 25: 2, 26: 2, 15: 3, 16: 3, 27: 3 }; let n = 0, lv = 0, acc = 0, hand = [];
    const mix = a => { const s = Math.random() * a.length | 0; return a.slice(s).concat(a.slice(0, s)); }, goal = () => new Set(G.hofNeed().filter(q => q.v < q.n).map(q => q.ty)), give = (m, first) => { for (const b of first) if (b.k !== 'end' && b.buf && b.buf[m] != null && G.into(b, m)) return true; return false; };
    for (let t = 0; t < minutes * 60 && !S.hof.over && (S.hof.fn || 0) < 2; t++) {
      G.step(1);
      for (const k of KS) { const have = M.filter(b => b.k === k).length, want = S.hof.lv >= 7 ? 2 : 1; if (have < want && G.isOpen(k) && S.money > G.price(k)) { const b = G.build(k, 4 + (n % 11) * 3, 1 + ((n / 11) | 0) * 3 + (n >= 22 ? 1 : 0)); if (b) { M.push(b); n++; } } }
      acc += Math.min(gr, 1 + S.hof.lv * 0.5); while (acc >= 1) { acc--; if (P.buf.length) hand.push(P.buf.splice(Math.random() * P.buf.length | 0, 1)[0]); }
      for (const b of M) { while (b.out > 0) { b.out--; hand.push(G.outOf(b)); } if (b.oq) while (b.oq.length) hand.push(b.oq.shift()); }
      const g = goal(), rest = []; for (const m of hand) { if (m >= 28) { G.into(G.site, m); continue; } if (g.has(m)) { G.into(G.ends[GO[m]], m); continue; } if (!give(m, mix(M))) rest.push(m); } hand = rest;
      while (hand.length > 60) { const m = hand.shift(); if (GO[m] != null) G.into(G.ends[GO[m]], m); }
      if (S.hof.lv !== lv || (S.hof.fn || 0) !== (log.fn || 0)) { lv = S.hof.lv; log.fn = S.hof.fn || 0; log.push('Stufe ' + (lv + 1) + (log.fn ? ' Festival ' + log.fn : '') + ' nach ' + Math.floor(S.t / 60) + ':' + String(Math.floor(S.t % 60)).padStart(2, '0') + ' · Kasse ' + Math.round(S.money / 100) + ' € · Ideen ' + S.hof.id + ' · Haufen ' + P.buf.length); }
    }
    return { log: [...log], fn: S.hof.fn, need: G.hofNeed(), jam: M.map(b => b.k + ' ' + b.made).join(', '), over: S.hof.over, lost: S.hof.lost };
  }, [+arg('greifer', 3), +arg('minutes', 240)]);
  console.log(out.log.join('\n')); console.log(JSON.stringify({ ...out, log: 0 })); if (err.length) console.log('FEHLER', err.join(' | '));
  await browser.close(); server.close(); process.exit(out.fn >= 2 && !err.length ? 0 : 1);
})();
