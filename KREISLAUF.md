# Der Kreislauf: Entscheidungen zum Gesamtbild

Till am 25.12.2026: Das Spiel soll in zwei Tagen zu einem stimmigen Gesamtbild werden, mit mehr Inhalt und mehr
Moeglichkeiten, in Richtung Factorio. Freie Hand, auch gegen fruehere Entscheidungen, mit Begruendung. Grundprinzip
und Idee bleiben. Diese Datei ist das Protokoll. Jede Entscheidung laesst sich einzeln zuruecknehmen.

Leitgedanke: Bisher standen die Teile nebeneinander (zwei Wiesen, ein Hof). Jetzt haengen sie zusammen: Man raeumt
Festivals auf, der Wertstoffhof verwertet, was uebrig bleibt, und baut daraus das naechste Festival. Nach dem Festival
ist Montagmorgen.

## G-01 Der Hof bekommt ein Ziel, das man gewinnen kann (Version 102)

Entscheidung: Nach Stufe 8 folgen vier Stufen Festivalbau. Die letzte verlangt fuenf Gueter zugleich, dann oeffnet das
Festival mit einer Schlussszene. Danach geht es endlos weiter, jedes Festival verlangt 40 % mehr als das erste, und erst
jetzt waechst der Druck der Lkw.

Begruendung: Bis Version 101 konnte man den Hof nur verlieren. Tills beste Partie endete nach 111 Minuten ohne
Hoehepunkt. Factorio traegt so lange, weil am Ende eine Rakete steht, auf die alle Linien hinarbeiten. Das Festival ist
unsere Rakete, und es kommt aus der Idee des Spiels selbst.

Aendert: Stufe 8 hiess Endausbau und hatte kein Ziel (D-04, D-19, D-23). Der wachsende Druck aus D-23 bleibt, beginnt
aber erst nach dem ersten Festival. Am Festivaltag fahren 90 Sekunden lang keine Lkw: Zeit zum Durchatmen und Umbauen.

## G-02 Fuenf Gueter, fuenf Maschinen, ein Ort (Version 102)

Entscheidung: Becherwerk, Druckerei, Zeltnaeherei, Buehnenbau und Lichtwerkstatt brauchen fast nur Ware, die bisher
Endprodukt war (Alubarren, Folienrollen, Stahltraeger, Glasbloecke, Papierrollen). Alles geht auf den Festivalplatz unten
rechts, der mit jeder Lieferung sichtbar waechst.

Begruendung: Vorher liefen vier Linien nebeneinander her. Jetzt muessen sie sich treffen, und zwar auf der anderen
Seite des Hofs. Das erzwingt den grossen Umbau, den Till an der Verladerampe mochte (E-027). Fuenf einzelne Maschinen
statt einer Halle mit waehlbarem Rezept: Jede hat ihr Zeichen, das Muster kennt man aus dem Hof.

Messung (`tests/kreis.js`, ideale Logistik, drei Greifer): erstes Festival nach 68 Minuten, zweites nach 86. Mit vier
Greifern 64 und 78. Das ist eine Untergrenze, ein Mensch verlegt Baender: Ich rechne mit 100 bis 130 Minuten. Nach der
ersten Rechnung habe ich die Druckerei von drei auf eine Papierrolle gesenkt, sonst haette das Papier 39 Minuten gebraucht.

Alte Spielstaende: Liegt am vorgesehenen Ort schon eine Anlage, sucht der Platz die naechste freie Stelle, notfalls kleiner.

## G-03 Forschung mit Ideen statt Geld (Version 102)

Entscheidung: Jede Stufe und jeder Eilauftrag bringt eine Idee, jedes Festival fuenf. Zwoelf Forschungen, darunter zwei
neue Bauteile: die Unterfuehrung (Ware taucht unter bis zu fuenf Feldern durch) und das Heizkraftwerk (verbrennt
Altpapier, Maschinen im Umkreis laufen 40 % schneller).

Begruendung: Till hatte nach 111 Minuten 40.880 Euro und nichts zu entscheiden. In D-01 hatte ich Forschung gegen Geld
verworfen, weil Geld dann zwei Bremsen zugleich waere. Ideen umgehen das: Sie kommen nur aus Leistung. Eilauftraege
haben damit auch dann einen Grund, wenn das Geld keine Rolle mehr spielt.

Das Heizkraftwerk ist bewusst eine Bauaufgabe (Umkreis, eigener Zulauf, Papier fehlt der Druckerei) und kein Knopf.
Maschinentempo als Verbesserung hatten wir in E-014 verworfen, weil es Parallelketten ersetzt. Deshalb sind es nur
dreimal 10 %.

Altere Staende bekommen die Ideen fuer erreichte Stufen und Auftraege beim Laden gutgeschrieben.

## G-04 Kopieren und Zahlen (Version 103)

Entscheidung: Ein Werkzeug Kopieren nimmt einen Teil der Anlage auf und setzt ihn anderswo hin, mit Sorten, Richtungen
und Doppelbaendern, zum normalen Preis. Es gilt im Hof und auf der Wiese (ab Ziel 4). Ein Fenster Zahlen zeigt, was je
Minute entsteht, wie ausgelastet die Maschinen sind und was ihnen fehlt.

Begruendung: Tills Anlagen bestehen aus Wiederholungen (sieben Folienanlagen in einer Reihe). Die erste zu entwerfen
macht Spass, die siebte ist Handarbeit. Factorio loest das mit Blaupausen und einem Produktionsfenster, beides verschiebt
die Arbeit vom Klicken zum Planen. Alles oder nichts beim Einsetzen: halbe Kopien waeren schwerer zu durchschauen.

Nicht gebaut: gespeicherte Blaupausen. Erst zeigen, ob Kopieren genutzt wird. Die Unterfuehrung gibt es nur im Hof, das
Dock der Wiese ist mit 21 Kacheln voll.

## G-05 Eine Saison mit acht Orten (Version 104)

Entscheidung: Der Startbildschirm ist eine Saisonkarte. Neu sind Dorffest, Strandfestival, Schlammfestival,
Elektronacht und Dein Festival. Normal heisst Wiesenfestival, Schwer heisst Grosses Festival. Alle alten Spielstaende und
Bestwerte bleiben.

| Ort | Was anders ist | Welche Anlage das verlangt |
|---|---|---|
| Dorffest | 5.000 Stueck, 56 Felder breit | eine Linie reicht, 20 bis 30 Minuten |
| Strandfestival | halb Glas, das Meer nimmt den unteren Rand | Kistenpacker und Kastenstapler statt Palettierer |
| Schlammfestival | Figuren laufen langsamer, bei Regen noch mehr, 368 Zelte | viele Stationen, kurze Wege, starke Zeltkette |
| Elektronacht | 60 % Dosen, 7 % Glas, dunkel bis zum Morgen | viele Dosenpressen, Palettierer in Reihe |
| Dein Festival | 28.900 Stueck, alles frei ab Beginn, 1.000 Euro Startgeld | gross planen ab der ersten Minute |

Begruendung: Till kennt die eine Wiese auswendig und baut dieselbe Anlage. Mehr Flaeche oder mehr Pfand macht eine
Partie nur laenger. Eine andere Mischung macht eine andere Anlage noetig, das ist der Unterschied zwischen mehr und
anders. Die Mittel dafuer sind klein: andere Anteile, ein Rand, ein Tempo.

Freischaltung ueber Sterne: ein Stern fuers Aufraeumen, einer ab Silber nach Zeit, einer ab Silber nach Gewinn. Sie
werden aus den Bestwerten berechnet, Tills alte Partien zaehlen also mit. Nichts, was vorher offen war, ist gesperrt.
Dein Festival oeffnet mit dem ersten Festival im Hof: Damit schliesst sich der Kreis.

Aendert: Zwei Stufen statt drei (04.12.2026). Damals ging es um Schwierigkeit, jetzt um verschiedene Aufgaben.

Medaillen der neuen Orte sind hochgerechnet (Testspieler an diesem Ort mal das Verhaeltnis von Tills Zeit zum
Testspieler auf dem Wiesenfestival) und muessen nach Tills Partien nachgezogen werden. Messungen: Wiesenfestival 80:42,
Dorffest 41:48, Schlamm 73:48, Elektronacht 93:18. Am Strand scheiterte ein fester Bauplan des Testspielers am
Gelaende (86 % nach 60 Minuten), dort ist die Schaetzung am unsichersten.

## G-06 Ausruestung statt dauerhafter Verstaerkung (Version 104)

Entscheidung: Man nimmt genau ein Stueck in die Partie mit (Sackkarre, Vorschuss, Lageplan, Stammtrupp, Schrauber,
Dichtungen), frei nach Sternen. Der Endbildschirm nennt es.

Begruendung: Dauerhafte Verstaerkungen entwerten Medaillen und fuehlen sich gekauft an, das hatte Till in E-015
kritisiert. Ein Platz heisst Wahl statt Zuwachs. Risiko: Bestzeiten mit Ausruestung sind etwas leichter.

## G-07 Zwanzig Erfolge (Version 104)

Entscheidung: Erfolge fuer ungewohnte Spielweisen (hoechstens fuenf Maschinen, kein Fehlwurf bis Stufe 8, acht
Maschinen unter Strom). Sie bringen nur Ehre.

Begruendung: Sie geben einen Grund, einen bekannten Ort anders zu spielen. Eine Belohnung haette sie zur Pflicht gemacht.

## G-08 Umziehen auf ein anderes Geraet (Version 104)

Entscheidung: Der Knopf Umziehen gibt alle Partien, Bestwerte, Sterne und Erfolge als Text oder Datei heraus und spielt
sie auf dem anderen Geraet ein. Vor dem Ersetzen fragt das Spiel nach.

Begruendung: Till spielt auf drei Geraeten, und mit einer Saison zaehlt der Fortschritt mehr als vorher. Ein Konto oder
ein Server wuerde Betrieb und Datenschutz mitbringen. Der Text bleibt bei Till, nichts wird hochgeladen.

## Was ich bewusst nicht gebaut habe

- Stromnetz mit Leitungen: Es haette jede Maschine beruehrt und jede Bauform komplizierter gemacht. Das Heizkraftwerk
  bringt die Bauaufgabe ohne die Verwaltung.
- Angreifer oder Zerstoerung wie in Factorio: passt nicht zur Idee. Der Druck kommt aus den Lkw, dem Regen und der Uhr.
- Unterfuehrung auf der Wiese: Das Dock ist voll, und die Kreuzung reicht dort.
- Service Worker und eigene App: weiter wie am 29.11.2026 begruendet, der Speicher waere getrennt.

## Pruefung vor der Auslieferung

Sechs unabhaengige Pruefer (Hoflogik, Eingabe, Speichern, Oberflaeche, Bauen mit echten Baendern, Leistung) fanden 20
Maengel, alle behoben. Die wichtigsten: Ware in einer umgedrehten Unterfuehrung lag unsichtbar fest, ein Seitenband
hinter dem Ausgang hungerte den Hauptstrang aus, der Vorschuss wurde nach jedem Neuladen erneut abgezogen, der Wechsel der
Ausruestung verwarf eine in der Pause gebaute Anlage. Kapitel 2 ist mit echten Baendern belieferbar: Becher und
Buehnenteile waren nach zehn Minuten vollstaendig.

Nicht geprueft: eine ganze Partie von Hand an irgendeinem neuen Ort, Bildrate auf iPad und Handy (gemessen nur mit
Softwarezeichnung, dort kein Rueckgang ueber 25 % gegenueber Version 101), wie die Festivalmusik klingt.
