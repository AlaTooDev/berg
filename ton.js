// Ton: mitgelieferte Stimmen und Effekte, dazu hier berechnete Laute (Atem, Schnauben, Glocken, Wind).
import {dialog} from './dialog.js'
const EFFEKTE=['holzfx','bodenfx','metallfx','wiese','nacht','glut','tritt','rascheln','heulen','morgen','zelt','klick','almwiese','bergnacht','grundton','herdenglocken','plaetschern','fichtenwind','biene','fliege','knarzen','zeitsog','atem','schnauben','rupfen','muh','eule','tuerstoss','stoffzerren','trampeln']
const SCHLEIFE=['almwiese','bergnacht','grundton','herdenglocken','plaetschern','wiese','nacht','glut','morgen']
export class Ton{
  constructor(ctx){
    this.ctx=ctx;this.clips={};this.schleifen={};this.lebend=new Set();this.spurBis=0
    const k=this.aus=ctx.createDynamicsCompressor();k.threshold.value=-12;k.ratio.value=4;k.attack.value=.004;
    // Geräusche und Stimmen haben getrennte Wege. So drückt ein lauter Knall nie einen Satz weg. Am Ende fängt ein Begrenzer Spitzen ab.
    const e=this.ende=ctx.createDynamicsCompressor();e.threshold.value=-3;e.knee.value=0;e.ratio.value=20;e.attack.value=.002;e.release.value=.12;k.connect(e);e.connect(ctx.destination);this.sprache=ctx.createGain();this.sprache.connect(e)
    this.messer=ctx.createAnalyser();this.messer.fftSize=1024;e.connect(this.messer);this.probe=new Float32Array(1024);this.eigen=0
    this.haupt=ctx.createGain();this.haupt.connect(k)
    const s=ctx.sampleRate,b=ctx.createBuffer(2,s*2.6,s)
    for(let c=0;c<2;c++){const d=b.getChannelData(c);let t=0;for(let i=900;i<d.length;i++){t+=((Math.random()*2-1)-t)*.42;d[i]=t*(1-i/d.length)**3.2*(i<s*.35&&i%4001<700?1.7:1)}}
    this.hall=ctx.createConvolver();this.hall.buffer=b;const n=ctx.createGain();n.gain.value=.55;this.hall.connect(n);n.connect(this.haupt)
    this.baue()
    this.bereit=Promise.all([...EFFEKTE.map(n=>['sound/',n]),...Object.keys(dialog).map(n=>['stimmen/',n])].map(async([o,n])=>{
      for(let v=0;v<2;v++)try{let r;for(let i=0;i<4;i++)try{r=await fetch('./'+o+n+'.mp3');break}catch(e){if(i===3)throw e;await new Promise(o=>setTimeout(o,400*(i+1)))};if(!r.ok)throw 0;const b=await ctx.decodeAudioData(await r.arrayBuffer());this.clips[n]=SCHLEIFE.includes(n)?this.naht(b):b;return}catch{}
    }))
  }
  // Schleifen ohne hörbare Naht: Das Ende wird in den Anfang geblendet.
  naht(b){const s=b.sampleRate,r=Math.floor(.05*s),f=Math.floor(Math.min(1.2,b.duration*.15)*s),n=b.length-2*r-f,o=this.ctx.createBuffer(b.numberOfChannels,n,s);for(let c=0;c<b.numberOfChannels;c++){const a=b.getChannelData(c),d=o.getChannelData(c);for(let i=0;i<n;i++)d[i]=a[r+i];for(let i=0;i<f;i++){const t=i/f*Math.PI/2;d[i]=a[r+i]*Math.sin(t)+a[r+n+i]*Math.cos(t)}}return o}
  // Wie laut das Spiel selbst gerade ist. Das Mikro zieht das ab, damit es keine Geräusche aus dem Lautsprecher für deine Stimme hält.
  eigenpegel(){this.messer.getFloatTimeDomainData(this.probe);let e=0;for(const v of this.probe)e+=v*v;return this.eigen=Math.max(Math.sqrt(e/1024),this.eigen*.93)}
  // Kleine Klangwerkstatt: füllt einen Puffer mit einer Formel.
  mache(name,sek,f,gl=1){const s=this.ctx.sampleRate,b=this.ctx.createBuffer(1,Math.ceil(sek*s),s),d=b.getChannelData(0);let y=0,z=0;const T={r:()=>Math.random()*2-1,tief:(x,a)=>(y+=(x-y)*a),tief2:(x,a)=>(z+=(x-z)*a)};let m=.001;for(let i=0;i<d.length;i++){d[i]=f(i/s,T);m=Math.max(m,Math.abs(d[i]))}for(let i=0;i<d.length;i++)d[i]*=gl*.8/m*Math.min(1,i/60,(d.length-i)/400);this.clips[name]=b}
  baue(){
    const e=Math.exp,S=Math.sin,P=Math.PI*2,h=(t,a,b,c)=>t<a?t/a:t<b?1:Math.max(0,1-(t-b)/c)
    // Großer, warmer Atem direkt neben dir: ein und langsam wieder aus.
    this.mache('atem',2.9,(t,T)=>{const ein=h(t,.5,.7,.35),aus=t>1.15?h(t-1.15,.18,.5,1.1):0;const r=T.r();return T.tief(r,.035+.07*aus)*(ein*.5+aus*1.25)*(1+.25*S(P*23*t)*aus)})
    this.mache('schnauben',.75,(t,T)=>T.tief(T.r(),.13+.12*e(-t*9))*h(t,.02,.14,.5)*(1+.7*S(P*31*t)))
    this.mache('rupfen',.42,(t,T)=>(T.r()-T.tief(T.r(),.3))*(e(-((t-.05)**2)*900)+.8*e(-((t-.2)**2)*260))*(.4+.6*Math.random()))
    this.mache('huf',.28,(t,T)=>S(P*(62-60*t)*t)*e(-t*19)+T.tief(T.r(),.09)*e(-t*26)*1.5)
    this.mache('herz',.75,t=>S(P*46*t)*e(-t*17)+(t>.24?.7*S(P*40*(t-.24))*e(-(t-.24)*17):0))
    this.mache('nass',1.1,(t,T)=>(T.tief(T.r(),.22+.14*S(t*21))-T.tief2(T.r(),.03)*.4)*h(t,.12,.5,.55)*(.5+.5*S(P*7.3*t)**2))
    const g=(name,f,sek,q)=>this.mache(name,sek,t=>[1,1.504,2.31,2.94,4.1].reduce((s,m,i)=>s+S(P*f*m*t+i)*[1,.8,.45,.3,.18][i]*e(-t*q*(1+i*.7)),0))
    g('glocke1',452,1.5,3.2);g('glocke2',538,1.4,3.6);g('glocke3',391,1.7,2.8)
    // Muhen: Sägezahn mit wandernden Formanten. Nur im Finale zu hören.
    {let a=0,b1=0,b2=0,c1=0,c2=0;const s=this.ctx.sampleRate;this.mache('muh',2.3,(t,T)=>{const f=96+52*h(t,.35,1.2,.9)+2.4*S(P*5.2*t);a=(a+f/s)%1;const q=(2*a-1)*.8+T.r()*.05,F=240+330*h(t-.25,.4,.95,.7),w=P*F/s,r=.987;const y=q+2*r*Math.cos(w)*b1-r*r*b2;b2=b1;b1=y;const w2=P*(F*2.3+190)/s,r2=.982,y2=q+2*r2*Math.cos(w2)*c1-r2*r2*c2;c2=c1;c1=y2;return (y*.7+y2*.35)*h(t,.22,1.45,.75)})}
    this.mache('eule',1.9,t=>S(P*(372+9*S(P*5*t))*t)*(h(t,.05,.24,.12)+.9*(t>.75?h(t-.75,.06,.42,.3):0)))
    this.mache('huii',1.3,(t,T)=>T.tief(T.r(),.05+.05*S(t*3))*h(t,.35,.55,.7))
    this.mache('klopfen',1.05,(t,T)=>[0,.27,.56].reduce((s,o)=>t<o?s:s+(S(P*138*(t-o))+.6*S(P*221*(t-o))+T.r()*.3*e(-(t-o)*160))*e(-(t-o)*26),0))
    // Ohne Mikro pfeifst du. Die Melodie wird in jedem Spiel neu gewürfelt.
    const n=[0,1,2].map(()=>1050*2**([0,2,4,7,9][Math.floor(Math.random()*5)]/12));let ph=0;const s=this.ctx.sampleRate
    this.mache('pfiff',1.15,(t,T)=>{const i=Math.min(2,Math.floor(t/.33)),u=t-i*.33;ph+=P*(n[i]*(1+.03*e(-u*30)*-1+.006*S(P*6*t)))/s;return (S(ph)+T.tief(T.r(),.4)*.1)*h(u,.03,i<2?.24:.33,.1)})
  }
  spiele(was,{v=1,x,z,y=1.2,schleife=false,tempo=1,tief=0,hoch=0,hall=0,nah=2.5,rolle=1,rede=false}={}){
    const c=this.ctx,b=typeof was==='string'?this.clips[was]:was;if(!b||c.state==='closed')return null
    const q=c.createBufferSource(),g=c.createGain();q.buffer=b;q.loop=schleife;q.playbackRate.value=tempo;g.gain.value=v;let e=q;const wohin=rede?this.sprache:this.haupt
    if(tief){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=tief;e.connect(f);e=f}
    if(hoch){const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=hoch;e.connect(f);e=f}
    e.connect(g);let p=null
    if(x!==undefined){p=c.createPanner();p.panningModel=rede?'equalpower':'HRTF';p.distanceModel='inverse';p.refDistance=nah;p.rolloffFactor=rolle;this.ort(p,x,y,z,true);g.connect(p);if(rede){const a=c.createGain(),m=c.createGain();a.gain.value=.62;m.gain.value=tief||hall>.3?.08:.4;p.connect(a);a.connect(wohin);g.connect(m);m.connect(wohin)}else p.connect(wohin)}else g.connect(wohin)
    if(hall){const w=c.createGain();w.gain.value=hall;(p||g).connect(w);w.connect(this.hall)}
    const o={q,g,p,ende:c.currentTime+b.duration/tempo,dauer:b.duration/tempo,setze:(x,z,y=1.2)=>p&&this.ort(p,x,y,z),laut:(v,t=.2)=>g.gain.setTargetAtTime(v,c.currentTime,t),halt:(t=.1)=>{g.gain.setTargetAtTime(0,c.currentTime,t/3);try{q.stop(c.currentTime+t*1.5)}catch{}}}
    this.lebend.add(o);q.onended=()=>{this.lebend.delete(o);q.disconnect();g.disconnect();p?.disconnect()};q.start();return o
  }
  // Weich nachführen statt springen, sonst knistert jede Kopfbewegung.
  ort(p,x,y,z,gleich=false){if(!p.positionX)return p.setPosition(x,y,z);const t=this.ctx.currentTime;for(const [a,v] of [[p.positionX,x],[p.positionY,y],[p.positionZ,z]])gleich?a.value=v:a.setTargetAtTime(v,t,.05)}
  ohr(x,y,z,yaw){const l=this.ctx.listener,a=-Math.sin(yaw),b=-Math.cos(yaw);if(l.positionX){const t=this.ctx.currentTime,w=this.weit&&Math.hypot(x-this.weit[0],z-this.weit[1])<3,s=(p,v)=>w?p.setTargetAtTime(v,t,.04):(p.cancelScheduledValues(t),p.value=v);this.weit=[x,z];s(l.positionX,x);s(l.positionY,y);s(l.positionZ,z);s(l.forwardX,a);s(l.forwardZ,b);if(!this.kopf){this.kopf=1;l.forwardY.value=0;l.upX.value=0;l.upY.value=1;l.upZ.value=0}}else{l.setPosition(x,y,z);l.setOrientation(a,0,b,0,1,0)}}
  // Grundklang aus Wiese, Nacht, Feuer und einem kaum hörbaren tiefen Ton für die Spannung.
  atmo({tag=0,nacht=0,morgen=0,feuer=0,spannung=0,glocken=0,wasser=[0,0],ohr=[0,0],x,z}){
    for(const n of ['wiese','almwiese','nacht','bergnacht','grundton','herdenglocken','glut','morgen','plaetschern'])if(!this.schleifen[n]&&this.clips[n])this.schleifen[n]=this.spiele(n,{v:0,schleife:true,...(n==='glut'?{x,z,y:.3,nah:1.6}:n==='plaetschern'?{x:wasser[0],z:wasser[1],y:.3,nah:2.2,rolle:1.3}:{})})
    const S=this.schleifen,l=this.leise?.25:1;S.wiese?.laut(tag*.14*l,.8);S.almwiese?.laut(Math.max(0,tag-.2)*.9*l,.8);S.nacht?.laut(nacht*.13*(1-.75*spannung),.8);S.bergnacht?.laut((nacht+.4*tag*(tag<.6))*.75*(1-.5*spannung),.8);S.glut?.laut(feuer*.95,.4);S.morgen?.laut(morgen*.4,1.5);S.herdenglocken?.laut(glocken*.55,2);S.grundton?.laut(.75*spannung**1.5,1.5);S.plaetschern?.laut(.55*l,.8)
    // Ab und zu fährt eine Böe durch die Fichten. Weit weg ruft der Kauz.
    const t=this.ctx.currentTime;if(nacht>.6&&t>(this.boeAb||0)){this.boeAb=t+16+Math.random()*18;const a=Math.random()*6.28;if(Math.random()<.8)this.spiele('fichtenwind',{x:ohr[0]+Math.cos(a)*14,z:ohr[1]+Math.sin(a)*14,y:6,v:.55,nah:9,hall:.15});else if(spannung<.5)this.spiele('eule',{x:ohr[0]+Math.cos(a)*40,z:ohr[1]+Math.sin(a)*40,y:9,v:.5,nah:16,hall:.6})}
    if(!this.brumm){const c=this.ctx,g=c.createGain(),f=c.createBiquadFilter();g.gain.value=0;f.type='lowpass';f.frequency.value=190;for(const [q,d] of [[43.6,0],[43.9,0],[65.1,-1],[92.7,-2]]){const o=c.createOscillator(),w=c.createGain();o.type='sawtooth';o.frequency.value=q;w.gain.value=[1,1,.45,.25][-d+0]||.3;o.connect(w);w.connect(f);o.start()}f.connect(g);g.connect(this.haupt);this.brumm={g,f}}
    this.brumm.g.gain.setTargetAtTime(.05*spannung**1.4,this.ctx.currentTime,1.2);this.brumm.f.frequency.setTargetAtTime(90+260*spannung,this.ctx.currentTime,1.5)
  }
  stille(){for(const o of this.lebend)try{o.q.stop()}catch{}this.lebend.clear();this.schleifen={};this.leise=false;if(this.brumm)this.brumm.g.gain.value=0}
}
