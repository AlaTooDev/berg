// Alle Lebewesen: Kühe, Menschen und deine eigenen Hände.
import * as T from './three.js'
import {forme} from './form.js'
const pi=Math.PI,G=T.Group
export const stoff=new T.MeshLambertMaterial({vertexColors:true})
// Alle Kühe teilen ein Material. Nachts bleibt es fast schwarz, erst der Morgen zeigt das Fell.
export const fell=new T.MeshLambertMaterial({vertexColors:true})
// In der Dunkelheit löst sich der Umriss im Nebel auf. Man sieht Augen und eine Masse, keine Kuh.
const ahnung={value:0}
fell.onBeforeCompile=s=>{s.uniforms.ahnung=ahnung
  s.fragmentShader='uniform float ahnung;\n'+s.fragmentShader.replace('#include <fog_fragment>',`if(ahnung>0.){float w=vFogDepth*.135;float a=exp(-w*w)*.85;vec2 q=floor(gl_FragCoord.xy);if(fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))))>mix(1.,a,ahnung))discard;}
  #include <fog_fragment>`)}
const glatt=c=>new T.MeshLambertMaterial({color:c})
const mesh=(g,m,p,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}

/* ---------- Kuh: Allgäuer Braunvieh mit hellem Maul, Hörnern und Glocke ---------- */
let kuhform
function kuhteile(){
  const b=0x8b6a4e,d=0x5f4635,h=0xb5987a,maul=0xefe3cf,horn=0xe6d8b8,schw=0x2a211c
  return {
    rumpf:forme([
      {a:[0,1.04,-.6],b:[0,1.02,.5],r:.33,r2:.32,c:b},{a:[0,.88,-.08],s:[.41,.37,.62],c:h},
      {a:[0,1.15,-.66],s:[.31,.25,.27],c:b},{a:[0,1.2,.4],s:[.2,.22,.3],c:d},{a:[0,.86,.6],s:[.25,.3,.24],c:d},
      {a:[0,1.3,-.55],b:[0,1.31,.3],r:.09,c:0xa58a6c},{a:[0,.58,-.45],s:[.17,.13,.19],c:0xd9a58f},
      {a:[-.2,.95,-.66],s:[.15,.29,.2],c:b},{a:[.2,.95,-.66],s:[.15,.29,.2],c:b},
      {a:[-.19,.92,.5],s:[.13,.28,.17],c:d},{a:[.19,.92,.5],s:[.13,.28,.17],c:d}],{zelle:.07,k:.12}),
    kopf:forme([
      {a:[0,-.06,-.12],b:[0,.13,.36],r:.23,r2:.145,c:d},{a:[0,-.2,.02],b:[0,.02,.36],r:.13,r2:.09,c:d},
      {a:[0,.2,.44],b:[0,-.07,.8],r:.135,r2:.088,c:b},{a:[0,.29,.42],s:[.1,.07,.08],c:h},
      {a:[0,-.1,.83],s:[.105,.09,.085],c:maul,w:1.5},{a:[0,-.08,.905],s:[.062,.05,.03],c:schw,k:.02,w:3},
      {a:[-.1,.23,.42],b:[-.3,.2,.37],r:.045,r2:.034,c:h,k:.03},{a:[.1,.23,.42],b:[.3,.2,.37],r:.045,r2:.034,c:h,k:.03}],{zelle:.04,k:.07}),
    horn:forme([{a:[.07,.31,.42],b:[.2,.37,.43],r:.032,r2:.027,c:horn},{a:[.2,.37,.43],b:[.25,.48,.5],r:.027,r2:.017,c:horn},{a:[.25,.48,.5],b:[.23,.57,.54],r:.017,r2:.012,c:0x4a3b2e}],{zelle:.026,k:.02}),
    bein:forme([{a:[0,.05,0],b:[0,-.3,.02],r:.125,r2:.072,c:b},{a:[0,-.3,.02],b:[0,-.68,-.01],r:.066,r2:.05,c:d},{a:[0,-.7,.01],b:[0,-.755,.035],r:.062,r2:.066,c:schw}],{zelle:.042,k:.05}),
    schwanz:forme([{a:[0,0,0],b:[0,-.62,-.05],r:.032,r2:.02,c:b},{a:[0,-.62,-.05],b:[0,-.82,-.03],r:.05,r2:.022,c:schw}],{zelle:.027,k:.03}),
    knie:forme([{a:[-.24,.13,.42],b:[-.27,.1,.78],r:.09,r2:.06,c:d},{a:[.24,.13,.42],b:[.2,.1,.72],r:.09,r2:.06,c:d},{a:[.34,.16,-.55],b:[.45,.09,-.12],r:.12,r2:.06,c:b},{a:[-.33,.16,-.55],b:[-.4,.09,-.3],r:.12,r2:.07,c:b}],{zelle:.045,k:.05})
  }
}
const auge=new T.SphereGeometry(.03,10,8),augenstoff=new T.MeshPhongMaterial({color:0x0d0908,shininess:120,specular:0x999999})
let schein
export function lichtfleck(){
  if(schein)return schein
  const n=64,c=document.createElement('canvas');c.width=c.height=n
  const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32)
  g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffffffb0');g.addColorStop(.45,'#ffffff30');g.addColorStop(1,'#fff0')
  x.fillStyle=g;x.fillRect(0,0,n,n);return schein=new T.CanvasTexture(c)
}
export function schimmer(farbe,groesse,eltern,x=0,y=0,z=0,nebel=false){
  const s=new T.Sprite(new T.SpriteMaterial({map:lichtfleck(),color:farbe,blending:T.AdditiveBlending,transparent:true,depthWrite:false,fog:nebel}))
  s.scale.setScalar(groesse);s.position.set(x,y,z);eltern.add(s);return s
}
export function kuh(nr=0){
  kuhform??=kuhteile()
  const o=new G(),leib=new G(),kopf=new G();o.add(leib)
  mesh(kuhform.rumpf,fell,leib);leib.add(kopf);kopf.position.set(0,1.12,.66)
  mesh(kuhform.kopf,fell,kopf)
  mesh(kuhform.horn,fell,kopf);const h=mesh(kuhform.horn,fell,kopf);h.scale.x=-1;h.material=fell2()
  const blick=[]
  for(const s of [-1,1]){mesh(auge,augenstoff,kopf,s*.112,.165,.55);blick.push(schimmer(0xffe6a0,.17,kopf,s*.125,.17,.58,false))}
  const beine=[],beinM=[]
  for(const [x,z] of [[-.19,.5],[.19,.5],[-.2,-.62],[.2,-.62]]){const g=new G();g.position.set(x,.76,z);leib.add(g);mesh(kuhform.bein,fell,g);beinM.push(g.children[0]);beine.push(g)}
  const schwanz=mesh(kuhform.schwanz,fell,leib,0,1.22,-.92)
  const knie=mesh(kuhform.knie,fell,o);knie.visible=false
  // Halsband und Glocke
  const band=mesh(new T.TorusGeometry(.2,.022,6,18),glatt(0x4b2a17),kopf,0,-.03,.1);band.rotation.x=.35
  const glocke=mesh(new T.CylinderGeometry(.05,.085,.13,10),new T.MeshPhongMaterial({color:0xb58a3c,shininess:60}),kopf,0,-.27,.2)
  o.scale.setScalar(.95+.13*((nr*37%10)/10))
  o.traverse(m=>{if(m.isMesh){m.castShadow=true;if(m!==knie&&!beinM.includes(m))koerper.push(m)}})
  let liegt=0,phase=nr*2.1
  return {o,kopf,blick,beine:[...beinM,knie],
    // haltung: 0 steht, 1 liegt. senken: Kopf zum Gras. weg: gelaufene Meter.
    pose(t,{weg=0,tempo=0,senken=0,drehen=0,liegen=0,kauen=0}){
      liegt=liegen;const da=ahnung.value<.97
      leib.position.y=-.62*liegt;leib.rotation.z=.05*liegt*(nr%2?1:-1)
      const s=Math.min(1,tempo/1.2)*(1-liegt)
      beine.forEach((b,i)=>{b.rotation.x=Math.sin(weg*3.4+[0,pi,pi*.6,pi*1.6][i])*.42*s;b.visible=da&&liegt<.6})
      knie.visible=da&&liegt>=.6
      leib.position.y+=Math.abs(Math.sin(weg*3.4))*.03*s
      kopf.rotation.x=senken*1.12+.05*Math.sin(t*.9+phase)+.07*s*Math.sin(weg*3.4)
      kopf.rotation.y=drehen;kopf.rotation.z=kauen*.045*Math.sin(t*5.2+phase)
      kopf.position.y=1.12-.18*senken
      schwanz.rotation.x=.12+.1*Math.sin(t*1.3+phase);schwanz.rotation.z=.4*Math.sin(t*1.7+phase)*Math.max(0,Math.sin(t*.43+phase))
      glocke.rotation.x=.3*Math.sin(t*4+phase)*(s+senken*.3)
    }}
}
let f2;function fell2(){return f2??=Object.assign(fell.clone(),{side:T.DoubleSide,onBeforeCompile:fell.onBeforeCompile})}
export const koerper=[]
export function kuhlicht(v){// Harte Regel: Bei 0 wird kein Körper und kein Schatten gezeichnet, nur die Augen bleiben.
  ahnung.value=1-Math.min(1,v*1.4);koerper.forEach(m=>m.visible=v>.02);fell.visible=fell2().visible=v>.02;fell.color.setScalar(v);fell2().color.setScalar(v)}

/* ---------- Menschen ---------- */
const haut=0xd29a70
export function mensch({jacke,hose=0x33424b,haar=0x3a2719,muetze=0,rucksack=false,bart=false}){
  const o=new G(),huefte=new G(),rumpf=new G(),kopf=new G();o.add(huefte);huefte.add(rumpf);rumpf.add(kopf)
  const j2=new T.Color(jacke).multiplyScalar(.72).getHex()
  const F=[]
  const teil=(p,opt,e,x,y,z)=>{const m=mesh(forme(p,opt),stoff,e,x,y,z);m.castShadow=true;F.push(m);return m}
  const R=[{a:[0,.06,0],s:[.17,.14,.125],c:hose},{a:[0,.22,0],s:[.165,.17,.12],c:j2},{a:[0,.41,.005],s:[.2,.17,.13],c:jacke},{a:[-.14,.51,0],b:[.14,.51,0],r:.075,c:jacke},{a:[0,.55,0],b:[0,.62,.005],r:.07,r2:.06,c:j2}]
  teil(R,{zelle:.034,k:.07},rumpf)
  const sack=new G();rumpf.add(sack)
  if(rucksack){
    teil([{a:[0,.18,-.23],b:[0,.52,-.22],r:.15,r2:.14,c:0xd49a2a},{a:[-.1,.6,-.22],b:[.1,.6,-.22],r:.075,c:0xb87f1c},{a:[-.21,.13,-.24],b:[.21,.13,-.24],r:.07,c:0x9c3324},{a:[0,.26,-.36],s:[.12,.1,.06],c:0xb87f1c}],{zelle:.036,k:.04},sack)
    for(const s of [-1,1])teil([{a:[s*.13,.56,-.08],b:[s*.13,.5,.115],r:.024,c:0x5a3b10},{a:[s*.13,.5,.115],b:[s*.15,.24,.08],r:.024,c:0x5a3b10}],{zelle:.026,k:.02},sack)
  }
  kopf.position.set(0,.62,.01)
  const K=[{a:[0,.03,0],b:[0,.07,.005],r:.05,c:haut},{a:[0,.155,.01],s:[.083,.108,.097],c:haut},{a:[0,.075,.045],s:[.055,.04,.05],c:haut},{a:[0,.145,.108],s:[.017,.026,.02],c:haut,k:.02},
    {a:[-.087,.14,0],s:[.017,.03,.02],c:haut,k:.02},{a:[.087,.14,0],s:[.017,.03,.02],c:haut,k:.02}]
  if(!muetze)K.push({a:[0,.215,-.02],s:[.095,.072,.105],c:haar,k:.012,w:2},{a:[0,.15,-.055],s:[.09,.09,.06],c:haar,k:.012,w:2},{a:[.03,.252,.05],s:[.06,.026,.045],c:haar,k:.02,w:2})
  else K.push({a:[0,.225,-.008],s:[.099,.068,.108],c:muetze,k:.01,w:3},{a:[0,.198,-.005],s:[.102,.022,.111],c:new T.Color(muetze).multiplyScalar(.7).getHex(),k:.008,w:3},{a:[0,.12,-.06],s:[.085,.06,.05],c:haar,k:.012,w:2})
  if(bart)K.push({a:[0,.075,.05],s:[.062,.043,.058],c:haar,k:.012,w:1.6})
  teil(K,{zelle:.0175,k:.03},kopf)
  const lid=[]
  for(const s of [-1,1]){
    const e=mesh(new T.SphereGeometry(.0125,8,8),augenstoff,kopf,s*.035,.163,.097);lid.push(e)
    const br=mesh(new T.CapsuleGeometry(.0055,.024,2,6),glatt(haar),kopf,s*.036,.19,.1);br.rotation.z=pi/2+s*.12
  }
  const mund=mesh(new T.SphereGeometry(.017,8,6),glatt(0x5b2320),kopf,0,.094,.094);mund.scale.set(1.2,.22,.5)
  const arme=[],beine=[]
  const OA=forme([{a:[0,0,0],b:[0,-.27,0],r:.063,r2:.05,c:jacke}],{zelle:.028})
  const UA=forme([{a:[0,0,0],b:[0,-.21,.01],r:.05,r2:.042,c:jacke},{a:[0,-.24,.012],b:[0,-.3,.02],r:.036,r2:.037,c:haut,k:.012},{a:[0,-.29,.02],b:[0,-.355,.03],r:.034,r2:.022,c:haut},{a:[.02,-.27,.03],b:[.03,-.31,.055],r:.014,c:haut,k:.015}],{zelle:.021,k:.02})
  const OS=forme([{a:[0,.02,0],b:[0,-.42,0],r:.088,r2:.062,c:hose}],{zelle:.032})
  const US=forme([{a:[0,0,0],b:[0,-.34,-.01],r:.063,r2:.05,c:hose},{a:[0,-.39,-.005],b:[0,-.3,-.01],r:.058,c:0x49382a,k:.015},{a:[0,-.43,-.01],b:[0,-.437,.13],r:.047,r2:.043,c:0x49382a,k:.03}],{zelle:.026,k:.03})
  for(const s of [-1,1]){
    const a=new G(),e=new G();a.position.set(s*.205,.5,0);rumpf.add(a);mesh(OA,stoff,a).castShadow=true;e.position.y=-.27;a.add(e);mesh(UA,stoff,e).castShadow=true
    arme.push({a,e,s})
    const b=new G(),k=new G();b.position.set(s*.092,.02,0);huefte.add(b);mesh(OS,stoff,b).castShadow=true;k.position.y=-.42;b.add(k);mesh(US,stoff,k).castShadow=true
    beine.push({b,k,s})
  }
  // Haltungen als Gelenkwinkel. Dazwischen wird weich übergeblendet.
  const H={
    steht:{y:.93,r:0,k:0,a:[.05,.1,-.15],b:[0,0]},
    sitzt:{y:.5,r:.17,k:-.05,a:[-.55,.1,-.95],b:[-1.45,1.35]},
    hockt:{y:.42,r:.5,k:-.2,a:[-.9,.1,-.6],b:[-1.9,2.2]},
    liegt:{y:.14,r:0,k:.1,a:[-.15,.25,-.7],b:[-.05,.1],x:-pi/2},
    zeigt:{y:.93,r:0,k:0,a:[-1.35,.1,-.1],b:[0,0]},
    traegt:{y:.93,r:-.06,k:0,a:[-.7,.12,-1.1],b:[0,0]}
  }
  let ist=JSON.parse(JSON.stringify(H.steht));ist.x=0
  const f={o,kopf,rumpf,sack,haltung:'steht',weg:0,tempo:0,spricht:0,schaut:null,arme,
    pose(t,dt,sofort){
      const z=H[f.haltung],q=sofort?1:1-Math.exp(-dt*5),l=(a,b)=>a+(b-a)*q
      ist.y=l(ist.y,z.y);ist.r=l(ist.r,z.r);ist.k=l(ist.k,z.k);ist.x=l(ist.x,z.x||0)
      ist.a=ist.a.map((v,i)=>l(v,z.a[i]));ist.b=ist.b.map((v,i)=>l(v,z.b[i]))
      const s=Math.min(1,f.tempo/1.4),lauf=Math.min(1,Math.max(0,(f.tempo-2)/2)),p=f.weg*(3.9-1.2*lauf)
      const atem=Math.sin(t*1.5+jacke%7)
      sack.visible=f.haltung!=='liegt'
      huefte.position.y=ist.y+Math.abs(Math.sin(p))*.035*s-.03*s;huefte.rotation.x=ist.x
      rumpf.rotation.x=ist.r+.012*atem+.05*s+.18*lauf;rumpf.rotation.y=.09*s*Math.sin(p)
      arme.forEach(({a,e,s:u},i)=>{
        // Beim Zeigen nur ein leicht angewinkelter Arm, der andere bleibt unten.
        const nur=f.haltung==='zeigt'&&i===0
        a.rotation.x=(nur?.05:ist.a[0])+(i?-1:1)*Math.sin(p)*(.5+.5*lauf)*s+.02*atem;a.rotation.z=u*ist.a[1]
        e.rotation.x=(nur?-.15:ist.a[2])-.35*s-.9*lauf
      })
      beine.forEach(({b,k},i)=>{const w=p+(i?pi:0);b.rotation.x=ist.b[0]+Math.sin(w)*(.48+.3*lauf)*s;k.rotation.x=ist.b[1]+Math.max(0,Math.cos(w))*(.7+.6*lauf)*s})
      // Kopf folgt dem Blickziel, aber nur so weit ein Hals das kann.
      let ky=.12*Math.sin(t*.5+jacke%5),kx=ist.k
      if(f.schaut){
        const v=o.worldToLocal(new T.Vector3(...f.schaut));v.y-=huefte.position.y+.75
        ky=Math.max(-1.1,Math.min(1.1,Math.atan2(v.x,v.z)));kx=Math.max(-.5,Math.min(.5,-Math.atan2(v.y,Math.hypot(v.x,v.z))))-ist.r
      }
      const kq=sofort?1:1-Math.exp(-dt*4);kopf.rotation.y+=(ky-kopf.rotation.y)*kq;kopf.rotation.x+=(kx-kopf.rotation.x)*kq
      const zu=(t*.31+(jacke%11)/11)%1>.965?.1:1;lid.forEach(e=>e.scale.y=f.haltung==='liegt'&&f.schlaeft?.12:zu)
      mund.scale.y=.22+f.spricht*(.45+.4*Math.sin(t*17)+.3*Math.sin(t*11.3))
    }}
  f.pose(0,0,true)
  return f
}

/* ---------- Deine Hände ---------- */
export function hand({jacke,links=false}){
  const o=new G(),h=haut
  const finger=[]
  for(let i=0;i<4;i++){const x=-.03+i*.02,l=[.038,.044,.042,.034][i]
    finger.push({a:[x,.012,-.045],b:[x,.02,-.045-l],r:.0115,c:h,k:.006},{a:[x,.02,-.045-l],b:[x+.002,-.012,-.06-l],r:.011,c:h,k:.006},{a:[x+.002,-.012,-.06-l],b:[x+.002,-.03,-.035-l],r:.0105,r2:.009,c:h,k:.006})}
  const g=forme([{a:[0,0,0],s:[.043,.021,.052],c:h},{a:[0,-.004,.05],b:[0,-.01,.1],r:.028,r2:.03,c:h},
    {a:[.034,-.004,.018],b:[.052,-.018,-.03],r:.0155,c:h},{a:[.052,-.018,-.03],b:[.034,-.032,-.062],r:.013,r2:.011,c:h},...finger,
    {a:[0,-.012,.105],b:[0,-.03,.36],r:.046,r2:.062,c:jacke,k:.008}],{zelle:.0085,k:.018})
  const m=mesh(g,stoff,o);if(!links){m.scale.x=-1;m.material=Object.assign(stoff.clone(),{side:T.DoubleSide})}
  return o
}
