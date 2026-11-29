// Zeichnet die Icons fuer Linkvorschau und Homescreen mit den Sprite-Routinen des Spiels (itemShape aus js/grafik.js)
// und legt sie als PNG nach assets/icons/. Aufruf: node tests/tools/make-icons.mjs [motiv] [--sheet datei.png]
// Motive: dose, beutel, kasten. Mit --sheet entsteht statt der Icons ein Vergleichsblatt aller Motive.
import { createRequire } from 'module'; import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url), { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
await new Promise(ok => srv.listen(0, ok)); const port = srv.address().port;
const args = process.argv.slice(2), si = args.indexOf('--sheet'), sheet = si >= 0 ? args[si + 1] : null, motif = args.find((a, i) => !a.startsWith('--') && i !== si + 1) || 'dose';
const b = await chromium.launch(), p = await b.newPage(); await p.goto(`http://localhost:${port}/index.html`); await p.waitForFunction(() => window.__G);
// In der Seite: icon(motiv, groesse, inhalt) liefert ein Canvas. inhalt ist der Anteil der Kante, den das Motiv samt Wiese fuellt (maskable 0.8, Apple 0.9).
await p.evaluate(async () => {
  const { itemShape, lg } = await import('./js/grafik.js');
  const MOT = {
    dose: g => { g.rotate(-0.5); g.scale(1.55, 1.55); itemShape(g, 0, 0); },
    kasten: g => { g.rotate(-0.2); g.scale(1.18, 1.18); itemShape(g, 6, 0); },
    beutel: g => { // Pfandbeutel wie die Tuete der Spielfigur: blau, prall, oben schauen Dose und Flasche heraus
      g.translate(0, -1.2); g.scale(0.86, 0.86);
      g.save(); g.translate(-3.5, -7.5); g.rotate(-1.15); g.scale(0.82, 0.82); itemShape(g, 0, 2); g.restore();
      g.save(); g.translate(4, -8); g.rotate(-1.9); g.scale(0.8, 0.8); itemShape(g, 2, 0); g.restore();
      g.beginPath(); g.moveTo(-6.5, -5.5); g.bezierCurveTo(-13, -1, -12.5, 10.5, -5, 11); g.lineTo(5, 11); g.bezierCurveTo(12.5, 10.5, 13, -1, 6.5, -5.5); g.quadraticCurveTo(0, -3.2, -6.5, -5.5); g.closePath();
      g.fillStyle = lg(g, -9, -6, 9, 11, ['#5b9cf0', '#2a6fd6', '#164a9a']); g.fill(); g.strokeStyle = '#123a7a'; g.lineWidth = 0.8; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-7.6, -1); g.quadraticCurveTo(-9.6, 4, -6.4, 8.2); g.stroke();
      g.strokeStyle = '#ffd23e'; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6.3, -4.6); g.quadraticCurveTo(0, -2.2, 6.3, -4.6); g.stroke(); } };
  window.icon = (m, S, k) => { const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), R = S / 2 * k;
    g.fillStyle = '#161b1a'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2);
    const gr = g.createRadialGradient(-R * 0.3, -R * 0.35, R * 0.1, 0, 0, R * 0.95); gr.addColorStop(0, '#9be28a'); gr.addColorStop(0.6, '#57d06a'); gr.addColorStop(1, '#2f8f45');
    g.beginPath(); g.arc(0, 0, R * 0.93, 0, 6.3); g.fillStyle = gr; g.fill(); g.lineWidth = R * 0.05; g.strokeStyle = '#ffd23e'; g.stroke();
    const u = R / 16.5; g.scale(u, u); // eine Sprite-Einheit
    g.save(); g.translate(1.2, 1.8); g.fillStyle = 'rgba(15,40,12,.3)'; g.beginPath(); g.ellipse(0, m === 'beutel' ? 7.2 : 4, m === 'dose' ? 11 : m === 'beutel' ? 9.5 : 12, m === 'dose' ? 8 : 6, m === 'dose' ? -0.5 : 0, 0, 6.3); g.fill(); g.restore();
    g.save(); MOT[m](g); g.restore(); return c; };
  window.MOTS = Object.keys(MOT);
});
if (sheet) {
  await p.evaluate(() => { const S = [512, 180, 64, 32], c = document.createElement('canvas'); c.width = 3 * 560 + 40; c.height = 880; const g = c.getContext('2d'); g.fillStyle = '#2b3336'; g.fillRect(0, 0, c.width, c.height); g.font = '600 26px sans-serif'; g.fillStyle = '#fff';
    MOTS.forEach((m, i) => { const x = 40 + i * 560; g.fillText((i + 1) + ': ' + m, x, 44); g.drawImage(icon(m, 512, 0.9), x, 64); let xx = x; for (const s of [180, 64, 32]) { g.drawImage(icon(m, s * 4, 0.9), xx, 610, s, s); xx += s + 24; } g.save(); g.beginPath(); g.arc(x + 420, 700, 90, 0, 6.3); g.clip(); g.drawImage(icon(m, 512, 0.8), x + 330, 610, 180, 180); g.restore(); });
    g.font = '18px sans-serif'; g.fillStyle = '#b8c2c6'; g.fillText('oben 512 px, unten 180, 64 und 32 px in Originalgroesse, rechts rund beschnitten wie auf Android', 40, 850); c.id = 'sheet'; document.body.appendChild(c); window.SHEET = c.toDataURL('image/png'); });
  fs.writeFileSync(sheet, Buffer.from((await p.evaluate(() => SHEET)).split(',')[1], 'base64')); console.log('Vergleichsblatt:', sheet);
} else {
  const dir = path.join(ROOT, 'assets', 'icons'); fs.mkdirSync(dir, { recursive: true });
  for (const [name, S, k] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['icon-maskable-192', 192, 0.8], ['icon-maskable-512', 512, 0.8], ['apple-touch-icon', 180, 0.9]]) {
    const d = await p.evaluate(([m, S, k]) => icon(m, S, k).toDataURL('image/png'), [motif, S, k]); fs.writeFileSync(path.join(dir, name + '.png'), Buffer.from(d.split(',')[1], 'base64')); console.log(name + '.png', S); }
}
await b.close(); srv.close();
