// Die Regeln der Augen. Sie sind von Anfang an echtes Kuhverhalten, nur verrät das Spiel es nicht:
// neugierig auf Stimmen und Licht, scheu vor Schreien, ruhig bei Flüstern, schnell hinter Rennenden her.
// Dieses Modul kennt keine Grafik und lässt sich deshalb mit Node prüfen.
export const REGEL={ruf:46,schrei:16,fluester:11,licht:27,kegel:.955,rennen:20,nah:1.75,sieht:4.6}
const klemm=(v,a,b)=>Math.max(a,Math.min(b,v))
export class Herde{
  constructor(zufall=Math.random){this.tiere=[];this.zufall=zufall;this.hindernisse=[];this.koeder=null;this.gefangen=null;this.aktiv=true;this.scharf=true;this.zeit=0;this.milde=0}
  setze(orte){this.tiere=orte.map(([x,z,a=0],i)=>({i,x,z,a,heimX:x,heimZ:z,v:0,weg:0,ziel:null,bis:0,flucht:0,ruhe:0,starr:0,licht:0,laune:this.zufall(),kopf:0,senken:0,liegt:0,nachher:null}));this.gefangen=null;this.koeder=null}
  // art: 'ruf' | 'schrei' | 'fluestern' | 'echo'
  laut(x,z,art){
    let n=0
    for(const k of this.tiere){
      const d=Math.hypot(k.x-x,k.z-z)
      if(art==='fluestern'){if(d<REGEL.fluester){k.ruhe=this.zeit+6.5;k.ziel=null;k.flucht=0;n++}}
      else if(art==='schrei'&&d<REGEL.schrei){k.flucht=this.zeit+1.7+this.zufall()*.8;k.fx=x;k.fz=z;k.ruhe=0;k.nachher={x,z};n++}
      else if(d<REGEL.ruf){this.locke(k,x,z,art==='echo'?17:11);n++}
    }
    return n
  }
  locke(k,x,z,s){const w=k.i*2.4+k.laune,r=1.6+(k.i%3)*1.1;k.ziel={x:x+Math.cos(w)*r,z:z+Math.sin(w)*r,bx:x,bz:z};k.bis=this.zeit+s+this.zufall()*3;k.ruhe=0}
  // Köder: ein Gerät, das immer wieder deine Stimme spielt. Er ist stärker als alles andere.
  legeKoeder(x,z,dauer=1e9){this.koeder={x,z,bis:this.zeit+dauer};for(const k of this.tiere)if(Math.hypot(k.x-x,k.z-z)<60)this.locke(k,x,z,dauer)}
  schritt(dt,s){
    this.zeit+=dt;const t=this.zeit,T=this.tiere
    if(this.koeder&&t>this.koeder.bis)this.koeder=null
    for(const k of T){
      const dx=s.x-k.x,dz=s.z-k.z,d=Math.hypot(dx,dz)||.001
      // Licht: Wer angeleuchtet wird, erstarrt. Wer es nur sieht, kommt nachsehen.
      const l=s.lampe;k.licht=0
      if(l){const lx=k.x-l.x,lz=k.z-l.z,ld=Math.hypot(lx,lz)||.001,c=(lx*l.dx+lz*l.dz)/ld
        if(ld<REGEL.licht&&c>REGEL.kegel){k.licht=klemm((c-REGEL.kegel)/(1-REGEL.kegel)*2.2,0,1);k.starr=t+.35;k.gesehen=t}
        else if(ld<REGEL.licht&&!this.koeder&&t>k.ruhe&&t>k.flucht&&(!k.ziel||t>k.bis)&&this.aktiv)this.locke(k,l.x,l.z,1.2)}
      let zx=null,zz=null,tempo=0
      if(t<k.flucht){const a=k.x-k.fx,b=k.z-k.fz,q=Math.hypot(a,b)||1;zx=k.x+a/q*6;zz=k.z+b/q*6;tempo=4.4}
      else{
        if(k.nachher){this.locke(k,k.nachher.x,k.nachher.z,13);k.nachher=null}
        if(k.starr>t&&!k.ziel?.zwang)tempo=0
        else if(t<k.ruhe)tempo=0
        else if(this.aktiv){
          if(this.koeder){if(!k.ziel||Math.hypot(k.ziel.bx-this.koeder.x,k.ziel.bz-this.koeder.z)>.1)this.locke(k,this.koeder.x,this.koeder.z,1e9)}
          else if(s.tempo>3&&d<REGEL.rennen)this.locke(k,s.x,s.z,2.2)
          else if(d<REGEL.sieht*(1-.5*this.milde)&&s.tempo>.4&&(!k.ziel||t>k.bis))this.locke(k,s.x,s.z,1.4)
          if(k.ziel&&t<k.bis){zx=k.ziel.x;zz=k.ziel.z;tempo=s.tempo>3&&!this.koeder&&d<REGEL.rennen?3.3:this.koeder?2.3:1.25}
          else{k.ziel=null;const w=t*.07+k.laune*20,r=2.2;zx=k.heimX+Math.cos(w)*r;zz=k.heimZ+Math.sin(w*1.3)*r;tempo=.32}
        }
      }
      let vx=0,vz=0
      if(zx!==null){const a=zx-k.x,b=zz-k.z,q=Math.hypot(a,b);if(q>.35){vx=a/q*tempo;vz=b/q*tempo}}
      if(tempo||vx){for(const o of T)if(o!==k){const a=k.x-o.x,b=k.z-o.z,q=Math.hypot(a,b)||.01;if(q<2.1){const f=(2.1-q)*1.6;vx+=a/q*f;vz+=b/q*f}}}
      const um=this.koeder?[...this.hindernisse,[s.x,s.z,1.5]]:this.hindernisse
      for(const [hx,hz,r] of um){const a=k.x-hx,b=k.z-hz,q=Math.hypot(a,b)||.01;if(q<r+.8){const f=(r+.8-q)*4;vx+=a/q*f-b/q*f*.5;vz+=b/q*f+a/q*f*.5}}
      const v=Math.hypot(vx,vz),max=Math.max(.35,tempo);if(v>max){vx*=max/v;vz*=max/v}
      const q=1-Math.exp(-dt*3);k.vx=(k.vx||0)+(vx-(k.vx||0))*q;k.vz=(k.vz||0)+(vz-(k.vz||0))*q
      k.x+=k.vx*dt;k.z+=k.vz*dt;k.v=Math.hypot(k.vx,k.vz);k.weg+=k.v*dt
      // Körper dreht sich in Laufrichtung, der Kopf zum Interessanten.
      let soll=k.v>.12?Math.atan2(k.vx,k.vz):k.a
      const schaut=k.koederblick||(this.koeder?this.koeder:k.ziel?{x:k.ziel.bx,z:k.ziel.bz}:(d<14||k.licht)?s:null)
      if(schaut&&k.v<.12&&t>k.ruhe)soll=Math.atan2(schaut.x-k.x,schaut.z-k.z)
      let da=((soll-k.a+Math.PI*3)%(Math.PI*2))-Math.PI;k.a+=klemm(da,-dt*1.9,dt*1.9)
      let kd=0;if(schaut){kd=((Math.atan2(schaut.x-k.x,schaut.z-k.z)-k.a+Math.PI*3)%(Math.PI*2))-Math.PI;kd=klemm(kd,-.85,.85)}
      k.kopf+=(kd-k.kopf)*(1-Math.exp(-dt*4))
      const frisst=!schaut&&k.v<.5||t<k.ruhe;k.senken+=((frisst?.92:0)-k.senken)*(1-Math.exp(-dt*1.6))
      if(this.scharf&&this.aktiv&&!this.koeder&&d<REGEL.nah*(1-.4*this.milde)&&t>k.ruhe&&t>k.flucht)this.gefangen=k
      // Wer der Köderstimme folgt, beachtet dich nicht. Nur direkt am Köder wird es eng.
      else if(this.scharf&&this.koeder&&d<1.3&&Math.hypot(s.x-this.koeder.x,s.z-this.koeder.z)<4)this.gefangen=k
    }
  }
  naechste(x,z){let b=null,m=1e9;for(const k of this.tiere){const d=Math.hypot(k.x-x,k.z-z);if(d<m){m=d;b=k}}return {k:b,d:m}}
}
