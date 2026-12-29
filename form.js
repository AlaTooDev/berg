// Formbaukasten: Aus einfachen Kapseln und Kugeln wird eine weiche, geschlossene Haut.
// So sehen Kühe, Menschen und Hände gewachsen aus, ohne dass fertige Modelle geladen werden.
import * as T from './three.js'

const mischen=(a,b,k)=>{const h=Math.max(0,Math.min(1,.5+.5*(b-a)/k));return b+(a-b)*h-k*h*(1-h)}

// Teile: {a:[x,y,z], b?:[x,y,z], r, r2?, c:farbe} oder Ellipsoid {a, s:[x,y,z], c}
export function forme(teile,{zelle=.05,k=.06}={}){
  const P=teile.map(t=>{
    const b=t.b||t.a,col=new T.Color(t.c)
    const u=[b[0]-t.a[0],b[1]-t.a[1],b[2]-t.a[2]]
    return {a:t.a,u,l:u[0]**2+u[1]**2+u[2]**2,r:t.r,r2:t.r2??t.r,s:t.s,m:t.s&&Math.min(...t.s),k:t.k??k,
      c:[col.r,col.g,col.b],w:t.w??1}
  })
  const teil=(p,x,y,z)=>{
    x-=p.a[0];y-=p.a[1];z-=p.a[2]
    if(p.s){
      const q=Math.hypot(x/p.s[0],y/p.s[1],z/p.s[2]),g=Math.hypot(x/p.s[0]**2,y/p.s[1]**2,z/p.s[2]**2)
      return g<1e-6?-p.m:q*(q-1)/g
    }
    const h=p.l?Math.max(0,Math.min(1,(x*p.u[0]+y*p.u[1]+z*p.u[2])/p.l)):0
    return Math.hypot(x-p.u[0]*h,y-p.u[1]*h,z-p.u[2]*h)-(p.r+(p.r2-p.r)*h)
  }
  const feld=(x,y,z)=>{let d=9;for(const p of P)d=mischen(d,teil(p,x,y,z),p.k);return d}
  const lo=[9,9,9],hi=[-9,-9,-9]
  for(const t of teile)for(const e of [t.a,t.b||t.a])for(let i=0;i<3;i++){
    const r=(t.s?t.s[i]:Math.max(t.r,t.r2??0))+zelle*2.2
    lo[i]=Math.min(lo[i],e[i]-r);hi[i]=Math.max(hi[i],e[i]+r)
  }
  const n=lo.map((v,i)=>Math.ceil((hi[i]-v)/zelle)+1),[X,Y,Z]=n
  const f=new Float32Array(X*Y*Z),id=(i,j,l)=>i+X*(j+Y*l)
  for(let l=0;l<Z;l++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)f[id(i,j,l)]=feld(lo[0]+i*zelle,lo[1]+j*zelle,lo[2]+l*zelle)
  // Surface Nets: ein Punkt pro Zelle, durch die die Oberfläche läuft.
  const nr=new Int32Array(X*Y*Z).fill(-1),pos=[],nor=[],col=[],idx=[]
  for(let l=0;l<Z-1;l++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
    let sx=0,sy=0,sz=0,c=0
    const w=(a,b,d)=>f[id(i+a,j+b,l+d)]
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){
      let p=w(0,a,b),q=w(1,a,b);if(p<0!==q<0){sx+=p/(p-q);sy+=a;sz+=b;c++}
      p=w(a,0,b);q=w(a,1,b);if(p<0!==q<0){sx+=a;sy+=p/(p-q);sz+=b;c++}
      p=w(a,b,0);q=w(a,b,1);if(p<0!==q<0){sx+=a;sy+=b;sz+=p/(p-q);c++}
    }
    if(!c)continue
    const x=lo[0]+(i+sx/c)*zelle,y=lo[1]+(j+sy/c)*zelle,z=lo[2]+(l+sz/c)*zelle,e=zelle*.5
    nr[id(i,j,l)]=pos.length/3;pos.push(x,y,z)
    const gx=feld(x+e,y,z)-feld(x-e,y,z),gy=feld(x,y+e,z)-feld(x,y-e,z),gz=feld(x,y,z+e)-feld(x,y,z-e),g=Math.hypot(gx,gy,gz)||1
    nor.push(gx/g,gy/g,gz/g)
    let r=0,gr=0,bl=0,ws=0
    for(const p of P){const v=p.w*Math.exp(-Math.max(-.02,teil(p,x,y,z))*130);ws+=v;r+=v*p.c[0];gr+=v*p.c[1];bl+=v*p.c[2]}
    col.push(r/ws,gr/ws,bl/ws)
  }
  const quad=(a,b,c,d,um)=>{if(a<0||b<0||c<0||d<0)return;um?idx.push(a,c,b,a,d,c):idx.push(a,b,c,a,c,d)}
  for(let l=1;l<Z-1;l++)for(let j=1;j<Y-1;j++)for(let i=1;i<X-1;i++){
    const o=f[id(i,j,l)]<0
    if(o!==f[id(i+1,j,l)]<0)quad(nr[id(i,j-1,l-1)],nr[id(i,j,l-1)],nr[id(i,j,l)],nr[id(i,j-1,l)],!o)
    if(o!==f[id(i,j+1,l)]<0)quad(nr[id(i-1,j,l-1)],nr[id(i-1,j,l)],nr[id(i,j,l)],nr[id(i,j,l-1)],!o)
    if(o!==f[id(i,j,l+1)]<0)quad(nr[id(i-1,j-1,l)],nr[id(i,j-1,l)],nr[id(i,j,l)],nr[id(i-1,j,l)],!o)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(nor,3))
  g.setAttribute('color',new T.Float32BufferAttribute(col,3))
  g.setIndex(idx)
  return g
}
