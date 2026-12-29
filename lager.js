// Alles Gebaute und Lose: Zelt, Hängematte, Feuer, Hütte, Mast, Denkmal, Handy und kleine Tiere.
import * as T from './three.js'
import {szene,hoehe,ORT,Bau,BAUSTOFF,maler,SEE} from './welt.js'
import {schimmer,lichtfleck} from './figuren.js'
const pi=Math.PI,V=T.Vector3
const auf=(g,[x,z],y=0,d=0)=>{g.position.set(x,hoehe(x,z)+y,z);g.rotation.y=d;szene.add(g);return g}
const matt=(c,o={})=>new T.MeshLambertMaterial({color:c,...o})

/* ---------- Zelt mit echtem Eingang ---------- */
export const zelt=(()=>{
  const g=auf(new T.Group(),ORT.zelt,0,ORT.zeltDreh),huelle=new T.Group();g.add(huelle)
  const L=1.22,B=1.12,H=1.36,stoffM=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0xff8c2a,emissiveIntensity:0})
  const p=[],c=[],P=(s,u,v)=>{const w=Math.sin(v*pi)*.07*Math.sin(u*pi)+.015*Math.sin(v*31)*u;return [s*(u*B-w*1.2),H*(1-u)-w-.05*Math.sin(v*pi)*(1-u),(v*2-1)*(L+.12*u)]}
  const f=(a,b,d,hell)=>{for(const q of [a,b,d]){p.push(...q);const t=hell*(.82+.18*(q[1]/H));c.push(.9*t,.24*t,.035*t)}}
  for(const s of [-1,1])for(let i=0;i<8;i++)for(let j=0;j<12;j++){const a=P(s,i/8,j/12),b=P(s,(i+1)/8,j/12),d=P(s,i/8,(j+1)/12),e=P(s,(i+1)/8,(j+1)/12),h=j%4===0?.8:1;s>0?(f(a,d,b,h),f(b,d,e,h)):(f(a,b,d,h),f(b,e,d,h))}
  // Rückwand
  f([0,H,-L],[B,0,-L-.12],[0,0,-L-.2],.9);f([0,H,-L],[0,0,-L-.2],[-B,0,-L-.12],.9)
  const mk=(p,c)=>{const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.computeVertexNormals();return q}
  const haut=new T.Mesh(mk(p,c),stoffM);haut.castShadow=haut.receiveShadow=true;huelle.add(haut)
  // Zwei Türbahnen. Mit dem Reißverschluss wandert ihre Kante nach außen.
  const tueren=[-1,1].map(s=>{const n=6,q=mk(new Array(n*2*9).fill(0),new Array(n*2*9).fill(0).map((_,i)=>[.82,.2,.03][i%3])),m=new T.Mesh(q,stoffM);m.frustumCulled=false;m.castShadow=true;huelle.add(m);return {s,n,q}})
  function tuer(o){for(const {s,n,q} of tueren){const a=q.attributes.position;let i=0
      const K=(u,v)=>{const y=H*(1-v),w=B*v,auf2=Math.max(0,Math.min(1,o*1.35-(1-v)*.35)),innen=w*auf2*.93;const x=innen+(w-innen)*u;return [s*x,y+.012*Math.sin(v*20),L+.12*v+.11*(1-u)*auf2+.05*Math.sin(u*9+v*4)*auf2+.03*(1-u)]}
      for(let j=0;j<n;j++){const v=j/n,w=(j+1)/n;for(const [u,k] of [[0,v],[0,w],[1,v],[1,v],[0,w],[1,w]])a.setXYZ(i++,...K(u,k))}
      a.needsUpdate=true;q.computeVertexNormals()}}
  tuer(1)
  const b=new Bau()
  for(const z of [-L,L])for(const s of [-1,1])b.stab([0,H+.05,z],[s*(B+.03),0,z+Math.sign(z)*.12],.014,0x2a2d30)
  b.stab([0,H+.02,-L],[0,H+.02,L],.012,0x2a2d30)
  const seile=[]
  for(const z of [-1,1])for(const s of [-1,1])b.stab([0,H,z*L],[s*1.55,.05,z*1.8],.006,0xe8dcc0)
  huelle.add(b.fertig())
  const innen=new Bau();innen.kiste(0,.015,0,2.1,.03,2.4,0x4a5560);innen.kiste(-.47,.06,-.05,.62,.07,1.9,0x2e5d6b);innen.kiste(.47,.06,-.05,.62,.07,1.9,0x3c6b4f)
  innen.dazu(new T.SphereGeometry(.2,10,6),new T.Matrix4().compose(new V(-.47,.14,-.88),new T.Quaternion(),new V(1.3,.45,.8)),0xb9b3a4);innen.dazu(new T.SphereGeometry(.2,10,6),new T.Matrix4().compose(new V(.47,.14,-.88),new T.Quaternion(),new V(1.3,.45,.8)),0xb9b3a4)
  const drin=innen.fertig();drin.receiveShadow=true;huelle.add(drin)
  // Zwei vordere Heringe, die man selbst herausziehen kann.
  const heringe=[-1,1].map(s=>{const m=new Bau().stab([0,-.16,0],[0,.1,0],.009,0xc9ced2).stab([0,.1,0],[.05,.07,0],.008,0xc9ced2).fertig();m.position.set(s*1.55,.02,1.8);g.add(m);return m})
  const licht=new T.PointLight(0xffc27a,0,4,1.4);licht.position.set(.3,.7,-.3);g.add(licht)
  const Z={g,huelle,heringe,tuer,drin,
    glimmen(v){stoffM.emissiveIntensity=v*.5;licht.intensity=v*1.2},
    // steht 1 = aufgebaut, 0 = liegt flach und ist gepackt
    steht(v){huelle.scale.y=Math.max(.03,v);huelle.scale.x=1+.12*(1-v);huelle.rotation.z=.12*Math.sin(v*9)*(1-v);huelle.visible=v>.02},
    welt(x,y,z){return g.localToWorld(new V(x,y,z))}}
  return Z
})()

/* ---------- Hängematte ---------- */
export const matte=(()=>{
  const [a,b]=[ORT.matteA,ORT.matteB].map(o=>new V(o[0],hoehe(...o)+1.45,o[1])),r=b.clone().sub(a),q=new V(-r.z,0,r.x).normalize(),n=18,p=[],c=[]
  const P=(u,v)=>{const w=.5*Math.sin(pi*Math.max(0,Math.min(1,(u-.1)/.8)))**.7,m=a.clone().addScaledVector(r,u);m.y-=.72*4*u*(1-u)-.32*v*v*w*2;return m.addScaledVector(q,v*w)}
  for(let i=0;i<n;i++)for(let j=0;j<6;j++){const u=i/n,w=(i+1)/n,v=j/3-1,y=(j+1)/3-1;for(const m of [P(u,v),P(w,v),P(u,y),P(u,y),P(w,v),P(w,y)]){p.push(m.x,m.y,m.z);const h=j%2?1:.8;c.push(.62*h,.16*h,.07*h)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
  const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.castShadow=true;szene.add(m)
  szene.add(new Bau().stab(a.toArray(),P(.1,0).toArray(),.012,0xd8c9a0).stab(P(.9,0).toArray(),b.toArray(),.012,0xd8c9a0).fertig())
  const mitte=P(.5,0);return {m,mitte,winkel:Math.atan2(r.x,r.z)}
})()

/* ---------- Feuerstelle ---------- */
export const feuer=(()=>{
  const g=auf(new T.Group(),ORT.feuer),b=new Bau()
  for(let i=0;i<11;i++){const a=i*2*pi/11+.1*Math.sin(i*5);b.stein(Math.cos(a)*.66,.07,Math.sin(a)*.66,.16+.04*Math.sin(i*3),[0x8d8a82,0x77756f,0x9b968a][i%3])}
  b.dazu(new T.CircleGeometry(.6,18),new T.Matrix4().makeRotationX(-pi/2).setPosition(0,.012,0),0x2a2622,.3)
  g.add(b.fertig())
  const flamme=new T.Mesh(new T.PlaneGeometry(1.7,1.5),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{zeit:{value:0},kraft:{value:0}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 u;uniform float zeit,kraft;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float fb(vec2 p){return .55*n(p)+.28*n(p*2.1+3.)+.17*n(p*4.3+9.);}
    void main(){vec2 p=vec2((u.x-.5)*2.,u.y);float y=p.y/max(.05,kraft);
      p.x+=(fb(vec2(p.x*1.3+4.,p.y*1.7-zeit*1.25))-.5)*1.1*p.y+.1*sin(zeit*1.1)*p.y;
      // Mehrere Zungen: hohe und niedrige Stellen wandern langsam durch den Brandherd.
      float zunge=.72+.42*fb(vec2(p.x*2.6+sin(zeit*.6),zeit*.9))+.22*sin(p.x*7.+zeit*1.7);
      float f=fb(vec2(p.x*4.2,p.y*3.4-zeit*2.7)+7.);
      float hoch=y/max(.12,zunge*(1.-p.x*p.x*1.5));
      float v=clamp((1.-hoch)*1.05-(1.-f)*(.3+hoch*.9)+.3,0.,1.)*smoothstep(.66,.3,abs(p.x))*smoothstep(0.,.06,u.y);
      vec3 c=mix(vec3(.75,.07,.01),vec3(1.,.36,.05),smoothstep(.02,.3,v));c=mix(c,vec3(1.,.78,.32),smoothstep(.34,.8,v));
      gl_FragColor=vec4(c*smoothstep(0.,.25,v)*1.15,v);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}));flamme.position.y=.8;g.add(flamme)
  const glut=new T.Mesh(new T.IcosahedronGeometry(.2,1),new T.MeshBasicMaterial({color:0x300802}));glut.scale.set(1.5,.32,1.4);glut.position.y=.07;g.add(glut)
  const schein=schimmer(0xff6a1c,3.4,g,0,.5,0);schein.material.opacity=0
  // Funken steigen in unregelmäßigen Schüben
  const N=46,pos=new Float32Array(N*3),fg=new T.BufferGeometry();fg.setAttribute('position',new T.BufferAttribute(pos,3))
  const funken=new T.Points(fg,new T.PointsMaterial({color:0xffa040,size:.035,map:lichtfleck(),transparent:true,blending:T.AdditiveBlending,depthWrite:false}));funken.frustumCulled=false;g.add(funken)
  let kraft=0
  return {g,holz:0,ziel:0,glut:0,get kraft(){return kraft},setze(k){this.ziel=kraft=k},
    bild(t,dt,kam){
      kraft+=(this.ziel-kraft)*(1-Math.exp(-dt*1.3))
      const f=kraft*(1+.13*Math.sin(t*11)+.09*Math.sin(t*17.3+1)+.07*Math.sin(t*5.1))
      flamme.visible=kraft>.03;flamme.material.uniforms.zeit.value=t;flamme.material.uniforms.kraft.value=Math.min(1,kraft*(.92+.06*Math.sin(t*7)))
      flamme.rotation.y=Math.atan2(kam.x-g.position.x,kam.z-g.position.z)
      const gl=Math.max(this.glut,kraft*.8);glut.material.color.setRGB(.04+.85*gl*(.85+.15*Math.sin(t*3)),.01+.16*gl*gl,.004+.01*gl)
      schein.material.opacity=.24*kraft+.16*this.glut
      funken.visible=kraft>.2;for(let i=0;i<N;i++){const T0=1.2+i%7*.33,a=((t+i*.731)%T0)/T0,s=Math.sin(i*91.7);pos[i*3]=s*.2+a*(.35*Math.sin(i*7+t)+.25);pos[i*3+1]=.3+a*(1.6+s)*kraft;pos[i*3+2]=Math.cos(i*47)*.2+a*.3*Math.cos(i*5+t*1.3);if(a>.93)pos[i*3+1]=-5}
      fg.attributes.position.needsUpdate=true
      return f
    }}
})()

/* ---------- Lose Gegenstände ---------- */
const scheitG=(()=>{const g=new T.CylinderGeometry(.062,.068,.62,8);g.rotateZ(pi/2);return g})()
export function scheit(){const g=new T.Group(),m=new T.Mesh(scheitG,[matt(0x5a3a22),matt(0xc99a5f),matt(0xc99a5f)]);m.castShadow=true;g.add(m);const s=new T.Mesh(new T.CylinderGeometry(.04,.045,.55,6),matt(0x6e4a2c));s.rotation.z=pi/2;s.position.set(.02,.045,.02);s.castShadow=true;g.add(s);return g}
export function handy(){const g=new T.Group(),k=new T.Mesh(new T.BoxGeometry(.075,.012,.155),matt(0x15181c));g.add(k)
  const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace
  const b=new T.Mesh(new T.PlaneGeometry(.068,.142),new T.MeshBasicMaterial({map:tx,fog:false,color:0x9a9a9a}));b.rotation.x=-pi/2;b.position.y=.0065;g.add(b)
  const s=schimmer(0x9fd0ff,.9,g,0,.1,0),l=new T.PointLight(0x9fd0ff,.5,4,1.6);l.position.y=.3;g.add(l)
  g.zeichne=(welle,laeuft)=>{x.fillStyle='#0c1622';x.fillRect(0,0,128,256);x.fillStyle='#cfe6ff';x.font='600 34px system-ui';x.textAlign='center';x.fillText('15:00',64,62);x.font='600 15px system-ui';x.fillStyle='#ffb45e';x.fillText('MORGEN',64,86)
    x.fillStyle=laeuft?'#ffb45e':'#9fd0ff';for(let i=0;i<24;i++){const h=6+70*(welle?.[i]??Math.abs(Math.sin(i*1.7))*.6);x.fillRect(8+i*4.8,158-h/2,3,h)}x.beginPath();x.arc(64,224,15,0,7);x.fill();tx.needsUpdate=true}
  g.zeichne();g.schein=s;g.licht=l;return g}
export function taschenlampe(){const b=new Bau();b.stab([0,0,.09],[0,0,-.06],.017,0x2b2f33,.017,12);b.stab([0,0,-.06],[0,0,-.1],.017,0x3c4146,.028,12);b.stab([0,0,-.1],[0,0,-.115],.029,0x55595e,.029,12);const m=b.fertig();const l=new T.Mesh(new T.CircleGeometry(.025,14),new T.MeshBasicMaterial({color:0x222222}));l.position.z=-.1155;l.rotation.y=pi;m.add(l);m.linse=l;m.castShadow=false;return m}
export function rucksackBoden(){const b=new Bau();b.dazu(new T.SphereGeometry(.24,12,9),new T.Matrix4().compose(new V(0,.32,0),new T.Quaternion(),new V(.92,1.35,.72)),0xd49a2a,.06);b.dazu(new T.SphereGeometry(.17,10,7),new T.Matrix4().compose(new V(0,.6,0),new T.Quaternion(),new V(1.05,.5,.85)),0xb87f1c,.06);b.dazu(new T.SphereGeometry(.13,10,7),new T.Matrix4().compose(new V(0,.26,.16),new T.Quaternion(),new V(1,.95,.55)),0xb87f1c,.06);b.stab([-.32,.09,-.03],[.32,.09,-.03],.09,0x9c3324,.09,12);return b.fertig()}

/* ---------- Lager: Sitze, Holz, Rucksack ---------- */
export const sitze=[ORT.sitz,ORT.ben,ORT.leo].map(o=>{const a=Math.atan2(ORT.feuer[0]-o[0],ORT.feuer[1]-o[1]),g=new T.Group(),m=new T.Mesh(new T.CylinderGeometry(.2,.22,1.25,12),[matt(0x5b412c),matt(0xc39a66),matt(0xc39a66)]);m.rotation.z=pi/2;m.castShadow=m.receiveShadow=true;g.add(m);const r=new T.Mesh(new T.RingGeometry(.06,.075,14),matt(0x8a6236));r.position.x=.628;r.rotation.y=pi/2;g.add(r);auf(g,o,.2,a);g.blick=a;return g})
export const rucksack=auf(rucksackBoden(),ORT.rucksack,0,.6)
{const g=auf(new T.Group(),ORT.holz,0,.5);const b=new Bau();for(let i=0;i<7;i++){const r=i<4?0:i<6?1:2,k=i<4?i-1.5:i<6?i-4.5:0;b.stab([-.34,.08+r*.13,k*.16],[.34,.08+r*.13,k*.16+.02],.07,[0x5a3a22,0x6b4629][i%2],.066,8)}g.add(b.fertig());const h=new Bau().stab([.55,.0,.1],[.55,.36,.1],.19,0x5b412c,.18,11).fertig();g.add(h)}

// Leos Schlafsack: Er verschwindet nachts im Dunkeln und taucht am Morgen an unerwarteter Stelle wieder auf.
export const schlafsack=(()=>{const b=new Bau();for(let i=0;i<9;i++){const x=-.72+i*.18,r=.2-.055*Math.abs(i-3.5)/5.5;b.stab([x,.0,0],[x+.17,.015*Math.sin(i*2),0],r,i%2?0xe9b824:0xd6a21a,r*.94,10)}b.stab([-.8,0,0],[-.7,0,0],.1,0x2a4f7a,.17,10);b.stab([.86,0,0],[.98,0,0],.13,0x2a4f7a,.06,10)
  const g=new T.Group(),m=b.fertig();m.scale.set(1,.55,1.15);g.add(m);g.visible=false;szene.add(g);return g})()

/* ---------- Kleine, harmlose Hinweise: Brunnentrog und Salzstein an der Hütte ---------- */
export const brunnen=(()=>{const g=auf(new T.Group(),ORT.brunnen,0,.6),b=new Bau();b.kiste(0,.22,0,2,.44,.62,0x6d4d30);b.kiste(0,.46,.3,2.06,.07,.09,0x81603e);b.kiste(0,.46,-.3,2.06,.07,.09,0x81603e);b.kiste(1,.46,0,.09,.07,.62,0x81603e);b.kiste(-1,.46,0,.09,.07,.62,0x81603e);b.stab([-.85,0,-.42],[-.85,1.15,-.42],.09,0x6d4d30);b.stab([-.85,.88,-.42],[-.8,.8,-.05],.025,0x8c8f90);g.add(b.fertig());const w=new T.Mesh(new T.PlaneGeometry(1.9,.52),new T.MeshPhongMaterial({color:0x31515c,shininess:140,specular:0xaaccdd}));w.rotation.x=-pi/2;w.position.y=.43;g.add(w)
  const s=new Bau().stab([1.7,0,.4],[1.7,.75,.4],.06,0x6d4d30).kiste(1.7,.86,.4,.24,.24,.24,0xe9e2da).fertig();g.add(s);return g})()

/* ---------- Hütte ---------- */
export const huette=(()=>{
  const g=auf(new T.Group(),ORT.huette,-.05,1.05),b=new Bau(),W=4.6,D=3.6,H=2.25
  b.kiste(0,.1,0,W+.3,.5,D+.3,0x8c897f)
  for(let i=0;i<11;i++){const y=.42+i*.19,f=i%2?0x7a4c2f:0x684023
    b.stab([-W/2-.18,y,-D/2],[W/2+.18,y,-D/2],.1,f);b.stab([-W/2,y,-D/2-.18],[-W/2,y,D/2+.18],.1,f);b.stab([W/2,y,-D/2-.18],[W/2,y,D/2+.18],.1,f)
    const tuer=y<2.05;if(tuer){b.stab([-W/2-.18,y,D/2],[-.62,y,D/2],.1,f);if(y>1&&y<1.7){b.stab([.42,y,D/2],[.75,y,D/2],.1,f);b.stab([1.6,y,D/2],[W/2+.18,y,D/2],.1,f)}else b.stab([.42,y,D/2],[W/2+.18,y,D/2],.1,f)}else b.stab([-W/2-.18,y,D/2],[W/2+.18,y,D/2],.1,f)}
  for(const s of [-1,1])for(let i=0;i<9;i++){const u=i/9;b.kiste(0,H+1.42-u*1.42-.03,s*(.12+u*2.25),W+1,.05,.36,i%2?0x6f1f1c:0x5c1917,0,s*.56)}
  for(const s of [-1,1])for(let i=0;i<6;i++)b.kiste(s*W/2,H+.15+i*.2,0,.12,.21,D*(1-i/6.4),0x65462d)
  b.kiste(1.3,H+1.2,-.6,.5,.9,.5,0x86827a)
  for(let i=0;i<5;i++)b.stein(1.05+.13*i,H+1.5,.7-.3*i,.12,0x8f8c80)
  b.kiste(1.18,.5,D/2+.45,1.4,.07,.36,0x7a5638);b.kiste(.65,.3,D/2+.45,.08,.4,.3,0x6b4a30);b.kiste(1.7,.3,D/2+.45,.08,.4,.3,0x6b4a30)
  for(let i=0;i<20;i++)b.stab([-W/2-.55,.12+Math.floor(i/5)*.17,-.8+i%5*.18],[-W/2-.15,.12+Math.floor(i/5)*.17,-.8+i%5*.18],.08,[0xa77d4d,0x8f6a40][i%2])
  for(const y of [1.0,1.68])b.kiste(1.17,y,D/2+.06,.95,.08,.12,0x8a653f);for(const x of [.72,1.17,1.62])b.kiste(x,1.34,D/2+.05,.05,.66,.08,0x8a653f)
  g.add(b.fertig())
  const schwarz=new T.Mesh(new T.BoxGeometry(W-.3,H-.2,D-.3),new T.MeshBasicMaterial({color:0x030303}));schwarz.position.y=1.35;g.add(schwarz)
  const fenster=new T.Mesh(new T.PlaneGeometry(.88,.62),new T.MeshBasicMaterial({color:0x0b0f14}));fenster.position.set(1.17,1.34,D/2+.02);g.add(fenster)
  const t=new T.Group(),tb=new Bau();for(let i=0;i<5;i++)tb.kiste(.1+i*.2,.82,0,.19,1.68,.06,[0x1b666c,0x175960][i%2]);tb.kiste(.5,.35,.045,.98,.13,.05,0x5b3f28);tb.kiste(.5,1.35,.045,.98,.13,.05,0x5b3f28);tb.kiste(.88,.85,.07,.04,.16,.05,0x2a2a2a);t.add(tb.fertig());t.position.set(-.6,.33,D/2+.02);g.add(t)
  const licht=new T.PointLight(0xffa048,0,7,1.5);licht.position.set(1.2,1.3,D/2+.7);g.add(licht);const s=schimmer(0xffa048,2,g,1.17,1.34,D/2+.15);s.material.opacity=0
  return {g,tuer:t,innen(v){schwarz.visible=!v;s.visible=!v;licht.position.set(...(v?[.95,1.75,.35]:[1.2,1.3,D/2+.7]));if(!v)licht.intensity=0},boden:()=>g.position.y+.35,ort:(x,z,y=1.1)=>g.localToWorld(new V(x,y,z)),leuchte(v){licht.intensity=v*3;s.material.opacity=v*.5;fenster.material.color.setRGB(.04+v*1.2,.05+.6*v,.07+.2*v)},tuerort:()=>g.localToWorld(new V(-.1,1.1,D/2+.05))}
})()

/* ---------- Sendemast und Denkmal ---------- */
export const mast=(()=>{
  const g=auf(new T.Group(),ORT.mast,-.1),b=new Bau(),n=16
  for(let j=0;j<n;j++){const y=j*1.15,r=1.15-.052*j,q=r-.052,f=Math.floor(j/2)%2?0xe9e4da:0xb23a26
    for(let s=0;s<4;s++){const e=(i,h,w)=>{const a=pi/2*i+pi/4;return [w*Math.sin(a),h,w*Math.cos(a)]};b.stab(e(s,y,r),e(s,y+1.15,q),.055,f,.055,5);b.stab(e(s,y,r),e(s+1,y,r),.03,f,.03,4);b.stab(e(s,y,r),e(s+1,y+1.15,q),.026,f,.026,4)}}
  b.stab([0,18.4,0],[0,25,0],.17,0xe9e4da,.1);b.stab([0,20.5,0],[0,22.4,0],.18,0xb23a26,.16)
  for(let i=0;i<6;i++){const a=i*2.4;b.stab([Math.cos(a)*.8,8+i*1.3,Math.sin(a)*.8],[Math.cos(a)*1.05,8+i*1.3,Math.sin(a)*1.05],.42,0xd9d7d0,.42,12)}
  b.kiste(-4.2,1.2,1,4.4,2.6,3.4,0xb5ab98);b.kiste(-4.2,2.6,1,4.9,.22,3.9,0x55504a);b.kiste(-4.2,1.1,2.73,.9,1.9,.06,0x4b5a5c)
  g.add(b.fertig());const rot=[25.1,13].map(y=>[schimmer(0xff2a14,y>20?5:2.6,g,0,y,0),y]);const punkt=new T.Mesh(new T.SphereGeometry(.2,8,6),new T.MeshBasicMaterial({color:0xff3018,fog:false}));punkt.position.y=25.1;g.add(punkt)
  return {g,blinke(v){for(const [s] of rot)s.material.opacity=v;punkt.material.color.setRGB(.25+1.2*v,.05+.1*v,.03)}}
})()
export const denkmal=(()=>{const g=auf(new T.Group(),ORT.denkmal,-.1,.4),b=new Bau();for(let i=0;i<3;i++)b.kiste(0,.18+i*.36,0,6.4-i*1.1,.37,6.4-i*1.1,0x8f8a7e)
  for(let y=0;y<13;y++)for(let s=0;s<4;s++)for(let k=0;k<4;k++){const r=1.55-.052*y,a=pi/2*s,x=(k-1.5)*r*.5;b.kiste(x*Math.cos(a)+r*.82*Math.sin(a),1.35+y*.52,-x*Math.sin(a)+r*.82*Math.cos(a),r*.5,.5,.5,[0x9a9587,0x878276,0xa8a293][(y*3+k+s)%3],a+.02*Math.sin(y*7+k))}
  b.kiste(0,8.25,0,2.5,.3,2.5,0x8f8a7e);b.kiste(0,8.7,0,1.3,.7,1.3,0x9a9587);b.stab([0,9,0],[0,10.6,0],.09,0x5b6b62);b.stab([-.5,10,0],[.5,10,0],.08,0x5b6b62)
  g.add(b.fertig());return g})()

/* ---------- Leben in der Luft ---------- */
export const luft=(()=>{
  // Glühwürmchen sammeln sich dort, wo es weitergeht. Das ist der Wegweiser des Spiels.
  const N=44,p=new Float32Array(N*3),c=new Float32Array(N*3),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3))
  const m=new T.Points(g,new T.PointsMaterial({size:.13,map:lichtfleck(),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.frustumCulled=false;szene.add(m)
  const mitte=new V(),falter=[]
  const fl=new T.BufferGeometry();fl.setAttribute('position',new T.Float32BufferAttribute([0,0,-.03, .055,0,-.045, .05,0,.01, 0,0,-.01, .05,0,.01, .03,0,.045, 0,0,-.03,.05,0,.01,0,0,-.01],3));fl.computeVertexNormals()
  for(let i=0;i<9;i++){const o=new T.Group(),s=matt([0xf4b23c,0xf6f1e4,0x7ea8e8][i%3],{side:T.DoubleSide}),a=new T.Mesh(fl,s),b=new T.Mesh(fl,s);b.scale.x=-1;o.add(a,b);szene.add(o);falter.push({o,a,b,x:0,z:0,i})}
  const vg=new T.BufferGeometry();vg.setAttribute('position',new T.Float32BufferAttribute([0,0,-.2,.9,.12,.05,0,0,.18],3));vg.computeVertexNormals()
  const voegel=Array.from({length:5},(_,i)=>{const o=new T.Group(),s=new T.MeshBasicMaterial({color:0x1d2326,side:T.DoubleSide}),a=new T.Mesh(vg,s),b=new T.Mesh(vg,s);b.scale.x=-1;o.add(a,b);szene.add(o);return {o,a,b,i}})
  // Mücken tanzen im Gegenlicht über dem Gras.
  const M=70,mp=new Float32Array(M*3),mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(mp,3));const muecken=new T.Points(mg,new T.PointsMaterial({size:.022,color:0xfff1c4,transparent:true,opacity:.8,map:lichtfleck(),depthWrite:false}));muecken.frustumCulled=false;szene.add(muecken)
  // Pollen, Samen und feiner Staub funkeln rund um dich. Sie wandern mit, ohne dass man eine Grenze sieht.
  const PN=320,pp=new Float32Array(PN*4);for(let i=0;i<PN*4;i++)pp[i]=(Math.sin(i*127.1)*43758.5453%1+1)%1
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(PN*3),3));pg.setAttribute('los',new T.BufferAttribute(pp,4))
  const pollen=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{zeit:{value:0},auge:{value:new V},boden:{value:0},farbe:{value:new T.Color(1,.8,.5)},kraft:{value:1},gr:{value:1}},
    vertexShader:'attribute vec4 los;uniform float zeit,boden,kraft,gr;uniform vec3 auge;varying float a;void main(){vec3 k=vec3(22.,5.,22.),p=los.xyz*k+vec3(zeit*(.25+.3*los.w)+.6*sin(zeit*.5+los.y*30.),.5*sin(zeit*.6+los.x*40.),zeit*.16+.5*cos(zeit*.4+los.z*25.));vec3 q=vec3(auge.x,boden+2.6,auge.z);p=q+mod(p-q+k*.5,k)-k*.5;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z,r=distance(p.xz,auge.xz);a=kraft*pow(max(0.,sin(zeit*(1.+los.w*1.6)+los.w*60.)),3.)*(1.-smoothstep(7.5,10.8,r))*smoothstep(.4,1.4,d);gl_PointSize=gr*(.6+los.w)*min(5.,7./max(d,.5));gl_Position=projectionMatrix*v;}',
    fragmentShader:'varying float a;uniform vec3 farbe;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(farbe*a*smoothstep(.5,.05,r)*2.2,1.);}'}));pollen.frustumCulled=false;szene.add(pollen)
  // Kleintiere mit schlagenden Flügeln: Bienen über den Blumen, Libellen am See, Motten am Feuer, Heuschrecken vor deinen Füßen.
  const fluegel=(l,b)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,l,0,-b,l*1.05,0,b*.3,0,0,0,l*1.05,0,b*.3,l*.5,0,b],3));g.computeVertexNormals();return g}
  const tier=(leib,laenge,dick,fl,fb,farbe,deck=.5,doppelt=false)=>{const o=new T.Group(),k=new T.Mesh(new T.SphereGeometry(1,7,5),matt(leib));k.scale.set(dick,dick,laenge);o.add(k);const m=new T.MeshBasicMaterial({color:farbe,transparent:true,opacity:deck,side:T.DoubleSide,depthWrite:false}),g=fluegel(fl,fb),w=[];for(const z of doppelt?[-.012,.02]:[0])for(const s of [-1,1]){const q=new T.Mesh(g,m);q.position.z=z;q.scale.x=s;q.userData=s;o.add(q);w.push(q)}o.visible=false;szene.add(o);return {o,w,m,x:0,y:0,z:0,s:0}}
  const flieg=(q,x,y,z,t,takt,hub)=>{const a=x-q.x,b=z-q.z;if(a*a+b*b>1e-7)q.o.rotation.y=Math.atan2(a,b);q.x=x;q.y=y;q.z=z;q.o.position.set(x,y,z);for(const f of q.w)f.rotation.z=f.userData*Math.sin(t*takt)*hub}
  const bienen=Array.from({length:9},(_,i)=>Object.assign(tier(0xd99a1e,.013,.008,.022,.009,0xf4f2e6),{ort:[[2,5],[-4,4],[6,1],[-7,-1],[4,8],[-1,7],[8,4],[-9,4],[0,-6]][i]}))
  const libellen=[0x2aa8c4,0x3ac47a,0x3f7fe0].map((f,i)=>Object.assign(tier(f,.05,.006,.075,.012,0xd8f4ff,.45,true),{i}))
  const motten=Array.from({length:11},()=>tier(0xb8a888,.009,.004,.017,.011,0xd8b98a,.8))
  const hopser=Array.from({length:5},()=>Object.assign(tier(0x6f8a2e,.022,.007,.03,.007,0xc8d08a,.5),{t:9,von:[0,0],nach:[0,0]}));let hopAb=0,summAb=6
  return {ziel:null,ton:null,hier:null,feuer:0,bild(t,dt,tag,kam){
    const pu=pollen.material.uniforms;pu.zeit.value=t;pu.auge.value.copy(kam.isCamera?kam.position:kam);pu.boden.value=hoehe(pu.auge.value.x,pu.auge.value.z);pu.gr.value=innerHeight/400*Math.min(2,devicePixelRatio);pu.kraft.value=tag>.05?.35+.65*Math.min(1,tag+.3):.1;pu.farbe.value.setRGB(...(tag>.05?[1,.74,.4]:[.3,.42,.75]))
    const ax=pu.auge.value.x,az=pu.auge.value.z,hell=tag>.6
    bienen.forEach((q,i)=>{q.o.visible=hell;if(!hell)return;const s=Math.floor(t*.23+i*.37),u=(t*.23+i*.37)%1,h=(n)=>((Math.sin((s+n)*91.7+i*13)*4375.5)%1+1)%1,k=Math.min(1,u*2.4),g=k*k*(3-2*k),P=n=>[q.ort[0]+(h(n)-.5)*4.5,q.ort[1]+(h(n+50)-.5)*4.5],A=P(0),B=P(1),x=A[0]+(B[0]-A[0])*g+.05*Math.sin(t*5+i),z=A[1]+(B[1]-A[1])*g+.05*Math.cos(t*6+i);flieg(q,x,hoehe(x,z)+.4+.35*Math.sin(g*pi)+.03*Math.sin(t*7+i),z,t,150,1)})
    libellen.forEach((q,i)=>{q.o.visible=tag>.3;const u=t*.32+i*2.1,s=Math.floor(u),k=Math.min(1,(u-s)*3.2),g=k*k*(3-2*k),w=n=>((Math.sin(n*57.3+i*9)*917.7)%1+1)%1,P=n=>{const a=w(n)*6.28,r=3+w(n+9)*4.5;return [SEE.x+Math.cos(a)*r,SEE.z+Math.sin(a)*r]},A=P(s),B=P(s+1),x=A[0]+(B[0]-A[0])*g,z=A[1]+(B[1]-A[1])*g;flieg(q,x,.35+.35*w(s+3)*(1-g)+.35*w(s+4)*g+.02*Math.sin(t*9),z,t,120,.5)})
    const glut=this.feuer>.15&&tag<.6;motten.forEach((q,i)=>{q.o.visible=glut;if(!glut)return;const w=t*(1.3+i%4*.35)+i*2.4,r=.6+.35*Math.sin(w*.71+i)+.2*Math.sin(w*2.9),x=ORT.feuer[0]+Math.cos(w)*r,z=ORT.feuer[1]+Math.sin(w)*r;flieg(q,x,hoehe(x,z)+1.15+.5*Math.sin(w*1.3+i)+.12*Math.sin(w*5),z,t,38,1)})
    const weg=this.hier?Math.hypot(ax-this.hier[0],az-this.hier[1]):0;this.hier=[ax,az]
    if(hell&&weg>.012&&weg<1&&t>hopAb){hopAb=t+1.4+Math.random()*2.6;const q=hopser.find(q=>q.t>1);if(q){const a=Math.random()*6.28,r=.9+Math.random()*1.4,b=a+(Math.random()-.5);q.von=[ax+Math.cos(a)*r,az+Math.sin(a)*r];q.nach=[q.von[0]+Math.cos(b)*1.5,q.von[1]+Math.sin(b)*1.5];q.t=0}}
    for(const q of hopser){q.t+=dt*1.9;const u=Math.min(1,q.t);q.o.visible=hell&&q.t<1;if(q.o.visible){const x=q.von[0]+(q.nach[0]-q.von[0])*u,z=q.von[1]+(q.nach[1]-q.von[1])*u;flieg(q,x,hoehe(x,z)+.15+2.6*u*(1-u),z,t,90,.9)}}
    if(hell&&t>summAb){summAb=t+9+Math.random()*12;const a=Math.random()*6.28;this.ton?.(Math.random()<.72?'biene':'fliege',ax+Math.cos(a)*1.3,az+Math.sin(a)*1.3)}
    m.visible=tag<.6&&!!this.ziel;if(this.ziel){const [x,z]=this.ziel;if(mitte.distanceToSquared({x,y:0,z})>900)mitte.set(x,0,z);mitte.x+=(x-mitte.x)*Math.min(1,dt*1.1);mitte.z+=(z-mitte.z)*Math.min(1,dt*1.1)}
    if(m.visible)for(let i=0;i<N;i++){const a=i*2.4+t*(.13+.02*(i%5)),r=.3+1.9*((i*37%17)/17),x=mitte.x+Math.cos(a)*r+.3*Math.sin(t*.7+i),z=mitte.z+Math.sin(a)*r+.3*Math.cos(t*.6+i*2);p[i*3]=x;p[i*3+2]=z;p[i*3+1]=hoehe(x,z)+.35+.9*((i*53%19)/19)+.18*Math.sin(t*.9+i);const h=Math.max(0,Math.sin(t*1.4+i*1.9))**2*(1-tag);c[i*3]=.75*h;c[i*3+1]=1*h;c[i*3+2]=.28*h}
    g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true
    falter.forEach(f=>{f.o.visible=tag>.35;const w=t*.35+f.i*2.2,x=[2,-4,7,-1,5,-8,3,0,9][f.i]+2.4*Math.sin(w)+.5*Math.sin(w*4.1),z=[5,3,3,-6,7,0,-6,8,-1][f.i]+2.4*Math.cos(w*.83)+.4*Math.cos(w*3.7);f.o.rotation.y=Math.atan2(x-f.x,z-f.z)+pi;f.x=x;f.z=z;f.o.position.set(x,hoehe(x,z)+.55+.28*Math.sin(w*2.7)+.1*Math.sin(t*6+f.i),z);const q=Math.sin(t*19+f.i)*1.05+.25;f.a.rotation.z=q;f.b.rotation.z=-q})
    voegel.forEach(v=>{v.o.visible=tag>.3;const w=t*.09+v.i*.22;v.o.position.set(-10+46*Math.cos(w),24+v.i*1.1+2*Math.sin(w*3),-45+30*Math.sin(w));v.o.rotation.y=-w+pi;v.o.rotation.z=.3;const q=.5*Math.sin(t*6+v.i)*Math.max(0,Math.sin(t*.6+v.i*.5));v.a.rotation.z=q;v.b.rotation.z=-q})
    muecken.visible=tag>.35;for(let i=0;i<M;i++){const h=i%3,x=[6,-6,1][h]+Math.sin(t*(1.1+i%7*.13)+i*3)*.8,z=[8,6,-7][h]+Math.cos(t*(1.3+i%5*.17)+i*5)*.8;mp[i*3]=x;mp[i*3+1]=hoehe(x,z)+1.5+.5*Math.sin(t*(1.7+i%4*.2)+i*7);mp[i*3+2]=z}mg.attributes.position.needsUpdate=true
  }}
})()
// Sichtbarer Lichtkegel für Lampen, die nicht deine sind.
export function lichtkegel(laenge=16,r=3.2){const g=new T.ConeGeometry(r,laenge,28,1,true);g.translate(0,-laenge/2,0);g.rotateX(-pi/2)
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{kraft:{value:1}},vertexShader:'varying float l;varying vec3 n,v;void main(){l=position.z/'+laenge.toFixed(1)+';vec4 q=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
    fragmentShader:'varying float l;varying vec3 n,v;uniform float kraft;void main(){float a=pow(clamp(abs(dot(n,v)),0.,1.),1.6)*pow(clamp(1.-l,0.,1.),1.7)*.34*kraft;gl_FragColor=vec4(vec3(1.,.9,.7)*a,a);}'}));m.frustumCulled=false;return m}
