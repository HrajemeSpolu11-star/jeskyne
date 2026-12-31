// Original synthesized soundscape; no downloads, no microphone, no external audio.
export function caveAudio(){
 let ctx,master,ambience,noise,muted=false,active=false,next=0;
 function initialize(){
  if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  ctx=new AC();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
  noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const data=noise.getChannelData(0);let v=0;
  for(let i=0;i<data.length;i++){v=.94*v+.06*(Math.random()*2-1);data[i]=v*3.4;}
  ambience=ctx.createBufferSource();ambience.buffer=noise;ambience.loop=true;
  const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=155;const gain=ctx.createGain();gain.gain.value=.18;
  ambience.connect(filter).connect(gain).connect(master);ambience.start();
 }
 function volume(){if(ctx)master.gain.setTargetAtTime(active&&!muted?.46:0,ctx.currentTime,.12);}
 function start(){try{initialize();if(ctx)ctx.resume().catch(()=>{});active=true;volume();}catch(e){console.warn('Audio unavailable',e);}}
 function pause(){active=false;volume();}
 function toggle(){muted=!muted;volume();return muted;}
 function effect(kind,pan=0){
  if(!ctx||!active||muted)return;
  const t=ctx.currentTime,g=ctx.createGain(),p=ctx.createStereoPanner?ctx.createStereoPanner():ctx.createGain();
  if(p.pan)p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p).connect(master);
  if(kind==='step'||kind==='knock'||kind==='fall'){
   const src=ctx.createBufferSource();src.buffer=noise;const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=kind==='step'?550:kind==='fall'?105:240;f.Q.value=.7;
   const dur=kind==='fall'?1.1:kind==='step'?.16:.37;g.gain.setValueAtTime(kind==='step'?.45:kind==='fall'?.75:.55,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.connect(f).connect(g);src.start(t,Math.random()*.55);src.stop(t+dur);
  }else{
   const o=ctx.createOscillator();o.type='sine';o.frequency.setValueAtTime(kind==='drip'?1250:56,t);o.frequency.exponentialRampToValueAtTime(kind==='drip'?380:32,t+.23);
   g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g);o.start(t);o.stop(t+.46);
  }
  setTimeout(()=>{g.disconnect();p.disconnect();},1600);
 }
 function tick(clock){if(clock>=next){effect('drip',Math.random()*1.8-.9);next=clock+2+Math.random()*5;}}
 function reset(){next=0;}
 return {start,pause,toggle,effect,tick,reset};
}
