// Die Bergwelt: Gelände, Himmel, Gras, Wald, Lager, Hütte, Mast und Denkmal.
import * as T from './three.js'
import {schimmer,lichtfleck} from './figuren.js'
import {wolken} from './wolken.js'
import {filmlook} from './look.js'
import {waldstoffe,nadelbaum,laubbaum,strauch,wehen} from './wald.js'
const pi=Math.PI,V=T.Vector3,C=T.Color
export const szene=new T.Scene(),kamera=new T.PerspectiveCamera(60,1,.05,600)
kamera.rotation.order='YXZ';szene.add(kamera)
let saat=71
const ketten=[]
const wuerfel=()=>(saat=saat*16807%2147483647)/2147483647
const stufe=(a,b,v)=>{v=Math.max(0,Math.min(1,(v-a)/(b-a)));return v*v*(3-2*v)}
const strecke=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],w=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return Math.hypot(x-a[0]-u*w,z-a[1]-v*w)}

// Der kleine Bergsee und sein Abfluss ins Tal.
export const SEE={x:25,z:9,r:6.4},bach=[[26.5,14],[27.5,19],[26,24],[29,31],[27,42],[33,58],[31,80]]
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

const SEEHOEHE=-.35,ufer=(x,z)=>{const a=x-SEE.x,b=(z-SEE.z)*1.18,w=Math.atan2(b,a);return Math.hypot(a,b)+.5*Math.sin(w*3+1)+.3*Math.sin(w*5)-SEE.r}
const bachweit=(x,z)=>{let b=9;if(z>12&&x>18&&x<42)for(let i=1;i<bach.length;i++)b=Math.min(b,strecke(x,z,bach[i-1],bach[i]));return b}
export function hoehe(x,z){
  const r=Math.hypot(x,z),frei=stufe(8,24,r)
  let h=.05*Math.sin(x*.9)*Math.cos(z*.8)+frei*(.75*Math.sin(x*.13+.6)*Math.cos(z*.11)+.4*Math.sin(x*.27-z*.19))
  const weit=stufe(20,38,r);h+=weit*(1.5*Math.sin(x*.061+1.1)*Math.sin(z*.073+.4)+.55*Math.sin(x*.17+z*.06)*Math.sin(z*.15-x*.05))
  h+=9.5*stufe(-13,-62,z)-13*stufe(-72,-125,z)   // Aufstieg zum Grat
  h-=26*stufe(24,125,z)                          // Hang ins Tal
  h+=1.6*stufe(-14,-40,x)-9*stufe(60,125,Math.abs(x))
  if(x>10&&z>-6&&x<40){const u=ufer(x,z);if(u<7){h+=(SEEHOEHE+.32-h)*stufe(7,.4,u);h-=1.3*stufe(.6,-2.6,u)}h-=.42*stufe(1.7,.35,bachweit(x,z))}
  return h
}

/* ---------- Maler, Licht und Stimmungen ---------- */
export const maler=new T.WebGLRenderer({canvas:document.getElementById('welt'),antialias:false,powerPreference:'high-performance'})
maler.shadowMap.enabled=true;maler.shadowMap.type=T.PCFShadowMap;maler.shadowMap.autoUpdate=false
maler.toneMapping=T.ACESFilmicToneMapping;maler.info.autoReset=false
let guete=1,film=null
export function groesse(){
  const b=innerWidth,h=innerHeight
  kamera.aspect=b/h;kamera.fov=b>h?T.MathUtils.clamp(2*Math.atan(Math.tan(46*pi/180)/kamera.aspect)*180/pi,46,64):72
  kamera.updateProjectionMatrix()
  maler.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(1700000/(b*h)))*guete);maler.setSize(b,h,false);film?.groesse()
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
  nachmittag:S({sr:[.5,.62,.52],sf:0xffe2ab,s:5.4,hf:0x8fc0f0,bf:0x5f7a34,h:2,nf:0xa9cbe4,n:.0068,zenit:0x1a5cb8,rand:0xa9d0ee,sterne:0,mond:0,wolken:1,glut:.9}),
  abend:S({sr:[-.72,.13,.56],sf:0xff8e52,s:3.1,hf:0x6a80c0,bf:0x33282c,h:1.5,nf:0x96606a,n:.009,zenit:0x1d2a5c,rand:0xe88a5c,sterne:.12,mond:0,wolken:1,glut:1.2}),
  nacht:S({sr:[.36,.56,-.62],sf:0x92b2f2,s:2.7,hf:0x4f72bc,bf:0x1a2a4a,h:2,nf:0x1a3668,n:.023,zenit:0x030a24,rand:0x1b4080,sterne:1,mond:1,wolken:.42,glut:.35}),
  dunst:S({sr:[.36,.56,-.62],sf:0x8fb2ee,s:1.6,hf:0x4a6cb0,bf:0x16233a,h:1.2,nf:0x264470,n:.05,zenit:0x061026,rand:0x25457a,sterne:.3,mond:.5,wolken:.5,glut:.3}),
  morgen:S({sr:[.62,.2,.55],sf:0xffb878,s:4.7,hf:0xb0b4d6,bf:0x6a6638,h:1.7,nf:0xf0c096,n:.0115,zenit:0x5f8cc4,rand:0xffc795,sterne:0,mond:0,wolken:1,glut:1.9})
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
    if(wolken>.01&&h>.12){vec2 u=d.xz/(h+.3);u=vec2(u.x*.8+u.y*.6,u.y*.8-u.x*.6);float w=fb(vec2(u.x*1.1,u.y*4.6+fb(u*1.7)*1.6)+vec2(zeit*.004,0.));
      c=mix(c,rand*.6+sf*.4,smoothstep(.5,.85,w)*smoothstep(.12,.4,h)*.3*wolken*(1.-mond*.8));}
    gl_FragColor=vec4(c*hell,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`}))
himmel.frustumCulled=false;himmel.renderOrder=-10;szene.add(himmel);himmel.add(wolken(himmel.material.uniforms,wuerfel))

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
export const FELSEN=[[-17,14,1.5],[17.5,-20,1.9],[-9,-27,1.4],[33,-3,2.2],[-38,2,1.8],[13,-38,1.6],[-24,-36,2.3],[19,22,1.3],[42,-30,2.6]]
const baeume=[]
function platzFrei(x,z){
  if(Math.hypot(x,z)<17)return false
  for(const w of [...wege,wanderweg])for(let i=1;i<w.length;i++)if(strecke(x,z,w[i-1],w[i])<4.6)return false
  for(const [o,r] of [[ORT.huette,8.5],[ORT.mast,9],[ORT.denkmal,10],[ORT.augen,8],[ORT.schuetz,6],[ORT.brunnen,4],[[SEE.x,SEE.z],9.5],[[27,20],4],[[27,27],4],...FELSEN.map(f=>[f,f[2]+2])])if(Math.hypot(x-o[0],z-o[1])<r)return false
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
// Jeder Baum bekommt eine Art: Fichte, breite Fichte, Jungbaum, Lärche, toter Baum oder Bergahorn. Nachbarn ähneln sich, Ausreißer gibt es überall.
for(const b of baeume){const g=.5+.5*Math.sin(b[0]*.09+1.7)*Math.sin(b[1]*.11+.6),w=wuerfel(),grat=b[1]<-40;b[4]=w<.07?'tot':grat?(w<.55?'jung':'fichte'):g>.68&&w<.75?'ahorn':g<.3&&w<.6?'laerche':w<.2?'jung':w<.55?'breit':'fichte'
  if(b[4]==='jung')b[2]=1.3+wuerfel()*2.3;if(b[4]==='ahorn')b[2]=Math.min(9.5,b[2]*.95+1.5);if(b[4]==='tot')b[2]*=.8}
// Vor dem Denkmal bleibt es frei, dort steht ihr nachts Rücken an Rücken.
for(let i=baeume.length-1;i>=0;i--)if(Math.hypot(baeume[i][0]-35,baeume[i][1]+38)<11)baeume.splice(i,1)
export const staemme=baeume.map(b=>[b[0],b[1],b[4]==='jung'?.12:.35])
for(const [x,z,s] of FELSEN)staemme.push([x,z,s*.85])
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
    l*=1-.45*stufe(-34,-64,z);const nass=Math.min(ufer(x,z)-.1,bachweit(x,z)-.55);l*=stufe(0,.9,nass);if(nass<2.4)l*=1+.5*stufe(2.4,.9,nass)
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
  const n=220,g=new T.PlaneGeometry(260,260,n,n);g.rotateX(-pi/2)
  const p=g.attributes.position,f=new Float32Array(p.count*3),gras=new C(0x5d7a2c),erde=new C(0x8a5c3c),moos=new C(0x2f5a2c),trocken=new C(0x93923f),fels=new C(0x8f8c80),c=new C
  // In der Mitte engere Maschen: Punkte zum Lager hin zusammenziehen.
  for(let i=0;i<p.count;i++){
    let x=p.getX(i)/130,z=p.getZ(i)/130;x=Math.sign(x)*Math.abs(x)**1.7*130;z=Math.sign(z)*Math.abs(z)**1.7*130
    p.setXYZ(i,x,hoehe(x,z)-.015,z)
    const l=graslaenge(x,z),r=rausch(x*.23+3,z*.21)
    c.copy(gras).lerp(moos,stufe(.45,.8,rausch(x*.09+5,z*.1+2))*.7).lerp(trocken,r*.4).lerp(erde,Math.max(0,.5-l)*1.35).lerp(fels,stufe(-46,-70,z)*.35*rausch(x,z)).multiplyScalar(.72+.3*rausch(x*2,z*2))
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
      // Flecken aus sattem, feuchtem Grün wechseln mit hellen Kuppen.
      float fl=.5+.5*sin(w.x*.063+3.+1.3*sin(w.y*.05))*sin(w.y*.07+1.+sin(w.x*.04));grund=mix(grund,vec3(.045,.17,.045),smoothstep(.5,.9,fl)*.75);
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
{
  const w=wuerfel,{nadel,laub}=waldstoffe(w),m=new T.Object3D
  const setze=(liste,g,stoff,schatten)=>{if(!liste.length)return;const o=new T.InstancedMesh(g,stoff,liste.length),f=new C;liste.forEach(([x,z,h,d],i)=>{m.position.set(x,hoehe(x,z)-.06,z);m.rotation.set(.035*Math.sin(d*5),d,.035*Math.cos(d*7));const b=h*(.88+.26*Math.sin(d*9));m.scale.set(b,h,b);m.updateMatrix();o.setMatrixAt(i,m.matrix);o.setColorAt(i,f.setRGB(.86+.24*Math.sin(d*13),.92+.14*Math.sin(d*17),.86+.2*Math.sin(d*23)))});o.castShadow=schatten;o.receiveShadow=false;o.frustumCulled=false;szene.add(o)}
  const ART={fichte:[{},'nadel'],breit:[{breite:.27,haengen:.62,lagen:20,farbe:[.035,.11,.065],spitze:[.09,.21,.1]},'nadel'],jung:[{lagen:13,aeste:7,breite:.34,ab:.05,haengen:.12,farbe:[.07,.18,.06],spitze:[.22,.37,.11],stamm:.022},'nadel'],
    laerche:[{lagen:20,aeste:6,breite:.2,haengen:.3,luecke:.2,ab:.18,farbe:[.13,.2,.05],spitze:[.32,.38,.1]},'nadel'],tot:[{tot:true,lagen:26,aeste:4,breite:.17,haengen:.35},'nadel'],ahorn:[{},'laub']}
  for(const k in ART){const [o,s]=ART[k],l=baeume.filter(b=>b[4]===k),fern=b=>Math.hypot(b[0],b[1])>=34,bau=q=>s==='laub'?laubbaum(w,q?{ballen:9,karten:13}:{}):nadelbaum(w,{...o,...(q?{lagen:Math.round((o.lagen||22)*.62),aeste:Math.min(6,o.aeste||6),glied:1}:{})})
    setze(l.filter(b=>!fern(b)),bau(false),s==='laub'?laub:nadel,true);setze(l.filter(fern),bau(true),s==='laub'?laub:nadel,false)}
  setze([[...ORT.matteA,11.5,.4],[...ORT.matteB,13,2]],nadelbaum(w,{ab:.29,lagen:19,aeste:9,breite:.22}),nadel,true)
  // Unterwuchs: Alpenrosen, Latschen am Grat, Büsche am Waldrand.
  const S1=[],S2=[],S3=[];for(let i=0;i<900;i++){const x=w()*150-75,z=w()*115-85;if(!platzFrei(x,z))continue;const q=Math.sin(x*.19+.7)*Math.sin(z*.17+2);if(z<-34&&q>.1&&S2.length<70)S2.push([x,z,.7+w()*.9,w()*6.3]);else if(q>.42&&S1.length<70)S1.push([x,z,.26+w()*.26,w()*6.3]);else if(q<-.5&&S3.length<45)S3.push([x,z,.7+w()*.9,w()*6.3])}
  setze(S1,strauch(w,{bluete:[.42,.12,.24]}),laub,false);setze(S2,strauch(w,{karten:40,hoch:.6,farbe:[.03,.1,.05],hellf:[.1,.22,.09]}),nadel,false);setze(S3,strauch(w,{karten:54,hoch:1,farbe:[.07,.15,.03],hellf:[.2,.32,.08]}),laub,false)
}

/* ---------- Felsen und ferne Berge ---------- */
{
  const b=new Bau()
  for(let i=0;i<150;i++){const a=wuerfel()*170-85,z=wuerfel()*130-88;if(Math.hypot(a,z)<13||Math.hypot(a-ORT.huette[0],z-ORT.huette[1])<6||wuerfel()>.25+.75*stufe(-20,-60,z))continue;const s=.12+wuerfel()**4*.8;b.stein(a,hoehe(a,z)+s*.12,z,s,[0x9a968a,0x84847c,0xaaa491][i%3])}
  szene.add(b.fertig())
  // Felsgruppen und liegende Stämme geben der Wiese Halt.
  const q=new Bau();for(const [x,z,s] of FELSEN){for(let i=0;i<9;i++){const a=i*2.4,r=i?s*(.5+.45*wuerfel()):0,k=s*(i?.22+.4*wuerfel():.85),X=x+Math.cos(a)*r*1.3,Z=z+Math.sin(a)*r;q.stein(X,hoehe(X,Z)+k*.25,Z,k,[0x8d8c86,0x77787a,0xa19a8b][i%3],.55+.5*wuerfel())}}
  for(const [x,z,d,l] of [[-15,22,.7,4.5],[17,-17,2.1,5.5],[-41,-6,.2,5],[14,19,1.3,3.6]]){const p=[x-Math.cos(d)*l/2,0,z-Math.sin(d)*l/2],e=[x+Math.cos(d)*l/2,0,z+Math.sin(d)*l/2];p[1]=hoehe(p[0],p[2])+.22;e[1]=hoehe(e[0],e[2])+.2;q.stab(p,e,.27,0x5a4433,.19,9);for(let i=0;i<4;i++){const t=.2+.2*i,X=p[0]+(e[0]-p[0])*t,Z=p[2]+(e[2]-p[2])*t,Y=p[1]+.15;q.stab([X,Y,Z],[X+.3*Math.sin(i*5),Y+.35+.3*wuerfel(),Z+.3*Math.cos(i*7)],.045,0x4e3a2c,.015,5)}}
  // Ufersteine
  for(let i=0;i<46;i++){const a=wuerfel()*6.3,r=SEE.r+.2+wuerfel()*1.1,x=SEE.x+Math.cos(a)*r,z=SEE.z+Math.sin(a)*r/1.18,k=.1+wuerfel()**2*.45;q.stein(x,hoehe(x,z)+k*.2,z,k,[0xa3a29a,0x86888a,0x969081][i%3])}
  for(let i=1;i<bach.length-1;i++)for(let k=0;k<12;k++){const t=k/12,s=k%2?1:-1,x=bach[i-1][0]+(bach[i][0]-bach[i-1][0])*t+s*(.8+.4*wuerfel()),z=bach[i-1][1]+(bach[i][1]-bach[i-1][1])*t,g=.09+wuerfel()*.22;q.stein(x,hoehe(x,z)+g*.3,z,g,[0x9a9a94,0x7e8082][k%2])}
  szene.add(q.fertig())
  // Vier Bergketten mit Graten, Rinnen und Schnee. Licht und Schatten kommen von der echten Sonne.
  for(let j=0;j<4;j++){
    const r=165+j*75,p=[],s=[],i2=[],N=300,K=8,grat=q=>{let h=.78+.5*Math.sin(q*3+j*2.1)+.33*Math.sin(q*8+j),a=.34;for(let o=0;o<4;o++){h+=a*(1-2*Math.abs(Math.sin(q*(o===0?9:o===1?17:o===2?37:71)*.5+j*3+o*1.7)));a*=.5}return h}
    for(let i=0;i<=N;i++){const a=i/N*2*pi;let H=Math.max(3,r*(.05+.036*j)*grat(a))*(j<1?.5+.5*stufe(-.2,.8,-Math.cos(a)):1)
      for(let k=0;k<=K;k++){const t=k/K,rinne=(Math.sin(a*60+k*.9+j)+.6*Math.sin(a*131-k*1.3))*(.02+.03*t),y=-20+H*(1-t**.85*(1+rinne*4))-50*t*t,w=a+rinne*.02*k,R=r-H*1.1*t*(1+rinne*5);p.push(Math.sin(w)*R,y,Math.cos(w)*R);s.push(j>1?stufe(.13,.2,(y+20)/r+.05*Math.sin(a*97+k*2)):0)
        if(i<N&&k<K){const o=i*(K+1)+k;i2.push(o,o+K+1,o+1,o+1,o+K+1,o+K+2)}}}
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('schnee',new T.Float32BufferAttribute(s,1));g.setIndex(i2);g=g.toNonIndexed();g.computeVertexNormals()
    const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
    const h=himmel.material.uniforms,u={rand:h.rand,hell:h.hell,sonne:h.sonne,licht:{value:new C},luft:{value:new C},t:{value:.24+.15*j}};ketten.push(u)
    const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms:u,vertexShader:'attribute float schnee;varying vec3 n;varying float y,w;void main(){n=normal;w=schnee;y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 n;varying float y,w;uniform vec3 rand,licht,luft,sonne;uniform float t,hell;void main(){float d=max(0.,dot(normalize(n),sonne)*.8+.2);vec3 f=mix(mix(vec3(.05,.09,.045),vec3(.2,.19,.18),smoothstep(-16.,14.,y)),vec3(.85,.88,.93),smoothstep(.35,.6,w));vec3 c=f*(licht*d+luft);gl_FragColor=vec4(mix(c,rand*hell,clamp(t+.5*(1.-smoothstep(-25.,14.,y)),0.,.97)),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`}))
    m.frustumCulled=false;m.renderOrder=-5-j;szene.add(m)
  }
}

/* ---------- Bergsee und Bach ---------- */
{
  const h=himmel.material.uniforms,p=[],i2=[],q=[];const pkt=(x,y,z,f)=>{p.push(x,y,z);q.push(f)}
  pkt(SEE.x,SEEHOEHE+.12,SEE.z,0);for(let i=0;i<=40;i++){const a=i/40*6.2832;pkt(SEE.x+Math.cos(a)*(SEE.r+1.5),SEEHOEHE+.12,SEE.z+Math.sin(a)*(SEE.r+1.5),0);if(i)i2.push(0,i+1,i)}
  const L=[];for(let i=1;i<bach.length;i++)for(let k=0;k<10;k++){const t=k/10;L.push([bach[i-1][0]+(bach[i][0]-bach[i-1][0])*t,bach[i-1][1]+(bach[i][1]-bach[i-1][1])*t])}
  let y=SEEHOEHE+.1;L.forEach(([x,z],i)=>{y=Math.min(y,hoehe(x,z)+.17);const [a,b]=L[Math.min(L.length-1,i+1)],[c,d]=L[Math.max(0,i-1)],l=Math.hypot(a-c,b-d)||1,u=(b-d)/l*.85,v=-(a-c)/l*.85,o=p.length/3;pkt(x-u,y,z-v,1);pkt(x+u,y,z+v,1);if(i)i2.push(o-2,o-1,o,o-1,o+1,o)})
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('fliesst',new T.Float32BufferAttribute(q,1));g.setIndex(i2)
  const m=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{zeit:h.zeit,rand:h.rand,zenit:h.zenit,sonne:h.sonne,sf:h.sf,hell:h.hell,glut:h.glut,mond:h.mond,nf:GU.nf,n:GU.n},vertexShader:'attribute float fliesst;varying vec3 w;varying float s,d;void main(){w=position;s=fliesst;vec4 q=viewMatrix*vec4(position,1.);d=-q.z;gl_Position=projectionMatrix*q;}',
    fragmentShader:`varying vec3 w;varying float s,d;uniform float zeit,hell,glut,mond,n;uniform vec3 rand,zenit,sonne,sf,nf;
    float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
    void main(){vec2 p=w.xz*1.7+vec2(zeit*.25,-zeit*(.3+s*2.2)),q=w.xz*4.1-vec2(zeit*.4,zeit*(.2+s*3.));float e=.08;
      float a=n2(p)+.5*n2(q);vec3 N=normalize(vec3((n2(p+vec2(e,0.))+.5*n2(q+vec2(e,0.))-a)*-.9,1.,(n2(p+vec2(0.,e))+.5*n2(q+vec2(0.,e))-a)*-.9));
      vec3 V=normalize(w-cameraPosition),R=reflect(V,N);R.y=abs(R.y);float F=.06+.94*pow(1.-max(0.,-dot(V,N)),4.);
      vec3 h=mix(rand,zenit,pow(smoothstep(0.,.62,R.y),.72));float g=max(0.,dot(R,sonne));h+=sf*(pow(g,40.)*.8+pow(g,420.)*14.)*(1.-.5*mond);
      vec3 c=mix(mix(vec3(.02,.09,.09),vec3(.1,.2,.17),s)*(rand+.1)*.8,h,clamp(F+.12,0.,1.));
      // Einzelne Glitzerpunkte tanzen auf den Wellen.
      float fu=step(.985,h2(floor(w.xz*9.)+floor(zeit*5.)*.37))*smoothstep(.25,.9,dot(normalize(vec3(R.x,.2,R.z)),normalize(vec3(sonne.x,.2,sonne.z))));c+=sf*fu*2.4*(1.-mond*.6)+s*smoothstep(1.1,1.4,a)*.25*rand;
      float f=1.-exp(-n*n*d*d);gl_FragColor=vec4(mix(c*hell,nf,f),.93);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));m.renderOrder=-1;szene.add(m)
  // Schilf am Ufer
  const f=[],c=[],nn=[];for(let i=0;i<260;i++){const a=.6+wuerfel()*3.4+(i%3)*.5,r=SEE.r-.4+wuerfel()*.9,x=SEE.x+Math.cos(a)*r,z=SEE.z+Math.sin(a)*r/1.18,b=wuerfel()*6.3,H=.7+wuerfel()*.9,u=Math.cos(b)*.016,v=Math.sin(b)*.016,y=hoehe(x,z)-.05,k=.6+.6*wuerfel();f.push(x-u,y,z-v,x+u,y,z+v,x+u*9,y+H,z+v*6);for(let q=0;q<3;q++){nn.push(0,.9,.4);c.push(.16*k+q*.03,.26*k,.07*k)}}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(f,3));sg.setAttribute('normal',new T.Float32BufferAttribute(nn,3));sg.setAttribute('color',new T.Float32BufferAttribute(c,3));szene.add(new T.Mesh(sg,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})))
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
  for(const k of ketten){const m=1-.72*j.mond;k.licht.value.copy(j.sf).multiplyScalar(j.s*.34*h*m);k.luft.value.copy(j.hf).multiplyScalar(j.h*.34*h*m)}
  GU.zeit.value=wehen.value=t;GU.auge.value.copy(kamera.position);GU.sr.value=j.sr;GU.sf.value.copy(j.sf).multiplyScalar(sonne.intensity);GU.hf.value.copy(j.hf).multiplyScalar(himmellicht.intensity);GU.bf.value.copy(j.bf).multiplyScalar(himmellicht.intensity)
  GU.nf.value.copy(szene.fog.color);GU.n.value=j.n;GU.feuer.value.w=feuer;GU.boe.value=boe;GU.grau.value=j.mond*.62*(1-Math.min(.6,lampenF*.01));GU.schatten.value=1-j.mond*.6
  lampe.intensity=lampenF;GU.lp.value.copy(lampe.position);GU.lr.value.copy(lampe.target.position).sub(lampe.position).normalize();GU.lf.value.copy(lampe.color).multiplyScalar(lampenF)
  GU.stoer.value.forEach((v,i)=>{const s=stoerer[i];s?v.set(s[0],s[1],s[2],s[3]):v.set(0,0,0,0)})
  tal.visible=j.sterne>.2;tal.material.opacity=Math.min(1,j.sterne)*h
  if(++schattenZaehler%3===0)maler.shadowMap.needsUpdate=true
  maler.info.reset();if(film)film.bild(szene,kamera,t,j.mond);else maler.render(szene,kamera)
}
film=filmlook(maler)
groesse()
