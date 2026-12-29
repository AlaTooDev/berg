// Kleine Blöcke reichen für die Lautstärke. Die Zeit kommt von der Audiouhr.
class Mikro extends AudioWorkletProcessor {
  constructor(){super(); this.data=new Float32Array(1024); this.n=0}
  process(inputs){
    const channel=inputs[0][0]
    if(channel){
      this.data.set(channel,this.n)
      this.n+=channel.length
      if(this.n===1024){
        this.port.postMessage({samples:this.data,time:currentTime-(1024-channel.length)/sampleRate})
        this.n=0
      }
    }
    return true
  }
}
registerProcessor('mikro',Mikro)
