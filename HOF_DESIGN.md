# Wertstoffhof: Entscheidungen des Lead Dev als Designer

Till hat am 10.12.2026 die Designer-Rolle fuer den Wertstoffhof bis zum naechsten Morgen uebergeben:
"Ich moechte, dass du dir dazu Gedanken machst und diesen Spielmodus vollstaendig selbst baust. Wenn du Fragen hast,
ueberlege, wie ich antworten wuerde, oder schau, wie vergleichbare Spiele das geloest haben. Notiere deine Entscheidung
und Begruendung." Diese Datei ist das Protokoll. Jede Entscheidung laesst sich einzeln zuruecknehmen.

Vorgaben von Till aus derselben Nachricht:
1. Neue Maschinen und Optionen brauchen erkennbare, selbsterklaerende Bildzeichen.
2. Es braucht einen Fortschritt: Maschinen werden nach und nach freigespielt.
3. Die Lkw-Ladungen passen dazu und liefern erst spaeter die ganze Vielfalt.
4. Man kann nicht alles auf einmal bauen, dazu fehlt das Geld.

Zu den Vergleichen: Ich habe keine neue Recherche gemacht. Die Verweise auf andere Spiele (shapez, Factorio,
Mindustry) stammen aus meiner Kenntnis dieser Spiele und sind als Orientierung gemeint, nicht als Beleg.

## D-01 Fortschritt in acht Stufen mit Lieferziel (Version 89)

Entscheidung: Der Hof hat acht Stufen (`HOF_LV`). Jede Stufe hat ein Lieferziel (eine Sorte, eine Menge). Wer es
erreicht, bekommt eine Praemie, neue Maschinen und neue Ware im Lkw. Ein Stufenziel hat keine Frist.

Begruendung: So arbeitet schon das Hauptspiel (Ziele schalten Bauteile frei), Till kennt das Muster und hat es dort
freigegeben. shapez macht es genauso: Lieferung an die Zentrale schaltet das naechste Bauteil frei. Ohne Frist, weil
der Druck im Hof schon von den Lkw kommt. Zwei Fristen gleichzeitig waeren Stress ohne Entscheidung.

Verworfen: Freischalten gegen Geld (Forschung wie in Factorio). Dann waere Geld zugleich Bremse fuer Maschinen und fuer
Fortschritt, und wer knapp ist, haengt fest. Verworfen auch: Freischalten nach Zeit. Das belohnt Warten.

## D-02 Die Ladung waechst mit der Stufe, nicht mit der Uhr

Entscheidung: Jede Stufe bringt hoechstens zwei neue Sorten in den Lkw (`add`). Reihenfolge: PET-Ballen und Altpapier,
dann Dosenballen, dann Elektroschrott und Schrottbuendel, dann volle Kaesten, dann Planenballen, zuletzt Paletten,
Container und Getraenkepaletten.

Begruendung: Tills Vorgabe 3. Neue Ware kommt immer zusammen mit der Maschine, die sie verarbeitet. So gibt es nie
Ware, mit der man nichts anfangen kann. Gemischte Ware kommt zuletzt, weil sie den Entpacker und danach alle vier
Linien braucht.

## D-03 Reihenfolge der Linien: erst eine Stufe je Linie, dann die Tiefe

Entscheidung: Stufe 1 Muehle, 2 Papierpresse und Zwischenlager, 3 Schmelzofen und Doppelband, 4 Giesserei und Extruder,
5 Schredder und Walzwerk, 6 Entpacker und Glasbrecher, 7 Folienanlage, Glashuette und Papierfabrik, 8 Endausbau.

Begruendung: Die ersten drei Stufen lehren je eine einfache Maschine (ein Eingang, ein Ausgang). Stufe 4 zeigt zum
ersten Mal, dass sich eine zweite Verarbeitung lohnt. Maschinen mit zwei Zutaten (Walzwerk, Folienanlage) kommen erst
danach, weil sie zwei Zulaeufe brauchen. Der Sortierer bietet nur Sorten an, die es auf der Stufe schon gibt.

## D-04 Der Lkw-Takt haengt an der Stufe

Entscheidung: Die Pause zwischen zwei Lkw sinkt je Stufe von 30 auf 10 Sekunden (`tt`). Wer in einer Stufe bleibt,
verliert je Minute eine Viertelsekunde, hoechstens vier. Im Endausbau sinkt die Pause bis auf 5 Sekunden, nach rund
zwoelf Minuten waechst zusaetzlich die Ladung.

Begruendung: In Version 87 lief der Takt nur nach der Uhr. Mit Stufen waere das unfair: Wer langsam ausbaut, wuerde
ueberrollt, bevor er die noetigen Maschinen ueberhaupt bauen darf. Der kleine Abzug je Minute verhindert, dass man in
einer fruehen Stufe ewig sicher sitzt. Das Endlosspiel beginnt mit Stufe 8.

## D-05 Geld ist knapp: Preise steigen mit der Tiefe

Entscheidung: Startgeld 300 Euro (vorher 400). Preise: Muehle und Papierpresse 100, Schmelzofen und Schredder 300,
Entpacker 350, Glasbrecher 400, Extruder 450, Giesserei und Walzwerk 500, Papierfabrik 700, Glashuette 800,
Folienanlage 1.000 Euro. Jede weitere Maschine derselben Art kostet das 1,2-fache, jeder weitere Greifer das 1,6-fache.
Praemien: 80, 120, 200, 300, 400, 500, 650 Euro.

Begruendung: Tills Vorgabe 4. Gemessen mit dem Testspieler (`tests/hofbot.js`): Mit den ersten Preisen (Version 87)
konnte er jede neue Maschine im Augenblick der Freischaltung bezahlen und war nach 16:29 in der letzten Stufe. Mit
den neuen Preisen muss er ab Stufe 4 sparen (Giesserei gut eine Minute nach der Freischaltung, Extruder nach drei,
Walzwerk nach sechs) und erreicht Stufe 8 nach rund 23 Minuten. Schredder und Walzwerk habe ich nach der zweiten
Messung wieder gesenkt (von 400 und 650), weil Stufe 5 sonst zwoelf Minuten dauerte. Ein Mensch plant und zoegert: Ich rechne mit 40 bis 60 Minuten.

## D-06 Eilauftraege als zweite Geldquelle

Entscheidung: Ab Stufe 2 laeuft neben dem Stufenziel immer hoechstens ein Eilauftrag mit Frist und Lohn. Er verlangt
ein Erzeugnis einer freien Maschine, nie das laufende Stufenziel. Verpassen kostet nur den Lohn.

Begruendung: Till mochte die Auftraege mit Frist im Prototyp. Als Fortschritt taugen sie nicht (siehe D-01), als
Zubrot schon: Sie belohnen, wer mehrere Linien gleichzeitig laufen laesst, statt nur das Stufenziel zu bedienen.

## D-07 Wertung: Stufe, dann Eilauftraege

Entscheidung: Der Hof schliesst weiter nach zehn abgewiesenen Lkw. Gewertet wird die erreichte Stufe, bei Gleichstand
die Zahl der Eilauftraege. Der Bestwert steht je Browser.

Begruendung: Die Stufe sagt in einer Zahl, wie weit jemand kam. Nach Stufe 8 zaehlen nur noch die Eilauftraege, das
ist dann das Endlosspiel. Eine Zeitwertung passt nicht: Hier ist langes Durchhalten gut.

## D-08 Bildzeichen: ein Piktogramm je Maschine, ueberall dasselbe

Entscheidung: Jede Hofmaschine hat ein eigenes weisses Piktogramm (`hIcon`): Mahlrad, Schnecke im Rohr, Rolle mit Bahn,
Stapel mit Pressstempel, Rolle mit Blatt, Zahnwalzen mit Bruchstuecken, Flamme, Giesskelle ueber Barren, zwei Walzen
mit Traeger, gesprungene Flasche, Glasblock mit Flamme, offene Kiste mit Pfeil. Es steht auf der Dock-Kachel, auf dem
Dach der Maschine und in der Linienuebersicht. Die Farbe des Gehaeuses zeigt weiter die Stoffgruppe.

Begruendung: Tills Vorgabe 1. In Version 87 zeigte die Kachel die Ware, das Dach einen geliehenen Aufbau der Wiese
(die Muehle sah aus wie die Schrottpresse). Ein Zeichen, das an drei Stellen gleich aussieht, lernt man einmal.
Vergleichbare Spiele halten es ebenso: ein festes Symbol je Bauteil in Leiste und Welt.

Verworfen: zwoelf neue animierte Aufbauten wie auf der Wiese. Schoener, aber in einer Nacht nicht in guter Qualitaet
machbar, und fuer das Wiedererkennen weniger wichtig als ein klares Zeichen. Kann spaeter folgen.

## D-09 Stoffgruppen als Bildzeichen statt Buchstaben

Entscheidung: Metall ist eine Sechskantmutter, Kunststoff eine Flasche, Glas ein Kelch, Papier ein Blatt mit Eselsohr
(`gIcon`), jeweils auf der Farbe der Gruppe. Gilt fuer Sortierer, Endlager, Dock und Uebersicht.

Begruendung: M, K, G und P musste man lesen und sich merken. Bildzeichen gehen auch ohne Text.

## D-10 Rezepte als Bildfolge und eine Uebersicht aller Linien

Entscheidung: Die Infokarte im Dock zeigt das Rezept als Bildfolge (Zutaten, Pfeil, Erzeugnis, Dauer, Wert). Der Knopf
Linien in der Stufenkarte oeffnet eine Uebersicht aller Linien vom Lkw bis ins Endlager. Gesperrte Maschinen sind
blass und nennen ihre Stufe. Solange die Uebersicht offen ist, steht das Spiel.

Begruendung: Mit 13 Maschinen und 20 Sorten kann sich niemand mehr alles merken. Factorio und shapez loesen das mit
einem Rezeptfenster. Die Uebersicht zeigt zugleich, was noch kommt, das gibt ein Ziel.

## D-11 Gesperrtes bleibt sichtbar

Entscheidung: Gesperrte Maschinen stehen blass mit Schloss und Stufe im Dock, wie auf der Wiese.

Begruendung: Gleiches Muster wie im Hauptspiel. Man sieht, worauf man hinarbeitet.

## D-12 Ein Testspieler fuer den Hof

Entscheidung: `tests/hofbot.js` baut eine feste Anlage an einem Hauptband und kauft, was frei und bezahlbar ist.

Begruendung: Die Zahlen von Version 87 waren geschaetzt. Als Designer brauche ich Messwerte. Der Testspieler ist eine
Untergrenze: Er plant nicht und zoegert nicht, baut aber auch nur eine einzige Linie.

Messung mit den Zahlen von Version 89 (eine Partie): Stufe 2 nach 0:56, 3 nach 3:50, 4 nach 5:50, 5 nach 9:10,
6 nach 18:13, 7 nach 20:45, 8 nach 23:23, geschlossen nach rund 39 Minuten mit 6 Eilauftraegen und 0 Fehlwuerfen.
Die Partien streuen um ein bis zwei Minuten, weil die Ladungen gewuerfelt sind.

## D-13 Der erste Schritt wird gezeigt (Version 90)

Entscheidung: Solange kein Greifer steht, pulsiert der Rahmen um den Haufen und traegt die Aufschrift
"Greifer in diesen Rahmen stellen".

Begruendung: Der Hof beginnt leer, ohne Figur und ohne Wiese. Ohne Greifer passiert nichts ausser dass der Haufen
waechst. Ein Tutorial gibt es nicht, also muss der erste Schritt im Bild stehen.

## D-14 Banner beim Stufenwechsel (Version 90)

Entscheidung: Fuenf Sekunden lang steht die neue Stufe mit den Zeichen der neuen Maschinen und der neuen Ware im Lkw
in der Bildmitte.

Begruendung: Der Stufenwechsel ist die Belohnung des Modus. Eine Textmeldung allein ging im Betrieb unter, und sie
nannte nur Namen. Das Banner zeigt dieselben Zeichen, die danach im Dock aufleuchten.

## D-15 Schnellere Baender auch am Haufen (Version 90)

Entscheidung: Die Verbesserung der Baender steht im Fenster des Haufens, nicht nur im Fenster des Restmuells.

Begruendung: Auf der Wiese haengen die Verbesserungen an der Annahme. Im Hof ist die Annahme der Restmuell, dort sucht
sie niemand. Den Haufen tippt jeder an, sobald er voll wird, und genau dann braucht man die schnelleren Baender.

## D-16 Schaltbarer Sortierer und Eilauftraege ueber Zwischenprodukte (Version 91, mit Till am 11.12.2026 besprochen)

Till fragte, ob Eilauftraege ueber Zwischenprodukte sinnvoll sind, die die eigene Linie laengst weiterverarbeitet, und
schlug schaltbare Sortierer vor. Entscheidung (von Till freigegeben): Jeder Sortierer hat einen Schalter An/Aus, auf
der Wiese wie im Hof. Aus laeuft alles geradeaus durch, das Bauteil ist abgedunkelt und rot durchgestrichen. Im Hof
schaltet auch ein zweiter Tipp auf den ausgewaehlten Sortierer. Zwischenprodukte kommen hoechstens in jedem zweiten
Eilauftrag, sind in der Karte gekennzeichnet und besser bezahlt.

Begruendung: D-06 war an dieser Stelle falsch. Ein Auftrag ueber Flakes bestrafte, wer schon einen Extruder hatte.
Mit dem Schalter wird daraus eine Entscheidung: kurz umleiten und den Lohn nehmen oder weiter veredeln. Die
Begrenzung auf jeden zweiten Auftrag verhindert, dass das Umschalten zur Dauerbeschaeftigung wird.

## D-17 Gruppe Gemischt am Sortierer (Version 91, von Till gefunden)

Entscheidung: Der Sortierer hat im Hof eine fuenfte Gruppe Gemischt (Palette mit Kisten). Sie wirft volle Kaesten,
Paletten, Getraenkepaletten und Container aus.

Begruendung: Der Entpacker nimmt vier Sorten, Till haette vier Sortierer davor gebraucht. Das ist Fummelei ohne
Entscheidung. Die Luecke hatte ich beim Bau uebersehen.

## D-18 Weniger Kaesten im Lkw (Version 93, von Till gefunden am 11.12.2026)

Volle Kaesten im Lkw: Gewicht 2,5 auf 0,8. Getraenkepaletten: 0,6 auf 0,1.

Begruendung: Ich hatte die Ladung nach Stueck im Lkw gewichtet, nicht nach dem, was nach dem Auspacken auf den Baendern liegt.
Ein voller Kasten wird zu 13 Stueck, eine Getraenkepalette ueber 12 Kaesten zu 156. Im Endausbau waren damit rund 77 % der
Ware Glas und Leerkaesten (Stufe 7: knapp 60 %), bei einem Lkw alle zehn Sekunden ueber acht Stueck Glas je Sekunde.
Till spielte bis Stufe 8 (39:59) und fragte, ob es nicht sehr viele Getraenkekisten seien. Jetzt rund 40 % im Endausbau, 30 % in Stufe 7.
Der Kasten behaelt 12 Flaschen wie auf der Wiese. Wer `add` oder `UNP` aendert, rechnet den Anteil nach dem Auspacken nach.

Messung Testspieler: Stufe 6 nach 16:58, Stufe 7 nach 22:38, Stufe 8 nach 24:22, geschlossen nach 40:08 (vorher rund 37),
8 Eilauftraege erledigt, 3 verpasst, 0 Fehlwuerfe. Stufe 6 (12 Scherben) dauert 5:40.

## D-19 Keine Getraenkepaletten im Lkw, Endausbau beginnt sanfter (Version 94, von Till gefunden am 11.12.2026)

Getraenkepaletten kommen nicht mehr per Lkw. Der Endausbau beginnt mit einem Lkw alle 12 statt 10 Sekunden,
der Takt zieht um 0,3 statt 0,4 Sekunden je Minute an.

Begruendung: Till in seiner zweiten Partie (Stufe 8, 32:58): Mit den Getraenkepaletten wird es schlagartig zu voll.
Eine Getraenkepalette wird zu 12 vollen Kaesten und die zu 156 Stueck, als Schub. Seltener machen (D-18) hilft gegen einen
Schub nicht. Dazu kamen in Stufe 8 drei gemischte Sorten und ein schnellerer Takt auf einmal: Die Menge nach dem Auspacken
verdoppelte sich von Stufe 7 auf 8 (2,3 auf 4,7 Stueck je Sekunde), jetzt steigt sie um rund 30 %.
Der Druck im Endausbau soll aus der wachsenden Ladung kommen, die man kommen sieht, nicht aus einem Sprung.
`UNP` kennt die Getraenkepalette weiter, alte Spielstaende mit Paletten auf dem Haufen laufen.

Messung Testspieler: Stufe 8 nach 24:17, geschlossen nach 44:43 (vorher 40:08), 7 Eilauftraege erledigt, 4 verpasst, 0 Fehlwuerfe.

## D-20 Getraenkepalette bleibt als seltenes Stueck (Version 95, Till am 12.12.2026)

Till will die Getraenkepalette behalten. Sie kommt im Endausbau wieder selten per Lkw (Gewicht 0,1),
enthaelt im Hof aber 4 statt 12 volle Kaesten: 52 statt 156 Stueck je Palette.

Begruendung: Der Schub war das Problem aus D-19, nicht die Sorte. Mit 4 Kaesten bleibt das doppelte Auspacken
als Besonderheit, ohne den Hof zu fluten. Bewusste Abweichung von der Wiese, wo der Kastenstapler 12 Kaesten stapelt.

Messung Testspieler: Stufe 8 nach 24:01, geschlossen nach 44:27 (ohne Getraenkepaletten 44:43), 8 Eilauftraege erledigt, 3 verpasst.

## D-21 Die Muehle nimmt Leerkaesten (E-037 a, Version 96, Till am 14.12.2026)

Die Muehle macht aus 2 Leerkaesten oder 1 PET-Ballen 1 Flakes (`any` in `BT`: eine der Zutaten reicht).

Begruendung: Till fragte, was er mit den Leerkaesten aus dem Entpacker machen soll. Vorher gingen sie unverarbeitet ins Endlager.
Zwei Leerkaesten (je 0,50 €) sind so viel wert wie ein PET-Ballen (1 €), die Muehle verdient an beiden gleich.
Keine neue Maschine: Die Sorte kommt nur aus dem Entpacker, eine eigene Linie waere zu viel.
Die Uebersicht der Linien zeigt die zweite Zeile, Papier steht dafuer in der rechten Spalte (links waeren es sieben Zeilen gewesen).

Messung Testspieler: Stufe 8 nach 24:22, geschlossen nach 44:54, Umsatz 11.047 € (vorher 44:27 und 10.921 €). Er fuehrt die Leerkaesten
nicht zur Muehle (97 gingen ins Endlager), die Messung zeigt also nur, dass nichts kaputtging. Den Nutzen zeigt erst Tills Partie.

## D-22 Ein Ring zaehlt als Weiterweg (Version 98, Till am 16.12.2026)

Ist der Abzweig eines Sortierers voll, laeuft die eigene Sorte weiter, wenn der Weiterweg im Kreis zu ihm zurueckfuehrt.
Von den Endlagern zaehlt als Abnehmer nur das der eigenen Stoffgruppe.

Begruendung: Till fragte, warum seine Sortierer bei vollem Abzweig nicht weiterleiten. Die Regel aus Version 31 laesst Ueberlauf nur durch,
wenn dahinter ein Abnehmer liegt, sonst steckte er auf der Wiese in Sackgassen. Auf einem Ring um den Haufen hielt damit ein voller Abzweig
alle Linien an. Jetzt kommt das Stueck nach einer Runde wieder vorbei, die anderen Sorten laufen weiter. Sackgassen bleiben gesperrt.
Ist eine Linie dauerhaft zu schwach, fuellt sich der Ring mit ihrer Sorte: ein sichtbarer Engpass statt eines ploetzlichen Stillstands.
Nebenbefund: Jedes Endlager zaehlte als Abnehmer, der Ueberlauf lief dann in ein fremdes Endlager und wurde zum Fehlwurf
(nachgestellt: 74 Fehlwuerfe in 50 Sekunden). Der Restmuell zaehlt weiter.

Messung Testspieler: Stufe 8 nach 22:35, geschlossen nach 43:06 (vorher 44:54), 8 Eilauftraege erledigt, 3 verpasst, 0 Fehlwuerfe.
Er baut keinen Ring, der Unterschied liegt im Rahmen des Zufalls der Ladungen. Nachgestellt: Auf einem Ring mit vollem Abzweig kam fremde Ware
vorher 2-mal am Sortierer vorbei und stand dann, jetzt 72-mal in derselben Zeit.

## D-23 Der Endausbau kippt langsamer, Meldung zur Greifer-Grenze (Version 99, Till am 17.12.2026)

Im Endausbau waechst die Ladung um 1 statt 2 Stueck je Minute, der Takt wird nicht kuerzer als 7 Sekunden (vorher 5).
Bringen die Lkw mehr, als die Greifer am Haufen holen koennen, sagt das eine Meldung mit beiden Zahlen (hoechstens alle zwei Minuten).

Begruendung: Tills dritte Partie (Version 98) lief bis Minute 50 mit leerem Haufen und war nach 56 Minuten geschlossen, sein Grund: zu viel Ladung.
Die Zufuhr stieg in sechs Minuten von 2,6 auf 5,3 Stueck je Sekunde, vier Greifer schaffen 4. Das Ende soll kommen, aber so, dass ein weiterer
Greifer spuerbar Zeit kauft: Jetzt waechst die Zufuhr um rund 0,14 Stueck je Sekunde und Minute, ein Greifer bringt etwa sieben Minuten.
Fuer Tills Partie gerechnet: 4 Stueck je Sekunde erst bei Minute 57 statt 53, geschlossen ohne Gegenwehr um Minute 66 statt 56.
Erste Fassung nur mit halbem Ladungswachstum: Das haette nur zwei Minuten gebracht, weil der Takt der staerkere Treiber war. Deshalb auch die Untergrenze.
Die Meldung gibt es, weil der volle Haufen bei gesund aussehenden Baendern nicht verraet, dass die Greifer die Grenze sind.

Messung Testspieler: Stufe 8 nach 22:45, geschlossen nach 47:21 (vorher 43 bis 45), 7 Eilauftraege erledigt, 4 verpasst. Er scheitert weiter am einen Hauptband.
Risiko: Gute Partien dauern jetzt eher 65 bis 75 Minuten. Ob das traegt, zeigt Tills naechste Partie.
Nachtrag 22.12.2026: Till spielte mit Version 99 bis 87:25 (acht, spaeter mehr Greifer, 21 Eilauftraege, kein Fehlwurf, kein abgewiesener Lkw).
Sein Urteil: Das kann so bleiben, es motiviert auch nach knapp 90 Minuten noch. T-037 ist damit bestanden. Meine Sorge (zu lang, zu zahm) hat sich nicht bestaetigt.

## D-24 Kein Warnzeichen bei gewolltem Rueckstau (Version 100, Till am 22.12.2026)

Eine Reihe von Verteilern oder Sortierern warnt nicht mehr, wenn die Ware nur wartet, weil die Maschinen dahinter genug haben.

Begruendung: Tills Reihen vor sieben Folienanlagen zeigten rund zwanzig Warnzeichen. Der Stau war von ihm gewollt, die Ware soll dort bereitliegen.
Die Regel aus Version 71 und 72 (Rueckstau vor satten Abnehmern ist kein Stau) sah nur bis zum naechsten Kleinteil: Stand dort wieder ein Verteiler
oder Sortierer, galt das als echter Stau. Jetzt schaut `sated()` durch die Reihe hindurch, und beim Sortierer zaehlt auch der Weiterweg der eigenen Sorte.
Weiter gewarnt wird, wenn eine Sorte wartet, die keine der Maschinen nimmt, wenn ein Band ins Leere fuehrt und wenn eine Maschine ihre Ware nicht loswird.
Gilt auch auf der Wiese.

## D-25 Nichts geht in eine Kreuzung ohne Weiterweg, die Warnung nennt den Grund (Version 101, Till am 22.12.2026)

Verteiler und Sortierer geben auch geradeaus nichts mehr in eine Kreuzung, hinter der nichts weiterfuehrt.
Das Auswahlfenster zeigt bei Kreuzung, Verteiler und Sortierer zwei Zeilen mehr: welche Sorte wartet und was am Ende ihres Wegs steht.

Begruendung: Nach Version 100 warnte Tills untere Reihe weiter. Sie besteht aus Kreuzungen und Verteilern im Wechsel, die Granulat nach oben
in die Folienanlagen geben, und endet mit einer Kreuzung. Der letzte Verteiler schob ein Stueck in diese Kreuzung, dort blieb es fuer immer liegen,
und weil der Weg dahinter kein Abnehmer war, galt die ganze Reihe als echter Stau. Zwei Nachbauten von mir hatten nicht gewarnt, weil ich die Reihe
erst als Sortierer und dann mit Weiterweg ins Endlager gebaut hatte. Erst Tills Nahaufnahme zeigte die Bauform.
Deshalb auch der genauere Text: Mit 'Es wartet: Granulat. Das Band endet ohne Abnehmer.' haette Till die Ursache selbst gesehen.
In einem alten Spielstand liegt das Stueck noch in der letzten Kreuzung. Sie warnt weiter, bis man sie abreisst und neu setzt.

## Offen, fuer Till

- Kein Mensch hat die Stufen bisher gespielt. Stufe 5 dauert beim Testspieler neun Minuten (Sparen auf Schredder und Walzwerk):
  Das kann sich zaeh anfuehlen.
- Der Testspieler scheitert, weil er nur ein Hauptband baut. Ob ein Mensch mit einer zweiten Linie deutlich laenger
  durchhaelt, weiss ich nicht.
- Tutorial fuer den Hof gibt es nicht, die Hinweise der Stufenkarte muessen reichen.
- iPad und Handy sind nicht getestet.
