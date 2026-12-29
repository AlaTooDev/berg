// Die Bergwelt: Gelände, Himmel, Gras, Wald, Lager, Hütte, Mast und Denkmal.
import * as T from './three.js'
import {schimmer,lichtfleck} from './figuren.js'
const pi=Math.PI,V=T.Vector3,C=T.Color
export const szene=new T.Scene(),kamera=new T.PerspectiveCamera(60,1,.05,600)
kamera.rotation.order='YXZ';szene.add(kamera)
let saat=71
const ketten=[]
const wuerfel=()=>(saat=saat*16807%2147483647)/2147483647
const stufe=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
const strecke=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],w=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return Math.hypot(x-a[0]-u*w,z-a[1]-v*w)}

// Alle wichtigen Orte an einer Stelle. x zeigt nach Osten, z nach Süden.
export const ORT={
  zelt:[-3.2,-2.6],zeltDreh:pi/4,feuer:[1.2,1.4],sitz:[-.62,.32],ben:[3.15,1.75],leo:[1.15,3.45],
  matteA:[6.2,-5.4],matteB:[9.7,-3.2],holz:[4.7,-5.6],rucksack:[-.9,-4.1],
  huette:[-33,-19],mast:[9,-66],denkmal:[36,-54],augen:[-12,12],schuetz:[-19,-10.5],brunnen:[-27.5,-13.5]
}
export const wanderweg=[[36,-49],[27,-24],[19,-8],[10.5,1.4],[4.7,5],[-.6,6.6],[-6,11.5],[-12,17]]
export const huettenweg=[[-6,-1],[-14,-6],[-24,-12],[-30.5,-16.2]]
export const gratweg=[[1,-8],[4,-24],[7,-44],[11,-60],[22,-60],[33,-51]]
const wege=[huettenweg,gratweg]
// Flachgelegene Mulden im Gras. Tagsüber wirken sie zufällig, am Ende erklären sie alles.
export const mulden=[[-7.2,2.4,.3],[-5.4,6.6,1.2],[4.6,6.8,2.2],[7.7,2.6,.7],[-7.8,-6.2,2.8],[2.4,-8.6,.2],[-1.6,8.9,1.8],[10.9,-6.6,2.5],[-10.6,-1.4,1.1],[5.3,10.4,.5]]

export function hoehe(x,z){
  const r=Math.hypot(x,z),frei=stufe(8,24,r)
  let h=.05*Math.sin(x*.9)*Math.cos(z*.8)+frei*(.75*Math.sin(x*.13+.6)*Math.cos(z*.11)+.4*Math.sin(x*.27-z*.19))
  h+=9.5*stufe(-13,-62,z)-13*stufe(-72,-125,z)   // Aufstieg zum Grat
  h-=26*stufe(24,125,z)                          // Hang ins Tal
  h+=1.6*stufe(-14,-40,x)-9*stufe(60,125,Math.abs(x))
  return h
}

/* ---------- Maler, Licht und Stimmungen ---------- */
export const maler=new T.WebGLRenderer({canvas:document.getElementById('welt'),antialias:true,powerPreference:'high-performance'})
maler.shadowMap.enabled=true;maler.shadowMap.type=T.PCFShadowMap;maler.shadowMap.autoUpdate=false
maler.toneMapping=T.ACESFilmicToneMapping
let guete=1
export function groesse(){
  const b=innerWidth,h=innerHeight
  kamera.aspect=b/h;kamera.fov=b>h?T.MathUtils.clamp(2*Math.atan(Math.tan(46*pi/180)/kamera.aspect)*180/pi,46,64):72
  kamera.updateProjectionMatrix()
  maler.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(1700000/(b*h)))*guete);maler.setSize(b,h,false)
}
addEventListener('resize',groesse)
export function setzeGuete(g){guete=g;groesse();halme.forEach(m=>m.geometry.instanceCount=Math.floor(m.geometry.attributes.ort.count*g**1.5))}

const sonne=new T.DirectionalLight(0xffffff,3),himmellicht=new T.HemisphereLight(0xffffff,0x888888,1)
sonne.castShadow=true;sonne.shadow.mapSize.set(1536,1536);sonne.shadow.bias=-.0006;sonne.shadow.normalBias=.035
Object.assign(sonne.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:130})
szene.add(sonne,sonne.target,himmellicht)
export const feuerlicht=new T.PointLight(0xff8a3a,0,22,1.7)
export const lampe=new T.SpotLight(0xffeccb,0,34,.36,.65,1.35)
szene.add(feuerlicht,lampe,lampe.target)
szene.fog=new T.FogExp2(0xffffff,.01)
// Jede Tageszeit ist ein vollständiger Satz Lichtwerte. Dazwischen wird gemischt.
const S=(o)=>{for(const k of ['sf','hf','bf','nf','zenit','rand'])o[k]=new C(o[k]);o.sr=new V(...o.sr).normalize();return o}
export const STIMMUNG={
  nachmittag:S({sr:[.5,.66,.52],sf:0xffe7b8,s:5.2,hf:0x9cc8ee,bf:0x7d8a44,h:2.5,nf:0xb9d2d6,n:.0072,zenit:0x2f7fc4,rand:0xcfe4e6,sterne:0,mond:0,wolken:.85,glut:1.1}),
  abend:S({sr:[-.72,.13,.56],sf:0xff8a45,s:3.6,hf:0x7f7bb5,bf:0x57412f,h:1.55,nf:0xb98a86,n:.0105,zenit:0x2c3a72,rand:0xf0a06a,sterne:.15,mond:0,wolken:.9,glut:1.9}),
  nacht:S({sr:[.36,.56,-.62],sf:0x9dbdf0,s:2.3,hf:0x5c7cb0,bf:0x22323c,h:1.15,nf:0x2c4864,n:.027,zenit:0x050d1c,rand:0x34567a,sterne:1,mond:1,wolken:.35,glut:.4}),
  dunst:S({sr:[.36,.56,-.62],sf:0x9dbdf0,s:1.7,hf:0x5c7cb0,bf:0x22323c,h:1.2,nf:0x3a566e,n:.05,zenit:0x0a1626,rand:0x31495f,sterne:.3,mond:.5,wolken:.6,glut:.3}),
  morgen:S({sr:[.62,.2,.55],sf:0xffc27c,s:4.6,hf:0xa9bfdf,bf:0x7c7a4a,h:2.1,nf:0xf0d3b2,n:.0115,zenit:0x4c86c0,rand:0xffd9a6,sterne:0,mond:0,wolken:.7,glut:2})
}
export const jetzt=S({...STIMMUNG.nachmittag,sr:[1,1,1]})
for(const k of ['sf','hf','bf','nf','zenit','rand'])jetzt[k]=STIMMUNG.nachmittag[k].clone()
let von=null,nach=STIMMUNG.nachmittag,mische=1,dauer=1
const kopie=o=>{const q={};for(const k in o)q[k]=o[k].clone?o[k].clone():o[k];return q}
export function stimmung(name,sekunden=0){von=kopie(jetzt);nach=STIMMUNG[name];dauer=sekunden;mische=sekunden?0:1;if(!sekunden)uebernimm(1)}
function uebernimm(t){for(const k in nach){const a=von?.[k]??nach[k],b=nach[k];if(b.isColor)jetzt[k].copy(a).lerp(b,t);else if(b.isVector3)jetzt[k].copy(a).lerp(b,t).normalize();else jetzt[k]=a+(b-a)*t}}

/* ---------- Himmel ---------- */
const himmel=new T.Mesh(new T.SphereGeometry(500,40,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{zeit:{value:0},zenit:{value:new C},rand:{value:new C},sonne:{value:new V},sf:{value:new C},sterne:{value:0},mond:{value:0},wolken:{value:0},glut:{value:1},hell:{value:1}},
  vertexShader:'varying vec3 r;void main(){r=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 r;uniform float zeit,sterne,mond,wolken,glut,hell;uniform vec3 zenit,rand,sonne,sf;
  float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
  void main(){vec3 d=normalize(r);float h=max(0.,d.y);
    vec3 c=mix(rand,zenit,pow(smoothstep(0.,.62,h),.72));
    float m=distance(d,sonne);
    c+=sf*glut*(.42*exp(-m*3.4)+.5*exp(-m*11.));
    if(sterne>.01){vec3 q=d*190.;vec3 i=floor(q);float s=fract(sin(dot(i,vec3(12.98,78.23,37.7)))*43758.5);vec3 f=fract(q)-.5;
      float g=smoothstep(.38,.0,length(f))*step(.9905,s);c+=sterne*g*smoothstep(.05,.35,h)*(.55+.45*sin(zeit*2.+s*900.))*vec3(.85,.92,1.)*(.4+1.2*fract(s*77.));
      float w=fb(d.xz*3.+vec2(d.y*4.,1.));c+=sterne*.05*smoothstep(.45,.75,w)*smoothstep(.2,.6,h)*vec3(.7,.8,1.);}
    if(mond>.5){c=mix(c,vec3(.95,.95,.88)*(.82+.25*fb(d.xy*26.)),(1.-smoothstep(.034,.037,m)));}
    else c=mix(c,sf*2.4,(1.-smoothstep(.03,.045,m))*(1.-mond));
    vec2 u=d.xz/(h+.16);float w=fb(u*1.15+vec2(zeit*.006,0.)),w2=fb(u*1.15+sonne.xz*.12+vec2(zeit*.006,0.));
    float dichte=smoothstep(.47,.72,w)*smoothstep(.02,.2,h)*wolken;
    vec3 wf=mix(rand*.85,rand*.55+sf*.62,clamp(.5+(w-w2)*4.5,0.,1.));
    c=mix(c,wf,dichte*.86);
    gl_FragColor=vec4(c*hell,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`}))
himmel.frustumCulled=false;himmel.renderOrder=-10;szene.add(himmel)

/* ---------- Sammler: viele kleine Bauteile in einem Zeichenaufruf ---------- */
export class Bau{
  constructor(){this.p=[];this.n=[];this.c=[]}
  dazu(g,m,farbe,streu=.12){
    g=g.index?g.toNonIndexed():g;const P=g.attributes.position,a=new V,b=new V,c=new V,u=new V,w=new V,k=new C
    for(let i=0;i<P.count;i+=3){
      a.fromBufferAttribute(P,i).applyMatrix4(m);b.fromBufferAttribute(P,i+1).applyMatrix4(m);c.fromBufferAttribute(P,i+2).applyMatrix4(m)
      u.subVectors(b,a);w.subVectors(c,a);u.cross(w).normalize();k.set(farbe).multiplyScalar(1-streu/2+streu*wuerfel())
      for(const q of [a,b,c]){this.p.push(q.x,q.y,q.z);this.n.push(u.x,u.y,u.z);this.c.push(k.r,k.g,k.b)}
    }return this
  }
  kiste(x,y,z,a,b,c,f,dy=0,dx=0,dz=0){return this.dazu(new T.BoxGeometry(a,b,c),new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(dx,dy,dz)),new V(1,1,1)),f)}
  stab(a,b,r,f,r2=r,e=7){a=new V(...a);b=new V(...b);const d=b.clone().sub(a),l=d.length();return this.dazu(new T.CylinderGeometry(r2,r,l,e),new T.Matrix4().compose(a.add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()),new V(1,1,1)),f)}
  stein(x,y,z,s,f,q=.7){return this.dazu(new T.IcosahedronGeometry(1,1),new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(wuerfel()*3,wuerfel()*6,0)),new V(s*(.8+.5*wuerfel()),s*q,s)),f,.22)}
  fertig(mat=BAUSTOFF,schatten=true){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3));const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=schatten;return m}
}
export const BAUSTOFF=new T.MeshLambertMaterial({vertexColors:true})

/* ---------- Karte: Höhe, Graslänge, Trockenheit und fester Schatten ---------- */
const KG=512,KW=170,karte=new Uint16Array(KG*KG*4),halb=T.DataUtils.toHalfFloat
const baeume=[]
function platzFrei(x,z){
  if(Math.hypot(x,z)<17)return false
  for(const w of [...wege,wanderweg])for(let i=1;i<w.length;i++)if(strecke(x,z,w[i-1],w[i])<4.6)return false
  for(const [o,r] of [[ORT.huette,8.5],[ORT.mast,9],[ORT.denkmal,10],[ORT.augen,8],[ORT.schuetz,6],[ORT.brunnen,4]])if(Math.hypot(x-o[0],z-o[1])<r)return false
  // Blickachse vom Lager zum Mast bleibt offen.
  if(strecke(x,z,[0,-10],ORT.mast)<7)return false
  return !(z>18&&Math.abs(x)<26)
}
for(let i=0;i<1500&&baeume.length<250;i++){
  const a=wuerfel()*2*pi,r=17+wuerfel()**.8*76,x=Math.sin(a)*r,z=Math.cos(a)*r
  // Fichten wachsen in Gruppen. Oben am Grat werden sie seltener und kleiner.
  if(!platzFrei(x,z)||Math.sin(x*.12+2)*Math.sin(z*.1+1)<-.05+wuerfel()*.3-.2||wuerfel()<stufe(-30,-66,z)*.88)continue
  if(baeume.some(b=>Math.hypot(b[0]-x,b[1]-z)<2.1))continue
  baeume.push([x,z,(4.5+wuerfel()**1.5*8.5)*(1-.5*stufe(-30,-66,z)),wuerfel()*6.28])
}
export const staemme=baeume.map(b=>[b[0],b[1],.35])
staemme.push([...ORT.matteA,.3],[...ORT.matteB,.3])
const rausch=(x,z)=>.5+.25*Math.sin(x*.7+1.3*Math.sin(z*.4))+.25*Math.sin(z*.9+Math.sin(x*.5)*1.7)
{
  const sa=Math.sin(ORT.zeltDreh),ca=Math.cos(ORT.zeltDreh),sr=STIMMUNG.nachmittag.sr
  for(let j=0;j<KG;j++)for(let i=0;i<KG;i++){
    const x=((i+.5)/KG-.5)*KW,z=((j+.5)/KG-.5)*KW,dx=x-ORT.zelt[0],dz=z-ORT.zelt[1]
    const u=dx*ca-dz*sa,w=dx*sa+dz*ca
    let l=.62+.5*rausch(x*.6,z*.6),t=rausch(x*.23+3,z*.21),s=1
    if(Math.abs(u)<1.32&&Math.abs(w)<1.5)l=0
    const f=Math.hypot(x-ORT.feuer[0],z-ORT.feuer[1]);l*=stufe(.85,2.3,f)*.82+.18*stufe(.8,.95,f);t+=.5*(1-stufe(.8,2.1,f))
    if(Math.hypot(x,z)<12){for(const [a,b,g] of mulden){const p=x-a,q=z-b,cu=Math.cos(g),su=Math.sin(g),e=Math.hypot((p*cu+q*su)/1.25,(q*cu-p*su)/.8);l*=.24+.76*stufe(.75,1.15,e);t+=.35*(1-stufe(.7,1.1,e))}}
    for(const p of wege)for(let k=1;k<p.length;k++){const d=strecke(x,z,p[k-1],p[k])+.25*Math.sin(x*1.1+z*.8);l*=.2+.8*stufe(.35,1.25,d);t+=.55*(1-stufe(.2,1.1,d))}
    if(Math.hypot(x-ORT.huette[0],z-ORT.huette[1])<4.2)l=0
    l*=1-.45*stufe(-34,-64,z)
    for(const o of [ORT.mast,ORT.denkmal])l*=stufe(2.2,5,Math.hypot(x-o[0],z-o[1]))
    karte.set([halb(hoehe(x,z)),halb(Math.max(0,l)),halb(Math.min(1.3,t)),halb(s)],(j*KG+i)*4)
  }
  // Weiche Baumschatten für das Gras, in Richtung der Nachmittagssonne.
  for(const [x,z,h] of [...baeume,[...ORT.matteA,11],[...ORT.matteB,12]]){
    const cx=x-sr.x/sr.y*h*.32,cz=z-sr.z/sr.y*h*.32,r=h*.3
    for(let j=Math.floor(((cz-r)/KW+.5)*KG);j<((cz+r)/KW+.5)*KG;j++)for(let i=Math.floor(((cx-r)/KW+.5)*KG);i<((cx+r)/KW+.5)*KG;i++){
      if(i<0||j<0||i>=KG||j>=KG)continue
      const d=Math.hypot(((i+.5)/KG-.5)*KW-cx,((j+.5)/KG-.5)*KW-cz)/r,q=(j*KG+i)*4+3
      karte[q]=halb(Math.min(T.DataUtils.fromHalfFloat(karte[q]),.34+.66*stufe(.45,1,d)))
    }
  }
}
const kartenbild=new T.DataTexture(karte,KG,KG,T.RGBAFormat,T.HalfFloatType);kartenbild.minFilter=kartenbild.magFilter=T.LinearFilter;kartenbild.needsUpdate=true
export function graslaenge(x,z){const i=Math.floor((x/KW+.5)*KG),j=Math.floor((z/KW+.5)*KG);return i<0||j<0||i>=KG||j>=KG?.5:T.DataUtils.fromHalfFloat(karte[(j*KG+i)*4+1])}

/* ---------- Boden ---------- */
{
  const n=190,g=new T.PlaneGeometry(260,260,n,n);g.rotateX(-pi/2)
  const p=g.attributes.position,f=new Float32Array(p.count*3),gras=new C(0x5d7a2c),erde=new C(0x7a6440),trocken=new C(0x93923f),fels=new C(0x8f8c80),c=new C
  // In der Mitte engere Maschen: Punkte zum Lager hin zusammenziehen.
  for(let i=0;i<p.count;i++){
    let x=p.getX(i)/130,z=p.getZ(i)/130;x=Math.sign(x)*Math.abs(x)**1.7*130;z=Math.sign(z)*Math.abs(z)**1.7*130
    p.setXYZ(i,x,hoehe(x,z)-.015,z)
    const l=graslaenge(x,z),r=rausch(x*.23+3,z*.21)
    c.copy(gras).lerp(trocken,r*.45).lerp(erde,Math.max(0,.5-l)*1.35).lerp(fels,stufe(-46,-70,z)*.35*rausch(x,z)).multiplyScalar(.72+.3*rausch(x*2,z*2))
    c.toArray(f,i*3)
  }
  g.setAttribute('color',new T.BufferAttribute(f,3));g.computeVertexNormals()
  const q=document.createElement('canvas');q.width=q.height=128;const x=q.getContext('2d');x.fillStyle='#ddd';x.fillRect(0,0,128,128)
  for(let i=0;i<2600;i++){x.fillStyle=`rgba(${wuerfel()<.5?'255,255,240':'60,55,30'},${.05+wuerfel()*.17})`;x.fillRect(wuerfel()*128,wuerfel()*128,1+wuerfel()*2,1+wuerfel()*4)}
  const m=new T.CanvasTexture(q);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(150,150);m.colorSpace=T.SRGBColorSpace
  // Kacheln anhand der Weltposition, sonst würden sie in der verdichteten Mitte schrumpfen.
  const uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/260,p.getZ(i)/260)
  const boden=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,map:m}));boden.receiveShadow=true;szene.add(boden)
}

/* ---------- Gras, Rispen und Blumen in einem gemeinsamen Wind ---------- */
const GU={karte:{value:kartenbild},zeit:{value:0},auge:{value:new V},sr:{value:sonne.position},sf:{value:new C},hf:{value:new C},bf:{value:new C},nf:{value:new C},n:{value:.01},
  feuer:{value:new T.Vector4(ORT.feuer[0],.5,ORT.feuer[1],0)},lp:{value:new V},lr:{value:new V},lf:{value:new C},stoer:{value:Array.from({length:8},()=>new T.Vector4(0,0,0,0))},boe:{value:1},schatten:{value:1},grau:{value:0}}
function wiese(form,anzahl,kachel,{hoch=.5,breit=1,streu=.5,luecke=0,farben=null,mindest=.0,innen=0}){
  const g=new T.InstancedBufferGeometry();for(const k in form.attributes)g.setAttribute(k,form.attributes[k]);if(form.index)g.setIndex(form.index)
  const o=new Float32Array(anzahl*4),f=new Float32Array(anzahl*3),c=new C
  for(let i=0;i<anzahl;i++){
    let x=wuerfel(),z=wuerfel()
    if(luecke){const s=Math.floor(wuerfel()*luecke);x=(Math.sin(s*12.9)*43758.5%1+1)%1+(wuerfel()-.5)*.09;z=(Math.sin(s*78.2)*43758.5%1+1)%1+(wuerfel()-.5)*.09}
    o.set([x*kachel,z*kachel,wuerfel()*6.283,(1-streu)+streu*2*wuerfel()**1.4],i*4)
    if(farben){c.set(farben[Math.floor(wuerfel()*farben.length)]);c.toArray(f,i*3)}else f.fill(1,i*3,i*3+3)
  }
  g.setAttribute('ort',new T.InstancedBufferAttribute(o,4));g.setAttribute('ton',new T.InstancedBufferAttribute(f,3));g.instanceCount=anzahl
  const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...GU,kachel:{value:kachel},hoch:{value:hoch},breit:{value:breit},mindest:{value:mindest},innen:{value:innen}},
    vertexShader:`attribute vec4 ort;attribute vec3 ton;attribute vec3 color;uniform sampler2D karte;uniform vec3 auge,lp,lr,lf,sr,sf,hf,bf;uniform vec4 feuer,stoer[8];uniform float innen,zeit,kachel,hoch,breit,boe,mindest,schatten,grau;
    varying vec3 vF;varying float vD;
    void main(){
      vec2 w=ort.xy+kachel*floor((auge.xz-ort.xy)/kachel+.5);
      vec4 k=texture2D(karte,w/${KW}.+.5);float ab=distance(w,auge.xz),rand=(1.-smoothstep(kachel*.36,kachel*.49,ab))*smoothstep(innen*.6,innen+.01,ab);
      float len=k.g<mindest?0.:k.g*ort.w*rand;
      float cs=cos(ort.z),sn=sin(ort.z);vec3 p=position;p.xz*=breit*(.55+.45*min(1.,k.g))*step(.02,len);p.xz=mat2(cs,sn,-sn,cs)*p.xz;
      float y=position.y,h=y*hoch*len,q=y*y;
      // Böen ziehen als sichtbare Wellen über die Wiese.
      float b=sin(dot(w,vec2(.21,.15))-zeit*1.25+sin(w.y*.13)*1.4);b=.35+.65*smoothstep(-.3,1.,b);
      vec2 wind=vec2(.8,.45)*b*boe*(.24+.09*sin(zeit*3.1+ort.z*3.+w.x*2.));
      vec2 biege=wind+vec2(cs,sn)*.16;float platt=1.;
      for(int i=0;i<8;i++){vec2 d=w-stoer[i].xy;float r=length(d),s=stoer[i].z;if(s>.01){float z=1.-smoothstep(s*.35,s,r);biege+=normalize(d+.001)*z*1.1;platt=min(platt,1.-z*stoer[i].w);}}
      p.y=h*platt*(1.-.18*dot(biege,biege)*y);p.xz+=biege*q*hoch*len;
      vec3 W=vec3(w.x+p.x,k.r+p.y-.02,w.y+p.z);
      vec3 grund=mix(vec3(.105,.2,.028),vec3(.3,.29,.075),clamp(k.b*.75+.18*sin(ort.z*5.),0.,1.));
      vec3 a=ton.r+ton.g+ton.b>2.99?grund*color*(.42+.85*y)*(.8+.35*fract(ort.z*7.3)):mix(grund*.8,ton,color.r)*mix(1.,.75+.3*y,color.r);
      float schat=mix(1.,k.a,schatten);
      // Gegen die Sonne leuchten die Halme durch.
      vec3 blick=normalize(W-auge);float durch=pow(max(0.,dot(blick,sr)),4.)*y;
      vec3 li=sf*schat*(.42+.4*max(0.,sr.y)+1.5*durch)+mix(bf,hf,.35+.6*y);
      vec3 fd=feuer.xyz-W;fd.y+=.3;float fr=length(fd);li+=vec3(1.,.42,.13)*feuer.w*.72/(1.+pow(fr,1.7))*(1.-smoothstep(14.,22.,fr));
      vec3 ld=W-lp;float lr2=length(ld),kegel=smoothstep(.93,.985,dot(ld/lr2,lr));li+=lf*kegel*.8/pow(max(1.2,lr2),1.35)*(1.-smoothstep(24.,34.,lr2));
      vF=a*li*.3183;vF=mix(vF,vec3(dot(vF,vec3(.25,.6,.15)))*vec3(.72,.95,1.18),grau);vec4 mv=viewMatrix*vec4(W,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader:`varying vec3 vF;varying float vD;uniform vec3 nf;uniform float n;void main(){float f=1.-exp(-n*n*vD*vD);gl_FragColor=vec4(mix(vF,nf,f),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`}))
  m.frustumCulled=false;szene.add(m);return m
}
const formAus=(p,c,i)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));if(i)g.setIndex(i);return g}
function halm(teile,b){const p=[],c=[],i=[];for(let j=0;j<=teile;j++){const y=j/teile,w=b*(1-y**1.6);if(j<teile){p.push(-w,y,0,w,y,0);c.push(1,1,1,1,1,1)}else{p.push(0,y,0);c.push(1.2,1.2,1)}}for(let j=0;j<teile-1;j++){const a=j*2;i.push(a,a+1,a+2,a+1,a+3,a+2)}const a=(teile-1)*2;i.push(a,a+1,a+2);return formAus(p,c,i)}
function bueschel(n,b){const p=[],c=[];for(let k=0;k<n;k++){const a=k*2.4,r=.13*Math.sqrt(k),x=Math.cos(a)*r,z=Math.sin(a)*r,h=.65+.35*((k*37%10)/10),dx=Math.cos(a*1.7)*b,dz=Math.sin(a*1.7)*b;p.push(x-dx,0,z-dz,x+dx,0,z+dz,x+dx*2.5,h,z+dz*2);c.push(1,1,1,1,1,1,1.15,1.15,1)}return formAus(p,c)}
export const halme=[wiese(halm(4,.0125),30000,19,{hoch:.36,streu:.55}),wiese(bueschel(7,.014),15000,64,{hoch:.42,breit:1.6,streu:.45,innen:4}),wiese(bueschel(4,.05),12000,150,{hoch:.5,breit:2.6,streu:.4,innen:18})]
// Rispen: ein langer Stiel mit kleinen Ährchen.
{const p=[],c=[];const s=(a,b,d,e,f,g,h,i,j,v)=>{p.push(a,b,d,e,f,g,h,i,j);for(let q=0;q<3;q++)c.push(v,v,v)};s(-.004,0,0,.004,0,0,0,1,0,.55)
 for(let k=0;k<11;k++){const y=.62+k*.035,a=k*2.4,r=.05*(1-k/14);s(0,y,0,Math.cos(a)*r,y+.035,Math.sin(a)*r,Math.cos(a+.5)*r*.7,y+.075,Math.sin(a+.5)*r*.7,1)}
 wiese(formAus(p,c),1500,22,{hoch:.72,streu:.3,luecke:60,farben:[0xb59a5a,0xa88a66,0x9a7a8a,0xc2b070],mindest:.4})}
// Blumen: Margerite, Hahnenfuß, Glockenblume, Klee.
{const p=[],c=[];p.push(-.005,0,0,.005,0,0,0,1,0);c.push(0,0,0,0,0,0,0,0,0);for(let k=0;k<7;k++){const a=k*2*pi/7,b=a+.62,r=.036;p.push(0,.985,0,Math.cos(a)*r,1.03,Math.sin(a)*r,Math.cos(b)*r,1.03,Math.sin(b)*r);c.push(.75,.75,.75,1,1,1,1,1,1)}
 wiese(formAus(p,c),1300,26,{hoch:.42,streu:.35,luecke:42,farben:[0xfff8ec,0xffd42e,0xffd42e,0x8a7be0,0xe08ab4,0xfff8ec],mindest:.35})}

/* ---------- Fichten ---------- */
const nadelstoff=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),wehen={value:0}
nadelstoff.onBeforeCompile=s=>{
  s.uniforms.zeit=wehen
  s.vertexShader='uniform float zeit;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
  #ifdef USE_INSTANCING
  float ph=instanceMatrix[3].x*.4+instanceMatrix[3].z*.3;transformed.xz+=vec2(.8,.5)*.02*position.y*position.y*sin(zeit*.9+ph)+.012*length(position.xz)*sin(zeit*2.6+position.y*9.+ph);
  #endif`)
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
}
function fichte(lagen,aeste,fein,ab=.1){
  const p=[],n=[],c=[],k=new C,dreh=(a,x,z)=>[x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)]
  const tri=(P,Q,R,a,hell)=>{for(const v of [P,Q,R]){const [x,z]=dreh(a,v[0],v[2]);p.push(x,v[1],z);const l=Math.hypot(x,z)||1;n.push(x/l*.75,.66,z/l*.75);const t=Math.min(1,Math.hypot(v[0],v[2])/.24);k.setRGB(.022+.05*t*hell,.062+.12*t*hell,.04+.035*t*hell);c.push(k.r,k.g,k.b)}}
  for(let i=0;i<6;i++){const a=i*pi/3,b=a+pi/3,q=(w,r,y)=>[Math.cos(w)*r,y,Math.sin(w)*r],A=q(a,.02,0),B=q(b,.02,0),D=q(a,.003,.95),E=q(b,.003,.95);for(const t of [[A,D,B],[B,D,E]])for(const v of t){p.push(...v);n.push(v[0]*50,0,v[2]*50);c.push(.13,.085,.055)}}
  for(let l=0;l<lagen;l++){const u=l/lagen,y=ab+(.97-ab)*u,r=.225*(1-u)**.86+.012
    for(let i=0;i<aeste;i++){
      const a=(i+l*.37)*2*pi/aeste+wuerfel()*.35,L=r*(.78+.44*wuerfel()),yy=y+wuerfel()*.03,w=L*.36,h=.75+.5*wuerfel()
      const kn=(t)=>[L*t,yy-L*.42*t*t+L*.1*t,0]
      if(!fein){tri([0,yy+.035,0],[L*.8,yy-L*.3,-w],[L,yy-L*.34,0],a,h);tri([0,yy+.035,0],[L,yy-L*.34,0],[L*.8,yy-L*.3,w],a,h);continue}
      for(let s=0;s<fein;s++){const t=(s+.15)/fein,e=(s+1.1)/fein,K=kn(t),M=kn(Math.min(1.04,e)),br=w*(1.05-t*.75)
        for(const v of [-1,1])tri(K,M,[K[0]+(M[0]-K[0])*.95+.012,K[1]-br*.42,v*br],a,h)}
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g
}
{
  const nah=[...baeume.filter(b=>Math.hypot(b[0],b[1])<36),],fern=baeume.filter(b=>Math.hypot(b[0],b[1])>=36),m=new T.Object3D
  const setze=(liste,g,schatten)=>{const o=new T.InstancedMesh(g,nadelstoff,liste.length);liste.forEach(([x,z,h,d],i)=>{m.position.set(x,hoehe(x,z)-.1,z);m.rotation.set(0,d,0);const b=h*(.9+.25*Math.sin(d*9));m.scale.set(b,h,b);m.updateMatrix();o.setMatrixAt(i,m.matrix)});o.castShadow=schatten;o.frustumCulled=false;szene.add(o)}
  setze(nah,fichte(19,9,4),true);setze([[...ORT.matteA,11.5,.4],[...ORT.matteB,13,2]],fichte(17,9,4,.27),true);setze(fern,fichte(13,7,0),false)
}

/* ---------- Felsen und ferne Berge ---------- */
{
  const b=new Bau()
  for(let i=0;i<150;i++){const a=wuerfel()*170-85,z=wuerfel()*130-88;if(Math.hypot(a,z)<13||Math.hypot(a-ORT.huette[0],z-ORT.huette[1])<6||wuerfel()>.25+.75*stufe(-20,-60,z))continue;const s=.1+wuerfel()**4*.75;b.stein(a,hoehe(a,z)+s*.12,z,s,[0x9a968a,0x84847c,0xaaa491][i%3])}
  szene.add(b.fertig())
  // Drei gestaffelte Bergketten. Jede ist etwas heller und dunstiger.
  for(let j=0;j<4;j++){
    const r=165+j*75,p=[],c=[],nn=[],i2=[];let h0=0
    for(let i=0;i<=240;i++){const a=i/240*2*pi,q=a*3
      let h=r*(.045+.03*j)*(.75+.5*Math.sin(q+j*2.1)+.35*Math.sin(q*2.7+j)+.22*Math.sin(q*6.1+j*3)+.1*Math.sin(q*14.3)+.05*Math.sin(q*31+j))
      h=Math.max(2,h)*(j<1?.5+.5*stufe(-.2,.8,-Math.cos(a)):1)
      p.push(Math.sin(a)*r,h-20,Math.cos(a)*r,Math.sin(a)*r,-70,Math.cos(a)*r);nn.push(-Math.sin(a),.4,-Math.cos(a),-Math.sin(a),.1,-Math.cos(a))
      const hang=stufe(-.03,.05,(h-h0)/r)*.16+.84,schnee=j===3&&h>r*.17?1.7:1;for(let k=0;k<2;k++)c.push(.2*hang*schnee,.27*hang*schnee,.27*hang*schnee);h0=h
      if(i<240)i2.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i2)
    const u={nf:GU.nf,rand:himmel.material.uniforms.rand,hell:himmel.material.uniforms.hell,licht:{value:new C},t:{value:.38+.14*j}};ketten.push(u)
    const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:'attribute vec3 color;varying vec3 f;varying float y;void main(){f=color;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 f;varying float y;uniform vec3 rand,licht;uniform float t,hell;void main(){gl_FragColor=vec4(mix(f*licht,rand*hell,clamp(t+.45*(1.-smoothstep(-25.,8.,y)),0.,1.)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}))
    m.frustumCulled=false;m.renderOrder=-5+(-j);szene.add(m)
  }
}

/* ---------- Lichter im Tal: Sicherheit, aber unerreichbar ---------- */
const tal=(()=>{const p=[],c=[],k=new C;for(let i=0;i<260;i++){const o=Math.floor(wuerfel()*6),a=(o-2.5)*.28+(wuerfel()-.5)*.16,r=128+o%3*9+wuerfel()*14;p.push(Math.sin(a)*r,-15+wuerfel()*5,Math.cos(a)*r);k.set([0xffb257,0xffd9a0,0xfff1d6][i%3]).multiplyScalar(.5+wuerfel());c.push(k.r,k.g,k.b)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  const m=new T.Points(g,new T.PointsMaterial({size:1.7,map:lichtfleck(),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));szene.add(m);return m})()

/* ---------- Ein Bild weiter ---------- */
let blendung=1
// Augen gewöhnen sich an die Dunkelheit: hell=1 heißt gut angepasst, klein heißt geblendet.
export function anpassung(v){blendung=v}
let schattenZaehler=0
export function weltbild(t,dt,{feuer=0,lampenF=0,boe=1,stoerer=[]}={}){
  if(mische<1){mische=Math.min(1,mische+dt/dauer);uebernimm(mische*mische*(3-2*mische))}
  const j=jetzt,h=blendung
  sonne.position.copy(kamera.position).addScaledVector(j.sr,60);sonne.target.position.copy(kamera.position);sonne.target.updateMatrixWorld()
  sonne.color.copy(j.sf);sonne.intensity=j.s*h;himmellicht.color.copy(j.hf);himmellicht.groundColor.copy(j.bf);himmellicht.intensity=j.h*h
  szene.fog.color.copy(j.nf).multiplyScalar(h);szene.fog.density=j.n
  const u=himmel.material.uniforms;u.zeit.value=t;u.zenit.value.copy(j.zenit);u.rand.value.copy(j.rand);u.sonne.value.copy(j.sr);u.sf.value.copy(j.sf);u.sterne.value=j.sterne;u.mond.value=j.mond;u.wolken.value=j.wolken;u.glut.value=j.glut;u.hell.value=h
  himmel.position.copy(kamera.position)
  for(const k of ketten)k.licht.value.copy(j.sf).multiplyScalar(j.s*.3*h).add(szene.fog.color)
  GU.zeit.value=wehen.value=t;GU.auge.value.copy(kamera.position);GU.sr.value=j.sr;GU.sf.value.copy(j.sf).multiplyScalar(sonne.intensity);GU.hf.value.copy(j.hf).multiplyScalar(himmellicht.intensity);GU.bf.value.copy(j.bf).multiplyScalar(himmellicht.intensity)
  GU.nf.value.copy(szene.fog.color);GU.n.value=j.n;GU.feuer.value.w=feuer;GU.boe.value=boe;GU.grau.value=j.mond*.62*(1-Math.min(.6,lampenF*.01));GU.schatten.value=1-j.mond*.6
  lampe.intensity=lampenF;GU.lp.value.copy(lampe.position);GU.lr.value.copy(lampe.target.position).sub(lampe.position).normalize();GU.lf.value.copy(lampe.color).multiplyScalar(lampenF)
  GU.stoer.value.forEach((v,i)=>{const s=stoerer[i];s?v.set(s[0],s[1],s[2],s[3]):v.set(0,0,0,0)})
  tal.visible=j.sterne>.2;tal.material.opacity=Math.min(1,j.sterne)*h
  if(++schattenZaehler%3===0)maler.shadowMap.needsUpdate=true
  maler.render(szene,kamera)
}
groesse()
