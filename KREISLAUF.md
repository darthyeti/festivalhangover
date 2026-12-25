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
