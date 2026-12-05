export class AudioFX{
 constructor(){this.enabled=true;this.ctx=null;}
 unlock(){try{this.ctx??=new (window.AudioContext||window.webkitAudioContext)();this.ctx.resume();}catch{}}
 play(kind,power=.5){if(!this.enabled)return;this.unlock();const ctx=this.ctx;if(!ctx||ctx.state!=='running')return;const now=ctx.currentTime,g=ctx.createGain();g.connect(ctx.destination);g.gain.setValueAtTime(kind==='crack'?.16:.10,now);g.gain.exponentialRampToValueAtTime(.001,now+.2);
 if(kind==='crack'||kind==='pop'){const b=ctx.createBuffer(1,ctx.sampleRate*.13,ctx.sampleRate),data=b.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3);const s=ctx.createBufferSource();s.buffer=b;const filter=ctx.createBiquadFilter();filter.type='highpass';filter.frequency.value=kind==='crack'?1400:500;s.connect(filter);filter.connect(g);s.start();}
 const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(kind==='win'?660:kind==='miss'?180:340+power*500,now);o.frequency.exponentialRampToValueAtTime(kind==='win'?990:100,now+.17);o.connect(g);o.start();o.stop(now+.2);}
 suspend(){this.ctx?.suspend();}
}
