// Filmlook: weiches Leuchten um Sonne, Feuer und Augen, dazu Farbe, Korn und dunkler Rand. Alles klein gerechnet, damit Handys mitkommen.
import * as T from './three.js'
const ecke='varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}'
export function filmlook(maler){
  const gl=maler.getContext();if(!gl.getExtension('EXT_color_buffer_float')&&!gl.getExtension('EXT_color_buffer_half_float'))return null
  const ziel=(n=0,tiefe=false)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:n,depthBuffer:tiefe}),voll=ziel(4,true),a=ziel(),b=ziel(),c=ziel(),d=ziel()
  const kam=new T.OrthographicCamera(-1,1,1,-1,0,1),flaeche=new T.Mesh(new T.PlaneGeometry(2,2)),raum=new T.Scene();flaeche.frustumCulled=false;raum.add(flaeche)
  const mat=(f,u)=>new T.ShaderMaterial({vertexShader:ecke,fragmentShader:'varying vec2 q;uniform sampler2D t;uniform vec2 s;'+f,uniforms:{t:{value:null},s:{value:new T.Vector2},...u},depthTest:false,depthWrite:false})
  const hell=mat('void main(){vec3 c=min(vec3(9.),(texture2D(t,q+s*vec2(-1.,-1.)).rgb+texture2D(t,q+s*vec2(1.,-1.)).rgb+texture2D(t,q+s*vec2(-1.,1.)).rgb+texture2D(t,q+s).rgb)*.25);float h=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.75,1.9,h),1.);}'),
    weich=mat('void main(){vec3 c=texture2D(t,q).rgb*.227;c+=(texture2D(t,q+s*1.385).rgb+texture2D(t,q-s*1.385).rgb)*.316;c+=(texture2D(t,q+s*3.231).rgb+texture2D(t,q-s*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}'),
    ende=mat(`uniform sampler2D g1,g2;uniform float zeit,nacht,staerke;void main(){vec3 c=texture2D(t,q).rgb+(texture2D(g1,q).rgb*.42+texture2D(g2,q).rgb*.5)*staerke;
      float l=dot(c,vec3(.25,.63,.12));c=max(vec3(0.),mix(vec3(l),c,1.02));c=mix(c,c*c/(l+.16)*1.1,.3);
      
      // Nachts sieht das Auge in dunklen Flächen kaum Farbe. Lampen und Feuer bleiben warm.
      float dk=nacht*.42*(1.-smoothstep(.05,.4,l));c=mix(c,l*vec3(.78,.98,1.5),dk);
      vec2 r=q-.5;c*=1.-dot(r,r)*.8;gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float k=fract(sin(dot(gl_FragCoord.xy+fract(zeit*7.)*91.,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor.rgb+=k*mix(.034,.026,nacht);}`,{g1:{value:c.texture},g2:{value:d.texture},zeit:{value:0},nacht:{value:0},staerke:{value:1}})
  const zug=(m,von,nach)=>{m.uniforms.t.value=von.texture;flaeche.material=m;maler.setRenderTarget(nach);maler.render(raum,kam)}
  return {groesse(){const s=maler.getDrawingBufferSize(new T.Vector2),w=s.x,h=s.y;voll.setSize(w,h);a.setSize(w>>2,h>>2);c.setSize(w>>2,h>>2);b.setSize(w>>4,h>>4);d.setSize(w>>4,h>>4);this.w=w;this.h=h},
    bild(szene,kamera,t,nacht){maler.setRenderTarget(voll);maler.render(szene,kamera)
      const {w,h}=this;hell.uniforms.s.value.set(1/w,1/h);zug(hell,voll,a)
      weich.uniforms.s.value.set(4/w,0);zug(weich,a,c);weich.uniforms.s.value.set(0,4/h);zug(weich,c,a)
      weich.uniforms.s.value.set(12/w,0);zug(weich,a,b);weich.uniforms.s.value.set(0,20/h);zug(weich,b,d);weich.uniforms.s.value.set(20/w,0);zug(weich,d,b)
      ende.uniforms.g1.value=a.texture;ende.uniforms.g2.value=b.texture;ende.uniforms.zeit.value=t%60;ende.uniforms.nacht.value=nacht;zug(ende,voll,null)}}
}
