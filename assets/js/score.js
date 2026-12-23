"use strict";
// Keep only the compressed soundtrack and the most recent decoded cues.
const cueData=new Map();
const cueByScene={
 street18:'lanes',craft18:'lanes',walk18:'lanes',home18:'table',sea18:'sea',
 home21:'still',flow21:'mist',people21:'mist',sea21:'sea',back21:'still',
 street24:'gale',storm24:'gale',update24:'march',march24:'march',sea24:'sea',home24:'bowl'
};
const future={launch:'lanes',lanes:'table',table:'sea',still:'mist',mist:'sea',empty:'gale',gale:'march',march:'sea',bowl:'album',album:'bowl'};
let cardYear=2018,nextPrepared='',retryScoreAt=0;
function remember(map,key,value,cap){
 map.delete(key);map.set(key,value);
 if(map.size>cap)map.delete(map.keys().next().value);
 return value
}
function bytesFor(key){
 if(cueData.has(key))return remember(cueData,key,cueData.get(key),14);
 const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),90000);
 const task=fetch(SCORE_MEDIA[key],{signal:ctl.signal}).then(r=>{
   if(!r.ok||/text\/html/i.test(r.headers?.get?.('Content-Type')||''))throw Error('music '+r.status);return r.arrayBuffer()
 }).finally(()=>clearTimeout(timeout));
 task.catch(()=>{if(cueData.get(key)===task)cueData.delete(key)});
 return remember(cueData,key,task,14)
}
function readTrack(key){
 const cap=mobileDevice?2:3;
 if(scoreCache.has(key))return remember(scoreCache,key,scoreCache.get(key),cap);
 const task=bytesFor(key).then(bytes=>new Promise((resolve,reject)=>audioCtx.decodeAudioData(bytes.slice(0),resolve,reject)));
 task.catch(()=>{if(scoreCache.get(key)===task)scoreCache.delete(key);cueData.delete(key)});
 return remember(scoreCache,key,task,cap)
}
function prepareCue(key,essential=false){
 if(!key||!settings.music||(!essential&&navigator.connection?.saveData))return;
 (audioCtx?readTrack(key):bytesFor(key)).catch(()=>{})
}
function planNext(key){
 const next=mode==='play'&&current?.id==='back21'?'empty':
  key==='sea'?({2018:'still',2021:'still',2024:'bowl'})[current?.year]:future[key];
 const id=key+'/'+next;
 if(!next||nextPrepared===id)return;
 nextPrepared=id;
 setTimeout(()=>{if(musicKey===key&&settings.music)prepareCue(next)},620)
}
function hasProcessionBand(){
 return mode==='play'&&!vesselRoom&&!!sceneView?.suonaPlayers?.length;
}
function trackForScene(){
 if(modal==='vessel'&&vesselRoom)return 'tide';
 if(mode==='title')return previewFromDisk?'':'launch';
 if(mode==='chapter')return ({2018:'launch',2021:'still',2023:'empty',2024:'gale'})[cardYear]||'launch';
 if(mode==='memorial')return 'empty';
 if(mode==='ending')return 'bowl';
 if(mode==='credits'||hasProcessionBand())return '';
 if(['album','epilogue','closing'].includes(mode))return 'album';
 if(mode==='play'&&current){
   if(afterLoss&&current.year===2021)return 'empty';
   return cueByScene[current.id]||'launch'
 }
 if(mode==='easter')return 'march';
 return 'launch'
}
function fadeScore(previous,delay=.48){
 if(!previous)return;
 const {src,level}=previous,t=audioCtx.currentTime;
 const gain=level.gain;
 if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t);
 else {const value=gain.value;gain.cancelScheduledValues(t);gain.setValueAtTime(value,t)}
 gain.setTargetAtTime(0,t+.02,delay);
 try{src.stop(t+delay*5+.08)}catch{}
}
function syncScore(){
 if(!audioCtx||audioCtx.state!=='running')return;
 const key=settings.music?trackForScene():'';
 // Silence even the tail of an earlier crossfade while this scene owns the sound.
 const gate=buses.score.gain;
 const exclusive=mode==='credits'||hasProcessionBand();
 const target=exclusive?0:1;
 if(gate.value!==target)gate.value=target;
 if(key!==musicKey){
   musicKey=key;musicSerial++;musicRequest=0;retryScoreAt=0;
   if(!key){fadeScore(musicPlayback,exclusive?.012:.22);musicPlayback=null;musicDuck=-1;nextPrepared='';return}
 }
 if(key&&key!==musicPlayback?.key&&!musicRequest&&performance.now()>=retryScoreAt){
   const ticket=++musicSerial;musicRequest=ticket;
   readTrack(key).then(buffer=>{
     if(ticket!==musicSerial||musicKey!==key)return;
     const old=musicPlayback;
     const newTrack=startScoreBuffer(key,buffer,0,audioCtx.currentTime+.015,true);
     musicRequest=0;musicPlayback=newTrack;musicDuck=-1;
     updateScoreLevel(old ? .55 : .35);
     if(old)fadeScore(old,.48);
     planNext(key)
   }).catch(()=>{if(ticket===musicSerial){musicRequest=0;retryScoreAt=performance.now()+4200}})
 }
 if(musicPlayback?.key===key&&key)planNext(key);
 updateScoreLevel()
}
function updateScoreLevel(timeConstant){
 if(!musicPlayback)return;
 const quiet=sceneView?.ritual&&!sceneView.ritual.postview&&mode==='play';
 const speaking=Voice.audible;
 const volume=mode==='easter'?(speaking?.255:.49):
  (mode==='epilogue'&&HarborFoley.active('victory'))?.24:speaking?.095:modal==='vessel'?.55:mode==='intro'?.22:mode==='rail'?.31:mode==='title'?.42:
  quiet?(sceneView.ritual.elapsed>15?.46:.21):modal==='dialogue'?.34:mode==='memorial'?.39:
  musicKey==='album'?.78:current?.style==='storm'?.43:.57;
 if(volume===musicDuck)return;
 musicDuck=volume;
 musicPlayback.level.gain.setTargetAtTime(volume,Math.max(audioCtx.currentTime,musicPlayback.began),timeConstant||(mode==='easter'?(speaking?.09:.55):speaking?.054:modal==='dialogue'?.10:.26))
}
function reserveJourney(){
 Voice.warm('S004','S005','S006','S007');
 prepareCue('launch',true);
 prepareFlight()
}
let filmSlot;
const coverURL='./assets/video/flight-cover.jpg';
const coverPhoto=new Image();coverPhoto.alt='';coverPhoto.className='journey-cover';
function prepareFlight(){
 if(filmSlot)return filmSlot;
 const video=document.createElement('video');
 video.muted=true;video.defaultMuted=true;video.playsInline=true;
 video.preload='auto';video.controls=false;video.disablePictureInPicture=true;video.disableRemotePlayback=true;
 video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');
 video.className='journeyVideo';video.poster=coverPhoto.src=localAsset(coverURL);
 video.setAttribute('aria-label','從臺灣上空一路靠近屏東林邊車站');
 const files=movieChoices().sort((a,b)=>Number(mediaURLs.has(b))-Number(mediaURLs.has(a))).map(localAsset);
 const slot=filmSlot={video,files,i:0};
 video.onerror=()=>{if(slot.i===0){video.src=files[++slot.i];video.load()}};
 video.src=files[0];video.load();
 return slot
}
function flyToLinbian(){
 mode='map';stopVoice();
 const slot=prepareFlight(),video=slot.video;filmSlot=null;
 const root=cinema('journeyFilm');
 const cover=coverPhoto;
 const cap=el('div',undefined,'journeyCaption');
 cap.append(el('span','2018 年　・　南下','journeyDate'),el('p','我是林予安。阿公，我在回家的路上了。'));
 const state=el('span','','film-buffer');state.setAttribute('role','status');state.hidden=true;
 root.append(video,cover,cap,state);syncScore();
 Voice.play('S005',()=>{
   if(['map','approach','rail'].includes(mode))Voice.play('S006',()=>{if(mode==='rail')Voice.play('S007')});
 });
 let ending=false,retry=null,began=false,presented=false,slow=0;
 const live=()=>mode==='map'&&video.isConnected&&!ending;

 function advance(){
   if(!live())return;
   if(fadeBusy){setTimeout(()=>advance(),90);return}
   clearTimeout(slow);ending=true;video.pause();retry?.remove();state.hidden=true;
   // Retain the last decoded frame until the next scene replaces this one.
   stationFlyby()
 }
 function wait(){
   clearTimeout(slow);
   slow=setTimeout(()=>{if(live()&&(video.readyState<3||!began)&&!retry?.isConnected){state.textContent=began?'正在緩衝…':'正在準備旅程影片…';state.hidden=false}},680)
 }
 function prompt(label,fn){
   if(!live())return;
   clearTimeout(slow);state.hidden=true;retry?.remove();
   retry=btn(label,()=>{retry.remove();fn()},'filmPlay');root.append(retry)
 }
 function play(){
   if(!live()||document.hidden)return;
   wait();video.play().catch(e=>{if(live()&&e.name==='NotAllowedError')prompt('播放旅程影片',play)})
 }
 function reveal(){
   if(!live()||presented||video.readyState<2)return;
   presented=true;root.classList.add('has-frame');state.hidden=true
 }
 function loadOther(){
   presented=began=false;root.classList.remove('has-frame');
   video.src=slot.files[slot.i];video.load();play()
 }
 video.onerror=()=>{
   if(!live())return;
   if(slot.i===0){slot.i++;loadOther()}
   else {clearTimeout(slow);state.hidden=true;
     // Keep the route playable on mirrors without the optional flight footage.
     slow=setTimeout(advance,3200);
   }
 };
 video.onplaying=()=>{
   if(!live())return;
   began=true;clearTimeout(slow);retry?.remove();state.hidden=true;
   if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(reveal);
   else requestAnimationFrame(()=>requestAnimationFrame(reveal));

 };
 video.onwaiting=wait;
 video.ontimeupdate=()=>{
   if(video.currentTime>.03)reveal();
   cap.style.opacity=String(clamp((4.7-video.currentTime)/1.3,0,1))
 };
 video.onended=advance;
 if(video.error)video.onerror();else play()
}

// 北管〈千秋歲〉・彭致惟. One loop for the actual players in the procession.
const ProcessionBand=(()=>{
  const url='./assets/audio/beiguan-qianqiusui.mp3';
  let live=null,nextRetry=0;
  function mix(players,listener,dialogue){
    let distance=Infinity,dx=0,dz=0,n=0;
    for(const p of players){
      if(p.hidden)continue;
      const x=p.x-listener.x,z=p.z-listener.z;
      distance=Math.min(distance,Math.hypot(x,z));
      dx+=x;dz+=z;n++;
    }
    const d=Math.max(0,distance-1.35);
    const amplitude=.20/(1+(d/7.4)**2)*clamp((34-distance)/10,0,1);
    const pan=n ? .55*(dx*Math.cos(listener.yaw)-dz*Math.sin(listener.yaw))/Math.max(n*2,Math.hypot(dx,dz)):0;
    return {volume:amplitude*(dialogue ? .10 : 1),pan};
  }
  function stop(){
    const b=live;if(!b)return;
    live=null;b.abort.abort();
    if(b.local){b.local.pause();b.local.removeAttribute('src');b.local.load()}
    if(!b.src)return;
    const t=audioCtx.currentTime;
    b.gain.gain.setTargetAtTime(0,t,.056);b.src.stop(t+.30);
  }
  let recording;
  function preload(){
    if(recording)return recording;
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),90000);
    recording=fetch(url,{signal:ctl.signal}).then(r=>{
      if(!r.ok||/text\/html/i.test(r.headers?.get?.('Content-Type')||''))throw Error('band '+r.status);
      return r.arrayBuffer()
    }).catch(e=>{recording=null;throw e}).finally(()=>clearTimeout(timer));
    return recording;
  }
  async function begin(view){
    const b=live={view,abort:new AbortController(),volume:-1,panValue:0};
    if(location.protocol==='file:'){
      // Local browsers can play the file directly even when fetch is unavailable.
      const a=b.local=new Audio(url);a.volume=0;a.loop=true;
      a.play().catch(()=>{if(live===b){nextRetry=performance.now()+8000;stop()}});
      return;
    }
    try{
      const bytes=(await preload()).slice(0);
      if(live!==b)return;
      const buffer=await new Promise((ok,fail)=>audioCtx.decodeAudioData(bytes,ok,fail));
      if(live!==b)return;
      // Blend the closing sustain into the opening percussion once, then loop
      // from the end of that overlap. Keep the original MP3 intact on disk.
      const overlap=Math.round(buffer.sampleRate*.26);
      for(let k=0;k<buffer.numberOfChannels;k++){
        const a=buffer.getChannelData(k);
        for(let i=0;i<overlap;i++){
          const tail=a.length-overlap+i,w=.5-.5*Math.cos(Math.PI*i/(overlap-1));
          a[tail]=a[tail]*(1-w)+a[i]*w;
        }
      }
      const src=b.src=audioCtx.createBufferSource(),gain=b.gain=audioCtx.createGain();
      src.buffer=buffer;src.loop=true;src.loopStart=overlap/buffer.sampleRate;src.loopEnd=buffer.duration;
      gain.gain.value=0;
      if(audioCtx.createStereoPanner){
        b.pan=audioCtx.createStereoPanner();src.connect(b.pan).connect(gain);
      }else src.connect(gain);
      gain.connect(buses.effects);
      src.onended=()=>{src.disconnect();b.pan?.disconnect();gain.disconnect()};
      src.start();
    }catch(e){
      if(live===b){recording=null;console.warn('北管暫時無法播放',e);nextRetry=performance.now()+10000;stop()}
    }
  }
  function update(){
    const view=hasProcessionBand()?sceneView:null;
    if(live&&view!==live.view)stop();
    if(!view||!audioCtx||audioCtx.state!=='running'||document.hidden)return;
    if(!live&&channelVolume('effects')&&performance.now()>=nextRetry)begin(view);
    const b=live;if(!b||(!b.gain&&!b.local))return;
    const {volume,pan}=mix(view.suonaPlayers,camera,Voice.audible||modal==="dialogue");
    const target=modal&& !['dialogue','handling','shutter','photo-preview'].includes(modal)?0:volume;
    if(b.local){
      const a=b.local;
      a.volume=clamp(a.volume+(target*channelVolume('effects')-a.volume)*.14,0,.20);
      if(a.paused&&!document.hidden)a.play().catch(()=>{});
      return;
    }
    if(Math.abs(target-b.volume)>.0003||!target&&b.volume){
      b.volume=target;b.gain.gain.setTargetAtTime(target,audioCtx.currentTime,Voice.audible ? .065 : .15);
    }
    if(b.pan&&Math.abs(pan-b.panValue)>.005){
      b.panValue=pan;b.pan.pan.setTargetAtTime(pan,audioCtx.currentTime,.12);
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)live?.local?.pause()});
  return {preload,update,stop,mix};
})();
