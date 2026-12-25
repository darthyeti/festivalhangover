// Montagmorgen: Konstanten
// Kartengroesse, Sorten, Gebaeudetypen, Rezepte, Verbesserungen. Importiert nichts.

const W=1280,T=32,LS=1.25,PS=2;let H=800; // H ist auf dem Handy kleiner (E-030 b), setH() stellt um
// Kartengroesse je Stufe (E-025): die lange Partie hat 120 Felder Breite. Importe sind lebendig, setMap() stellt um. Felder mit fester Groesse nehmen MAXC.
let MW=80,MH=52,WW=MW*T,WH=MH*T;const BIG_W=120,FRONT_W=80,MAXC=BIG_W*52,BACK_ITEMS=9000,OPEN2=0.7;function setMap(w,h){MW=w;MH=h;WW=w*T;WH=h*T}
const VIEW={x:0,y:0,w:1280,h:800};function setH(h){H=h;VIEW.h=h} // ganze Flaeche: Dock und Kopfleiste schweben ueber der Wiese (E-022)
const DX=[1,0,-1,0],DY=[0,1,0,-1];
const FONT='system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
const AUTO_CAP=40,AUTO_RATE=1.5,ST_CAP=30,SAVE_KEY='montagmorgen2-v1';
// Menge an Pfand auf der Wiese. Zum Ausprobieren laesst sie sich ueber die Adresse aendern (?items=12000), der Spielstand merkt sich die Menge.
const QI=typeof location!=='undefined'?+new URLSearchParams(location.search).get('items'):0,N_ITEMS=QI>=500&&QI<=40000?Math.round(QI):12000,N_CRATES=Math.round(N_ITEMS*0.0325);
// Sorten: 0-3 liegen auf der Wiese, 4-7 entstehen in Maschinen. 8 und 9 kommen aus abgebauten Zelten (E-019), 10 und 11 aus ihren Pressen
const TY=[{n:'Dosen',val:25,col:'#c9d2d8'},{n:'PET',val:25,col:'#7fc4e8'},{n:'Glas',val:8,col:'#a8712f'},{n:'Leerkästen',val:150,col:'#d14b3c'},
 {n:'Dosenballen',val:450,col:'#e4eaed'},{n:'PET-Ballen',val:300,col:'#8fd0f0'},{n:'Volle Kästen',val:370,col:'#b23a2e'},{n:'Paletten',val:4500,col:'#c9a16a'},
 {n:'Planen',val:5,col:'#3fa392'},{n:'Gestänge',val:10,col:'#b9c2c8'},{n:'Planenballen',val:400,col:'#58b8a6'},{n:'Schrottbündel',val:600,col:'#9aa4aa'},
 {n:'Getränkepaletten',val:6650,col:'#c2543f'},{n:'Wertstoffcontainer',val:3600,col:'#3d8f6a'},{n:'Lkw-Ladungen',val:52000,col:'#d9482b'},
 {n:'Altpapier',val:4,col:'#c8b48a'},{n:'Papierballen',val:420,col:'#b89462'},{n:'Elektroschrott',val:12,col:'#5c6670'},{n:'Metallgranulat',val:800,col:'#d08a3a'},
 {n:'Aluschmelze',val:500,col:'#ff9a3a'},{n:'Alubarren',val:1500,col:'#dfe6ea'},{n:'Stahlträger',val:1300,col:'#7d8a96'},{n:'Kunststoff-Flakes',val:180,col:'#9fd8f2'},{n:'Granulat',val:900,col:'#e8c03a'},{n:'Folienrollen',val:1900,col:'#58b8a6'},
 {n:'Scherben',val:120,col:'#6fb08a'},{n:'Glasblöcke',val:700,col:'#8fd6c0'},{n:'Papierrollen',val:650,col:'#efe6d0'},
 {n:'Mehrwegbecher',val:3000,col:'#e86fa6'},{n:'Festzelte',val:8000,col:'#d9482b'},{n:'Programmhefte',val:1300,col:'#f2c230'},{n:'Bühnenteile',val:6500,col:'#8796a5'},{n:'Lichtanlagen',val:3000,col:'#8f6fd8'}]; // 15 bis 27: Wertstoffhof (E-034 a, E-035 b), 28 bis 32: Festivalgueter (G-02), sie gehoeren auf den Festivalplatz
// Einzahl fuer Texte mit genau einem Stueck
const EZ={3:'Leerkasten',6:'voller Kasten',7:'Palette',12:'Getränkepalette',14:'Lkw-Ladung',24:'Folienrolle',26:'Glasblock',27:'Papierrolle',29:'Festzelt',30:'Programmheft',31:'Bühnenteil',32:'Lichtanlage'},anz=(n,ty)=>n+' '+(n===1&&EZ[ty]||TY[ty].n);
// Wertstoffhof (E-035 b): Stoffgruppen fuer Grobsortierer und Endlager. Gemischte Ware (volle Kaesten, Paletten, Getraenkepaletten, Container) hat keine Gruppe: Sie muss erst durch den Entpacker.
const GRP=[{n:'Metall',col:'#8fa3b5',c:'M'},{n:'Kunststoff',col:'#e0b23a',c:'K'},{n:'Glas',col:'#57b89a',c:'G'},{n:'Papier',col:'#c8a06a',c:'P'},{n:'Gemischt',col:'#9aa4aa',c:'X'},{n:'Festival',col:'#d95f9b',c:'F'}],
 GRP_OF={0:0,4:0,9:0,11:0,17:0,18:0,19:0,20:0,21:0,1:1,3:1,5:1,8:1,10:1,22:1,23:1,24:1,2:2,25:2,26:2,15:3,16:3,27:3,28:5,29:5,30:5,31:5,32:5},fm=(f,ty)=>f===104?UNP[ty]!=null:f>=100?GRP_OF[ty]===f-100:f===ty; // 104 (Version 91): alle gemischte Ware, ein Sortierer reicht fuer den Entpacker
// Im Hof ist die Ware aus dem Hauptspiel Rohstoff: eigene Preise, die Tiefe der Verarbeitung lohnt (je Stufe rund das Anderthalbfache). setTools() stellt TY.val um.
const VAL_H={2:3,3:50,4:150,5:100,6:60,7:800,10:130,11:200,12:500,13:600,15:4,16:120,17:12,18:260},VAL_W=TY.map(t=>t.val);
// Entpacker: Was in gemischter Ware steckt. Ein Stueck hinein, der Inhalt einzeln heraus.
const UNP={7:[4,4,4,4,5,5,5,5],13:[10,10,10,11,11],12:[6,6,6,6],6:[2,2,2,2,2,2,2,2,2,2,2,2,3]};
// // 12 und 13: zweite Stufe der kurzen Ketten (E-027 b), je das Anderthalbfache der Zutaten
// Sperrmuell aus Zelten: zaehlt in der Annahme wie Rohware (Warteschlange), bringt ungepresst fast nichts
const JUNK=t=>t===8||t===9,TENT_LOAD={tent:[8,8,8,9,9],pav:[8,8,9,9,9,9]},TENT_TIME=6,LAST_TENTS=12;
const HARD_ITEMS=16000; // Stufe Schwer (E-023): mehr Pfand auf gleicher Flaeche
const VERSION=104,WORLD_SEED=11; // VERSION bei jeder Auslieferung erhoehen, auch in index.html
const RAW=4,TENT_COST=500,MORE=1.2; // MORE: jede weitere Maschine derselben Art kostet so viel mal mehr (E-014, gesenkt mit E-015) // Zelt oder Pavillon abbauen, in Cent
// Rezepte seit Version 68 (E-029 a, Till am 04.12.2026): Palettierer 4 + 4 statt 8 + 3, Kistenpacker 12 statt 20 Glas. Vorher blieben rund 62 % der PET-Ballen und 61 % der Leerkaesten uebrig.
const BT={
 belt:{name:'Band',cost:50,w:1,h:1,info:['Ziehen legt eine Strecke.']},
 split:{name:'Verteiler',cost:300,w:1,h:1,info:['Verteilt reihum auf alle','Bänder, die wegführen.']},
 cross:{name:'Kreuzung',cost:400,w:1,h:1,info:['Zwei Bänder kreuzen sich,','ohne sich zu mischen.','Es geht nur geradeaus','weiter, nie um die Ecke.']},
 sort:{name:'Sortierer',cost:500,w:1,h:1,info:['Wirft seine Sorte in','Pfeilrichtung aus, der','Rest läuft weiter. Ist der','Auswurf voll, läuft auch','die Sorte weiter, wenn sie','dort abgenommen wird.']},
 station:{name:'Sammelstation',cost:1500,w:2,h:2,info:['Sammler räumen den','Umkreis leer und geben','so viel ab, wie ein Band trägt.']},
 pd:{name:'Dosenpresse',cost:4000,w:2,h:2,inp:{0:12},out:4,time:6,col:'#5f95d6'},
 pp:{name:'PET-Presse',cost:4000,w:2,h:2,inp:{1:8},out:5,time:8,col:'#2f78b5'},
 kp:{name:'Kistenpacker',cost:6000,w:2,h:2,inp:{2:12,3:1},out:6,time:6,col:'#c9882a'},
 pal:{name:'Palettierer',cost:15000,w:2,h:2,inp:{4:4,5:4},out:7,time:16,col:'#27508f',s2:1},
 ab:{name:'Abbautrupp',cost:30000,w:2,h:2,info:['Zwei Arbeiter bauen Zelte','und Pavillons ab, auf der','ganzen Wiese. Nahe Zelte','gehen schneller.']},
 pl:{name:'Planenpresse',cost:40000,w:2,h:2,inp:{8:6},out:10,time:5,col:'#3f9a5a'},
 sc:{name:'Schrottpresse',cost:40000,w:2,h:2,inp:{9:8},out:11,time:6,col:'#7a9a4a'},
 ks:{name:'Kastenstapler',cost:20000,w:2,h:2,inp:{6:12},out:12,time:18,col:'#b5651d',s2:1},
 cp:{name:'Containerpresse',cost:30000,w:2,h:2,inp:{10:3,11:2},out:13,time:14,col:'#2f6f4a',s2:1},
// Verladerampe (E-028 a): nimmt die drei Spitzenprodukte, die fertige Ladung faehrt mit dem Lkw ab und wird sofort bezahlt (sell), sie braucht kein Band zur Annahme.
 rampe:{name:'Verladerampe',cost:100000,w:3,h:3,inp:{7:6,12:1,13:1},out:14,time:10,col:'#4d6a8a',sell:true},
// Wertstoffhof (E-035 b): vier Linien mit zwei bis drei Stufen. Farbe je Stoffgruppe: Metall stahlblau, Kunststoff gelb, Glas tuerkis, Papier braun.
 pap:{name:'Papierpresse',cost:10000,w:2,h:2,inp:{15:10},out:16,time:5,col:'#a98152'},pf:{name:'Papierfabrik',cost:70000,w:2,h:2,inp:{16:3},out:27,time:9,col:'#7d5a34',s2:1},
 shr:{name:'Schredder',cost:30000,w:2,h:2,inp:{17:6},out:18,time:7,col:'#7d93ad'},ofen:{name:'Schmelzofen',cost:30000,w:2,h:2,inp:{4:2},out:19,time:6,col:'#5f7fa6'},
 gie:{name:'Gießerei',cost:50000,w:2,h:2,inp:{19:2},out:20,time:8,col:'#44628c',s2:1},walz:{name:'Walzwerk',cost:50000,w:2,h:2,inp:{11:2,18:1},out:21,time:10,col:'#2f4a73',s2:1},
 mue:{name:'Mühle',cost:10000,w:2,h:2,inp:{5:1,3:2},any:1,out:22,time:3,col:'#e0b23a'},ext:{name:'Extruder',cost:45000,w:2,h:2,inp:{22:3},out:23,time:8,col:'#d1952a',s2:1},
 fol:{name:'Folienanlage',cost:100000,w:2,h:2,inp:{10:2,23:1},out:24,time:12,col:'#b8771d',s2:1},
 bre:{name:'Glasbrecher',cost:40000,w:2,h:2,inp:{2:12},out:25,time:4,col:'#57b89a'},hut:{name:'Glashütte',cost:80000,w:2,h:2,inp:{25:3},out:26,time:9,col:'#2f8f78',s2:1},
 // Festivalbau (G-02): dritte Stufe, aus veredelter Ware werden die Bauteile fuer das naechste Festival. s3: drei Winkel.
 bec:{name:'Becherwerk',cost:80000,w:2,h:2,inp:{23:2},out:28,time:10,col:'#d95f9b',s2:1,s3:1},dru:{name:'Druckerei',cost:80000,w:2,h:2,inp:{27:1},out:30,time:8,col:'#c9553f',s2:1,s3:1},
 zel:{name:'Zeltnäherei',cost:140000,w:2,h:2,inp:{24:2,20:1},out:29,time:14,col:'#b0478f',s2:1,s3:1},bue:{name:'Bühnenbau',cost:140000,w:2,h:2,inp:{21:2,20:1},out:31,time:14,col:'#8a4fb0',s2:1,s3:1},lic:{name:'Lichtwerkstatt',cost:120000,w:2,h:2,inp:{26:2,18:1},out:32,time:12,col:'#6a55c0',s2:1,s3:1},
 // Heizkraftwerk (G-03, per Forschung): verbrennt Altpapier, solange es laeuft, arbeiten Maschinen im Umkreis KW_R schneller. Kein Erzeugnis (pow).
 kw:{name:'Heizkraftwerk',cost:60000,w:2,h:2,inp:{15:4},time:20,col:'#b5533a',pow:1,info:['Verbrennt 4 Altpapier in 20 s.','Solange es läuft, arbeiten alle','Maschinen im Umkreis 40 % schneller.']},
 uf:{name:'Unterführung',cost:600,w:1,h:1,info:['Zwei Stück in gleicher Richtung:','Das erste ist der Eingang, das','zweite der Ausgang. Dazwischen','passen bis zu fünf Felder, egal','was darauf steht.']},
 site:{name:'Festivalplatz',cost:0,w:12,h:9,info:['Hier entsteht das nächste Festival.','Er nimmt Becher, Programmhefte,','Zelte, Bühnenteile und Licht.']},
 ent:{name:'Entpacker',cost:35000,w:2,h:2,inp:{6:1,7:1,12:1,13:1},out:2,time:3,col:'#8e959b'}, // nimmt je ein Stueck gemischte Ware, gibt den Inhalt einzeln ab (UNP). out ist nur Platzhalter fuer die Zeichnung
 gr:{name:'Greifer',cost:5000,w:2,h:2,col:'#d9a02b',info:['Holt Stück für Stück vom Haufen','und legt es auf ein Band, das','wegführt. Muss nah am Haufen','stehen. Jeder weitere kostet mehr.']},
 pile:{name:'Haufen',cost:0,w:6,h:6,info:['Hier kippen die Lkw ab, alles','durcheinander. Greifer holen','die Ware herunter. Ist der Haufen','voll, warten die Lkw.']},
 end:{name:'Endlager',cost:0,w:3,h:3,info:['Nimmt alles an und bezahlt,','was zu seiner Stoffgruppe','gehört. Alles andere ist ein','Fehlwurf und kostet Strafe.']},
 lager:{name:'Zwischenlager',cost:15000,w:2,h:2,cap:40,info:['Nimmt bis zu 40 Stück auf','und gibt sie auf jedes Band','ab, das wegführt. Fängt','Schübe ab, bevor etwas','in die Annahme überläuft.']},
 auto:{name:'Leergutannahme',w:2,h:3}
};
const TOOLS=['walk','belt','wide','split','sort','cross','station','pd','pp','kp','pal','ab','pl','sc','ks','cp','lager','rampe','copy','demo','rot'];
// Tasten fuer die Werkzeuge am PC: 1 bis 0 fuer die ersten zehn Bauteile, Q, E, T fuer die Zeltkette, X fuer den Abriss. W, A, S, D bleiben der Kamera
const TOOLS_W=TOOLS.slice(),TOOLS_H=['walk','belt','wide','split','sort','cross','uf','gr','ent','gM','gK','gG','gP','gF','kw','lager','copy','demo','rot'], // Wertstoffhof: Maschinen in vier aufklappbaren Gruppen (E-035 b), Dock 1, 6, 9, 2
 DGRP={gM:['shr','ofen','gie','walz'],gK:['mue','ext','fol'],gG:['bre','hut'],gP:['pap','pf'],gF:['bec','dru','zel','bue','lic']},DGN={gM:0,gK:1,gG:2,gP:3,gF:5},KEYS_H=['belt','wide','split','sort','cross','gr','ent','shr','ofen','gie','walz','mue','ext','fol','bre','hut','pap','pf','lager','uf','kw','bec','dru','zel','bue','lic'];
const HOT={},HOTKEY={};
// Werkzeugliste umstellen (E-034 a): Der Wertstoffhof hat keine Stationen, dafuer Papierpresse und Schredder. TOOLS, HOT und HOTKEY werden an Ort und Stelle neu gefuellt, Importe bleiben gueltig.
function setTools(hof){TOOLS.length=0;TOOLS.push(...(hof?TOOLS_H:TOOLS_W));TY.forEach((t,i)=>{t.val=hof&&VAL_H[i]!=null?VAL_H[i]:VAL_W[i]});BT.lager.cost=15000;for(const c in HOT)delete HOT[c];for(const c in HOTKEY)delete HOTKEY[c];'1234567890qetfghjklvbnmuop'.split('').forEach((c,i)=>{const k=hof?KEYS_H[i]:TOOLS_W[i+1];if(k&&k!=='copy'&&k!=='demo'&&k!=='rot')HOT[c]=k});HOT.x='demo';HOT.c='copy';for(const c in HOT)HOTKEY[HOT[c]]=c.toUpperCase()}
setTools(false);
// Stufen des Wertstoffhofs (Version 89, Till am 10.12.2026: Maschinen nach und nach freispielen, die Lkw liefern erst spaeter die ganze Vielfalt, Geld soll knapp sein). Begruendungen stehen in HOF_DESIGN.md.
// Je Stufe: t Titel, how Hinweis, ty und need das Lieferziel, r Praemie in Cent, add neue Ware im Lkw (Sorte, Gewicht), open neue Bauteile, tt Pause zwischen zwei Lkw in Sekunden. Die letzte Stufe hat kein Ziel mehr: Endausbau.
const HOF_LV=[
 {t:'Kunststoff mahlen',how:'Greifer an den Haufen stellen, ein Band zur Mühle, von dort ins Endlager Kunststoff. Ein Sortierer auf Kunststoff hält das Altpapier heraus: Es gehört ins Endlager Papier.',ty:22,need:10,r:8000,add:[[5,5],[15,5]],open:['mue'],tt:30},
 {t:'Papier pressen',how:'Loses Altpapier bringt fast nichts. Die Papierpresse macht Ballen daraus. Ein Zwischenlager fängt Schübe ab.',ty:16,need:6,r:12000,add:[],open:['pap','lager'],tt:27},
 {t:'Dosenballen schmelzen',how:'Ab jetzt bringen die Lkw auch Dosenballen. Der Schmelzofen macht Aluschmelze daraus, sie gehört ins Endlager Metall.',ty:19,need:10,r:20000,add:[[4,5]],open:['ofen','wide'],tt:24},
 {t:'Zweite Verarbeitung',how:'Gießerei und Extruder veredeln weiter: Schmelze wird zu Alubarren, Flakes werden zu Granulat. Die zweite Stufe bringt rund das Dreifache.',ty:20,need:8,r:30000,add:[],open:['gie','ext'],tt:21},
 {t:'Schrott und Elektro',how:'Neu im Lkw: Elektroschrott und Schrottbündel. Der Schredder macht Metallgranulat, das Walzwerk braucht Granulat und Schrottbündel für Stahlträger.',ty:21,need:6,r:40000,add:[[17,4],[11,2]],open:['shr','walz'],tt:18},
 {t:'Kästen auspacken',how:'Volle Kästen sind gemischte Ware: Kein Endlager nimmt sie. Ein Sortierer auf der Gruppe Gemischt führt sie dem Entpacker zu, der holt Glas und Leerkasten heraus. Der Leerkasten ist Kunststoff: Die Mühle macht aus zwei Leerkästen Flakes. Der Glasbrecher macht Scherben.',ty:25,need:12,r:50000,add:[[6,0.8]],open:['ent','bre'],tt:15},
 {t:'Feinware',how:'Planenballen kommen dazu. Folienanlage (Planenballen und Granulat), Glashütte und Papierfabrik sind die letzten Maschinen.',ty:24,need:6,r:65000,add:[[10,3]],open:['fol','hut','pf'],tt:12},
 {t:'Volle Ladung',how:'Jetzt kommt alles: Paletten und Container müssen durch den Entpacker. Selten kommt eine Getränkepalette mit vier vollen Kästen. Danach beginnt der Festivalbau.',ty:26,need:8,r:80000,add:[[7,1],[13,1],[12,0.1]],open:[],tt:12},
// Kapitel 2 (G-01): Aus dem Muell des letzten Festivals entsteht das naechste. multi: mehrere Lieferziele zugleich, die letzte Stufe wiederholt sich mit jedem Festival groesser.
 {t:'Becher für alle',how:'Aus dem Müll vom letzten Festival wird das nächste. Das Becherwerk gießt aus Granulat Mehrwegbecher. Sie gehören auf den Festivalplatz unten rechts, nicht ins Endlager.',ty:28,need:8,r:90000,add:[],open:['bec'],tt:12},
 {t:'Programm und Zelte',how:'Die Druckerei macht aus Papierrollen Programmhefte, die Zeltnäherei braucht Folienrollen und Alubarren. Beides gehört auf den Festivalplatz.',ty:29,need:5,r:120000,add:[],open:['dru','zel'],tt:11.5},
 {t:'Bühne und Licht',how:'Bühnenteile entstehen aus Stahlträgern und Alubarren, Lichtanlagen aus Glasblöcken und Metallgranulat. Ab jetzt hängen alle Linien zusammen.',ty:31,need:5,r:150000,add:[],open:['bue','lic'],tt:11},
 {t:'Das nächste Festival',how:'Der Platz braucht alles zugleich. Ist die Liste voll, öffnen die Tore. Danach wird das nächste Festival größer, und die Lkw bringen mehr.',multi:{28:20,30:8,29:10,31:10,32:10},r:300000,add:[],open:[],tt:10}],
 HOF_OPEN=(()=>{const o={};HOF_LV.forEach((L,i)=>{for(const k of L.open)o[k]=i});return o})(), // Bauteil -> Stufe (ab 0), ab der es frei ist. Was hier fehlt, ist von Anfang an frei
// Linien fuer die Uebersicht (drawBook): Zahl = Sorte, Text = Maschine, Liste = mehrere Zutaten
 HOF_CHAINS=[{g:1,rows:[[5,'mue',22,'ext',23],[3,'mue',22],[[10,23],'fol',24]]},{g:0,rows:[[4,'ofen',19,'gie',20],[17,'shr',18],[[11,18],'walz',21]]},{g:3,rows:[[15,'pap',16,'pf',27]]},{g:2,rows:[[6,'ent',[2,3]],[2,'bre',25,'hut',26]]},{g:-1,rows:[[7,'ent',[4,5]],[13,'ent',[10,11]],[12,'ent',6]]},{g:5,rows:[[23,'bec',28],[27,'dru',30],[[24,20],'zel',29],[[21,20],'bue',31],[[26,18],'lic',32]]}],
 HOF_START=30000,HOF_FINE=2500,HOF_LOAD=20,HOF_WAIT=3,HOF_PILE=240,HOF_OUT=10,HOF_BAD=200,HOF_REST=50,GR_RATE=1,GR_R=3,GR_CAP=4; // HOF_OUT: so viele abgewiesene Lkw, dann schliesst der Hof
// Forschung im Hof (G-03): Ideen gibt es fuer Stufen, Eilauftraege und Festivals, nicht fuer Geld. Jede weitere Stufe einer Forschung kostet eine Idee mehr.
const FOR=[
 {k:'uf',n:'Unterführung',d:'Neues Bauteil: Ware taucht unter bis zu fünf Feldern hindurch.',c:2,max:1},
 {k:'gr',n:'Kräftige Greifer',d:'Jeder Greifer holt 25 % mehr vom Haufen.',c:2,max:3},
 {k:'pile',n:'Größerer Haufen',d:'60 Stück mehr Platz, bevor die Lkw warten.',c:1,max:3},
 {k:'small',n:'Flinke Weichen',d:'Sortierer, Verteiler und Kreuzungen reichen doppelt so schnell weiter.',c:2,max:1},
 {k:'kw',n:'Heizkraftwerk',d:'Neues Bauteil: verbrennt Altpapier und macht Maschinen ringsum 40 % schneller.',c:3,max:1},
 {k:'mach',n:'Eingespieltes Team',d:'Alle Maschinen arbeiten 10 % schneller.',c:2,max:3},
 {k:'lag',n:'Hochregal',d:'Zwischenlager fassen 40 Stück mehr.',c:1,max:2},
 {k:'ent',n:'Zweites Brecheisen',d:'Der Entpacker braucht nur die halbe Zeit.',c:1,max:1},
 {k:'bad',n:'Eingangskontrolle',d:'Endlager schicken Fehlwürfe ohne Strafe zurück auf den Haufen.',c:2,max:1},
 {k:'eil',n:'Stammkunden',d:'Eilaufträge zahlen die Hälfte mehr und lassen mehr Zeit.',c:1,max:1},
 {k:'disp',n:'Disposition',d:'Zwischen zwei Lkw vergeht eine Sekunde mehr.',c:3,max:2},
 {k:'rest',n:'Restmüll-Vertrag',d:'Der Restmüll kostet nichts mehr.',c:1,max:1}],KW_R=6,KW_F=0.4,UF_N=6,FEST_T=90;
const UPS=[
 {k:'bag',name:'Größere Tüte',base:400,g:1.6,max:6,sub:l=>'fasst '+(25+10*l)},
 {k:'shoe',name:'Laufschuhe',base:500,g:1.6,max:5,sub:l=>'Tempo '+(110+18*l)},
 {k:'crew',name:'Mehr Sammler',base:3000,g:2.2,max:5,ph:2,sub:l=>(3+l)+' je Station'},
 {k:'range',name:'Größerer Umkreis',base:2500,g:2.6,max:3,ph:2,sub:l=>(8+3*l)+' Felder'},
 {k:'belt',name:'Schnellere Bänder',base:6000,g:2.5,max:2,ph:3,sub:l=>(3+1.5*l).toFixed(1).replace('.',',')+' Stück/s'}
];
// Ziele: Jedes erreichte Ziel schaltet Bauteile frei (OPEN). val liest den Fortschritt aus dem Spielstand.
// Die Reihenfolge ist die Lernkurve: von Hand, Station und Band, Sortieren und Pressen, dann die uebrigen Maschinen.
const TENT_W=12; // ein Zelt zaehlt im letzten Ziel so viel wie zwoelf Stueck Pfand
const GOALS=[
 {t:'Sammle Pfand von Hand',how:'Tippe oder ziehe auf der Wiese. Bring die volle Tüte zur Annahme links.',need:600,val:s=>s.earned,money:true},
 {t:'Lass sammeln',how:'Stelle eine Sammelstation an die Wiese und führe ein Band von ihr in die Annahme.',need:40,val:s=>s.viaBelt,unit:'Stück per Band'},
 {t:'Presse Dosen',how:'Sortierer auf Dosen ins Band setzen, sein Pfeil zeigt in die Dosenpresse. Von der Presse ein Band zur Annahme.',need:3,val:s=>s.sold[4],unit:'Dosenballen'},
 {t:'Presse PET',how:'Ein zweiter Sortierer auf PET füttert die PET-Presse. Ballen entlasten die Annahme.',need:3,val:s=>s.sold[5],unit:'PET-Ballen'},
 {t:'Packe Kästen',how:'Der Kistenpacker braucht Glas und Leerkästen: zwei Sortierer, zwei Eingänge.',need:3,val:s=>s.sold[6],unit:'volle Kästen'},
 {t:'Stapel Paletten',how:'Der Palettierer nimmt Dosenballen und PET-Ballen statt sie zu verkaufen. Sortierer können auch Ballen aus dem Band holen.',need:1,val:s=>s.sold[7],unit:'Palette'},
 {t:'Liefere Paletten in Serie',how:'Eine Kette reicht dafür kaum. Pressen direkt bei den Stationen entlasten die Bänder: Ein Ballen ersetzt zwölf Dosen. Nebenbei: Abbautrupps räumen die Zelte, die am Ende auch weg müssen.',need:20,val:s=>s.sold[7],unit:'Paletten'},
 {t:'Mach die Wiese besenrein',how:'Pfand einsammeln und alle Zelte abbauen. Abbautrupps zerlegen Zelte und Pavillons, Planenpresse und Schrottpresse machen Ballen daraus. Die letzten Stücke und Zelte blinken rot auf der Minikarte.',need:1,val:s=>s.total?(s.total-s.left[0]-s.left[1]-s.left[2]-s.left[3]+TENT_W*((s.tt||0)-(s.tl||0)))/(s.total+TENT_W*(s.tt||0)):0,pct:true}
];
// Zeitwertung am Ende, Grenzen in Minuten
const MEDALS=[{m:38,n:'Gold',col:'#ffd23e'},{m:45,n:'Silber',col:'#cfd8dc'},{m:60,n:'Bronze',col:'#d08a4a'}]; // E-017, aus vier Partien von Till (39:00 bis 45:15)
// Gewinnwertung am Ende (E-021): was nach allen Ausgaben in der Kasse bleibt, Grenzen in Cent. Aus Tills Partien: 100 bis 500 € oder rund 2.100 €
// Stufe Schwer (E-023): nach Tills erster Partie gesetzt, weiter beobachten
const MEDALS_H=[{m:43,n:'Gold',col:'#ffd23e'},{m:52,n:'Silber',col:'#cfd8dc'},{m:68,n:'Bronze',col:'#d08a4a'}],PROFIT_H=[{e:450000,n:'Gold',col:'#ffd23e'},{e:350000,n:'Silber',col:'#cfd8dc'},{e:250000,n:'Bronze',col:'#d08a4a'}]; // Version 59: Tills erste Partie 45:21 und 3.494 € war mit den Schaetzwerten (50 min, 3.300 €) gleich doppelt Gold
const MEDALS_L=[{m:42,n:'Gold',col:'#ffd23e'},{m:50,n:'Silber',col:'#cfd8dc'},{m:65,n:'Bronze',col:'#d08a4a'}],PROFIT_L=[{e:1050000,n:'Gold',col:'#ffd23e'},{e:850000,n:'Silber',col:'#cfd8dc'},{e:650000,n:'Bronze',col:'#d08a4a'}]; // lange Partie (E-025 b): gesetzt nach Tills erster Partie am 03.12.2026 (44:20 und 5.446 €, mit Pause)
const PROFIT=[{e:250000,n:'Gold',col:'#ffd23e'},{e:175000,n:'Silber',col:'#cfd8dc'},{e:100000,n:'Bronze',col:'#d08a4a'}];
const WIDE_COST=100; // Aufpreis je Bandfeld fuer die zweite Spur (E-015), in Cent
const OPEN={copy:4,wide:3,belt:1,station:1,sort:2,pd:2,pp:3,split:3,cross:3,kp:4,pal:5,ab:5,pl:5,sc:5,ks:7,cp:7,lager:5,rampe:7}; // Kastenstapler und Containerpresse (E-027 b) kommen erst mit dem letzten Ziel: spaetes Spiel
// Orte der Saison (G-05). Index = Nummer der Stufe (setHard). 0 bis 3 gab es schon vorher, ihre Spielstaende und Bestwerte bleiben. mix: Anteile Dosen, PET, Glas. cr: Leerkaesten je Stueck. st: noetige Sterne.
// n Stueck, camps Lager, zelte zusaetzliche Zelte je Lager, w Breite in Feldern, pal Paletten im vorletzten Ziel, sea Meer am unteren Rand, mud Schlamm und Regen, night Nacht bis zum Morgen, m und pf die Grenzen fuer Zeit (Minuten) und Gewinn (Cent)
// Die Grenzen der neuen Orte sind hochgerechnet: Testspieler an diesem Ort mal das Verhaeltnis von Tills Zeit zum Testspieler auf dem Wiesenfestival (0,47 fuer Gold). Nach Tills Partien nachziehen.
const G3=(a,v,k)=>a.map((q,i)=>({...MEDALS[i],...(k==='m'?{m:q}:{e:q})})),
 ORTE=[
 {id:'normal',ct:12000,n:'Wiesenfestival',sub:'Der Klassiker',d:'Eine große Wiese, 225 Zelte, von allem etwas. Hier hat alles angefangen.',mix:[0.45,0.30,0.25],m:MEDALS,pf:PROFIT},
 {id:'wald',n:'Wald und See',sub:'',d:'',mix:[0.45,0.30,0.25],m:MEDALS_H,pf:PROFIT_H},
 {id:'lang',ct:25800,n:'Großes Festival',sub:'Schwer, zwei Abschnitte',d:'Wald und Seen zerschneiden das Gelände, dahinter wartet die Bühnenwiese hinter dem Bauzaun. Jede Partie ist neu gewürfelt.',mix:[0.45,0.30,0.25],m:MEDALS_L,pf:PROFIT_L},
 {id:'hof',n:'Wertstoffhof',sub:'Bau das nächste Festival',d:'Lkw kippen ab, was übrig blieb. Zwölf Stufen von der ersten Mühle bis zur Eröffnung des nächsten Festivals, danach geht es endlos weiter.',mix:null},
 {id:'dorf',ct:5000,n:'Dorffest',sub:'Zum Warmwerden',d:'Kleiner Platz, kurze Wege. Gut für den Einstieg oder eine schnelle Runde.',mix:[0.45,0.30,0.25],n1:5000,camps:44,w:56,pal:6,m:G3([20,24,32],0,'m'),pf:G3([70000,50000,30000],0,'e')},
 {id:'strand',ct:11500,n:'Strandfestival',sub:'Viel Glas, wenig Platz',d:'Die Hälfte ist Glas, und das Meer nimmt dir den unteren Rand. Kistenpacker und Kastenstapler tragen hier die Partie.',mix:[0.27,0.23,0.50],cr:0.048,n1:11000,camps:88,pal:12,sea:1,st:2,m:G3([36,43,57],0,'m'),pf:G3([190000,140000,80000],0,'e')},
 {id:'regen',ct:11300,n:'Schlammfestival',sub:'Matsch, Regen, Zelte',d:'Im Matsch laufen alle langsamer, bei Regen noch mehr. Bänder stört das nicht. Dazu stehen hier über 360 Zelte.',mix:[0.42,0.33,0.25],n1:11000,camps:118,zelte:1,mud:1,pal:15,st:4,m:G3([40,47,62],0,'m'),pf:G3([220000,160000,90000],0,'e')},
 {id:'nacht',ct:14000,n:'Elektronacht',sub:'Dosen im Dunkeln',d:'Energydrinks überall: fast nur Dosen und PET, kaum Glas. Es ist noch Nacht, Licht machen nur deine Stationen und Maschinen.',mix:[0.60,0.33,0.07],cr:0.008,n1:14000,camps:100,night:1,pal:25,st:6,m:G3([44,52,69],0,'m'),pf:G3([310000,230000,140000],0,'e')},
 {id:'eigen',ct:28900,n:'Dein Festival',sub:'Das Finale',d:'Das Festival, das du im Hof gebaut hast, ist vorbei. Alles liegt offen da, dafür kennst du jede Maschine schon: Alles ist von Anfang an frei.',mix:[0.45,0.30,0.25],n1:19000,party:1,all:1,geld:100000,m:G3([42,50,65],0,'m'),pf:G3([1250000,1000000,750000],0,'e')}],
// Ausruestung (G-06): ein Stueck je Partie, frei nach Sternen. Sie aendert, wie man spielt, nicht wie stark man ist.
 EQ=[{k:'karre',n:'Sackkarre',d:'Die Tüte fasst 40 Stück mehr.',st:0},{k:'kredit',n:'Vorschuss',d:'60 € zum Start, am Ende werden sie abgezogen.',st:3},{k:'plan',n:'Alter Lageplan',d:'Bauteile kommen ein Ziel früher.',st:6},{k:'trupp',n:'Stammtrupp',d:'Ein Sammler mehr je Station.',st:9},{k:'lehre',n:'Guter Schrauber',d:'Maschinen kosten 15 % weniger.',st:12},{k:'turbo',n:'Frische Dichtungen',d:'Maschinen arbeiten 15 % schneller.',st:16}];
const euro=c=>(c/100).toFixed(2).replace('.',',')+' €';
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

export {anz,ORTE,EQ,FOR,KW_R,KW_F,UF_N,FEST_T,HOF_LV,HOF_OPEN,HOF_CHAINS,GRP,GRP_OF,fm,UNP,DGRP,DGN,HOF_PILE,HOF_OUT,HOF_BAD,HOF_REST,GR_RATE,GR_R,GR_CAP,setTools,HOF_START,HOF_FINE,HOF_LOAD,HOF_WAIT,setH,BACK_ITEMS,BIG_W,FRONT_W,MAXC,MEDALS_L,OPEN2,PROFIT_L,setMap,HARD_ITEMS,MEDALS_H,PROFIT_H,PROFIT,HOT,HOTKEY,JUNK,LAST_TENTS,TENT_LOAD,TENT_TIME,AUTO_CAP,AUTO_RATE,MEDALS,MORE,BT,DX,DY,FONT,H,LS,MH,MW,N_CRATES,N_ITEMS,GOALS,OPEN,PS,RAW,SAVE_KEY,ST_CAP,T,TENT_COST,TOOLS,WIDE_COST,TY,UPS,VERSION,VIEW,W,WH,WORLD_SEED,WW,euro,rng};
