"use strict";
// Keep only the compressed soundtrack and the most recent decoded cues.
const cueData=new Map(),spokenClips=new Map(),clipRoutes=new WeakMap();
const cueByScene={
 street18:'lanes',craft18:'lanes',walk18:'lanes',home18:'table',sea18:'sea',
 home21:'still',flow21:'mist',people21:'mist',sea21:'sea',back21:'still',
 street24:'gale',storm24:'gale',update24:'march',march24:'march',sea24:'sea',home24:'bowl'
};
const future={launch:'lanes',lanes:'table',table:'sea',still:'mist',mist:'sea',empty:'gale',gale:'march',march:'sea',bowl:'album',album:'credits',credits:'bowl',
 tide2018:'tide2021',tide2021:'tide2024',tide2024:'tide2018'};
let cardYear=2018,nextPrepared='',retryScoreAt=0;
function remember(map,key,value,cap){
 map.delete(key);map.set(key,value);
 if(map.size>cap)map.delete(map.keys().next().value);
 return value
}
function bytesFor(key){
 if(cueData.has(key))return remember(cueData,key,cueData.get(key),14);
 const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),32000);
 const task=fetch(SCORE_MEDIA[key],{signal:ctl.signal}).then(r=>{
   if(!r.ok)throw Error('music '+r.status);return r.arrayBuffer()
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
function trackForScene(){
 if(modal==='vessel'&&vesselRoom)return 'tide'+vesselRoom.year;
 if(mode==='title')return 'launch';
 if(mode==='chapter')return ({2018:'launch',2021:'still',2023:'empty',2024:'gale'})[cardYear]||'launch';
 if(mode==='memorial')return 'empty';
 if(mode==='ending')return 'bowl';
 if(mode==='credits')return 'credits';
 if(['album','epilogue','closing'].includes(mode))return 'album';
 if(mode==='play'&&current){
   if(afterLoss&&current.year===2021)return 'empty';
   return cueByScene[current.id]||'launch'
 }
 if(mode==='easter')return 'march';
 return 'launch'
}
function fadeScore(previous,delay=.33){
 if(!previous)return;
 const {src,level}=previous,t=audioCtx.currentTime;
 const gain=level.gain;
 if(gain.cancelAndHoldAtTime)gain.cancelAndHoldAtTime(t);
 else {const value=gain.value;gain.cancelScheduledValues(t);gain.setValueAtTime(value,t)}
 gain.setTargetAtTime(0,t+.035,delay);
 try{src.stop(t+delay*5+.06)}catch{}
}
function syncScore(){
 if(!audioCtx||audioCtx.state!=='running')return;
 const key=settings.music?trackForScene():'';
 if(key!==musicKey){
   musicKey=key;musicSerial++;musicRequest=0;retryScoreAt=0;
   if(!key){fadeScore(musicPlayback,.07);musicPlayback=null;musicDuck=-1;nextPrepared='';return}
 }
 if(key&&key!==musicPlayback?.key&&!musicRequest&&performance.now()>=retryScoreAt){
   const ticket=++musicSerial;musicRequest=ticket;
   readTrack(key).then(buffer=>{
     if(ticket!==musicSerial||musicKey!==key)return;
     const credits=key==='credits'&&mode==='credits',old=musicPlayback;
     const offset=credits?Math.max(0,creditElapsed/1000):0;
     const newTrack=startScoreBuffer(key,buffer,offset,audioCtx.currentTime+.012,!credits);
     musicRequest=0;musicPlayback=newTrack;musicDuck=-1;
     updateScoreLevel(old ? .27 : .068);
     if(old)fadeScore(old);
     planNext(key)
   }).catch(()=>{if(ticket===musicSerial){musicRequest=0;retryScoreAt=performance.now()+4200}})
 }
 if(musicPlayback?.key===key&&key)planNext(key);
 updateScoreLevel()
}
function updateScoreLevel(timeConstant){
 if(!musicPlayback)return;
 const quiet=sceneView?.ritual&&!sceneView.ritual.postview&&mode==='play';
 const speaking=voiceClip&&!voiceClip.paused&&!voiceClip.ended||window.speechSynthesis?.speaking;
 const volume=modal==='vessel'?.55:speaking?.14:mode==='intro'?.22:mode==='rail'?.31:mode==='title'?.42:
  quiet?(sceneView.ritual.elapsed>15?.46:.21):modal==='dialogue'?.34:mode==='memorial'?.39:
  (musicKey==='album'||musicKey==='credits')?.78:current?.style==='storm'?.43:.57;
 if(volume===musicDuck)return;
 musicDuck=volume;
 musicPlayback.level.gain.setTargetAtTime(volume,Math.max(audioCtx.currentTime,musicPlayback.began),timeConstant||(speaking?.054:modal==='dialogue'?.10:.26))
}
function reserveVoice(url){
 let clip=spokenClips.get(url);
 if(!clip||clip.error){
   clip=new Audio();clip.preload='auto';clip.src=localAsset(url);clip.load();
   spokenClips.set(url,clip)
 }
 return clip
}
function startClip(url){
 const clip=reserveVoice(url);
 clip.pause();try{clip.currentTime=0}catch{}
 voiceClip=clip;
 if(audioCtx?.state==='running'&&buses){
   try{
    if(!clipRoutes.has(clip))clipRoutes.set(clip,audioCtx.createMediaElementSource(clip));
    voiceRoute=clipRoutes.get(clip);voiceRoute.disconnect();voiceRoute.connect(buses.effects)
   }catch{voiceRoute=null}
 }
 clip.volume=voiceRoute?1:channelVolume('effects');
 return clip
}
function reserveJourney(){
 if(settings.effects){reserveVoice(OPENING_RECORDING);reserveVoice(LINBIAN_BROADCAST)}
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
 const skip=btn('略過影片',advance,'skip-flight');skip.hidden=true;
 root.append(video,cover,cap,state,skip);syncScore();
 let ending=false,retry=null,began=false,presented=false,broadcast=false,slow=0;
 const live=()=>mode==='map'&&video.isConnected&&!ending;
 const timer=setTimeout(()=>{if(live())skip.hidden=false},2500);
 function advance(){
   if(!live())return;
   if(fadeBusy){setTimeout(()=>advance(),90);return}
   clearTimeout(timer);clearTimeout(slow);ending=true;video.pause();skip.hidden=true;retry?.remove();state.hidden=true;
   // Retain the last decoded frame until the next scene replaces this one.
   stationFlyby()
 }
 function wait(){
   clearTimeout(slow);
   slow=setTimeout(()=>{if(live()&&(video.readyState<3||!began)&&!retry?.isConnected){state.textContent=began?'正在緩衝…':'正在準備旅程影片…';state.hidden=false}},680)
 }
 function prompt(label,fn){
   if(!live())return;
   clearTimeout(slow);state.hidden=true;retry?.remove();skip.hidden=false;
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
   else prompt('重新播放旅程影片',()=>{slot.i=0;loadOther()})
 };
 video.onplaying=()=>{
   if(!live())return;
   began=true;clearTimeout(slow);retry?.remove();state.hidden=true;
   if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(reveal);
   else requestAnimationFrame(()=>requestAnimationFrame(reveal));
   if(!broadcast){broadcast=true;autoVoice=setTimeout(()=>{if(['map','approach','rail'].includes(mode))playStationBroadcast('下一站，林邊火車站。下車旅客請提前準備。')},450)}
 };
 video.onwaiting=wait;
 video.ontimeupdate=()=>{
   if(video.currentTime>.03)reveal();
   cap.style.opacity=String(clamp((4.7-video.currentTime)/1.3,0,1))
 };
 video.onended=advance;
 if(video.error)video.onerror();else play()
}
