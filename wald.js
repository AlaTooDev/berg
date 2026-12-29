// Bäume: Nadelzweige und Laub als feine gemalte Karten an echten Ästen. Alle Formen sind einen Meter hoch und werden beim Setzen vergrößert.
import * as T from './three.js'
const pi=Math.PI,C=T.Color
export const wehen={value:0}
function maltuch(malen){const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.fillStyle='#fff';x.lineCap='round';malen(x,n);x.globalAlpha=1;x.fillStyle='#fff';x.fillRect(0,0,14,14)
  // Unter den durchsichtigen Stellen liegt dieselbe Farbe, sonst entstehen helle Säume.
  const d=x.getImageData(0,0,n,n);for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]<8){d.data[i]=d.data[i+1]=d.data[i+2]=190}x.putImageData(d,0,0)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const zweigbild=w=>maltuch((x,n)=>{
  // Ein Ast von links nach rechts, Seitentriebe nach vorn, daran die Nadeln.
  const strich=(a,b,c,d,s,h)=>{x.strokeStyle=`rgb(${h},${h},${h})`;x.lineWidth=s;x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}
  strich(0,n/2,n-6,n/2,5,120)
  for(let i=0;i<30;i++){const t=.03+i/31,s=i%2?1:-1,L=n*.46*(1-t)**.72*(.72+.4*w())+7,a=.82+.25*w(),X=t*n,Y=n/2;const ex=X+Math.cos(a)*L*.72,ey=Y+s*Math.sin(a)*L;strich(X,Y,ex,ey,2.6,125)
    const m=Math.ceil(L/3.4);for(let k=0;k<m;k++){const u=k/m,px=X+(ex-X)*u,py=Y+(ey-Y)*u,l=9*(1-.4*u)+3*w(),h=165+90*w();for(const q of [-1,1]){const b=s*a+q*(.75+.3*w());strich(px,py,px+Math.cos(b)*l,py+Math.sin(b)*l,1.7,h|0)}}}
  for(let k=0;k<70;k++){const px=k/70*n,l=9*(1-k/90),h=190+60*w();for(const q of [-1,1])strich(px,n/2,px+l*.75,n/2+q*l,1.7,h|0)}
})
const laubbild=w=>maltuch((x,n)=>{for(let i=0;i<78;i++){const a=w()*2*pi,r=n*.44*Math.sqrt(w()),px=n/2+Math.cos(a)*r,py=n/2+Math.sin(a)*r,s=9+9*w(),h=150+105*w()|0;x.save();x.translate(px,py);x.rotate(w()*6.3);x.fillStyle=`rgb(${h},${h},${h*.96|0})`;x.beginPath();x.ellipse(0,0,s,s*.52,0,0,7);x.fill();x.strokeStyle='rgba(110,110,100,.6)';x.lineWidth=1;x.beginPath();x.moveTo(-s,0);x.lineTo(s,0);x.stroke();x.restore()}})
function stoff(map){
  const m=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.36})
  m.onBeforeCompile=s=>{s.uniforms.zeit=wehen
    s.vertexShader='uniform float zeit;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;
    #ifdef USE_INSTANCING
    float ph=instanceMatrix[3].x*.4+instanceMatrix[3].z*.3,boe=.6+.4*sin(zeit*.5+ph*.3);transformed.xz+=vec2(.8,.5)*.018*position.y*position.y*sin(zeit*.9+ph)*boe+.02*length(position.xz)*sin(zeit*2.3+position.y*11.+ph+position.x*9.)*boe;transformed.y+=.012*length(position.xz)*sin(zeit*1.9+position.y*17.+ph)*boe;
    #endif`)
    // Aus der Ferne bleiben feine Nadeln dicht, statt sich aufzulösen.
    s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <map_fragment>','#include <map_fragment>\nvec2 fein=vMapUv*256.;float stu=max(0.,.5*log2(max(dot(dFdx(fein),dFdx(fein)),dot(dFdy(fein),dFdy(fein)))));diffuseColor.a*=1.+stu*.32;')}
  return m}
export function waldstoffe(w){return {nadel:stoff(zweigbild(w)),laub:stoff(laubbild(w))}}
class Form{
  constructor(w){this.w=w;this.p=[];this.n=[];this.c=[];this.u=[]}
  punkt(p,n,c,u){this.p.push(...p);this.n.push(...n);this.c.push(...c);this.u.push(...u)}
  viereck(a,b,c,d,n,f,u=[[0,0],[1,0],[1,1],[0,1]]){for(const [q,i] of [[a,0],[b,1],[c,2],[a,0],[c,2],[d,3]])this.punkt(q,n,Array.isArray(f[0])?f[i]:f,u[i])}
  rohr(a,b,r,s,f,e=6){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A).normalize(),x=new T.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),z=d.clone().cross(x),q=(o,w,r)=>[o.x+(x.x*Math.cos(w)+z.x*Math.sin(w))*r,o.y+(x.y*Math.cos(w)+z.y*Math.sin(w))*r,o.z+(x.z*Math.cos(w)+z.z*Math.sin(w))*r]
    for(let i=0;i<e;i++){const v=i/e*2*pi,w=(i+1)/e*2*pi,m=(v+w)/2,n=[x.x*Math.cos(m)+z.x*Math.sin(m),x.y*Math.cos(m)+z.y*Math.sin(m),x.z*Math.cos(m)+z.z*Math.sin(m)],k=.8+.4*this.w();this.viereck(q(A,v,r),q(A,w,r),q(B,w,s),q(B,v,s),n,f.map(c=>c*k),[[.02,.98],[.02,.98],[.02,.98],[.02,.98]])}}
  fertig(){const g=new T.BufferGeometry();for(const [k,a,m] of [['position',this.p,3],['normal',this.n,3],['color',this.c,3],['uv',this.u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,m));return g}
}
// Nadelbaum: Astquirle, die mit dem Alter hängen. breite, haengen und dichte machen daraus Fichte, Jungbaum, Lärche oder toten Baum.
export function nadelbaum(w,{lagen=22,aeste=8,ab=.1,breite=.21,haengen=.5,farbe=[.05,.14,.07],spitze=[.12,.26,.1],stamm=.017,luecke=.06,glied=3,tot=false,form=.8}={}){
  const f=new Form(w),rinde=tot?[.32,.29,.25]:[.16,.095,.06]
  f.rohr([0,-.02,0],[0,.5,0],stamm*1.25,stamm*.72,rinde,8);f.rohr([0,.5,0],[0,.99,0],stamm*.72,.002,rinde,6)
  for(let l=0;l<lagen;l++){const u=l/lagen,y=ab+(.965-ab)*u,R=breite*(1-u)**form+.014
    for(let i=0;i<aeste;i++){if(w()<luecke)continue
      const a=(i+l*.39)*2*pi/aeste+(w()-.5)*.5,L=R*(.66+.62*w()),y0=y+(w()-.5)*.03,h=haengen*(1.15-u*.9)*(.75+.5*w()),b=L*(tot?.2:.5),c=Math.cos(a),s=Math.sin(a),hell=.72+.56*w()
      if(tot){if(w()<.5)f.rohr([0,y0,0],[c*L,y0-L*h*.5,s*L],.0045,.001,rinde,3);continue}
      const P=(t,q)=>{const r=L*t,y=y0+L*(.16*t-h*t*t)-Math.abs(q)*L*.13*(.4+t);return [c*r-s*q*b,y,s*r+c*q*b]},n=[c*.62,.72,s*.62],F=t=>farbe.map((v,j)=>(v+(spitze[j]-v)*t)*hell*(.55+.45*Math.min(1,.4+u*.4+t*.5)))
      for(let k=0;k<glied;k++){const t=k/glied,e=(k+1)/glied;f.viereck(P(t,-1),P(e,-1),P(e,0),P(t,0),n,[F(t),F(e),F(e),F(t)],[[t,0],[e,0],[e,.5],[t,.5]]);f.viereck(P(t,0),P(e,0),P(e,1),P(t,1),n,[F(t),F(e),F(e),F(t)],[[t,.5],[e,.5],[e,1],[t,1]])}
    }}
  if(!tot)for(let k=0;k<3;k++){const a=k*pi/3,c=Math.cos(a)*.016,s=Math.sin(a)*.016;f.viereck([-c,.93,-s],[-c*.2,1.01,-s*.2],[c*.2,1.01,s*.2],[c,.93,s],[0,.8,.4],farbe,[[0,.2],[1,.4],[1,.6],[0,.8]])}
  return f.fertig()
}
// Laubbaum: Stamm gabelt sich in Äste, an jedem Ende sitzt ein Laubballen aus gekreuzten Karten.
export function laubbaum(w,{ballen=15,karten=26,stamm=.022,ab=.26,breite=.27,farbe=[.09,.19,.04],hellf=[.2,.33,.08],rinde=[.2,.15,.11]}={}){
  const f=new Form(w),top=[.02,.52,.01];f.rohr([0,-.02,0],[.01,ab,0],stamm*1.3,stamm,rinde,8);f.rohr([.01,ab,0],top,stamm,stamm*.5,rinde,6)
  for(let i=0;i<ballen;i++){const a=i*2.4+w()*.6,u=i/(ballen-1),r=breite*Math.sin(.6+u*2.3)*(.45+.5*w()),m=[Math.cos(a)*r,ab+.12+(.98-ab-.24)*u+(w()-.5)*.05,Math.sin(a)*r],von=[.01+.01*u,ab+(.52-ab)*Math.min(1,u*1.2)*w(),0],g=.13+.05*w();f.rohr(von,m,stamm*.42,stamm*.12,rinde,4)
    for(let k=0;k<karten;k++){const h=w()*2-1,b=w()*2*pi,s=Math.sqrt(1-h*h),n=[Math.cos(b)*s,h,Math.sin(b)*s],q=.7+.35*w(),o=n.map((v,j)=>m[j]+v*g*q*(j===1?.72:1)),t=w()*pi,e=new T.Vector3(...n).cross(new T.Vector3(Math.cos(t),.3,Math.sin(t))).normalize(),z=new T.Vector3(...n).cross(e).normalize(),d=.055+.03*w()
      const E=(i,j)=>[o[0]+(e.x*i+z.x*j)*d+n[0]*.01,o[1]+(e.y*i+z.y*j)*d,o[2]+(e.z*i+z.z*j)*d],l=(.45+.55*Math.max(0,h*.6+.4))*(.7+.6*w());f.viereck(E(-1,-1),E(1,-1),E(1,1),E(-1,1),[n[0]*.7,n[1]*.5+.55,n[2]*.7],farbe.map((v,j)=>(v+(hellf[j]-v)*(h*.5+.5))*l))}}
  return f.fertig()
}
// Strauch: niedrige Karten im Halbkreis. Mit Blüten wird daraus eine Alpenrose, mit Nadeln eine Latsche.
export function strauch(w,{karten=46,hoch=.75,farbe=[.05,.13,.05],hellf=[.13,.25,.07],bluete=null}={}){
  const f=new Form(w);for(let k=0;k<karten;k++){const a=w()*2*pi,h=w()**.8,r=Math.sqrt(1-h*h*.85)*(.55+.45*w()),o=[Math.cos(a)*r,h*hoch*(.65+.35*w())+.05,Math.sin(a)*r],n=[Math.cos(a)*(1-h),.45+h,Math.sin(a)*(1-h)],t=w()*pi,d=.26+.16*w(),F=bluete&&w()<.3?bluete:farbe.map((v,j)=>(v+(hellf[j]-v)*h)*(.65+.6*w())),c=Math.cos(t)*d,s=Math.sin(t)*d,q=(w()-.5)*.5
    f.viereck([o[0]-c,o[1]-d*.7,o[2]-s],[o[0]+c,o[1]-d*.7,o[2]+s],[o[0]+c+n[0]*q,o[1]+d*.7,o[2]+s+n[2]*q],[o[0]-c+n[0]*q,o[1]+d*.7,o[2]-s+n[2]*q],n,F)}
  return f.fertig()
}
