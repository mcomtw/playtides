"use strict";
// Each entry stores the scene pack, seconds, stereo integrated LUFS and dBTP.
// Measurements cover the whole take, so gain stays constant through quiet phrases.
const VOICE_TRACKS={
  "S001":["intro",2.203,-13.47,-1.83],
  "S002":["intro",9.799,-13.42,-1.92],
  "S003":["intro",6.221,-12.79,-1.86],
  "S004":["intro",2.46,-11.16,-0.84],
  "S005":["intro",2.087,-12.88,-1.82],
  "S006":["rail",14.594,-14.87,-1.18],
  "S007":["rail",7.683,-12.75,-1.39],
  "S010":["rail",6.846,-13.72,-1.63],
  "S011":["rail",5.468,-11.52,-1.73],
  "S012":["street18",4.777,-10.9,-1.73],
  "S013":["street18",3.446,-9.88,-1.64],
  "S014":["street18",3.171,-9.57,-0.97],
  "S015":["street18",5.889,-11.14,-0.94],
  "S016":["street18",9.647,-10.71,-0.97],
  "S018":["street18",3.202,-10.58,0.01],
  "S019":["street18",5.278,-10.81,-0.61],
  "S020":["street18",5.553,-11.04,0.05],
  "S021":["street18",5.672,-10.64,-0.95],
  "S022":["street18",2.144,-10.34,-2.43],
  "S024":["craft18",5.302,-14.17,-0.83],
  "S025":["craft18",5.788,-13.13,-0.91],
  "S026":["craft18",5.348,-13.85,-0.94],
  "S027":["craft18",3.779,-12.19,-0.95],
  "S028":["craft18",9.02,-12.66,-1.95],
  "S029":["craft18",3.524,-11.52,-0.97],
  "S030":["craft18",7.878,-12.83,-1.97],
  "S031":["craft18",2.975,-11.69,-0.97],
  "S032":["craft18",23.805,-11.72,-0.96],
  "S033":["craft18",3.3,-11.27,-0.95],
  "S034":["craft18",10.767,-10.65,-1.75],
  "S035":["craft18",2.233,-11.56,-0.96],
  "S036":["craft18",8.391,-10.12,-1.36],
  "S037":["walk18",7.033,-10.11,-2.86],
  "S038":["walk18",6.159,-12.27,-0.96],
  "S039":["walk18",8.406,-10.4,-2.73],
  "S040":["walk18",4.35,-10.39,-0.98],
  "S041":["walk18",3.856,-12.87,-0.93],
  "S042":["walk18",4.533,-9.63,-0.97],
  "S044":["home18",4.115,-10.77,-1.64],
  "S045":["home18",2.449,-10.38,-1.81],
  "S046":["home18",3.655,-13.97,-0.96],
  "S047":["home18",3.318,-10.04,-1.76],
  "S049":["home18",6.055,-8.92,-0.93],
  "S050":["home18",4.637,-13.37,-0.95],
  "S051":["home18",7.082,-10.67,-0.96],
  "S052":["home18",4.093,-12.87,-1.65],
  "S054":["home18",3.161,-11.01,-0.99],
  "S055":["home18",3.903,-12.52,-0.95],
  "S056":["home18",9.74,-10.13,-0.97],
  "S057":["home18",5.139,-14.65,-0.97],
  "S058":["home18",5.942,-11.17,-0.9],
  "S059":["home18",4.204,-11.78,-0.96],
  "S060":["home18",8.809,-12.57,-1.0],
  "S061":["sea18",5.155,-12.43,-0.98],
  "S062":["sea18",11.459,-10.96,-0.81],
  "S063":["sea18",3.741,-10.76,-0.99],
  "S064":["sea18",4.586,-10.85,-0.98],
  "S065":["sea18",3.161,-11.81,-0.91],
  "S066":["start21",2.92,-11.66,-1.77],
  "S067":["start21",4.322,-12.81,-2.03],
  "S068":["start21",5.328,-13.66,-1.84],
  "S069":["home21",7.71,-15.97,-1.35],
  "S070":["home21",6.003,-11.13,-1.94],
  "S071":["home21",5.278,-12.0,-0.82],
  "S072":["home21",6.63,-10.53,-1.87],
  "S073":["home21",4.2,-11.09,-1.68],
  "S075":["home21",7.405,-12.09,-1.96],
  "S076":["home21",3.076,-12.5,-0.97],
  "S077":["home21",0.984,-10.46,-2.07],
  "S078":["home21",5.006,-10.56,-1.94],
  "S079":["home21",4.142,-13.22,-0.97],
  "S080":["home21",4.65,-10.17,-1.79],
  "S081":["home21",3.107,-13.77,-0.96],
  "S082":["flow21",3.833,-12.14,-0.92],
  "S083":["flow21",12.301,-10.61,-0.45],
  "S084":["flow21",2.465,-11.9,-0.96],
  "S085":["flow21",3.989,-10.18,-1.69],
  "S086":["flow21",3.849,-12.58,-0.99],
  "S087":["flow21",4.002,-11.36,-2.58],
  "S088":["people21",4.49,-12.32,-0.94],
  "S089":["people21",5.57,-13.02,-1.97],
  "S090":["people21",5.85,-13.57,-0.89],
  "S091":["people21",9.599,-11.63,-1.95],
  "S092":["people21",3.986,-12.33,-1.02],
  "S093":["people21",5.077,-12.88,-0.93],
  "S094":["people21",3.619,-10.54,-2.05],
  "S096":["sea21",5.224,-13.21,-0.91],
  "S097":["sea21",13.204,-10.52,-0.73],
  "S098":["sea21",4.598,-15.19,-0.98],
  "S099":["sea21",3.254,-13.21,-0.97],
  "S100":["sea21",5.031,-19.37,-4.31],
  "S101":["sea21",4.073,-13.25,-0.99],
  "S102":["sea21",5.72,-20.1,-4.89],
  "S105":["back21",4.096,-10.21,-1.78],
  "S106":["back21",2.165,-8.76,-1.94],
  "S107A":["back21",2.434,-12.45,-0.98],
  "S107B":["back21",2.628,-12.45,-0.97],
  "S107C":["back21",2.72,-13.29,-0.95],
  "S108":["back21",2.706,-11.02,-1.9],
  "S109":["back21",2.295,-13.23,-1.0],
  "S110":["back21",5.132,-12.98,-1.55],
  "S111":["back21",3.563,-14.39,-0.97],
  "S112":["back21",4.908,-9.11,-1.63],
  "S114":["memorial",4.421,-14.28,-1.0],
  "S115":["memorial",6.407,-13.93,-0.99],
  "S116":["memorial",3.601,-13.92,-0.97],
  "S117":["memorial",3.524,-10.89,-1.72],
  "S119":["memorial",9.391,-13.99,-0.99],
  "S120":["start24",5.567,-13.98,-0.95],
  "S121":["start24",6.177,-13.92,-1.01],
  "S122":["start24",6.618,-13.68,-1.02],
  "S123":["street24",3.766,-8.93,-0.24],
  "S124":["street24",4.445,-11.74,-0.82],
  "S125":["street24",4.435,-10.28,-1.46],
  "S126":["street24",7.165,-10.73,-1.1],
  "S127":["street24",4.065,-11.65,-0.88],
  "S128":["storm24",5.309,-10.74,-1.21],
  "S131":["storm24",3.995,-14.0,-1.0],
  "S132":["storm24",8.785,-14.13,-1.16],
  "S133":["storm24",4.415,-12.53,-0.96],
  "S134":["storm24",5.091,-10.25,-1.79],
  "S136":["storm24",5.697,-10.66,-1.69],
  "S137":["storm24",2.458,-10.95,-1.9],
  "S138":["storm24",4.816,-11.94,-0.93],
  "S139":["storm24",2.41,-10.44,-1.78],
  "S140":["storm24",3.594,-13.95,-0.99],
  "S145":["update24",5.62,-10.81,-1.04],
  "S146":["update24",3.224,-12.86,-0.92],
  "S148":["march24",6.594,-11.96,-1.96],
  "S149":["march24",2.563,-12.54,-0.97],
  "S150":["march24",5.303,-12.29,-1.98],
  "S151":["march24",3.835,-13.63,-0.91],
  "S152":["march24",9.157,-11.85,-2.71],
  "S153A":["march24",4.355,-12.59,-0.93],
  "S153B":["march24",3.704,-13.0,-0.97],
  "S154":["march24",5.336,-11.04,-2.73],
  "S155":["march24",4.563,-10.4,-0.8],
  "S156":["march24",2.803,-12.61,-0.97],
  "S157":["march24",2.895,-9.72,-0.53],
  "S158":["march24",2.964,-12.15,-1.0],
  "S159":["march24",7.704,-16.61,-0.89],
  "S160":["sea24",1.109,-9.24,-1.57],
  "S161":["sea24",4.716,-13.02,-0.94],
  "S164":["sea24",2.513,-12.71,-0.99],
  "S165":["sea24",3.038,-16.87,-3.73],
  "S166":["sea24",4.462,-12.3,-1.52],
  "S167":["sea24",4.015,-13.37,-0.94],
  "S168":["sea24",2.759,-14.5,-0.27],
  "S170":["sea24",3.454,-13.08,-0.97],
  "S171":["sea24",3.277,-13.06,-0.45],
  "S172":["home24",2.622,-10.23,-1.62],
  "S173":["home24",2.133,-11.52,-0.97],
  "S174":["home24",4.232,-10.6,-1.67],
  "S177":["home24",1.044,-12.71,-2.35],
  "S178":["home24",1.459,-14.96,-4.05],
  "S179":["home24",4.993,-10.64,-1.71],
  "S181":["album",5.827,-14.33,-0.99],
  "S182":["album",5.856,-14.22,-0.96],
  "S183":["album",7.141,-14.53,-0.98],
  "S184":["album",7.992,-14.42,-0.94],
  "S186":["closing",6.919,-16.34,-1.51],
  "S187":["closing",7.132,-17.33,-0.99],
  "S188":["closing",6.243,-15.29,-1.0],
  "S189":["closing",4.26,-13.23,-0.61],
  "S190":["closing",4.407,-14.62,-0.97],
  "S191":["closing",10.137,-15.22,-0.99],
  "S192":["easter",4.655,-11.41,-1.95],
  "S193":["easter",6.303,-11.71,-1.86],
  "S194":["easter",6.601,-10.97,-1.81],
  "S195":["easter",8.224,-12.82,-1.82],
  "S196":["easter",8.301,-11.74,-1.82],
  "S197":["easter",10.111,-11.47,-1.8],
  "S198":["easter",8.006,-12.19,-1.89],
  "V001":["vessel1",7.283,-14.06,-1.97],
  "V002":["vessel1",7.955,-14.03,-1.96],
  "V003":["vessel1",7.283,-14.63,-1.97],
  "V004":["vessel2",11.85,-10.59,-1.49],
  "V005":["vessel2",12.978,-10.46,-0.56],
  "V006":["vessel2",12.166,-10.33,-0.35],
  "V007":["vessel3",13.835,-10.94,-0.9],
  "V008":["vessel3",10.933,-10.42,-1.1],
  "V009":["vessel3",13.564,-9.95,0.24],
  "V010":["vessel4",8.733,-13.63,-1.98],
  "V011":["vessel4",9.166,-13.43,-1.96],
  "V012":["vessel4",9.49,-13.76,-1.95],
  "V013":["vessel5",9.442,-12.3,-2.78],
  "V014":["vessel5",9.014,-12.5,-2.5],
  "V015":["vessel5",6.981,-11.48,-2.2]
};
const Voice=(()=>{
  const packs=new Map(),pending=new Map(),buffers=new Map();
  let current=null,fadeUntil=0;
  function recent(map,k,val,max){
    map.delete(k);map.set(k,val);
    if(map.size>max)map.delete(map.keys().next().value);
    return val;
  }
  function register(key,entries){recent(packs,key,entries,32)}
  function pack(key){
    if(packs.has(key))return Promise.resolve(recent(packs,key,packs.get(key),32));
    if(pending.has(key))return pending.get(key);
    const once=()=>new Promise((ok,fail)=>{
      const tag=document.createElement('script');
      const finish=()=>{
        clearTimeout(timer);tag.remove();tag.onerror=tag.onload=null;
        if(packs.has(key))ok(packs.get(key));else fail(Error('配音讀取失敗 '+key));
      };
      const timer=setTimeout(finish,65000);
      tag.onload=tag.onerror=finish;tag.dataset.optional='audio';
      tag.src='./assets/voice/'+key+'.js'+(['march24','sea24'].includes(key)?'?v=20261219-2':'');
      document.head.append(tag);
    });
    const task=once().catch(()=>new Promise(r=>setTimeout(r,650)).then(once)).finally(()=>pending.delete(key));
    pending.set(key,task);return task;
  }
  function getBuffer(id){
    if(buffers.has(id))return recent(buffers,id,buffers.get(id),9);
    const task=pack(VOICE_TRACKS[id][0]).then(clips=>{
      const data=atob(clips[id]),bytes=new Uint8Array(data.length);
      for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i);
      return new Promise((ok,fail)=>audioCtx.decodeAudioData(bytes.buffer,ok,fail));
    });
    task.catch(()=>{if(buffers.get(id)===task)buffers.delete(id)});
    return recent(buffers,id,task,9);
  }
  function warm(...ids){
    if(!audioCtx||!channelVolume('cast'))return;
    for(const id of ids)if(VOICE_TRACKS[id])getBuffer(id).catch(()=>{});
  }
  function level(id){
    const [,,lufs,peak]=VOICE_TRACKS[id];
    return 10**(Math.min(-18.5-lufs,-2-peak)/20);
  }
  function position(c=current){
    if(!c||c.start==null)return 0;
    return Math.min(c.duration,Math.max(0,(c.src?audioCtx.currentTime:c.clock)-c.start));
  }
  function stop(){
    const c=current;current=null;
    if(!c)return;
    cancelAnimationFrame(c.raf);
    if(!c.src||position(c)>=c.duration)return;
    const t=audioCtx.currentTime,p=c.gain.gain,end=t+.105;
    if(t<c.start){c.src.stop(t);return}
    if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
    else {const v=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v,t)}
    p.linearRampToValueAtTime(0,end);
    c.src.stop(end);
    fadeUntil=end;
  }
  function complete(c){
    if(current!==c)return;
    current=null;
    c.done?.();
  }
  // Keep automatic passages timed even when muted or an asset is unavailable.
  function silent(c){
    c.clock=c.start=0;
    let last=performance.now();
    const step=now=>{
      if(current!==c)return;
      if(!document.hidden)c.clock+=Math.max(0,Math.min(.25,(now-last)/1000));
      last=now;
      if(c.clock>=c.duration)complete(c);else c.raf=requestAnimationFrame(step);
    };
    c.raf=requestAnimationFrame(step);
  }
  function play(id,done){
    stop();
    if(!VOICE_TRACKS[id])return;
    if(!audioCtx||(!document.hidden&&audioCtx.state!=='running'))soundInit();
    const c=current={id,duration:VOICE_TRACKS[id][1],done,start:null};
    if(!audioCtx||!buses||!channelVolume('cast')){silent(c);return c}
    getBuffer(id).then(buffer=>{
      if(current!==c)return;
      const src=audioCtx.createBufferSource(),gain=audioCtx.createGain();
      src.buffer=buffer;src.connect(gain).connect(buses.cast);
      const now=audioCtx.currentTime,cut=fadeUntil>now;
      // A short overlap only on interruption. Natural starts retain the first consonant.
      const at=cut?Math.max(now,fadeUntil-.044):now;
      const vol=level(id);
      gain.gain.setValueAtTime(cut?0:vol,at);
      if(cut)gain.gain.linearRampToValueAtTime(vol,at+.060);
      Object.assign(c,{src,gain,start:at,duration:buffer.duration,cut});
      src.onended=()=>{src.disconnect();gain.disconnect();complete(c)};
      src.start(at);
    }).catch(err=>{
      if(current!==c)return;
      console.warn('配音無法播放，依錄音時長顯示字幕',id,err);
      c.src=null;silent(c);
    });
    return c;
  }
  return {pack,getBuffer,register,warm,play,position,stop,level,get current(){return current},
    get audible(){return !!current?.src&&channelVolume('cast')>0&&position()<current.duration}};
})();
function stopVoice(){Voice.stop()}
function dialogueVoice(line){
  if(line?.voice==='S107'){
    const choice=game.notes.note21||'';
    return choice.startsWith('師傅')?'S107A':choice.startsWith('表妹')?'S107B':'S107C';
  }
  if(line?.voice==='S153')return game.notes.meet24?.startsWith('約在')?'S153A':'S153B';
  return line?.voice;
}
