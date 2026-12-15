"use strict";
// Filtered impacts for the shutter, followed by a quieter spring return.
function cameraClick(){
 const ctx=audioCtx;
 if(!settings.effects||!ctx||ctx.state!=='running'||!noiseBuffer)return;
 for(const [at,dur,pitch,vol] of [[0,.026,3850,.13],[.008,.064,870,.26],[.052,.039,1720,.15],[.082,.029,3260,.085],[.101,.081,710,.17],[.172,.11,4800,.019]]){
  const t=ctx.currentTime+at,clip=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
  clip.buffer=noiseBuffer;filter.type='bandpass';filter.frequency.setValueAtTime(pitch,t);
  filter.frequency.exponentialRampToValueAtTime(pitch*.64,t+dur);filter.Q.value=1.28;
  gain.gain.setValueAtTime(.00001,t);gain.gain.exponentialRampToValueAtTime(vol,t+.002);
  gain.gain.exponentialRampToValueAtTime(.00001,t+dur);
  clip.connect(filter).connect(gain).connect(buses.effects);
  clip.start(t,at*5,dur)
 }
 tone(181,.065,.043,'triangle',.008);tone(152,.088,.028,'sine',.104)
}
