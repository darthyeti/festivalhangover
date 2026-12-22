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
 {n:'Scherben',val:120,col:'#6fb08a'},{n:'Glasblöcke',val:700,col:'#8fd6c0'},{n:'Papierrollen',val:650,col:'#efe6d0'}]; // 15 bis 27: Wertstoffhof (E-034 a, E-035 b)
// Wertstoffhof (E-035 b): Stoffgruppen fuer Grobsortierer und Endlager. Gemischte Ware (volle Kaesten, Paletten, Getraenkepaletten, Container) hat keine Gruppe: Sie muss erst durch den Entpacker.
const GRP=[{n:'Metall',col:'#8fa3b5',c:'M'},{n:'Kunststoff',col:'#e0b23a',c:'K'},{n:'Glas',col:'#57b89a',c:'G'},{n:'Papier',col:'#c8a06a',c:'P'}],
 GRP_OF={0:0,4:0,9:0,11:0,17:0,18:0,19:0,20:0,21:0,1:1,3:1,5:1,8:1,10:1,22:1,23:1,24:1,2:2,25:2,26:2,15:3,16:3,27:3},fm=(f,ty)=>f===104?UNP[ty]!=null:f>=100?GRP_OF[ty]===f-100:f===ty; // 104 (Version 91): alle gemischte Ware, ein Sortierer reicht fuer den Entpacker
// Im Hof ist die Ware aus dem Hauptspiel Rohstoff: eigene Preise, die Tiefe der Verarbeitung lohnt (je Stufe rund das Anderthalbfache). setTools() stellt TY.val um.
const VAL_H={2:3,3:50,4:150,5:100,6:60,7:800,10:130,11:200,12:500,13:600,15:4,16:120,17:12,18:260},VAL_W=TY.map(t=>t.val);
// Entpacker: Was in gemischter Ware steckt. Ein Stueck hinein, der Inhalt einzeln heraus.
const UNP={7:[4,4,4,4,5,5,5,5],13:[10,10,10,11,11],12:[6,6,6,6],6:[2,2,2,2,2,2,2,2,2,2,2,2,3]};
// // 12 und 13: zweite Stufe der kurzen Ketten (E-027 b), je das Anderthalbfache der Zutaten
// Sperrmuell aus Zelten: zaehlt in der Annahme wie Rohware (Warteschlange), bringt ungepresst fast nichts
const JUNK=t=>t===8||t===9,TENT_LOAD={tent:[8,8,8,9,9],pav:[8,8,9,9,9,9]},TENT_TIME=6,LAST_TENTS=12;
const HARD_ITEMS=16000; // Stufe Schwer (E-023): mehr Pfand auf gleicher Flaeche
const VERSION=100,WORLD_SEED=11; // VERSION bei jeder Auslieferung erhoehen, auch in index.html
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
 ent:{name:'Entpacker',cost:35000,w:2,h:2,inp:{6:1,7:1,12:1,13:1},out:2,time:3,col:'#8e959b'}, // nimmt je ein Stueck gemischte Ware, gibt den Inhalt einzeln ab (UNP). out ist nur Platzhalter fuer die Zeichnung
 gr:{name:'Greifer',cost:5000,w:2,h:2,col:'#d9a02b',info:['Holt Stück für Stück vom Haufen','und legt es auf ein Band, das','wegführt. Muss nah am Haufen','stehen. Jeder weitere kostet mehr.']},
 pile:{name:'Haufen',cost:0,w:6,h:6,info:['Hier kippen die Lkw ab, alles','durcheinander. Greifer holen','die Ware herunter. Ist der Haufen','voll, warten die Lkw.']},
 end:{name:'Endlager',cost:0,w:3,h:3,info:['Nimmt alles an und bezahlt,','was zu seiner Stoffgruppe','gehört. Alles andere ist ein','Fehlwurf und kostet Strafe.']},
 lager:{name:'Zwischenlager',cost:15000,w:2,h:2,cap:40,info:['Nimmt bis zu 40 Stück auf','und gibt sie auf jedes Band','ab, das wegführt. Fängt','Schübe ab, bevor etwas','in die Annahme überläuft.']},
 auto:{name:'Leergutannahme',w:2,h:3}
};
const TOOLS=['walk','belt','wide','split','sort','cross','station','pd','pp','kp','pal','ab','pl','sc','ks','cp','lager','rampe','demo','rot'];
// Tasten fuer die Werkzeuge am PC: 1 bis 0 fuer die ersten zehn Bauteile, Q, E, T fuer die Zeltkette, X fuer den Abriss. W, A, S, D bleiben der Kamera
const TOOLS_W=TOOLS.slice(),TOOLS_H=['walk','belt','wide','split','sort','cross','gr','ent','gM','gK','gG','gP','lager','demo','rot'], // Wertstoffhof: Maschinen in vier aufklappbaren Gruppen (E-035 b), Dock 1, 5, 7, 2
 DGRP={gM:['shr','ofen','gie','walz'],gK:['mue','ext','fol'],gG:['bre','hut'],gP:['pap','pf']},DGN={gM:0,gK:1,gG:2,gP:3},KEYS_H=['belt','wide','split','sort','cross','gr','ent','shr','ofen','gie','walz','mue','ext','fol','bre','hut','pap','pf','lager'];
const HOT={},HOTKEY={};
// Werkzeugliste umstellen (E-034 a): Der Wertstoffhof hat keine Stationen, dafuer Papierpresse und Schredder. TOOLS, HOT und HOTKEY werden an Ort und Stelle neu gefuellt, Importe bleiben gueltig.
function setTools(hof){TOOLS.length=0;TOOLS.push(...(hof?TOOLS_H:TOOLS_W));TY.forEach((t,i)=>{t.val=hof&&VAL_H[i]!=null?VAL_H[i]:VAL_W[i]});BT.lager.cost=15000;for(const c in HOT)delete HOT[c];for(const c in HOTKEY)delete HOTKEY[c];'1234567890qetfghjklv'.split('').forEach((c,i)=>{const k=hof?KEYS_H[i]:TOOLS[i+1];if(k)HOT[c]=k});HOT.x='demo';for(const c in HOT)HOTKEY[HOT[c]]=c.toUpperCase()}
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
 {t:'Endausbau',how:'Jetzt kommt alles: Paletten und Container müssen durch den Entpacker. Selten kommt eine Getränkepalette mit vier vollen Kästen. Die Lkw werden immer mehr. Halte durch und erfülle Eilaufträge.',add:[[7,1],[13,1],[12,0.1]],open:[],tt:12}],
 HOF_OPEN=(()=>{const o={};HOF_LV.forEach((L,i)=>{for(const k of L.open)o[k]=i});return o})(), // Bauteil -> Stufe (ab 0), ab der es frei ist. Was hier fehlt, ist von Anfang an frei
// Linien fuer die Uebersicht (drawBook): Zahl = Sorte, Text = Maschine, Liste = mehrere Zutaten
 HOF_CHAINS=[{g:1,rows:[[5,'mue',22,'ext',23],[3,'mue',22],[[10,23],'fol',24]]},{g:0,rows:[[4,'ofen',19,'gie',20],[17,'shr',18],[[11,18],'walz',21]]},{g:3,rows:[[15,'pap',16,'pf',27]]},{g:2,rows:[[6,'ent',[2,3]],[2,'bre',25,'hut',26]]},{g:-1,rows:[[7,'ent',[4,5]],[13,'ent',[10,11]],[12,'ent',6]]}],
 HOF_START=30000,HOF_FINE=2500,HOF_LOAD=20,HOF_WAIT=3,HOF_PILE=240,HOF_OUT=10,HOF_BAD=200,HOF_REST=50,GR_RATE=1,GR_R=3,GR_CAP=4; // HOF_OUT: so viele abgewiesene Lkw, dann schliesst der Hof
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
const OPEN={wide:3,belt:1,station:1,sort:2,pd:2,pp:3,split:3,cross:3,kp:4,pal:5,ab:5,pl:5,sc:5,ks:7,cp:7,lager:5,rampe:7}; // Kastenstapler und Containerpresse (E-027 b) kommen erst mit dem letzten Ziel: spaetes Spiel
const euro=c=>(c/100).toFixed(2).replace('.',',')+' €';
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

export {HOF_LV,HOF_OPEN,HOF_CHAINS,GRP,GRP_OF,fm,UNP,DGRP,DGN,HOF_PILE,HOF_OUT,HOF_BAD,HOF_REST,GR_RATE,GR_R,GR_CAP,setTools,HOF_START,HOF_FINE,HOF_LOAD,HOF_WAIT,setH,BACK_ITEMS,BIG_W,FRONT_W,MAXC,MEDALS_L,OPEN2,PROFIT_L,setMap,HARD_ITEMS,MEDALS_H,PROFIT_H,PROFIT,HOT,HOTKEY,JUNK,LAST_TENTS,TENT_LOAD,TENT_TIME,AUTO_CAP,AUTO_RATE,MEDALS,MORE,BT,DX,DY,FONT,H,LS,MH,MW,N_CRATES,N_ITEMS,GOALS,OPEN,PS,RAW,SAVE_KEY,ST_CAP,T,TENT_COST,TOOLS,WIDE_COST,TY,UPS,VERSION,VIEW,W,WH,WORLD_SEED,WW,euro,rng};
