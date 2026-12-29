// Herz des Spiels: Uhr, Daumensteuerung, Berühren, Werfen, Lampe, Herde, Begleiter und Echos.
// Den Ablauf der Geschichte erzählt regie.js.
import * as T from './three.js'
import {szene,kamera,hoehe,ORT,staemme,weltbild,stimmung,anpassung,jetzt,feuerlicht,lampe,maler,setzeGuete,SEE} from './welt.js'
import {zelt,matte,feuer,mast,huette,luft,scheit,handy,taschenlampe,lichtkegel,rucksack,schlafsack} from './lager.js'
import {kuh,mensch,hand,kuhlicht,schimmer,koerper} from './figuren.js'
import {Herde} from './herde.js'
import {Ton} from './ton.js'
import {Stimme} from './stimme.js'
import {dialog} from './dialog.js'
import {geschichte} from './regie.js'
const el=i=>document.getElementById(i),pi=Math.PI,V=T.Vector3,klemm=(v,a,b)=>Math.max(a,Math.min(b,v))
const winkel=a=>((a+pi*3)%(2*pi)+2*pi)%(2*pi)-pi
const frage=new URLSearchParams(location.search),test=frage.has('test')

/* ---------- Zustand ---------- */
export const S={
  uhr:0,laeuft:false,x:0,z:0,yaw:0,pitch:0,h:1.66,haltung:'steht',frei:false,schaut:true,tempo:0,schritte:0,
  lampeDa:false,lampeAn:false,hell:1,spannung:0,tag:1,nacht:0,morgen:0,kapitel:0,traegt:[],handyDa:false,laute:[],spur:[],lampenspur:[],
  clips:{},mikro:false,ut:false,ausgang:'',ding:[],feuerBoden:0,protokoll:[],kuhV:0,boe:1
}
const HOCH={steht:1.66,sitzt:1.12,hockt:.82,liegt:.44}
let ctx,ton,stimme,lauf=0
export {ton,stimme}

/* ---------- Spieluhr und Warten ---------- */
const ABBRUCH={abbruch:true},wartende=new Set()
export const bis=(f,max=1e9)=>{const l=lauf;return new Promise((ok,nein)=>wartende.add({f,ende:S.uhr+max,ok,nein,l}))}
export const warte=s=>bis(()=>false,s)
function pruefe(){for(const w of [...wartende]){let r;try{r=w.f()}catch(e){wartende.delete(w);w.nein(e);continue}if(r){wartende.delete(w);w.ok(r)}else if(S.uhr>=w.ende){wartende.delete(w);w.ok(false)}}}
function brichAb(){lauf++;for(const w of wartende)w.nein(ABBRUCH);wartende.clear()}

/* ---------- Figuren ---------- */
const ROT=0xa8402c
export const ben=mensch({jacke:0x2f6f8f,bart:true}),leo=mensch({jacke:0x5a7a3a,muetze:0xc8502e}),ich=mensch({jacke:ROT,rucksack:true}),wanderer=mensch({jacke:ROT,rucksack:true})
// Zwei weitere Ausgaben von dir. Man sieht sie nur einmal, alle im selben Schritt.
export const ich2=mensch({jacke:ROT,rucksack:true}),ich3=mensch({jacke:ROT,rucksack:true})
const figuren=[ben,leo,ich,wanderer,ich2,ich3]
export const leute={Ben:ben,Leo:leo}
for(const f of figuren){szene.add(f.o);f.x=f.z=0;f.a=0;f.y=0;f.ziel=null;f.folgt=false}
for(const f of [ich,ich2,ich3]){f.kegel=lichtkegel(13,2.6);f.kegel.position.set(.2,1.15,.3);f.kegel.rotation.y=pi;f.o.add(f.kegel);f.schein=schimmer(0xffe9c0,1.6,f.o,.2,1.15,.35);f.kegel.visible=f.schein.visible=false;f.o.visible=false}
export function stelle(f,x,z,a=f.a,haltung='steht',y=0){Object.assign(f,{x,z,a,haltung,y,ziel:null,folgt:false,schlaeft:false,schaut:null,tempo:0});f.o.visible=true;f.pose(S.uhr,0,true);setzeFigur(f)}
export const blickAn=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])
function setzeFigur(f){f.o.position.set(f.x,hoehe(f.x,f.z)+f.y,f.z);f.o.rotation.y=f.a}
export function gehe(f,x,z,tempo=1.5){f.ziel={x,z,tempo};if(f.haltung!=='traegt')f.haltung='steht';f.y=0;const q=f.ziel;return bis(()=>f.ziel!==q)}
function figurBild(f,dt){
  if(!f.o.visible)return
  if(f.folgt){const s=f.folgt,vx=S.x+Math.cos(S.yaw)*s*1.25+Math.sin(S.yaw)*.9,vz=S.z-Math.sin(S.yaw)*s*1.25+Math.cos(S.yaw)*.9,d=Math.hypot(vx-f.x,vz-f.z);if(d>30){f.x=vx;f.z=vz}f.ziel=d>(f.ziel?.7:1.9)?{x:vx,z:vz,tempo:klemm(d*1.1,1.2,Math.max(2.2,S.tempo*1.12))}:null}
  let v=0
  if(f.ziel){const dx=f.ziel.x-f.x,dz=f.ziel.z-f.z,d=Math.hypot(dx,dz);if(d<.12)f.ziel=null;else{v=Math.min(f.ziel.tempo,d/dt);f.a+=winkel(Math.atan2(dx,dz)-f.a)*(1-Math.exp(-dt*7));f.x+=dx/d*v*dt;f.z+=dz/d*v*dt;for(const [a,b,r] of staemme){const q=Math.hypot(f.x-a,f.z-b);if(q<r+.3&&q>.01){f.x=a+(f.x-a)/q*(r+.3);f.z=b+(f.z-b)/q*(r+.3)}}}}
  else if(f.schaut&&f.haltung==='steht'){const w=winkel(Math.atan2(f.schaut[0]-f.x,f.schaut[2]-f.z)-f.a);if(Math.abs(w)>.6)f.a+=w*(1-Math.exp(-dt*2.5))}
  f.tempo+=(v-f.tempo)*(1-Math.exp(-dt*8));f.weg+=f.tempo*dt;f.pose(S.uhr,dt);setzeFigur(f);f.rede?.setze(f.x,f.z,hoehe(f.x,f.z)+(f.haltung==='steht'?1.6:1))
}

/* ---------- Sprechen: eine gemeinsame Tonspur, damit nie zwei Stimmen gleichzeitig laufen ---------- */
let spurFrei=0
export const still=()=>S.uhr>=spurFrei&&!stimme.spricht
// Wer zuerst fragt, bekommt die Spur. Sonst könnten zwei Wartende im selben Bild losreden.
const reserviere=()=>still()&&(spurFrei=S.uhr+.2,true)
function belege(s){spurFrei=S.uhr+s;stimme.maske(s+.25)}
export async function sag(id,{von=null,x,z,y,tief=0,hall=0,v=1}={}){
  const [name,text]=dialog[id],f=von||leute[name]
  // Bei Dauerlärm am Mikro nicht ewig warten: Aufnahme verwerfen, dann ist die Spur frei.
  if(!await bis(reserviere,5)){stimme.verwerfe();stimme.maske(.4);await bis(reserviere,20)}
  const p=x!==undefined?{x,z,y:y??1.2}:{x:f.x,z:f.z,y:hoehe(f.x,f.z)+(f.haltung==='steht'?1.6:1)}
  const o=ton.spiele(id,{...p,v:1.25*v,tief,hall:hall+(S.nacht?.06:0),nah:tief?6:4,rolle:.55,rede:true}),d=(o?.dauer??Math.max(1.6,text.length/15))+.22
  belege(d);S.protokoll.push({t:S.uhr,art:'stimme',id,d});if(x===undefined&&f){f.spricht=1;f.rede=o}
  if(S.ut||!o){el('ut').textContent=name+': '+text;el('ut').hidden=false}
  await warte(d);if(f){f.spricht=0;f.rede=null}el('ut').hidden=true
}
export function geraeusch(n,o={}){if(o.x!==undefined&&o.y===undefined)o.y=hoehe(o.x,o.z)+.9;return ton.spiele(n,o)}
// Dein Echo: gedämpft, mit Hall, vom Ort, an dem du es gelassen hast.
export async function echo(clip,x,z,{v=.9,tief=2300,hoch=0,hall=.6,herde:lockt=true,warten=true}={}){
  if(!clip)return;if(!await bis(reserviere,12))return;const o=ton.spiele(clip,{x,z,y:hoehe(x,z)+1.4,v,tief,hoch,hall,nah:7,rolle:.6,rede:true}),d=Math.min(3.5,o?.dauer??1.2)
  belege(d+.3);S.protokoll.push({t:S.uhr,art:'echo',d,x,z});if(lockt)herde.laut(x,z,'echo');if(warten)await warte(d+.3)
}

/* ---------- Herde ---------- */
export const herde=new Herde(),kuehe=[];for(let i=0;i<9;i++){const k=kuh(i);szene.add(k.o);kuehe.push(k)}
herde.hindernisse=[[...ORT.zelt,1.9],[...ORT.feuer,1.1],[...ORT.huette,3.3],[SEE.x,SEE.z,SEE.r-.9],...staemme]
kuhlicht(0)
export function setzeHerde(orte,{sichtbar=true}={}){herde.setze(orte);herde.tiere.forEach(k=>{k.da=sichtbar?1:0;k.offen=sichtbar?1:0})}
let atemNach=0,rupfNach=0
function herdeBild(dt){
  const c=new V,l=S.lampeAn?{x:S.x,z:S.z,dx:-Math.sin(S.yaw),dz:-Math.cos(S.yaw)}:S.fremdlicht||null
  if(herde.tiere.length)herde.schritt(dt,{x:S.x,z:S.z,tempo:S.frei?S.tempo:0,lampe:l})
  kuehe.forEach((o,i)=>{const k=herde.tiere[i];o.o.visible=!!k;if(!k)return
    k.offen+=((k.da?1:0)-k.offen)*(1-Math.exp(-dt*3))
    o.o.position.set(k.x,hoehe(k.x,k.z),k.z);o.o.rotation.y=k.a
    o.pose(S.uhr,{weg:k.weg,tempo:k.v,senken:k.senken*(1-k.liegt),drehen:k.kopf,liegen:k.liegt,kauen:S.kuhV>.5&&k.v<.2?1:0})
    // Augen spiegeln nur, wenn sie dich ansehen. Dazwischen blinzeln sie, jedes Tier für sich.
    c.set(S.x-k.x,0,S.z-k.z);const d=c.length()||1,zu=Math.cos(winkel(Math.atan2(c.x,c.z)-k.a-k.kopf)),sieht=klemm((zu-.15)*1.6,0,1),blinzel=(S.uhr*.27+k.laune*3)%1>.955?0:1
    const mond=.62*klemm(1.3-d/34,0,1)*S.hell,hell=klemm(Math.max(k.licht*1.25,mond*S.nacht),0,1)*sieht*blinzel*k.offen*(1-Math.min(1,S.kuhV*1.5))
    for(const b of o.blick){b.material.opacity=hell;b.scale.setScalar(.15+.0165*d*(1+.55*k.licht));b.visible=hell>.01}
  })
  if(S.kuhV>.02)return
  // Nachts hört man nur: Atem, Rupfen, schwere Schritte im Gras.
  const {k,d}=herde.naechste(S.x,S.z);if(!k||!k.da)return
  if(d<8.5&&S.uhr>atemNach){geraeusch(d<4&&Math.random()<.25?'schnauben':'atem',{x:k.x,z:k.z,v:.95,nah:1.8,tempo:.82+.2*k.laune});atemNach=S.uhr+3+Math.random()*2.6}
  if(d<19&&S.uhr>rupfNach){if(k.v>.4)geraeusch('huf',{x:k.x,z:k.z,v:.7,nah:3,tempo:.85+Math.random()*.25});else if(k.senken>.5)geraeusch('rupfen',{x:k.x,z:k.z,v:.4,nah:2.6});rupfNach=S.uhr+(k.v>.4?klemm(.95/k.v,.24,.8):1.1+Math.random()*1.7)}
}

/* ---------- Deine Hände, Lampe, Uhr, Handy ---------- */
const haende=new T.Group();kamera.add(haende)
const handlicht=new T.PointLight(0xffe4c4,.0,1.4,1.2);handlicht.position.set(0,.1,-.1);kamera.add(handlicht)
const rechts=new T.Group(),links=new T.Group();haende.add(rechts,links)
const hr=hand({jacke:ROT});rechts.add(hr);const lampending=taschenlampe();lampending.position.set(-.002,-.022,-.075);rechts.add(lampending)
const hl=hand({jacke:ROT,links:true});links.add(hl);export const telefon=handy();telefon.position.set(.01,.03,-.1);telefon.rotation.set(1.05,0,.05);telefon.schein.visible=false;telefon.licht.intensity=.05;telefon.licht.position.set(0,.06,-.2);links.add(telefon)
const uhrwerk=(()=>{const g=new T.Group(),c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
  const k=new T.Mesh(new T.CylinderGeometry(.027,.029,.012,22),new T.MeshLambertMaterial({color:0x22262a})),f=new T.Mesh(new T.CircleGeometry(.0235,22),new T.MeshBasicMaterial({map:t,fog:false}));f.rotation.x=-pi/2;f.position.y=.0066;g.add(k,f)
  const b=new T.Mesh(new T.TorusGeometry(.05,.011,6,20),new T.MeshLambertMaterial({color:0x1b1e21}));b.scale.set(1,1,1.4);b.position.y=-.045;b.rotation.y=0;g.add(b)
  g.position.set(0,.024,.083);g.scale.setScalar(.92);hl.add(g);return s=>{x.fillStyle='#0d2a1f';x.fillRect(0,0,128,128);x.fillStyle='#b6ffd4';x.font='700 44px ui-monospace,monospace';x.textAlign='center';x.textBaseline='middle';x.fillText(s,64,66);t.needsUpdate=true}})()
const holzArm=new T.Group();haende.add(holzArm);holzArm.position.set(0,-.33,-.52)
let uhrBis=0,griff=0,wurfArm=0
export function zeigeUhr(s,dauer=3){uhrwerk(s);uhrBis=S.uhr+dauer}
function haendeBild(dt){
  const w=S.schritte*3.4,g=Math.min(1,S.tempo/2),sx=.008*Math.sin(w)*g,sy=-.012*Math.abs(Math.cos(w))*g,q=1-Math.exp(-dt*8),nah=innerHeight>innerWidth?.5:1
  const u=S.uhr<uhrBis,r=S.lampeDa&&!S.traegt.length||S.greift>S.uhr,l=u||S.handyDa
  griff+=((S.greift>S.uhr?1:0)-griff)*q
  const setz=(o,x,y,z,rx,ry,rz)=>{o.position.lerp(new V(x*nah,y,z),q);o.rotation.x+=(rx-o.rotation.x)*q;o.rotation.y+=(ry-o.rotation.y)*q;o.rotation.z+=(rz-o.rotation.z)*q}
  setz(rechts,.27+sx-griff*.13,(r?-.235:-.6)+sy+griff*.07,-.5-griff*.2,.12+griff*.3,.14,-.1)
  if(u)setz(links,-.09,-.03,-.3,1.0,-.25,-.3);else setz(links,-.25+sx,(l?-.2:-.62)+sy,-.47,.1,-.22,.12)
  telefon.visible=S.handyDa&&!u;lampending.visible=S.lampeDa&&!S.traegt.length
  holzArm.position.y=-.33+sy;holzArm.visible=!!S.traegt.length
  handlicht.intensity=S.lampeAn?.1:S.nacht>.5?(u?.3:.05):0
  lampending.linse.material.color.setHex(S.lampeAn?0xfff2cf:0x3a3a36)
}

/* ---------- Dinge zum Anfassen ---------- */
// art: 'tipp' einmal berühren · 'zieh' am Gegenstand ziehen · 'halt' gedrückt halten
export function ding(o){const d={r:2.4,art:'tipp',weite:52,geh:true,...o,p:new V,punkt:schimmer(0xffdf9a,.1,szene)};d.punkt.material.depthTest=false;d.punkt.renderOrder=20;S.ding.push(d);return d}
export function weg(d){if(!d)return;const i=S.ding.indexOf(d);if(i>=0)S.ding.splice(i,1);szene.remove(d.punkt);d.punkt.material.dispose();if(zug?.d===d)zug=null}
export function getan(o){return new Promise((ok,nein)=>{const d=ding({...o,tat:()=>{weg(d);ok(d)}});wartende.add({f:()=>false,ende:1e9,ok,nein,l:lauf,d})})}
// Beschriftung direkt am Gegenstand: welche Geste und was sie bewirkt.
const WORT={zelt:'Zelt hochziehen',holz:'Holz nehmen',los:'Holz aufheben',ring:'Holz hineinwerfen',matte:'Ins Zelt legen',auf:'Aufstehen',glut:'Glut anpusten',sitz:'Hinsetzen',zip:'Reißverschluss ziehen',raus:'Aus dem Zelt',tuer:'Anklopfen',handy:'Handy aufheben',heb:'Handy zurückholen',hering:'Hering rausziehen',sack:'Schlafsack festhalten',rein:'In die Hütte',stemm:'Tür zudrücken',klopf:'Zurückklopfen',bein:'Ben hochziehen',ich:'Wecken'}
const GESTE={tipp:'tippen',zieh:'ziehen',halt:'gedrückt halten'}
const schilder=Array.from({length:3},()=>{const e=document.createElement('div');e.className='schild';e.innerHTML='<i></i><b></b><small></small>';el('schilder').append(e);return {e,i:e.children[0],b:e.children[1],k:e.children[2],an:false}})
function schild(s,art,wort,geste,x,y,nah=true){const g=innerWidth,h=innerHeight,k=art+'|'+wort+'|'+geste;if(s.was!==k){s.was=k;s.i.className=art;s.b.textContent=wort;s.k.textContent=geste}
  // Pfeife und Tipptext unten in der Mitte bleiben frei.
  const mitte=Math.abs(x-g/2);if(mitte<190&&S.tippBis)y=Math.min(y,h-150);if(mitte<95)y=Math.min(y,h-104)
  s.an=true;s.e.style.transform=`translate(${Math.round(klemm(x,70,g-70))}px,${Math.round(klemm(y,74,h-46))}px)`;s.e.classList.add('an');s.e.classList.toggle('fern',!nah)}
function dingeBild(){
  for(const s of schilder)s.neu=false
  for(const d of S.ding){const o=d.ort();d.welt=o;d.fern=Math.hypot(o.x-S.x,o.z-S.z);d.p.copy(o).project(kamera);d.vorn=d.p.z<1&&Math.abs(d.p.x)<1.1&&Math.abs(d.p.y)<1.1
    d.sx=(d.p.x+1)/2*innerWidth;d.sy=(1-d.p.y)/2*innerHeight
    const e=o.distanceTo(kamera.position);d.punkt.position.copy(o);d.punkt.visible=d.vorn&&d.fern<16&&!d.still;d.punkt.scale.setScalar(e*(.105+.02*Math.sin(S.uhr*3.4)));d.punkt.material.opacity=(d.fern<d.r+.6?.95:.5)*(.75+.25*Math.sin(S.uhr*3.4))}
  if(!S.laeuft)return
  let n=0;const belegt=[],gesehen=new Set(),frei=!S.karteBis,liste=S.ding.filter(d=>!d.still||d.id==='ich'&&d.fern<4.5).sort((a,b)=>a.fern-b.fern)
  if(frei&&S.lampenruf&&S.lampeDa&&S.lampenruf!==(S.lampeAn?'an':'aus')){schild(schilder[n++],'tipp',S.lampeAn?'Lampe aus':'Lampe an','tippen',innerWidth*.735,innerHeight*.8);belegt.push([innerWidth*.735,innerHeight*.8])}
  if(frei)for(const d of liste){if(n>=3)break;const art=d.id.replace(/\d+$/,'');if(!d.vorn||d.fern>24||gesehen.has(art)||zug?.d===d&&d.art!=='halt')continue
    const nah=d.fern<=d.r||art==='ring'||art==='auf',x=d.sx,y=d.sy-34;if(belegt.some(([a,b])=>Math.abs(a-x)<150&&Math.abs(b-y)<52))continue
    gesehen.add(art);belegt.push([x,y]);schild(schilder[n++],nah?d.art:'geh',WORT[art]||'Anfassen',nah?d.geste||GESTE[d.art]:d.geh?'antippen zum Hingehen':'näher gehen',x,y,nah)}
  // Ist nichts davon zu sehen, zeigt ein Pfeil am Rand die Richtung.
  const z=S.gefahr?S.gefahr:!n&&frei&&S.frei?(q=>q?[q.welt.x,q.welt.z,WORT[q.id.replace(/\d+$/,'')]]:luft.ziel?[...luft.ziel,el('ziel').textContent||'Hier entlang']:null)(liste.find(d=>d.id!=='heb'&&d.id!=='ich')):null
  if(z){const w=winkel(Math.atan2(S.x-z[0],S.z-z[1])-S.yaw),halb=Math.atan(Math.tan(kamera.fov*pi/360)*kamera.aspect);if(Math.abs(w)>halb*.92&&Math.hypot(S.x-z[0],S.z-z[1])>2.5)schild(schilder[n++],w>0?'links':'rechts',z[2]||'Hier entlang',S.gefahr?'hinleuchten':'umdrehen',w>0?96:innerWidth-96,innerHeight*.46)}
  for(let i=n;i<3;i++){const s=schilder[i];if(s.an){s.an=false;s.e.classList.remove('an')}}
}
const trifft=(x,y)=>{let b=null,m=1e9;for(const d of S.ding){if(!d.vorn||d.fern>16)continue;const q=Math.hypot(x-d.sx,y-d.sy),w=Math.max(d.weite,d.fern<3?70:46);if(q<w&&q<m){m=q;b=d}}return b}
let zug=null,hin=null
export function geheZu(x,z,dist=1,tempo=2.5){hin={x,z,dist,tempo,ab:S.uhr};const h=hin;return bis(()=>hin!==h)}
function beruehre(d){
  if(d.fern<=d.r){S.greift=S.uhr+.42;d.tat(d);return}
  if(!d.geh||!S.frei)return
  geheZu(d.welt.x,d.welt.z,d.r*.8).then(()=>{if(d.art==='tipp'&&S.ding.includes(d)&&Math.hypot(d.welt.x-S.x,d.welt.z-S.z)<d.r+.3){S.greift=S.uhr+.42;d.tat(d)}}).catch(()=>{})
}

/* ---------- Werfen ---------- */
const flug=[]
export function wirf(o,von,nach,{dauer=.75,hoch=1.1,klang='holzfx',danach}={}){szene.add(o);o.visible=true;flug.push({o,von:von.clone(),nach:nach.clone(),t:0,dauer,hoch,klang,danach,d:(Math.random()-.5)*7})}
function flugBild(dt){for(const f of [...flug]){f.t+=dt/f.dauer;const t=Math.min(1,f.t);f.o.position.lerpVectors(f.von,f.nach,t);f.o.position.y+=f.hoch*4*t*(1-t);f.o.rotation.x=f.d*(1-t);f.o.rotation.z=(f.lage??0)+f.d*.4*(1-t);if(t>=1){flug.splice(flug.indexOf(f),1);if(f.klang)geraeusch(f.klang,{x:f.nach.x,z:f.nach.z,v:.8});f.danach?.(f.nach)}}}
const strahl=new T.Raycaster
export function bodenpunkt(sx,sy,max=13){strahl.setFromCamera({x:sx/innerWidth*2-1,y:1-sy/innerHeight*2},kamera);const o=strahl.ray.origin,d=strahl.ray.direction,p=new V;for(let t=.8;t<max;t+=.15){p.copy(o).addScaledVector(d,t);if(p.y<hoehe(p.x,p.z)){p.y=hoehe(p.x,p.z);return p}}const l=Math.hypot(d.x,d.z)||1;p.set(o.x+d.x/l*max,0,o.z+d.z/l*max);p.y=hoehe(p.x,p.z);return p}
export const nimmHolz=()=>{const s=scheit(),i=S.traegt.length;s.position.set((i-1)*.02,i*.09,i%2*.05);s.rotation.y=.08*i-.05;holzArm.add(s);S.traegt.push(s);geraeusch('holzfx',{v:.5,tempo:.9+Math.random()*.2})}
function wurfTipp(x,y){
  if(S.traegt.length&&S.holzwurf){const s=S.traegt.pop(),p=new V;s.getWorldPosition(p);holzArm.remove(s);wurfArm=1;S.greift=S.uhr+.3;S.holzwurf(s,p,bodenpunkt(x,y,8));return true}
  if(S.handyDa&&S.handywurf){const p=new V;telefon.getWorldPosition(p);S.greift=S.uhr+.3;S.handywurf(p,bodenpunkt(x,y,17));return true}
  return false
}

/* ---------- Eingabe: linker Daumen läuft, rechter schaut, Tippen fasst an ---------- */
let bewegt=null,blickt=null,dx=0,dz=0;const tasten=new Set(),hud=el('hud')
const radius=()=>klemm(Math.min(innerWidth,innerHeight)*.17,52,72)
function lampenTaste(x,y){return S.lampeDa&&!S.traegt.length&&x>innerWidth*.6&&y>innerHeight*.66&&Math.hypot((x-innerWidth*.735)/1.5,y-innerHeight*.93)<innerHeight*.24}
export function schalteLampe(an=!S.lampeAn){if(!S.lampeDa||an===S.lampeAn)return;S.lampeAn=an;S.letzteLampe=S.uhr;if(!an)S.hell=Math.min(S.hell,.14);geraeusch('klick',{v:.45})}
hud.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||!S.laeuft)return
  try{hud.setPointerCapture(e.pointerId)}catch{}
  const x=e.clientX,y=e.clientY,d=trifft(x,y)
  if(d&&d.art!=='tipp'&&d.fern<=d.r){zug={id:e.pointerId,d,x,y,t:S.uhr};if(d.art==='halt')d.haelt=true;S.greift=1e9;return}
  const p={id:e.pointerId,x,y,sx:x,sy:y,t:performance.now(),weg:0}
  if(x<innerWidth*.46&&!bewegt)bewegt=p;else if(!blickt)blickt=p
})
hud.addEventListener('pointermove',e=>{
  if(zug?.id===e.pointerId){const {d}=zug;if(d.art==='zieh'){const l=Math.hypot(e.clientX-zug.x,e.clientY-zug.y);zug.x=e.clientX;zug.y=e.clientY;d.ist=klemm((d.ist||0)+l/(d.lang||230),0,1);d.zieht?.(d.ist);if(d.ist>=1){zug=null;S.greift=S.uhr+.2;d.tat(d)}}return}
  if(bewegt?.id===e.pointerId){
    bewegt.weg=Math.max(bewegt.weg,Math.hypot(e.clientX-bewegt.sx,e.clientY-bewegt.sy))
    const r=radius();let u=e.clientX-bewegt.x,v=e.clientY-bewegt.y,l=Math.hypot(u,v)
    if(l>r*1.25){bewegt.x+=u*(1-r*1.25/l);bewegt.y+=v*(1-r*1.25/l);u=e.clientX-bewegt.x;v=e.clientY-bewegt.y;l=Math.hypot(u,v)}
    if(bewegt.weg>8){const k=klemm((l-7)/(r-7),0,1);dx=u/(l||1)*k;dz=v/(l||1)*k;if(hin&&k>.3)hin=null
      const s=el('stick');s.style.transform=`translate(${bewegt.x}px,${bewegt.y}px)`;s.classList.add('an');s.classList.toggle('rennt',k>.96);el('knopf').style.transform=`translate(${u/(l||1)*Math.min(l,r)}px,${v/(l||1)*Math.min(l,r)}px)`}
  }
  if(blickt?.id===e.pointerId){const u=e.clientX-blickt.x,v=e.clientY-blickt.y;blickt.x=e.clientX;blickt.y=e.clientY;blickt.weg+=Math.abs(u)+Math.abs(v);if(blickt.weg>6&&S.schaut)drehe(u,v)}
})
function drehe(u,v){const k=pi/2/klemm(innerWidth*.27,200,330);S.yaw-=u*k;S.pitch=klemm(S.pitch-v*k*.72,-1.1,.85);if(S.blickrahmen){const [m,w]=S.blickrahmen;S.yaw=m+klemm(winkel(S.yaw-m),-w,w)}}
const los=e=>{
  if(zug?.id===e.pointerId){zug.d.haelt=false;zug=null;S.greift=S.uhr+.15;return}
  const p=bewegt?.id===e.pointerId?bewegt:blickt?.id===e.pointerId?blickt:null;if(!p)return
  if(p===bewegt){bewegt=null;dx=dz=0;el('stick').classList.remove('an','rennt')}else blickt=null
  if(e.type==='pointerup'&&p.weg<13&&performance.now()-p.t<420)tippe(e.clientX,e.clientY)
}
hud.addEventListener('pointerup',los);hud.addEventListener('pointercancel',los)
export function tippe(x,y){const d=trifft(x,y);if(d){if(d.art==='tipp'||d.fern>d.r)beruehre(d);return}if(lampenTaste(x,y))return schalteLampe();wurfTipp(x,y)}
addEventListener('keydown',e=>{if(!S.laeuft)return;tasten.add(e.code);if(e.code==='KeyF'&&!e.repeat)schalteLampe();if(e.code==='KeyE'&&!e.repeat){const d=S.ding.filter(d=>d.vorn).sort((a,b)=>a.fern-b.fern)[0];if(d&&d.art==='tipp')beruehre(d);else if(d&&d.fern<=d.r){zug={d,taste:true};if(d.art==='halt')d.haelt=true}}if(e.code==='Escape')pause(true)})
addEventListener('keyup',e=>{tasten.delete(e.code);if(e.code==='KeyE'&&zug?.taste){zug.d.haelt=false;zug=null}})
addEventListener('contextmenu',e=>e.preventDefault())

/* ---------- Eigene Laute ---------- */
S.echos=[]
function eigenerLaut(art){
  if(!S.laeuft||S.uhr<S.lautSperre)return
  S.laute.push({t:S.uhr,art,x:S.x,z:S.z});S.letzterLaut={t:S.uhr,art}
  if(S.nacht>.4)herde.laut(S.x,S.z,art);S.beiLaut?.(art)
}
function fertigerClip(e){
  if(!S.laeuft)return;const f=S.uhr<S.lautSperre?null:e.fach;if(!f)return
  if(f!=='frei'){if(!S.clips[f])S.clips[f]=e.clip;S.beiClip?.(f,e.clip);return}
  if(e.spitze<stimme.grenze().r)return
  verwische(S.clips.frei);S.clips.frei=e.clip;rufEcho(e.clip)
}
// Kapitel 1: Der Berg antwortet sofort, wie es sich gehört. Danach immer später und vom falschen Ort.
function rufEcho(clip){
  const x=S.x,z=S.z,k=S.kapitel,v=[.55,.5,.7,.85,.9,.9][k]
  if(k<=1){S.echos.push({ab:S.uhr+.75,clip,x:x+14,z:z-46,v:.8,ruhig:true},{ab:S.uhr+2.6,clip,x:x-40,z:z-22,v:.4,ruhig:true})}
  else if(k<5&&S.echoAn)S.echos.push({ab:S.uhr+11+Math.random()*5,clip,x,z,v})
}
// Nur deine Aufnahmen löschen, nie die mitgelieferten Töne wie Pfiff und Klopfen.
const verwische=b=>{if(b?.getChannelData&&!Object.values(ton?.clips||{}).includes(b))for(let c=0;c<b.numberOfChannels;c++)b.getChannelData(c).fill(0)}
function pfeife(leise){const c=ton.clips.pfiff;ton.spiele(c,{v:leise?.1:.5,hall:leise?.05:.3});eigenerLaut(leise?'fluestern':'ruf');if(!leise){belege(1.2);setTimeout(()=>fertigerClip({clip:c,fach:stimme.fach,spitze:1}),0)}}
{let t=0,h=0;const p=el('pfiff');p.addEventListener('pointerdown',e=>{e.stopPropagation();t=performance.now();S.pustet=false;h=setTimeout(()=>{S.pustet=true;pfeife(true)},330)});const a=e=>{e.stopPropagation();clearTimeout(h);if(e.type==='pointerup'&&performance.now()-t<330)pfeife(false);S.pustet=false};p.addEventListener('pointerup',a);p.addEventListener('pointercancel',a);p.addEventListener('pointerleave',()=>{S.pustet=false})}

/* ---------- Kamera ---------- */
let fahrtlauf=null
export function fahre({x=S.x,z=S.z,yaw=S.yaw,pitch=S.pitch,haltung=S.haltung,h},sek=1.2){fahrtlauf={a:{x:S.x,z:S.z,yaw:S.yaw,pitch:S.pitch,h:S.h},b:{x,z,yaw:S.yaw+winkel(yaw-S.yaw),pitch,h:h??HOCH[haltung]},t:0,sek};S.haltung=haltung;hin=null;const f=fahrtlauf;return bis(()=>fahrtlauf!==f)}
export function setzeMich({x=S.x,z=S.z,yaw=S.yaw,pitch=S.pitch,haltung='steht',h}){Object.assign(S,{x,z,yaw,pitch,haltung,h:h??HOCH[haltung],tempo:0});fahrtlauf=hin=null}
export function blende(v,sek=1){el('blende').style.transition=`opacity ${sek/(S.zeitraffer||1)}s ease`;el('blende').style.opacity=v;return warte(sek)}
// Kapitelkarte: Uhrzeit und ein kurzer Satz, gefasst von den Klammern der Maschine.
export function karte(zeit,text,sek=3.6){const k=el('karte');k.querySelector('b').textContent=zeit;k.querySelector('span').textContent=text;k.classList.add('an');S.karteBis=S.uhr+sek}
// Das Ziel steht klein oben links, bis es erledigt ist.
export function aufgabe(text=''){S.tippBis=0;el('tipp').classList.remove('an');const z=el('ziel');if(z.textContent===text)return;z.textContent=text;z.classList.toggle('an',!!text);z.style.animation='none';void z.offsetWidth;z.style.animation=''}
// Ein Moment, den du selbst gesehen hast, blitzt noch einmal auf.
export async function rueckblende(name,sek=1.5){const c=S.foto?.[name],r=el('rueck');if(!c)return;r.replaceChildren(c);ton.spiele('huii',{v:.35,tempo:.8,hall:.4});r.classList.add('an');await warte(sek);r.classList.remove('an')}
export function tipp(s,sek=6){const e=el('tipp');e.textContent=s;e.classList.add('an');S.tippBis=S.uhr+sek}
// Sanfte Hilfe für wenige Schlüsselmomente. Sobald du selbst schaust, lässt sie los.
export function lenke(x,z,sek=2,rahmen=.5){S.lenkt={x,z,bis:S.uhr+sek,rahmen}}
function laufe(dt){
  if(fahrtlauf){const f=fahrtlauf;f.t=Math.min(1,f.t+dt/f.sek);const k=f.t*f.t*(3-2*f.t);for(const n of ['x','z','yaw','pitch','h'])S[n]=f.a[n]+(f.b[n]-f.a[n])*k;S.tempo=0;if(f.t>=1)fahrtlauf=null;return}
  let u=dx,v=dz;const T=tasten;if(T.size){u+=(T.has('KeyD')?1:0)-(T.has('KeyA')?1:0);v+=(T.has('KeyS')||T.has('ArrowDown')?1:0)-(T.has('KeyW')||T.has('ArrowUp')?1:0);if(S.schaut)drehe(((T.has('ArrowRight')?1:0)-(T.has('ArrowLeft')?1:0))*dt*420,0);const l=Math.hypot(u,v);if(l>.9&&!T.has('ShiftLeft')){u*=.8/l;v*=.8/l}}
  let vx=0,vz=0,l=Math.min(1,Math.hypot(u,v))
  if(S.frei&&S.haltung==='steht'){
    if(hin){const a=hin.x-S.x,b=hin.z-S.z,d=Math.hypot(a,b);if(d<hin.dist||S.uhr-hin.ab>9)hin=null;else{vx=a/d*hin.tempo;vz=b/d*hin.tempo;S.yaw+=winkel(Math.atan2(-a,-b)-S.yaw)*(1-Math.exp(-dt*5))}}
    else if(l>.02){const s=l>.96?4.5:l*2.6,c=Math.cos(S.yaw),n=Math.sin(S.yaw),q=Math.hypot(u,v);vx=(u*c+v*n)/q*s;vz=(-u*n+v*c)/q*s}
  }
  if(S.traegt.length){vx*=.86;vz*=.86}
  const q=1-Math.exp(-dt*(vx||vz?9:14));S.vx=(S.vx||0)+(vx-(S.vx||0))*q;S.vz=(S.vz||0)+(vz-(S.vz||0))*q
  let x=S.x+S.vx*dt,z=S.z+S.vz*dt
  for(const [a,b,r] of herde.hindernisse){const d=Math.hypot(x-a,z-b),m=r===1.9?1.75:r===1.1?.95:r+.28;if(d<m&&d>.001&&!S.durchs){x=a+(x-a)/d*m;z=b+(z-b)/d*m}}
  const rand=Math.hypot(x,z);if(rand>84){x*=84/rand;z*=84/rand}if(z>27)z=27
  const g=Math.hypot(x-S.x,z-S.z)/Math.max(dt,1e-4);S.tempo=S.frei?Math.min(5,g):0;S.x=x;S.z=z;const alt=Math.floor(S.schritte/(S.tempo>3?1.35:.95));S.schritte+=S.tempo*dt
  if(Math.floor(S.schritte/(S.tempo>3?1.35:.95))!==alt&&S.tempo>.3){ton.spiele('tritt',{v:(S.tempo>3?.3:.1+.05*S.tempo),tempo:.85+Math.random()*.3});S.beiSchritt?.()}
  S.h+=(HOCH[S.haltung]-S.h)*(1-Math.exp(-dt*6))
}

/* ---------- Zeichnen ---------- */
let letzte=0,bildzeit=16,guete=1,gueteAb=0
const auge=new V,ziel=new V
export function schritt(dt){
  S.uhr+=dt;laufe(dt)
  if(S.tz){const {t,sek,a,z}=S.tz,k=Math.min(1,(S.uhr-t)/sek);[S.tag,S.nacht,S.morgen]=a.map((v,i)=>v+(z[i]-v)*k);if(k>=1)S.tz=null}
  // Weg mitschreiben: Deine Spur kehrt später als früheres Ich zurück.
  if(S.kapitel===1&&S.frei&&S.uhr-(S.spurAb||0)>.1){S.spurAb=S.uhr;S.spur.push([S.uhr,S.x,S.z,S.yaw,S.traegt.length]);if(S.spur.length>1400)S.spur.shift()}
  if(S.lampeAn){S.hell+=(.3-S.hell)*(1-Math.exp(-dt*9));if(S.kapitel===2&&S.uhr-(S.lsAb||0)>.1){S.lsAb=S.uhr;S.lampenspur.push(S.yaw)}}else S.hell+=(1-S.hell)*(1-Math.exp(-dt*(S.hell<.5?.42:.6)))
  if(stimme.an&&S.laeuft){const p=stimme.pegel;S.pegel=p}else S.pegel=0
  for(const f of figuren)figurBild(f,dt)
  herdeBild(dt);flugBild(dt);S.jedesBild?.(dt)
  if(S.echos.length&&still()&&!S.echoBesetzt){const i=S.echos.findIndex(e=>S.uhr>=e.ab);if(i>=0){const [e]=S.echos.splice(i,1);if(S.uhr-e.ab<25)echo(e.clip,e.x,e.z,{v:e.v,herde:!e.ruhig,warten:false,hall:e.ruhig?1:.6}).catch(()=>{})}}
  if(S.karteBis&&S.uhr>S.karteBis){S.karteBis=0;el('karte').classList.remove('an')}
  if(S.tippBis&&S.uhr>S.tippBis){S.tippBis=0;el('tipp').classList.remove('an')}
  if(S.lenkt){const l=S.lenkt,w=winkel(Math.atan2(S.x-l.x,S.z-l.z)-S.yaw);if(blickt||S.uhr>l.bis||Math.abs(w)<l.rahmen)S.lenkt=null;else{S.lv=(S.lv||0)+(klemm(w*1.7,-1.9,1.9)-(S.lv||0))*Math.min(1,dt*4);S.yaw+=S.lv*dt}}else S.lv=0
  pruefe()
}
export function zeichne(dt){
  const w=S.schritte*3.4,g=Math.min(1,S.tempo/2.4),a=S.haltung==='liegt'?.006:.004
  kamera.position.set(S.x+.012*Math.sin(w)*g*Math.cos(S.yaw),hoehe(S.x,S.z)+S.h+(S.boden||0)-.03*Math.abs(Math.sin(w))*g+a*Math.sin(S.uhr*1.4)+(S.wackel||0)*(Math.random()-.5)*.05,S.z)
  const lupe=(S.lupe||1);if(Math.abs(kamera.zoom-lupe)>.002){kamera.zoom+=(lupe-kamera.zoom)*(1-Math.exp(-dt*1.8));kamera.updateProjectionMatrix()}
  kamera.rotation.set(S.pitch,S.yaw,(S.neige||0)+.004*Math.sin(w)*g);kamera.updateMatrixWorld()
  haendeBild(dt);dingeBild()
  const f=feuer.bild(S.uhr,dt,kamera.position);feuerlicht.position.set(ORT.feuer[0],hoehe(...ORT.feuer)+1+.05*Math.sin(S.uhr*9),ORT.feuer[1]);feuerlicht.intensity=f*7.5+feuer.glut*1.2
  // Taschenlampe leicht aus der rechten Hand, folgt mit einem Hauch Trägheit.
  auge.set(.3,-.2,-.85).applyMatrix4(kamera.matrixWorld);lampe.position.copy(auge);kamera.getWorldDirection(ziel);lampe.target.position.copy(kamera.position).addScaledVector(ziel,12);lampe.target.updateMatrixWorld()
  const b=S.blinkt??(Math.sin(S.uhr*S.mastT)>.2?1:.04);S.mast=(S.mast||0)+(b-(S.mast||0))*Math.min(1,dt*9);mast.blinke(S.mast*(.4+.6*(1-S.tag)))
  luft.feuer=feuer.kraft;luft.bild(S.uhr,dt,S.falterTag??S.tag,kamera.position)
  const n=herde.tiere.map(k=>[k.x,k.z,1.35,.8*k.offen,Math.hypot(k.x-S.x,k.z-S.z)]).sort((a,b)=>a[4]-b[4]).slice(0,7).filter(k=>k[3]>.05)
  anpassung(S.nacht>.3?1+(S.hell-1)*S.nacht:1);weltbild(S.uhr,dt,{feuer:f,lampenF:S.lampeAn?58*(.97+.03*Math.sin(S.uhr*31))*(S.lampenrest??1):0,boe:S.boe,stoerer:[[S.x,S.z,.62,.35],...n]})
  if(S.merke){const c=document.createElement('canvas'),m=maler.domElement;c.width=640;c.height=Math.round(640*m.height/m.width);c.getContext('2d').drawImage(m,0,0,c.width,c.height);S.foto[S.merke]=c;S.merke=null}
  ton.ohr(S.x,kamera.position.y,S.z,S.yaw);ton.atmo({tag:S.tag,nacht:S.nacht,morgen:S.morgen,feuer:feuer.kraft,spannung:S.spannung,glocken:S.kuhV,wasser:ORT.brunnen,ohr:[S.x,S.z],x:ORT.feuer[0],z:ORT.feuer[1]})
  const p=klemm((S.pegel||0)/.12,0,1),m=el('pegel');m.style.setProperty('--p',Math.sqrt(p).toFixed(3));m.classList.toggle('hoert',stimme.spricht)
  el('enge').style.opacity=.35+.6*S.spannung
}
S.mastT=2.2
function bild(ms){
  requestAnimationFrame(bild);const roh=(ms-letzte)/1000;letzte=ms;if(!S.laeuft||S.pausiert)return
  const dt=klemm(roh,.001,.05);if(!S.handtest){const n=S.zeitraffer||1;for(let i=0;i<n;i++)schritt(dt)}zeichne(dt)
  // Schwächere Geräte bekommen automatisch weniger Bildpunkte und Halme.
  if(roh<.2){bildzeit+=(roh*1000-bildzeit)*.03;if(ms>gueteAb&&!test){if(bildzeit>24&&guete>.55){guete-=.12;setzeGuete(guete);gueteAb=ms+3500;bildzeit=17}}}
}

/* ---------- Menü, Pause, Anfang und Ende ---------- */
function pause(an){if(!S.laeuft)return;S.pausiert=an;el('pausenblatt').hidden=!an;dx=dz=0;bewegt=blickt=zug=null;tasten.clear();el('stick').classList.remove('an');an?ctx.suspend():ctx.resume();if(stimme)stimme.verwerfe();stummBild()}
function stummBild(){el('mikro').hidden=!S.mikro;el('mikro').classList.toggle('stumm',stimme?.stumm);el('mikro').setAttribute('aria-label',stimme?.stumm?'Mikro ist stumm, einschalten':'Mikro ist an, stumm schalten');el('stummtext').textContent=stimme?.stumm?'Mikro wieder einschalten':'Mikro stumm schalten';el('stummtext').hidden=!S.mikro;el('pfiff').hidden=S.mikro&&!stimme?.stumm;el('pegel').hidden=!S.mikro||stimme?.stumm}
const stummUm=()=>{stimme.stumm=!stimme.stumm;stimme.verwerfe();stummBild()}
el('mikro').onclick=stummUm;el('stummtext').onclick=stummUm;el('halt').onclick=()=>pause(true);el('weiter').onclick=()=>pause(false);el('schluss').onclick=()=>{pause(false);beende()}
for(const n of ['utknopf','utmenue'])el(n).onclick=()=>{S.ut=!S.ut;for(const m of ['utknopf','utmenue'])el(m).textContent='Untertitel: '+(S.ut?'an':'aus');if(!S.ut)el('ut').hidden=true}
export function aufraeumen(){
  // Alle Aufnahmen überschreiben und das Mikro freigeben.
  stimme?.schliesse();for(const k in S.clips)verwische(S.clips[k]);S.clips={};S.echos=[];S.spur=[];S.lampenspur=[];S.laute=[];S.letzterLaut=null
}
function beende(){
  brichAb();S.laeuft=false;aufraeumen();ton?.stille();while(S.ding.length)weg(S.ding[0]);for(const f of flug)szene.remove(f.o);flug.length=0;while(S.traegt.length)holzArm.remove(S.traegt.pop())
  el('ut').hidden=true;el('tipp').classList.remove('an');hud.hidden=true;el('abspann').hidden=true;el('menue').hidden=false;el('start').disabled=el('ohne').disabled=false;S.pausiert=false;titelbild()
}
export function abspann(titel,text){hud.hidden=true;el('ausgang').textContent=titel;el('nachwort').textContent=text;el('abspann').hidden=false;aufraeumen()}
el('nochmal').onclick=beende
export function neuerLauf(){
  aufgabe('');for(const n of ['karte','rueck','tipp'])el(n).classList.remove('an');S.foto={};S.merke=null;S.karteBis=0;S.lampenruf=false;S.lupe=1;kamera.zoom=1;kamera.updateProjectionMatrix();luft.ton=(n,x,z)=>S.laeuft&&S.tag>.6&&geraeusch(n,{x,z,v:.5,nah:1.2,rolle:1.5})
  
  Object.assign(S,{tz:null,lenkt:null,tippBis:0,kapitel:0,frei:false,schaut:true,lampeDa:false,lampeAn:false,hell:1,spannung:0,tag:1,nacht:0,morgen:0,traegt:[],handyDa:false,clips:{},spur:[],lampenspur:[],laute:[],echos:[],ausgang:'',wahl:'',koederOrt:null,kuhV:0,boe:1,blickrahmen:null,holzwurf:null,handywurf:null,beiLaut:null,beiClip:null,beiSchritt:null,jedesBild:null,echoAn:false,echoBesetzt:false,fremdlicht:null,blinkt:undefined,mastT:2.2,lampenrest:1,falterTag:undefined,durchs:false,wackel:0,neige:0,lautSperre:0,greift:0,letzterLaut:null,protokoll:[]})
  spurFrei=0;uhrBis=0;kuhlicht(0);herde.setze([]);herde.scharf=false;herde.aktiv=true;luft.ziel=null;for(const f of figuren){f.o.visible=false;f.spricht=0};szene.add(schlafsack);schlafsack.visible=false;schlafsack.scale.setScalar(1);huette.innen(false);S.boden=0;S.gefahr=null;S.wehr=false;ich.kegel.visible=ich.schein.visible=false;feuer.setze(0);feuer.glut=0;huette.leuchte(0);huette.tuer.rotation.y=0;zelt.glimmen(0);S.haltung='steht';rucksack.visible=true
}
async function starte(mitMikro){
  if(S.laeuft)return;el('start').disabled=el('ohne').disabled=true
  // Vollbild muss direkt beim Tippen kommen, nach der Mikrofrage lässt der Browser es nicht mehr zu.
  document.documentElement.requestFullscreen?.({navigationUI:'hide'}).then(()=>screen.orientation?.lock?.('landscape').catch(()=>{})).catch(()=>{})
  await ctx.resume().catch(()=>{});let ok=false
  if(mitMikro){el('start').textContent='Mikro freigeben …';ok=await stimme.oeffne();el('start').textContent='Mit Mikro spielen';if(!ok){el('hinweis').textContent='Das Mikro ist nicht freigegeben. Du kannst es erneut versuchen oder pfeifend spielen.';document.exitFullscreen?.().catch(()=>{});el('start').disabled=el('ohne').disabled=false;return}}
  S.mikro=ok;stimme.stumm=false;navigator.wakeLock?.request('screen').catch(()=>{})
  el('blende').style.transition='none';el('blende').style.opacity=1;el('menue').hidden=true;hud.hidden=false
  neuerLauf();S.laeuft=true;stummBild();const l=lauf
  geschichte(+frage.get('ab')||1).catch(e=>{if(e!==ABBRUCH&&l===lauf){console.error(e?.stack||e)}})
}
function titelbild(){
  neuerLauf();stimmung('abend');S.tag=.3;S.x=-5.6;S.z=7.4;S.yaw=-.62;S.pitch=-.02;S.h=1.35;feuer.setze(.9);zelt.steht(1);zelt.tuer(.55);zelt.glimmen(.5)
  stelle(ben,...ORT.ben,blickAn(ORT.ben,ORT.feuer),'sitzt',-.02);stelle(leo,...ORT.leo,blickAn(ORT.leo,ORT.feuer),'sitzt',-.02);el('blende').style.opacity=0
  if(S.laeuft)return;let t=0;const z=ms=>{if(S.laeuft)return;requestAnimationFrame(z);const dt=klemm((ms-t)/1000,.001,.05);t=ms;S.uhr+=dt;S.yaw=-.62+.05*Math.sin(S.uhr*.13);ben.pose(S.uhr,dt);leo.pose(S.uhr,dt);zeichne(dt)};requestAnimationFrame(z)
}
ctx=new (window.AudioContext||window.webkitAudioContext)();ton=new Ton(ctx);stimme=new Stimme(ctx,{laut:eigenerLaut,fertig:fertigerClip,eigen:()=>ton.eigenpegel()})
el('start').onclick=()=>starte(true);el('ohne').onclick=()=>starte(false);el('start').disabled=el('ohne').disabled=false;el('start').textContent='Mit Mikro spielen'
// Beim Abbruch enden auch Nebenhandlungen, auf die niemand wartet (Figuren unterwegs). Das ist gewollt und kein Fehler.
addEventListener('unhandledrejection',e=>{if(e.reason===ABBRUCH)e.preventDefault()})
addEventListener('visibilitychange',()=>{if(document.hidden&&S.laeuft)pause(true)});addEventListener('pagehide',()=>{aufraeumen()})
titelbild();requestAnimationFrame(bild)
if(test)window.spiel={S,luft,wirf,herde,koerper,kuehe,tippe,schalteLampe,drehe,trifft,schritt,zeichne,beende,maler,eigenerLaut,fertigerClip,ORT,stimme,ton,ich,ben,leo,wanderer,jetzt,feuer,zelt,setzeStick:(a,b)=>{dx=a;dz=b},beine:kuehe.flatMap(k=>k.beine||[]),schilder:()=>schilder.filter(s=>s.an).map(s=>s.e.textContent.trim()),hud,V,kamera}
