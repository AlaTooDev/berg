// Quellwolken: aus vielen Ballen gerechnet, mit Oberflächenrichtung. So trifft die Sonne jede Wolke wirklich von ihrer Seite.
import * as T from './three.js'
const V=T.Vector3
function atlas(wuerfel){
  const W=384,H=192,B=W*2,Q=H*2,bild=new Uint8Array(B*Q*4),N=64,g=new Float32Array(N*N).map(wuerfel)
  const r=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(m,n)=>g[(n&63)*N+(m&63)];return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b}
  const f=(x,y)=>r(x,y)*.5+r(x*2.1,y*2.1)*.27+r(x*4.3,y*4.3)*.15+r(x*8.7,y*8.7)*.08
  for(let w=0;w<4;w++){
    let al=new Float32Array(W*H),z=new Float32Array(W*H);const nx=new Float32Array(W*H),ny=new Float32Array(W*H)
    const gipfel=[0,1,2,3].map(i=>[(i-1.5)*.17+(wuerfel()-.5)*.12,(.07+wuerfel()*.21)*(i===0||i===3?.6:1)]),n=230,boden=.07
    for(let k=0;k<n;k++){
      const x=(wuerfel()+wuerfel()-1)*.41;let e=.03;for(const [a,b] of gipfel)e=Math.max(e,b*Math.exp(-(((x-a)/.1)**2)))
      const t=wuerfel()**.75,R=(.03+.05*wuerfel()**2+.018*(1-t))*(1-Math.abs(x)*1.2),cx=.5+x,cy=boden+R*.4+t*e,cz=.05*(1-t)+wuerfel()*.03
      for(let j=Math.max(0,Math.floor((cy-R*1.4)*W));j<Math.min(H,(cy+R*1.4)*W);j++)for(let i=Math.max(0,Math.floor((cx-R*1.4)*W));i<Math.min(W,(cx+R*1.4)*W);i++){
        const px=i/W,py=j/W,d=Math.hypot(px-cx,py-cy)+(f(px*30+w*9,py*30)-.5)*R*.95;if(d>R)continue
        const q=j*W+i;al[q]=Math.max(al[q],Math.min(1,(1-d/R)*1.9));z[q]=Math.max(z[q],cz+Math.sqrt(R*R-Math.max(0,d)**2))
      }
    }
    // Erst weich verschmelzen, dann die Oberfläche ablesen: ein Haufen statt vieler Kugeln.
    const weich=(a,s)=>{while(s--){const b=a.slice();for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++){const q=j*W+i;a[q]=(b[q]*2+b[q-1]+b[q+1]+b[q-W]+b[q+W]+b[q-2]+b[q+2]+b[q-2*W]+b[q+2*W])/10}}return a}
    const grob=weich(z.slice(),7);z=weich(z,2);al=weich(al,2)
    for(let j=2;j<H-2;j++)for(let i=2;i<W-2;i++){const q=j*W+i,fein=f(i*.16,j*.16+w*7)-.5,F=a=>[(a[q-1]-a[q+1])*W/2,(a[q-W]-a[q+W])*W/2],[a,b]=F(grob),[c,d]=F(z);let x=a*.75+c*.4+fein*.36,y=b*.75+d*.4+(f(i*.16+40,j*.16)-.5)*.5;const l=Math.sqrt(x*x+y*y+.55);nx[q]=x/l;ny[q]=y/l}
    const ox=(w%2)*W,oy=(w>>1)*H
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const q=j*W+i,o=((oy+j)*B+ox+i)*4,py=j/W,u=Math.max(0,Math.min(1,(py-boden+.012+.02*f(i*.05,w))/.035)),rand=Math.min(1,i/14,(W-1-i)/14,(H-1-j)/14,j/3)
      bild[o]=127+nx[q]*127;bild[o+1]=127+ny[q]*127;bild[o+2]=255*Math.min(1,Math.max(0,(py-boden)/.24));bild[o+3]=255*al[q]*u*rand}
  }
  const t=new T.DataTexture(bild,B,Q);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
export function wolken(u,wuerfel){
  // Drei Tiefen: kleine flache Bänke am Horizont, stattliche Haufen in der Mitte, wenige große oben.
  const liste=[];for(let i=0;i<34;i++){const s=i<16?0:i<28?1:2,n=[16,12,6][s],k=i-[0,16,28][s];liste.push([(k+.15+.7*wuerfel())/n*6.283+s,[.035+.05*wuerfel(),.13+.12*wuerfel(),.36+.2*wuerfel()][s],[80+60*wuerfel(),150+90*wuerfel(),220+70*wuerfel()][s],Math.floor(wuerfel()*4),wuerfel()<.5?-1:1])}
  const g=new T.InstancedBufferGeometry(),p=new T.PlaneGeometry(1,.5);g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv)
  const a=new Float32Array(liste.length*4),b=new Float32Array(liste.length);liste.forEach(([w,h,s,n,m],i)=>{a.set([w,h,s*m,n],i*4);b[i]=wuerfel()});g.setAttribute('ort',new T.InstancedBufferAttribute(a,4));g.setAttribute('los',new T.InstancedBufferAttribute(b,1));g.instanceCount=liste.length
  const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,uniforms:{...u,karte:{value:atlas(wuerfel)}},
    vertexShader:`attribute vec4 ort;attribute float los;uniform float zeit;uniform vec3 sonne;varying vec2 q;varying vec3 l;varying float hoch,nah,lo;
    void main(){float w=ort.x+zeit*.0016*(1.+los*.6);vec3 d=normalize(vec3(sin(w)*cos(ort.y),sin(ort.y),cos(w)*cos(ort.y))),r=normalize(cross(vec3(0.,1.,0.),d)),o=cross(d,r);
      q=(uv+vec2(mod(ort.w,2.),floor(ort.w/2.)))*.5;l=vec3(dot(sonne,r)*sign(ort.z),dot(sonne,o),-dot(sonne,d));nah=max(0.,dot(d,sonne));hoch=ort.y;lo=los;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(d*450.+r*position.x*ort.z+o*position.y*abs(ort.z),1.);}`,
    fragmentShader:`varying vec2 q;varying vec3 l;varying float hoch,nah,lo;uniform sampler2D karte;uniform vec3 sf,rand,zenit;uniform float wolken,hell,mond,glut;
    void main(){vec4 k=texture2D(karte,q);float a=k.a*smoothstep(lo*.75,lo*.75+.25,wolken);if(a<.01)discard;
      vec2 n=(k.xy-.498)*2.;vec3 N=normalize(vec3(n,sqrt(max(.05,1.-dot(n,n)))));float d=dot(N,normalize(l+vec3(0.,.25,0.)))*.5+.5;d=smoothstep(.22,.95,d);
      vec3 schatten=mix(rand,zenit,.27)*mix(.66,.95,k.b),licht=mix(sf*mix(1.45,.42,mond),rand,.22)*mix(.72,1.08,k.b);
      vec3 c=mix(schatten,licht,d*mix(.55,1.,k.b));
      // Vor der Sonne glüht der dünne Rand.
      c+=sf*glut*pow(nah,7.)*(1.-smoothstep(.1,1.,k.a))*.7;
      c=mix(c,rand,.72*exp(-hoch*9.));gl_FragColor=vec4(c*hell,a*mix(.96,.7,mond));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}))
  m.frustumCulled=false;m.renderOrder=-9;return m
}
