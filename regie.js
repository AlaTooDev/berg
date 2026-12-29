// Die Geschichte in fünf Kapiteln. Jedes Kapitel liest sich wie ein Drehbuch von oben nach unten.
import * as T from './three.js'
import {kuehe,S,ton,stimme,herde,bis,warte,sag,echo,still,geraeusch,setzeHerde,stelle,gehe,blickAn,ding,weg,getan,geheZu,wirf,bodenpunkt,nimmHolz,fahre,setzeMich,blende,tipp,karte,aufgabe,rueckblende,zeigeUhr,schalteLampe,telefon,abspann,lenke,ben,leo,ich,ich2,ich3,wanderer} from './spiel.js'
import {ORT,hoehe,stimmung,szene,wanderweg,huettenweg,gratweg,kamera} from './welt.js'
import {zelt,matte,feuer,huette,luft,handy,rucksack,schlafsack} from './lager.js'
import {kuhlicht} from './figuren.js'
const V=T.Vector3,pi=Math.PI,ab=(x,z)=>Math.hypot(S.x-x,S.z-z),nachYaw=(x,z)=>Math.atan2(S.x-x,S.z-z)
const Punkt=(x,z,y=.3)=>()=>new V(x,hoehe(x,z)+y,z)
const EIN=zelt.welt(0,.5,1.75),LIEG=zelt.welt(-.47,0,-.5),VOR=zelt.welt(.1,0,2.35),RAUS=-3*pi/4
const imBlick=(x,z,w=.45)=>Math.abs(((nachYaw(x,z)-S.yaw+pi*3)%(2*pi)+2*pi)%(2*pi)-pi)<w
const laut=(seit,arten=['ruf','schrei','fluestern'])=>S.letzterLaut&&S.letzterLaut.t>=seit&&arten.includes(S.letzterLaut.art)
const schauen=(...f)=>{for(const a of f)a.schaut=[S.x,hoehe(S.x,S.z)+S.h,S.z]}
function tageszeit(n,sek=0){stimmung(n,sek);const z={nachmittag:[1,0,0],abend:[.4,0,0],nacht:[0,1,0],dunst:[0,1,0],morgen:[.8,0,1]}[n];S.tz=sek?{t:S.uhr,sek,a:[S.tag,S.nacht,S.morgen],z}:null;if(!sek)[S.tag,S.nacht,S.morgen]=z}
function sitzeAmFeuer(){stelle(ben,...ORT.ben,blickAn(ORT.ben,ORT.feuer),'sitzt',-.02);stelle(leo,...ORT.leo,blickAn(ORT.leo,ORT.feuer),'sitzt',-.02)}
function leoInMatte(){const m=matte.mitte;stelle(leo,m.x,m.z,matte.winkel,'liegt',m.y-hoehe(m.x,m.z)+.1);leo.o.translateZ(.75);schlafsack.scale.setScalar(1);schlafsack.position.set(m.x,m.y+.36,m.z);schlafsack.rotation.set(0,matte.winkel-pi/2,0);schlafsack.visible=true}
const klirren=(o={})=>geraeusch('metallfx',{v:.5,tempo:1.15,hall:.35,...o})
let blinkUhr=null
// Vor jedem Sprung blinkt der Mast schneller. Wer aufpasst, spürt ihn kommen.
async function sprung(sek=3.2){aufgabe('');setTimeout(()=>S.laeuft&&geraeusch('zeitsog',{v:.8}),Math.max(0,sek-1.6)*1000/(S.zeitraffer||1));S.mastT=9;S.spannung=Math.max(S.spannung,.75);await warte(sek*.5);S.mastT=21;await warte(sek*.5);S.frei=false;S.lampeAn=false;await blende(1,.18);S.mastT=2.2;await warte(.7)}

// ab: Zum Testen kann man mit ?ab=3 direkt in einem Kapitel beginnen.
export async function geschichte(ab=1){
  zelt.steht(1);zelt.drin.visible=true
  const k=[kapitel1,kapitel2,kapitel3,kapitel4,kapitel5]
  if(ab===5){nacht();setzeMich({x:VOR.x,z:VOR.z,yaw:-pi/4-pi/2});stelle(ben,VOR.x+1,VOR.z-1);S.frei=true;S.lampeDa=true;blende(0,.5)}
  for(const f of k.slice(ab-1))await f()
}

/* ================= 1 · Nachmittag, 15 Uhr ================= */
async function kapitel1(){
  S.kapitel=1;tageszeit('nachmittag');zelt.steht(.06);zelt.tuer(1);zelt.drin.visible=false;feuer.holz=0
  stelle(ben,2.7,-.5,0);stelle(leo,.2,3.7,0);setzeMich({x:-7.2,z:3.6,yaw:-1.42,pitch:-.07});schauen(ben,leo)
  blende(0,2.2);karte('15:00','Ein Nachmittag am Berg',3.4);await warte(1.6);S.frei=true;bis(()=>false,2.6).then(()=>tipp('Links ziehen: laufen.  Rechts ziehen: umschauen.',7)).catch(()=>{})
  ben.haltung='hockt';await sag('rucksack');ben.haltung='steht';leo.haltung='zeigt';leo.schaut=null;leo.a=blickAn([.2,3.7],ORT.zelt)
  const rede=sag('flach').then(()=>{leo.haltung='steht'})
  // Zelt mit eigener Hand aufrichten
  aufgabe('Stell das Zelt auf');const auf=getan({id:'zelt',ort:()=>zelt.welt(0,.35,1.1),r:3.1,art:'zieh',lang:330,weite:90,zieht:v=>{zelt.steht(Math.max(.06,v));if(Math.floor(v*6)!==auf.n){auf.n=Math.floor(v*6);geraeusch('zelt',{x:ORT.zelt[0],z:ORT.zelt[1],v:.45,tempo:.8+v*.4})}}})
  bis(()=>ab(...ORT.zelt)<4,14).then(()=>tipp('Finger aufs Zelt legen und nach oben ziehen'))
  await auf;aufgabe('');zelt.steht(1);zelt.drin.visible=true;geraeusch('metallfx',{x:ORT.zelt[0],z:ORT.zelt[1],v:.35})
  await rede;schauen(ben,leo);gehe(leo,...ORT.leo).then(()=>{leo.haltung='sitzt';leo.a=blickAn(ORT.leo,ORT.feuer);leo.y=-.02})
  gehe(ben,...ORT.ben).then(()=>{ben.haltung='sitzt';ben.a=blickAn(ORT.ben,ORT.feuer);ben.y=-.02})
  // Ben ruft in die Berge. Das Echo kommt einmal zu oft zurück, und das letzte Mal von ganz nah.
  await sag('hallo');await warte(.35);const ruf=ton.clips.hallo,ruhig={herde:false,tief:1500,hall:1};await echo(ruf,18,-46,{v:.75,...ruhig});await echo(ruf,-44,-26,{v:.4,...ruhig})
  aufgabe('Hol drei Holzscheite');await sag('holz');(async()=>{await warte(3.2);await echo(ruf,-16,10,{v:.95,herde:false,tief:1900,hall:.7});ben.schaut=leo.schaut=[-16,2,10];await warte(.5);await sag('einmal');schauen(ben,leo)})().catch(()=>{})
  // Holz nehmen und wirklich in den Steinkreis werfen. Daneben ist daneben.
  let drin=0,gesagt=false;const holz=ding({id:'holz',ort:Punkt(ORT.holz[0],ORT.holz[1],.45),r:2.5,tat:()=>{if(S.traegt.length<3)nimmHolz();if(S.traegt.length>=2)aufgabe('Wirf das Holz in den Steinkreis');holz.still=S.traegt.length>=3||drin+S.traegt.length+lose.length>=3;if(!gesagt){gesagt=true;sag('ablegen').catch(()=>{})}}}),lose=[]
  const ring=ding({id:'ring',ort:Punkt(...ORT.feuer,.25),r:1e3,weite:62,geh:false,still:true,tat:()=>{}})
  S.holzwurf=(s,von,nach)=>{const d=Math.hypot(nach.x-ORT.feuer[0],nach.z-ORT.feuer[1]);if(d<.85)nach.set(ORT.feuer[0]+(drin-1)*.13,hoehe(...ORT.feuer)+.12+drin*.09,ORT.feuer[1]+(drin%2)*.12)
    else nach.y+=.07
    wirf(s,von,nach,{dauer:.45+.06*von.distanceTo(nach),danach:()=>{s.rotation.set(0,drin*1.1,0)
      if(d<.85){drin++;S.feuerholz=(S.feuerholz||[]);S.feuerholz.push(s);schauen(ben,leo)}
      else{const l=ding({id:'los',ort:()=>s.position.clone().setY(s.position.y+.1),r:2.4,tat:()=>{weg(l);lose.splice(lose.indexOf(l),1);szene.remove(s);nimmHolz()}});lose.push(l)}
      holz.still=drin+S.traegt.length+lose.length>=3}})}
  ring.tat=()=>{if(S.traegt.length){const p=ring.sx,q=ring.sy;const h=S.traegt.pop(),w=new V;h.getWorldPosition(w);h.parent.remove(h);S.greift=S.uhr+.3;const ziel=ab(...ORT.feuer)<7.5?new V(ORT.feuer[0],0,ORT.feuer[1]):bodenpunkt(p,q,8);ziel.y=hoehe(ziel.x,ziel.z);S.holzwurf(h,w,ziel)}}
  bis(()=>S.traegt.length>=2||S.traegt.length&&ab(...ORT.feuer)<6).then(()=>tipp('In den Steinkreis tippen, um zu werfen'))
  S.jedesBild=()=>{ring.still=!S.traegt.length}
  await bis(()=>drin>=3);aufgabe('');weg(ring);weg(holz);S.holzwurf=null;S.jedesBild=null
  // Ein Stück des echten Wegs aufheben: vom Holz bis zum letzten Wurf.
  S.wegIch=S.spur.slice(-190).map(p=>[...p])
  await warte(.8);await sag('ruhe');aufgabe('Leg dich ins Zelt')
  await getan({id:'matte',ort:()=>zelt.welt(0,.3,.7),r:3,tat:0})
  // Der stumme Wanderer ist schon unterwegs, während du dich hinlegst. Er macht kein Geräusch, nicht einmal Schritte.
  aufgabe('');let tag=true;stelle(wanderer,15.2,-3.3,0);const kommt=(async()=>{for(const p of [wanderweg[3],wanderweg[4]])await gehe(wanderer,...p,1.4)})()
  S.frei=false;geraeusch('zelt',{v:.4});await fahre({x:EIN.x,z:EIN.z,yaw:RAUS+pi,pitch:-.25,haltung:'hockt'},1.1);S.durchs=true
  await fahre({x:LIEG.x,z:LIEG.z,yaw:RAUS,pitch:.03,haltung:'liegt'},1.7);S.blickrahmen=[RAUS,.75];S.spannung=0
  ton.leise=true
  setTimeout(()=>{if(S.kapitel===1)S.lupe=2.1},600);await kommt;lenke(wanderer.x,wanderer.z,3,.05);wanderer.schaut=[LIEG.x,hoehe(LIEG.x,LIEG.z)+.4,LIEG.z];await warte(1.6);S.merke='wanderer';await warte(1.8);wanderer.schaut=null
  ;(async()=>{for(const p of [wanderweg[5],wanderweg[6]])if(tag)await gehe(wanderer,...p,1.4);if(tag)wanderer.o.visible=false})().catch(()=>{})
  await warte(.9);S.lupe=1;schauen(ben,leo);await sag('wer');await warte(.4);await sag('niemand')
  // Du entscheidest, wann du aufstehst. Wer liegen bleibt, döst bis zum Abend.
  let auf2=false;const raus=ding({id:'auf',ort:()=>zelt.welt(0,.5,1.2),r:4,weite:130,tat:()=>{auf2=true}});tipp('Nach draußen tippen zum Aufstehen',8);await bis(()=>auf2,12);weg(raus)
  aufgabe('');if(auf2)geraeusch('zelt',{v:.4});await blende(1,1.4);S.blickrahmen=null;tag=false;wanderer.ziel=null;wanderer.o.visible=false
  /* ---- Abend am Feuer ---- */
  ton.leise=false;tageszeit('abend');sitzeAmFeuer();zelt.tuer(1);feuer.glut=.16;feuer.setze(0);setzeMich({x:VOR.x-.3,z:VOR.z-.2,yaw:RAUS,pitch:-.08});S.durchs=false
  await warte(.8);karte('20:47','Am Feuer',3);S.frei=true;await blende(0,2);schauen(ben,leo);await sag('pusten');aufgabe('Bring die Glut zum Brennen')
  const g=ding({id:'glut',ort:Punkt(ORT.feuer[0],ORT.feuer[1],.18),r:2.7,art:'halt',weite:95,tat:()=>{}})
  bis(()=>ab(...ORT.feuer)<2.9).then(()=>tipp(S.mikro?'Puste ins Mikro oder halte die Glut gedrückt':'Glut gedrückt halten, dann Luft holen'))
  let hitze=.16,luftZug=0,zuviel=0;S.lautSperre=1e9
  // Zu langes Pusten bläst die Glut aus. Gute Stöße mit Pausen entfachen sie.
  S.jedesBild=d=>{const nah=ab(...ORT.feuer)<3,p=nah&&(g.haelt||S.pustet||stimme.an&&(S.pegel||0)>Math.max(.014,stimme.rausch*3.4,stimme.selbst*stimme.leck*2))
    luftZug=Math.max(0,Math.min(3.2,luftZug+(p?d:-d*1.5)));if(p&&luftZug<1.9)hitze+=d*.2;else if(p)hitze-=d*.16;else hitze-=d*(hitze>.2?.018:0)
    hitze=Math.max(.12,hitze);feuer.glut=Math.min(1.25,hitze*(p?1.35:1)+(p?.2:0));if(p&&S.uhr>zuviel){zuviel=S.uhr+.9;geraeusch('huii',{v:.28,tempo:1.5})}}
  await bis(()=>hitze>=.86);aufgabe('');S.jedesBild=null;weg(g);feuer.ziel=1;S.boe=1.8;geraeusch('huii',{x:ORT.feuer[0],z:ORT.feuer[1],v:.8,tempo:.8});await warte(1);S.boe=1;S.lautSperre=0
  await sag('warm');aufgabe('Setz dich ans Feuer')
  await getan({id:'sitz',ort:Punkt(...ORT.sitz,.45),r:2.6,tat:0})
  aufgabe('');S.frei=false;S.durchs=true;await fahre({x:ORT.sitz[0],z:ORT.sitz[1],yaw:nachYaw0(ORT.sitz,ORT.feuer),pitch:-.06,haltung:'sitzt'},1.5)
  ben.schaut=[leo.x,hoehe(leo.x,leo.z)+1.1,leo.z];await sag('abend');await warte(.4);feuer.ziel=.55;await sag('opa');feuer.ziel=1;schauen(ben,leo);await warte(.9);S.echos=[];S.echoBesetzt=true;await sag('frage')
  // Deine Geschichte. Kein Balken, keine Aufforderung, nur zwei, die dich ansehen.
  const t0=S.uhr;stimme.fach='feuer';stimme.verwerfe();S.lautSperre=0
  const sprach=await bis(()=>laut(t0)||stimme.spricht,S.mikro?11:8)
  if(sprach){await bis(()=>S.clips.feuer&&!stimme.spricht,20);await warte(.9);await sag('antwort')}else await sag('still')
  stimme.fach='frei';S.echoBesetzt=false;await warte(.6);geraeusch('heulen',{x:22,z:-60,y:14,v:.75,hall:.9,nah:14});ben.schaut=leo.schaut=[20,12,-60];await warte(4.6);schauen(ben,leo);await sag('bett')
  ben.schaut=null;S.durchs=false;await fahre({haltung:'steht'},.8);S.frei=true;gehe(ben,EIN.x+.6,EIN.z+1.2,1.4).then(()=>{ben.o.visible=false});feuer.ziel=.35
  const m=matte.mitte;gehe(leo,m.x-.9,m.z+.9,1.4).then(leoInMatte)
  aufgabe('Geh schlafen');await getan({id:'matte',ort:()=>zelt.welt(0,.3,.7),r:3,tat:0});aufgabe('');S.frei=false
  await fahre({x:EIN.x,z:EIN.z,yaw:RAUS+pi,pitch:-.25,haltung:'hockt'},1.2);S.durchs=true;await fahre({x:LIEG.x,z:LIEG.z,yaw:RAUS,pitch:.03,haltung:'liegt'},1.8)
  S.blickrahmen=[RAUS,.75];aufgabe('Mach das Zelt zu');tipp('Am Reißverschluss nach oben oder unten ziehen',5);await getan({id:'zip',ort:()=>zelt.welt(0,.75,1.15),r:4,art:'zieh',lang:260,weite:110,zieht:zipp(1),tat:0});aufgabe('');zelt.tuer(0);await warte(.6);await blende(1,2);S.blickrahmen=null
}
const nachYaw0=(a,b)=>Math.atan2(a[0]-b[0],a[1]-b[1])
let zipTon=0
const zipp=start=>v=>{zelt.tuer(start?1-v:v);if(S.uhr>zipTon){zipTon=S.uhr+.34;geraeusch('zelt',{x:EIN.x,z:EIN.z,v:.55,tempo:1.25+v*.5})}}
function imZelt(){S.durchs=true;setzeMich({x:LIEG.x,z:LIEG.z,yaw:RAUS,pitch:.05,haltung:'liegt'});S.blickrahmen=[RAUS,.75];S.frei=false}
function nacht(){tageszeit('nacht');huette.leuchte(.1);S.spannung=.12;S.hell=.35;feuer.setze(0);feuer.glut=.1;S.lampeAn=false;ben.o.visible=leo.o.visible=ich.o.visible=wanderer.o.visible=schlafsack.visible=false;luft.ziel=null;S.fremdlicht=null}
async function hinaus(){S.blickrahmen=null;await fahre({x:EIN.x,z:EIN.z,yaw:RAUS,pitch:0,haltung:'hockt'},1.1);await fahre({x:VOR.x,z:VOR.z,yaw:RAUS,pitch:0,haltung:'steht'},1);S.durchs=false;S.frei=true}

/* ================= 2 · Mitternacht ================= */
async function kapitel2(){
  S.kapitel=2;nacht();zelt.tuer(0);imZelt();leoInMatte();herde.scharf=false;S.lampenspur=[]
  await warte(1);klirren({x:-8,z:9,v:.7});await warte(1.6);blende(0,1.6);karte('00:00','Etwas ist draußen',3.2);await sag('hoer');await warte(.7);await sag('wo',{x:LIEG.x+.6,z:LIEG.z-.5,y:hoehe(LIEG.x,LIEG.z)+.5})
  aufgabe('Mach das Zelt auf');tipp('Am Reißverschluss ziehen',5);await getan({id:'zip',ort:()=>zelt.welt(0,.55,1.2),r:4,art:'zieh',lang:300,weite:120,zieht:zipp(0),tat:0});zelt.tuer(1)
  await hinaus();stelle(ben,VOR.x+1.1,VOR.z-1.5,.8);S.lampeDa=true;S.spannung=.3
  setzeHerde([[ORT.augen[0],ORT.augen[1]]]);const k=herde.tiere[0];herde.aktiv=false
  k.a=Math.atan2(S.x-k.x,S.z-k.z);await sag('rechts');aufgabe('Leuchte ins Gras');S.lampenruf='an';tipp('Unten rechts auf die Lampe tippen',5)
  await bis(()=>S.lampeAn&&k.licht>.25);aufgabe('Halt das Licht drauf');ben.schaut=[k.x,2,k.z];ton.spiele('herz',{v:.6});await sag('zerst')
  // Licht halten. Währenddessen gehen ringsum weitere Paare auf, erst am Rand des Kegels.
  const nr=[[-9.4,14.8],[-14.6,9],[-6.6,15.6],[-16.2,12.6],[-3.4,16.4],[-15.5,5.2],[2.5,16.8],[-11.6,16]];setzeHerde([[k.x,k.z],...nr]);herde.tiere.forEach((q,i)=>{q.a=Math.atan2(S.x-q.x,S.z-q.z);if(i){q.offen=0;q.da=0}else q.offen=1})
  let offen=1;const t=S.uhr;S.jedesBild=()=>{const soll=Math.min(9,1+Math.floor((S.uhr-t-1)/.55));while(offen<soll){herde.tiere[offen].da=1;offen++;ton.spiele('herz',{v:.35+.05*offen})}S.spannung=.3+.05*offen;if(S.lampeAn)for(const q of herde.tiere)if(q.da)q.licht=Math.max(q.licht,.6)}
  await bis(()=>offen>=5);S.merke='augen';S.lampenruf='aus';aufgabe('Licht aus!');await sag('mehr');const jb=S.jedesBild;bis(()=>false,3).then(()=>S.lampeAn&&tipp('Lampe antippen',4)).catch(()=>{})
  await bis(()=>!S.lampeAn,7);if(S.lampeAn){geraeusch('schnauben',{x:S.x+2,z:S.z+2,v:1});schalteLampe(false)}
  S.jedesBild=null;S.lampeDa=false;S.lampenruf=false;aufgabe('Bleib still stehen');S.spannung=.65;await warte(1.4);sag('nah').catch(()=>{})
  // Eines kommt. Du siehst fast nichts, hörst alles. Ruhe hält es fern.
  const n=herde.tiere[3];n.x=S.x+7.5;n.z=S.z+3;let w=.3,unruhe=0,reg=S.uhr,bereit=S.uhr+3.2;const x0=S.x,z0=S.z
  S.jedesBild=d=>{w+=d*.24;const r=Math.max(2.3,7.5-(S.uhr-reg)*.75)-Math.min(.5,unruhe*.25);n.x=S.x+Math.cos(w)*r;n.z=S.z+Math.sin(w)*r;n.a=Math.atan2(S.x-n.x,S.z-n.z);n.starr=1e9;n.v=.6
    if(S.uhr>bereit&&(ab(x0,z0)>.7||laut(S.uhr-.3,['ruf','schrei']))){bereit=S.uhr+3;unruhe++;S.wackel=.6;geraeusch('schnauben',{x:n.x,z:n.z,v:1.3,nah:3});setTimeout(()=>S.wackel=0,350)}
    if(laut(S.uhr-.2,['fluestern']))unruhe=Math.max(0,unruhe-1)}
  await bis(()=>S.uhr-reg>10||unruhe>=3);S.unruhe=unruhe
  if(unruhe>=3){// Zu laut: Alle Augen kommen gleichzeitig.
    herde.tiere.forEach(q=>{if(q!==n){q.starr=0;herde.locke(q,S.x,S.z,9);q.ziel.zwang=1}});herde.aktiv=true;await warte(2.6);geraeusch('nass',{v:.8})}
  else{geraeusch('atem',{x:n.x,z:n.z,v:1.4,tempo:.7,nah:3});await warte(2)}
  await tauziehen(n);
  aufgabe('');S.mastT=20;geraeusch('zeitsog',{v:.8});await warte(1.2);S.jedesBild=null;S.frei=false;await blende(1,.2);S.mastT=2.2;ben.o.visible=false;herde.setze([]);await warte(.9)
}

// Etwas zieht Leo den Schlafsack weg. Du hältst dagegen, bis der Stoff nachgibt.
async function tauziehen(n){
  const m=matte.mitte,q=[Math.cos(matte.winkel),-Math.sin(matte.winkel)],s=(q[0]*(S.x-m.x)+q[1]*(S.z-m.z))>0?-1:1,weit=[q[0]*s,q[1]*s]
  S.jedesBild=null;aufgabe('');herde.aktiv=false;herde.tiere.forEach(k=>{k.ziel=null;k.starr=0})
  const stell=v=>{n.x=m.x+weit[0]*v;n.z=m.z+weit[1]*v;n.a=Math.atan2(-weit[0],-weit[1])};stell(3);n.offen=0;n.da=1;n.starr=1e9;n.v=0
  geraeusch('rascheln',{x:m.x,z:m.z,v:1});let ist=.5,ab0=0,stoss=0,riss=false
  const lage=()=>{const w=(.75-ist)*1.7;schlafsack.position.set(m.x+weit[0]*w,m.y+.44-.16*w*w,m.z+weit[1]*w);schlafsack.rotation.set(0,Math.atan2(weit[0],weit[1])-pi/2,-.12-.2*w);schlafsack.scale.setScalar(1.15);stell(2.6+w*.8)}
  S.jedesBild=d=>{ist+=(Math.sin(S.uhr*5)*.18+.45-ist)*d*2;lage()}
  S.spannung=.8;S.lampeDa=true;ben.folgt=1;const hilfe=sag('schlafsack');lenke(m.x,m.z,2.4,.2);await warte(1);aufgabe('Hilf Leo!');hilfe.then(()=>sag('festhalten')).catch(()=>{})
  const z=ding({id:'sack',ort:()=>schlafsack.position.clone().addScaledVector(new V(-weit[0],0,-weit[1]),.2),r:4.2,art:'zieh',geste:'kräftig hin und her ziehen',lang:1500,weite:120,tat:()=>{riss=true}});z.ist=.45
  S.jedesBild=d=>{if(z.ist!==.45&&!ab0)ab0=S.uhr;if(ab0){z.ist=Math.max(.03,z.ist-d*(.16+.02*(S.uhr-ab0)));if(S.uhr>stoss){stoss=S.uhr+1.5;z.ist=Math.max(.03,z.ist-.12);S.wackel=.45;setTimeout(()=>S.wackel=0,260);geraeusch('schnauben',{x:n.x,z:n.z,v:.9,nah:3})}}else if(S.uhr>stoss){stoss=S.uhr+1.9;geraeusch('rascheln',{x:m.x,z:m.z,v:.8})}
    ist+=(z.ist-ist)*Math.min(1,d*9);lage()}
  await bis(()=>riss||ab0&&S.uhr-ab0>8);weg(z);aufgabe('');S.wackel=0
  // Es reißt. Etwas sehr Schweres rennt mit dem Schlafsack ins Dunkel.
  geraeusch('stoffzerren',{x:m.x+weit[0]*3,z:m.z+weit[1]*3,v:1.3,nah:5});geraeusch('trampeln',{x:m.x+weit[0]*6,z:m.z+weit[1]*6,v:.8,nah:5});let v=2.7;const ende=S.uhr+1.8;n.da=0
  S.jedesBild=d=>{v+=d*6.5;n.x=m.x+weit[0]*v;n.z=m.z+weit[1]*v;n.a=Math.atan2(weit[0],weit[1]);schlafsack.position.set(n.x,hoehe(n.x,n.z)+.22+.08*Math.sin(S.uhr*17),n.z);schlafsack.rotation.y=Math.atan2(weit[0],weit[1])-pi/2;if(S.uhr>ende)schlafsack.visible=false}
  S.wackel=.5;await warte(.5);S.wackel=0;ben.folgt=0;schauen(ben);await warte(1.5);S.spannung=.5;await sag('mitgenommen');schlafsack.visible=false;await warte(.5)
}

/* ================= Erwischt: kein Ende, nur wieder Mitternacht ================= */
async function erwischt(){
  const k=herde.gefangen;herde.aktiv=false;S.frei=false;S.wackel=.7;geraeusch('schnauben',{x:k.x,z:k.z,v:1.4,nah:3});await warte(.35);await blende(1,.3);S.wackel=0
  geraeusch('nass',{v:1});await warte(1.5);klirren();await warte(1);S.gefasst=(S.gefasst||0)+1
}
// Läuft, bis das Ziel erreicht ist. Wer erwischt wird, beginnt diesen Abschnitt neu.
// Mit jedem Fehlversuch wird es etwas leichter: Zuerst gehen die Tiere, die am dichtesten an deinem Weg stehen, der Rest wird träger.
function wegfrei(n,[hx,hz]){
  const dx=hx-S.x,dz=hz-S.z,q=dx*dx+dz*dz||1,weit=k=>{const t=Math.max(0,Math.min(1,((k.x-S.x)*dx+(k.z-S.z)*dz)/q));return Math.hypot(k.x-S.x-dx*t,k.z-S.z-dz*t)}
  herde.tiere=herde.tiere.sort((a,b)=>weit(b)-weit(a)).slice(0,Math.max(2,herde.tiere.length-2*(n-1)))
}
async function pirsch(aufbau,ziel,ort){
  for(let n=0;;n++){await aufbau();herde.milde=Math.min(1,Math.max(0,n-1)*.34)
    if(n>1&&herde.tiere.length>2)wegfrei(n,ort);herde.gefangen=null;herde.scharf=true;herde.aktiv=true;await bis(()=>herde.gefangen||ziel());herde.scharf=false;if(!herde.gefangen)return;await erwischt()}
}

/* ================= 3 · Wieder Mitternacht: dein früheres Ich ================= */
async function kapitel3(){
  S.kapitel=3;S.echoAn=true;nacht();zelt.tuer(.55);imZelt();S.spannung=.2
  await warte(.4);klirren({x:-8,z:9,v:.7});await warte(1.6);blende(0,1.2);await sag('wieder',{von:leo,x:matte.mitte.x,z:matte.mitte.z});karte('00:00','Schon wieder Mitternacht',3.4)
  await warte(.6);await sag('schleife',{x:LIEG.x+.6,z:LIEG.z-.5,y:hoehe(LIEG.x,LIEG.z)+.5});aufgabe('Geh aus dem Zelt');await getan({id:'raus',ort:()=>zelt.welt(0,.5,1.2),r:4,weite:110,tat:0});zelt.tuer(1);geraeusch('zelt',{v:.4})
  stelle(ben,matte.mitte.x-1.6,matte.mitte.z+1,2);ben.schaut=[matte.mitte.x,1.3,matte.mitte.z];await hinaus();S.lampeDa=true;S.echoBesetzt=true
  aufgabe('');await sag('leer');schauen(ben)
  // Der Abend läuft noch einmal ab: genau dein Weg mit dem Holz.
  const w=(S.wegIch?.length>20?S.wegIch:[[0,4,-5,0,1],[4,2.6,-2,0,1],[7,1.6,-.4,0,1]]),t0=w[0][0],ende=w.at(-1);stelle(ich,w[0][1],w[0][2],0,'traegt');ich.kegel.visible=ich.schein.visible=false
  let i=0,start=S.uhr,gesehen=0;const spiel=()=>{const t=Math.min(ende[0],t0+(S.uhr-start));while(i<w.length-1&&w[i+1][0]<t)i++;const a=w[i],b=w[Math.min(w.length-1,i+1)],k=b===a?1:Math.min(1,(t-a[0])/Math.max(.01,b[0]-a[0])),x=a[1]+(b[1]-a[1])*k,z=a[2]+(b[2]-a[2])*k,v=Math.hypot(b[1]-a[1],b[2]-a[2])/Math.max(.05,b[0]-a[0]);ich.x=x;ich.z=z;ich.tempo=b===a?0:v;ich.weg+=ich.tempo*.016;ich.a=a[3]+pi;ich.haltung=a[4]?'traegt':'steht'}
  S.jedesBild=d=>{spiel();if(imBlick(ich.x,ich.z,.5))gesehen+=d;ben.schaut=[ich.x,hoehe(ich.x,ich.z)+1.4,ich.z]}
  ton.spiele('herz',{v:.5});S.spannung=.45;lenke(ich.x,ich.z,2.2,.2);await bis(()=>gesehen>1.4,9);S.merke='ich';await sag('du');await bis(()=>gesehen>3||S.uhr-start>ende[0]-t0+1,16)
  // Er steht am Feuer und spricht mit deiner Stimme. Falls du geschwiegen hast, pfeift er.
  await warte(.8);await echo(S.clips.feuer||S.clips.frei||ton.clips.pfiff,ich.x,ich.z,{v:1,hall:.75,herde:false});await warte(.7);schauen(ben);await sag(S.clips.feuer&&S.clips.feuer!==ton.clips.pfiff||S.clips.frei&&S.clips.frei!==ton.clips.pfiff?'stimme':'stimmepfiff')
  S.jedesBild=null;ich.o.visible=false;geraeusch('huii',{x:ich.x,z:ich.z,v:.5,tempo:.6});await warte(1)
  await sag('hint',{x:ORT.huette[0],z:ORT.huette[1],y:hoehe(...ORT.huette)+1.5,hall:.7,v:1.5});lenke(...ORT.huette,2,.3);await sag('schleich');aufgabe('Schleich zur Hütte');S.echoBesetzt=false;S.spannung=.5
  const T0=huette.tuerort(),sicher={x:S.x,z:S.z};let erst=true
  await pirsch(async()=>{
    setzeHerde([[-14,-1.5],[-18,-13.5],[-22,-5.5],[-25,-17],[-11,-10.5]]);herde.tiere.forEach(k=>{k.offen=0;k.a=Math.atan2(S.x-k.x,S.z-k.z)});S.lampeAn=false
    if(!erst){setzeMich({x:VOR.x,z:VOR.z,yaw:nachYaw0([VOR.x,VOR.z],huettenweg[1]),pitch:0});S.hell=.5;stelle(ben,VOR.x+1,VOR.z-.6);sag('hint',{x:ORT.huette[0],z:ORT.huette[1],y:hoehe(...ORT.huette)+1.5,hall:.7,v:1.5}).catch(()=>{});blende(0,1)}
    erst=false;S.frei=true;ben.folgt=1;fuehre([...huettenweg.slice(1),[T0.x,T0.z]]);if(S.mikro||true)bis(()=>herde.naechste(S.x,S.z).d<6.5,60).then(r=>r&&S.kapitel===3&&tipp(S.mikro?'Sie hören dich. Flüstern beruhigt.':'Sie hören dich. Leises Pfeifen beruhigt.',5)).catch(()=>{})
  },()=>ab(T0.x,T0.z)<3.6,[T0.x,T0.z])
  aufgabe('');luft.ziel=null;S.jedesBild=null;herde.aktiv=false;ben.folgt=0;gehe(ben,T0.x+2.4,T0.z+.6,1.6).then(()=>schauen(ben));S.echos=[];S.echoBesetzt=true
  // Hier rufst du nach Leo oder klopfst. Beides behält der Berg.
  stimme.fach='huette';await sag('fragehut');const t=S.uhr;let geklopft=false
  const tuer=ding({id:'tuer',ort:()=>huette.tuerort(),r:2.6,tat:()=>{geklopft=true;geraeusch('klopfen',{x:T0.x,z:T0.z,v:1});weg(tuer)}})
  if(!await bis(()=>geklopft||laut(t,['ruf','schrei'])||stimme.spricht,7)){await sag('klopf');await bis(()=>geklopft||laut(t,['ruf','schrei'])||stimme.spricht)}
  if(!geklopft)await bis(()=>S.clips.huette,5);weg(tuer);stimme.fach='frei';if(!S.clips.huette)S.clips.huette=ton.clips.klopfen
  S.spannung=.15;await warte(2.3)
  // Die Antwort von drinnen ist deine eigene Stimme.
  echo(S.clips.huette,ORT.huette[0],ORT.huette[1],{v:1.3,tief:620,hall:.25,herde:false}).catch(()=>{});huette.leuchte(.25);S.spannung=.8
  setzeHerde(Array.from({length:9},(_,i)=>{const a=1.05-1.25+i*.31;return [ORT.huette[0]+Math.sin(a)*13.5,ORT.huette[1]+Math.cos(a)*13.5]}));herde.tiere.forEach(k=>{k.offen=0;k.a=Math.atan2(T0.x-k.x,T0.z-k.z)});herde.aktiv=true;herde.scharf=false
  await warte(2.6);let dreh=0;S.jedesBild=d=>{dreh=Math.min(.55,dreh+d*.16);huette.tuer.rotation.y=-dreh;huette.leuchte(.25*(.5+.5*Math.sin(S.uhr*23)))};geraeusch('knarzen',{x:T0.x,z:T0.z,v:.8,hall:.3})
  herde.laut(T0.x,T0.z,'echo');ben.schaut=[S.x-8,2,S.z+8];await sag('antwortet');ton.spiele('herz',{v:.8})
  await belagerung(T0)
  await sprung(3.6);S.jedesBild=null;S.lampeDa=true;S.boden=0;S.blickrahmen=null;S.durchs=false;huette.innen(false);huette.leuchte(.1);huette.tuer.rotation.y=0;ben.folgt=0;herde.setze([]);S.echos=[];S.echoBesetzt=false
}
// Die Hütte: Sie kommen alle. Tür zu, dagegenstemmen. Und dann stehen draußen die beiden von vorhin.
async function belagerung(T0){
  const RAUSH=huette.g.rotation.y+pi,I=huette.ort(-.1,.5),B=huette.ort(1.25,.3),platz=(i,z)=>huette.ort([-.2,.7,-1.3,1.6,-2.2,2.6][i],z)
  S.jedesBild=d=>{huette.tuer.rotation.y=Math.max(-1.35,huette.tuer.rotation.y-d*1.2)};herde.tiere.forEach(k=>{herde.locke(k,T0.x,T0.z,30);k.ziel.zwang=1})
  geraeusch('trampeln',{x:S.x+7,z:S.z+7,v:1.1,nah:6});S.spannung=.95;S.wackel=.12;ben.schaut=null;sag('kommen').catch(()=>{});gehe(ben,T0.x+.3,T0.z+.2,2.6).then(()=>ben.o.visible=false).catch(()=>{})
  aufgabe('Rein in die Hütte!');let rein=false;const t=ding({id:'rein',ort:()=>huette.ort(-.1,1.7,1.2),r:6,weite:130,tat:()=>{rein=true}});lenke(T0.x,T0.z,2,.2);await bis(()=>rein,7);weg(t);aufgabe('');S.wackel=0
  S.frei=false;S.durchs=true;huette.innen(true);const h=huette.boden(),schwelle=huette.ort(-.1,2.6);S.lampeAn=false
  await fahre({x:schwelle.x,z:schwelle.z,yaw:RAUSH+pi,pitch:0},.8);await blende(1,.22);setzeMich({x:I.x,z:I.z,yaw:RAUSH,pitch:-.04});S.boden=h-hoehe(I.x,I.z);S.blickrahmen=[RAUSH,.9]
  stelle(ben,B.x,B.z,RAUSH-pi-.3,'steht',h-hoehe(B.x,B.z));ben.o.visible=true;ben.schaut=null;S.lampeDa=false;geraeusch('tuerstoss',{x:T0.x,z:T0.z,v:.8});huette.leuchte(1)
  // Stoßen und Dagegenhalten: Deine Kraft reicht für einen Stoß, dann musst du kurz nachfassen.
  for(let n=0;;n++){
    setzeHerde(Array.from({length:6},(_,i)=>{const p=platz(i,3.4+i%3*.7);return [p.x,p.z]}));herde.aktiv=false;herde.scharf=false;herde.tiere.forEach(k=>{k.a=RAUSH;k.offen=1});
    let auf=.12,v=0,kraft=1,vor=0,naechst=S.uhr+3.4,i=0,verloren=false;const zahl=7,start=S.uhr;S.hell=.4
    const st=ding({id:'stemm',ort:()=>huette.ort(-.1,1.7,1.15),r:4,art:'halt',geste:'halten, wenn es stößt',weite:190,tat:()=>{}});aufgabe('Halt die Tür zu!')
    S.jedesBild=d=>{herde.tiere.forEach((k,j)=>{k.licht=Math.max(k.licht,.4);const p=platz(j,3.4+j%3*.7-(j<2?1:0)*vor*1.1);k.x+=(p.x-k.x)*Math.min(1,d*7);k.z+=(p.z-k.z)*Math.min(1,d*7);k.a=RAUSH-pi+pi})
      vor=Math.max(0,vor-d*1.6);const h=st.haelt&&kraft>.05;kraft=Math.max(0,Math.min(1,kraft+(st.haelt?-d/2.7:d/.75)));if(S.uhr>naechst-.75&&!st.warn){st.warn=1;geraeusch('atem',{x:T0.x,z:T0.z,v:1.1,tempo:1.3,nah:3})}
      if(S.uhr>naechst&&i<zahl){i++;st.warn=0;naechst=S.uhr+2.75-.16*i;vor=1;v+=(h?.75:2.5+.15*i)*(1-.18*n);S.wackel=h?.5:1.1;setTimeout(()=>S.wackel=0,240);geraeusch('tuerstoss',{x:T0.x,z:T0.z,v:h?.9:1.3,nah:3,tempo:.9+Math.random()*.2});ton.spiele('herz',{v:.6});if(i===3)S.merke='tuer'}
      v+=(h?-7:.12)*d;v*=Math.exp(-d*4);auf=Math.max(.02,auf+v*d);if(auf<=.02)v=Math.max(0,v);if(auf>.95)verloren=true;huette.tuer.rotation.y=auf;S.spannung=.7+.3*Math.min(1,auf);huette.leuchte(1+.12*Math.sin(S.uhr*7)+.08*Math.sin(S.uhr*17)-.5*vor)}
    if(!n){blende(0,.3);await sag('tuerzu');}else blende(0,.5)
    await bis(()=>verloren||i>=zahl&&S.uhr>naechst-1.2);weg(st);S.wackel=0;aufgabe('');if(!verloren)break
    S.jedesBild=null;herde.gefangen=herde.tiere[0];await erwischt();S.frei=false;huette.tuer.rotation.y=.1
  }
  S.jedesBild=d=>{huette.tuer.rotation.y+=(.09-huette.tuer.rotation.y)*Math.min(1,d*3)};herde.tiere.forEach(k=>{k.da=0});S.spannung=.35;geraeusch('atem',{x:T0.x,z:T0.z,v:.9,tempo:.7});await warte(2.6);herde.setze([])
  // Schritte im Gras. Dann Bens Frage von vorhin, und das, was du geantwortet hast.
  const D=huette.ort(1.5,4.2),D2=huette.ort(-.1,3);for(let i=0;i<5;i++){const p=huette.ort(4-.6*i,5-.2*i);geraeusch('tritt',{x:p.x,z:p.z,v:1.2,nah:4});await warte(.42)}
  await sag('fragehut',{x:D.x,z:D.z,tief:1100,v:1.35});await warte(.5)
  if(S.clips.huette===ton.clips.klopfen)geraeusch('klopfen',{x:T0.x,z:T0.z,v:1.1});else await echo(S.clips.huette,D2.x,D2.z,{v:1.2,tief:1200,hall:.1,herde:false});await warte(1.1)
  await sag('draussen');await warte(.3);await sag('zurueck');let zu=false;const t1=S.uhr;S.lautSperre=0;aufgabe('Antworte ihnen')
  const k=ding({id:'klopf',ort:()=>huette.ort(-.1,1.7,1.15),r:4,weite:170,tat:()=>{zu=true}});await bis(()=>zu||laut(t1,['ruf','schrei']));weg(k);if(zu)geraeusch('klopfen',{x:T0.x,z:T0.z,v:1.1});aufgabe('');await warte(1.6);huette.leuchte(.25);geraeusch('trampeln',{x:D.x,z:D.z,v:.9,nah:6});ton.spiele('herz',{v:.8})
}
// Glühwürmchen schweben immer am nächsten Wegpunkt.
function fuehre(punkte){let i=0;const alt=S.jedesBild;S.jedesBild=d=>{alt?.(d);while(i<punkte.length-1&&ab(...punkte[i])<4.2)i++;luft.ziel=punkte[i]}}

/* ================= 4 · Der Köder ================= */
async function kapitel4(){
  S.kapitel=4;nacht();zelt.tuer(1);S.durchs=false;setzeMich({x:-5.4,z:-.9,yaw:nachYaw0([-5.4,-.9],ORT.schuetz),pitch:-.02});S.lampeDa=true;S.spannung=.25;S.echoAn=true
  stelle(ben,-4.6,.9,-2);const P=ORT.schuetz;klirren({x:-20,z:-12,v:.6});await warte(.9);S.frei=true;blende(0,.9);karte('00:00','Zum dritten Mal',2.8);await warte(1.8)
  // Jemand kommt mit einer Lampe. Gleicher Rucksack, gleicher Gang.
  stelle(ich,-32,-16.5,.9);ich.kegel.visible=ich.schein.visible=true;ich.schaut=null;const komm=(async()=>{await gehe(ich,-26,-13.6,1.7);await gehe(ich,...P,1.7)})()
  await warte(.8);ben.schaut=[-26,3,-13];await sag('licht');S.merke='lampe';S.spannung=.5;// Zwei weitere Lampen, im selben Abstand, im selben Schritt. Alle drei bist du.
  const nachf=[ich2,ich3].map(async(f,i)=>{const [a,b]=[P[0]+26,P[1]+13.6],l=Math.hypot(a,b),r=3.2*(i+1);f.o.visible=false;await bis(()=>Math.hypot(ich.x+32,ich.z+16.5)>r,12);stelle(f,-32,-16.5,.9);f.kegel.visible=f.schein.visible=true;await gehe(f,-26,-13.6,1.7);const s=i?-4.6:4.6;await gehe(f,P[0]-a/l*r*.5+b/l*s,P[1]-b/l*r*.5-a/l*s,1.7)})
  await bis(()=>ich3.o.visible,9);await warte(.6);await sag('drei');await komm;await Promise.all(nachf);for(const f of [ich,ich2,ich3])f.schaut=[S.x,2,S.z];await warte(1.5)
  for(const f of [ich3,ich2]){f.kegel.visible=f.schein.visible=false;f.o.visible=false;geraeusch('klick',{x:f.x,z:f.z,v:1,nah:9});await warte(.75)}
  for(const v of [0,1,0,1,0]){ich.kegel.visible=ich.schein.visible=!!v;await warte(.09+.08*Math.random())}
  ich.o.visible=false;geraeusch('bodenfx',{x:P[0],z:P[1],v:.9,nah:6});const boden=handy();boden.position.set(P[0],hoehe(...P)+.12,P[1]);boden.rotation.set(.5,.7,.1);szene.add(boden);S.handyBoden=boden
  await warte(.9);await sag('handy');aufgabe('Heb das Handy auf');ben.folgt=1;fuehre([huettenweg[1],[...P]])
  await getan({id:'handy',ort:()=>boden.position.clone().setY(boden.position.y+.12),r:2.3,tat:0});aufgabe('');szene.remove(boden);S.handyDa=true;luft.ziel=null;S.jedesBild=null;S.frei=false
  // Die Aufnahme ist dein eigener Ruf. Der Zeitstempel ist morgen.
  const clip=S.clips.huette||ton.clips.pfiff,c=clip.getChannelData(0),welle=Array.from({length:24},(_,i)=>{let m=0;for(let j=0;j<400;j++)m=Math.max(m,Math.abs(c[Math.floor((i+j/400)/24*c.length)]));return m});telefon.zeichne(welle,true)
  S.pitch=-.05;await warte(.7);await echo(clip,S.x,S.z,{v:.9,hoch:480,tief:3400,hall:.1,herde:false});await warte(.4);S.frei=true;await sag('datei')
  const HEIM=[VOR.x,VOR.z];let gelegt=null,naechst=0,rief=false,erst=true
  const aufstellen=async()=>{
    herde.setze([]);S.echos=[];if(gelegt){szene.remove(gelegt);gelegt=null}S.handyDa=true;S.koederOrt=null;S.lampeAn=false
    // Der Riegel aus Augen steht zwischen dir und dem Zelt.
    setzeHerde([[-11.6,-6.4],[-12.4,-2.8],[-12.8,-10],[-8.6,-5],[-9.2,-11.6],[-14.6,-13.8],[-9.4,-1],[-17,-17.4]]);herde.tiere.forEach(k=>{k.offen=0;k.a=Math.atan2(S.x-k.x,S.z-k.z)})
    if(!erst){setzeMich({x:P[0]-.6,z:P[1]-.4,yaw:nachYaw0(P,ORT.zelt),pitch:-.02});S.hell=.55;stelle(ben,P[0]-1.4,P[1]+.8);blende(0,1)}
    S.frei=true;ben.folgt=1;S.spannung=.6;const wieder=!erst;erst=false
    ;(async()=>{if(!wieder)await sag('falle');else await sag('nah');aufgabe('Zurück zum Zelt');tipp('Auf die Wiese tippen: Handy wegwerfen.  Oder behalten und schleichen.',8)})().catch(()=>{})
    fuehre([HEIM])
    S.handywurf=(von,nach)=>{
      S.handyDa=false;S.handywurf=null;gelegt=handy();gelegt.zeichne(welle,true)
      nach.y+=.1;wirf(gelegt,von,nach,{dauer:.6+.045*von.distanceTo(nach),hoch:2.2,klang:'bodenfx',danach:p=>{S.koederOrt=[p.x,p.z];herde.legeKoeder(p.x,p.z);naechst=S.uhr+.5
        const heb=ding({id:'heb',ort:()=>gelegt.position.clone().setY(gelegt.position.y+.1),r:2,tat:()=>{weg(heb);szene.remove(gelegt);gelegt=null;S.koederOrt=null;herde.koeder=null;S.handyDa=true;S.handywurf=wurf}});S.heb=heb}})}
    const wurf=S.handywurf,vor=S.jedesBild
    S.jedesBild=d=>{vor(d);if(S.koederOrt&&S.uhr>naechst&&still()){naechst=S.uhr+5.2;echo(clip,...S.koederOrt,{v:.85,hoch:420,tief:3600,hall:.3,herde:false,warten:false}).catch(()=>{})}
      if(!rief&&ab(...HEIM)<8.5){rief=true;leo.o.visible=true;stelle(leo,VOR.x+1.5,VOR.z-1.3,-2);schauen(leo);sag('jetzt').catch(()=>{})}
      S.spannung=.45+.4*Math.max(0,1-herde.naechste(S.x,S.z).d/8)}
  }
  await pirsch(async()=>{S.jedesBild=null;if(S.heb){weg(S.heb);S.heb=null}rief=false;await aufstellen()},()=>ab(...HEIM)<3.2,HEIM)
  S.wahl=S.koederOrt?'koeder':'behalten';S.gelegt=gelegt;if(S.heb){weg(S.heb);S.heb=null}S.handywurf=null
  S.koederClip=clip;S.koederTakt=()=>{if(S.koederOrt&&S.uhr>naechst&&still()&&!S.echoBesetzt){naechst=S.uhr+7;echo(clip,...S.koederOrt,{v:.7,hoch:420,tief:3600,hall:.3,herde:false,warten:false}).catch(()=>{})}}
  aufgabe('');S.jedesBild=S.koederTakt;luft.ziel=null;herde.aktiv=!!S.koederOrt;herde.scharf=false;S.echos=[]
}

/* ================= 5 · Du bist der Wanderer ================= */
async function kapitel5(){
  S.kapitel=5;S.echoAn=false;ben.folgt=0;if(!leo.o.visible)stelle(leo,VOR.x+1.5,VOR.z-1.3,-2);gehe(leo,ORT.zelt[0]+1.6,ORT.zelt[1]-1.6,2.6).then(()=>{leo.haltung='hockt'});gehe(ben,ORT.zelt[0]-1.9,ORT.zelt[1]+1.4,2.4).then(()=>{ben.haltung='hockt'})
  // Heringe von Hand ziehen. Ihr Klirren kennst du schon.
  let raus=0;const zieh=zelt.heringe.map((h,i)=>{h.visible=true;h.position.y=.02;const d=ding({id:'hering'+i,ort:()=>h.getWorldPosition(new V).add(new V(0,.1,0)),r:2.3,art:'zieh',lang:240,weite:75,zieht:v=>{h.position.y=.02+.13*v;h.rotation.z=Math.sin(v*40)*.16},tat:()=>{weg(d);raus++;klirren({v:.8,tempo:1});h.visible=false}});return d})
  aufgabe('Zieh die Heringe raus');await sag('packen');if(!raus)tipp('Heringe herausziehen',4);let ok=await bis(()=>raus>=1,9);if(!ok||raus<2)await sag('griff');await bis(()=>raus>=2);aufgabe('')
  let fall=0;const kt=S.jedesBild;S.jedesBild=d=>{kt?.(d);fall=Math.min(1,fall+d*.55);zelt.steht(1-fall);if(!S.koederOrt)herde.tiere.forEach(k=>{if(!k.ziel)herde.locke(k,S.x,S.z,4)})}
  geraeusch('zelt',{x:ORT.zelt[0],z:ORT.zelt[1],v:.8,tempo:.7});zelt.drin.visible=false;herde.aktiv=true;await warte(1.9);rucksack.visible=false;S.handyDa=false;klirren({v:.45})
  for(const f of [ben,leo])f.haltung='steht';schauen(ben,leo);await sag('gestern');leo.schaut=[S.x,2,S.z];await sag('gehoert');S.spannung=.85
  // Flucht über den Grat. Rennen lockt sie, stehen bleiben auch.
  if(!S.koederOrt)setzeHerde([[-11,4],[-13,-3],[-9,8],[-12,-8],[-4,12],[-15,1],[3,13]]);const jagd=S.jedesBild
  const G=[...gratweg,...wanderweg.slice(0,1)];let b0=true,fest=0,bein=null
  await pirsch(async()=>{
    if(bein){weg(bein);bein=null}if(fest===1)fest=0
    if(!b0){setzeMich({x:1,z:-7,yaw:0,pitch:0});stelle(ben,2,-9);stelle(leo,0,-9.6);setzeHerde([[-9,4],[-7,8],[-3,11],[3,12],[8,8]]);S.hell=.6;blende(0,.8)}b0=false
    S.frei=true;S.spannung=.95;S.mastT=6;sag('grat').catch(()=>{});aufgabe('Lauf zum Denkmal!');tipp('Stick ganz nach vorn: rennen',5);let i=0,l=0
    const lauf=(f,o,v)=>{let n=0;return()=>{if(n>=G.length)return;const p=G[n],vor=Math.hypot(f.x-G.at(-1)[0],f.z-G.at(-1)[1])<ab(...G.at(-1))-9;if(!f.ziel)f.ziel={x:p[0]+o,z:p[1]+o,tempo:v};f.ziel&&(f.ziel.tempo=vor?1.6:v);if(Math.hypot(f.x-p[0]-o,f.z-p[1]-o)<.6){n++;f.ziel=null}}};const lb=lauf(ben,.9,4.6),ll=lauf(leo,-.9,4.9)
    S.jedesBild=d=>{S.koederTakt?.()
      // Ben bleibt hängen. Ohne dich kommt er nicht los.
      if(!fest&&S.z<-21){fest=1;ben.ziel=null;ben.haltung='hockt';schauen(ben);sag('fuss').catch(()=>{});aufgabe('Hilf Ben!');bein=ding({id:'bein',ort:()=>new V(ben.x,hoehe(ben.x,ben.z)+.8,ben.z),r:2.7,art:'zieh',lang:620,weite:130,zieht:v=>{if(Math.floor(v*5)!==bein?.n&&bein){bein.n=Math.floor(v*5);geraeusch('rascheln',{x:ben.x,z:ben.z,v:.7});S.wackel=.2;setTimeout(()=>S.wackel=0,150)}},tat:()=>{weg(bein);bein=null;fest=2;ben.haltung='steht';ben.schaut=null;aufgabe('Lauf zum Denkmal!');sag('weiter').catch(()=>{})}})}
      if(fest!==1)lb();ll();while(i<G.length-1&&ab(...G[i])<6)i++;luft.ziel=fest===1?[ben.x,ben.z]:G[i];l+=d;if(l>.8){l=0;if(!S.koederOrt)for(const k of herde.tiere){const q=Math.hypot(k.x-S.x,k.z-S.z);if(q<34&&S.uhr>k.flucht)herde.locke(k,S.x,S.z,2);if(q>26&&S.z<-14){const w=S.yaw+(k.i%2?1:-1)*(.62+.42*(k.i%4)),e=13+k.i;k.x=S.x-Math.sin(w)*e;k.z=S.z-Math.cos(w)*e;k.offen=0}}}
      const q=herde.naechste(S.x,S.z).d;S.spannung=.7+.3*Math.max(0,1-q/12);if(S.uhr>(S.herzAb||0)){S.herzAb=S.uhr+.72;ton.spiele('herz',{v:.35+.3*S.spannung})}}
  },()=>fest===2&&ab(...wanderweg[0])<7,wanderweg[0])
  await rueckenAnRuecken()
  /* ---- Nebel. Du bist allein. ---- */
  aufgabe('');S.jedesBild=null;herde.setze([]);ben.ziel=leo.ziel=null;tageszeit('dunst');S.spannung=.5;S.mastT=2.2;let rest=1;ben.o.visible=leo.o.visible=false;S.lampeAn=S.lampeDa=false;blende(0,2.4);S.frei=true;S.jedesBild=d=>{rest=Math.max(0,rest-d*.4);S.lampenrest=rest*(Math.sin(S.uhr*40)>-.2?1:.2)}
  await warte(3);ben.o.visible=leo.o.visible=false;S.lampeAn=false;S.lampeDa=false;S.jedesBild=null;S.lampenrest=1
  zelt.steht(1);zelt.tuer(1);zelt.drin.visible=true;zelt.heringe.forEach(h=>{h.visible=true;h.position.y=.02;h.rotation.z=0});rucksack.visible=true;S.spannung=.2
  aufgabe('Folge den Glühwürmchen');fuehre(wanderweg.slice(1));await bis(()=>ab(...wanderweg[1])<7||S.z>-27);await sag('lichtung',{x:S.x+5,z:S.z+4,hall:.5,v:.8})
  /* ---- 15 Uhr, von außen gesehen ---- */
  await bis(()=>ab(...wanderweg[2])<8.5||S.z>-14);sitzeAmFeuer();stelle(ich,LIEG.x,LIEG.z,RAUS+2*pi,'liegt',.02);ich.a=Math.atan2(1,1)+pi;ich.kegel.visible=ich.schein.visible=false;ich.schaut=null;feuer.glut=0
  geraeusch('huii',{v:.5,tempo:.5,hall:.8});S.spannung=0;S.falterTag=.3;geraeusch('zeitsog',{v:.6});tageszeit('nachmittag',3.4);await warte(2.2);karte('15:00','Derselbe Nachmittag',3.4);aufgabe('Geh zum Zelt');S.lautSperre=0
  const jb=S.jedesBild;S.jedesBild=d=>{jb(d);ich.schaut=[S.x,hoehe(S.x,S.z)+1.4,S.z]}
  await bis(()=>ab(...wanderweg[4])<3.4||ab(...wanderweg[5])<3.4||S.x<3&&S.z>3);lenke(...ORT.zelt,2.4,.62);ben.schaut=leo.schaut=[LIEG.x,.6,LIEG.z];await warte(1.3);await rueckblende('wanderer',1.7);await warte(.4)
  await sag('wer');await warte(.6);await sag('niemand')
  /* ---- Mitternacht, von außen gehört ---- */
  await bis(()=>S.x<-3&&S.z>4||ab(...wanderweg[6])<4.5||S.z>13);S.falterTag=undefined;geraeusch('huii',{v:.5,tempo:.45,hall:.8});tageszeit('nacht',3);ben.o.visible=false;leoInMatte();ich.o.visible=false;zelt.tuer(0);S.spannung=.35
  aufgabe('');karte('00:00','Dieselbe Nacht, von draußen',3.2);await warte(2.6);
  const E=[-8.5,14.6];luft.ziel=null;S.jedesBild=null;fuehre([E]);await bis(()=>ab(...E)<5.5,12);luft.ziel=null;S.jedesBild=null
  // Die Heringe in deinem Rucksack klirren. Leo hört dich.
  setzeHerde(Array.from({length:8},(_,i)=>{const a=i*.785+.3,r=3.4+i%3*1.4;return [S.x+Math.sin(a)*r,S.z+Math.cos(a)*r]}),{sichtbar:false});herde.aktiv=false;herde.scharf=false;herde.tiere.forEach(k=>{k.a=Math.atan2(LIEG.x-k.x,LIEG.z-k.z);k.offen=0;k.da=0})
  klirren({v:.95,hall:.5});S.wackel=.15;await warte(1.5);S.wackel=0;lenke(...ORT.zelt,3,.3);await sag('hoer');await warte(.5);await sag('wo',{x:LIEG.x,z:LIEG.z,tief:900,v:1.5});await sag('rechts')
  zelt.tuer(1);geraeusch('zelt',{x:EIN.x,z:EIN.z,v:.8});await warte(.7);geraeusch('klick',{x:EIN.x,z:EIN.z,v:1,nah:8})
  // Der Lichtkegel von damals sucht dich, mit genau deinen damaligen Bewegungen.
  stelle(ich,VOR.x,VOR.z,0);ich.kegel.visible=ich.schein.visible=true;const ls=S.lampenspur.length>12?S.lampenspur.slice(-70):Array.from({length:50},(_,i)=>-2.4+i*.06),t1=S.uhr;let herz=0
  const zumir=()=>Math.atan2(S.x-ich.x,S.z-ich.z);S.jedesBild=d=>{const t=S.uhr-t1,j=Math.min(ls.length-1,Math.floor(t*10)),misch=Math.min(1,Math.max(0,(t-3.2)/1.6)),q=ls[j]+pi,dq=((zumir()-q+pi*3)%(2*pi)+2*pi)%(2*pi)-pi;ich.a=q+dq*misch;ich.haltung='steht'
    S.fremdlicht={x:ich.x,z:ich.z,dx:Math.sin(ich.a),dz:Math.cos(ich.a)};const tr=Math.cos(ich.a-zumir());ich.schein.scale.setScalar(1.2+6*Math.max(0,(tr-.93)/.07));S.spannung=.35+.4*misch}
  await warte(4.6);S.yaw0=S.yaw;herde.tiere.forEach((k,i)=>{k.da=1;k.licht=1});ton.spiele('herz',{v:.8})
  const f2=S.jedesBild;S.jedesBild=d=>{f2(d);for(const k of herde.tiere){k.a+=0;k.licht=Math.max(k.licht,.55)}}
  await sag('zerst',{x:VOR.x-1,z:VOR.z,hall:.4,v:1.5});await warte(.5);await sag('mehr');S.jedesBild=null;S.fremdlicht=null;ich.kegel.visible=ich.schein.visible=false;geraeusch('klick',{x:VOR.x,z:VOR.z,v:1,nah:8});await warte(1.2);ich.o.visible=false
  /* ---- Der leise Gang am eigenen Schlaf vorbei ---- */
  stelle(ich,LIEG.x,LIEG.z,Math.atan2(1,1)+pi,'liegt',.02);ich.schlaeft=true;zelt.glimmen(.28);S.spannung=.3
  stelle(ben,S.x+1.7,S.z-1.2);ben.schaut=[LIEG.x,.5,LIEG.z];stelle(leo,S.x-1.5,S.z-1.5);leo.schaut=[LIEG.x,.5,LIEG.z]
  await sag('schlaf');await warte(.3);rueckblende('wanderer',2).catch(()=>{});await sag('wanderer');lenke(...ORT.zelt,1.5,.3);await sag('weck');aufgabe('Schleich leise vorbei');const ZIEL=[1.4,-6.6];stimme.fach='';S.echos=[];S.echoBesetzt=true
  // Ringsum liegen sie. Du musst zwischen ihnen hindurch.
  herde.tiere.forEach((k,i)=>{const o=[[-7.4,2.4],[-5.4,6.6],[-1.6,8.9],[-10.6,-1.4],[4.6,6.8],[-11,9.5],[-8.4,12.2],[5.4,10.4]][i];if(Math.hypot(o[0]-S.x,o[1]-S.z)<2.2)o[0]-=3;Object.assign(k,{x:o[0],z:o[1],heimX:o[0],heimZ:o[1],offen:0,da:1,liegt:1,starr:1e9,ziel:null})})
  sag('vorbei').catch(()=>{});await bis(()=>still(),6);ben.folgt=1.1;leo.folgt=-1.1;const V0=[.2,.7],t2=S.uhr;S.lautSperre=0;fuehre([[-4.6,3.4],[VOR.x+.2,VOR.z+.3],ZIEL]);let geweckt=false,vorbei=false
  const wecker=ding({id:'ich',ort:()=>zelt.welt(-.47,.35,.2),r:2.9,still:true,tat:()=>{geweckt=true}})
  S.jedesBild=(alt=>d=>{alt(d);const q=ab(...ORT.zelt);S.spannung=Math.min(.8,.3+Math.max(0,1-q/9)*.6);if(q<3.4)vorbei=true;if(S.uhr>(S.herzAb||0)){S.herzAb=S.uhr+1.25-.5*S.spannung;ton.spiele('herz',{v:.25+.4*S.spannung})}
    if(S.uhr>(S.schlafAb||0)){S.schlafAb=S.uhr+3.4;geraeusch('atem',{x:LIEG.x,z:LIEG.z,v:.35,tempo:1.35,nah:1.8})}
    if(q<10&&laut(t2+.2,['ruf','schrei']))geweckt=true})(S.jedesBild)
  await bis(()=>geweckt||vorbei&&ab(...ZIEL)<2.2);weg(wecker);aufgabe('');ben.folgt=leo.folgt=0;S.jedesBild=null;luft.ziel=null;S.lautSperre=1e9;stimme.schliesse()
  await(geweckt?endeWieder():endeMorgen())
}

// Am Denkmal geht es nicht weiter. Im Licht erstarren sie und weichen zurück, im Dunkeln kommen sie näher.
async function rueckenAnRuecken(){
  aufgabe('');luft.ziel=null;S.jedesBild=null;S.frei=false;herde.scharf=false;const M=[35.2,-48];ben.ziel=leo.ziel=null;ben.schaut=leo.schaut=null;gehe(ben,M[0]+1,M[1]-1.1,4).then(()=>{ben.a=.9}).catch(()=>{});gehe(leo,M[0]-1,M[1]-1.1,4).then(()=>{leo.a=-.9}).catch(()=>{})
  await fahre({x:M[0],z:M[1],yaw:pi,pitch:-.03},1.3);S.durchs=true;S.lampeDa=true
  for(let n=0;;n++){
    setzeHerde(Array.from({length:5},(_,i)=>{const w=[.1,1.2,-.8,.6,-1.35][i],r=15+i*7%4;return [S.x+Math.sin(w)*r,S.z+Math.cos(w)*r]}));herde.aktiv=false;herde.scharf=false;herde.tiere.forEach((k,i)=>{k.los=S.uhr+[0,3.4,6.4,8.5,11][i];k.offen=0});schalteLampe(true);S.lampenrest=1;S.wehr=true
    const start=S.uhr;let zu=null,tritt=0,ton2=0;S.mastT=7
    S.jedesBild=d=>{let nah=null,m=1e9;const t=S.uhr-start;for(const k of herde.tiere){const dx=S.x-k.x,dz=S.z-k.z,q=Math.hypot(dx,dz)||1,hell=S.lampeAn&&k.licht>.12;k.a=Math.atan2(dx,dz);let v=0;k.blend=Math.max(0,(k.blend||0)+(hell?d:-d*.5));if(k.blend>.4&&!k.weicht){k.weicht=1;geraeusch('schnauben',{x:k.x,z:k.z,v:.8,nah:4})}if(k.weicht){v=-4.6;if(q>15){k.weicht=0;k.blend=0;k.los=S.uhr+1.6+Math.random()*2.6}}else if(!hell&&S.uhr>k.los)v=(1.05+t*.026)*(1-.2*Math.min(3,n));k.x+=dx/q*v*d;k.z+=dz/q*v*d;k.weg+=Math.abs(v)*d;k.v=Math.abs(v);if(S.uhr>k.los&&!k.weicht&&q<m){m=q;nah=k}if(q<2.3)zu=k}
      S.gefahr=nah&&m<11?[nah.x,nah.z,'Da kommt was!']:null;S.wehrZiel=nah;S.hell=Math.max(S.hell,.68);S.spannung=.6+.4*Math.max(0,1-m/11);if(nah&&S.uhr>tritt){tritt=S.uhr+.36;geraeusch('huf',{x:nah.x,z:nah.z,v:1,nah:4})}if(S.uhr>ton2){ton2=S.uhr+.68;ton.spiele('herz',{v:.35+.35*S.spannung})}}
    if(!n){geraeusch('trampeln',{x:S.x-9,z:S.z+8,v:.8,nah:6});sag('ruecken').catch(()=>{})}else{blende(0,.5)}
    aufgabe('Halt sie mit dem Licht auf');tipp('Umschauen und die Augen anleuchten',5);S.lampenruf='an';await bis(()=>zu||S.uhr-start>27);S.gefahr=null;S.wehr=false;if(!zu)break
    S.jedesBild=null;herde.gefangen=zu;await erwischt()
  }
  // Die Batterie stirbt. Alle Augen auf einmal.
  aufgabe('');S.lampenruf=false;S.mastT=20;const alt=S.uhr;S.jedesBild=()=>{const t=S.uhr-alt;S.lampenrest=Math.max(.03,1-t/3)*(Math.sin(S.uhr*37)+Math.sin(S.uhr*23)>-.3?1:.12);if(S.uhr>(S.herzAb||0)){S.herzAb=S.uhr+.5;ton.spiele('herz',{v:.8})}}
  await sag('batterie');schalteLampe(false);S.lampeDa=false;S.lampenrest=1;S.hell=.75;herde.tiere.forEach((k,i)=>{const w=pi-S.yaw+0,a=S.yaw+pi+(i-2.5)*.3;k.da=1;k.x=S.x+Math.sin(a)*(7+i%2*2);k.z=S.z+Math.cos(a)*(7+i%2*2);k.offen=0});geraeusch('trampeln',{x:S.x,z:S.z+6,v:1.3,nah:6})
  S.jedesBild=d=>{S.hell=Math.max(S.hell,.75);for(const k of herde.tiere){const dx=S.x-k.x,dz=S.z-k.z,q=Math.hypot(dx,dz);k.a=Math.atan2(dx,dz);if(q>3.2){k.x+=dx/q*1.9*d;k.z+=dz/q*1.9*d}}};S.spannung=1;geraeusch('zeitsog',{v:1});await warte(2.1);await blende(1,.12);S.jedesBild=null;S.durchs=false;herde.setze([]);await warte(1.8)
}

/* ================= Zwei Enden, eine Wahrheit ================= */
function weide(orte){setzeHerde(orte);herde.scharf=false;herde.aktiv=false;herde.tiere.forEach((k,i)=>{k.offen=0;k.a=Math.atan2(S.x-k.x,S.z-k.z)+(i%3-1)*.7;k.liegt=i%4===3?1:0})}
let glockeAb=0
function glocken(){if(S.uhr>glockeAb){glockeAb=S.uhr+.35+Math.random()*.9;const k=herde.tiere[Math.floor(Math.random()*herde.tiere.length)];if(k)geraeusch('glocke'+(1+k.i%3),{x:k.x,z:k.z,v:.5,nah:4,hall:.12,tempo:.96+Math.random()*.08})}}
async function endeMorgen(){
  S.ausgang='morgen';S.spannung=0;zelt.glimmen(0);ich.o.visible=false;S.frei=true
  // Alles ist so gestellt, dass du es in deinem Blickfeld siehst, mit der Sonne dahinter.
  lenke(2.5,4,2.6,.25);const y0=nachYaw(2.5,4),stell=(w,d)=>{let x=S.x-Math.sin(y0+w)*d,z=S.z-Math.cos(y0+w)*d;for(const [a,b,r] of herde.hindernisse){const q=Math.hypot(x-a,z-b),m=r+1.5;if(q<m){x=a+(x-a)/(q||1)*m;z=b+(z-b)/(q||1)*m}}return [x,z]}
  const nahe=[stell(.2,4.6),stell(-.16,5.4),stell(-.5,8.4),stell(.1,11.5),stell(.7,10.4),stell(-.72,12.5),stell(.3,15),stell(2.4,6),stell(-2.6,7)],bp=stell(.95,3.1),lp=stell(.6,4.1)
  stelle(ben,...bp);stelle(leo,...lp);schauen(ben,leo)
  // Wer den Köder geworfen hat, sieht einen Teil der Herde noch immer dort stehen und lauschen.
  if(S.koederOrt)for(let i=5;i<9;i++)nahe[i]=[S.koederOrt[0]+Math.sin(i*1.6)*2.1,S.koederOrt[1]+Math.cos(i*1.6)*2.1]
  // Erst nur Atem und Augen, dann kommt das Licht und mit ihm die Körper.
  weide(nahe);await warte(1.4);tageszeit('morgen',9);const t=S.uhr;let muh=0
  const kv=S.koederTakt;schlafsack.visible=false;S.jedesBild=(alt=>d=>{alt?.(d);const k=Math.min(1,Math.max(0,(S.uhr-t-3)/6));S.kuhV=k*k*(3-2*k);kuhlicht(S.kuhV);const m=kuehe[0].kopf;if(k>.3&&schlafsack.parent!==m){m.add(schlafsack);schlafsack.position.set(.2,-.3,.88);schlafsack.rotation.set(0,0,-.95);schlafsack.scale.set(.6,1.5,1.1);schlafsack.visible=true}if(k>.35)glocken();kv?.()})(S.jedesBild)
  S.echoBesetzt=false;await warte(6.5);geraeusch('muh',{x:herde.tiere[0].x,z:herde.tiere[0].z,v:.9,nah:5,hall:.3})
  // Die Neugierigste kommt nah heran und leckt dich ab. Dieses nasse Geräusch kennst du.
  const c=herde.tiere[1];c.liegt=0;herde.aktiv=false;S.jedesBild=(alt=>d=>{alt(d);const dx=S.x-c.x,dz=S.z-c.z,l=Math.hypot(dx,dz);c.a+=(((Math.atan2(dx,dz)-c.a+pi*3)%(2*pi)+2*pi)%(2*pi)-pi)*Math.min(1,d*2);c.kopf=0;c.senken=l<2.8?-.3:0;if(l>2.3){c.x+=dx/l*d*1.05;c.z+=dz/l*d*1.05;c.weg+=d*1.05;c.v=1.05}else{c.v=0;if(!muh){muh=1;geraeusch('atem',{x:c.x,z:c.z,v:1.2});setTimeout(()=>S.ausgang&&geraeusch('nass',{x:S.x,z:S.z,v:1}),1300)}}})(S.jedesBild)
  await warte(2.6);ben.schaut=[herde.tiere[1].x,1.2,herde.tiere[1].z];await sag('kuehe');leo.schaut=[ORT.zelt[0],.6,ORT.zelt[1]];await warte(.9);rueckblende('augen',1.6).catch(()=>{});await sag('augen');await warte(.8);await sag('platz');schauen(ben,leo);await bis(()=>muh,14);await warte(1.2);lenke(herde.tiere[0].x,herde.tiere[0].z,2,.2);leo.schaut=ben.schaut=[herde.tiere[0].x,1.2,herde.tiere[0].z];await sag('kaut');await warte(.7);rueckblende('tuer',1.8).catch(()=>{});await sag('salz');schauen(ben,leo);await warte(4);await blende(1,2.5)
  abspann('Es waren nur Kühe.','Der Wanderer warst du. Das Geräusch vor dem Zelt warst du auch. Erst als du still an dir selbst vorbeigegangen bist, hat der Berg dich gehen lassen. '+(S.wahl==='koeder'?'Oben an der Wiese stehen noch ein paar Kühe und hören deiner Stimme zu.':'Und die ganze Herde ist dir bis ans Zelt gefolgt.'));blende(0,1);await bis(()=>false)
}
async function endeWieder(){
  S.ausgang='wieder';S.frei=false;ich.schlaeft=false;ich.schaut=[S.x,1.6,S.z];ton.spiele('herz',{v:1});S.mastT=24;await warte(1.1);geraeusch('nass',{v:.5});await blende(1,.15);await warte(1.4);klirren();S.mastT=2.2
  // 15 Uhr. Diesmal schaust du hin, und die Wiese ist voll.
  ich.o.visible=false;zelt.glimmen(0);tageszeit('nachmittag');S.spannung=0;sitzeAmFeuer();imZelt();S.pitch=0;zelt.tuer(1)
  weide([[4.6,2.6],[1.2,5.4],[7.2,6],[3.6,8.6],[9.6,1.6],[-1.4,6.8],[10.5,8.6],[6.2,12],[13,4.5]]);herde.tiere.forEach(k=>{k.a=Math.atan2(LIEG.x-k.x,LIEG.z-k.z)+(k.i%3-1)*.8});S.kuhV=1;kuhlicht(1);S.jedesBild=()=>glocken()
  blende(0,1.8);geraeusch('zeitsog',{v:.7});karte('15:00','Alles auf Anfang',3.4);await warte(4);geraeusch('muh',{x:4.6,z:2.6,v:.9,nah:5});await warte(2.5);await sag('kuehe',{x:ben.x,z:ben.z});await warte(.6);rueckblende('augen',1.6).catch(()=>{});await sag('augen',{x:ben.x,z:ben.z});await warte(.8);await sag('platz');await warte(1)
  // Dann läuft wieder jemand vorbei. Diesmal hörst du seine Schritte.
  stelle(wanderer,12.5,-1.4,0);let n=0;S.jedesBild=(alt=>()=>{alt();const m=Math.floor(wanderer.weg/.75);if(m!==n){n=m;geraeusch('tritt',{x:wanderer.x,z:wanderer.z,v:.9,nah:5});if(m%3===0)klirren({x:wanderer.x,z:wanderer.z,v:.3})}})(S.jedesBild)
  await gehe(wanderer,...wanderweg[3],1.35);await gehe(wanderer,...wanderweg[4],1.35);wanderer.schaut=[LIEG.x,.4,LIEG.z];await warte(2);schauen(ben,leo);await sag('nochmal');wanderer.schaut=null;gehe(wanderer,...wanderweg[5],1.35).catch(()=>{});await warte(3);await blende(1,2)
  abspann('Der Berg hat dich gehört.','Es waren nur Kühe. Und der Wanderer, der gerade vorbeiläuft, bist wieder du. Du hast dich selbst geweckt, darum beginnt alles von vorn. Geh beim nächsten Mal still an dir vorbei.');blende(0,1);await bis(()=>false)
}
