// Alle Pruefungen zugleich: Rauchtest (smoke.js), Wertstoffhof und Saison (hof.js), Kombinationen (kombi.js). Vor jedem Commit an Spielcode ausfuehren.
const { spawn } = require('child_process'); const path = require('path');
const T = ['smoke.js', 'hof.js', 'kombi.js'];
Promise.all(T.map(f => new Promise(r => { const t = Date.now(), p = spawn('node', [path.join(__dirname, f)]); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', c => r([f, c, o, Math.round((Date.now() - t) / 1000)])); }))).then(R => {
  let bad = 0; for (const [f, c, o, s] of R) { const n = (o.match(/^OK/gm) || []).length; console.log(f + ': ' + (c ? 'FEHLER' : 'gut') + ', ' + n + ' OK, ' + s + ' s'); for (const l of o.split('\n')) if (c && l && !/^OK/.test(l)) console.log('  ' + l.slice(0, 1500)); if (c) bad++; }
  process.exit(bad ? 1 : 0); });
