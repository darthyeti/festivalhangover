# Festivalhangover

Inkrementell-Spiel mit Fabrikbau: Am Montagmorgen nach einem Festival wird ein
Campingplatz voller Pfandgut leergeraeumt, erst von Hand, spaeter mit Baendern,
Sortierern und Pressen. Auftraggeber und Tester ist Till. Das Spiel heisst seit dem
25.11.2026 auch im Spiel Festivalhangover (vorher Montagmorgen). Der Schluessel des
Spielstands behaelt den alten Namen.

`BRIEFING.md` ist die Uebergabe aus der Prototyp-Phase und die Referenz fuer
Spielregeln, Zahlen, bekannte Schwaechen und Meilensteine (M0 bis M5). Vor
Aenderungen an Regeln oder Zahlen dort nachlesen. Die Regeln in Abschnitt 3 nur
bewusst und nach Freigabe aendern.

## Technik

- Vanilla JS, Canvas 2D, keine Frameworks, kein Build-Schritt. Auslieferung
  statisch ueber GitHub Pages: https://darthyeti.github.io/festivalhangover/
- `index.html` enthaelt nur Canvas und Stil und laedt `js/eingabe.js` als ES-Modul.
- Module in `js/`, in Abhaengigkeitsrichtung:
  - `konstanten.js`: Kartengroesse, Sorten `TY`, Gebaeudetypen `BT` mit Rezepten,
    Verbesserungen `UPS`. Importiert nichts.
  - `zustand.js`: Spielstand `st`, Bedienzustand `ui` (Werkzeug, Drehung, Auswahl),
    Kamera `cam`. Importiert nur `konstanten.js`.
  - `welt.js`: `genWorld()`, Weltdaten (`grid`, `belts`, `blds`, `items`, `cells`,
    `blocked`), raeumliche Suche `near()`.
  - `logik.js`: Spielregeln (Baender, Maschinen, Stationen, Spielfigur), `update(dt)`.
  - `bauen.js`: `build`, `setBelt`, `demolish`, `buyUp`, `save`, `load`.
  - `ton.js`: Geraeusche und Ambiente per Web Audio, dazu die Musik aus `musik/`. Importiert nur `konstanten.js` und `zustand.js`.
  - `grafik.js`: Ebenen, Sprites, Zeichnen, Oberflaeche. Mit Abstand das groesste Modul.
  - `eingabe.js`: Einstiegspunkt mit Zeigerereignissen, Tastatur, Spielschleife und `__G`.
- Regeln fuer Module:
  - Importierte Variablen sind schreibgeschuetzt. `st` wird nur in `zustand.js`
    neu zugewiesen (`resetState()`), Weltdaten nur in `welt.js`. Veraenderlicher
    Zustand, den mehrere Module schreiben, gehoert als Feld in ein Objekt wie `ui`.
  - `konstanten.js` und `zustand.js` duerfen nichts aus den anderen Modulen
    importieren. Die uebrigen Module haengen zyklisch voneinander ab und duerfen
    einander deshalb nur innerhalb von Funktionen benutzen, nicht beim Laden.
  - `logik.js` importiert nichts aus `grafik.js`. Logik zeichnet nichts.
- Der Testzugang `window.__G` bleibt erhalten: `__G.step(sekunden)` spult ohne
  Bild vor, dazu `build`, `setBelt`, `demolish`, `buyUp`, `clear`, `setTool`, `setRot`,
  `undo`, `moveTo(gebaeude,x,y)`, `jam(gebaeude)`, `isOpen(k)`, `los` und `findPath`.
  `planBelt(ax,ay,bx,by)` liefert einen Bandvorschlag, `buildPlan(plan)` baut ihn.
  `__G.ui` gibt den Bedienzustand heraus, `crossOver(x,y)` setzt eine Kreuzung auf ein Band.
- Bandplaner (`bauen.js`): `planEnds()` bestimmt, wo ein Band an einem freien Feld,
  Band oder Gebaeude beginnen oder enden darf (an Gebaeuden nur rechtwinklig),
  `planBelt()` sucht den kuerzesten freien Weg mit den wenigsten Knicken. Die
  Eingabe haelt Start und Vorschlag in `ui.planA` und `ui.plan`.
- Kreuzung (`cross`, 1 Feld): je Achse ein Platz (`it`, `dr`, `wt`), ein Stueck faehrt in
  seiner Richtung geradeaus weiter. `crossOver(x,y)` ersetzt ein Bandfeld durch eine
  Kreuzung. Der Planer quert mit `ui.planCross` nur gerade Baender rechtwinklig
  (`straightBelt`, braucht aktuelles `topo()`), eine Kreuzung zaehlt wie sieben Bandfelder.
- `ui.menu` haelt das Spiel an: Die Schleife ruft `update()` dann nicht auf.
- Pause mit Bauen (E-026 a, Version 64, Till am 03.12.2026): `ui.pau`, Knopf neben Menue in der Kopfleiste und Leertaste. `update()` laeuft nicht, die Uhr steht, Eingaben und Bauen gehen weiter (anders als im Menue).
  Gilt auf allen Stufen. Die Zeitwertung misst damit die Anlage, nicht das Bautempo: Medaillen nach Tills naechsten Partien nachziehen. `drawPause()` zeichnet Rahmen und Hinweis, die Minikarte wird in der Pause weiter erneuert (`pauN`).
- Zelte abbauen: `welt.js` haelt die Fussabdruecke (`foot`, mit Verweis auf das
  gezeichnete Objekt) und berechnet `blocked` daraus neu (`setTentGone`). Abgebaute
  Zelte tragen `gone` und stehen im Spielstand als Indexliste `tents`. Die Bodenebene
  wird nur im Rechteck um das Zelt neu aufgebaut (`ui.groundDirty`), ein voller
  Neuaufbau dauert rund eine halbe Sekunde.
- Rueckgaengig (`bauen.js`): Jede Aenderung am Aufbau meldet sich ueber `rec()`.
  Eine Zeigergeste klammert ihre Aenderungen mit `stepBegin()` und `stepEnd()` zu
  einem Schritt. Neue Bauaktionen muessen `rec()` aufrufen, sonst fehlen sie im Stapel.
  Der Stapel liegt in `ui.undo`, fasst 40 Schritte und wird nicht gespeichert.
- Stauanzeige: `jam(b)` in `logik.js` liefert den Grund als Text oder einen leeren
  String und aendert nichts am Zustand. Die Grafik zeichnet daraus das Warnzeichen.
  Eine Kreuzung warnt seit Version 71 nicht, wenn das wartende Stueck nur vor einer Maschine steht, die von dieser Sorte genug hat, oder vor einem vollen Zwischenlager (`sated()`).
  Till am 04.12.2026: Seine Kistenpacker waren mit Leerkaesten satt, die Warnung sah nach einem Fehler aus. Rueckstau vor satten Abnehmern ist kein Stau.
  Seit Version 72 gilt dasselbe fuer Sortierer und Verteiler (`satedOut()`): keine Warnung, wenn alle Wege des wartenden Stuecks vor satten Abnehmern enden. Stationen warnen weiter, wenn ihr Band voll ist.
  Seit Version 100 (Till am 22.12.2026: gewollter Stau vor sieben Folienanlagen, rund zwanzig Warnzeichen) schaut `sated()` durch eine Reihe von Verteilern und Sortierern hindurch (`dep` begrenzt die Tiefe),
  und am Sortierer zaehlt bei der eigenen Sorte auch der Weiterweg. Eine fremde Sorte, ein Band ins Leere und eine Maschine mit vollem Ausgang warnen weiter.
  Version 101 (Till am 22.12.2026): `jamWhy(b)` liefert fuer Kreuzung, Verteiler und Sortierer zwei Zeilen fuer das Auswahlfenster (welche Sorte wartet, was am Ende ihres Wegs steht, `trace()`).
  Dazu eine Regel in `pushOut`: Auch geradeaus geht nichts in eine Kreuzung, hinter der nichts weiterfuehrt (`crossAway`), `satedOut()` zaehlt so eine Kreuzung nicht als Ausgang.
  Anlass: Tills Reihe aus Kreuzungen und Verteilern endete mit einer Kreuzung, darin blieb ein Stueck fuer immer liegen, die ganze Reihe warnte. Zwei Nachbauten von mir trafen die Bauform nicht: erst die Ursache lesen, dann die Regel aendern. Begruendung in D-25.
- Die Welt ist deterministisch (`WORLD_SEED`). Spielstand lokal in `localStorage`,
  Schluessel `montagmorgen2-v1` (der Name bleibt, sonst gingen Staende verloren).
  Format Version 2 (`v:2`): enthaelt auch Ware auf Baendern, in Sortierern,
  Verteilern, Kreuzungen, Maschinen und in der Annahme. Version 1 laedt weiterhin.
  Neue Felder so ergaenzen, dass aeltere Staende ohne sie laden.
- Beim Verlassen der Seite speichert das Spiel. Tests, die neu laden, brauchen
  deshalb einen frischen Browser-Kontext oder muessen das beruecksichtigen.
- Baender (`logik.js`): `updBelts` arbeitet jede Kette vom Ende her ab (`beltOrder`),
  neu berechnet bei `ui.orderDirty`. Wer `ui.topoDirty` setzt, setzt auch `ui.orderDirty`.
- Einmuendung im Reissverschluss (`rival` in `logik.js`): Ein Bandfeld nimmt kein zweites
  Stueck aus derselben Richtung, solange ein anderes Band fertig an ihm wartet.
- Ziele und Freischaltungen (M3): `GOALS` und `OPEN` in `konstanten.js`. `st.ph` ist das laufende
  Ziel, `goals()` in `logik.js` schaltet weiter. `isOpen(k)` in `zustand.js` sagt, ob ein Bauteil
  frei ist. Gesperrt wird nur in der Bedienung (Leiste, Tasten, Planer), nicht in `build()`,
  damit `__G` und Tests frei bauen koennen. Spielstaende ohne `ph` laden mit allem frei.
- Zielanzeige nur bis zum letzten Ziel (Version 53, Till am 30.11.2026): Im letzten Ziel ist alles freigeschaltet, `drawGoal()` zeichnet dann nichts mehr.
  Die Frist der naechsten Medaille steht stattdessen links in der Kopfleiste neben dem Sauberkeitswert, eine Meldung sagt beim Wechsel, was noch zu tun ist.
  Der Sauberkeitswert der Kopfleiste zaehlt seit Version 54 Pfand und Zelte gemeinsam (Wert des letzten Ziels, ein Zelt wiegt `TENT_W` Stueck), von Anfang an.
- Verbesserungen wirken ueber `stR()` (Umkreis der Stationen) und `bspd()` (Bandtempo) aus
  `zustand.js`. Die Annahme zaehlt fest `AUTO_RATE`, ihre fruehere Verbesserung wird beim
  Laden alter Staende erstattet. Sie soll der Engpass bleiben, der zu Maschinen fuehrt.
- Baender geben den Ueberschuss an Fortschritt ans naechste Feld weiter. So haengt der
  Durchsatz nicht an der Bildrate.
- Wege um Zelte (E-004): `los()` und `findPath()` in `welt.js`, `wayTo()` in `logik.js`.
  Figuren gehen geradeaus, solange kein Zelt im Weg ist, sonst ueber Feldmitten aussen herum.
  Maschinen und Baender sind kein Hindernis. Der Weg haengt als `path` an der Figur.
- Meldungen ueber der Karte: `toast(text)` aus `zustand.js`, laeuft auch im Menue weiter.
- Spielende (`finish()` in `logik.js`): Wiese, Tuete, Stationen und Annahme leer und seit drei
  Sekunden keine Bewegung (`ui.busyT`, gesetzt bei Bandtransport, laufender Maschine, Verkauf).
  Reste in der Anlage werden zu ihrem Wert gutgeschrieben und stehen in `st.rest`.
- Menge und Wertung (M4): `N_ITEMS` in `konstanten.js`, Leerkaesten anteilig. Zum Ausprobieren
  `?items=16000` an die Adresse haengen. Der Spielstand merkt sich die Menge (`n`) und laedt
  nicht, wenn sie nicht zur Wiese passt. `MEDALS` haelt die Zeitgrenzen der Wertung.
- Stufe Schwer (E-023 c, erster Schritt, Version 58): Auswahl auf dem Startbildschirm (`setHard` in `grafik.js`), gemerkt in `localStorage` unter `festivalhangover-stufe`, im Spiel `ui.hard`.
  Gleiche Flaeche, `HARD_ITEMS` Stueck Pfand. Seit Version 60 teilt ein Waldstreifen die Wiese quer ab dem Hof in oben und unten, der See liegt darin, Durchgaenge von drei Feldern an den drei Laengswegen (`OBS` in `welt.js`, Ellipsen, mit `p` eckig).
  Till wollte das so (01.12.2026): Die ersten Hindernisse liessen sich leicht umgehen, jetzt braucht es von Anfang an zwei Anlagen. Wer `OBS` aendert, erhoeht die Zahl in `lvl()`, sonst laedt ein alter Stand auf die neue Wiese. `solid` haelt je Feld 0 frei, 1 See, 2 Wald, `calcBlocked()` beginnt damit.
  Auf Hindernissen entstehen keine Lager und kein Pfand, Bauen, Bandplaner und Wege behandeln sie wie Zelte, die nie weggehen. `drawObs()` zeichnet sie mit eigener Zufallsfolge in die Bodenebene.
  Eigene Wertung (`MEDALS_H`, `PROFIT_H`: seit Version 59 Gold 43 min und 4.500 €, gesetzt nach Tills erster Partie mit 45:21 und 3.494 €, weiter beobachten), eigener Spielstand und eigene Bestwerte: `medals()`, `profit()`, `saveKey()`, `lvl()` aus `zustand.js`.
  Nirgends `MEDALS`, `PROFIT` oder `SAVE_KEY` direkt benutzen. Die doppelt so grosse Wiese (Option b) kommt erst, wenn sich die Hindernisse bewaehrt haben.
- Zwei Stufen seit Version 73 (Till am 04.12.2026): Der Startbildschirm bietet nur noch Normal und Schwer. Schwer ist die lange Wiese (`ui.big`, frueher Lang genannt), die fruehere mittlere Stufe (80 Felder mit Wald und See) ist nicht mehr waehlbar.
  Im Code heisst die lange Wiese weiter `big` und `lang` (`localStorage`, Spielstand `-lang1`), damit Staende und Bestwerte bleiben. Der alte Wert `schwer` fuehrt beim Start auf die lange Wiese, `wald` und `setHard(1)` erreichen die mittlere Stufe nur noch fuer Tests.
  Ihr Spielstand und ihre Bestwerte (`-schwer2`) bleiben im Browser liegen, werden aber nicht mehr geladen. Wo unten Lang steht, ist die heutige Stufe Schwer gemeint.
- Lange Partie (E-025 b, Version 65, Till am 03.12.2026): dritte Stufe `Lang` (`ui.big`, immer zusammen mit `ui.hard`, in `localStorage` als `lang`). Die Wiese ist 120 statt 80 Felder breit.
  Die Kartengroesse ist dafuer einstellbar: `MW`, `MH`, `WW`, `WH` sind `let` in `konstanten.js`, `setMap()` stellt um, Importe sind lebendig. `start()` ruft bei einem Wechsel `setMap()` und `dropLayers()` (alle Ebenen neu, Minikarte breiter).
  Nichts beim Laden eines Moduls aus der Kartengroesse berechnen: feste Felder nehmen `MAXC`. Der Testzugang liefert `__G.MW` als Getter.
  Vorn (`FW()`, 80 Felder) liegt unveraendert die Schwer-Wiese, dahinter erzeugt `genBack()` mit eigener Zufallsfolge die Buehnenwiese (58 Lager angestrebt, `BACK_ITEMS` Stueck, dichter, vierter Laengsweg `nPX()`).
  Bauzaun: `locked()` aus `zustand.js` gilt, bis vorn `OPEN2` (70 %) sauber sind. Solange sind alle Felder hinten `blocked`, die Stuecke hinten tragen `z` und liegen nicht in `cells` (niemand findet sie), `shut(x)` nimmt Zelte hinten aus.
  `goals()` zaehlt einmal je Sekunde (`frontDone()`, Anzeige `st.fp`) und ruft `openBack()`. `st.o2` steht im Spielstand (`o2`). Beim Laden toter Stuecke mit `z` nicht in `cells` suchen. `drawFence()` zeichnet Zaun, Abdunklung und Schild.
  Der Zaun ist eine echte Sperre mit Ansage, keine Kulisse. Grund fuer die zwei Abschnitte: Mehr Flaeche allein loest keinen zweiten Umbau aus, das Oeffnen schon.
  Gewinnwertung `PROFIT_L` seit Version 72: 10.500 / 8.500 / 6.500 € (mit zweiter Stufe und Rampe brachte Tills Partie 8.890 €, die alte Goldgrenze von 7.000 € war damit zu weich). Zeitwertung unveraendert.
  Wertung `MEDALS_L` und `PROFIT_L` seit Version 66: 42 / 50 / 65 min und 7.000 / 5.700 / 4.500 €, gesetzt nach Tills erster Partie (44:20 und 5.446 €, mit Pause). Die erste Schaetzung (Gold 72 min) lag weit daneben: Mit Pause kostet Umbauen keine Zeit. Spielstand und Bestwerte mit Anhang `-lang1`. Auf dem iPad ist die Leistung noch nicht gemessen.
- Gewuerfelte Wiese auf Schwer (E-032 a, Version 78, Till am 07.12.2026: Baeume und Seen bei jedem Start neu): `ui.seed` ist die Nummer der Wiese (1 bis 9999), 0 ist die feste Wiese von frueher (`OBS`).
  `obsList()` liefert bei einer Nummer `genObs(seed)` aus `welt.js`: Querriegel und Laengsriegel aus eckigen Waldstuecken zwischen den Wegen (die Wege bleiben als Durchgaenge frei), Seen im Riegel, freie Seen und Waeldchen, auch auf der Buehnenwiese.
  `okObs()` verwirft Anordnungen: Waldanteil vorn 5,5 bis 12 %, Hof und Vorplatz frei, jede freie Stelle vom Hof erreichbar. Bis zu 60 Versuche je Nummer, sonst die feste Wiese (bei 300 Nummern nie noetig). Lager und Pfand wuerfeln mit (`WORLD_SEED+seed*7919`).
  Die Pfandmenge ist immer gleich, die Zahl der Lager und Zelte schwankt um einige Prozent. `pickSeed()` in `eingabe.js`: ein Spielstand bringt seine Nummer mit (`ws`, ohne Feld 0), eine neue Partie wuerfelt oder nimmt `ui.seedNext` (Knopf auf dem Startbildschirm, `prompt`).
  Im Testlauf (`navigator.webdriver`) bleibt es bei 0, `__G.newSeed(n)` startet eine Nummer. Bestwerte gelten weiter je Stufe, nicht je Wiese: Sie sind damit nicht mehr streng vergleichbar, Till hat das so freigegeben.
- Wertstoffhof (E-034 a, ausgebaut mit E-035 b in einem Wurf, Version 87, Till am 10.12.2026: Die Komplexitaet der Verarbeitung soll tragen, nicht Sammeln oder Transport): dritte Kachel auf dem Startbildschirm,
  `ui.hof` (`setHard(3)`, in `localStorage` als `hof`), `hofOn()` aus `zustand.js`. Eigener Spielstand `-hof3`. Kein Pfand, keine Lager, keine Spielfigur, Ziehen mit dem ersten Werkzeug verschiebt die Karte.
  Haufen und Greifer: `genWorld()` setzt den Haufen `pile` (6 x 6 Felder, fest) und vier Endlager `ends` (fest, je Stoffgruppe eins). `updHof()` in `logik.js` laesst Lkw abkippen, der Takt haengt an der Stufe (`hofGap()`), im Endausbau waechst die Ladung (`hofN()`).
  Passt die Ladung nicht mehr auf den Haufen (`HOF_PILE`), warten bis zu `HOF_WAIT` Lkw, jeder weitere wird abgewiesen (`HOF_FINE`). Nach `HOF_OUT` abgewiesenen Lkw schliesst der Hof (`st.hof.over`, `update()` steht), `drawHofOver()` zeigt die Wertung.
  Der Greifer `gr` holt `GR_RATE` Stueck je Sekunde, irgendeines, und muss hoechstens `GR_R` Felder vom Haufen stehen (`grNear()`, sonst Warnung). Er ist die Stellschraube der Zufuhr, jeder weitere kostet das 1,6-fache.
  Stoffgruppen (`GRP`, `GRP_OF`): Metall, Kunststoff, Glas, Papier. Ein Sortierer mit `filter` ab 100 wirft eine ganze Gruppe aus (`fm(filter,sorte)` statt `===`), das Auswahlfenster zeigt im Hof Gruppen und Sorten zum Antippen.
  Endlager (`end`): nimmt alles, bezahlt die eigene Gruppe, alles andere ist ein Fehlwurf (`HOF_BAD`). Gemischte Ware (volle Kaesten, Paletten, Getraenkepaletten, Container) hat keine Gruppe und muss durch den Entpacker `ent` (`UNP`, Auswurf einzeln ueber `b.oq`).
  Die Annahme ist im Hof der Restmuell: nimmt alles, kostet `HOF_REST` je Stueck. Ihr Fenster bietet nur schnellere Baender.
  Linien: Metall (Schredder `shr`, Schmelzofen `ofen`, Giesserei `gie`, Walzwerk `walz`), Kunststoff (Muehle `mue`, Extruder `ext`, Folienanlage `fol`), Glas (Glasbrecher `bre`, Glashuette `hut`), Papier (Papierpresse `pap`, Papierfabrik `pf`). Sorten 15 bis 27.
  Die Ware aus dem Hauptspiel kommt per Lkw und ist hier Rohstoff: `setTools(hof)` stellt neben `TOOLS`, `HOT`, `HOTKEY` auch die Preise um (`VAL_H`, sonst `VAL_W`). `st.sold` hat 28 Plaetze.
  Baumenue mit Gruppen: Im Hof hat das Dock 15 Kacheln (`dockLay()` in `resize()`), vier davon sind Gruppen (`DGRP`), die eine zweite Reihe aufklappen (`ui.grp`, Flaeche `ui.flyR`). Wiese und Tutorial behalten das alte Dock. Solange eine Gruppe offen ist, zeichnet `drawPlanBar()` nichts (Version 88, von Till gefunden: Die Planleiste lag ueber der aufgeklappten Reihe).
  Gezaehlt wird fuer Ziele und Auftraege, was im richtigen Endlager ankam (`st.sold`). Die Ladung wird mit den Stufen bunter (`hofLoad()`).
  Optik: `hofGround()` zeichnet Betonplatten, Zufahrt und Bodenfelder, `drawPile()`, `drawBay()`, `drawGr()` die festen Teile und den Greifer, die Maschinen leihen sich die Aufbauten der Wiese (`MT`), die Farbe zeigt die Stoffgruppe.
  Stufen (Version 89, Till am 10.12.2026 mit Uebergabe der Designer-Rolle fuer eine Nacht, Entscheidungen und Begruendungen in `HOF_DESIGN.md`, vor Aenderungen am Hof dort nachlesen): `HOF_LV` haelt acht Stufen mit Lieferziel, Praemie,
  neuer Ware (`add`), neuen Bauteilen (`open`) und Lkw-Takt (`tt`). `st.hof.lv` ist die Stufe, `isOpen()` und `openAt()` aus `zustand.js` fragen im Hof `HOF_OPEN`, `sorts()` bietet nur Sorten an, die es schon gibt (`hofHas()`).
  Eilauftraege (`st.hof.o`, `nextOrder()`) laufen ab Stufe 2 daneben und bringen nur Geld. Spielstand `-hof3`, Bestwert `festivalhangover-best-hof3` (Stufe mal 1000 plus Eilauftraege). `HOF_ORDERS` gibt es nicht mehr.
  Bildzeichen: `hIcon()` zeichnet das Piktogramm je Maschine (Dock, Dach, Uebersicht), `gIcon()` das Zeichen je Stoffgruppe. Neue Hofmaschinen brauchen einen Zweig in `hIcon()` und einen Eintrag in `MT`.
  `drawOrder()` ist die Stufenkarte, `drawBook()` die Uebersicht der Linien (`ui.book`, das Spiel steht solange). Die Infokarte im Dock zeigt Rezepte als Bildfolge.
  Version 90: `drawLvUp()` zeigt beim Stufenwechsel fuenf Sekunden ein Banner (`ui.lvT`), ohne Greifer pulsiert der Rahmen um den Haufen mit Aufschrift, die Baender-Verbesserung steht auch im Fenster des Haufens.
  Version 91 (Till am 11.12.2026): Der Sortierer hat einen Schalter (`b.off`, im Spielstand `off`, gilt auch auf der Wiese): Aus laeuft alles geradeaus durch, nichts geht in den Auswurf. Wer umschaltet, setzt `ui.orderDirty`, sonst gilt der Speicher von `drains()` weiter.
  Im Hof schaltet der zweite Tipp auf den ausgewaehlten Sortierer (auf der Wiese wechselt er weiter die Sorte). Filter 104 ist die Gruppe Gemischt fuer den Entpacker (`fm()`). Eilauftraege ueber Zwischenprodukte tragen `z`, kommen hoechstens jedes zweite Mal und zahlen mehr.
  Version 92 (Till am 11.12.2026: Was mache ich mit den Leerkaesten?): Stufenkarte und Linienuebersicht sagen, dass Leerkaesten Kunststoff sind und direkt ins Endlager gehoeren. Ob die Muehle sie nimmt, steht als E-037 im Board.
  Version 93 (Till am 11.12.2026: sehr viele Getraenkekisten): volle Kaesten und Getraenkepaletten kommen seltener (`add` 0,8 und 0,1). Vorher waren nach dem Auspacken rund 77 % der Ware Glas und Leerkaesten. Begruendung und Rechnung in D-18.
  Version 94 (Till am 11.12.2026: mit den Getraenkepaletten schlagartig zu voll): keine Getraenkepaletten mehr im Lkw (ein Schub von 156 Stueck), der Endausbau beginnt mit `tt` 12 und zieht langsamer an (`hofGap()`). Die Stufenkarte nennt neue Ware als 'Lkw mit ...'. Begruendung in D-19.
  Version 95 (Till am 12.12.2026: als seltenes Stueck behalten): Getraenkepaletten kommen wieder selten (0,1), enthalten im Hof aber 4 statt 12 Kaesten (`UNP`). Die Wiese stapelt weiter 12. Begruendung in D-20.
  Version 96 (E-037 a, Till am 14.12.2026): Die Muehle nimmt 2 Leerkaesten oder 1 PET-Ballen. `any:1` in `BT` heisst: eine der Zutaten aus `inp` reicht, `b.ut` merkt sich die laufende (Spielstand `ut`, Abriss gibt sie zurueck). Texte schreiben dann 'oder' statt '+'. Begruendung in D-21.
  Version 97 (Till am 14.12.2026): Sorte 22 heisst Kunststoff-Flakes statt PET-Flakes, weil auch Leerkaesten hineingehen.
  Version 98 (Till am 16.12.2026: Sortierer leiten bei vollem Abzweig nicht weiter): `drains()` zaehlt einen Ring als Weiterweg (der Weg fuehrt zurueck zum selben Sortierer), gilt auch auf der Wiese. Vorher hielt ein voller Abzweig den ganzen Ring um den Haufen an.
  Von den Endlagern zaehlt nur das der eigenen Stoffgruppe, sonst lief der Ueberlauf in einen Fehlwurf. Sackgassen bleiben gesperrt. Begruendung in D-22.
  Version 99 (Till am 17.12.2026: nach 56 Minuten an der Ladung gescheitert, das Ende kam in sechs Minuten): Im Endausbau waechst die Ladung um 1 statt 2 je Minute (`hofN()`), der Takt endet bei 7 statt 5 Sekunden (`hofGap()`).
  `updHof()` meldet, wenn die Lkw mehr bringen, als die Greifer am Haufen holen (`ui.grW`, hoechstens alle zwei Minuten). Begruendung und Rechnung in D-23.
  Testspieler: `node tests/hofbot.js [--minutes 90] [--shot bild.png]`. Wer Preise, Praemien, Ziele oder den Takt aendert, laesst ihn laufen und traegt die Messung in `HOF_DESIGN.md` nach.
  Abriss legt Ware im Hof zurueck auf den Haufen. `goals()` und `finish()` tun im Hof nichts. Offen: Testspieler und Tutorial kennen den Hof nicht, alle Zahlen sind geschaetzt und noch nie von Hand durchgespielt.
  Ich hatte drei einzelne Schritte empfohlen, Till wollte alles auf einmal: Fehler in den Grundlagen (Greifer, Takt) koennen deshalb erst jetzt auffallen.
- Der Kreislauf (Versionen 102 bis 104, Till am 25.12.2026: freie Hand fuer ein stimmiges Gesamtbild). Entscheidungen und Begruendungen stehen in `KREISLAUF.md` (G-01 bis G-08), vor Aenderungen dort nachlesen.
  Module: `firma.js` haelt, was ueber eine Partie hinaus bleibt (Sterne, Ausruestung, Erfolge, Uebertragung, Schluessel `festivalhangover-firma`), `schau.js` zeichnet alles Neue (Saisonkarte, Festivalplatz, Unterfuehrung, Ideen, Zahlen, Erfolge, Nacht, Regen, Meer, Schlussszene).
  Hof Kapitel 2: `HOF_LV` hat zwoelf Stufen, die letzte hat `multi` (mehrere Lieferziele zugleich, `hofNeed()`) und wiederholt sich mit jedem Festival groesser (`h.fn`). `openFest()` zahlt Lohn und Ideen, setzt den Festivaltag (`h.fd`, keine Lkw) und beginnt den wachsenden Druck (`h.et`).
  Festivalgueter sind die Sorten 28 bis 32 (Stoffgruppe 5, Filter 105), sie gehoeren auf `site` (`welt.js`, `placeSite()` sucht in alten Staenden einen freien Platz). Fest stehende Bauteile prueft `fixB()`.
  Forschung: `FOR` in `konstanten.js`, Ideen in `h.id`, Stufen in `h.fo`, Abfrage ueber `fo(k)` in `zustand.js`. Nirgends `HOF_PILE`, `GR_RATE` oder `BT.lager.cap` direkt benutzen, sondern `pileMax()`, `grRate()`, `lagCap()`, `swT()`, `mSpd()`.
  Unterfuehrung `uf`: `ufPair()` verbindet Eingang (`en`) und Ausgang (`pt`), Ware steckt in `b.q`. `away(o,d)` sagt, ob Band oder Eingang in Richtung d wegfuehrt. Heizkraftwerk `kw`: `pow` in `BT`, kein Erzeugnis, `power()` setzt `b.pw` einmal je Sekunde.
  Kopieren: `copyRect`, `turnClip`, `pasteClip` in `bauen.js`, die Kopie liegt in `ui.clip`. Zahlen: `stat` und `b.ef` in `logik.js`, werden nicht gespeichert.
  Orte: `ORTE` in `konstanten.js`, Index gleich Nummer in `setHard()`, `ui.ort`, `ort()`. Neue Orte bekommen Mischung (`mix`), Menge (`n1`), Lager und Regeln dort, Farben des Bodens in `GTH` (`grafik.js`) und ein Bild in `ortIcon()`. `goalN(i)` statt `GOALS[i].need`, `openAt(k)` statt `OPEN[k]`.
  Ausruestung: `st.eq`, Abfrage `eqOn(k)`. Der Stand merkt sie sich, ein Wechsel wirkt erst in der naechsten Partie.
  Im Testlauf (`navigator.webdriver`) gibt es keine Erfolge, ausser mit `ui.erfOn`.
- Tutorial (E-024 a, erster Teil, Version 61): Knopf auf dem Startbildschirm, `startTut()` und `endTut()` in `grafik.js`. Solange `ui.tut` gesetzt ist, baut `genWorld()` eine Uebungswiese
  (ein Lager mit einem Zelt nahe am Hof, 94 Stueck), alles ist freigeschaltet, 500 Euro Startgeld, `save()` und `finish()` tun nichts, die Kamera folgt der Figur nicht.
  `TUT` haelt die Schritte: `ok()` ist die Bedingung zum Weiterschalten, `f()` liefert je Bild, was hervorzuheben ist (Rechteck, Geste der Hand, zwei Zeilen Text). `drawTut()` dunkelt ab, zeichnet Rahmen, Hand und die Karte oben links.
  Die Fuehrung sperrt keine Eingaben. Positionen kommen aus `DOCK` und aus den Gebaeuden, nie feste Zahlen: Wer Dock, Planleiste oder Bandplanung aendert, prueft das Tutorial mit.
  Neun Schritte seit Version 62: sammeln, abgeben, Station, Band, Sortierer, Dosenpresse mit Band, Karte bewegen, Abriss und Rueckgaengig, Abbautrupp. `U.e` haelt den Zustand eines Schritts und wird beim Weiterschalten geleert.
  Seit Version 63 (Till am 02.12.2026: mehr Baender) sitzt der Sortierer mitten im Band, die Presse steht drei Felder entfernt frei (`tutPr`), dazwischen plant der Spieler einen Abzweig, dann das Band zur Annahme. Der Abriss-Schritt markiert das Bandfeld naechst der Bildmitte.
  Zum Sortierer-Schritt legt `addItems()` Dosen nach, falls zu wenige uebrig sind. Der Rauchtest schaltet alle Schritte einmal durch.
- Preise: `price(k)` in `bauen.js`. Stationen werden je Stueck 12 % teurer, Maschinen je weiterer
  derselben Art um den Faktor `MORE`. Der Abriss erstattet immer den gezahlten Preis (`b.paid`).
- Doppelband (E-015): `widen(x,y)` in `bauen.js` gibt einem Bandfeld eine zweite Spur, sie haengt als `b`
  (`item`, `prog`, `from`) am Feld. Gleiches Tempo, doppelte Menge. `tryPush` nimmt die freie Spur (`pref` bevorzugt
  die zweite, damit Ware ihre Spur haelt), `mvLane` in `logik.js` bewegt jede Spur einzeln. Kostet `WIDE_COST` Aufpreis,
  der Abriss erstattet beides. Im Spielstand steht die zweite Spur als siebtes Element des Bandeintrags.
  Wer Bandware zaehlt oder leert, muss `t.b` mitnehmen. Werkzeug `wide` wirkt nur auf vorhandene Baender.
- Weiterreichen zwischen Kleinteilen (`pushOut` in `logik.js`): Ein Sortierer gibt an einen benachbarten
  Sortierer oder Verteiler nur geradeaus weiter, Verteiler und Sortierer in eine Kreuzung ebenfalls nur geradeaus. Sitzt ein Stueck laenger als zwei Sekunden fest, ist jeder Nachbar recht.
  Ausnahme seit Version 75 (Till am 04.12.2026): Ein Verteiler gibt auch seitlich in eine Kreuzung, wenn dahinter in dieser Richtung ein Band wegfuehrt (`crossAway`). Vorher blieb ein Abzweig, der mit einer Bruecke begann, ohne Ware:
  Tills linker Palettierer bekam nie PET-Ballen. Der Sortierer bleibt bei geradeaus.
  Nie zurueck (Version 83, Till am 08.12.2026): Die Ausnahme gilt nicht entgegen der Laufrichtung des Stuecks. Seit Version 80 gab der zweite Verteiler einer Reihe Verteiler, Bruecke, Verteiler die Ware zurueck in die Bruecke, beide Verteiler blockierten sich. Tills Dosenballen vor drei Palettierern standen.
  Seit Version 80 (Till am 07.12.2026) zaehlt hinter der Kreuzung auch eine Maschine, die Annahme, ein Lager, ein Kleinteil oder ein Band, das dort abknickt: Tills Palettierer standen direkt hinter den Bruecken und blieben leer.
- Sortierer oder Verteiler direkt an Annahme oder Maschine (Version 49): Durchlaufende Ware geht geradeaus hinein (`sink` in `pushOut`, auch in `straightOut` und `outCount`).
  Vorher gab ein Sortierer nur an Baender, Kleinteile und Kreuzungen weiter. Tills Reihe aus drei Sortierern direkt vor der Annahme stand deshalb komplett.
- Sortierer, Verteiler oder Kreuzung direkt an einer Station (Version 57, von Till gefunden): Sammelstation und Abbautrupp geben ohne Band dazwischen hinein (`small` in `pushOut` und `outCount`).
  Vorher gab eine Station nur auf Baender ab und meldete 'Kein Ausgang'. Maschinen bewusst nicht: Ein anliegender Sortierer ist dort meist der Zulauf, die fertige Ware liefe in ihn zurueck.
  Ausnahme seit Version 81 (Till am 07.12.2026): Maschinen und Lager geben in eine Kreuzung direkt an ihnen ab, wenn dahinter ein Weiterweg liegt (`crossAway`). Tills Pressen standen direkt unter einem querenden Band, die Bruecken darueber waren ihr einziger Ausgang, beide meldeten Stau.
  Enger seit Version 84 (08.12.2026, beim systematischen Durchgehen gefunden): Fuer Maschinen und Lager zaehlt hinter der Kreuzung nur ein Band, die Annahme, ein Lager (nicht von Lager zu Lager) oder eine Maschine, deren Rezept die Sorte braucht (`crossAway` mit `hard`).
  Sonst gab eine Maschine ihre Ware ueber die Bruecke zurueck in den eigenen Zulauf (Verteiler, Bruecke, Maschine), ein Lager schob alles zurueck und blieb leer.
  Letzter Ausweg (E-033 a, Version 85, Till am 10.12.2026): Hat eine Maschine oder ein Lager gar keinen Ausgang nach diesen Regeln, zaehlt ein anliegender Verteiler oder Sortierer als Ausgang, auch hinter einer Bruecke (`lastOuts`).
  Mit einem Band am Ausgang nimmt sie nur das Band, bestehende Anlagen verhalten sich wie vorher. Die fertige Ware laeuft dann in dem Strang mit, an dem das Kleinteil haengt.
  Zulauf ist nie Ausgang: `outVia()` prueft den Weg hinter den Kleinteilen (Band, das wegfuehrt, passender Abnehmer oder seitliches Band am letzten Kleinteil), und `b.inD` merkt sich je Gebaeude, von welcher Seite Ware hereinkam (im Spielstand als `ind`, Versetzen setzt es zurueck).
  Die erste, einfache Fassung schob am Ende jeder Kette die Ware zurueck und liess Lager leer: Das fiel nur durch `tests/kombi.js` auf.
- Ueberlauf am Sortierer (seit Version 31): Ist der Auswurf voll, laeuft die eigene Sorte nur weiter, wenn `drains(b)` in `logik.js` auf dem Weiterweg
  einen Abnehmer findet (Annahme oder Maschine mit passendem Rezept). Sonst wartet sie. Das Ergebnis liegt in `drainC` und gilt, bis `beltOrder()` neu laeuft.
  Grund: Tills Zeltkette stand dauerhaft, weil uebergelaufene Planen in einem Sortierer ohne Weiterweg steckten.
- Kurve hinter einer Kreuzung (Version 74, Till am 04.12.2026): Muendet eine Kreuzung seitlich in ein Band, zeichnet `topo()` dem Band einen Zulauf (`crossIn` in `bauen.js`), sonst sah die Kurve unter der Bruecke abgeschnitten aus. Nur Bild, die Logik lieferte schon vorher.
- Kurve am Verteiler oder Sortierer: Hat er keinen geraden Ausgang, gibt er auch auf ein Band direkt daneben ab,
  das quer wegfuehrt (`sideOuts`, `straightOut` in `logik.js`). `topo()` zeichnet dem Band dafuer einen Zulauf.
- Sorten am Sortierer: `sorts()` in `zustand.js`. Rohware immer, mit freier Dosenpresse auch Dosenballen, mit freier PET-Presse auch PET-Ballen,
  damit sich Ballen von Pressen draussen aus dem gemischten Band holen lassen.
- `beltSwap(k,x,y)` setzt Verteiler oder Sortierer direkt auf ein Bandfeld, wie `crossOver`. Auch `moveTo()` (Versetzen) darf beide auf ein Bandfeld setzen.
- Zelte als Sperrmuell (E-019): Der Abbautrupp (`ab`) ist eine Station mit anderem Ziel, `isSt(b)` in `zustand.js` gilt fuer beide.
  Seine zwei Arbeiter (`h.ab`) suchen mit `nearTent()` das naechste Zelt auf der ganzen Wiese (`abR()` ist seit Version 28 unbegrenzt, von Till nach T-014 so gewuenscht), bauen es in `TENT_TIME` ab (`setTentGone`)
  und bringen `TENT_LOAD` als Ladung zurueck. Sorten 8 (Planen) und 9 (Gestaenge) sind Rohware (`JUNK`), 10 und 11 ihre Ballen
  aus `pl` und `sc`. `st.tl` und `st.tt` (Zelte uebrig, gesamt) setzt `goals()` in jedem Schritt. Die Partie endet erst bei `st.tl===0`.
  Die Sorten sind nicht mehr fortlaufend: `sorts()` liefert die waehlbaren, `nextSort(f)` die naechste. Arrays ueber Sorten haben zwoelf Plaetze.
  Der Testspieler kennt die Kette nicht und baut Zelte von Hand ab, sobald Geld uebrig ist.
- Zweite Stufe der kurzen Ketten (E-027 b, Version 67, Till am 03.12.2026: eine weitere Verarbeitungsebene fuer das spaete Spiel): Kastenstapler `ks` macht aus 12 vollen Kaesten eine Getraenkepalette (Sorte 12),
  die Containerpresse `cp` aus 3 Planenballen und 2 Schrottbuendeln einen Wertstoffcontainer (Sorte 13), je das Anderthalbfache der Zutaten. Beide oeffnen erst mit dem letzten Ziel (`OPEN` 7), Tasten F und G.
  Der Sortierer kennt dann auch volle Kaesten, Planenballen und Schrottbuendel. Arrays ueber Sorten haben jetzt 14 Plaetze (`st.sold`). Das Dock hat zehn Maschinenkacheln (`G` in `DOCK`): Wer `TOOLS` aendert, passt die Gruppengroessen an, sonst fallen Abriss und Drehen heraus.
  Till will darauf die Verladerampe (E-027 a) aufsetzen und fragte nach einem Pufferlager, das steht als E-028 im Board.
- Rezepte an die Wiese angepasst (E-029 a, Version 68, Till am 04.12.2026: mehr Kaesten als Flaschen, mehr Plastik als Dosen): Palettierer 4 Dosenballen und 4 PET-Ballen fuer 45 € in 16 s (vorher 8 und 3 fuer 67,50 € in 24 s),
  Kistenpacker 12 Glas und 1 Leerkasten fuer 3,70 € in 6 s (vorher 20 Glas fuer 4,65 € in 10 s), Getraenkepalette 66,50 €. Das Ziel Paletten in Serie braucht 20 statt 10.
  Grund: Die Pressen liefern gleich viele Dosenballen wie PET-Ballen, vorher blieben rund 62 % der PET-Ballen und 61 % der Leerkaesten uebrig. Ein Rest von rund 36 % Leerkaesten bleibt bewusst.
  Die Wiese ist unveraendert, Spielstaende und Bestwerte gelten weiter. Wer Rezepte aendert, rechnet sie gegen die Anteile der Wiese (45 % Dosen, 30 % PET, 25 % Glas, 3,25 % Leerkaesten) und zieht `BRIEFING.md` nach.
- Zwischenlager (E-028 a, Version 69, Tills Idee vom 03.12.2026: Ueberproduktion laeuft sonst direkt in die Annahme): Bauteil `lager`, 2 x 2 Felder, 150 €, frei ab Ziel 5, Taste H.
  `b.buf` ist eine Warteschlange bis `BT.lager.cap` (40), `accept()` nimmt jede Sorte, `updBld` gibt das vorderste Stueck auf jedes Band, das wegfuehrt. Fuer `sink` und `drains` zaehlt es als Abnehmer.
  `jam()` meldet 'Lager voll' oder fehlenden Ausgang. Abriss, Spielende, Speichern und Laden behandeln den Vorrat eigens: Ein Lager hat kein Rezept, Code mit `BT[k].inp` trifft es nicht.
  Es faengt Schuebe ab, keine dauerhafte Ueberproduktion. Maschinen nehmen ohnehin das Doppelte ihres Rezepts als Vorrat an (`accept`).
- Verladerampe (E-028 a, Version 70): Bauteil `rampe`, 3 x 3 Felder, 1.000 €, frei mit dem letzten Ziel, Taste J. Rezept seit Version 72: 6 Paletten, 1 Getraenkepalette, 1 Wertstoffcontainer in 10 s zu einer Lkw-Ladung (Sorte 14, 520 €, einzeln 372,50 €). Bis Version 71 waren es 5 Paletten fuer 460 €:
  In Tills erster Partie (T-031, 53:21 und 8.890 €, 24 Ladungen) blieben 89 Paletten uebrig, die Getraenkepalette war der Engpass (30 gegen 46 Container und 209 Paletten).
  `sell:true` in `BT`: Die fertige Ladung wird in `updBld` sofort bezahlt und gezaehlt (`st.sold[14]`), sie braucht kein Band zur Annahme und hat keinen Ausgang. Das Verhaeltnis folgt den Mengen der Wiese (auf Lang rund 234 Paletten, 43 Getraenkepaletten, 43 Container).
  `drawRampe()` zeichnet Halle und Lkw (`truck()`): Er fuellt sich, faehrt nach jeder Ladung ab, ein leerer rollt nach. Damit hat der Lkw eine echte Aufgabe (vorher Kulisse, siehe Kein Lkw weiter unten).
  Der Sortierer kennt mit der Rampe auch Paletten, Getraenkepaletten und Container. `st.sold` hat 15 Plaetze. Das Dock hat 20 Kacheln und ist bei 1280 Breite voll (`s` 54, engere Abstaende): Fuer weitere Bauteile braucht es eine andere Loesung.
  Das Auswahlfenster schreibt Rezepte mit mehr als zwei Zutaten untereinander.
- Stuehle, Grills und Feuerstellen (Version 56, Till am 30.11.2026): Sie gehoeren zu einem Lager (`camps`) und verschwinden, sobald dessen letztes Zelt oder Pavillon abgebaut ist.
  `buildGround` laesst sie dann weg (`o.ce`), `setTentGone` baut dafuer das Rechteck des ganzen Lagers neu. Abgeleitet aus dem Zeltstand, nichts Neues im Spielstand.
- Boden nach Zeltabbau: `buildGround(R)` wuerfelt ausserhalb des Rechtecks nur und zeichnet nicht (`inR`), `grassNear` merkt sich die Halme am Weg.
  Die Zufallsfolge muss dabei gleich bleiben, sonst passt der Ausschnitt nicht zum Rest.
- Abriss verliert keine Ware: `unloadTo()` legt alles, was ein Bauteil traegt, in die
  Tuete der Spielfigur.
- Auslieferung ohne gemischte Dateien: `VERSION` in `konstanten.js` und die
  Importtabelle in `index.html` tragen dieselbe Nummer (`?v=N` an jedem Modul).
  Bei jedem Pull Request mit Spielcode beide um eins erhoehen. Der Rauchtest prueft,
  dass sie zusammenpassen und kein Modul fehlt. Das Menue zeigt die Version an.
- Baumenue als Dock (E-022 a, Version 45): `drawToolbar()` in `grafik.js` zeichnet eine schwebende, abgerundete Leiste unten mittig, die Wiese (`VIEW`) reicht
  bis zum unteren Rand. `DOCK` haelt Lage und Kachelpositionen, vier Gruppen (Bewegen, Baender, Sammeln und Maschinen, Werkzeug) in der Reihenfolge von `TOOLS`.
  Kacheln zeigen nur Symbol und Preis. `drawDockInfo()` zeigt darueber Name, Preis und Wirkung (`toolInfo`, bei Maschinen das Rezept aus `BT`), sechs Sekunden
  nach der Wahl und am PC unter dem Mauszeiger (`ptr.mouse`). Tastenkuerzel stehen nur mit Maus an den Kacheln. Planleiste und Bedienhinweis sitzen ueber dem Dock,
  Zeiger im Dock zaehlen nicht als Wiese (`inRect(p,DOCK)` in `eingabe.js`). Die Kopfleiste (`drawTop`, Version 46) besteht aus drei schwebenden Feldern im selben Stil (`pill`, `topBtn`),
  `VIEW` ist die ganze Flaeche. `TOPY` ist die Hoehe, die oben belegt ist: Zielanzeige, Minikarte und Auswahlfenster beginnen darunter.
  Alle schwebenden Felder (Dock, Kopfleiste, Zielanzeige, Minikarte, Auswahlfenster, Planleiste, Meldung) zeichnen ihren Hintergrund ueber `card()`. Neue Felder ebenso, keine eigenen Farben.
  Menue, Start- und Endbildschirm (Version 47) nutzen `card()` und die grossen Knoepfe aus `bigBtn()` (gruen fuer Start, blaugruen fuer Weiter, rot fuer Loeschen).
- Schalter Laufen/Karte (Version 44, von Till am 30.11.2026 gewuenscht): Ein zweiter Tipp auf das Feld Laufen schaltet `ui.walk` um (`setWalk` in `grafik.js`).
  An: Die Figur folgt dem Finger. Aus: Ziehen verschiebt die Karte, die Figur bleibt stehen, Antippen waehlt weiter Gebaeude aus.
  Grund: Auf dem iPad gibt es sonst kein Verschieben mit einem Finger, die Figur lief immer mit. Gemerkt in `localStorage` unter `festivalhangover-laufen`.
- Auswaehlen im Baumodus (Version 48, Till am 30.11.2026): Mit einem Bauwerkzeug waehlt ein Tipp auf ein vorhandenes Gebaeude es aus (`ui.sel`), das Werkzeug bleibt.
  Ein frisch gesetzter Sortierer ist sofort ausgewaehlt, ein weiterer Tipp auf den ausgewaehlten Sortierer wechselt mit dem Sortierer-Werkzeug die Sorte.
  Grund: Nach dem Setzen kam man nur ueber Laufen oder Karte an das Auswahlfenster. Die Stelle steht in `pUp` in `eingabe.js`.
- Tasten am PC: `HOT` in `konstanten.js` ordnet 1 bis 0, Q, E, T und X den Werkzeugen zu, `HOTKEY` ist die Umkehrung fuer die Beschriftung der Leiste.
  R dreht, Z macht rueckgaengig, Esc waehlt Laufen, W, A, S, D und die Pfeile bewegen die Kamera.
- Ton (E-020): `sfx(name,x,y,k)` aus `ton.js` spielt ein Geraeusch aus `FX`, mit `name==='sel'` den Klang der Bauteilart `k` aus `SEL`.
  Mit Ort klingt es nur im Bild und von der passenden Seite. `GAP` begrenzt, wie oft dasselbe Geraeusch je Sekunde kommt.
  Der Tonkontext entsteht erst beim ersten Tippen (`wake()`), vorher und im Testspieler ist alles stumm. `amb()` laeuft in der Spielschleife
  (einzelne Windboeen und Voegel, dazwischen Stille. Nichts laeuft durchgehend: Till fand erst das Brummen, dann das Dauerrauschen stoerend). Lautstaerken stehen im Menue und in `localStorage` unter `montagmorgen2-ton`.
  Der Lead Dev kann nicht hoeren: Der Rauchtest rechnet jedes Geraeusch per `OfflineAudioContext` und prueft nur Pegel. Wie es klingt, beurteilt Till.
  Kein `DynamicsCompressor` verwenden, er macht in Chromium kurze Geraeusche um den Faktor vier leiser.
- Musik (E-020, Version 40): zwei gemeinfreie Stuecke (CC0) als MP3 in `musik/`, Quellen in `musik/LIZENZ.md`. `music(dt)` in `ton.js` spielt sie im Wechsel
  ueber ein Audio-Element, dazwischen ein bis zwei Minuten Stille, das erste Stueck zwoelf Sekunden nach dem ersten Tippen. Eigene Lautstaerke im Menue (`vol.m`, Standard leise).
  Die Liste steht in `MUSIC`, der Rauchtest prueft, dass jede Datei ausgeliefert wird. MP3 statt OGG, weil aeltere iPads kein OGG abspielen.
- Alle Grafiken im Spiel entstehen per Code. Die einzigen Bilddateien sind die Icons in `assets/icons/`.
- Linkvorschau und Homescreen (29.11.2026): Beschreibung, `manifest.webmanifest` und fuenf Icons, Motiv Pfanddose (von Till gewaehlt). `node tests/tools/make-icons.mjs dose`
  zeichnet sie mit `itemShape` aus `grafik.js` neu, `--sheet datei.png` erzeugt ein Vergleichsblatt aller Motive. Die neuen Links im Seitenkopf tragen kein `?v=`,
  sonst wird die Versionspruefung rot. `display` steht bewusst auf `browser`: Als eigene App haette das Spiel auf dem iPad einen getrennten Speicher ohne Tills Spielstand.
  Kein Service Worker, keine Open-Graph-Tags (wenn, dann fuer alle Spiele gemeinsam).
- Baender zeichnen (Version 42): `drawBelts(liste)` in `grafik.js` malt alle sichtbaren Bandfelder in Schichten (Schatten, Vorderwand, Rand, Fuge, Laufflaeche, Pfeile),
  jede Schicht als ein Pfad. Spaetere Schichten ueberdecken fruehere, deshalb laeuft an Einmuendungen und Knicken kein Rand quer ueber die Laufflaeche.
  Nicht wieder je Feld einzeln mit Rand zeichnen. `beltParts(t)` liefert die Haelften eines Felds, ein seitlicher Zulauf hat die Breite seines Herkunftsbands.
  Farben stehen in `BELT`. Gelb ist dem Rand des Doppelbands vorbehalten, die Bruecke der Kreuzung hat ein Gelaender aus Stahl.
  Die Kreuzung (`drawCross`) zeichnet eine Achse so breit wie ein anliegendes Doppelband (seit Version 43), sie traegt aber weiter nur ein Stueck je Achse.
- Eigene Form je Maschine (E-031 c, Version 79, Till am 07.12.2026: am Gebaeude war nicht zu erkennen, zu welcher Linie es gehoert und welche Stufe es ist). Loest die Vorgabe vom 20.11.2026 (keine Aufbauten) ab.
  `mTop()` in `grafik.js` zeichnet den Aufbau je Maschine: Dosenpresse mit Stempel und Zylinder, PET-Presse mit Schieber und Trichter, Kistenpacker mit Greifer an einer Schiene, Palettierer mit Roboterarm und Holzpalette,
  Planenpresse mit zwei Walzen, Schrottpresse mit gezahnten Backen, Kastenstapler mit Hubmast, Containerpresse mit gerippter Mulde und zwei Zylindern. Teile duerfen ueber die Deckflaeche hinausragen.
  Farbe zeigt die Linie (`col` in `BT`): Dosen und PET blau, Glas bernstein, Zelte gruen. Die zweite Stufe (`s2` in `BT`: Palettierer, Kastenstapler, Containerpresse) hat ein hoeheres Gehaeuse und zwei gelbe Winkel an der Vorderwand, die erste einen.
  Maschinen in einer Reihe untereinander (Version 82, Till am 07.12.2026): Steht direkt darueber ein Gebaeude (`mUp`), sitzen die Zaehler auf dem eigenen Dach statt darueber, und Hubmast und Zylinder ragen nicht hinaus. Sonst verdeckten sie Lampe, Fortschritt und Winkel der Maschine darueber.
  Neue Maschinen bekommen einen eigenen Zweig in `mTop()`, eine Farbe aus der Familie ihrer Linie und gegebenenfalls `s2`. Die Dock-Kacheln zeigen weiter Farbe und Ware.
- Optik: Bauteile haben einen Koerper (Deckflaeche nach oben versetzt, dunklere Vorderwand, Schlagschatten
  nach rechts unten). Maschinen unterscheiden sich durch Farbe und Sichtfenster, nicht durch Aufbauten
  (von Till am 20.11.2026 so gewuenscht).
- Grafikdurchgang (E-020, Version 34): `drawFalls()` laesst abgebaute Zelte zusammenfallen (Eintraege in `ui.falls` aus `setTentGone`).
  `drawLight()` legt in den ersten 22 Minuten kuehles Morgenlicht mit warmer Sonne von links ueber die Karte, als ein einziger Verlauf.
  Saubere Wiese: `fresh` haelt je Feld 0 bis 1 (Feld und Nachbarn leer, kein Weg, kein Hof), `updFresh()` laeuft alle 0,6 Sekunden mit der Minikarte.
  `freshL` ist ein Bild mit einem Pixel je Feld und wird weich hochskaliert ueber den Boden gelegt. Blumen malt `paintFlowers()` einmalig in die Bodenebene,
  `flP` merkt sich die bemalten Felder, `buildGround` loescht die Merker. Blumen je Bild einzeln zu zeichnen war gemessen zu teuer.
- Rahmen und Leben (E-020, Version 35): `drawStart()` zeigt den Startbildschirm, solange `ui.start` gilt. Das Spiel steht dann wie im Menue.
  Im Testlauf (`navigator.webdriver`) wird er uebersprungen. `drawEnd()` zeichnet zwei Wertungen (E-021): Zeit mit Medaille (`MEDALS`) und Gewinn, also das Geld in der Kasse, mit Muenze (`PROFIT`),
  dazu Konfetti und die Bestwerte (`festivalhangover-best` und `festivalhangover-best-geld` in `localStorage`, gesetzt in der Spielschleife). Maschinen: Luefter, Dampf nach jedem Stueck (`b.puT`), Ware springt heraus.
- Abschlusseffekt (Version 55, Till am 30.11.2026: mehr Effekt am Ende): Bei `st.done` verschwindet die Anlage in einer schnellen Welle von links nach rechts (`endAt`, nur im Bild, Daten und Spielstand bleiben),
  dahinter blueht die Wiese auf (`endBloom()` malt grosse Blumen in die Bodenebene), die Kamera faehrt auf die ganze Wiese heraus, Dock, Zielanzeige und Minikarte sind weg.
  Der Endbildschirm kommt `END_T` Sekunden spaeter und blendet ein. Tests, die ihn sofort sehen wollen, setzen `ui.endT` entsprechend zurueck.
- Kulisse des Startbildschirms (Version 50, Till am 30.11.2026: wuester, es ist der Morgen danach): `startScene()` in `grafik.js` zeichnet schiefe Zelte, ein eingefallenes,
  Schnuere von der Seite zum Boden (`drawTent` mit `nl` laesst die Schnuere der Draufsicht weg, die standen sonst in den Himmel ab), Matsch, Muellsaecke, einen zerknickten Pavillon, einen umgekippten Campingstuhl und rund 200 Stueck Muell (`stJunk`, einmal gewuerfelt).
- Kein Lkw: Version 35 und 36 hatten einen Lkw als Kulisse an der Annahme. Till verstand seinen Sinn nicht und liess ihn am 25.11.2026 entfernen.
  Kulisse, die wie eine Spielmechanik aussieht, aber keine ist, verwirrt. Nicht wieder einbauen, ohne ihm eine echte Aufgabe zu geben.
- Letzte Stuecke: Liegen hoechstens `LAST_N` Stueck auf der Wiese, markiert `lastItems()` in `grafik.js` sie
  blinkend auf Karte und Minikarte.
- Kamera: `clampCam()` laesst oben und unten Luft ueber den Wiesenrand hinaus, damit Zielanzeige,
  Minikarte und Planleiste keinen Teil der Wiese dauerhaft verdecken. Solange das Auswahlfenster offen ist (`ui.sel`),
  gibt es auch rechts Luft in Fensterbreite. Das Fenster hat oben rechts einen Knopf zum Schliessen.
- Hochformat (Version 76, Till am 06.12.2026: das Spiel soll auf dem iPad quer starten): Eine Seite im Browser kann die Ausrichtung nicht festlegen (Safari kennt keine Sperre, das Manifest wirkt nur als eigene App, und die ist wegen des Spielstands bewusst aus).
  Stattdessen setzt `resize()` auf Geraeten mit Finger (`pointer:coarse`) im Hochformat `ui.port`: `drawPort()` zeigt nur die Bitte ums Drehen, `update()` laeuft nicht, Zeiger werden verworfen. Am PC gilt das nicht.
- Handy im Querformat (E-030 b, Version 77, Till am 07.12.2026): Ist das Fenster hoechstens 540 Punkte hoch und breiter als 16:10, fuellt die Flaeche die volle Breite. Dafuer schrumpft die logische Hoehe: `H` ist `let` in `konstanten.js`,
  `resize()` ruft `setH()` (zieht `VIEW.h` nach) und setzt `DOCK.y` und `DOCK.ty` neu. Die Breite `W` bleibt 1280, alles wird rund ein Drittel groesser als mit Balken. Tablet und PC behalten 800.
  Nichts beim Laden eines Moduls aus `H` ableiten, was unten sitzt. Start-, End- und Menuefenster sind hoechstens 470 hoch und passen. Bekannte Grenze: Das Auswahlfenster kann bei sehr niedriger Hoehe ins Dock ragen.
  Bewusst kein eigener Handy-Aufbau (Option a): erst pruefen, ob Bauen mit dem Finger auf dem Handy traegt.
- Texte im Spiel auf Deutsch, keine Gedankenstriche als Satzzeichen.
- Tablet und Desktop gleichwertig, Zielgroesse ab 1180 x 820.
- Der Code ist sehr dicht geschrieben (lange Zeilen, kurze Namen). Beim Aendern
  den Stil der Umgebung beibehalten, nicht nebenbei umformatieren.

## Befehle

- Starten: ES-Module laden nicht per Doppelklick von der Festplatte. Lokal
  `python3 -m http.server 8000` im Repo-Wurzelverzeichnis starten und
  `http://localhost:8000/` oeffnen, oder die Pages-Adresse nutzen.
- Alle Pruefungen: `node tests/alle.js` startet `smoke.js` (Wiese), `hof.js` (Wertstoffhof, Kapitel 2, Saison) und `kombi.js` zugleich (rund 70 Sekunden).
  Vor jedem Commit an Spielcode ausfuehren. Neue Pruefungen fuer Hof und Saison gehoeren nach `hof.js`.
- Bogen des Hofs: `node tests/kreis.js [--greifer 3]` spielt mit idealer Logistik bis zum zweiten Festival. Nach Aenderungen an Rezepten, Ladung oder Stufen laufen lassen.
- Kombinationen: `node tests/kombi.js` baut 271 kurze Ketten aus Verteiler, Sortierer, Bruecke, Maschine und Lager und prueft, dass Ware ankommt und nichts zuruecklaeuft (rund zehn Sekunden).
  Wer `pushOut`, `crossAway` oder `accept` aendert, laesst es zuerst laufen und ergaenzt neue Bauformen dort.
- Testspieler: `node tests/bot.js [--stations 2] [--belt 0] [--range 2] [--items N] [--double] [--minutes 240] [--ort dorf]`
  spielt eine ganze Partie automatisch (rund eine Minute Rechenzeit) und gibt Zeiten je Ziel,
  Verlauf und Kaeufe aus. Werkzeug fuer das Balancing. Er baut eine feste Anlage, sein Bauplan
  steht in `play()`. Seine Zeiten sind eine Untergrenze, ein Mensch zoegert und plant.
- Bei Umbauten ohne gewollte Verhaltensaenderung zusaetzlich alt gegen neu
  vergleichen: `Math.random` und `requestAnimationFrame` per Init-Skript
  festlegen, dieselben Eingaben abspielen, Zustand und Canvas-Bild vergleichen.

## Git

- `main` ist geschuetzt: kein direkter Push, Aenderungen nur per Pull Request,
  gemergt wird per Squash.
- Till hat am 18.11.2026 dauerhaft freigegeben, dass der Lead Dev Pull Requests
  selbst anlegt und per Squash mergt. Voraussetzung: Rauchtest gruen und der Stand
  ist geprueft. Entscheidungen mit Tragweite laufen weiterhin vorher ueber das Board.
- Nach dem Merge loescht GitHub den Arbeitsbranch. Fuer die naechste Aufgabe den
  Branch frisch von `origin/main` aufsetzen.

## Rollen und Modelle

- Die Hauptsession ist Lead Dev und laeuft auf Fable 5.2.
- Subagenten laufen ausschliesslich auf Sonnet. Das ist in `.claude/settings.json`
  ueber `CLAUDE_CODE_SUBAGENT_MODEL` gesetzt. Zusaetzlich bei jedem Agent-Aufruf
  `model: "sonnet"` angeben.
- Keine Agenten vom Typ `fork` starten: ein Fork erbt immer das Modell der Hauptsession.

## Kontext

- Auto-Compact soll bei etwa 60 % Fuellgrad greifen (`autoCompactWindow` in
  `.claude/settings.json`). Wichtige Zwischenstaende deshalb im Entwickler-Board
  oder im Repo festhalten, nicht nur im Chat.

## Entwickler-Board

- Das Board ist ein Artifact auf claude.ai. Dort werden Entscheidungen gepitcht
  und Tests bereitgestellt. Link: siehe unten.
- Entscheidungen mit Tragweite (Architektur, Stack, Scope) erst im Board pitchen
  und die Freigabe abwarten, bevor sie umgesetzt werden.
- Zu jeder Entscheidung gehoeren: Optionen, Empfehlung, Risiken.

Board: https://claude.ai/artifact/H2FAjzrJ3EDxAqYzoPM1c5

Die Quelle der Board-Seite liegt in `board/index.html`. Inhalte (Status, Entscheidungen,
Tests) stehen in der Datenbank des Artifacts, nicht im HTML: Collections `decisions`
(IDs E-001 ...), `tests` (IDs T-001 ...) und das Dokument `meta/status`.
Erledigte Eintraege zeigt das Board im Reiter Archiv, die Reiter Entscheidungen und Tests nur Offenes.

## Kommunikation

- Sprache: Deutsch.
- Keine Em-Dashes.
- Unkluge Entscheidungen nicht bestaetigen, sondern begruendet widersprechen.
- Recherche nur mit serioesen Quellen.
