// Rauchtest: startet das Spiel im Headless-Browser und prueft es ueber den Testzugang __G.
// Aufruf: node tests/smoke.js   (braucht Playwright mit Chromium)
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
  const server = await serve();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`);
  await page.waitForFunction(() => window.__G && window.__G.st, null, { timeout: 10000 });

  const r = await page.evaluate(() => {
    const G = window.__G;
    const sum = () => G.st.left.reduce((a, b) => a + b, 0);
    const out = { total: G.st.total, leftStart: sum(), map: [G.MW, G.MH, G.T] };
    G.step(30);
    out.tAfterStep = G.st.t;
    out.leftAfterIdle = sum();

    // Kleine Anlage im Hof: Sammelstation, drei Felder Band nach links in die Annahme.
    G.st.money = 100000;
    G.st.ph = 6; // alle Bauteile frei, die Freischaltung prueft der dritte Durchgang
    out.station = !!G.build('station', 6, 25);
    out.belts = [[5, 25, 2], [4, 25, 2], [3, 25, 2]].every(b => G.setBelt(...b));
    out.blockedBuild = G.build('pd', 0, 0) === null && G.setBelt(-1, 5, 0) === false;
    const before = sum();
    G.step(300);
    out.collected = before - sum();
    out.earned = G.st.earned;
    out.soldRaw = G.st.sold.slice(0, 4).reduce((a, b) => a + b, 0);

    // Abriss erstattet voll.
    const m0 = G.st.money;
    G.demolish(3, 25);
    out.refund = G.st.money - m0;

    // Rueckgaengig: Bau, Abriss und Versetzen lassen sich zuruecknehmen, das Geld stimmt danach wieder.
    const cell = (x, y) => G.grid[y * G.MW + x];
    const m1 = G.st.money;
    const press = G.build('pd', 4, 22);
    out.undoBuild = !!press && G.st.money === m1 - 4000 && G.undo() && cell(4, 22) === null && G.st.money === m1;
    const st2 = G.blds.find(b => b.k === 'station');
    G.demolish(st2.x, st2.y);
    const gone = cell(6, 25) === null;
    out.undoDemolish = gone && G.undo() && cell(6, 25) === st2 && cell(7, 26) === st2 && G.st.money === m1;
    out.move = G.moveTo(st2, 6, 22) && cell(6, 22) === st2 && cell(7, 23) === st2 && cell(6, 25) === null && G.st.money === m1;
    out.moveBlocked = G.moveTo(st2, 1, 25) === false && st2.x === 6 && st2.y === 22;
    out.undoMove = G.undo() && st2.x === 6 && st2.y === 25 && cell(6, 22) === null;

    // Stauanzeige: Presse ohne Ausgang meldet sich, mit Ausgangsband nicht mehr.
    const pd = G.build('pd', 4, 22);
    out.jamIdle = G.jam(pd) === '';
    pd.out = 2;
    out.jamNoOut = G.jam(pd).startsWith('Kein Ausgang');
    G.setBelt(6, 22, 0);
    out.jamBlocked = G.jam(pd) === 'Stau am Ausgang';
    pd.out = 0;
    out.jamClear = G.jam(pd) === '';

    // Bandplaner: Vorschlag von Gebaeude zu Gebaeude, rechtwinklig angeschlossen, ein Rueckgaengig-Schritt.
    while (G.undo()) {}
    G.st.money = 100000;
    const sA = G.build('station', 3, 22);
    const pB = G.build('pd', 6, 29);
    const plan = G.planBelt(sA.x, sA.y, pB.x, pB.y);
    const path = plan ? plan.path : [];
    const adj = (t, b) => { const nx = t.x + [1, 0, -1, 0][t.d], ny = t.y + [0, 1, 0, -1][t.d]; return nx >= b.x && nx < b.x + b.w && ny >= b.y && ny < b.y + b.h; };
    const away = (t, b) => { const px = t.x - [1, 0, -1, 0][t.d], py = t.y - [0, 1, 0, -1][t.d]; return px >= b.x && px < b.x + b.w && py >= b.y && py < b.y + b.h; };
    out.planFound = path.length > 0;
    out.planChain = path.every((t, i) => i === path.length - 1 || (t.x + [1, 0, -1, 0][t.d] === path[i + 1].x && t.y + [0, 1, 0, -1][t.d] === path[i + 1].y));
    out.planEnds = path.length > 0 && away(path[0], sA) && adj(path[path.length - 1], pB);
    out.planLen = path.length;
    const turns = path.filter((t, i) => i > 0 && t.d !== path[i - 1].d).length;
    out.planTurns = turns;
    const m2 = G.st.money;
    out.planBuilt = !!plan && G.buildPlan(plan) === 'ok' && G.belts.length === path.length && G.st.money === m2 - plan.cost;
    sA.buf.push(0, 0, 0); // drei Dosen zuerst, sonst haengt es davon ab, was die Sammler als Erstes bringen
    G.step(240);
    out.planFlows = Object.values(pB.buf).some(v => v > 0) || pB.made > 0;
    out.planUndo = G.undo() && G.belts.length === 0 && G.st.money === m2;
    out.planFrontal = (() => { G.setBelt(10, 24, 0); const q = G.planBelt(13, 24, 10, 24); return !q || !(q.path[q.path.length - 1].d === 2 && q.path[q.path.length - 1].y === 24 && q.path[q.path.length - 1].x === 11); })();

    // Kreuzung: zwei Linien queren sich, ohne sich zu mischen.
    while (G.undo()) {}
    G.st.money = 100000;
    const yard = [];
    for (let x = 3; x <= 8; x++) yard.push([x, 23, 0]);          // waagerecht nach rechts, y=23
    yard.forEach(b => G.setBelt(...b));
    for (let y = 22; y <= 24; y++) if (y !== 23) G.setBelt(5, y, 1); // senkrecht nach unten, x=5, Luecke bei y=23
    const mBefore = G.st.money;
    const cx = G.build('cross', 5, 23);                           // belegt: dort liegt schon Band
    out.crossNeedsFree = cx === null;
    G.demolish(5, 23);
    const cr = G.build('cross', 5, 23);
    out.crossBuilt = !!cr && G.st.money === mBefore + 50 - 400;
    G.tryPush(3, 23, 0, 0); G.tryPush(5, 22, 1, 1);               // Dose von links, PET von oben
    G.step(4);
    const at = (x, y) => { const o = G.grid[y * G.MW + x]; return o && o.k === 'belt' ? o.item : -2; };
    out.crossKeepsLines = at(8, 23) === 0 && at(5, 24) === 1;
    out.crossJam = G.jam(cr) === '';
    // Planer: quert das gerade Band bei eingeschaltetem Kreuzen, sonst nicht.
    G.belts.filter(t => t.item >= 0).forEach(t => { t.item = -1; });
    for (let y = 25; y <= 30; y++) G.setBelt(6, y, 1);            // Band quer durch den Hof, x=6, nach unten
    G.ui.planCross = true;
    const pc = G.planBelt(5, 28, 8, 28);
    out.planCrosses = !!pc && pc.crosses === 1 && pc.path.some(t => t.cross && t.x === 6 && t.y === 28) && pc.cost === 3 * 50 + 350;
    G.ui.planCross = false;
    const pn = G.planBelt(5, 28, 8, 28);
    out.planNoCross = !pn || pn.crosses === 0;
    G.ui.planCross = true;
    const m4 = G.st.money, nb = G.belts.length;
    out.planCrossBuilt = !!pc && G.buildPlan(pc) === 'ok' && G.grid[28 * G.MW + 6].k === 'cross' && G.st.money === m4 - pc.cost;
    G.tryPush(6, 25, 2, 1); G.tryPush(5, 28, 0, 0);
    G.step(6);
    out.planCrossFlows = at(6, 30) === 2 && at(8, 28) === 0;
    G.belts.filter(t => t.item >= 0).forEach(t => { t.item = -1; });
    out.planCrossUndo = G.undo() && G.grid[28 * G.MW + 6].k === 'belt' && G.belts.length === nb && G.st.money === m4;
    // Ein Bandfeld mit seitlichem Zulauf laesst sich nicht queren.
    G.setBelt(7, 29, 2);
    const pk = G.planBelt(5, 29, 8, 29);
    out.planNoCorner = !pk || !pk.path.some(t => t.cross && t.x === 6 && t.y === 29);

    // Baender ruecken dicht auf, egal in welcher Reihenfolge sie gebaut wurden.
    const dense = (rev) => {
      while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
      G.st.player.bag.length = 0;
      const tiles = [[8, 26, 2], [7, 26, 2], [6, 26, 2], [5, 26, 2], [4, 26, 2], [3, 26, 2]];
      if (rev) tiles.reverse();
      tiles.forEach(t => G.setBelt(...t));
      let occ = 0, n = 0;
      for (let i = 0; i < 600; i++) { G.tryPush(8, 26, 4, 2); G.step(1 / 60); if (i > 300) { occ += G.belts.filter(t => t.item >= 0).length; n++; } }
      return occ / n;
    };
    const dA = dense(false), dB = dense(true);
    out.beltDense = dA > 5.9 && dB > 5.9 && Math.abs(dA - dB) < 0.01;
    out.beltDenseDetail = dA.toFixed(2) + '/' + dB.toFixed(2);

    // Reissverschluss: Muendet ein Band seitlich in ein volles Band, kommen beide abwechselnd dran.
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    [[8, 26, 2], [7, 26, 2], [6, 26, 2], [5, 26, 2], [4, 26, 2], [3, 26, 2], [6, 28, 3], [6, 27, 3]].forEach(t => G.setBelt(...t));
    let zA = 0, zB = 0;
    for (let i = 0; i < 1800; i++) { const a = G.tryPush(8, 26, 0, 2), b = G.tryPush(6, 28, 1, 3); if (i > 600) { if (a) zA++; if (b) zB++; } G.step(1 / 60); }
    out.zipper = zA > 5 && zB > 5 && zA / zB > 0.6 && zA / zB < 1.7;
    out.zipperDetail = zA + '/' + zB;
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    G.st.player.bag.length = 0; G.AUTO.q.length = 0;
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    G.st.player.bag.length = 0;

    // Zelte abbauen: kostet 5 Euro, gibt die Felder frei, Rueckgaengig stellt das Zelt wieder her.
    let tent = -1;
    for (let i = 0; i < G.MW * G.MH && tent < 0; i++) if (G.blocked[i]) tent = i;
    const tx = tent % G.MW, ty = (tent / G.MW) | 0;
    const blockedCount = () => G.blocked.reduce((a, b) => a + b, 0);
    const b0 = blockedCount(), m3 = G.st.money;
    G.demolish(tx, ty, true);
    out.tentDragSafe = blockedCount() === b0 && G.st.money === m3;
    G.demolish(tx, ty);
    out.tentRemoved = G.blocked[tent] === 0 && blockedCount() < b0 && G.st.money === m3 - 500;
    out.tentUndo = G.undo() && blockedCount() === b0 && G.st.money === m3;
    G.st.money = 100;
    G.demolish(tx, ty);
    out.tentNoMoney = blockedCount() === b0 && G.st.money === 100;
    G.st.money = 100000;

    G.clear(0, 0, G.MW - 1, G.MH - 1);
    out.leftAfterClear = sum();
    return out;
  });
  // Zweiter Durchgang: Spielstand. Anlage mit Ware an allen Stellen aufbauen, speichern, neu laden, vergleichen.
  // Eigener Browser-Kontext: Beim Verlassen der Seite speichert das Spiel, der erste Durchgang endet mit leerer Wiese.
  const url = page.url();
  await page.close();
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  // Ohne Bildschleife laeuft das Spiel nur ueber __G.step weiter. Sonst vergeht zwischen Speichern und Vergleich echte Zeit.
  await ctx2.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  const page2 = await ctx2.newPage();
  page2.on('pageerror', e => errors.push(e.message));
  page2.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page2.goto(url);
  await page2.waitForFunction(() => window.__G && window.__G.st, null, { timeout: 10000 });
  const carried = () => page2.evaluate(() => {
    const G = window.__G;
    return JSON.stringify({
      belts: G.belts.map(t => [t.x, t.y, t.dir, t.item, Math.round(t.prog * 1000)]),
      blds: G.blds.filter(b => b.k !== 'auto').map(b => [b.k, b.x, b.y, b.item, b.it, b.buf, b.out, b.made, b.t == null ? null : Math.round(b.t * 1000), b.filter, b.dir]),
      auto: [G.AUTO.q, Math.round(G.AUTO.acc * 1000)], bag: G.st.player.bag, money: G.st.money, left: G.st.left,
    });
  });
  const s1 = await page2.evaluate(() => {
    const G = window.__G, o = {};
    G.st.money = 100000;
    for (let x = 3; x <= 8; x++) G.setBelt(x, 23, 0);
    G.crossOver(5, 23);
    G.setRot(1); G.build('sort', 4, 28); G.build('split', 6, 28);
    const pd = G.build('pd', 4, 30) || G.build('pd', 5, 29);
    for (let x = 3; x <= 7; x++) G.setBelt(x, 26, 2);            // laeuft nach links in die Annahme
    G.tryPush(3, 23, 0, 0); G.tryPush(4, 28, 1, 0); G.tryPush(6, 28, 2, 0);
    for (let i = 0; i < 14; i++) G.tryPush(pd.x, pd.y, 0, 0);
    G.tryPush(7, 26, 0, 2); G.step(0.4); G.tryPush(7, 26, 1, 2); G.step(0.4); G.tryPush(7, 26, 2, 2);
    G.step(1.3);
    // Abriss ohne Verlust: Band mit Stueck abreissen, das Stueck landet in der Tuete, Rueckgaengig bringt ein leeres Band.
    const loaded = G.belts.find(t => t.item >= 0 && t.y === 26);
    o.hadLoaded = !!loaded;
    const bag0 = G.st.player.bag.length, lx = loaded.x, ly = loaded.y, kind = loaded.item;
    G.demolish(lx, ly);
    o.toBag = G.st.player.bag.length === bag0 + 1 && G.st.player.bag[bag0] === kind;
    G.undo();
    const back = G.grid[ly * G.MW + lx];
    o.restoredEmpty = !!back && back.k === 'belt' && back.item === -1;
    o.pdRunning = pd.t >= 0 || pd.out > 0;
    G.tryPush(3, 23, 1, 0); G.step(0.1);                          // ein Stueck mitten auf dem Band
    G.save();
    return o;
  });
  const before = await carried();
  await page2.reload();
  await page2.waitForFunction(() => window.__G && window.__G.st, null, { timeout: 10000 });
  const after = await carried();
  const parts = JSON.parse(before);
  const onBelts = parts.belts.filter(t => t[3] >= 0).length;
  const inSmall = parts.blds.filter(b => (b[3] != null && b[3] >= 0) || (b[4] && b[4].some(v => v >= 0))).length;

  // Versionsnummer: index.html und konstanten.js muessen zusammenpassen, jedes Modul steht in der Importtabelle.
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const version = (fs.readFileSync(path.join(ROOT, 'js', 'konstanten.js'), 'utf8').match(/const VERSION=(\d+)/) || [])[1];
  const mods = fs.readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js'));
  // Linkvorschau: Jede im Seitenkopf und im Manifest genannte Datei muss im Repo liegen, die Beschreibung an beiden Stellen gleich sein.
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8')), linkFiles = [...html.matchAll(/<link rel="(?:manifest|icon|apple-touch-icon)" href="([^"]+)"/g)].map(m => m[1]).concat(man.icons.map(i => i.src));
  const linkMissing = linkFiles.filter(f => !fs.existsSync(path.join(ROOT, f))), previewOk = linkFiles.length === 7 && !linkMissing.length && html.includes(`<meta name="description" content="${man.description}">`);
  const versionOk = !!version && html.includes(`src="js/eingabe.js?v=${version}"`) && mods.every(m => html.includes(`"./js/${m}":"./js/${m}?v=${version}"`)) && (html.match(/\?v=/g) || []).length === mods.length + 1;

  // Dritter Durchgang: Ziele, Freischaltungen, neue Verbesserungen, Wege um Zelte (M3).
  const ctx3 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await ctx3.addInitScript(() => { window.requestAnimationFrame = () => 0; });
  const page3 = await ctx3.newPage();
  page3.on('pageerror', e => errors.push(e.message));
  await page3.goto(url);
  await page3.waitForFunction(() => window.__G && window.__G.st, null, { timeout: 10000 });
  const m3 = await page3.evaluate(async () => {
    const G = window.__G, o = {};
    o.startLocked = G.st.ph === 0 && !G.isOpen('belt') && !G.isOpen('pd') && G.isOpen('walk') && G.isOpen('demo');
    G.st.earned = 600; G.step(0.1);
    o.goal1 = G.st.ph === 1 && G.isOpen('belt') && G.isOpen('station') && !G.isOpen('sort') && !!G.ui.toast;
    G.st.viaBelt = 40; G.step(0.1); o.goal2 = G.st.ph === 2 && G.isOpen('sort') && G.isOpen('pd') && !G.isOpen('pp');
    G.st.sold[4] = 3; G.st.sold[5] = 3; G.st.sold[6] = 3; G.st.sold[7] = 1; G.step(0.1);
    o.goalPal = G.st.ph === 6;
    G.st.sold[7] = 20; G.step(0.1);
    o.goalAll = o.goalPal && G.st.ph === 7 && G.isOpen('pal');
    G.st.money = 1e7;

    // Wege um Zelte: Die Spielfigur betritt auf dem Weg hinter ein Zelt kein gesperrtes Feld.
    const B = (x, y) => G.blocked[y * G.MW + x];
    let t = null;
    for (let y = 3; y < G.MH - 3 && !t; y++) for (let x = 12; x < G.MW - 4 && !t; x++) if (B(x, y) && !B(x - 2, y) && !B(x + 3, y) && !B(x - 3, y)) t = [x, y];
    const ax = (t[0] - 2) * 32 + 16, ay = t[1] * 32 + 16, bx = (t[0] + 3) * 32 + 16;
    o.losBlocked = !G.los(ax, ay, bx, ay);
    const pts = G.findPath(ax, ay, bx, ay);
    o.pathFree = pts.length > 1 && pts.every(q => !B((q.x / 32) | 0, (q.y / 32) | 0));
    const pl = G.st.player; pl.x = ax; pl.y = ay; pl.tx = bx; pl.ty = ay; pl.path = null;
    let inTent = 0, steps = 0;
    while (Math.hypot(pl.x - bx, pl.y - ay) > 4 && steps++ < 1800) { G.step(1 / 60); if (B((pl.x / 32) | 0, (pl.y / 32) | 0)) inTent++; }
    o.walkAround = inTent === 0 && steps < 1800;
    o.walkDetail = inTent + ' Schritte im Zelt, ' + steps + ' Schritte';

    // Station: leerer Umkreis meldet sich, die Verbesserung vergroessert ihn.
    G.clear(20, 18, 23, 21);
    let st0 = null, sx, sy;
    for (let y = 18; y < 21 && !st0; y++) for (let x = 20; x < 23 && !st0; x++) { st0 = G.build('station', x, y); sx = x; sy = y; }
    o.stationBuilt = !!st0;
    G.step(3); o.noWarnBusy = G.jam(st0) === '';
    for (let y = 0; y < G.MH; y++) for (let x = 0; x < G.MW; x++) if (Math.hypot(x - sx - 1, y - sy - 1) < 9.6) G.clear(x, y, x, y);
    for (let i = 0; i < 40; i++) { G.step(1); st0.buf.length = 0; }
    o.warnEmpty = st0.empty && G.jam(st0).includes('Umkreis leer');
    G.st.up.range = 2; G.step(6); st0.buf.length = 0;
    o.rangeHelps = !st0.empty && G.jam(st0) !== 'Umkreis leer: versetzen';
    G.demolish(sx, sy);

    // Schnellere Baender: Stufe 2 traegt doppelt so viel.
    const rate = lvl => { G.st.up.belt = lvl; while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
      for (let x = 8; x >= 4; x--) G.setBelt(x, 30, 2);
      const end = G.belts[G.belts.length - 1]; let c = 0, acc = 0;
      for (let i = 0; i < 1500; i++) { acc = Math.min(1, acc + (3 + 1.5 * lvl) / 60); if (acc >= 0.999999 && G.tryPush(8, 30, 0, 2)) acc -= 1; G.step(1 / 60); if (end.item >= 0) { end.item = -1; if (i >= 300) c++; } }
      return c / 20; };
    const r0 = rate(0), r2 = rate(2);
    o.beltFast = r0 > 2.95 && r0 < 3.05 && r2 > 5.9 && r2 < 6.1; o.beltDetail = r0.toFixed(2) + '/' + r2.toFixed(2);
    // Jede weitere Maschine derselben Art kostet das Anderthalbfache, der Abriss erstattet den gezahlten Preis.
    { const m1 = G.st.money, a = G.build('pd', 30, 30) || (G.clear(30, 30, 33, 31), G.build('pd', 30, 30)), m2 = G.st.money; G.clear(32, 30, 33, 31); const b = G.build('pd', 32, 30), m3 = G.st.money;
      const n = G.blds.filter(q => q.k === 'pd').length; o.priceUp = !!a && !!b && (m2 - m3) === Math.round((m1 - m2) * 1.2 / 10) * 10 && m1 - m2 >= 4000; G.demolish(32, 30); o.priceRefund = G.st.money === m2; G.demolish(30, 30); o.priceDetail = [m1 - m2, m2 - m3, n].join('/'); }
    G.st.up.belt = 0;

    // Sortierer direkt auf ein Band setzen: Band wird erstattet, das Stueck darauf bleibt, ein Rueckgaengig-Schritt.
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    for (let x = 4; x <= 8; x++) G.setBelt(x, 30, 2);
    G.tryPush(6, 30, 1, 2); const ms = G.st.money, nb = G.belts.length; G.setRot(3);
    const sw = G.beltSwap('sort', 6, 30);
    o.swapOk = !!sw && sw.k === 'sort' && sw.item === 1 && sw.dir === 3 && G.st.money === ms - 450 && G.belts.length === nb - 1;
    G.undo(); o.swapUndo = G.belts.length === nb && G.st.money === ms && G.grid[30 * G.MW + 6].k === 'belt';
    o.swapNeedsBelt = G.beltSwap('split', 20, 40) === null;

    // Zwei Sortierer uebereinander, ein Querband muendet seitlich in den oberen: Nichts darf im unteren stranden.
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    { G.setRot(2); const gs = G.build('sort', 6, 30), ks = G.build('sort', 6, 29); gs.filter = 2; ks.filter = 3;
      G.setBelt(6, 31, 3); G.setBelt(6, 28, 3); G.setBelt(6, 27, 3); for (const y of [29, 30]) { G.setBelt(5, y, 2); G.setBelt(4, y, 2); G.setBelt(7, y, 2); G.setBelt(8, y, 2); }
      const top = G.grid[27 * G.MW + 6]; let got = 0;
      for (let i = 0; i < 6; i++) { G.tryPush(8, 29, 0, 2); for (let k = 0; k < 120; k++) { G.step(1 / 60); if (top.item >= 0 && top.prog >= 1) { top.item = -1; got++; } } }
      o.sortSide = got === 6 && gs.item < 0 && ks.item < 0 && !G.jam(gs);
      gs.item = 0; gs.from = 1; gs.wait = 0; for (let k = 0; k < 360; k++) { G.step(1 / 60); if (top.item >= 0 && top.prog >= 1) { top.item = -1; got++; } }
      o.sortRescue = gs.item < 0 && got === 7; o.sortDetail = got + '/' + gs.item + '/' + ks.item;
      G.demolish(6, 30); G.demolish(6, 29); G.st.player.bag.length = 0; }
    // Sortierer auf Ballen: holt Dosenballen aus einem gemischten Band, der Rest laeuft weiter.
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    { G.setRot(1); for (let x = 8; x >= 4; x--) G.setBelt(x, 30, 2); const sb = G.beltSwap('sort', 6, 30); sb.filter = 4; G.setBelt(6, 31, 1);
      G.tryPush(8, 30, 4, 2); G.step(1); G.tryPush(8, 30, 0, 2); G.step(4); const at = (x, y) => { const q = G.grid[y * G.MW + x]; return q && q.k === 'belt' ? q.item : -2; };
      o.sortBale = at(6, 31) === 4 && at(4, 30) === 0; o.sortBaleDetail = at(6, 31) + '/' + at(4, 30); G.demolish(6, 30); G.st.player.bag.length = 0; }
    // Doppelband: traegt bei gleichem Tempo das Doppelte, zwei Zulaeufe laufen beide voll weiter. Abriss und Rueckgaengig erstatten.
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    { for (let x = 8; x >= 4; x--) G.setBelt(x, 30, 2); G.setBelt(7, 29, 1); G.setBelt(7, 28, 1);
      const end = G.grid[30 * G.MW + 4], run = () => { let c = 0, a1 = 0, a2 = 0; for (let i = 0; i < 1500; i++) { a1 = Math.min(1, a1 + 0.05); a2 = Math.min(1, a2 + 0.05);
        if (a1 >= 0.999999 && G.tryPush(8, 30, 0, 2)) a1 -= 1; if (a2 >= 0.999999 && G.tryPush(7, 28, 1, 1)) a2 -= 1; G.step(1 / 60);
        for (const l of [end, end.b]) if (l && l.item >= 0 && l.prog >= 1) { l.item = -1; if (i >= 300) c++; } } return c / 20; };
      const single = run(); G.belts.forEach(t => { t.item = -1; });
      const m0 = G.st.money; for (let x = 7; x >= 4; x--) G.widen(x, 30); const paid = m0 - G.st.money;
      const dbl = run(); o.wideRate = single > 2.9 && single < 3.1 && dbl > 5.8 && dbl < 6.1; o.wideDetail = single.toFixed(2) + '/' + dbl.toFixed(2) + '/' + paid;
      G.save(); const sv = JSON.parse(localStorage.getItem('montagmorgen2-v1')); o.wideSaved = sv.belts.filter(t => t[6]).length === 4;
      G.belts.forEach(t => { t.item = -1; if (t.b) t.b.item = -1; }); const m1 = G.st.money; G.demolish(4, 30); const refund = G.st.money - m1; G.undo();
      o.wideMoney = paid === 400 && refund === 150 && !!G.grid[30 * G.MW + 4] && !!G.grid[30 * G.MW + 4].b && G.widen(20, 40) === false; o.wideDetail += '/' + refund; }
    // Kreuzung zwischen zwei Sortierern: Die Linie laeuft durch, das querende Band auch.
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    { G.setRot(1); const s1 = G.build('sort', 7, 29), s2 = G.build('sort', 5, 29); s1.filter = 3; s2.filter = 1; G.setBelt(9, 29, 2); G.setBelt(8, 29, 2); G.setBelt(6, 29, 2); G.setBelt(4, 29, 2); G.setBelt(3, 29, 2);
      G.setBelt(6, 28, 1); G.setBelt(6, 30, 1); G.setBelt(6, 31, 1); G.setBelt(5, 30, 1); G.setBelt(5, 31, 1);
      const cx = G.crossOver(6, 29); G.tryPush(9, 29, 0, 2); G.step(1.5); G.tryPush(9, 29, 1, 2); G.tryPush(6, 28, 2, 1); G.step(6);
      const at = (x, y) => { const q = G.grid[y * G.MW + x]; return q && q.k === 'belt' ? q.item : -2; };
      o.crossBetween = !!cx && at(3, 29) === 0 && at(5, 31) === 1 && at(6, 31) === 2 && !G.jam(s1) && !G.jam(s2); o.crossBetweenDetail = [!!cx, at(3, 29), at(5, 31), at(6, 31), s1.item, s2.item].join('/');
      G.demolish(7, 29); G.demolish(5, 29); G.demolish(6, 29); G.st.player.bag.length = 0; }
    // Kurve am Sortierer: ohne geraden Ausgang geht der Rest auf ein Band daneben, das quer wegfuehrt. Mit geradem Ausgang nicht.
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    { G.setRot(3); const sb = G.build('sort', 6, 29); sb.filter = 1; G.setBelt(8, 29, 2); G.setBelt(7, 29, 2); G.setBelt(6, 30, 2); G.setBelt(5, 30, 2); G.setBelt(4, 30, 2);
      G.tryPush(8, 29, 0, 2); G.step(4); const at = (x, y) => { const q = G.grid[y * G.MW + x]; return q && q.k === 'belt' ? q.item : -2; };
      G.planBelt(4, 32, 6, 32); // rechnet die Zulaeufe neu, sonst macht das erst das naechste Bild
      o.sortCurve = sb.item < 0 && at(4, 30) === 0 && !G.jam(sb) && G.grid[30 * G.MW + 6].feed.includes(1);
      G.grid[30 * G.MW + 4].item = -1; G.setBelt(5, 29, 2); G.setBelt(4, 29, 2); G.tryPush(8, 29, 0, 2); G.step(4);
      o.sortStraight = at(4, 29) === 0 && at(4, 30) === -1; o.curveDetail = [sb.item, at(4, 30), at(4, 29)].join('/');
      G.demolish(6, 29); G.st.player.bag.length = 0; }

    // Spielende: Wiese leer, aber Reste haengen in der Anlage. Das Spiel endet trotzdem und schreibt sie gut.
    while (G.belts.length) G.demolish(G.belts[0].x, G.belts[0].y);
    G.st.player.bag.length = 0; G.AUTO.q.length = 0;
    const pd = G.build('pd', 6, 28); G.setBelt(5, 28, 0); G.setBelt(4, 28, 0);
    for (let i = 0; i < 5; i++) { G.tryPush(4, 28, 0, 0); G.step(1); }
    G.tryPush(4, 28, 2, 0); G.step(2); // eine Glasflasche bleibt vor der Presse liegen
    o.notDoneYet = !G.st.done;
    G.clear(0, 0, G.MW - 1, G.MH - 1);
    G.tryPush(4, 28, 1, 0); G.step(0.5); // noch in Bewegung: das Ende wartet drei ruhige Sekunden ab
    G.step(6); o.tentsHold = !G.st.done && G.st.tl > 200; // E-019: solange Zelte stehen, endet die Partie nicht
    const standing = G.foot.filter(f => !f.o.gone); standing.forEach(f => { f.o.gone = true; });
    G.ui.busyT = G.st.t; const m0 = G.st.money; G.step(2); o.waitsBeforeEnd = !G.st.done; G.step(4);
    o.endsWithRest = G.st.done && !!G.st.rest && G.st.rest.n === 7 && G.st.rest.v === 5 * 25 + 8 + 25 && G.st.money - m0 === 158 && pd.buf[0] === 0;
    o.endDetail = JSON.stringify(G.st.rest) + ' ' + (G.st.money - m0);
    G.st.done = false; standing.forEach(f => { f.o.gone = false; }); // der Rest des Durchgangs prueft nur noch den Spielstand

    // Zelte als Sperrmuell (E-019): Der Abbautrupp zerlegt Zelte, die Pressen machen Ballen, die Annahme zahlt sie sofort.
    { const m1 = G.st.money; G.st.money = 1e7; const f0 = G.foot.filter(f => !f.o.gone && f.x > 900)[0], fx = f0.x / G.T | 0, fy = f0.y / G.T | 0; let ab = null;
      for (let r = 2; r < 9 && !ab; r++) for (let dy = -r; dy <= r && !ab; dy++) for (let dx = -r; dx <= r && !ab; dx++) { const x = fx + dx, y = fy + dy; let ok = x > 12 && y > 1 && x < G.MW - 3 && y < G.MH - 3; for (let j = 0; j < 2 && ok; j++) for (let i = 0; i < 2; i++) if (G.grid[(y + j) * G.MW + x + i] || G.blocked[(y + j) * G.MW + x + i]) ok = false; if (ok) ab = G.build('ab', x, y); }
      const price2 = G.st.money; G.build('ab', 40, 2) ; const p2 = price2 - G.st.money; if (G.grid[2 * G.MW + 40]) G.demolish(40, 2);
      G.step(0.1); const t0 = G.st.tl; G.step(40); const kinds = new Set(ab.buf); o.crewWorks = G.st.tl < t0 && ab.buf.length > 0 && [...kinds].every(k => k === 8 || k === 9) && ab.helpers.length === 2;
      o.crewDetail = t0 + '>' + G.st.tl + ' Lager ' + ab.buf.length + ' Preis2 ' + p2; o.crewPrice = p2 === 36000;
      G.demolish(ab.x, ab.y); G.st.player.bag.length = 0;
      const pl = G.build('pl', 6, 20), sc = G.build('sc', 6, 23); for (let x = 3; x <= 5; x++) { G.setBelt(x, 20, 0); G.setBelt(x, 23, 0); } G.setBelt(8, 20, 0); G.setBelt(8, 23, 0);
      const s10 = G.st.sold[10], s11 = G.st.sold[11];
      for (let i = 0; i < 6; i++) { G.tryPush(3, 20, 8, 0); G.step(1); } for (let i = 0; i < 8; i++) { G.tryPush(3, 23, 9, 0); G.step(1); } G.step(12);
      const bale = G.grid[20 * G.MW + 8].item === 10 || pl.out === 1 || pl.made === 1, bundle = sc.made === 1;
      o.junkPress = bale && bundle; o.junkDetail = pl.made + '/' + sc.made;
      const s8 = G.st.sold[8], e0 = G.st.earned; G.setBelt(3, 26, 2); G.tryPush(3, 26, 8, 2); const v0 = G.st.viaBelt; G.step(3.4); o.junkRaw = G.st.sold[8] === s8 + 1 && G.st.earned - e0 === 5 && G.st.viaBelt === v0 + 1;
      G.tryPush(3, 26, 10, 2); G.step(1); o.junkSold = G.st.sold[10] === s10 + 1 && G.st.earned - e0 >= 400; o.junkSell = (G.st.sold[10] - s10) + ' ' + (G.st.earned - e0);
      G.AUTO.q.length = 0; for (const p of [[6, 20], [6, 23], [3, 20], [4, 20], [5, 20], [8, 20], [3, 23], [4, 23], [5, 23], [8, 23], [3, 26]]) G.demolish(p[0], p[1]); G.st.player.bag.length = 0; G.st.money = m1; }

    // Sorten am Sortierer: Ballen sind waehlbar, sobald die jeweilige Presse frei ist.
    { const ph0 = G.st.ph, n = p => { G.st.ph = p; return G.nSort(); }; o.sortKinds = [n(1), n(2), n(3), n(7)].join('/'); G.st.ph = 7; o.sortCycle = [0, 3, 5, 9].map(f => G.nextSort(f)).join('/'); G.st.ph = ph0; }
    // Tasten am PC: 1 bis 0, Q, E, T und X waehlen Werkzeuge, gesperrte Bauteile bleiben gesperrt.
    { const ph0 = G.st.ph, t0 = G.ui.tool, key = k => { window.dispatchEvent(new KeyboardEvent('keydown', { key: k })); window.dispatchEvent(new KeyboardEvent('keyup', { key: k })); return G.ui.tool; };
      G.st.ph = 7; const a = [key('1'), key('0'), key('q'), key('e'), key('t'), key('x')].join('/'); G.ui.tool = 'walk'; G.st.ph = 0; const b = key('7'); G.st.ph = ph0; G.ui.tool = t0; o.hotkeys = a + ' ' + b; }
    // Schalter Laufen/Karte: Mit Laufen folgt die Figur dem Ziehen, mit Karte verschiebt Ziehen nur die Karte.
    { const cv = document.querySelector('canvas'), r = cv.getBoundingClientRect(), ev = (t, x, y) => cv.dispatchEvent(new PointerEvent(t, { pointerId: 7, pointerType: 'touch', button: 0, clientX: r.left + r.width * x, clientY: r.top + r.height * y, bubbles: true }));
      const drag = () => { ev('pointerdown', 0.5, 0.5); ev('pointermove', 0.4, 0.45); ev('pointerup', 0.4, 0.45); }, P = G.st.player, t0 = G.ui.tool, w0 = G.ui.walk, sel0 = G.ui.sel; G.ui.tool = 'walk'; G.ui.sel = null;
      const tile = () => { const w = G.cam; return G.grid[Math.floor(w.y / G.T) * G.MW + Math.floor(w.x / G.T)]; }; let n = 0; while (tile() && n++ < 40) G.cam.x += G.T; // Bildmitte auf ein freies Feld
      G.ui.walk = true; P.tx = P.x; P.ty = P.y; let c0 = G.cam.x; drag(); const a = (P.tx !== P.x || P.ty !== P.y) && G.cam.x === c0;
      G.ui.walk = false; P.tx = P.x; P.ty = P.y; c0 = G.cam.x; drag(); const b = P.tx === P.x && P.ty === P.y && G.cam.x > c0;
      o.walkSwitch = a + ' ' + b; G.ui.walk = w0; G.ui.tool = t0; G.ui.sel = sel0; P.tx = P.x; P.ty = P.y; }
    // Auswaehlen im Baumodus: Ein gesetzter Sortierer ist sofort ausgewaehlt, ein zweiter Tipp wechselt die Sorte, mit anderem Werkzeug waehlt ein Tipp das Gebaeude aus.
    { const cv = document.querySelector('canvas'), r = cv.getBoundingClientRect(), ev = t => cv.dispatchEvent(new PointerEvent(t, { pointerId: 8, pointerType: 'touch', button: 0, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, bubbles: true })), tap = () => { ev('pointerdown'); ev('pointerup'); };
      const t0 = G.ui.tool, ph0 = G.st.ph, m0 = G.st.money, c = { x: G.cam.x, y: G.cam.y, z: G.cam.z, f: G.cam.follow }; G.st.ph = 7; G.st.money = 1e6; G.cam.follow = false; G.cam.z = 1; let tx = 40, ty = 26; while (G.grid[ty * G.MW + tx] || G.blocked[ty * G.MW + tx]) tx++; G.clear(tx, ty, tx, ty);
      G.cam.x = tx * G.T + 16; G.cam.y = ty * G.T + 16; G.draw(); G.ui.tool = 'sort'; G.ui.sel = null; tap(); const sd = G.grid[ty * G.MW + tx], a = !!sd && sd.k === 'sort' && G.ui.sel === sd, f0 = sd && sd.filter; tap(); const b = !!sd && sd.filter !== f0;
      G.ui.sel = null; G.ui.tool = 'pd'; tap(); const d = G.ui.sel === sd && G.ui.tool === 'pd'; o.buildSelect = a + ' ' + b + ' ' + d; G.ui.sel = null; G.demolish(tx, ty); G.ui.tool = t0; G.st.ph = ph0; G.st.money = m0; G.cam.x = c.x; G.cam.y = c.y; G.cam.z = c.z; G.cam.follow = c.f; G.st.player.bag.length = 0; }
    // Sortierer direkt vor der Annahme (Tills Reihe, Version 49): Durchlaufende Ware geht geradeaus in die Annahme, nichts staut.
    { const A = G.blds.find(b => b.k === 'auto'), y = A.y + 2, x = A.x + 2, bl = G.blocked.slice(); G.blocked.fill(0); G.clear(x, y - 1, x + 6, y + 1); for (let i = 0; i < 6; i++) G.setBelt(x + i, y, 2);
      const s = [G.beltSwap('sort', x, y), G.beltSwap('sort', x + 1, y)]; s[0].filter = 3; s[0].dir = 3; s[1].filter = 5; s[1].dir = 1; const v0 = G.st.viaBelt; let fed = 0; for (let t = 0; t < 24; t++) { if (G.tryPush(x + 5, y, [0, 1, 4][t % 3], 2)) fed++; G.step(0.5); } G.step(12);
      o.sortToAuto = fed + ' ' + (G.st.viaBelt - v0) + ' ' + s.map(q => G.jam(q)).join('|'); for (let i = 0; i < 6; i++) G.demolish(x + i, y); G.st.player.bag.length = 0; for (let i = 0; i < bl.length; i++) G.blocked[i] = bl[i]; }
    // Sortierer direkt an der Sammelstation (Till, Version 57): Die Station gibt ohne Band dazwischen in den Sortierer ab.
    { const A = G.blds.find(b => b.k === 'auto'), x = A.x + 4, y = A.y - 4, bl = G.blocked.slice(), m0 = G.st.money; G.blocked.fill(0); G.st.money = 1e6; G.clear(x, y, x + 6, y + 3);
      const s = G.build('station', x, y), so = s && G.build('sort', x + 2, y); if (so) { so.filter = 0; so.dir = 1; for (let i = 3; i < 6; i++) G.setBelt(x + i, y, 0); G.setBelt(x + 2, y + 1, 1); G.setBelt(x + 2, y + 2, 1); s.buf.length = 0; s.buf.push(0, 1, 0, 1); G.step(6);
        const at = (cx, cy) => G.belts.filter(t => t.x === cx && t.y >= cy && t.item >= 0).map(t => t.item).join(''); o.stSort = at(x + 2, y + 1) + ' ' + G.belts.filter(t => t.y === y && t.x > x + 2 && t.item >= 0).map(t => t.item).join('');
        for (const q of [[x + 3, y], [x + 4, y], [x + 5, y], [x + 2, y + 1], [x + 2, y + 2], [x + 2, y], [x, y]]) G.demolish(q[0], q[1]); } else o.stSort = 'kein Platz';
      G.st.player.bag.length = 0; G.st.money = m0; for (let i = 0; i < bl.length; i++) G.blocked[i] = bl[i]; }
    // Ton (E-020): Jedes Geraeusch wird ohne Lautsprecher gerechnet. Es muss hoerbar sein und darf nicht uebersteuern.
    { const Tn = G.ton, bad = []; let n = 0; const one = async (label, fn) => { const c = new OfflineAudioContext(2, 44100 * 2.5, 44100); Tn.setup(c, true); fn({ v: 1, pan: 0 }); const d = (await c.startRendering()).getChannelData(0); let pk = 0; for (let i = 0; i < d.length; i++) pk = Math.max(pk, Math.abs(d[i])); n++; if (!(pk > 0.02 && pk < 0.8)) bad.push(label + ' ' + pk.toFixed(3)); };
      for (const k in Tn.FX) await one(k, Tn.FX[k]); for (const k in Tn.SEL) await one('sel:' + k, Tn.SEL[k]);
      const kinds = ['auto', 'station', 'ab', 'pd', 'pp', 'kp', 'pal', 'pl', 'sc', 'ks', 'cp', 'lager', 'rampe', 'sort', 'split', 'cross'].filter(k => !Tn.SEL[k]); o.sounds = n + ' ' + bad.join(', ') + kinds.join(','); o.soundsOk = n >= 27 && !bad.length && !kinds.length; }
    // Musik (E-020): Die Dateien aus der Liste muessen ausgeliefert werden und der Browser muss ihre Laenge lesen koennen.
    { const r = []; for (const m of G.ton.MUSIC) { const res = await fetch(m[0]); const d = await new Promise(ok => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => ok(a.duration); a.onerror = () => ok(0); setTimeout(() => ok(-1), 5000); a.src = m[0]; }); r.push(m[1] + ' ' + res.status + ' ' + Math.round(d) + 's'); }
      o.music = r.join(', '); o.musicOk = r.length === 2 && r.every(x => / 200 (\d+)s$/.test(x) && +x.match(/ (\d+)s$/)[1] > 60); }
    // Sortierer ohne Weiterweg: Eine fremde Sorte steckt fest, die Warnung nennt den Grund statt 'Stau'.
    { const sd = G.build('sort', 6, 20); sd.filter = 9; sd.dir = 3; G.setBelt(6, 19, 3); G.setBelt(5, 20, 0); G.tryPush(5, 20, 8, 0); G.step(3); o.deadSort = G.jam(sd); G.setBelt(7, 20, 0); G.step(1); o.deadSortFixed = sd.item < 0 && G.jam(sd) === '';
      for (const p of [[6, 20], [6, 19], [5, 20], [7, 20]]) G.demolish(p[0], p[1]); G.st.player.bag.length = 0; }
    // Ueberlauf nur mit Abnehmer: Zwei Sortierer hintereinander, der zweite ohne Weiterweg. Volle Planen warten am ersten, statt den zweiten zu verstopfen.
    { const m1 = G.st.money, bl = G.blocked.slice(); G.blocked.fill(0); G.st.money = 1e7; for (let x = 3; x <= 6; x++) G.setBelt(x, 24, 0); G.setRot(3); const a = G.build('sort', 7, 24); a.filter = 8; a.dir = 3; G.setBelt(7, 23, 3); const pl = G.build('pl', 7, 21);
      G.setBelt(8, 24, 0); G.setBelt(9, 24, 0); const b2 = G.build('sort', 10, 24); b2.filter = 9; b2.dir = 3; G.setBelt(10, 23, 3); const sc = G.build('sc', 10, 21);
      let wrong = 0; for (let t = 0; t < 120; t++) { G.tryPush(3, 24, t % 5 < 3 ? 8 : 9, 0); G.step(0.4); if (b2.item === 8) wrong++; }
      const held = a.item >= 0 && wrong === 0; G.setBelt(7, 20, 3); G.setBelt(12, 21, 0); G.step(30); o.overflowHolds = held; o.overflowFlows = pl.made >= 3 && sc.made >= 2 && b2.item !== 8; o.overflowDetail = held + ' ' + a.item + '/' + wrong + ' ' + pl.made + '/' + sc.made;
      for (const p of [[7, 21], [10, 21], [7, 24], [10, 24], [7, 23], [10, 23], [3, 24], [4, 24], [5, 24], [6, 24], [8, 24], [9, 24], [7, 20], [12, 21]]) G.demolish(p[0], p[1]); G.st.player.bag.length = 0; G.st.money = m1; for (let i = 0; i < bl.length; i++) G.blocked[i] = bl[i]; }
    // Versetzen auf ein Band: Sortierer ersetzt das Bandfeld, das Band wird erstattet, Rueckgaengig stellt beides wieder her.
    { const bl = G.blocked.slice(); G.blocked.fill(0); const m1 = G.st.money; G.st.money = 1e6; for (let x = 4; x <= 8; x++) G.setBelt(x, 20, 0); const sm = G.build('sort', 6, 22); const m2 = G.st.money;
      const ok = G.moveTo(sm, 6, 20), g = G.grid[20 * G.MW + 6]; o.moveOnBelt = ok && g === sm && !G.grid[22 * G.MW + 6] && G.st.money === m2 + 50; G.tryPush(4, 20, 1, 0); G.step(2); o.moveRuns = G.grid[20 * G.MW + 8].item === 1 || G.grid[20 * G.MW + 7].item === 1;
      G.undo(); const g2 = G.grid[20 * G.MW + 6]; o.moveUndo = !!g2 && g2.k === 'belt' && G.grid[22 * G.MW + 6] === sm && G.st.money === m2;
      for (const p of [[4, 20], [5, 20], [6, 20], [7, 20], [8, 20], [6, 22]]) G.demolish(p[0], p[1]); G.st.player.bag.length = 0; G.st.money = m1; for (let i = 0; i < bl.length; i++) G.blocked[i] = bl[i]; }
    // Zeichnen darf bei keinem Ziel und mit keinem Werkzeug abstuerzen (Absturz in Version 19 bei Ziel 3).
    { let bad = ''; const ph0 = G.st.ph, t0 = G.ui.tool; for (let p = 0; p < 8; p++) for (const tl of ['walk', 'belt', 'wide', 'sort', 'demo', 'ab', 'pl']) { G.st.ph = p; G.ui.tool = tl; try { G.draw(); } catch (e) { bad += p + '/' + tl + ': ' + e.message + ' '; } } G.st.ph = ph0; G.ui.tool = t0;
      // Startbildschirm, Endbildschirm mit und ohne Medaille
      for (const f of [() => { G.ui.start = true; }, () => { G.ui.start = false; G.st.done = true; G.ui.endT = performance.now() - 1000; }, () => { const t = G.st.t; G.st.t = 99999; G.draw(); G.st.t = t; }, () => { G.st.done = false; }]) { try { f(); G.draw(); } catch (e) { bad += 'Bildschirm: ' + e.message + ' '; } }
      { const pf = c => { const q = G.PROFIT.find(t => c >= t.e); return q ? q.n : '-'; }; o.profit = [10552, 99999, 100000, 212082, 250000].map(pf).join('/'); }
      o.startHolds = !G.ui.start && navigator.webdriver === true; o.drawAll = bad; }

    // Alter Spielstand: ohne Zielstand ist alles frei, die Verbesserung der Annahme wird erstattet.
    G.save();
    const d = JSON.parse(localStorage.getItem('montagmorgen2-v1'));
    o.savedPhase = d.ph === 7 && d.n > 12000;
    delete d.ph; delete d.viaBelt; d.up = { bag: 1, shoe: 0, auto: 2, crew: 0, belt: 4 }; d.money = 1000;
    localStorage.setItem('montagmorgen2-old', JSON.stringify(d));
    d.ph = 2; localStorage.setItem('montagmorgen2-new', JSON.stringify(d));
    return o;
  });
  // Neue Seite im selben Kontext: page3 bleibt offen und ueberschreibt den Stand nicht beim Verlassen.
  const reload = async key => { await page3.evaluate(k => localStorage.setItem('montagmorgen2-v1', localStorage.getItem(k)), key); const pg = await ctx3.newPage(); await pg.goto(url); await pg.waitForFunction(() => window.__G && window.__G.st);
    return pg.evaluate(() => { const G = window.__G; return { ph: G.st.ph, money: G.st.money, up: G.st.up }; }); };
  const oldSave = await reload('montagmorgen2-old');
  const newSave = await reload('montagmorgen2-new');
  // Stufe Schwer (E-023): eigene Welt mit See und Wald, mehr Pfand, eigener Spielstand. Frischer Kontext, die Stufe steht in localStorage.
  const ctx4 = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctx4.addInitScript(() => { try { localStorage.setItem('festivalhangover-stufe', 'wald'); } catch (e) {} });
  const page4 = await ctx4.newPage(); page4.on('pageerror', e => errors.push('schwer: ' + e.message)); await page4.goto(url); await page4.waitForFunction(() => window.__G && window.__G.st);
  const hard = await page4.evaluate(() => { const G = window.__G, T = G.T, MW = G.MW; let solid = 0, onSolid = 0; const S = G.solid; for (let i = 0; i < S.length; i++) if (S[i]) { solid++; if (G.cells[i].length) onSolid++; }
    const tentsIn = G.foot.filter(f => S[((f.y / T) | 0) * MW + ((f.x / T) | 0)]).length; G.st.money = 1e6; G.clear(40, 20, 70, 32); const bl = G.blocked.slice(); for (let i = 0; i < bl.length; i++) G.blocked[i] = S[i];
    const plan = G.planBelt(44, 20, 60, 32), cells = plan && (plan.cells || plan.path || plan), wet = Array.isArray(cells) ? cells.filter(c => S[(c.y != null ? c.y : c[1]) * MW + (c.x != null ? c.x : c[0])]).length : -1;
    const blockedBuild = !G.build('station', 54, 26); G.save(); return { hard: G.ui.hard, total: G.st.total, solid, onSolid, tentsIn, plan: !!plan, n: Array.isArray(cells) ? cells.length : -1, wet, blockedBuild, key: !!localStorage.getItem('montagmorgen2-v1-schwer2'), old: !!localStorage.getItem('montagmorgen2-v1') }; });
  // Tutorial (E-024): eigene Uebungswiese, vier Schritte, nichts wird gespeichert, danach ist die normale Wiese wieder da.
  const ctx5 = await browser.newContext({ viewport: { width: 1280, height: 800 } }); const page5 = await ctx5.newPage(); page5.on('pageerror', e => errors.push('tutorial: ' + e.message)); await page5.goto(url); await page5.waitForFunction(() => window.__G && window.__G.st);
  // Pause (E-026): Leertaste haelt die Zeit an, gebaut wird weiter, ein zweiter Druck setzt fort.
  await page5.waitForTimeout(300); const pz = { t0: await page5.evaluate(() => window.__G.st.t) }; await page5.keyboard.press(' '); await page5.waitForTimeout(150);
  pz.t1 = await page5.evaluate(() => window.__G.st.t); await page5.waitForTimeout(500); Object.assign(pz, await page5.evaluate(() => { const G = window.__G; G.st.money = 5000; return { t2: G.st.t, on: G.ui.pau, built: (() => { for (let x = 8; x < 40; x++) if (G.build('station', x, 26)) return true; return false; })(), n: G.blds.length }; }));
  await page5.keyboard.press(' '); await page5.waitForTimeout(400); pz.t3 = await page5.evaluate(() => window.__G.st.t); pz.off = await page5.evaluate(() => !window.__G.ui.pau);
  const tut = await page5.evaluate(() => { const G = window.__G, o = {}, s = []; G.startTut(); o.total = G.st.total; o.tents = G.foot.length; o.money = G.st.money; G.draw(); s.push(G.ui.tut.step);
    for (let i = 0; i < 10; i++) G.st.player.bag.push(0); G.draw(); s.push(G.ui.tut.step); G.st.player.bag.length = 0; G.st.earned = 5; G.draw(); s.push(G.ui.tut.step);
    o.station = !!G.build('station', 14, 23); G.draw(); s.push(G.ui.tut.step); const p = G.planBelt(14, 24, 2, 26); o.plan = !!p; if (p) G.buildPlan(p); G.step(40); G.draw(); s.push(G.ui.tut.step); o.via = G.st.viaBelt; o.done = G.st.done;
    const bt = G.ui.tut.e && G.ui.tut.e.t; G.draw(); const t5 = G.ui.tut.e.t; o.sort = !!G.beltSwap('sort', t5.x, t5.y); G.draw(); s.push(G.ui.tut.step); G.st.sold[4] = 1; G.draw(); s.push(G.ui.tut.step);
    G.draw(); G.ui.tool = 'walk'; G.ui.walk = false; G.cam.x += 120; G.draw(); G.draw(); s.push(G.ui.tut.step); G.ui.walk = true;
    G.draw(); const lb = G.belts[G.belts.length - 1]; G.demolish(lb.x, lb.y); G.draw(); G.undo(); G.draw(); G.draw(); s.push(G.ui.tut.step);
    o.ab = !!G.build('ab', 21, 30); G.step(60); G.draw(); s.push(G.ui.tut.step);
    G.save(); o.saved = JSON.parse(localStorage.getItem('montagmorgen2-v1') || '{}').n; G.endTut(); o.steps = s.join(''); o.after = G.st.total; o.tutOff = G.ui.tut === null && G.ui.start; return o; });
  // Zweite Stufe der kurzen Ketten (E-027 b): Kastenstapler und Containerpresse, auf der Uebungswiese gefuettert.
  const st2 = await page5.evaluate(() => { const G = window.__G, o = {}; G.startTut(); G.st.money = 1e6; const ks = G.build('ks', 10, 20), cp = G.build('cp', 10, 30);
    for (let x = 6; x < 10; x++) { G.setBelt(x, 20, 0); G.setBelt(x, 30, 0); } for (let x = 12; x < 16; x++) { G.setBelt(x, 20, 0); G.setBelt(x, 30, 0); }
    const put = (x, y, ty) => { const t = G.belts.find(q => q.x === x && q.y === y); if (t && t.item < 0) { t.item = ty; t.prog = 0; t.from = 2; return true; } return false; };
    let a = 0, c10 = 0, c11 = 0; for (let i = 0; i < 300; i++) { if (a < 12 && put(6, 20, 6)) a++; if (c10 < 3 && put(6, 30, 10)) c10++; else if (c10 >= 3 && c11 < 2 && put(6, 30, 11)) c11++; G.step(0.4); } G.step(40);
    o.ks = ks.made; o.cp = cp.made; o.out = G.belts.filter(t => t.item >= 12).map(t => t.item).sort().join(','); o.open = G.isOpen('ks') && G.isOpen('cp'); G.endTut(); G.ui.start = false; o.shutEarly = !G.isOpen('ks') && !G.isOpen('cp'); return o; });
  // Zwischenlager (E-028 a): fuellt sich bis 40, wenn die Presse dahinter nicht abgibt, laeuft danach leer, Abriss gibt den Vorrat in die Tuete.
  const lag = await page5.evaluate(() => { const G = window.__G, o = {}; G.startTut(); G.st.money = 1e6; const L = G.build('lager', 10, 20), P = G.build('pd', 16, 20); for (let x = 6; x < 10; x++) G.setBelt(x, 20, 0); for (let x = 12; x < 16; x++) G.setBelt(x, 20, 0);
    const put = (x, y, ty) => { const t = G.belts.find(q => q.x === x && q.y === y); if (t && t.item < 0) { t.item = ty; t.prog = 0; t.from = 2; return true; } return false; };
    let a = 0; for (let i = 0; i < 500; i++) { if (put(6, 20, 0)) a++; G.step(0.35); } o.fed = a; o.full = L.buf.length; o.jam = G.jam(L); for (let x = 18; x < 22; x++) G.setBelt(x, 20, 0); G.step(200); o.empty = L.buf.length; o.made = P.made;
    for (let i = 0; i < 10; i++) L.buf.push(1); const b0 = G.st.player.bag.length; G.demolish(10, 20); o.bag = G.st.player.bag.length - b0; G.endTut(); G.ui.start = false; return o; });
  // Verladerampe (E-028 a): 3 x 3 Felder, 5 Paletten, 1 Getraenkepalette und 1 Container werden zur Lkw-Ladung, die sofort bezahlt wird.
  const rmp = await page5.evaluate(() => { const G = window.__G, o = {}; G.startTut(); G.st.money = 2e6; const R = G.build('rampe', 12, 19); o.size = R ? R.w + 'x' + R.h : ''; for (let x = 7; x < 12; x++) G.setBelt(x, 20, 0);
    const put = (x, y, ty) => { const t = G.belts.find(q => q.x === x && q.y === y); if (t && t.item < 0) { t.item = ty; t.prog = 0; t.from = 2; return true; } return false; };
    const L = [7, 7, 7, 7, 7, 7, 12, 13]; let i = 0; const m0 = G.st.money; for (let k = 0; k < 200 && i < L.length; k++) { if (put(7, 20, L[i])) i++; G.step(0.4); } G.step(14);
    o.made = R.made; o.sold = G.st.sold[14]; o.paid = G.st.money - m0; o.out = R.out; o.open = G.isOpen('rampe'); G.endTut(); G.ui.start = false; o.early = G.isOpen('rampe'); return o; });
  // Kreuzung vor einer satten Maschine warnt nicht (Version 71), vor einem Band ohne Abnehmer weiterhin.
  const crs = await page5.evaluate(() => { const G = window.__G, o = {}; G.startTut(); G.st.money = 1e6; const P = G.build('pd', 14, 20); for (let x = 6; x < 14; x++) G.setBelt(x, 20, 0); const C = G.crossOver(10, 20) || G.blds.find(b => b.k === 'cross');
    const put = (x, y, ty) => { const t = G.belts.find(q => q.x === x && q.y === y); if (t && t.item < 0) { t.item = ty; t.prog = 0; t.from = 2; return true; } return false; };
    for (let i = 0; i < 400; i++) { put(6, 20, 0); G.step(0.3); } o.full = P.buf[0]; o.out = P.out; o.quiet = G.jam(C); G.demolish(14, 20); G.setBelt(14, 20, 0); for (let i = 0; i < 60; i++) { put(6, 20, 0); G.step(0.3); } o.loud = G.jam(C); G.endTut(); G.ui.start = false; return o; });
  // Sortierer und Verteiler vor einer satten Maschine warnen nicht (Version 72), ohne Abnehmer weiterhin.
  const srt = await page5.evaluate(() => { const G = window.__G, o = {}; G.startTut(); G.st.money = 1e6; const P = G.build('pd', 14, 20); for (let x = 6; x < 14; x++) G.setBelt(x, 20, 0); const S = G.beltSwap('split', 10, 20) || G.blds.find(b => b.k === 'split');
    const put = (x, y, ty) => { const t = G.belts.find(q => q.x === x && q.y === y); if (t && t.item < 0) { t.item = ty; t.prog = 0; t.from = 2; return true; } return false; };
    for (let i = 0; i < 400; i++) { put(6, 20, 0); G.step(0.3); } o.full = P.buf[0]; o.quiet = G.jam(S); G.demolish(14, 20); G.setBelt(14, 20, 0); for (let i = 0; i < 60; i++) { put(6, 20, 0); G.step(0.3); } o.loud = G.jam(S); G.endTut(); G.ui.start = false; return o; });
  // Verteiler seitlich in eine Kreuzung (Version 75): Der Abzweig beginnt mit einer Bruecke und wird trotzdem bedient.
  const spx = await page5.evaluate(() => { const G = window.__G, o = {}; G.startTut(); G.st.money = 1e6; for (let y = 30; y > 22; y--) G.setBelt(12, y, 3); for (let x = 11; x > 5; x--) G.setBelt(x, 26, 2); for (let y = 30; y > 22; y--) if (y !== 26) G.setBelt(11, y, 3);
    G.beltSwap('split', 12, 26); G.crossOver(11, 26); const put = (x, y, ty) => { const t = G.belts.find(q => q.x === x && q.y === y); if (t && t.item < 0) { t.item = ty; t.prog = 0; t.from = 3; return true; } return false; };
    for (let i = 0; i < 40; i++) { put(12, 30, 4); G.step(0.3); } o.cross = (G.grid[26 * G.MW + 11] || {}).k; o.split = (G.grid[26 * G.MW + 12] || {}).k; o.left = G.belts.filter(t => t.y === 26 && t.x < 11 && t.item === 4).length; o.up = G.belts.filter(t => t.x === 12 && t.y < 26 && t.item === 4).length;
    // Version 80 (Till am 07.12.2026): Steht hinter der Bruecke direkt eine Maschine, bedient der Verteiler sie ebenfalls
    for (let y = 30; y > 22; y--) G.setBelt(34, y, 3); for (let y = 30; y > 22; y--) G.setBelt(33, y, 3); G.beltSwap('split', 34, 26); G.crossOver(33, 26); G.build('pd', 31, 26); const pm = G.blds.find(q => q.k === 'pd' && q.x === 31);
    for (let i = 0; i < 40; i++) { put(34, 30, 0); G.step(0.3); } o.mach = pm ? pm.buf[0] + pm.made : -1; o.c2 = (G.grid[26 * G.MW + 33] || {}).k;
    // Version 81 (Till am 07.12.2026): Eine Maschine gibt auch in eine Bruecke direkt an ihr ab, wenn dahinter ein Band wegfuehrt
    for (let x = 46; x > 38; x--) G.setBelt(x, 21, 2); G.setBelt(42, 20, 3); G.setBelt(42, 19, 3); G.setBelt(42, 18, 3); G.crossOver(42, 21); G.build('pd', 42, 22); const m2 = G.blds.find(q => q.k === 'pd' && q.x === 42); m2.buf[0] = 24;
    o.c3 = (G.grid[21 * G.MW + 42] || {}).k; let seen = 0; for (let i = 0; i < 80; i++) { G.step(0.25); if (G.belts.some(t => t.x === 42 && t.y < 21 && t.item === 4)) seen++; } o.mOut = seen; o.mJam = G.jam(m2);
    // Version 83 (Till am 08.12.2026): Verteiler, Bruecke, Verteiler in einer Reihe. Der zweite Verteiler darf nichts zurueck in die Bruecke geben, sonst steht die Reihe
    for (let x = 30; x < 46; x++) G.setBelt(x, 12, 0); for (let y = 15; y > 8; y--) if (y !== 12) G.setBelt(35, y, 3); G.crossOver(35, 12); G.beltSwap('split', 34, 12); G.beltSwap('split', 36, 12);
    for (let i = 0; i < 120; i++) { const t = G.belts.find(q => q.x === 30 && q.y === 12); if (t && t.item < 0) { t.item = 4; t.prog = 0; t.from = 0; } G.step(0.25); for (const t of G.belts) if (t.y === 12 && t.x >= 44 && t.item >= 0) { t.item = -1; o.row = (o.row || 0) + 1; } }
    o.rowJam = G.jam(G.grid[12 * G.MW + 35]) + G.jam(G.grid[12 * G.MW + 34]); G.endTut(); G.ui.start = false; return o; });
  // Lange Partie (E-025 b): 120 Felder breit, hinten die Buehnenwiese hinter dem Bauzaun, er oeffnet bei 70 % vorn. Wechsel der Stufe stellt die Kartengroesse um.
  const ctx6 = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctx6.addInitScript(() => { try { if (!sessionStorage.getItem('x')) { sessionStorage.setItem('x', '1'); localStorage.setItem('festivalhangover-stufe', 'lang'); } } catch (e) {} });
  const page6 = await ctx6.newPage(); page6.on('pageerror', e => errors.push('lang: ' + e.message)); await page6.goto(url); await page6.waitForFunction(() => window.__G && window.__G.st);
  const lang = await page6.evaluate(() => { const G = window.__G, o = {}, cnt = () => { let n = 0; for (const c of G.cells) n += c.length; return n; };
    o.big = G.ui.big; o.mw = G.MW; o.items = G.items.length; o.front = G.ui.fT; o.inCells = cnt(); o.shut = G.blocked[10 * G.MW + 100] === 1 && !G.build('station', 100, 10); o.frontSame = G.items[100].x < 2560;
    G.st.money = 1e6; let n = 0; const need = Math.ceil(G.ui.fT * 0.69); for (let i = 0; i < G.ui.fT && n < need; i++) { G.removeItem(G.items[i]); n++; } G.step(2.5); o.still = !G.st.o2;
    for (let i = need; i < need + 400; i++) G.removeItem(G.items[i]); G.step(2.5); o.open = G.st.o2; o.after = cnt(); o.free = G.blocked[10 * G.MW + 100] === 0 || !!G.foot.length; o.left = G.st.left.reduce((a, b) => a + b, 0);
    G.save(); o.key = !!localStorage.getItem('montagmorgen2-v1-lang1'); G.setHard(0); o.mwN = G.MW; o.itemsN = G.items.length; G.draw(); G.setHard(2); G.draw(); o.mwL = G.MW; o.openL = G.st.o2; o.afterL = cnt(); G.ui.start = false; return o; });
  // Zwei Stufen (Version 73): Wer frueher Schwer gewaehlt hatte, landet auf der langen Wiese.
  const ctx7 = await browser.newContext({ viewport: { width: 1280, height: 800 } }); await ctx7.addInitScript(() => { try { localStorage.setItem('festivalhangover-stufe', 'schwer'); } catch (e) {} });
  const page7 = await ctx7.newPage(); page7.on('pageerror', e => errors.push('stufen: ' + e.message)); await page7.goto(url); await page7.waitForFunction(() => window.__G && window.__G.st);
  const two = await page7.evaluate(() => { const G = window.__G; return { big: G.ui.big, mw: G.MW, items: G.items.length }; });
  // Gewuerfelte Wiese (E-032): andere Hindernisse, gleiche Menge, nichts liegt im Wald, alles erreichbar, der Spielstand bringt die Nummer mit
  const rnd = await page7.evaluate(() => { const G = window.__G, s0 = Array.from(G.solid).join(''), n0 = G.items.length, seed0 = G.ui.seed; G.newSeed(5);
    const s5 = Array.from(G.solid).join(''); let bad = G.items.filter(i => G.solid[i.c]).length, fb = 0; for (let k = 1; k <= 150; k++) { const L = G.genObs(k); if (L.length === 7 && L[0].x === 1730) fb++; }
    G.genObs(5); G.step(2); G.save(); return { seed0, diff: s0 !== s5, same: G.items.length === n0, bad, fb, seed: G.ui.seed, s5 }; });
  await page7.reload(); await page7.waitForFunction(() => window.__G && window.__G.st);
  const rnd2 = await page7.evaluate(() => ({ seed: window.__G.ui.seed, t: window.__G.st.t, s: Array.from(window.__G.solid).join('') }));
  // Hochformat auf einem Geraet mit Finger: Hinweis, die Partie steht. Im Querformat laeuft sie wieder.
  const ctx8 = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true }); const page8 = await ctx8.newPage(); page8.on('pageerror', e => errors.push('hochformat: ' + e.message)); await page8.goto(url); await page8.waitForFunction(() => window.__G && window.__G.st);
  await page8.waitForTimeout(600); const port = await page8.evaluate(() => ({ p: window.__G.ui.port, t: window.__G.st.t }));
  await page8.setViewportSize({ width: 1180, height: 820 }); await page8.waitForTimeout(600); const land = await page8.evaluate(() => ({ p: window.__G.ui.port, t: window.__G.st.t }));
  // Handy im Querformat (E-030 b): volle Breite, kleinere Hoehe, das Dock sitzt am unteren Rand und laesst sich treffen
  const ctx9 = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); const page9 = await ctx9.newPage(); page9.on('pageerror', e => errors.push('handy: ' + e.message)); await page9.goto(url); await page9.waitForFunction(() => window.__G && window.__G.st);
  await page9.waitForTimeout(500); const ph = await page9.evaluate(() => { const G = window.__G, K = G.DOCK; return { h: G.H, dy: K.y + K.h, x: (K.xs[1] + K.s / 2) * 844 / 1280, y: (K.ty + K.s / 2) * 844 / 1280, port: G.ui.port }; });
  await page9.evaluate(() => { window.__G.st.ph = 7; }); await page9.touchscreen.tap(ph.x, ph.y); await page9.waitForTimeout(200); ph.tool = await page9.evaluate(() => window.__G.ui.tool);
  await page8.bringToFront(); const tab = await page8.evaluate(() => window.__G.H);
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
  await browser.close();
  server.close();
  const kombi = require('child_process').spawnSync('node', [require('path').join(__dirname, 'kombi.js')], { encoding: 'utf8' }); // 270 Ketten aus Kleinteilen, eigene Datei

  const checks = [
    ['Wertstoffhof: Stufen schalten Maschinen und Sorten frei, ausgeschalteter Sortierer laesst alles durch, Haufen, Greifer nur nah am Haufen, Grobsortierer, Endlager mit Fehlwurf, Ring laeuft bei vollem Abzweig weiter, kein Warnzeichen bei Rueckstau vor satten Maschinen, nichts bleibt in einer Kreuzung am Bandende liegen, Entpacker, Muehle nimmt zwei Leerkaesten oder einen PET-Ballen, Auftrag, Spielstand, Schliessung nach zehn abgewiesenen Lkw', hof.on && hof.items === 0 && hof.ends === 4 && hof.dock === 15 && hof.o0 === 0 && hof.lock.join() === 'true,false,true' && hof.open2 && hof.srt2 > hof.srt && !!hof.far && hof.farN === 0 && hof.done >= 1 && hof.flakes >= 10 && hof.k === hof.flakes && hof.kBad === 0 && hof.pN > 0 && hof.pBad === 0 && hof.mix.length > 0 && hof.mix.every(m => m === 7 || m === 12 || m === 13) && hof.off[0] === 0 && hof.off[1] && hof.off[2] === 0 && !hof.off[3] && hof.on && hof.ent === 1 && hof.row.join() === '0,-1,-1,true' && hof.warn.join() === '000,111' && hof.ring.join() === 'true,,5,-1,0' && hof.kast.join() === '0,2,0,3' && hof.entOut.every(m => m === 4 || m === 5) && hof.still && hof2.on && hof2.t >= hof.t && hof2.done === hof.done && Math.abs(hof2.pile - hof.pile) < 3 && hof2.k >= hof.k && hof2.gr === 1 && hof3.over && hof3.lost === 10 && hof3.t0 === hof3.t1, JSON.stringify([hof, hof2, hof3])],
    ['Kombinationen aus Verteiler, Sortierer, Bruecke, Maschine und Lager: Ware kommt an, nichts laeuft zurueck (tests/kombi.js)', kombi.status === 0, (kombi.stdout || '').slice(0, 600) + (kombi.stderr || '').slice(0, 300)],
    ['Gewuerfelte Wiese: neue Hindernisse, gleiche Menge, nichts im Wald, 150 Nummern ohne Rueckfall, Spielstand laedt dieselbe Wiese', rnd.seed0 === 0 && rnd.diff && rnd.same && rnd.bad === 0 && rnd.fb === 0 && rnd.seed === 5 && rnd2.seed === 5 && rnd2.t >= 2 && rnd2.s === rnd.s5, JSON.stringify({ ...rnd, s5: 0, r2: [rnd2.seed, rnd2.t] })],
    ['Handy quer: Flaeche nutzt die volle Breite, Dock am unteren Rand trifft, Tablet und PC behalten 800', ph.h === 591 && ph.dy === ph.h - 8 && ph.tool === 'belt' && !ph.port && tab === 800, JSON.stringify([ph, tab])],
    ['Hochformat mit Finger: Hinweis und Stillstand, im Querformat laeuft die Partie', port.p === true && port.t === 0 && land.p === false && land.t > 0, JSON.stringify([port, land])],
    ['Verteiler bedient einen Abzweig, der mit einer Kreuzung beginnt', spx.split === 'split' && spx.cross === 'cross' && spx.left > 0 && spx.up > 0, JSON.stringify(spx)],
    ['Maschine gibt in eine Bruecke direkt an ihr ab, wenn dahinter ein Band wegfuehrt', spx.c3 === 'cross' && spx.mOut > 0 && spx.mJam === '', JSON.stringify(spx)],
    ['Verteiler, Bruecke, Verteiler in einer Reihe: Ware laeuft durch, nichts wird zurueckgegeben', spx.row > 20 && spx.rowJam === '', JSON.stringify(spx)],
    ['Verteiler bedient eine Maschine direkt hinter einer Kreuzung', spx.c2 === 'cross' && spx.mach > 0, JSON.stringify(spx)],
    ['Zwei Stufen: der alte Wert schwer fuehrt auf die lange Wiese mit 25813 Stueck', two.big && two.mw === 120 && two.items === 25813, JSON.stringify(two)],
    ['Verteiler vor einer satten Maschine zeigt keine Warnung, vor einem Band ins Leere schon', srt.full === 24 && srt.quiet === '' && srt.loud !== '', JSON.stringify(srt)],
    ['Kreuzung vor einer satten Maschine zeigt keine Warnung, vor einem Band, das nirgends hinfuehrt, schon', crs.full === 24 && crs.quiet === '' && crs.loud === 'Stau hinter der Kreuzung', JSON.stringify(crs)],
    ['Verladerampe: 3 x 3 Felder, eine Ladung aus 6 Paletten, 1 Getraenkepalette und 1 Container bringt sofort 520 Euro, frei erst mit dem letzten Ziel', rmp.size === '3x3' && rmp.made === 1 && rmp.sold === 1 && rmp.paid === 52000 && rmp.out === 0 && rmp.open && !rmp.early, JSON.stringify(rmp)],
    ['Zwischenlager: fasst 40 Stueck, meldet Lager voll, laeuft leer, sobald es weitergeht, Abriss gibt den Vorrat zurueck', lag.full === 40 && lag.jam === 'Lager voll' && lag.empty === 0 && lag.made * 12 + 24 >= lag.fed - 12 && lag.bag === 10, JSON.stringify(lag)],
    ['Zweite Stufe: Kastenstapler macht aus 12 Kaesten eine Getraenkepalette, Containerpresse aus 3 Planenballen und 2 Schrottbuendeln einen Container, frei erst mit dem letzten Ziel', st2.ks === 1 && st2.cp === 1 && st2.out === '12,13' && st2.open && st2.shutEarly, JSON.stringify(st2)],
    ['Lange Partie: 120 Felder, 25813 Stueck, hinten gesperrt und unauffindbar', lang.big && lang.mw === 120 && lang.items === 25813 && lang.front === 16520 && lang.inCells === 16520 && lang.shut && lang.frontSame, JSON.stringify(lang)],
    ['Lange Partie: der Bauzaun oeffnet bei 70 % vorn, die Stuecke hinten werden auffindbar', lang.still && lang.open && lang.after === lang.left, JSON.stringify(lang)],
    ['Lange Partie: eigener Spielstand, Stufenwechsel stellt die Kartengroesse um und laedt den Stand', lang.key && lang.mwN === 80 && lang.itemsN === 12390 && lang.mwL === 120 && lang.openL && lang.afterL === lang.after, JSON.stringify(lang)],
    ['Pause: die Zeit steht, Bauen geht weiter, danach laeuft die Uhr wieder', pz.t0 > 0 && pz.on && pz.t2 === pz.t1 && pz.built && pz.off && pz.t3 > pz.t2 + 0.2, JSON.stringify(pz)],
    ['Tutorial: Uebungswiese mit 94 Stueck und einem Zelt, 500 Euro Startgeld', tut.total === 94 && tut.tents === 1 && tut.money === 50000, JSON.stringify(tut)],
    ['Tutorial: die neun Schritte schalten nacheinander weiter', tut.steps === '0123456789' && tut.station && tut.plan && tut.sort && tut.ab && tut.via >= 3 && !tut.done, JSON.stringify(tut)],
    ['Tutorial: speichert nichts, danach ist die normale Wiese zurueck', tut.saved === 12390 && tut.after === 12390 && tut.tutOff, JSON.stringify(tut)],
    ['Stufe Schwer: 16520 Stueck, See und Wald sperren Felder, nichts liegt darauf', hard.hard && hard.total === 16520 && hard.solid > 200 && hard.onSolid === 0 && hard.tentsIn === 0, JSON.stringify(hard)],
    ['Stufe Schwer: Bandplaner fuehrt durch einen Durchgang im Waldstreifen, Bauen im See wird abgelehnt', hard.plan && hard.n > 30 && hard.wet === 0 && hard.blockedBuild, JSON.stringify(hard)],
    ['Stufe Schwer: eigener Spielstand, der normale bleibt unberuehrt', hard.key && !hard.old, `${hard.key}/${hard.old}`],
    ['keine Fehler in der Konsole', errors.length === 0, errors.join(' | ')],
    ['Karte 80 x 52 Felder zu 32 px', r.map.join('x') === '80x52x32', r.map.join('x')],
    ['12390 Stueck zu Beginn', r.total === 12390 && r.leftStart === 12390, `${r.total}/${r.leftStart}`],
    ['step(30) spult die Zeit vor', r.tAfterStep >= 30, String(r.tAfterStep)],
    ['ohne Eingabe verschwindet nichts', r.leftAfterIdle === 12390, String(r.leftAfterIdle)],
    ['Sammelstation und Band lassen sich bauen', r.station && r.belts, `${r.station}/${r.belts}`],
    ['Bauen auf belegtem Feld und ausserhalb wird abgelehnt', r.blockedBuild, String(r.blockedBuild)],
    ['Sammler raeumen den Umkreis', r.collected > 0, String(r.collected)],
    ['Annahme zaehlt und bezahlt Rohware', r.soldRaw > 0 && r.earned > 0, `${r.soldRaw} Stueck, ${r.earned} Cent`],
    ['Abriss eines Bandfelds erstattet 50 Cent', r.refund === 50, String(r.refund)],
    ['Rueckgaengig nimmt einen Bau zurueck und erstattet', r.undoBuild, String(r.undoBuild)],
    ['Rueckgaengig stellt ein abgerissenes Gebaeude wieder her', r.undoDemolish, String(r.undoDemolish)],
    ['Versetzen verschiebt ein Gebaeude kostenlos', r.move, String(r.move)],
    ['Versetzen auf belegte Felder wird abgelehnt', r.moveBlocked, String(r.moveBlocked)],
    ['Rueckgaengig nimmt ein Versetzen zurueck', r.undoMove, String(r.undoMove)],
    ['Stauanzeige: ruhig, kein Ausgang, Stau, wieder ruhig', r.jamIdle && r.jamNoOut && r.jamBlocked && r.jamClear, [r.jamIdle, r.jamNoOut, r.jamBlocked, r.jamClear].join('/')],
    ['Bandplaner findet einen zusammenhaengenden Weg', r.planFound && r.planChain, `${r.planFound}/${r.planChain}, ${r.planLen} Felder`],
    ['Bandplaner schliesst rechtwinklig an Ausgang und Eingang an', r.planEnds, String(r.planEnds)],
    ['Bandplaner nimmt den Weg mit hoechstens zwei Knicken', r.planTurns <= 2, String(r.planTurns)],
    ['Vorschlag bauen kostet 50 Cent je Feld', r.planBuilt, String(r.planBuilt)],
    ['Ueber das geplante Band kommt Ware in der Presse an', r.planFlows, String(r.planFlows)],
    ['Ein Rueckgaengig nimmt die ganze geplante Strecke zurueck', r.planUndo, String(r.planUndo)],
    ['Bandplaner muendet nie frontal in ein Band', r.planFrontal, String(r.planFrontal)],
    ['Kreuzung laesst sich nur auf freiem Feld setzen und kostet 4 Euro', r.crossNeedsFree && r.crossBuilt, `${r.crossNeedsFree}/${r.crossBuilt}`],
    ['Kreuzung haelt beide Linien getrennt', r.crossKeepsLines && r.crossJam, `${r.crossKeepsLines}/${r.crossJam}`],
    ['Planer quert ein gerades Band mit einer Kreuzung', r.planCrosses, String(r.planCrosses)],
    ['Planer quert nicht, wenn Kreuzen ausgeschaltet ist', r.planNoCross, String(r.planNoCross)],
    ['Geplante Kreuzung ersetzt das Bandfeld, Ware laeuft auf beiden Linien', r.planCrossBuilt && r.planCrossFlows, `${r.planCrossBuilt}/${r.planCrossFlows}`],
    ['Rueckgaengig macht aus der Kreuzung wieder das Band', r.planCrossUndo, String(r.planCrossUndo)],
    ['Planer quert kein Band an einem Knick', r.planNoCorner, String(r.planNoCorner)],
    ['Volles Band rueckt dicht auf, unabhaengig von der Baureihenfolge', r.beltDense, r.beltDenseDetail],
    ['Seitlicher Zulauf und Hauptband wechseln sich ab (Reissverschluss)', r.zipper, r.zipperDetail],
    ['Zelt abbauen kostet 5 Euro und gibt Felder frei', r.tentRemoved, String(r.tentRemoved)],
    ['Ziehen mit dem Abriss baut kein Zelt ab', r.tentDragSafe, String(r.tentDragSafe)],
    ['Rueckgaengig stellt das Zelt wieder her und erstattet', r.tentUndo, String(r.tentUndo)],
    ['Ohne Geld bleibt das Zelt stehen', r.tentNoMoney, String(r.tentNoMoney)],
    ['clear() raeumt die ganze Wiese', r.leftAfterClear === 0, String(r.leftAfterClear)],
    ['Abriss legt getragene Ware in die Tuete', s1.hadLoaded && s1.toBag, `${s1.hadLoaded}/${s1.toBag}`],
    ['Rueckgaengig nach Abriss bringt ein leeres Band, nichts verdoppelt sich', s1.restoredEmpty, String(s1.restoredEmpty)],
    ['Testanlage traegt Ware auf Baendern, in Kleinteilen und in der Presse', onBelts >= 2 && inSmall >= 2 && s1.pdRunning, `${onBelts}/${inSmall}/${s1.pdRunning}`],
    ['Neuladen mitten im Betrieb verliert nichts', before === after, (() => { let i = 0; while (i < before.length && before[i] === after[i]) i++; return 'ab Zeichen ' + i + ': vorher ' + before.slice(Math.max(0, i - 60), i + 120) + ' | nachher ' + after.slice(Math.max(0, i - 60), i + 120); })()],
    ['Neues Spiel beginnt mit gesperrten Bauteilen', m3.startLocked, JSON.stringify(m3)],
    ['Ziel 1 schaltet Band und Sammelstation frei und meldet sich', m3.goal1, JSON.stringify(m3)],
    ['Ziel 2 schaltet Sortierer und Dosenpresse frei', m3.goal2, JSON.stringify(m3)],
    ['Nach allen Zielen ist alles frei, das letzte Ziel bleibt stehen', m3.goalAll, JSON.stringify(m3)],
    ['Zelt unterbricht die Sichtlinie, der Weg fuehrt ueber freie Felder', m3.losBlocked && m3.pathFree, `${m3.losBlocked}/${m3.pathFree}`],
    ['Spielfigur laeuft um das Zelt herum', m3.walkAround, m3.walkDetail],
    ['Station mit leerem Umkreis zeigt die Warnung, vorher nicht', m3.stationBuilt && m3.noWarnBusy && m3.warnEmpty, `${m3.stationBuilt}/${m3.noWarnBusy}/${m3.warnEmpty}`],
    ['Groesserer Umkreis gibt der Station wieder Arbeit', m3.rangeHelps, String(m3.rangeHelps)],
    ['Schnellere Baender tragen auf Stufe 2 das Doppelte', m3.beltFast, m3.beltDetail],
    ['Weitere Maschine derselben Art kostet 20 Prozent mehr, Abriss erstattet den gezahlten Preis', m3.priceUp && m3.priceRefund, m3.priceDetail],
    ['Sortierer laesst sich direkt auf ein Band setzen, Band erstattet, Stueck bleibt', m3.swapOk && m3.swapNeedsBelt, `${m3.swapOk}/${m3.swapNeedsBelt}`],
    ['Ein Rueckgaengig macht daraus wieder das Band', m3.swapUndo, String(m3.swapUndo)],
    ['Sortierer auf Dosenballen holt Ballen aus gemischtem Band', m3.sortBale, m3.sortBaleDetail],
    ['Doppelband traegt das Doppelte, zwei Zulaeufe laufen voll weiter', m3.wideRate, m3.wideDetail],
    ['Doppelband kostet 1 Euro Aufpreis, Abriss erstattet 1,50 Euro, Spielstand merkt sich die Spur', m3.wideMoney && m3.wideSaved, `${m3.wideMoney}/${m3.wideSaved} ${m3.wideDetail}`],
    ['Kreuzung zwischen zwei Sortierern laesst die Linie durch', m3.crossBetween, m3.crossBetweenDetail],
    ['Kurve am Sortierer: Rest geht aufs Band daneben, mit geradem Ausgang geradeaus', m3.sortCurve && m3.sortStraight, `${m3.sortCurve}/${m3.sortStraight} ${m3.curveDetail}`],
    ['Sortierer uebereinander mit seitlichem Zulauf: kein Stueck strandet, Festsitzendes kommt frei', m3.sortSide && m3.sortRescue, `${m3.sortSide}/${m3.sortRescue} ${m3.sortDetail}`],
    ['Spiel endet bei leerer Wiese auch mit Resten in der Anlage und schreibt sie gut', m3.notDoneYet && m3.waitsBeforeEnd && m3.endsWithRest, `${m3.notDoneYet}/${m3.waitsBeforeEnd}/${m3.endDetail}`],
    ['Sortierer kennt Ballen, sobald die Presse frei ist, am Ende Planen, Gestaenge und die Zutaten der zweiten Stufe', m3.sortKinds === '4/5/6/14' && m3.sortCycle === '1/4/8/6', m3.sortKinds + ' ' + m3.sortCycle],
    ['Solange Zelte stehen, endet die Partie nicht (E-019)', m3.tentsHold, String(m3.tentsHold)],
    ['Abbautrupp zerlegt Zelte in Planen und Gestaenge, der zweite kostet 20 % mehr', m3.crewWorks && m3.crewPrice, m3.crewDetail],
    ['Planenpresse und Schrottpresse machen Ballen und Buendel', m3.junkPress, m3.junkDetail],
    ['Annahme zaehlt rohe Planen fuer 5 Cent und zahlt Planenballen voll', m3.junkRaw && m3.junkSold, m3.junkRaw + ' ' + m3.junkSell],
    ['Jedes Geraeusch klingt und uebersteuert nicht, jede Bauteilart hat ihren Klang', m3.soundsOk, m3.sounds],
    ['Musik: beide Stuecke liegen im Repo und sind abspielbar', m3.musicOk, m3.music],
    ['Sortierer ohne Weiterweg meldet die falsche Sorte, mit Weiterweg laeuft sie ab', m3.deadSort === 'Falsche Sorte, kein Weiterweg' && m3.deadSortFixed, m3.deadSort + ' ' + m3.deadSortFixed],
    ['Volle Sorte laeuft nur weiter, wo sie abgenommen wird, sonst wartet sie am Sortierer', m3.overflowHolds && m3.overflowFlows, m3.overflowDetail],
    ['Sortierer laesst sich auf ein Band versetzen, Rueckgaengig stellt Band und Platz wieder her', m3.moveOnBelt && m3.moveRuns && m3.moveUndo, m3.moveOnBelt + '/' + m3.moveRuns + '/' + m3.moveUndo],
    ['Gewinnwertung: Bronze ab 1.000, Silber ab 1.750, Gold ab 2.500 Euro', m3.profit === '-/-/Bronze/Silber/Gold', m3.profit],
    ['Tasten waehlen alle Werkzeuge, gesperrte nicht', m3.hotkeys === 'belt/pal/ab/pl/sc/demo walk', m3.hotkeys],
    ['Schalter Laufen/Karte: Ziehen fuehrt die Figur oder verschiebt nur die Karte', m3.walkSwitch === 'true true', m3.walkSwitch],
    ['Sortierer direkt vor der Annahme: alles kommt an, kein Stau', m3.sortToAuto === '24 24 |', m3.sortToAuto],
    ['Sortierer direkt an der Sammelstation: Dosen in den Auswurf, PET geradeaus', m3.stSort === '00 11', m3.stSort],
    ['Baumodus: neuer Sortierer ist ausgewaehlt, zweiter Tipp wechselt die Sorte, Tipp auf Gebaeude waehlt es aus', m3.buildSelect === 'true true true', m3.buildSelect],
    ['Zeichnen laeuft bei jedem Ziel und Werkzeug ohne Fehler, auch Start und Ende', m3.drawAll === '', m3.drawAll],
    ['Spielstand merkt sich das Ziel', m3.savedPhase && newSave.ph === 2, `${m3.savedPhase}/${newSave.ph}`],
    ['Alter Spielstand: alles frei, Ausbau der Annahme und gestrichene Bandstufen erstattet', oldSave.ph === 7 && oldSave.money === 2300 + 37500 + 93750 && oldSave.up.belt === 2 && oldSave.up.auto === undefined && oldSave.up.range === 0, JSON.stringify(oldSave)],
    ['Versionsnummer in index.html und konstanten.js stimmt ueberein', versionOk, String(version)],
    ['Linkvorschau: Icons und Manifest liegen im Repo, Beschreibung stimmt ueberein', previewOk, linkFiles.length + ' Dateien' + (linkMissing.length ? ', fehlt: ' + linkMissing.join(', ') : '')],
  ];
  let failed = 0;
  for (const [name, ok, detail] of checks) {
    console.log(`${ok ? 'OK  ' : 'FEHL'} ${name}${ok ? '' : '  -> ' + detail}`);
    if (!ok) failed++;
  }
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
