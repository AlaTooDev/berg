// Das Mikro misst nur Lautstärke und Zeit. Kurze Ausschnitte bleiben im Arbeitsspeicher und werden am Ende überschrieben.
export const MASS={ruf:.02,schrei:.11,fluester:.0055}
export class Stimme{
  constructor(ctx,{laut,fertig,eigen=()=>0}){Object.assign(this,{ctx,laut,fertig,eigen});this.selbst=0;this.leck=.06;this.an=false;this.stumm=false;this.pegel=0;this.block=[];this.start=null;this.fach='frei';this.sperre=0;this.rausch=.002;this.aktiv=0;this.spitze=0;this.lauf=0;this.fragt=false}
  // leck: Wie viel vom Spielton im Mikro ankommt. Mit Kopfhörern fast nichts, mit Lautsprecher viel.
  grenze(){const e=this.selbst*this.leck;return {f:Math.max(MASS.fluester,this.rausch*2.6,e*1.7),r:Math.max(MASS.ruf,this.rausch*5,e*2.6),s:Math.max(MASS.schrei,this.rausch*11,e*4)}}
  get spricht(){return this.start!==null}
  verwerfe(){for(const b of this.block)b.samples.fill(0);this.block=[];this.start=null;this.aktiv=0;this.spitze=0}
  // Während Stimmen aus dem Spiel kommen, hört das Mikro nicht zu. So nimmt es sich nie selbst auf.
  maske(sek){this.sperre=Math.max(this.sperre,this.ctx.currentTime+sek);if(this.start===null)this.verwerfe()}
  beende(){
    if(this.start===null||!this.block.length)return this.verwerfe()
    const s=this.ctx.sampleRate,max=this.fach==='feuer'?3.2:2.3,n=Math.min(this.block.length*1024,Math.floor(max*s)),b=this.ctx.createBuffer(1,n,s),d=b.getChannelData(0)
    let m=.001;for(let i=0;i<n;i++){d[i]=this.block[i>>10].samples[i&1023];m=Math.max(m,Math.abs(d[i]))}
    const g=Math.min(16,.8/m);for(let i=0;i<n;i++)d[i]*=g*Math.min(1,i/500,(n-i)/3000)
    const e={clip:b,fach:this.fach,spitze:this.spitze,dauer:b.duration};this.verwerfe();this.fertig(e)
  }
  hoere({data}){
    if(!this.an||this.stumm){data.samples.fill(0);this.pegel=0;return}
    const {samples,time}=data,dt=samples.length/this.ctx.sampleRate;let e=0;for(const v of samples)e+=v*v
    const rms=Math.sqrt(e/samples.length);this.selbst=this.eigen();if(time<this.sperre&&this.start===null){
      // Während Ben und Leo reden, bist du meist still. Dabei misst das Spiel, wie stark es sich selbst hört.
      if(this.selbst>.012)this.leck+=(Math.min(.5,rms/this.selbst)-this.leck)*.03
      samples.fill(0);this.pegel*=.8;return}
    this.pegel+=(rms-this.pegel)*(rms>this.pegel?.6:.2);const G=this.grenze()
    this.block.push(data)
    if(this.start===null){
      while(this.block.length>1&&time-this.block[0].time>.35)this.block.shift().samples.fill(0)
      if(rms<G.f)this.rausch+=(Math.min(.012,rms)-this.rausch)*.03
      this.aktiv=rms>G.f?this.aktiv+dt:Math.max(0,this.aktiv-dt*1.5);this.vor=Math.max(rms,(this.vor||0)*.9)
      if(this.aktiv<.13)return
      this.start=this.ruhig=time;this.spitze=this.vor;this.art='';this.stufe(time)
    }
    if(rms>Math.max(G.f*.7,this.spitze*.12))this.ruhig=time
    this.spitze=Math.max(this.spitze,rms);this.stufe(time)
    const lang=this.fach==='feuer'
    if(time-this.ruhig>(lang?1.5:.55)||time-this.start>(lang?16:4.5))this.beende()
  }
  stufe(time){const G=this.grenze(),a=this.spitze>G.s?'schrei':this.spitze>G.r?'ruf':time-this.start>.3?'fluestern':'',r={'':0,fluestern:1,ruf:2,schrei:3};if(r[a]>r[this.art]){this.art=a;this.laut(a)}}
  async oeffne(){
    this.schliesse();try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}const n=++this.lauf
    try{
      const st=await navigator.mediaDevices.getUserMedia({audio:{// Echo-Unterdrückung würde Handys in den Telefonmodus schalten: leise, dumpf und abgehackt. Das Spiel hört sich stattdessen selbst ab.
        echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
      if(n!==this.lauf){st.getTracks().forEach(t=>t.stop());return false}
      this.spur=st.getAudioTracks()[0]
      if(!this.geladen){await this.ctx.audioWorklet.addModule('./mic.js');this.geladen=true}
      if(n!==this.lauf){this.spur?.stop();return false}
      this.knoten=new AudioWorkletNode(this.ctx,'mikro');this.quelle=this.ctx.createMediaStreamSource(st);this.quelle.connect(this.knoten);this.knoten.connect(this.ctx.destination)
      this.knoten.port.onmessage=e=>this.hoere(e);this.spur.onended=()=>this.schliesse();this.an=true;return true
    }catch{if(n===this.lauf)this.schliesse();return false}
  }
  schliesse(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}this.lauf++;this.an=false;if(this.knoten){this.knoten.port.onmessage=null;this.knoten.disconnect();this.knoten=null}this.quelle?.disconnect();this.quelle=null;if(this.spur){this.spur.onended=null;this.spur.stop();this.spur=null}this.verwerfe();this.pegel=0}
}
