"use strict";
const routeYear=Number(new URLSearchParams(location.search).get('year'));
const testYear=[2018,2021,2024].includes(routeYear)?routeYear:0;
const STORAGE='donggang-yingan-v1';
const PREFS='donggang-yingan-preferences-v1';
const STARTS=Object.fromEntries(Object.keys(years).map(year=>[year,story.findIndex(scene=>scene.year===Number(year))]));
const defaults={cast:true,castVolume:100,ambience:true,effects:true,music:true,ambienceVolume:30,effectsVolume:100,musicVolume:70,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,low:false,exhibit:!!(renderer?.isThree&&matchMedia('(min-width: 1000px) and (pointer: fine)').matches&&renderer.webgl.capabilities.maxTextureSize>=4096),touch:false};
let settings={...defaults};
try{
  const stored=JSON.parse(localStorage.getItem(PREFS)||'{}')||{};
  for(const key of Object.keys(defaults)){
    if(typeof defaults[key]==='boolean'&&typeof stored[key]==='boolean')settings[key]=stored[key];
    if(typeof defaults[key]==='number'&&Number.isFinite(stored[key]))settings[key]=clamp(Math.round(stored[key]),0,100);
  }
  if(!stored.mixRevision&&stored.musicVolume===50&&stored.ambienceVolume===100&&stored.effectsVolume===100){
    settings.musicVolume=defaults.musicVolume;settings.ambienceVolume=defaults.ambienceVolume;
  }
  if(settings.low)settings.exhibit=false;
  if(typeof stored.sound==='boolean'){
    for(const key of ['ambience','effects','music'])if(!(key in stored))settings[key]=stored.sound;
    if(!('effects' in stored)&&stored.voice===false)settings.effects=false;
  }
}catch{}
function emptyGame(){return {version:1,segment:'intro',index:0,done:{},fragments:[],fitted:[],notes:{},memories:{},extras:[],lessons:[],cleared:[],viewed:[],lastLine:'',finished:false};}
function readSave(){
  try{
    const value=JSON.parse(localStorage.getItem(STORAGE)||'null');
    if(value?.version===1&&Number.isInteger(value.index)&&value.index>=0&&value.index<story.length)return {...emptyGame(),...value};
  }catch{}
  return null;
}
let game = recoverFragments(testYear?emptyGame():(readSave() || emptyGame()));
if(testYear)game.profile={name:'林予安'};
if(game.notes.note21==='每個人隔遠一點，還是一起來了。')game.notes.note21='每個人隔了遠一點，還是一起來了。';
if(game.notes.keepsake?.includes('藍線'))game.notes.keepsake='那張折了角的林邊車票';
let mode='title';
let modal=null;
let conversation=null;
let current=null;
let transitioning=false;
let activeTarget=null;
let labels=new Map();
let toastTimer;
let markTime=0;
let ritualTarget;
let lostFocus;
let dateTimer;
let cinematicFrame;
let titleClock=0;

let muteSnapshot=false;
const touchScreen=matchMedia('(pointer:coarse)');
const mobileDevice=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||'');
let touchedScene=false;
let isTouch=touchScreen.matches||mobileDevice;
let drag=null;
let touchStick=null;
const stickAxis={x:0,y:0};
const keys=new Set();

function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=typeof text==='string'?named(HarborText.text(text)):text;if(cls)e.className=cls;return e;}
function btn(label,onClick,cls=''){const b=el('button',label,cls);b.type='button';b.addEventListener('click',onClick);return b;}
function link(label,url){const a=el('a',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function showToast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2400);}
let fragBannerTimer=null;
function showFragmentBanner(title,count){
  clearTimeout(fragBannerTimer);
  document.getElementById('frag-banner')?.remove();
  const box=document.createElement('div');
  box.id='frag-banner';box.className='fragBanner';
  box.innerHTML=`<div class="fragPieceIcon"><svg viewBox="0 0 40 40" width="30" height="30" fill="#4a2b0c"><path d="M12 6h6a4 4 0 1 1 8 0h6a2 2 0 0 1 2 2v6a4 4 0 1 1 0 8v6a2 2 0 0 1-2 2h-6a4 4 0 1 0-8 0h-6a2 2 0 0 1-2-2v-6a4 4 0 1 0 0-8V8a2 2 0 0 1 2-2z"/></svg></div><div class="fragText"><div class="fragTitle">記憶更新！<span class="fragBadge">王船拼圖 ${count}/12</span></div><div class="fragSub">獲得記憶碎片「${title}」・已收錄至相冊</div></div>`;
  if(isTouch||innerWidth<800){
    const titleRow=box.querySelector('.fragTitle');
    if(titleRow){titleRow.replaceChildren(box.querySelector('.fragBadge'));box.querySelector('.fragSub')?.remove();box.classList.add('compact')}
  }
  document.body.appendChild(box);
  requestAnimationFrame(()=>box.classList.add('show'));
  HarborFoley.play('collect');
  fragBannerTimer=setTimeout(()=>{box.classList.remove('show');setTimeout(()=>box.remove(),380);},isTouch?1850:3200);
}
function save(){
  if(testYear)return true;
  try{localStorage.setItem(STORAGE,JSON.stringify(game));return true;}
  catch{if(!muteSnapshot){muteSnapshot=true;showToast('此瀏覽器限制本機儲存，本次旅程仍可繼續。');}return false;}
}
function applySettings(){
  document.body.classList.toggle('reduced',!!settings.reduced);
  applyTouch();
  if(useLowQuality!==!!settings.low||exhibitQuality!==!!settings.exhibit){
    useLowQuality=!!settings.low;exhibitQuality=!useLowQuality&&!!settings.exhibit;
    renderScale=1;renderer?.quality?.(); resize();
  }
  setMix();persistPreferences();
}
function persistPreferences(){
  try{localStorage.setItem(PREFS,JSON.stringify({...settings,mixRevision:1}));}catch{}
}
function applyTouch(){
  isTouch=!!settings.touch||touchScreen.matches||mobileDevice||touchedScene;
  document.body.classList.toggle('touch',isTouch);
  updateVisibility();
}
let audioCtx, noiseBuffer, buses;
let audioBeds=[],bedType='none',burnBed=null;
let musicPlayback=null, musicRequest=0, musicSerial=0, musicKey='', musicDuck=-1;
let afterLoss=false;
const scoreCache=new Map();
function bus(value){
  const gain=audioCtx.createGain();
  gain.gain.value=value;
  gain.connect(audioCtx.destination);
  return gain;
}
function channelVolume(key){return settings[key]?settings[key+'Volume']/100:0;}
function applyChannelVolume(key){
  const level=channelVolume(key);
  if(buses)buses[key].gain.setTargetAtTime(level,audioCtx.currentTime,.018);

}
function soundInit(){
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;
  try{
    if(!audioCtx){
      audioCtx=new Context();
      buses={cast:bus(channelVolume('cast')),ambience:bus(channelVolume('ambience')),effects:bus(channelVolume('effects')),music:bus(channelVolume('music'))};
      HarborFoley.warm('press','choice','next','collect','inbox','send','portal','sip','crackers');
      noiseBuffer=audioCtx.createBuffer(1,audioCtx.sampleRate*3,audioCtx.sampleRate);
      const samples=noiseBuffer.getChannelData(0),rng=randomer(66);
      for(let i=0;i<samples.length;i++)samples[i]=rng()*2-1;
    }
    if(audioCtx.state==='running'){soundscape('auto');syncScore();return;}
    audioCtx.resume().then(()=>{soundscape('auto');syncScore();}).catch(()=>{});
  }catch{}
}
function setMix(){
  for(const key of ['music','effects','ambience','cast'])applyChannelVolume(key);
  if(!audioCtx)return;
  if(!settings.ambience)silence(.10);else soundscape('auto');
  if(!channelVolume('effects')){stopBurn();HarborFoley.clear()}
  syncScore();
}

function startScoreBuffer(key,buffer,offset,when,loop){
  const src=audioCtx.createBufferSource(),level=audioCtx.createGain();
  src.buffer=buffer;src.loop=loop;
  level.gain.setValueAtTime(0,when);src.connect(level);level.connect(buses.music);
  src.onended=()=>{src.disconnect();level.disconnect();};
  src.start(when,Math.min(Math.max(0,offset),Math.max(0,buffer.duration-.025)));
  return {key,src,level,offset,began:when,duration:buffer.duration};
}



function stopBurn(){
  if(!burnBed)return;
  const {wind,gain,flutter,depth}=burnBed;burnBed=null;
  const t=audioCtx.currentTime;
  gain.gain.setTargetAtTime(0,t,.10);depth.gain.setTargetAtTime(0,t,.08);
  wind.stop(t+.55);flutter.stop(t+.55);
}
function updateBurn(seconds){
  if(!audioCtx||!settings.effects||seconds<7||seconds>=25.4){stopBurn();return;}
  const envelope=clamp((seconds-7)/2.5,0,1)*clamp((25.4-seconds)/6,0,1);
  if(!burnBed){
    const wind=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),soft=audioCtx.createBiquadFilter(),gain=audioCtx.createGain();
    const flutter=audioCtx.createOscillator(),depth=audioCtx.createGain();
    wind.buffer=noiseBuffer;wind.loop=true;filter.type='bandpass';filter.Q.value=.54;
    soft.type='lowpass';soft.frequency.value=2600;gain.gain.value=0;depth.gain.value=0;
    flutter.frequency.value=.73;flutter.connect(depth);depth.connect(gain.gain);
    wind.connect(filter);filter.connect(soft);soft.connect(gain);gain.connect(buses.effects);
    wind.start();flutter.start();burnBed={wind,gain,filter,flutter,depth};
  }
  const t=audioCtx.currentTime;
  burnBed.gain.gain.setTargetAtTime(envelope*.24,t,.18);
  burnBed.depth.gain.setTargetAtTime(envelope*.037,t,.2);
  burnBed.filter.frequency.setTargetAtTime(640+envelope*700+Math.sin(seconds*1.2)*110,t,.23);
}
function gong(level=1){
  if(!audioCtx||!settings.effects)return;
  const time=audioCtx.currentTime;
  for(const [freq,vol,length] of [[103,.11,3.7],[154,.068,2.9],[246,.043,2.15],[356,.032,1.9],[524,.021,1.32],[702,.012,.83],[1052,.006,.47]]){
    const osc=audioCtx.createOscillator(),amp=audioCtx.createGain();
    osc.frequency.setValueAtTime(freq*1.04,time);osc.frequency.exponentialRampToValueAtTime(freq*.99,time+length);
    amp.gain.setValueAtTime(.0001,time);amp.gain.exponentialRampToValueAtTime(vol*level,time+(freq<220?.075:.012));amp.gain.exponentialRampToValueAtTime(.0001,time+length);
    osc.connect(amp);amp.connect(buses.effects);osc.start(time);osc.stop(time+length+.05);
  }
}
function phoneCue(outgoing,gain=1){
  HarborFoley.play(outgoing?'send':'inbox',1,gain);
}
function dialogueCue(line){
  if(line?.device==='phone'||line?.speaker==='phone')phoneCue(line.speaker==='player');
}
document.addEventListener('click',event=>{
  if(!event.isTrusted&&event.target.classList?.contains('tour-button'))return;
  const target=event.target.closest?.('button:not(:disabled)');
  if(!target)return;
  if(!audioCtx||audioCtx.state!=='running')soundInit();
  if(event.isTrusted)document.querySelector('.tour-sound')?.remove();
  // Dialogue progression and answers also accept keys or a tap outside the button.
  if(target.closest('#dialog-actions')||target.matches('.dialog-choice,.lineStickerBtn,.take-button,.reply-by-phone'))return;
  if(target.matches('.tide-line,[aria-pressed],.tide-depart'))HarborFoley.play('choice');
  else if(target.matches('.chapterPage,.album-controls button'))HarborFoley.play('next');
  else HarborFoley.play('press');
},true);

function silence(duration=.38){
  if(!audioCtx)return;
  for(const channel of audioBeds){
    try{
      channel.gain.gain.setTargetAtTime(0,audioCtx.currentTime,duration/5);
      channel.depth?.gain.setTargetAtTime(0,audioCtx.currentTime,duration/6);
      channel.source.stop(audioCtx.currentTime+duration);
      if(channel.lfo)channel.lfo.stop(audioCtx.currentTime+duration);
    }catch{}
  }
  audioBeds=[];bedType='none';
}
// Independently moving stereo air, rain and surf. The dialog bus remains separate.
function layerAmbience(type){
  if(!audioCtx||!buses||!settings.ambience)return;
  const layers={
    sea:[[680,.083,.108,.06,-.58],[1340,.051,.153,.042,.63],[215,.069,.071,.045,.04]],
    rain:[[2700,.063,.42,.017,-.62],[4180,.046,.35,.016,.49],[144,.105,.11,.08,.23]],
    drizzle:[[1940,.028,.23,.008,-.69],[4770,.025,.14,.009,.65],[740,.022,.27,.008,.3],[323,.033,.16,.012,-.34]],
    street:[[493,.033,.20,.015,.62],[842,.021,.073,.014,-.67]],
    car:[[80,.09,.54,.035,-.3]],rail:[[108,.094,4.47,.035,.48]]
  }[type]||[];
  for(let i=0;i<layers.length;i++){
    const [hz,vol,rate,swing,pan]=layers[i],ctx=audioCtx,at=ctx.currentTime;
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),lfo=ctx.createOscillator(),depth=ctx.createGain();
    source.buffer=noiseBuffer;source.loop=true;source.playbackRate.value=.79+.15*i;
    filter.type='bandpass';filter.Q.value=.53;filter.frequency.value=hz;
    gain.gain.value=0;depth.gain.value=swing;lfo.frequency.value=rate;
    lfo.connect(depth).connect(gain.gain);source.connect(filter).connect(gain);
    if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;gain.connect(p).connect(buses.ambience)}
    else gain.connect(buses.ambience);
    gain.gain.setTargetAtTime(vol,at,.28);
    source.start(at,i*.83);lfo.start(at);audioBeds.push({source,gain,lfo,depth})
  }
}
let streetPulseTime=-1;
function processionSound(){
  if(sceneView?.suonaPlayers?.length)return;
  if(!audioCtx||audioCtx.state!=='running'||!settings.ambience||!['drizzle','street'].includes(bedType)||mode!=='play'||modal||!sceneView?.ship)return;
  const now=audioCtx.currentTime;
  if(now<streetPulseTime)return;
  const sx=sceneView.shipX-camera.x,sz=sceneView.shipZ-camera.z;
  const dist=Math.hypot(sx,sz);
  streetPulseTime=now+5.55+Math.random()*2.6;
  if(dist>38)return;
  const level=.047/(1+.065*dist)*(current.year===2021?.66:1);
  const pan=clamp((sx*Math.cos(camera.yaw)-sz*Math.sin(camera.yaw))/Math.max(dist,1),-.84,.84);
  for(const [beat,frequency,dur,strength] of [[0,134,.51,1],[.35,118,.29,.54],[.68,139,.52,.85],[.70,313,1.33,.31],[.70,484,.91,.13],[.70,713,.76,.09]]){
    const ctx=audioCtx,osc=ctx.createOscillator(),env=ctx.createGain(),start=now+beat;
    osc.frequency.setValueAtTime(frequency,start);osc.frequency.exponentialRampToValueAtTime(frequency*(frequency<200?.54:.968),start+dur*.46);
    env.gain.setValueAtTime(.00001,start);env.gain.exponentialRampToValueAtTime(level*strength,start+.012);
    env.gain.exponentialRampToValueAtTime(.00001,start+dur);
    osc.connect(env);
    if(ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;env.connect(p).connect(buses.ambience)}
    else env.connect(buses.ambience);
    osc.start(start);osc.stop(start+dur+.05)
  }
}

function soundscape(request){
  if(!audioCtx||!settings.ambience||audioCtx.state!=='running')return;
  let type=request;
  if(type==='auto') type=mode==='rail'||mode==='ending'?'rail':mode==='car'?'car':mode==='title'?'sea':mode==='play'&&current?.style==='storm'&&!done('window')?'rain':mode==='play'&&current?.zone==='sea'?'sea':mode==='play'&&current?.zone!=='house'?'street':'none';
  if(type==='street'&&sceneView?.drizzle)type='drizzle';
  if(type===bedType)return;
  silence();
  if(type==='none')return;
  bedType=type;
  const profile={drizzle:[1085,.078,.165,.019],sea:[390,.115,.16,.068],rain:[1060,.16,.57,.028],rail:[240,.185,5.5,.047],car:[138,.13,2.2,.018],street:[272,.055,.19,.022]}[type];
  if(!profile)return;
  const [filterHz,volume,rate,swing]=profile;
  const source=audioCtx.createBufferSource();source.buffer=noiseBuffer;source.loop=true;
  const filter=audioCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=filterHz;
  const gain=audioCtx.createGain();gain.gain.value=0;
  source.connect(filter);filter.connect(gain);gain.connect(buses.ambience);
  const lfo=audioCtx.createOscillator();const level=audioCtx.createGain();
  lfo.frequency.value=rate;level.gain.value=swing;lfo.connect(level);level.connect(gain.gain);
  source.start();lfo.start();gain.gain.setTargetAtTime(volume,audioCtx.currentTime,.18);
  audioBeds.push({source,gain,lfo,depth:level});layerAmbience(type);if(type==='drizzle')canopyPatina();
}
function tone(freq,duration,volume,type='sine',delay=0){
  if(!audioCtx||!settings.effects)return;
  const start=audioCtx.currentTime+delay;
  const osc=audioCtx.createOscillator(), gain=audioCtx.createGain();osc.type=type;osc.frequency.value=freq;
  gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+.019);gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(gain);gain.connect(buses.effects);osc.start(start);osc.stop(start+duration+.04);
}
let autoRelock=true,wasPointerLocked=false,escHintVisible=false;
let lockPending=false,unlockPending=false,restoreCamera=false,freeCursor=false;
// Dialogues with selectable options, archive viewers and menus own the mouse.
function mouseAvailable(){
  return !isTouch&&!document.hidden&&!archiveLightboxOpen&&!freeCursor&&
    (!modal||['handling','shutter','photo-preview'].includes(modal)||modal==='dialogue');
}
function returnToGame(){
  if(mode!=='play'||isTouch||!autoRelock)return;
  restoreCamera=true;
  if(!modal)freeCursor=false;
  if(!mouseAvailable())return;
  // Request while the last click/key is still active, even if a hand motion follows.
  if(!modal&&!hudTourActive)world.focus({preventScroll:true});
  lockPointer(true,true);
}
function lockRejected(){
  lockPending=false;
  if(restoreCamera&&isPlaying()&&!isTouch){
    escHintVisible=true;syncPointerUi();
  }
}
function hintCopy(tw,cn,en){
  return HarborText.lang==='en'?en:HarborText.lang==='zh-Hans'?cn:tw;
}
function syncPointerUi(){
  const locked=document.pointerLockElement===world;
  document.body.classList.toggle('pointer-locked',locked);
  const hint=$('controls-hint');
  if(hint&&!isTouch){
    hint.dataset.verbatim='1';
    const move=hintCopy('行走','行走','Move');
    const look=locked?hintCopy('滑鼠轉動視角','鼠标转动视角','Mouse to look')
      :'<kbd>Shift</kbd> '+hintCopy('跑步','跑步','Run')+'　<span class="lock-cue">'+hintCopy('點擊畫面隱藏游標','点击画面隐藏光标','Click to hide cursor')+'</span>';
    const exit=locked?hintCopy('顯示游標（再按一次暫停）','显示光标（再按一次暂停）','Show cursor (press again to pause)'):hintCopy('暫停','暂停','Pause');
    hint.innerHTML=`<kbd>WASD</kbd> ${move}　${look}　<kbd>E</kbd> ${hintCopy('互動','互动','Interact')}　<kbd>P</kbd> ${hintCopy('拍照','拍照','Photo')}　<kbd>J</kbd> ${hintCopy('相冊','相册','Album')}　<kbd>M</kbd> ${hintCopy('地圖','地图','Map')}　<kbd>Esc</kbd> ${exit}`;
  }
  const escHint=$('esc-hint');
  if(escHint){
    const show=!isTouch&&!locked&&escHintVisible&&isPlaying();
    escHint.hidden=!show;
    escHint.dataset.verbatim='1';
    if(show)escHint.innerHTML=restoreCamera&&world.requestPointerLock
      ?hintCopy('按 <kbd>WASD</kbd> 或點一下場景，繼續控制視角','按 <kbd>WASD</kbd> 或点击场景，继续控制视角','Press <kbd>WASD</kbd> or click the scene to resume looking around.')
      :hintCopy('已顯示游標｜若要暫停請再按一次 <kbd>Esc</kbd>','已显示光标，按第二次 <kbd>Esc</kbd> 暂停','Cursor visible. Press <kbd>Esc</kbd> again to pause.');
  }
}
function unlockPointer(){
  restoreCamera=false;freeCursor=true;
  if(document.pointerLockElement===world&&!unlockPending){
    unlockPending=true;document.exitPointerLock?.();
  }
}
function resetInput(){keys.clear();drag=null;ritualSkipKeyDown=false;ritualSkipTouch=false;resetStick();}
function resetStick(){touchStick=null;stickAxis.x=0;stickAxis.y=0;$('stick').firstElementChild.style.transform='none';}
function lockPointer(silent=false,allowTransition=false){
  if(isTouch||(!isPlaying()&&!allowTransition)||!world.requestPointerLock||document.hidden)return;
  if(!modal)freeCursor=false;
  if(!mouseAvailable())return;
  restoreCamera=true;
  if(unlockPending||lockPending)return;
  if(document.pointerLockElement===world){restoreCamera=false;return}
  lockPending=true;
  try{world.requestPointerLock()?.catch?.(lockRejected)}
  catch{lockRejected()}
}
function isPlaying(){return !(lostGraphics&&renderer?.isThree)&&mode==='play'&&!modal&&!transitioning&&!fadeBusy&&sceneView;}
function clearSceneUi(){
  $('hud').hidden=true;$('tags').hidden=true;$('touch-controls').hidden=true;$('interaction').hidden=true;$('retarget').hidden=true;$('compass-tip').hidden=true;
  clearArchiveCue();
  escHintVisible=false;if($('esc-hint'))$('esc-hint').hidden=true;
  labels.clear();$('tags').replaceChildren();activeTarget=null;
}
function modalOpen(kind,keepPointerLock=false){
  if(!modal)lostFocus=document.activeElement;
  escHintVisible=false;
  modal=kind;resetInput();
  if(!keepPointerLock)unlockPointer();else freeCursor=false;
  $('overlay').hidden=false;$('overlay').className=kind==='dialogue'?'dialogue':(kind==='controls'?'controls-mode':'');
  const sheet=$('panel');
  sheet.dataset.kind=kind;
  sheet.setAttribute('aria-label',({dialogue:'劇情對話',controls:'操作說明',vessel:'王船展間',shutter:'拍照',handling:'物件互動'})[kind]||'遊戲選單');
  sheet.replaceChildren();sheet.scrollTop=0;
  $('panel').focus({preventScroll:true});updateVisibility();
  return $('panel');
}
function modalClose(relock=true){
  if(['dialogue','handling','shutter'].includes(modal))return;
  if(modal==='vessel'){closeVessel();return;}
  if(modal==='print-reader'){journal();return;}
  if(modal==='photo-preview'&&seatedAtTable)standFromTable();
  if(modal==='sources'){Settings();return;}
  if(modal==='controls'){
    if(controlsReturnTo==='settings'){controlsReturnTo=null;Settings();return;}
    if(controlsReturnTo==='pause'){controlsReturnTo=null;pause();return;}
    if(controlsOnContinue){const fn=controlsOnContinue;controlsOnContinue=null;closeOverlay(false);fn();return;}
  }
  closeOverlay(relock);
}
function clearArchiveCue(){document.getElementById('archive-cue')?.remove();}
function showArchiveCue(archKey,arch){
  clearArchiveCue();
  if(!archKey||!arch)return;
  const cue=document.createElement('button');
  cue.type='button';cue.id='archive-cue';cue.className='archive-float-cue';
  cue.setAttribute('aria-label',hintCopy('點擊查看實景照片','点击查看实景照片','View a real photo')+' · '+HarborText.text(arch.title));
  const th=el('img');th.src=localAsset(arch.src);th.alt=arch.title;
  const copy=el('span',undefined,'cue-copy');
  const keyHint=el('span',undefined,'cue-key');
  keyHint.dataset.verbatim='1';
  keyHint.innerHTML=isTouch?hintCopy('輕點即可查看','轻触查看','Tap to view'):hintCopy('按 <kbd>V</kbd> 即可查看','按 <kbd>V</kbd> 查看','Press <kbd>V</kbd> to view');
  copy.append(el('span','實景照片補充！','cue-tag'),el('span',arch.title,'cue-title'),keyHint);
  cue.append(th,copy);
  cue.onclick=e=>{e.stopPropagation();openArchiveLightbox(archKey);};
  document.body.append(cue);
}
function closeOverlay(relock=false,keepVoice=false){
  clearArchiveCue();
  const focus=lostFocus;modal=null;lostFocus=null;$('overlay').hidden=true;$('panel').replaceChildren();
  if(!keepVoice)stopVoice();updateVisibility();
  if(relock&&mode==='play'&&!isTouch){returnToGame();return}
  if(mode==='play')return;
  if(focus?.isConnected&&focus!==document.body&&!focus.hidden)focus.focus({preventScroll:true});
}
function header(p,tag,title,close=true){
  const h=el('div',undefined,'header');const c=el('div');
  p.setAttribute('aria-label',title);
  if(tag)c.append(el('span',tag,'kicker'));
  c.append(el('h2',title));h.append(c);
  if(close){const b=btn('關閉',modalClose,'small quiet');b.setAttribute('aria-label','關閉視窗');h.append(b);}
  p.append(h);
}
function displayLine(text){
  if(text==='{{meetReply}}'){
    if(game.notes.meet24?.startsWith('約在'))return '就約在上次碰到你那個街角。我去那邊接他們，再一起過來。';
    return '我先傳訊息給表妹。等她跟弟弟會合，我們再一起走。';
  }
  return named(HarborText.text(text)).replace(/\{\{(\w+)\}\}/g,(_,key)=>game.notes[key]||({keepsake:'那張折了角的林邊車票',note21:'每個人隔了遠一點，還是一起來了。',meet24:'我等他們一起到。'}[key]??''));
}
function beginDialogue(lines,options={}){
  conversation={lines:lines||[],index:0,...options};
  renderDialogue();
}
function finishDialogue(value){
  if(value!=null)HarborFoley.play('choice');
  closeArchiveLightbox();currentArchiveId=null;
  const then=conversation?.then;
  conversation=null;
  closeOverlay(false);
  then?.(value);
  if(!modal&&seatedAtTable)standFromTable();
  if(!modal||modal==='handling'||modal==='shutter')returnToGame();
}
function dialogNext(){
  if(!conversation)return;
  const c=conversation;
  if(c.index<c.lines.length){
    const next=c.lines[c.index+1];
    if(next?.device!=='phone'&&next?.speaker!=='phone')HarborFoley.play('next');
    stopVoice();c.index++;renderDialogue();
  }
}
const chatAppName=HarborText.lang==='zh-Hans'?'微信':'LINE';
function deviceLine(p,d,line){
  const call=line.device==='call';
  const card=el('div',undefined,call?'storyPhone isCall':'storyPhone isChat');
  card.dataset.era=String(current.year);
  {
    $('overlay').classList.add('handheld');
    if(d.lines[d.index-1]?.device!==line.device)card.classList.add('deviceEnter');
    const bezel=el('div',undefined,'phoneScreen');
    const status=el('div',undefined,'phoneStatus');
    status.append(el('span',call?'05:38':'15:12'),el('span',current.year===2021?'中華電信 4G　82% ▰':'中華電信 5G　76% ▰'));
    bezel.append(status);
    if(call){
      const head=el('div',undefined,'callHead');
      head.append(el('small','通話中　00:18'),el('h3',line.contact||'阿公'));
      const face=el('div',line.contact==='姑姑'?'姑':'公','contactFace');
      const cap=el('div',undefined,'callCaption');
      cap.append(el('b',line.speaker==='player'?'我':line.contact||'阿公'),el('span',displayLine(line.text)));
      const controls=el('div',undefined,'callControls');
      controls.append(el('span','擴音','callBtn'),el('i','☎','callEnd'),el('span','靜音','callBtn'));
      bezel.append(head,face,cap,controls);
    }else{
      const nav=el('div',undefined,'chatNav');
      nav.append(el('span','‹','chatBack'),el('b',line.contact||'姑姑'),el('small',chatAppName));
      const thread=el('div',undefined,'chatThread');
      const msgs=d.lines.slice(Math.max(0,d.index-2),d.index+1).filter(m=>m.device==='phone');
      for(const m of msgs){
        const mine=m.speaker==='player';
        const row=el('div',undefined,'chatRow'+(mine?' mine':' theirs')+(m===line?' fresh':''));
        if(!mine)row.append(el('span',(line.contact||'姨').slice(0,1),'chatAv'));
        const bwrap=el('div',undefined,'chatWrap');
        bwrap.append(el('p',displayLine(m.text),mine?'chatMine':'chatTheirs'));
        if(mine)bwrap.append(el('small','已讀 15:12','chatMeta'));
        row.append(bwrap);
        thread.append(row);
      }
      const bar=el('div',undefined,'chatInputBar');
      bar.append(el('span','＋'),el('div','輸入訊息…','chatFakeInput'),el('span','➤'));
      bezel.append(nav,thread,bar);
    }
    card.append(bezel);
  }
  p.append(card);
}

const ARCHIVE_PHOTOS={
  "hullCurve": {
    "title": "東港王船弧形船身與彩繪工藝",
    "caption": "東港實木王船以「打現吋」放樣，船外板前後翹起、中段收弧，一塊塊木板依龍骨曲線精密接合出流暢的船形。",
    "credit": "圖／BIOS monthly",
    "triggerLine": 0,
    "src": "./assets/archive/hullCurve.jpg"
  },
  "sign": {
    "title": "東港東隆宮黃金牌樓",
    "caption": "東港東隆宮每三年一科舉辦迎王平安祭典，壯麗的金箔牌樓是當地最具代表性的信仰地標。",
    "credit": "圖／Guan Zhen Chen（Wikimedia Commons, CC BY-SA 4.0）",
    "triggerLine": 0,
    "src": "./assets/archive/sign.jpg"
  },
  "hull": {
    "title": "原木檜木王船船體結構",
    "caption": "承襲東港傳統木造漁船工法，船底收窄、船艏與船艉上揚，展現古帆船般的流暢弧線。",
    "credit": "圖／中央社記者黃郁菁",
    "triggerLine": 0,
    "src": "./assets/archive/hull.jpg"
  },
  "paint": {
    "title": "王船船艏彩繪與金線龍紋",
    "caption": "船身以紅底搭配細緻金線與彩繪紋飾，開光點睛後象徵神聖王船正式啟用。",
    "credit": "圖／屏東縣政府提供",
    "triggerLine": 0,
    "src": "./assets/archive/paint.jpg"
  },
  "rig": {
    "title": "海邊定位後立桅掛帆實景",
    "caption": "遷船行經街道時會先收整桅帆，待抵達鎮海公園海邊定位後，再由職司人員立桅揚帆。",
    "credit": "圖／文化部文化資產局（國家文化資產網）",
    "triggerLine": 0,
    "src": "./assets/archive/rig.jpg"
  },
  "explain": {
    "title": "東港王船國寶級匠師群",
    "caption": "東港王船自 1973 年起改為全木造，由造船、雕刻、彩繪與船帆匠師分工接力打造。",
    "credit": "圖／中央社",
    "triggerLine": 2,
    "src": "./assets/archive/explain.jpg"
  },
  "history": {
    "title": "鎮海公園海邊「請水」儀式",
    "caption": "迎王首日於海邊舉行請水儀式，恭迎代天巡狩大千歲駕臨東港巡察安境。",
    "credit": "圖／屏東縣政府提供",
    "triggerLine": 0,
    "src": "./assets/archive/history.jpg"
  },
  "watch": {
    "title": "七角頭轎班與陸上行舟",
    "caption": "遷船遶境時，東港七角頭轎班身著不同顏色的傳統服飾，各司其職守護神轎與王船。",
    "credit": "圖／中央社（2018.10.26）",
    "triggerLine": 2,
    "src": "./assets/archive/watch.jpg"
  },
  "tools": {
    "title": "王船檜木細部木工結構",
    "caption": "一塊塊木板依龍骨曲線精密接合，凝聚東港造船師傅世代相傳的手藝與堅持。",
    "credit": "圖／中央社記者黃郁菁",
    "triggerLine": 0,
    "src": "./assets/archive/tools.jpg"
  },
  "send": {
    "title": "鎮海公園送王燒王船",
    "caption": "立桅揚帆並堆疊金紙後點火送王，在火光與海浪聲中恭送千歲爺返回天庭、祈求合境平安。",
    "credit": "圖／Oliver515（Wikimedia Commons, CC BY-SA 4.0）",
    "triggerLine": 0,
    "src": "./assets/archive/send.jpg"
  },
  "guide": {
    "title": "2021 辛丑正科防疫遷船",
    "caption": "疫情期間的辛丑正科調整觀禮規範，參與者全程配戴口罩並保持距離，依然守望王船前行。",
    "credit": "圖／中央社（2021.10.30）",
    "triggerLine": 0,
    "src": "./assets/archive/guide.jpg"
  },
  "craft21": {
    "title": "東港東隆宮廟殿與屋簷工藝",
    "caption": "作為迎王祭典的信仰核心，東隆宮見證了匠師與在地居民跨越世代的接力傳承。",
    "credit": "圖／Wikimedia Commons（CC BY-SA 4.0）",
    "triggerLine": 2,
    "src": "./assets/archive/craft21.jpg"
  },
  "send21": {
    "title": "2021 辛丑正科清晨送王",
    "caption": "2021 年 10 月 31 日清晨，信眾在鎮海公園海邊依防疫引導靜靜守候，送別當科千歲爺。",
    "credit": "圖／中央社（2021.10.31）",
    "triggerLine": 1,
    "src": "./assets/archive/send21.jpg"
  },
  "update": {
    "title": "2024 山陀兒颱風擲筊請示",
    "caption": "受山陀兒颱風影響，2024 年 10 月 3 日東隆宮擲筊請示後公告中、農區遶境不補辦，遷船與送王依序進行。",
    "credit": "圖／中央社（2024.10.03）",
    "triggerLine": 0,
    "src": "./assets/archive/update.jpg"
  },
  "route24": {
    "title": "2024 雨過天晴後的遷船遶境",
    "caption": "颱風陰霾散去後，2024 年 10 月 4 日甲辰正科王船重新出發遷船遶境，街道重現人潮。",
    "credit": "圖／中央社（2024.10.04）",
    "triggerLine": 0,
    "src": "./assets/archive/route24.jpg"
  }
};

let archiveLightboxOpen=false,archiveZoom=1,archivePanX=0,archivePanY=0,archiveDrag=null,currentArchiveId=null;
let controlsReturnTo=null,controlsOnContinue=null;
let ritualSkipHold=0,ritualSkipKeyDown=false,ritualSkipTouch=false;

function updateArchiveTransform(){
  const img=$('archive-lightbox')?.querySelector('.lbStage img');
  const val=$('archive-lightbox')?.querySelector('.lbZoomVal');
  if(img){
    const stage=img.parentElement;
    const dx=Math.max(0,(img.clientWidth*archiveZoom-stage.clientWidth)/2);
    const dy=Math.max(0,(img.clientHeight*archiveZoom-stage.clientHeight)/2);
    archivePanX=clamp(archivePanX,-dx,dx);
    archivePanY=clamp(archivePanY,-dy,dy);
    img.style.transform=`translate3d(${archivePanX}px,${archivePanY}px,0) scale(${archiveZoom})`;
  }
  if(val)val.textContent=`${Math.round(archiveZoom*100)}%`;
}
function zoomArchive(delta){
  archiveZoom=clamp(Math.round((archiveZoom+delta)*100)/100,1,3);
  if(archiveZoom<=1){archivePanX=0;archivePanY=0;}
  updateArchiveTransform();
}
function resetArchiveZoom(){archiveZoom=1;archivePanX=0;archivePanY=0;updateArchiveTransform();}
function closeArchiveLightbox(){
  if(!archiveLightboxOpen)return;
  archiveLightboxOpen=false;archiveDrag=null;
  window.removeEventListener('resize',updateArchiveTransform);
  const box=$('archive-lightbox');box.hidden=true;box.replaceChildren();
  $('panel')?.focus?.({preventScroll:true});
}
function openArchiveLightbox(id){
  const data=ARCHIVE_PHOTOS[id];if(!data)return;
  unlockPointer();
  archiveLightboxOpen=true;archiveZoom=1;archivePanX=0;archivePanY=0;archiveDrag=null;
  const box=$('archive-lightbox');box.replaceChildren();box.hidden=false;
  const sheet=el('div',undefined,'lbSheet');
  const top=el('div',undefined,'lbTop');
  const tg=el('div',undefined,'lbTitleGroup');
  tg.append(el('span','歷史實景影像補充'),el('h3',data.title));
  const closeBtn=btn(isTouch?'關閉':'關閉 [V / Esc]',closeArchiveLightbox,'small quiet');
  top.append(tg,closeBtn);
  const stage=el('div',undefined,'lbStage');
  const img=el('img');img.src=localAsset(data.src);img.alt=data.title;img.draggable=false;
  const credit=el('span',data.credit,'lbCredit');
  stage.append(img,credit);
  stage.addEventListener('wheel',e=>{e.preventDefault();zoomArchive(e.deltaY<0?0.25:-0.25);},{passive:false});
  stage.addEventListener('pointerdown',e=>{
    if(archiveZoom<=1)return;
    archiveDrag={id:e.pointerId,x:e.clientX,y:e.clientY,px:archivePanX,py:archivePanY};
    stage.classList.add('dragging');stage.setPointerCapture?.(e.pointerId);
  });
  stage.addEventListener('pointermove',e=>{
    if(!archiveDrag||archiveDrag.id!==e.pointerId)return;
    archivePanX=archiveDrag.px+e.clientX-archiveDrag.x;
    archivePanY=archiveDrag.py+e.clientY-archiveDrag.y;
    updateArchiveTransform();
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture']){
    stage.addEventListener(ev,e=>{if(archiveDrag?.id===e.pointerId){archiveDrag=null;stage.classList.remove('dragging');}});
  }
  const cap=el('p',data.caption,'lbCaption');
  const bar=el('div',undefined,'lbToolbar');
  const zc=el('div',undefined,'lbZoomControls');
  const zOut=btn('－',()=>zoomArchive(-0.25));zOut.setAttribute('aria-label','縮小');
  const zVal=el('span','100%','lbZoomVal');
  const zIn=btn('＋',()=>zoomArchive(0.25));zIn.setAttribute('aria-label','放大');
  const zReset=btn('重設',resetArchiveZoom);
  zc.append(zOut,zVal,zIn,zReset);
  const hint=el('div',undefined,'lbKeysHint');
  hint.innerHTML=isTouch
    ?'點擊 ＋／－ 縮放，放大後可手指拖曳查看細節'
    :'<kbd>+</kbd><kbd>-</kbd> 或滾輪縮放（放大後可拖曳）　<kbd>0</kbd> 重設　<kbd>V</kbd> / <kbd>Esc</kbd> 關閉';
  bar.append(zc,hint);
  sheet.append(top,stage,cap,bar);
  box.append(sheet);
  window.addEventListener('resize',updateArchiveTransform);
  box.onclick=e=>{if(e.target===box)closeArchiveLightbox();};
  closeBtn.focus({preventScroll:true});
}

function openControlsGuide(opts={}){
  controlsReturnTo=opts.returnTo||null;
  controlsOnContinue=opts.onContinue||null;
  const p=modalOpen('controls'),first=!!opts.isFirstTime;
  const paper=el('div',undefined,'how'),head=el('div',undefined,'how-head');
  head.append(el('h2','操作說明'));
  const tabs=el('div',undefined,'how-tabs');
  let touch=!!isTouch;
  const kb=btn('電腦',()=>{touch=false;display()}),phone=btn('手機／平板',()=>{touch=true;display()});
  tabs.append(kb,phone);head.append(tabs);
  const main=el('div',undefined,'how-basic'),extra=el('details',undefined,'how-extra');
  const brief=el('summary','更多操作'),list=el('div');
  extra.append(brief,list);
  const action=btn(first?'出發':controlsReturnTo?'返回上一頁':'回到主畫面',()=>modalClose(),'primary');
  const foot=el('div',undefined,'how-foot');foot.append(action);
  paper.append(head,main,extra,foot);p.append(paper);
  function row(title,keys){
    const r=el('div',undefined,'how-row'),k=el('span');
    if(Array.isArray(keys))for(const v of keys)k.append(el('kbd',v));
    else k.textContent=keys;
    r.append(el('span',title),k);return r
  }
  function display(){
    kb.setAttribute('aria-pressed',!touch);phone.setAttribute('aria-pressed',touch);
    main.replaceChildren(
      row('移動',touch?'推動左側搖桿':['W','A','S','D']),
      row('轉動視角',touch?'滑動右側畫面':'移動滑鼠或按方向鍵'),
      row('與人或物件互動',touch?'靠近後點「互動」':['E']),
      row('繼續對話',touch?'點「繼續」':'空白鍵或點一下'),
      row('拍照',touch?'點「拍照」':['P'])
    );
    const more=touch?[
      ['相冊、地圖與暫停','點左上角選單'],['查看實景照','點照片卡片'],['照片縮放與移動','點 ＋／－，拖動照片'],
      ['略過燒王船（2021 年起）','長按「跳過燒王船」'],['送王結束後','點「安靜離場」']
    ]:[
      ['跑步','移動時按住 Shift'],['鎖定視角','點一下遊戲畫面'],['顯示游標、暫停',['Esc']],
      ['相冊',['J']],['地圖',['M']],['選擇對話選項',['1','2','3']],
      ['開啟或關閉實景照',['V']],['照片縮放','滑鼠滾輪或 ＋／－'],['重設縮放',['0','R']],
      ['略過燒王船（2021 年起）','長按 E'],['送王結束後離場','空白鍵或 Enter']
    ];
    list.replaceChildren(...more.map(x=>row(...x)));
  }
  display()
}


let dialogueLineAt=0;
// Keep the player in first person. A reply shares the listener's eyeline.
// The interaction marker is not necessarily the person speaking.
function frameSpeaker(d,line){
  if(line.device||!sceneView.people||!current||!['player','grandpa','aunt','mother','crew','craft','guide','kid','child'].includes(line.speaker))return;
  if(current.id==='back21'&&activeShot?.family)return;
  const self=line.speaker==='player';
  const cast=sceneView.people;
  const find=k=>cast.find(p=>!p.hidden&&p.person===k)||(['mother','aunt'].includes(k)?cast.find(p=>!p.hidden&&['mother','aunt'].includes(p.person)):null);
  let who=line.speaker;
  if(self){
    if(gestureCues[d.archiveId]?.[d.index]||['supper','bowl','tools','tell','backpage','envelope','stitch','pose','photo24'].includes(d.archiveId))return;
    const replies=[...d.lines.slice(d.index+1),...d.lines.slice(0,d.index).reverse()];
    who=({S124:'child',S127:'child',S164:'kid',S167:'kid',S158:'mother',S060:'grandpa',S071:'grandpa',S133:'aunt'})[line.voice]||replies.find(x=>!x.device&&find(x.speaker))?.speaker;
  }
  const a=find(who);if(!a)return;
  const id=d.archiveId,eye=a.seated?.96:who==='kid'?.81:who==='child'&&current.year===2018?.87:1.12;
  if(!activeShot&&id)activeShot={view:sceneView,origin:{...camera},changed:true};
  if(activeShot)activeShot.changed=true;
  if(current.id==='street24'&&(id==='meet'||id==='plan')){
    // S123–124 share an eyeline. Cut to Auntie only when she speaks in S125.
    const girl=who==='child';
    const dx=girl?-.52:.49, dz=girl?-1.29:-1.36;
    Object.assign(camera,shotCamera(a.x+dx,1.17,a.z+dz,a.x,girl?1.05:1.09,a.z));
  }else if(id==='tv21'||id==='notice'){
    const gp=who==='grandpa';
    Object.assign(camera,shotCamera(gp?-.58:1.42,1.18,gp?5.43:6.1,a.x,eye,a.z));
  }else if(id==='send24'){
    // Move off the guide at the interaction marker to the two cousins.
    const center=self?-.5*(2.5+3.05):a.x;
    Object.assign(camera,shotCamera(self?-1.36:-1.89,1.11,8.52,center,self?1:eye,a.z));
  }else if(id==='gather'&&line.voice==='S159'){
    aimAt(a.x,eye,a.z);
  }else if(Math.hypot(a.x-camera.x,a.z-camera.z)>.40){
    if(['bowl','supper','tell','backpage','stitch','envelope','tools','print','gather','book'].includes(id)&&gestureCues[id]?.[d.index])return;
    aimAt(a.x,eye,a.z);
  }
  if(!a.seated&&activeShot&&(['notice','send24','meet','mask','planhome'].includes(id)||(current.id==='street24'&&id==='plan'))){
    const faces=activeShot.faces||=new Map();
    for(const person of id==='send24'?cast.filter(p=>['kid','child'].includes(p.person)):[a]){
      if(!faces.has(person))faces.set(person,person.angle);
      person.angle=Math.atan2(camera.x-person.x,person.z-camera.z);
    }
  }
}
function restoreFaces(){
  activeShot?.faces?.forEach((angle,person)=>{person.angle=angle});
  activeShot?.faces?.clear();
}
// Lay out the full caption once. The last animation frame only reveals ink.
const captionSegments=typeof Intl.Segmenter==='function'
  ?new Intl.Segmenter(HarborText.lang,{granularity:'grapheme'}):null;
const captionRuns=new WeakMap();
function endReveal(node){
  captionRuns.get(node)?.finish();
}
function revealText(node){
  if(!node)return;
  endReveal(node);
  const text=node.textContent;
  if(!text)return;
  // The caller has already localized the sentence, including the player's name.
  node.dataset.verbatim='1';
  node.setAttribute('aria-label',text);
  // Inline telephone captions wrap naturally next to the speaker's name.
  if(node.tagName==='P')window.balanceStudy?.(node);
  if(settings.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const rows=node.firstElementChild?.classList.contains('readLine')?[...node.children]:[node];
  const glyphs=[];
  for(const row of rows){
    const value=row.textContent;
    const parts=captionSegments?Array.from(captionSegments.segment(value),v=>v.segment):Array.from(value);
    const frag=document.createDocumentFragment();
    for(const char of parts){
      const ink=document.createElement('dg-char');
      ink.textContent=char;
      ink.style.visibility='hidden';
      frag.append(ink);
      glyphs.push(ink);
    }
    row.replaceChildren(frag);
  }
  if(!glyphs.length)return;
  const start=performance.now(),duration=Math.min(1300,Math.max(180,glyphs.length*(HarborText.lang==='en'?10:22)));
  let next=0,frame=0;
  function show(until){
    while(next<until)glyphs[next++].style.visibility='';
  }
  function finish(){
    if(frame)cancelAnimationFrame(frame);
    show(glyphs.length);
    captionRuns.delete(node);
  }
  function tick(now){
    frame=0;
    if(!node.isConnected||!node.contains(glyphs[0])){finish();return}
    const elapsed=Math.max(0,now-start);
    show(Math.min(glyphs.length,1+Math.floor(glyphs.length*elapsed/duration)));
    if(next===glyphs.length)finish();
    else frame=requestAnimationFrame(tick);
  }
  captionRuns.set(node,{finish});
  tick(start);
}

function renderDialogue(){
  const d=conversation;
  if(dialogueAction(d))return;
  let line=d.lines[d.index];
  dialogueLineAt=performance.now();
  if(!line&&!d.choice){finishDialogue();return;}
  const keepLock=!!line&&!isTouch;
  const p=modalOpen('dialogue',keepLock);
  if(line?.loss){afterLoss=true;syncScore();}
  dialogueCue(line);
  if(line&&sceneView&&mode==='play')frameSpeaker(d,line);
  if(line?.text.includes('比個讚')){const a=sceneView?.people.find(p=>p.person==='grandpa');if(a){a.pose='thumb';a.mesh=humanMesh('grandpa',a.masked,a.ageBand,true,null,'thumb');}}
  if(activeShot?.family)familyInsert(p);
  const label=el('div',undefined,'dialog-label');
  label.append(el('b',line ? (line.memory?'阿公留下的話':actors[line.speaker]||line.speaker) : actors.player),el('span',`${current?.year || 2018}  ·  ${current?.title || '前往東港'}`));
  p.append(label);
  // Keep the progression controls in reach when a photograph or a phone needs more room.
  const body=el('div',undefined,'dialog-body');
  p.append(body);
  if(line?.device&&line.device!=='tv')deviceLine(body,d,line);else body.append(el('p',line?displayLine(line.text):d.choice.question,line?.speaker==='action'?'dialog-text stage-direction':line?.speaker==='thought'?'dialog-text inner-voice':'dialog-text'));
  currentArchiveId=null;
  const lineArchId=line?.archiveId&&ARCHIVE_PHOTOS[line.archiveId]?line.archiveId:null;
  const archKey=lineArchId||(line&&d.archiveId&&ARCHIVE_PHOTOS[d.archiveId]?d.archiveId:null);
  const arch=archKey?ARCHIVE_PHOTOS[archKey]:null;
  const showArchLine=lineArchId?d.index:(arch?Math.min(arch.triggerLine,Math.max(0,d.lines.length-1)):-1);
  if(arch&&d.index===showArchLine){
    currentArchiveId=archKey;
    showArchiveCue(archKey,arch);
  }else{
    clearArchiveCue();
  }
  const row=el('div',undefined,'row');row.id='dialog-actions';
  if(line){
    const next=btn(d.index===d.lines.length-1&&d.choice?'繼續選擇':'繼續',dialogNext,'primary');
    const count=el('span',`${d.index+1} / ${d.lines.length}`,'smallnote');
    count.setAttribute('aria-label',`第 ${d.index+1} 句，共 ${d.lines.length} 句`);
    row.append(count);
    if(!isTouch)row.append(el('small',currentArchiveId?'空白鍵繼續　·　V 看實景照':'空白鍵或左鍵繼續','advanceKey'));
    row.append(next);
    Voice.play(dialogueVoice(line));
    Voice.warm(...d.lines.slice(d.index+1,d.index+3).map(dialogueVoice));
  }else{
    stopVoice();
    row.classList.add('choiceRows');
    d.choice.options.forEach((answer,i)=>{
      const b=document.createElement('button');b.type='button';b.className='dialog-choice';
      const num=el('span',String(i+1),'choice-num');num.setAttribute('aria-hidden','true');
      const txt=el('span',answer);
      b.append(num,txt);
      b.addEventListener('click',()=>finishDialogue(answer));
      row.append(b);
    });
  }
  if(line){
    p.append(row);
    revealText(body.querySelector('.dialog-text,.callCaption span,.chatRow.fresh p'));
  }else body.append(row);
  // Release the camera when a line offers another action or needs scrolling.
  if(!isTouch&&line&&(currentArchiveId||body.scrollHeight>body.clientHeight+1))unlockPointer();
  if(line?.device==='phone')requestAnimationFrame(()=>{
    const thread=body.querySelector('.chatThread');
    if(thread)thread.scrollTop=thread.scrollHeight;
    body.scrollTop=body.scrollHeight;
  });
}

function appendMixer(p,key,label){
  const row=el('div',undefined,'mixRow'),head=el('div',undefined,'mixHead'),track=el('div',undefined,'mixTrack');
  const title=el('label',label),range=el('input'),value=el('output'),switchLabel=el('label',undefined,'mixSwitch');
  const check=el('input'),state=el('span');
  check.type='checkbox';check.checked=settings[key];check.setAttribute('aria-label',label+'開關');
  switchLabel.append(check,state);
  range.type='range';range.id='level-'+key;range.min='0';range.max='100';range.step='1';
  range.value=String(settings[key+'Volume']);range.setAttribute('aria-label',label+'音量');
  title.htmlFor=range.id;value.setAttribute('for',range.id);value.setAttribute('aria-hidden','true');
  function display(){
    const percent=range.value+'%';
    value.value=percent;range.setAttribute('aria-valuetext',percent);
    range.style.setProperty('--fill',percent);
    state.textContent=check.checked?'開啟':'靜音';row.classList.toggle('muted',!check.checked);
  }
  range.addEventListener('input',()=>{
    settings[key+'Volume']=Number(range.value);
    if(!audioCtx||audioCtx.state!=='running')soundInit();
    applyChannelVolume(key);display();persistPreferences();
  });
  range.addEventListener('change',()=>{if(key==='effects'&&settings.effects)HarborFoley.play('press');});
  check.addEventListener('change',()=>{
    settings[key]=check.checked;
    if(check.checked)soundInit();
    setMix();persistPreferences();display();
    if(key!=='effects'||check.checked)HarborFoley.play('press');
  });
  display();head.append(title,switchLabel);track.append(range,value);row.append(head,track);p.append(row);
}
function Settings(){
  const p=modalOpen('settings');$('overlay').classList.add('preferences');header(p,'','設定');
  const icon=document.querySelector('#title-settings svg').cloneNode(true);
  p.querySelector('h2').prepend(icon);
  const section=title=>{
    const group=el('section',undefined,'pref-section');
    group.append(el('h3',title));p.append(group);return group;
  };
  const sound=section('聲音');
  for(const [key,label] of [['music','背景音樂'],['cast','人物音效'],['effects','音效'],['ambience','環境音效']])appendMixer(sound,key,label);
  const display=section('畫面與操作');
  const quality=el('label','畫面品質','setting'),select=el('select');
  for(const [value,label] of [['lite','流暢'],['normal','標準'],['high','高畫質']]){
    const option=el('option',label);option.value=value;select.append(option)
  }
  select.value=settings.low?'lite':settings.exhibit?'high':'normal';
  select.onchange=()=>{HarborFoley.play('choice');settings.low=select.value==='lite';settings.exhibit=select.value==='high';applySettings()};
  quality.append(select);display.append(quality);
  display.append(el('p','高畫質可看清舷畫、反光與陰影。轉動視角時若有停頓，可改選標準或流暢。','smallnote'));
  for(const [key,label] of [['reduced','減少動畫'],['touch','顯示觸控搖桿']]){
    const holder=el('label',label,'setting');const check=el('input');check.type='checkbox';check.checked=settings[key];
    check.addEventListener('change',()=>{settings[key]=check.checked;HarborFoley.play('press');applySettings();});
    holder.append(check);display.append(holder);
  }
  screenSettings(display);
  const sRow=el('div',undefined,'row settingsSources');sRow.append(btn('操作說明',()=>openControlsGuide({returnTo:'settings'})),btn('創作來源與參考資料',sources,'quiet'));p.append(sRow);
  p.append(el('p','拖曳滑鼠或用方向鍵轉動視角，點一下場景可鎖定滑鼠。','smallnote pointer-hint'));
}

function sources(){
  const p=modalOpen('sources');header(p,'三年一科東港送王爺的牽掛與歸途','創作來源與參考資料');
  p.append(el('p','三科王船依各年影像重新繪製。龍紋、色彩及前鏡姓氏參照實船，畫格人物、艙室、尺寸和帆的轉角為遊戲詮釋。不同拍攝時段的光線也會影響顏色。街景與家庭故事為創作。'),el('p','穿梭影像、開場留言與片尾標誌由製作團隊提供。十四段原創配樂共用回家主題，依故事發展重新編曲。','smallnote'));
  const list=el('ol',undefined,'source-list');
  for(const [year,s] of Object.entries(vesselRecords)){const li=el('li');li.append(link(year+'　'+s.source,s.url),el('span',s.detail));list.append(li);}
  for(const [label,url] of [
    ['東港王船沿革與承造工法保存調查｜圖 4-17 至 4-42','https://ws.th.gov.tw/002/TH/tjpdf20241015/var/www/html/new_site/05publish/03publishquery/02journal/tj/401072105.pdf#page=44'],
    ['嵐山漫談｜2018 送王前後、桅帆與艉部','https://adson888.pixnet.net/blog/posts/14212907879'],
    ['東隆宮｜辛丑王船開光與龍目近照','https://www.66.org.tw/m1_file/detail.php?category=x&id=1&mid=2&nid=16'],
    ['中央社｜2021 海邊揚帆、送王圖輯','https://www.cna.com.tw/news/firstnews/202110310014.aspx'],
    ['屏東縣政府｜甲辰王船開光點睛','https://www.cna.com.tw/postwrite/chi/346851'],
    ['樂上新聞網｜2024 遷船側面','https://news111.com.tw/news/49/6113'],
    ['懷仔的騎旅筆記｜2024 海邊帆影','https://vocus.cc/article/6707e086fd897800014f4091']]){
    const li=el('li');li.append(link(label,url));list.append(li)
  }
  for(const [id,source] of Object.entries(sourcesData)){
    const li=el('li');li.id=`reference-${id}`;li.append(link(source[0],source[1]),el('span',source[2]));list.append(li);
  }
  const more=el('li');more.append(link('2024 甲辰正科｜遷船與送王側面攝影','https://www.mobile01.com/topicdetail.php?f=320&t=7028545'));list.prepend(more);p.append(list);
}
function learn(id){if(id&&!game.lessons.includes(id)){game.lessons.push(id);showToast(`已記下「${lessons.find(l=>l.id===id)?.title||'祭典觀察'}」`);}}
function lessonPanel(p,unlockedOnly=true){
  for(const card of lessons){
    const d=el('details');const got=game.lessons.includes(card.id);
    d.append(el('summary',`${got||!unlockedOnly?'':'未記下 · '}${card.title}`));
    if(got||!unlockedOnly){
      d.append(el('p',card.text));
    }else d.append(el('p','在現場觀察物件或與角色交談後，這段記錄會留在冊子裡。','smallnote'));
    p.append(d);
  }
}
function memoryGrid(p,photos=[2018,2021,2024].map(year=>game.memories[year]||{year,caption:coreCaptions[year]})){
  const grid=el('div',undefined,'memory-grid');
  for(const photo of photos){
    const readable=!!photo.image&&game.memories[photo.year]===photo&&modal==='journal';
    const card=readable?btn('',()=>photoReader(photo.year),'memory recorded'):el('div',undefined,'memory');
    if(readable)card.setAttribute('aria-label','拿起'+photo.year+'年的照片');
    if(photo.image){const img=el('img');img.src=game.memories[photo.year]===photo?storyPhoto(photo.year):photo.image;img.alt=photo.caption;card.append(img);}
    else card.append(el('div','待拍攝','blank'));
    const label=el('p');label.append(el('b',`${photo.year} · `),document.createTextNode(photo.caption));card.append(label);grid.append(card);
  }
  p.append(grid);
}
function journal(tab='photo'){
  const p=modalOpen('journal');header(p,'林予安的記錄','回程相冊');
  const bar=el('div',undefined,'tabbar');
  for(const [id,name] of [['photo','三次回家'],['puzzle','王船的拼圖'],['culture','迎王文化']]){
    const b=btn(name,()=>journal(id),'small');b.setAttribute('aria-pressed',id===tab);bar.append(b);
  }
  p.append(bar);
  if(tab==='photo'){
    if(game.profile?.name)p.append(el('p','持有人　'+game.profile.name,'smallnote'));
    memoryGrid(p);
    if(game.extras.length){
      p.append(el('h3','沿途隨拍'),el('p','保留最近六張隨拍。','smallnote'));
      memoryGrid(p,game.extras);
    }
    if(game.notes.note21)p.append(el('p',`2021帶回家的話　${game.notes.note21}`,'smallnote'));
    if(game.lastLine)p.append(el('p',game.lastLine));
    if(game.finished||game.lastLine)p.append(btn('下載旅程紀念卡',downloadCard));
  }else if(tab==='puzzle'){fragmentBoard(p);}else if(tab==='culture'){p.append(btn('近看三屆王船',()=>openVessel(current?.year||2018,'journal'),'primary'));lessonPanel(p);}
  if(tab==='photo'){
    const bits=[];
    if(game.done.home18?.includes('stitch'))bits.push('封面左下的藍線結，還繫著阿公那天打的結。第一頁夾著'+(game.notes.keepsake||'那張折了角的林邊車票')+'。');
    if(game.done.back21?.includes('print'))bits.push('和姑姑挑的那張自拍，她答應洗 2 張。');
    if(game.done.storm24?.includes('envelope'))bits.push('颱風那天，2 張舊照片一起收進了乾信封。');
    if(game.done.home24?.includes('backpage'))bits.push('最後 1 頁：左邊是阿公的鉛筆字，右邊是今年 4 個人的合照。');
    if(bits.length){p.append(el('h3','夾在冊裡'));for(const text of bits)p.append(el('p',text,'journal-bind'));}
  }
}

const svgNS='http://www.w3.org/2000/svg';
function sElem(name,attrs={},text){const a=document.createElementNS(svgNS,name);for(const [k,v]of Object.entries(attrs))a.setAttribute(k,v);if(text)a.textContent=text;return a;}
// Match the SVG map, HUD canvas, and passing dialogue to the same paper stock.
const portInk=(()=>{
  const theme=getComputedStyle(document.documentElement);
  const read=(token,fallback)=>theme.getPropertyValue('--'+token).trim()||fallback;
  return {
    navy:read('paper-ink','#211813'),gold:read('paper-gold','#f1c887'),cream:read('paper-text','#fcf2dc'),
    field:read('well','#17100c'),serif:read('serif','serif')
  };
})();
function mapGround(zone){
  return zone==='house'?'rgba(84,61,44,0.68)':zone==='sea'?'rgba(66,49,37,0.68)':'rgba(74,54,39,0.68)';
}
function sceneMap(){
  const p=modalOpen('map');header(p,'步行示意',current?.title||'行程');
  if(!current||!sceneView){p.append(el('p','到達東港後就能查看步行地圖。'));return;}
  const [a,b,c,d]=sceneView.bounds;
  const scale=Math.min(128/(b-a),106/(d-c));
  const plotX=x=>80+(x-(a+b)/2)*scale,plotY=z=>62-(z-(c+d)/2)*scale;
  const svg=sElem('svg',{viewBox:'0 0 160 124',class:'map-mini',role:'img','aria-label':'目前場景的步行示意圖'});
  for(let gx=16;gx<160;gx+=16)svg.append(sElem('line',{x1:gx,y1:0,x2:gx,y2:124,stroke:'rgba(211,172,120,0.08)','stroke-width':.25}));
  for(let gy=16;gy<124;gy+=16)svg.append(sElem('line',{x1:0,y1:gy,x2:160,y2:gy,stroke:'rgba(211,172,120,0.08)','stroke-width':.25}));
  const zoneFill=mapGround(current.zone);
  svg.append(sElem('rect',{x:plotX(a),y:plotY(d),width:(b-a)*scale,height:(d-c)*scale,rx:2,fill:zoneFill,stroke:'#c7a26d','stroke-width':.45}));
  for(const [l,r,n,f]of sceneView.blocks){
    if(r-l<1||f-n<1)continue;
    svg.append(sElem('rect',{x:plotX(l),y:plotY(f),width:(r-l)*scale,height:(f-n)*scale,fill:portInk.field,stroke:'#9a7d5888','stroke-width':.35}));
  }
  const set=targets();
  set.forEach((t,i)=>{
    if(!available(t))return;
    const dotFill=t.isExit?'#d86c52':done(t.id)?'#9eb596':'#edc58c';
    svg.append(sElem('circle',{cx:plotX(t.x),cy:plotY(t.z),r:2.35,fill:dotFill,stroke:'#0b0a09','stroke-width':.45}),sElem('text',{x:plotX(t.x)+3.3,y:plotY(t.z)+1.15},String(i+1)));
  });
  const x=plotX(camera.x),y=plotY(camera.z);
  const pGroup=sElem('g',{transform:`translate(${x} ${y}) rotate(${camera.yaw*180/PI})`});
  pGroup.append(sElem('path',{d:'M 0 0 L -7 -13 A 14.5 14.5 0 0 1 7 -13 Z',fill:'rgba(237,197,140,0.22)'}));
  pGroup.append(sElem('path',{d:'M 0 -3.4 L 2.7 2.2 L 0 1 L -2.7 2.2 Z',fill:'#fff6e3',stroke:'#0a0908','stroke-width':.55}));
  svg.append(pGroup);
  p.append(svg,el('p','箭頭是你。數字是可拜訪的位置。此圖供遊戲步行參考。','map-key'));
  const row=el('div',undefined,'buttonline');
  set.forEach((t,i)=>{if(available(t))row.append(btn(`${i+1}　${t.label}`,()=>{modalClose();focusTarget(t,false);},'small'));});
  p.append(row);
  const n=nextTask();if(n)p.append(el('hr',undefined,'divider'),btn(`移到附近・${n.label}`,()=>{modalClose();focusTarget(n,true);},'small quiet'));
}

function pause(){
  const p=modalOpen('pause');header(p,current?.year ? `${current.year} ${years[current.year]}`:'旅程','暫停');
  p.append(el('p',isTouch?'用左側搖桿移動，滑動畫面轉動視角。靠近標記後，點「互動」。':'WASD 移動，滑鼠拖曳或方向鍵轉動視角。走到標記附近後按 E 或點選標記。','smallnote'));
  const row=el('div',undefined,'row');
  row.append(btn('繼續旅程',modalClose,'primary'),btn('操作說明',()=>openControlsGuide({returnTo:'pause'})),btn('設定',Settings),btn('回到首頁',()=>sceneChange(()=>toTitle(true))));
  p.append(row);
}
let forceEyesOpen=false;
function capturePhoto(cam){
  if(!renderer||!sceneView)return '';
  const surface=renderer.surface||world;
  const previous={width:surface.width,height:surface.height,drawWidth,drawHeight};
  forceEyesOpen=true;
  try{
    const width=exhibitQuality?1600:useLowQuality?800:1152,height=width*9/16;
    const out=exhibitQuality?1280:useLowQuality?640:960;
    surface.width=width;surface.height=height;drawWidth=width;drawHeight=height;
    if(renderer.isThree&&renderer.webgl)renderer.webgl.setSize(width,height,false);
    renderer.frame(sceneView,cam,true);
    const c=document.createElement('canvas');c.width=out;c.height=out*9/16;
    const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
    ctx.drawImage(surface,0,0,c.width,c.height);
    ctx.scale(out/width,out/width);paintWorldSigns(sceneView,cam,ctx);
    return c.toDataURL('image/jpeg',exhibitQuality?.89:.84);
  }finally{
    forceEyesOpen=false;
    surface.width=previous.width;surface.height=previous.height;
    drawWidth=previous.drawWidth;drawHeight=previous.drawHeight;
    if(renderer.isThree && renderer.webgl) renderer.webgl.setSize(previous.width,previous.height,false);
  }
}
function flashPhoto(){
  if(!settings.reduced){const f=$('flash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');}
  cameraClick();
}
let exposure=null;
function cameraGroup(target){
  const members=sceneView.people;
  if(target.group){
    const cam=shotCamera(game.notes.pose24?.startsWith('往')?-1.31:-1.05,1.18,6.20,-1.0,.90,11.48);
    const cast=[['player',-2.55,10.5],['child',-1.53,10.65],['kid',-.52,10.42],['mother',.52,10.62]]
      .map(([person,x,z])=>({person,x,z,angle:Math.atan2(cam.x-x,z-cam.z),mesh:humanMesh(person,false,2,false,null,'wave')}));
    return {cam,cast:members.filter(a=>!['player','child','kid','aunt','mother'].includes(a.person)).concat(cast)};
  }
  const inside=current.year===2021,g=members.find(a=>a.person==='grandpa'),x=g.x+.31,z=g.z-.06;
  const cam=shotCamera(x+.02,inside?1.06:1.12,z-(inside?1.58:1.73),x,inside?.90:.96,z);
  const grandpa={...g,masked:false,x:g.x,z:g.z,angle:0,mesh:humanMesh('grandpa',false,inside?1:0,inside,null,inside?'thumb':'rest',0,'smile')};
  const player={person:'player',x:inside?-1.93:g.x+.63,z:inside?6.57:g.z-.08,angle:0,seated:inside,masked:false,mesh:humanMesh('player',false,inside?1:0,inside,null,'selfie',0,'smile')};
  return {cam,grandpa,cast:members.filter(a=>a.person!=='grandpa').concat(grandpa,player)};
}
function stagePhoto(target,choice){
  endShot();const shot=cameraGroup(target),v=sceneView;
  const session={original:{...camera},people:v.people,target,view:v,shot,locked:false};exposure=session;
  v.people=shot.cast;Object.assign(camera,shot.cam);
  const panel=modalOpen('shutter',!isTouch);$('overlay').className='shutter';
  const glass=el('div',undefined,'focus-glass');glass.setAttribute('aria-hidden','true');
  const title=target.group?'同行的四個人':'我和阿公';
  const legend=el('span',String(current.year)+'　／　'+title,'shutter-caption');
  const meta=el('span',target.group?'35mm · SELF-TIMER 3s':'35mm · ISO 400','shutter-meta');
  const trigger=btn(target.group?'啟動自拍倒數':'按下快門',press,'take-button');
  const info=el('div',undefined,'take-foot');info.append(trigger,el('small',isTouch?'輕點拍攝':'空白鍵、Enter 或點擊畫面','take-keys'));
  panel.append(glass,legend,meta,info);trigger.focus();
  function press(){
    if(session.locked||exposure!==session)return;session.locked=true;trigger.disabled=true;
    if(!target.group){snap();return;}
    let n=3;const count=el('b',String(n),'timer-count');panel.append(count);
    const tick=()=>{if(exposure!==session)return;if(--n===0){snap();return;}count.textContent=String(n);setTimeout(tick,settings.reduced?130:600);};
    setTimeout(tick,settings.reduced?130:600);
  }
  function snap(){
    try{
      const image=capturePhoto(shot.cam);game.memories[current.year]={image,caption:current.year===2018?'我和阿公，背後是王船':current.year===2021?'那年，我們在飯桌邊自拍':target.caption,year:current.year,group:true,photoEdition:2};
      if(current.year===2021){
        const g=shot.grandpa;
        v.people=[{...g,pose:'rest',mesh:humanMesh('grandpa',false,1,true,null,'rest',0,'smile')}];
        game.portrait=capturePhoto(shotCamera(g.x,1.00,g.z-.95,g.x,.92,g.z));
      }
     }finally{
      if(current.year===2021){
        const gp=session.people.find(a=>a.person==='grandpa');
        if(gp){gp.pose='rest';gp.mesh=humanMesh('grandpa',gp.masked,gp.ageBand,true,null,'rest',0,'smile')}
      }
      v.people=session.people;Object.assign(camera,session.original);exposure=null;closeOverlay(false);}
    flashPhoto();finishTarget(target,choice);
    const p=modalOpen('photo-preview',!isTouch);header(p,'東港留影　／　'+String(current.year),title,false);
    const frame=el('figure',undefined,'photo-print-frame');
    const im=el('img');im.src=game.memories[current.year].image;im.alt=title;im.className='photo-preview';
    const cap=el('figcaption',undefined,'photo-print-meta');
    cap.append(el('b',game.memories[current.year].caption||title),el('span',`DONGGANG · ${current.year}`));
    frame.append(im,cap);
    p.append(frame,btn('收好這張合照',()=>modalClose(true),'primary'));
  }
}

async function downloadCard(){
  const card=document.createElement('canvas');card.width=1080;card.height=550;
  const ctx=card.getContext('2d');
  ctx.fillStyle='#12252d';ctx.fillRect(0,0,1080,550);
  ctx.fillStyle='#f7d395';ctx.font='bold 43px system-ui, sans-serif';ctx.fillText('火照歸港',52,74);
  ctx.font='18px system-ui, sans-serif';ctx.fillText('三年一科東港送王爺的牽掛與歸途',54,111);
  for(const [i,year] of [2018,2021,2024].entries()){
    const x=52+i*332;const photo=game.memories[year];
    ctx.fillStyle='#32454a';ctx.fillRect(x,153,312,170);
    if(photo?.image){
      const img=new Image();img.src=storyPhoto(year);
      try{await img.decode();ctx.drawImage(img,x,153,312,170);}catch{}
    }
    ctx.fillStyle='#f7d395';ctx.font='bold 26px system-ui, sans-serif';ctx.fillText(String(year),x,360);
    ctx.fillStyle='#e5e2d0';ctx.font='18px system-ui, sans-serif';ctx.fillText(photo?.caption||coreCaptions[year],x,389,309);
  }
  ctx.fillStyle='#f9ecd0';ctx.font='21px system-ui, sans-serif';
  const part=[...(game.lastLine||farewellNotes[0])];
  while(part.length>47){ctx.fillText(part.splice(0,47).join(''),52,446,960);break;}
  ctx.fillText(part.join(''),52,(game.lastLine||farewellNotes[0]).length>47?477:446,960);
  ctx.fillStyle='#9dbdb9';ctx.font='15px system-ui, sans-serif';ctx.fillText('三次回家 · 東港迎王',52,521);
  card.toBlob(blob=>{
    if(!blob){showToast('這台裝置無法輸出圖片，照片仍在相冊。');return;}
    const url=URL.createObjectURL(blob);const a=el('a');a.href=url;a.download='火照歸港_紀念卡.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
  },'image/png');
}

function beginEpilogue(){sceneChange(()=>showbeginEpilogue());}
function showbeginEpilogue(){
  closeCinema();mode='epilogue';parkFamilyScene();game.segment='epilogue';recoverFragments(game);
  clearSceneUi();soundscape('none');syncScore();save();
  if(game.albumPage==='note'){notePage();return;}
  puzzlePage();
}
function albumPanel(label){
  const p=modalOpen('epilogue');
  $('overlay').classList.add('tide-overlay');p.setAttribute('aria-label',label);
  return p;
}
function puzzlePage(){
  game.albumPage='puzzle';save();
  const p=albumPanel(hintCopy('王船的拼圖','王船的拼图','The King Boat Puzzle'));
  fragmentBoard(p,notePage);
}
function notePage(){
  game.albumPage='note';save();
  const tx=hintCopy,title=tx('想在照片旁寫下哪句話？','想在照片旁写下哪句话？','What would you write beside the photo?');
  const p=albumPanel(title),sheet=el('section',undefined,'tide-note');
  p.append(sheet);
  const back=btn(tx('‹　回看拼圖','‹　回看拼图','‹  View puzzle'),puzzlePage,'small tide-back');
  const head=el('div',undefined,'tide-note-head');
  head.append(el('small',tx('相冊的最後一頁','相册的最后一页','THE LAST PAGE')),back);
  sheet.append(head,el('h2',title));
  const choices=el('div',undefined,'tide-lines'),options=[];
  const input=el('textarea',undefined,'tide-input');input.rows=3;input.maxLength=80;
  input.placeholder=tx('寫給下一次回到東港的自己','写给下一次回到东港的自己','Write to your future self');
  input.setAttribute('aria-label',input.placeholder);
  const lines=farewellNotes.map(l=>HarborText.text(l));
  let selected=game.noteSelection??lines.indexOf(game.lastLine);
  input.value=game.noteDraft??(selected<0?game.lastLine:'');
  if(selected<0&&input.value)selected=lines.length;
  const custom=el('div',undefined,'tide-custom'),length=el('small');
  custom.append(input,length);
  const value=()=>selected===lines.length?input.value.trim():lines[selected]||'';
  const done=btn(tx('收好相冊，踏上回程','收好相册，踏上回程','Close the album and head home'),()=>{
    if(!value()||fadeBusy)return;
    game.lastLine=value();game.segment='closing';game.closingPage=0;game.closingReply=false;delete game.albumPage;save();startClosing();
  },'primary tide-depart');
  function mark(){
    options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
    custom.hidden=selected!==lines.length;
    length.textContent=input.value.length+' / 80';done.disabled=!value();
    game.noteSelection=selected;game.noteDraft=input.value;save();
  }
  [...lines,tx('自己寫一句','自己写一句','Write my own')].forEach((line,i)=>{
    const b=btn('',()=>{
      selected=i;mark();
      if(i===lines.length){input.focus();input.scrollIntoView({block:'nearest'})}
    },'tide-line');
    b.append(el('i',undefined,'tide-tick'),el('span',line));options.push(b);choices.append(b);
  });
  input.addEventListener('input',mark);
  sheet.append(choices,custom,done);mark();
}
const closingPages=["回到臺北之後，把鑰匙放好，我就拿起手機。手指在阿公兩個字上面，停了好一會兒。", "你到了，記得打給我。我知道後面沒了，卻還是把手機貼在耳邊，多等了一下。", "過了一下，換我打給姑姑。「我到了啦。」她那邊傳來鍋蓋碰到灶臺的聲音。", "「有吃沒？飯湯放你袋子最底下，拿出來熱喔。」", "我蹲下來翻背包。還真的有，還用橡皮筋繞了兩圈。", "我把湯倒進鍋裡，把我們的合照靠在桌邊。阿公，我到了。這一次，我說完，坐下來把飯給吃了。"];
function startClosing(){
  sceneChange(()=>{
    if(modal)closeOverlay();
    closeCinema();clearSceneUi();soundscape('none');
    HarborFoley.stop('victory');mode='closing';game.segment='closing';
    let index=Number.isInteger(game.closingPage)?clamp(game.closingPage,0,4):0;
    if(index===4)index=5;else if(index===3&&game.closingReply)index=4;
    const root=cinema('chapterFilm closingFilm paper-return');
    const photo=el('img',undefined,'return-print');photo.alt='';
    photo.onerror=()=>{photo.hidden=true};
    photo.src=game.memories[2024]?.image||game.memories[2021]?.image||'./assets/video/memory-0.webp';
    root.append(photo);
    const page=btn('',next,'chapterPage');root.append(page);
    function render(){
      game.closingPage=[0,1,2,3,3,4][index];game.closingReply=index===4;save();
      // The chapter must remain readable and interactive even without a GPU or movie.
      const last=index===closingPages.length-1;
      const hint=last?hintCopy('繼續觀看謝幕','继续观看谢幕','Continue to credits'):(isTouch?'輕點繼續':'點擊或按空白鍵繼續');
      page.replaceChildren(el('p',closingPages[index]),el('i',hint));
      try{Voice.play('S'+(186+index));Voice.warm('S'+(187+index))}catch(e){console.warn('回程配音',e)}
      const shot=index;
      requestAnimationFrame(()=>{
        if(mode==='closing'&&page.isConnected&&index===shot)paintReturn([0,1,2,2,3,4][shot]);
      });
    }
    function next(){
      if(fadeBusy||mode!=='closing')return;
      if(index+1===closingPages.length){stopVoice();startCredits();return;}
      index++;render();
    }
    render();page.focus({preventScroll:true});
    try{prepareFilm()}catch(e){console.warn('片尾影片預載',e)}
    syncScore();
  });
}
function paintReturn(shot){
  const root=$('cinema'),photo=root.querySelector('.return-print');
  if(mode!=='closing'||!photo)return;
  let ok=false;
  try{
    finalRenderer();
    if(renderer&&!(lostGraphics&&renderer.isThree)){
      closingStill(shot);
      ok=!!sceneView?.closingSet&&!(renderer.isThree&&renderer.webgl.getContext?.().isContextLost?.());
    }
  }catch(e){console.warn('回程場景改用相片',e)}
  root.classList.toggle('paper-return',!ok);
  photo.hidden=ok||!!(photo.complete&&photo.naturalWidth===0);
}
const CREDITS_DURATION_MS=102000;
const CREDITS_SRT='./assets/audio/starlight.srt';
const CREDITS_LYRICS=[
  [14000,20400,'以為拍張照 能鎖住時光'],
  [20400,26940,'把你的笑容 留在了相框'],
  [26940,33340,'你總叮嚀 我到了記得講'],
  [33340,39120,'我卻把牽掛 當成了平常'],
  [39120,45680,'我好想你 當夜色漸漸微亮'],
  [45680,52320,'想起你總是 留著那盞燈光'],
  [52320,59400,'原來最痛的 不是你不在身旁'],
  [59400,65379,'是長大才懂 你的溫柔多燙'],
  [65379,72060,'抬頭看星空 你已化作星光'],
  [72060,78620,'依然像從前 默默守護在身旁'],
  [78620,86080,'手裡那相片 成為了過往'],
  [86080,93660,'我會繼續向前 不讓你失望']
];
let activeCreditsLyrics=CREDITS_LYRICS;
function parseSrtTime(ts){
  const m=/(\d+):(\d+):(\d+)[,.](\d+)/.exec(ts||'');
  return m?(+m[1]*3600+ +m[2]*60+ +m[3])*1000+ +m[4].padEnd(3,'0').slice(0,3):0;
}
function parseSrt(raw){
  const out=[];
  for(const block of String(raw||'').replace(/\r/g,'').trim().split(/\n\s*\n/)){
    const lines=block.split('\n').map(s=>s.trim()).filter(Boolean);
    const ti=lines.findIndex(l=>l.includes('-->'));
    if(ti<0)continue;
    const [a,b]=lines[ti].split('-->');
    const text=lines.slice(ti+1).join(' ').trim();
    if(text)out.push([parseSrtTime(a),parseSrtTime(b),text]);
  }
  return out;
}
function loadCreditsLyrics(){
  activeCreditsLyrics=CREDITS_LYRICS;
  if(location.protocol==='file:')return;
  fetch(CREDITS_SRT,{cache:'no-cache'}).then(r=>r.ok?r.text():'').then(txt=>{
    const parsed=parseSrt(txt);
    if(parsed.length)activeCreditsLyrics=parsed;
  }).catch(()=>{});
}
const CREDIT_SECTIONS=[
  {
    title:'主創團隊',en:'CORE CREATIVE TEAM',
    groups:[
      {role:'製作人',en:'Producer',names:['王翊安  |  Yi-An Wang']},
      {role:'遊戲總監',en:'Game Director',names:['王翊安  |  Yi-An Wang']},
      {role:'監製',en:'Executive Producer',names:['林昕靚  |  Hsin-Ching Lin']}
    ]
  },
  {
    title:'開發與製作團隊',en:'DEVELOPMENT & PRODUCTION',
    groups:[
      {role:'企劃',en:'Game Design & Planning',names:['楊詠淳  |  Yung-Chun Yang','王翊安  |  Yi-An Wang','陳冠丞  |  Kuan-Chen Chen','林昕靚  |  Hsin-Ching Lin']},
      {role:'劇本設計',en:'Narrative & Script Design',names:['王翊安  |  Yi-An Wang','楊詠淳  |  Yung-Chun Yang']},
      {role:'台詞設計',en:'Dialogue Design',names:['王翊安  |  Yi-An Wang','林昕靚  |  Hsin-Ching Lin']},
      {role:'文史資料考證',en:'Historical & Cultural Research',names:['楊詠淳  |  Yung-Chun Yang','陳冠丞  |  Kuan-Chen Chen']},
      {role:'主程式設計',en:'Lead Programmer',names:['王翊安  |  Yi-An Wang']},
      {role:'測試',en:'Quality Assurance',names:['全體製作團隊  |  All Production Team Members']}
    ]
  },
  {
    title:'聲音演員',en:'VOICE CAST',
    note:'依本名姓氏筆畫排序  |  Listed in Order of Surname Stroke Count',
    cast:[
      ['丁翠鈺  |  Tsui-Yu Ting','飾 淑琴志工  as Volunteer Shu-Chin'],
      ['王翊安  |  Yi-An Wang','飾 主角  as Protagonist'],
      ['林昕靚  |  Hsin-Ching Lin','飾 新聞主播、旁白  as News Anchor & Narrator'],
      ['來品希  |  Pin-Xi Lai','飾 姑姑  as Aunt'],
      ['高子鈞  |  Tzu-Chun Kao','飾 榮和師傅  as Master Rong-He'],
      ['楊詠淳  |  Yung-Chun Yang','飾 表妹  as Cousin'],
      ['蔣旭政  |  Hsu-Cheng Chiang','飾 阿公  as Grandpa'],
      ['謝宜杰  |  Yi-Chieh Hsieh','飾 阿哲師傅  as Master A-Zhe']
    ]
  },
  {
    title:'音樂與音效團隊',en:'MUSIC & SOUND DESIGN',
    groups:[
      {role:'音樂音效製作',en:'Music & Sound Production',names:['王翊安  |  Yi-An Wang']},
      {role:'音樂音效指導',en:'Music & Sound Direction',names:['謝宜杰  |  Yi-Chieh Hsieh']},
      {role:'音樂音效錄音',en:'Music & Sound Recording',names:['彭致惟  |  Chih-Wei Peng','謝宜杰  |  Yi-Chieh Hsieh']}
    ]
  },
  {
    title:'指導與特別感謝',en:'ADVISORY & SPECIAL THANKS',
    groups:[
      {role:'特別指導',en:'Special Advisor',names:['蔣旭政  |  Hsu-Cheng Chiang']},
      {role:'台語指導',en:'Taiwanese Hokkien Consultant',names:['丁翠鈺  |  Tsui-Yu Ting']},
      {role:'特別感謝',en:'Special Thanks',names:[
        '國立臺灣師範大學 數位人文跨域人才智慧領航計畫',
        'National Taiwan Normal University',
        'Interdisciplinary Digital Humanities Talent Smart Pilot Program'
      ]}
    ]
  },
  {
    title:'聲明與致謝',en:'NOTICES & ACKNOWLEDGMENT',
    notices:[
      '本遊戲中的人物、對話與情節均為敘事需要所作之虛構演繹，不應與現實產生過度聯想或延伸。',
      'All characters, dialogues, and plotlines in this game are fictionalized interpretations created for narrative purposes and should not be over-associated with or extended to reality.',
      '部分音樂及音效使用 AI 輔助生成。',
      '部分音樂版權由 Suno 所有。',
      'Portions of the music and sound effects were generated with AI assistance.',
      'Copyright for portions of the music belongs to Suno.'
    ]
  },
  {
    final:true,title:'感謝您的遊玩',en:'THANK YOU FOR PLAYING'
  }
];
let creditElapsed=0,creditDuration=0,creditView=null,creditLast=null;
function creditsHeader(){
  const title=el('h2','遊戲製作團隊','creditTitle');
  title.append(el('span','Game Credits'));return title;
}
function renderCreditSection(sec){
  if(sec.final){
    const fin=el('section',undefined,'creditGroup creditFinal');
    const h=el('h2',sec.title,'creditFinalTitle');
    h.append(el('span',sec.en));
    fin.append(h);
    return fin;
  }
  const wrap=el('section',undefined,'creditSection');
  const sh=el('div',undefined,'creditSectionHead');
  sh.append(el('h2',sec.title),el('span',sec.en));
  wrap.append(sh);
  if(sec.note)wrap.append(el('p',sec.note,'creditSectionNote'));
  if(sec.groups){
    for(const g of sec.groups){
      const block=el('div',undefined,'creditGroup'),h=el('h3',g.role);
      h.append(el('span','  '+g.en));
      const list=el('ul',undefined,'creditNames creditStack');
      list.append(...g.names.map(name=>el('li',name)));
      block.append(h,list);wrap.append(block);
    }
  }
  if(sec.cast){
    const list=el('ul',undefined,'creditCastList');
    for(const [actor,role] of sec.cast){
      const li=el('li',undefined,'creditCastItem');
      li.append(el('strong',actor),el('span',role));
      list.append(li);
    }
    wrap.append(list);
  }
  if(sec.notices){
    const box=el('div',undefined,'creditNotices');
    for(const line of sec.notices)box.append(el('p',line));
    wrap.append(box);
  }
  return wrap;
}
function startCredits(){sceneChange(()=>showstartCredits());}
function showstartCredits(replay=false){
  if(!replay)Voice.warm('S192','S193');
  closeCinema();if(modal)closeOverlay();
  mode='credits';if(!replay){game.segment='credits';save();}clearSceneUi();resetInput();soundscape('none');
  creditElapsed=0;creditLast=null;
  creditDuration=CREDITS_DURATION_MS;
  try{loadCreditsLyrics()}catch(e){console.warn('沿用內建歌詞',e)}
  const root=cinema('endCredits');root.setAttribute('aria-label','遊戲製作團隊與片尾曲《星光守護》');
  const logos=el('div',undefined,'creditLogos'),pair=el('div',undefined,'logoPair');
  const university=el('img');university.src=localAsset(NTNU_LOGO);university.alt='國立臺灣師範大學';university.className='schoolMark';
  const identity=el('span',undefined,'digiWindow'),dh=el('img');dh.src=localAsset(DIGI_LOGO);dh.alt='DigiHumanity 數位人文計畫';identity.append(dh);
  pair.append(university,identity);logos.append(pair);
  const stage=el('div',undefined,'creditStage'),roll=el('article',undefined,'creditRoll');
  const lyricsWrap=el('aside',undefined,'creditLyrics');lyricsWrap.setAttribute('aria-label','歌詞');
  const lyricText=el('p','','lyricText');lyricsWrap.append(lyricText);
  const reduced=settings.reduced&&typeof creditPages==='function';
  if(!reduced)roll.append(creditsHeader(),...CREDIT_SECTIONS.map(renderCreditSection));
  else roll.classList.add('creditCards');
  const lane=el('div',undefined,'creditLane');
  // Install the credit roll independently of the optional video decoder.
  let film={localTime:()=>null,paint(){},dispose(){}};
  try{film=createCreditFilm(stage,reduced)}catch(e){console.warn('略過片尾影片',e)}
  logos.style.opacity=pair.style.opacity='1';stage.hidden=true;
  lane.append(roll);stage.append(lane,lyricsWrap);root.append(logos,stage);
  creditView={film,lane,replay,lastMusic:-1,pages:reduced?creditPages():null,logos,pair,stage,roll,reduced,card:-1,lyricsWrap,lyricText,lyricIdx:-1};
  drawCredits(performance.now());
  try{parkFamilyScene()}catch(e){console.warn('片尾場景清理',e)}
  syncScore();
}
function drawCredits(now){
  if(mode!=='credits'||!creditView)return;
  const delta=creditLast===null?0:Math.max(0,now-creditLast);
  creditLast=now;
  const musicTime=musicPlayback?.key==='credits'&&audioCtx?.state==='running'
    ? (audioCtx.currentTime-musicPlayback.began+musicPlayback.offset)*1000 : creditView.film.localTime();
  // Use a visible-page clock. Follow a running audio clock, never wait on a stalled one.
  const advance=creditElapsed+delta;
  const moving=Number.isFinite(musicTime)&&musicTime>creditView.lastMusic;
  creditView.lastMusic=Number.isFinite(musicTime)?musicTime:-1;
  creditElapsed=moving&&musicTime>=creditElapsed ? musicTime : advance;
  const {logos,pair,stage,roll,reduced,lyricsWrap,lyricText}=creditView,t=creditElapsed;
  const clamp01=x=>Math.min(1,Math.max(0,x));
  const fade=(a,b,x)=>clamp01((x-a)/(b-a));
  if(!creditView.filmFault){
    try{creditView.film.paint(t)}catch(e){creditView.filmFault=true;console.warn('片尾背景',e)}
  }
  const logoEnd=3250;
  logos.style.opacity=String(1-fade(2820,logoEnd,t));
  pair.style.opacity=String(1-fade(2600,3060,t));
  logos.hidden=t>=logoEnd;stage.hidden=t<logoEnd;
  if(t>=logoEnd){
    const thanksAt=creditDuration-5800;
    const travel=clamp01((t-logoEnd)/(thanksAt-logoEnd));
    const closing=1-fade(creditDuration-1400,creditDuration,t);
    stage.style.opacity=String(Math.min(fade(logoEnd,logoEnd+900,t),closing));
    if(reduced){
      const total=creditView.pages.length;
      const u=travel*(total-1),i=Math.min(total-1,Math.floor(u));
      if(creditView.card!==i){
        creditView.card=i;
        roll.replaceChildren(creditView.pages[i]);
      }
      if(creditView.lastWidth!==innerWidth||creditView.lastHeight!==innerHeight||creditView.lastPage!==i){
        creditView.lastWidth=innerWidth;creditView.lastHeight=innerHeight;creditView.lastPage=i;
        const scale=Math.min(1,creditView.lane.clientHeight*.91/roll.offsetHeight);
        roll.style.transform='translateY(-50%) scale('+scale+')';
      }
      const last=i===total-1,within=last?clamp01((t-thanksAt)/600):u-i;
      roll.style.opacity=String(last?Math.min(within,closing):Math.min(fade(0,.08,within),1-fade(.92,1,within)));
    }else{
      const height=creditView.lane.clientHeight,last=roll.lastElementChild?.offsetHeight||0;
      const start=height*.52,end=height*.5-roll.offsetHeight+last*.5;
      roll.style.transform='translate3d(0,'+((1-travel)*start+travel*end)+'px,0)';
      roll.style.opacity='1';
    }
    let activeIdx=-1,lyricOp=0,lyricShift=0;
    const cues=activeCreditsLyrics;
    for(let k=0;k<cues.length;k++){
      const [s,e]=cues[k];
      if(t>=s&&(k===cues.length-1?t<=e:t<e)){
        activeIdx=k;
        const fi=fade(s,s+680,t),fo=1-fade(e-680,e,t);
        lyricOp=Math.min(fi,fo);
        lyricShift=reduced?0:(1-fi)*6-(1-fo)*4;
        break;
      }
    }
    if(activeIdx!==creditView.lyricIdx){
      creditView.lyricIdx=activeIdx;
      lyricText.textContent=activeIdx>=0?cues[activeIdx][2]:'';
    }
    lyricsWrap.style.opacity=String(lyricOp);
    lyricsWrap.style.transform=`translate3d(0,${lyricShift.toFixed(1)}px,0)`;
  }
  if(t>=creditDuration){
    const replay=creditView.replay;
    creditView.film.dispose();creditView=null;creditLast=null;
    if(replay){sceneChange(()=>toTitle(true));return}
    game.finished=true;game.segment='finished';delete game.replayYear;save();
    startSpaceEasterEgg();
  }
}


let easterState=null,rocketNoise=null,rocketGain=null;
function startRocketThrust(){
  stopRocketThrust();
  if(!audioCtx||!settings.effects||!noiseBuffer)return;
  try{
    const src=audioCtx.createBufferSource();src.buffer=noiseBuffer;src.loop=true;
    const lp=audioCtx.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(190,audioCtx.currentTime);
    lp.frequency.exponentialRampToValueAtTime(640,audioCtx.currentTime+2.2);
    const g=audioCtx.createGain();g.gain.setValueAtTime(.001,audioCtx.currentTime);
    g.gain.linearRampToValueAtTime(.12,audioCtx.currentTime+1.4);
    src.connect(lp);lp.connect(g);g.connect(buses.effects);
    src.start();rocketNoise=src;rocketGain=g;
  }catch{}
}
function stopRocketThrust(){
  if(rocketGain&&audioCtx){
    try{rocketGain.gain.setTargetAtTime(.0001,audioCtx.currentTime,.18);}catch{}
  }
  const s=rocketNoise;rocketNoise=null;rocketGain=null;
  if(s)setTimeout(()=>{try{s.stop();}catch{}},450);
}

function startSpaceEasterEgg(){sceneChange(()=>showSpaceEasterEgg());}
function showSpaceEasterEgg(){
  closeCinema();if(modal)closeOverlay();stopRocketThrust();
  mode='easter';finalRenderer();clearSceneUi();resetInput();unlockPointer();soundscape('sea');
  const root=cinema('easterCinema');root.setAttribute('aria-label','片尾彩蛋：2026年7月7日王爺公搭SpaceX升空');
  const shotFade=el('div',undefined,'easterShotFade');
  const topBar=el('div',undefined,'letterboxBar top');
  const botBar=el('div',undefined,'letterboxBar bottom');
  const meta=el('div',undefined,'easterMeta');
  meta.append(el('span','2024　・　屏東東港'),el('b','送王之後'));
  const subWrap=el('div',undefined,'easterSubWrap');
  const sub=el('p','','easterSub fading');
  subWrap.append(sub);
  root.append(shotFade,topBar,botBar,meta,subWrap);

  sub.style.transition='opacity .16s ease, transform .16s ease';
  easterState={t:0,last:null,shot:-1,index:-1,subIdx:'',shotFade,sub,meta,done:false,thrustOn:false,hold:.48};
  Voice.warm(...EASTER_TAKES.map(e=>e.id));
  switchEasterShot(0);
  Object.assign(camera,shotCamera(-4.11,2.35,13.49,-.48,1.44,23.45));
  shotFade.style.transition='none';
}

function switchEasterShot(idx){
  if(!easterState)return;
  easterState.shot=idx;
  if(idx===0){
    setView({zone:'easter_beach',style:'dawn',year:2024,spawn:[-5.8,15.5,.62,-.04,1.85]});
    soundscape('sea');
  }else if(idx===1){
    easterState.meta.firstChild.textContent='2026 / 07 / 07　・　美國加州';
    easterState.meta.lastChild.textContent='王爺公搭 SpaceX 升空';
    setView({zone:'easter_pad',style:'launch',year:2024,spawn:[8.5,8.5,-.38,.28,3.2]});
    soundscape('none');
  }else if(idx===2){
    if(sceneView?.name!=='easter_pad')setView({zone:'easter_pad',style:'launch',year:2024,spawn:[11,6,-.35,.32,3.4]});
    if(!easterState.thrustOn){easterState.thrustOn=true;startRocketThrust();}
  }else if(idx===3){
    stopRocketThrust();easterState.meta.style.opacity='0';
    setView({zone:'easter_space',style:'space',year:2024,spawn:[0,2.8,0,-.06,2.1]});
    soundscape('none');
  }else if(idx===4){
    easterState.meta.style.opacity="0";
  }
}

// In-take caption offsets were checked against the recorded words.
// The camera runs in seconds, including the recorded pause between takes.
const EASTER_TAKES=[
  {id:'S192',gap:.14,cues:[
    [0,'2024 年，送完王船，'],[2.52,'人們從焦黑的餘燼裡，']]},
  {id:'S193',gap:.38,cues:[
    [0,'撿起一小塊王船餘木，'],[2.12,'小心安放進台灣自主研發的立方衛星。']]},
  {id:'S194',gap:.25,cues:[
    [0,'2026 年 7 月 7 日，'],[2.22,'王爺公伴隨王船木，準備搭乘火箭升空。']]},
  {id:'S195',gap:.26,cues:[
    [0,'美國加州范登堡太空軍事基地，'],[2.9,'立方衛星搭載 SpaceX 的「Falcon 9」火箭，'],[6.66,'準備啟程。']]},
  {id:'S196',gap:.31,ignition:1.88,cues:[
    [0,'下午 3 點 12 分，'],[1.58,'火箭點火升空。'],[3.52,'東港的王船餘木，第一次劃破天際，飛向宇宙。']]},
  {id:'S197',gap:.52,cues:[
    [0,'進入軌道後，'],[1.38,'台灣自主研發的立方衛星將展開太陽能翼，'],[6.4,'帶著東港的祝福在星海間前行。']]},
  {id:'S198',gap:1.85,cues:[
    [0,'也許，阿公也會跟王爺一起，'],[3.35,'化作宇宙間的一顆星，'],[5.57,'日夜在天空中守護著我們。']]}
];
function startEasterLine(st){
  const index=++st.index,take=EASTER_TAKES[index];
  st.hold=null;
  if(index===2&&typeof buildEarthMesh==='function'){
    const build=()=>{if(st===easterState&&st.index<5&&!st.earth)st.earth=buildEarthMesh(true)};
    if(window.requestIdleCallback)window.requestIdleCallback(build,{timeout:3500});else setTimeout(build,1100);
  }
  st.clip=Voice.play(take.id,()=>{
    if(easterState!==st||st.index!==index)return;
    st.hold=take.gap;
    st.last=performance.now();
    if(index!==6)st.sub.classList.add('fading');
  });
}
function drawEasterEgg(now){
  if(mode!=='easter'||!easterState)return;
  const st=easterState;
  const dt=st.last==null?0:clamp((now-st.last)/1000,0,.18);
  st.last=now;
  if(st.hold!=null){
    st.hold-=dt;
    if(st.hold<=0&&st.index<6)startEasterLine(st);
    if(st.index<0)return;
  }
  const i=st.index,take=EASTER_TAKES[i],length=st.clip.duration;
  const elapsed=st.hold==null?Voice.position(st.clip):length;
  if(i===6&&st.hold!=null&&st.hold<1.25)st.sub.classList.add('fading');
  const tail=st.hold==null?0:clamp(take.gap-st.hold,0,take.gap);
  st.fxTime=(st.fxTime||0)+dt;
  st.t=st.fxTime;
  st.launchAge=i===4?Math.max(0,elapsed+tail-take.ignition):0;
  st.finalAge=i===6?elapsed+tail:0;
  const targetShot=i<2?0:i<4||i===4&&elapsed<take.ignition?1:i===4?2:i===5?3:4;
  if(targetShot!==st.shot){
    if([1,3].includes(targetShot)&&!settings.reduced){
      st.shotFade.animate([{opacity:.92},{opacity:0}],{duration:410,easing:'ease-out'});
    }
    switchEasterShot(targetShot);
  }
  let part=0;
  while(part+1<take.cues.length&&elapsed>=take.cues[part+1][0])part++;
  const key=i+'-'+part;
  if(st.subIdx!==key&&st.hold==null){
    st.subIdx=key;
    st.sub.textContent=HarborText.text(take.cues[part][1]);
    st.sub.classList.toggle('finale',i===6);
    st.sub.classList.remove('fading');
  }

  // Camera motion runs through breaths. Speech alone selects caption and cut points.
  const holdTime=tail;
  const sampled=elapsed+holdTime;
  // Audio time can be quantized by the browser. Interpolate between samples.
  if(st.motionIndex!==i){st.motionIndex=i;st.motionTime=sampled}
  else{
    const estimate=st.motionTime+dt;
    st.motionTime=Math.max(st.motionTime,Math.abs(sampled-estimate)>.15?sampled:lerp(estimate,sampled,Math.min(1,dt*10)));
  }
  const cueTime=clamp(st.motionTime,0,length+take.gap);
  const span=n=>VOICE_TRACKS[EASTER_TAKES[n].id][1]+EASTER_TAKES[n].gap;
  const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
  const ramp=x=>x*.36+smooth(x)*.64;
  const move=(x,y,z,ax,ay,az)=>{Object.assign(camera,{x,y,z});aimAt(ax,ay,az)};
  const narrow=drawWidth<drawHeight;
  if(st.shot===0){
    const u=ramp(((i?span(0):0)+cueTime)/(span(0)+span(1)));
    // Approach the table from the open side, clear of the family at left.
    const theta=-.43+.66*u,r=lerp(6.5,1.26,u);
    move(-1.4+r*Math.sin(theta),lerp(2.35,1.26,u),19.4-r*Math.cos(theta),-1.4+.92*(1-u),1.44-.56*u,19.4+4.05*(1-u)**3);
  }else if(st.shot===1){
    const u=ramp(((i>2?span(2):0)+(i>3?span(3):0)+cueTime)/(span(2)+span(3)+1.88));
    const theta=-.57+.82*u,r=lerp(37,29,u);
    move(Math.sin(theta)*r,3.1+10*u,26-Math.cos(theta)*r,0,13.9+1.1*u,26);
  }else if(st.shot===2){
    const sec=Math.max(0,cueTime-take.ignition);
    const lift=1.52*sec*sec,rocket=sceneView.customDraws[0];
    rocket.y=2+lift;rocket.tilt=0;
    const distance=29+.52*sec*sec,theta=.25+.036*sec;
    move(Math.sin(theta)*distance,13.1+.44*lift,26-Math.cos(theta)*distance,0,15+lift,26);
    if(!settings.reduced)camera.pitch+=Math.sin(sec*41)*.0025*Math.sin(Math.min(1,sec)*PI/2)*Math.exp(-.7*sec);
  }else if(st.shot===3||st.shot===4){
    const [earth,...craft]=sceneView.customDraws;
    const orbit=i===5?cueTime:span(5)+cueTime;
    const u=clamp(orbit/span(5),0,1),v=i===6?clamp(cueTime/span(6),0,1):0;
    const depart=smooth(v/.72),fold=1-smooth((orbit-3.65)/2.48);
    earth.y=-11.6+4.4*depart;earth.angle=.12+.029*orbit;
    craft.forEach((obj,n)=>{
      obj.scale=1-smooth((v-.18)/.35);obj.hidden=obj.scale<.002;obj.angle=-.42+.084*orbit;
      obj.y=1.55+Math.sin(orbit*.74)*.10+depart*6;obj.z=9.5+depart*11;
      obj.tilt=.28+.06*Math.sin(.5*orbit)+(n===1?1:n===2?-1:0)*fold*1.46;
      obj.unfold=1;
    });
    const r=(narrow?12.2:6.35)+1.18*u+14*depart;
    const a=-.34+.54*u-.16*depart;
    move(r*Math.sin(a),3.15-.86*u-1.8*depart,9.5-r*Math.cos(a),0,1.44-.35*u-3.66*depart,9.5+19*depart);
    if(i===6&&st.hold!=null){
      st.shotFade.style.opacity=String(smooth(holdTime/take.gap));
      if(st.hold<=0&&!st.done){st.done=true;stopRocketThrust();easterState=null;endingRail()}
    }
  }

}

function endingRail(){sceneChange(()=>showendingRail());}
function showendingRail(){
  mode='ending';finalRenderer();syncScore();clearSceneUi();setView({zone:'rail',style:'train',year:2024,spawn:[.88,.71,.85,-.04,1.48]});
  const root=cinema('glass');const body=el('div',undefined,'cinema-bottom');
  body.append(el('span','回程留影','kicker'),el('h2','下一次，你會想和誰一起走？'),el('p',game.lastLine));
  const row=el('div',undefined,'row');row.append(btn('查看相冊',()=>journal(),'primary'),btn('下載紀念卡',downloadCard),btn('重看太空彩蛋',startSpaceEasterEgg),btn('重看相冊與片尾',()=>albumFilm(beginEpilogue)),btn('回到首頁',()=>sceneChange(()=>toTitle(true))));body.append(row);root.append(body);
  soundscape('rail');
}

function cinema(type=''){
  const r=$('cinema');r.removeAttribute('aria-label');r.hidden=false;r.className=type;r.replaceChildren();return r;
}
function closeCinema(){HarborFoley.stop('crackers');if(creditView){creditView.film.dispose();creditView=null;creditLast=null}document.querySelector('.phonepop')?.remove();clearTimeout(chatTimer);stopBurn();stopRocketThrust();easterState=null;clearTimeout(cinematicFrame);$('cinema').hidden=true;$('cinema').replaceChildren();stopVoice();}
function showTitleButtons(){
  $('resume').hidden=game.segment==='intro';
  $('resume').textContent=game.segment==='finished'?'回到結局':'繼續上次旅程';
  const replay=$('replays');replay.hidden=!game.finished;replay.replaceChildren();
  if(game.finished)for(const year of [2018,2021,2024])replay.append(btn(`重玩 ${year}`,()=>{soundInit();startChapter(year);},'small quiet'));
  if(game.finished||new URLSearchParams(location.search).get('mv')==='1'){
    replay.hidden=false;replay.append(btn('謝幕 MV',replayCreditFilm,'small quiet'));
  }
}
function toTitle(audio=false){
  finalRenderer();
  if(modal){conversation=null;closeOverlay();}
  clearTimeout(dateTimer);$('date-card').hidden=true;
  closeCinema();clearSceneUi();resetInput();unlockPointer();
  current=null;mode='title';afterLoss=false;syncScore();transitioning=false;ritualTarget=null;titleClock=0;
  $('title').hidden=false;showTitleButtons();
  if(renderer)setView({zone:'title',year:2024,style:'title',spawn:[-11.2,10.5,.336,.115,2.14]});
  if(audio&&audioCtx)soundscape('sea');else silence();
}
function showRenderError(){
  const p=modalOpen('error');header(p,'3D 場景',hintCopy('遊戲畫面無法啟動','游戏画面无法启动','The game view could not start'));
  p.append(el('p','請用支援 WebGL 的 Chrome、Edge、Firefox 或 Safari 開啟，並允許圖形加速。'));
  p.append(btn('重新載入',()=>location.reload(),'primary'));
}
function startNew(){
  if(!renderer){showRenderError();return;}
  if(game.segment!=='intro'){
    const p=modalOpen('newgame');header(p,'旅程','從2018年重新開始？');
    p.append(el('p','目前的相冊和進度會從第一頁重新記錄。'));
    p.append(btn('開始新旅程',()=>{closeOverlay();newJourney();},'primary'));
    return;
  }
  newJourney();
}
function named(text){return text.replace(/林予安|予安/g,match=>game.profile?.name||match);}
function profileForm(continuation){
  const editing=typeof continuation==='function';
  const p=modalOpen('profile');header(p,'藍布相冊　／　扉頁','這本相冊，寫誰的名字？');
  const form=el('form');form.className='identity';
  const name=el('input');name.required=true;name.maxLength=18;name.placeholder=HarborText.text('你的名字或暱稱');name.autocomplete='off';
  if(editing)name.value=game.profile?.name||'林予安';
  const n=el('label','姓名');n.append(name);
  const start=el('button',editing?'繼續我的旅程':'闔上相冊，準備出發','primary');
  start.type='submit';form.append(n,start);p.append(form);
  form.onsubmit=e=>{
    e.preventDefault();if(!name.value.trim()){name.focus();return;}
    closeOverlay();if(!editing){game={...emptyGame(),printIndex:drawPrint(game.printIndex)};}
    game.profile={name:name.value.trim()};save();soundInit();
    if(editing){continuation();return;}
    openControlsGuide({isFirstTime:true,onContinue:()=>{afterLoss=false;intro();}});
  };
}
function newJourney(){profileForm();}
function prepareProfile(then){
  if(!game.profile?.name){profileForm(()=>prepareProfile(then));return;}
  then();
}

function playFootstep(sprinting, zone){
  if(!settings.effects||!audioCtx||audioCtx.state!=='running')return;
  try{
    const now=audioCtx.currentTime;
    const len=Math.floor(audioCtx.sampleRate*(zone==='sea'?0.085:0.055));
    const buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate);
    const data=buf.getChannelData(0);
    for(let i=0;i<len;i++) data[i]=(Math.random()*2-1)*Math.pow(1-i/len, zone==='sea'?1.7:2.8);
    const src=audioCtx.createBufferSource();src.buffer=buf;
    const filt=audioCtx.createBiquadFilter();
    filt.type=zone==='sea'?'bandpass':'lowpass';
    filt.frequency.value=zone==='sea'?460:zone==='house'?320:420;
    const gain=audioCtx.createGain();
    const vol=(sprinting?0.055:0.034);
    gain.gain.setValueAtTime(vol,now);
    gain.gain.exponentialRampToValueAtTime(0.0005,now+(zone==='sea'?0.085:0.055));
    src.connect(filt);filt.connect(gain);
    if(audioCtx.createStereoPanner){const pan=audioCtx.createStereoPanner();pan.pan.value=lastStepHalf%2?-.18:.18;gain.connect(pan).connect(buses.effects)}
    else gain.connect(buses.effects);
    src.start(now);
  }catch(_){}
}
function soupSipCue(){HarborFoley.play('sip',.98+Math.random()*.04)}
function startChapter(year){
  if(!renderer){showRenderError();return;}
  if(audioCtx)soundInit();
  prepareProfile(()=>{
  afterLoss=false;game.index=STARTS[year];game.segment='play';game.replayYear=year;delete game.sceneExit;
  for(const scene of story.filter(s=>s.year===year)){
    delete game.done[scene.id];game.viewed=game.viewed.filter(id=>id!==scene.id&&id!==scene.id+':card'&&id!==`${scene.id}:out`);
  }
  enterScene(game.index,true);
  });
}
function resume(){
  if(!renderer&&!savedFinale()){showRenderError();return;}
  soundInit();prepareProfile(()=>{
  $('title').hidden=true;
  if(savedFinale()&&!yearsReady.get(2024)?.finished){
    mode='chapter';cinema('chapterFilm').append(el('p','正在準備這一年的旅程…','mediaWait'));
    ensureYear(2024).then(()=>{if(mode==='chapter')({album:()=>albumFilm(beginEpilogue),closing:startClosing,credits:startCredits,finished:endingRail,epilogue:beginEpilogue})[game.segment]()});return;
  }
  if(game.segment==='album'){albumFilm(beginEpilogue);return;}
  if(game.segment==='closing'){startClosing();return;}
  if(game.segment==='credits'){startCredits();return;}
  if(game.segment==='finished'){endingRail();return;}
  if(game.segment==='epilogue'){beginEpilogue();return;}
  if(game.segment==='play'){enterScene(game.index,true);return;}
  intro();
  });
}
let chatTimer=null;
function chat(words,out=false){
  phoneCue(out);
  clearTimeout(chatTimer);
  let card=document.querySelector('.phonepop');
  if(!out||!card){
    card?.remove();
    card=el('aside',undefined,'phonepop');card.setAttribute('role','status');
    card.append(el('small','家庭訊息　／　姑姑'));
    $('cinema').append(card);
  }
  card.append(el('div',words,'bubble'+(out?' sent':'')));
  if(out){
    chatTimer=setTimeout(()=>{card.remove();chatTimer=null;},4200);
  }
}
let hudTourShown=false, hudTourActive=false;
function showHudTour(){
  if(hudTourShown||mode!=='play')return;
  hudTourShown=true;hudTourActive=true;
  const tour=$('hud-tour');if(!tour)return;
  const tl=tour.querySelector('.tour-tl'),tr=tour.querySelector('.tour-tr'),bl=tour.querySelector('.tour-bl'),br=tour.querySelector('.tour-br'),ct=tour.querySelector('.tour-center span');
  if(isTouch){
    if(tl){tl.hidden=false;tl.innerHTML='<b>左上角｜小地圖與選單</b><p>即時顯示所在位置與金色路線，點擊可展開完整地圖；下方可隨時開啟「相冊」或「暫停」。</p>';}
    if(tr)tr.innerHTML='<b>右上角｜任務指引</b><p>顯示目前的地點與當前目標，完成後會自動切換至下一個任務。</p>';
    if(bl)bl.innerHTML='<b>左下角｜移動搖桿</b><p>拖曳左下角搖桿控制移動方向，滑動畫面空白處可轉動視角。</p>';
    if(br)br.innerHTML='<b>右下角｜互動與拍照</b><p>靠近人物或物件時點「互動」展開對話，隨時可點「拍照」記錄東港風景。</p>';
    if(ct)ct.textContent='輕點畫面任意處跳過介面介紹';
  }else{
    if(tl)tl.hidden=true;
    if(ct)ct.textContent='按鍵盤或滑鼠任意鍵繼續';
  }
  tour.hidden=false;
  const blockCtx=(e)=>{e.preventDefault();e.stopPropagation();};
  const dismiss=(e)=>{
    if(!hudTourActive)return;
    e?.preventDefault?.();e?.stopPropagation?.();
    hudTourActive=false;tour.hidden=true;returnToGame();
    removeEventListener('keydown',dismiss,true);
    removeEventListener('pointerdown',dismiss,true);
    removeEventListener('mousedown',dismiss,true);
    setTimeout(()=>removeEventListener('contextmenu',blockCtx,true),400);
  };
  addEventListener('keydown',dismiss,true);
  addEventListener('pointerdown',dismiss,true);
  addEventListener('mousedown',dismiss,true);
  addEventListener('contextmenu',blockCtx,true);
}

function filmButton(root,label,fn){const skip=btn(label,fn,'filmSkip small quiet');root.append(skip);}
let fadeBusy=false,changingScene=false,followingScene=null;
// Only the three opening cards own a progress indicator. Ordinary fades never wait on the network.
const mediaURLs=new Map(),loadedPictures=new Map(),yearsReady=new Map();
function localAsset(url){return mediaURLs.get(url)||url}
function movieChoices(){
 return document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"')?[FLIGHT_MP4,FLIGHT_WEBM]:[FLIGHT_WEBM,FLIGHT_MP4]
}
function fetchMedia(url,report){
 if(mediaURLs.has(url))return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const req=new XMLHttpRequest();req.open('GET',url);req.responseType='blob';
  let timer;
  function keepAlive(){clearTimeout(timer);timer=setTimeout(()=>req.abort(),25000)}
  function fail(){clearTimeout(timer);reject(Error('讀取失敗 '+url))}
  req.onprogress=e=>{keepAlive();if(e.lengthComputable&&e.total)report(e.loaded/e.total*.94)};
  req.onabort=req.onerror=fail;
  req.onload=()=>{
   clearTimeout(timer);
   if(req.status<200||req.status>=300||!req.response?.size){fail();return}
   mediaURLs.set(url,URL.createObjectURL(req.response));resolve()
  };
  keepAlive();req.send()
 })
}
async function cachePicture(url,report){
 if(loadedPictures.has(url))return;
 await fetchMedia(url,report);
 const im=new Image();im.src=localAsset(url);
 try{await im.decode();loadedPictures.set(url,im)}
 catch(e){URL.revokeObjectURL(mediaURLs.get(url));mediaURLs.delete(url);throw e}
}
function chapterList(year){
 const pics=new Set([puzzlePrints[game.printIndex??0][0]]),music=new Set(),scenes=story.filter(s=>s.year===year);
 const add=id=>{const src=ARCHIVE_PHOTOS[id]?.src;if(src)pics.add(src)};
 for(const s of scenes){
  music.add(cueByScene[s.id]||'launch');
  for(const t of s.targets)add(t.id);
  for(const line of [...s.entry||[],...s.targets.flatMap(t=>t.lines||[]),...s.end||[]])add(line.archiveId)
 }
 if(year===2018) {music.add('launch');pics.add(coverURL)}
 if(year===2021)music.add('empty');
 if(year===2023)music.add('empty');
 if(year===2024){music.add('credits');music.add('album');pics.add(NTNU_LOGO);pics.add(DIGI_LOGO)}
 return {pics,music}
}
async function fillYear(year,dock){
 const {pics,music}=chapterList(year),tasks=[];
 const local=location.protocol==='file:';
 function add(weight,run,required=false,voice=false){tasks.push({weight,run,required,voice,part:0})}
 const packs={2018:'intro rail street18 craft18 walk18 home18 sea18',2021:'start21 home21 flow21 people21 sea21 back21',2023:'memorial',2024:'start24 street24 storm24 update24 march24 sea24 home24 album closing easter'};
 for(const key of packs[year].split(' '))add(2,()=>Voice.pack(key),true,true);
 if(!local&&year!==2023)add(4,()=>ProcessionBand.preload(),true);
 if(!local&&year===2018){
  const [preferred,other]=movieChoices();
  add(32,report=>fetchMedia(preferred,report).catch(()=>fetchMedia(other,report)));
  Voice.warm('S001','S002','S003');
 }
 if(!local)for(const key of music)add(4,()=>bytesFor(key),true);
 if(!local)for(const pic of pics)add(1,report=>cachePicture(pic,report));
 const total=tasks.reduce((s,t)=>s+t.weight,0);
 let cursor=0;
 async function worker(){
  while(cursor<tasks.length){
   const t=tasks[cursor++];
   const report=p=>{
    t.part=Math.max(t.part,p);
    dock?.update(4+94*tasks.reduce((s,q)=>s+q.part*q.weight,0)/total)
   };
   try{await t.run(report)}
   catch(e){
    try{if(t.voice)throw e;await t.run(report)}
    catch(err){console.warn('部分素材將在播放時重試',err);t.failed=true}
   }
   report(1)
  }
 }
 await Promise.all(Array.from({length:3},worker));
 if(!local&&audioCtx&&settings.music){
   const cue=({2018:'launch',2021:'still',2023:'empty',2024:'gale'})[year];
   // When the player is ready to enter, decode only the first cue, not a full year's PCM.
   if(mode==='chapter')try{await readTrack(cue)}catch{tasks.push({failed:true,required:true})}
 }
 if(audioCtx&&channelVolume('cast')){
   const first={2018:'S001',2021:'S066',2023:'S114',2024:'S120'}[year];
   try{await Voice.getBuffer(first)}catch{tasks.push({failed:true,required:true})}
 }
 if(year===2018){
  const v=prepareFlight().video;
  if(v.readyState<2&&!v.error)await new Promise(resolve=>{
   const done=()=>{clearTimeout(timer);v.removeEventListener('loadeddata',done);v.removeEventListener('error',done);resolve()};
   const timer=setTimeout(done,3000);
   v.addEventListener('loadeddata',done);v.addEventListener('error',done)
  })
 }
 dock.audioMissing=tasks.some(t=>t.required&&t.failed);
 return !dock.audioMissing
}
// A chapter can attach to an in-flight boot request without resending any files.
function loadYear(year,visible=false){
 if(![2018,2021,2023,2024].includes(year))return Promise.resolve();
 let batch=yearsReady.get(year);
 if(!batch){
   batch={progress:3,watchers:new Set(),update(n){
     this.progress=n;for(const watcher of this.watchers)watcher.update(n)
   }};
   yearsReady.set(year,batch);
   batch.ready=fillYear(year,batch).catch(e=>{console.warn('年份媒體預載',e);return false});
   batch.ready.then(ok=>{batch.finished=ok;if(!ok)yearsReady.delete(year)})
 }
 const dock=visible?window.GameLoading?.begin():null;
 if(!dock||batch.finished){dock?.done();return batch.ready;}
 batch.watchers.add(dock);dock.update(batch.progress);
 return batch.ready.finally(()=>{batch.watchers.delete(dock);dock.done()})
}
async function ensureYear(year){
 const batch=yearsReady.get(year);
 if(batch?.finished)return true;
 const ready=await loadYear(year,true);
 if(ready!==false||mode!=='chapter')return ready;
 const parent=$('cinema');
 const prior=[...parent.children];
 prior.forEach(el=>el.hidden=true);
 return new Promise(resolve=>{
   const wrap=el('div',undefined,'retryMedia');
   const exit=retry=>{
     wrap.remove();prior.forEach(el=>el.hidden=false);
     if(!retry)yearsReady.set(year,{finished:true,ready:Promise.resolve(true)});
     resolve(retry?ensureYear(year):false)
   };
   wrap.append(el('p','音訊尚未載入完整。'),btn('重試音訊',()=>exit(true),'primary'),btn('先用現有素材繼續',()=>exit(false),'quiet'));
   parent.append(wrap);wrap.querySelector('button').focus()
 })
}
function preloadOpening(){
 const year=testYear||2018;
 const pending=loadYear(year);
 if(!testYear&&!navigator.connection?.saveData){
   // Warm the larger later cues after the opening media, without blocking the menu.
   pending.then(async ok=>{
     if(!ok)return;
     for(const key of ['still','mist','album','bowl','gale','march','empty']){
       if(mode==='play'&&current?.year!==2018)break;
       try{await bytesFor(key)}catch{break}
     }
   })
 }
}
function sceneChange(swap,transfer=false){
 if(fadeBusy){if(changingScene)followingScene=()=>sceneChange(swap,transfer);return}
 fadeBusy=true;resetInput();
 const veil=$('scene-fade'),out=settings.reduced?45:310,inside=settings.reduced?65:415;
 veil.classList.add('busy');veil.style.transition='opacity '+out+'ms ease-in-out';veil.style.opacity='1';
 // Cue at the leading edge of the blackout, before loading or a chapter card.
 if(transfer)HarborFoley.play('portal',1,settings.reduced ? .39 : .5);
 setTimeout(async()=>{
   changingScene=true;
   try{
     await nextFrame();swap();
     if(mode!=='play'&&mode!=='chapter')unlockPointer();
     await nextFrame();await nextFrame();
   }catch(error){console.error('場景切換',error);showToast('場景暫時無法顯示，請重試。')}
   finally{
     changingScene=false;veil.style.transition='opacity '+inside+'ms ease-out';veil.style.opacity='0';
     setTimeout(()=>{fadeBusy=false;veil.classList.remove('busy');const follow=followingScene;followingScene=null;updateVisibility();if(follow)follow()},inside);
   }
 },out)
}

const chapterVoices={2018:['S001','S002','S003'],2021:['S066','S067','S068'],2023:['S114','S115'],2024:['S120','S121','S122']};
const chapterWords={
  2018:[
    '我叫林予安，我 20 歲，東港人。',
    '東港是乘載我童年的故鄉，臺北是我長大讀書的地方。\n今年，老師給了一份作業，用影像記錄與家鄉有關的故事。',
    '當我告訴阿公，電話那頭傳來熟悉的聲音：\n「你若轉來，阿公帶你去看船。」'
  ],
  2021:[
    '三年前跟阿公約好的下一科總算是到了！',
    '這次下車，隔著口罩，我差點沒有認出來特地來等我的姑姑。',
    '她接過背包說：「阿公在家等，你上街之前先回去給他看一下。」'
  ],
  2023:[
    '後來，日子繼續往前。\n就在 2023 年，阿公離開了我們……',
    '阿公的藍布相冊還在我這裡……\n手機裡那段留言，我也一直留著，沒刪。'
  ],
  2024:[
    '又過了三年，東港再度迎王。\n我，26 歲，還是在林邊下車。',
    '姑姑一樣把車門打開。\n我照舊往裡面坐，\n才想起今年不用留位子給誰了。',
    '經過東港的街口，姑姑把車窗搖下來，\n廟前正在試鑼，收音機裡面正在報颱風。'
  ]
};
// Keep this prologue separate from the chapter card and the Taipei closing shots.
function storyNotice(after){
  cardYear=2018;mode='chapter';afterLoss=false;syncScore();clearSceneUi();soundscape('none');
  $('title').hidden=true;loadYear(2018);Voice.warm('S001','S002','S003');
  const root=cinema('story-notice'),copy=el('div',undefined,'notice-copy');
  const zh=el('p'),en=el('p');en.lang='en';
  zh.append(el('span','本遊戲中的人物、對話與情節均為敘事需要所作之虛構演繹，'),el('span','不應與現實產生過度聯想或延伸。'),el('span','如有雷同，純屬巧合。'));
  en.append(el('span','All characters, dialogues, and plotlines in this game are fictionalized for narrative purposes and should not be extended into reality.'),el('span','Any resemblance to actual persons or events is purely coincidental.'));
  copy.append(zh,en);root.append(copy);
  const reduced=settings.reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const show=copy.animate([{opacity:0},{opacity:1,offset:reduced?.025:.16},{opacity:1,offset:reduced?.975:.855},{opacity:0}],{duration:5000,fill:'both',easing:'linear'});
  show.onfinish=()=>{
    if(!copy.isConnected||mode!=='chapter')return;
    const page=showChapterCard(2018,after);
    if(!reduced)page.animate([{opacity:0},{opacity:1}],{duration:540,easing:'ease-out'})
  };
}
function chapterFilm(year,after){
  if(year===2018)return storyNotice(after);
  return showChapterCard(year,after)
}
function showChapterCard(year,after){

  cardYear=year;mode='chapter';afterLoss=year>=2023;syncScore();clearSceneUi();soundscape('none');$('title').hidden=true;
  const takes=chapterVoices[year];
  const root=cinema('chapterFilm'),page=btn('',turn,'chapterPage');root.append(page);
  let i=0,finished=false,done=false;
  page.disabled=true;page.textContent='正在準備這一年的旅程…';
  const ready=ensureYear(year).then(ok=>{done=true;
    if(page.isConnected&&mode==='chapter'){page.disabled=false;show();page.focus({preventScroll:true})}
    if(ok===false&&page.isConnected)showToast("部分素材暫時無法載入，播放時會再試一次。")});
  function show(){
    Voice.play(takes[i]);Voice.warm(takes[i+1]);
    const cp=el('p',chapterWords[year][i]);cp.style.whiteSpace='pre-line';page.replaceChildren(el('small',year+'　／　'+years[year]),cp,el('i',isTouch?'輕點繼續':'點擊或按空白鍵繼續'));
  }
  function turn(){
    if(finished||fadeBusy||!done)return;
    if(++i<chapterWords[year].length){show();return;}
    finished=true;stopVoice();
    if(after!==openingMessage&&!isTouch){autoRelock=true;lockPointer(true,true);}
    if(!done)page.querySelector('i').textContent='正在準備這一年的旅程…';
    ready.then(()=>{if(page.isConnected&&mode==='chapter')sceneChange(after)});
  }
  return page;
}
function intro(){sceneChange(()=>chapterFilm(2018,openingMessage));}
function enterScene(index,announce,transfer=false){
  const scene=story[index],year=scene.year;
  const cards=scene.id==='home21'||scene.id==='street24'||(scene.id==='street18'&&game.replayYear===2018);
  sceneChange(()=>{
    if(cards&&!game.viewed.includes(scene.id+':card'))chapterFilm(year,()=>{game.viewed.push(scene.id+':card');openScene(index,announce);});
    else if(yearsReady.get(year)?.finished)openScene(index,announce);
    else {
      mode='chapter';clearSceneUi();$('title').hidden=true;
      cinema('chapterFilm').append(el('p','正在準備這一年的旅程…','mediaWait'));
      ensureYear(year).then(()=>{if(mode==='chapter')openScene(index,announce)})
    }
  },transfer);
}
function turnToTV(target,ready){
  const view=sceneView,start={...camera},goal={...camera};
  view.tv.channel=current.id==='storm24'?'weather':'news';
  Object.assign(goal,shotCamera(3.50,1.42,2.8,5.418,1.28,2.8));
  const yaw=Math.atan2(Math.sin(goal.yaw-start.yaw),Math.cos(goal.yaw-start.yaw));
  const t0=performance.now();transitioning=true;resetInput();updateVisibility();
  function frame(now){
    if(sceneView!==view||mode!=='play')return;
    const t=clamp((now-t0)/(settings.reduced?30:600),0,1),k=t*t*(3-2*t);
    camera.x=lerp(start.x,goal.x,k);camera.z=lerp(start.z,goal.z,k);
    camera.yaw=start.yaw+yaw*k;camera.pitch=lerp(start.pitch,goal.pitch,k);camera.y=lerp(start.y,goal.y,k);
    if(t<1){requestAnimationFrame(frame);return;}
    transitioning=false;ready();
  }
  requestAnimationFrame(frame);
}
const GOT_IT_STICKER_SVG=`<img class="lineStickerImg" src="assets/art/sticker-gotit.png" alt="收到！" width="384" height="384" decoding="async">`;

function openingMessage(){
  reserveJourney();
  mode='intro';syncScore();clearSceneUi();soundscape('none');unlockPointer();
  const root=cinema('film'),phone=el('div',undefined,'lineVoicePhone'),screen=el('div',undefined,'lineScreen');
  const st=el('div',undefined,'lineStatus');st.append(el('span','21:14'),el('span','中華電信 4G　86% ▰'));
  const top=el('div',undefined,'lineTopBar');
  const tt=el('div',undefined,'lineTopTitle');tt.append(el('b','阿公'),el('small','東港家裡'));
  top.append(el('span','‹','lineTopBack'),tt,el('span',chatAppName,'lineAppTag'));

  const body=el('div',undefined,'lineChatBody');
  body.append(el('span','2018年11月2日（五）','lineDatePill'));

  const rowIn=el('div',undefined,'lineMsgRow');
  const colIn=el('div',undefined,'lineBubbleCol');
  colIn.append(el('span','阿公','lineSenderName'));

  const vBtn=document.createElement('button');vBtn.type='button';vBtn.className='lineVoiceBtn playing';
  vBtn.setAttribute('aria-label','播放或重聽阿公的台語語音訊息');
  const playIcon=el('span','❚❚','linePlayIcon');
  const bars=el('div',undefined,'vmBars');for(let k=0;k<12;k++)bars.append(el('i'));
  const timer=el('span','0:00 / 0:03','vmTime');
  vBtn.append(playIcon,bars,timer);

  const hint=el('span','正在播放語音（可隨時點擊重聽）','lineVoiceHint');
  const sub=el('div',undefined,'lineTranscript');sub.setAttribute('aria-live','polite');
  sub.append(el('small','台語語音字幕'),el('p','「你如果到了 記得打給我。」'));

  colIn.append(vBtn,hint,sub);
  rowIn.append(el('div','公','lineAvatar'),colIn);
  body.append(rowIn);

  const dock=el('div',undefined,'lineStickerDock');
  const dockLabel=el('span','聽完阿公的語音後，點選貼圖回覆他','lineDockLabel');
  const stickBtn=document.createElement('button');stickBtn.type='button';stickBtn.className='lineStickerBtn';stickBtn.disabled=true;
  stickBtn.innerHTML=GOT_IT_STICKER_SVG+`<div class="lineStickerText"><b>傳送「收到！」貼圖</b><small>回覆阿公並出發前往東港</small></div><span class="lineSendArrow">傳送</span>`;
  dock.append(dockLabel,stickBtn);

  screen.append(st,top,body,dock);phone.append(screen);root.append(phone);

  let heardOnce=false,sent=false,progressFrame=0;
  const fmt=s=>'0:'+String(Math.floor(Math.max(0,s))).padStart(2,'0');

  function unlockReply(){
    if(heardOnce||sent)return;
    heardOnce=true;
    stickBtn.disabled=false;
    stickBtn.classList.add('ready');
    dockLabel.textContent='點選下方「收到！」貼圖回覆阿公（上方語音仍可點擊重聽）';
  }

  function startVoicePlayback(){
    if(sent)return;
    cancelAnimationFrame(progressFrame);
    vBtn.classList.add('playing');bars.classList.remove('still');playIcon.textContent='❚❚';
    hint.textContent='正在播放語音…（點擊可重新播放）';
    const clip=Voice.play('S004',()=>{
      vBtn.classList.remove('playing');bars.classList.add('still');playIcon.textContent='↻';
      hint.textContent='語音播放完畢（點擊可重聽）';unlockReply();
      timer.textContent=fmt(Math.ceil(clip.duration))+' / '+fmt(Math.ceil(clip.duration));
    });
    function update(){
      if(sent||Voice.current!==clip)return;
      timer.textContent=fmt(Voice.position())+' / '+fmt(Math.ceil(clip.duration));
      progressFrame=requestAnimationFrame(update);
    }
    update();
  }
  vBtn.addEventListener('click',startVoicePlayback);

  stickBtn.addEventListener('click',()=>{
    if(sent)return;
    sent=true;stickBtn.disabled=true;stickBtn.classList.remove('ready');
    stopVoice();bars.classList.add('still');vBtn.classList.remove('playing');playIcon.textContent='▶';
    phoneCue(true);
    const outRow=el('div',undefined,'lineMsgRow mine');
    const wrap=el('div',undefined,'lineSentWrap');
    const meta=el('div',undefined,'lineReadMeta');meta.innerHTML='<span class="readState"></span>21:14';
    const stBox=el('div',undefined,'lineSentSticker');stBox.innerHTML=GOT_IT_STICKER_SVG;
    wrap.append(meta,stBox);outRow.append(wrap);body.append(outRow);
    body.scrollTop=body.scrollHeight;
    dockLabel.textContent='已傳送「收到！」給阿公…';
    setTimeout(()=>{const rs=meta.querySelector('.readState');if(rs)rs.innerHTML='已讀<br>';},340);
    setTimeout(()=>{if(mode==='intro')sceneChange(taiwanMap);},1100);
  });

  // The notification belongs to delivery, never to a replay of Grandpa's message.
  phoneCue(false,.62);
  startVoicePlayback();
}

const SCORE_MEDIA={
  "launch": "./assets/audio/launch.mp3",
  "lanes": "./assets/audio/lanes.mp3",
  "table": "./assets/audio/table.mp3",
  "still": "./assets/audio/still.mp3",
  "mist": "./assets/audio/mist.mp3",
  "sea": "./assets/audio/sea.mp3",
  "empty": "./assets/audio/empty.mp3",
  "gale": "./assets/audio/gale.mp3",
  "march": "./assets/audio/march.mp3",
  "bowl": "./assets/audio/bowl.mp3",
  "album": "./assets/audio/album.mp3",
  "credits": "./assets/audio/starlight.mp3",
  "tide": "./assets/audio/tide.mp3"
};
const FLIGHT_MP4='./assets/video/flight.mp4';
const FLIGHT_WEBM='./assets/video/flight.webm';
const NTNU_LOGO='./assets/art/ntnu.png';
const DIGI_LOGO='./assets/art/digihumanity.png';
function taiwanMap(){flyToLinbian()}
let approachStart=0,approachDuration=0;
function stationFlyby(){sceneChange(()=>showstationFlyby());}
function showstationFlyby(){
  mode='approach';approachDuration=settings.reduced?2300:4300;
  setView({zone:'station',style:'day',year:2018,spawn:settings.reduced?[.4,-3,.01,.03,2]:[-6,-27,.12,-.26,12]});
  aimAt(0,3.2,11);drawScene();
  const root=cinema('glass stationApproach'),veil=el('div',undefined,'stationVeil');
  const sign=el('div',undefined,'journeyCaption');sign.append(el('span','屏東　・　林邊','journeyDate'),el('p','林邊火車站'));
  root.append(sign,veil);approachStart=performance.now();
  cinematicFrame=setTimeout(()=>{if(mode==='approach')trainRide();},approachDuration);
}

function showmemorial(next){
  mode='memorial';afterLoss=true;syncScore();clearSceneUi();soundscape('none');const r=cinema('film vigil');
  const altar=el('div',undefined,'altar');const portrait=el('div',undefined,'mourningPhoto');
  const img=el('img');img.src=portraitPhoto();img.alt='家人選的遺照，阿公在熟悉的木椅上';portrait.append(img);
  const flowers=el('div',undefined,'flowers');for(let i=0;i<24;i++){const f=el('i');f.style.cssText='left:'+(i<12?i*2.6:69+(i-12)*2.6)+'%;bottom:'+(3+Math.sin(i*1.6)*6)+'%;transform:scale('+(0.7+i%3*.17)+')';flowers.append(f);}
  altar.append(portrait,flowers);r.append(altar);
  const cap=el('div',undefined,'filmCaption'),title=el('h2'),body=el('p');
  cap.append(el('small','2023　／　家祭・家庭記憶'),title,body);r.append(cap);
  let left=false;
  const live=()=>!left&&mode==='memorial'&&cap.isConnected;
  function go(){if(!live())return;left=true;clearTimeout(cinematicFrame);stopVoice();next()}
  filmButton(r,'收起相冊',go);
  function read(id,text,then){
    if(!live())return;
    title.textContent=id==='S117'?'姑姑':id==='S119'?'飯桌上還留著阿公平常坐的那個空位。':text;
    body.textContent=id==='S119'?text.slice(title.textContent.length):id==='S117'?text:'';
    Voice.play(id,()=>{cinematicFrame=setTimeout(then,id==='S119'?750:360)});
  }
  Voice.warm('S116','S117','S119');
  read('S116','那天，姑姑從我們的合照裡，放大了阿公的笑臉。',()=>read('S117','「他自己挑的啦。說坐你旁邊笑得最好看。」',()=>{
    if(!live())return;
    setView({id:'familyVigil',zone:'house',style:'house',year:2023,spawn:[-.12,4.26,-.81,-.04,1.39],actors:[present('aunt',2.68,5.42,{seated:true,angle:-PI/2})]});
    aimAt(-2.40,.95,6.37);drawScene();altar.hidden=true;r.classList.add('at-table');
    read('S119','飯桌上還留著阿公平常坐的那個空位。姑姑端湯出來，照舊從那個位子旁邊繞過去，而我伸手把鍋蓋給接過來。',go);
  }));
}
function albumFilm(next){sceneChange(()=>showalbumFilm(next))}
function showalbumFilm(next){
  mode='album';parkFamilyScene();game.segment='album';syncScore();save();clearSceneUi();soundscape('none');
  const root=cinema('film albumFilm');root.setAttribute('aria-label','翻閱林予安的家庭相冊');
  const book=el('div',undefined,'album-book');root.append(book);
  const types=[
    [{image:game.memories[2018]?.image,day:'01　2018　街口',words:'我伸出手，想把整艘船都拍進去。洗出來才發現，阿公一直在看著我。'},
      {image:game.tablePhoto,day:'02　2018　飯桌',words:'拍完了沒？湯涼了喔。那個時候我怎麼會知道，連這一句也會想念。'}],
    [{image:storyPhoto(2021),day:'03　2021　家裡',words:'阿公把手輕輕地舉下來。我按下了快門，忘了告訴他，這張我最喜歡。'},
      {image:portraitPhoto(),day:'04　留下來的笑',words:'姑姑從合照裡，放大了阿公坐在我旁邊的樣子。'}],
    [{day:'05　寫在背頁',words:'「到了，打給我。」\n字是阿公用鉛筆留的。',note:true},
      {image:game.memories[2024]?.image,day:'06　2024　王船旁',words:'表妹往旁邊挪了半步，我才站得進去。阿公，你教我留的位置，這次夠我們 4 個人了。'}]
  ];
  function fill(face,data){
    face.replaceChildren();face.classList.toggle('note-page',!!data.note);
    face.append(el('small',data.day));
    if(data.image){const mount=el('figure',undefined,'album-photo');const image=el('img');image.src=data.image;image.alt=data.day;mount.append(image);face.append(mount)}
    else if(!data.note)face.append(el('div','照片還沒放進來','album-photo album-empty'));
    face.append(el('p',data.words));
  }
  // Four physical sheets. The inside covers carry the first and last prints.
  const sheets=[],prints=types.flat(),names=['火照歸港','東港'];
  for(let k=0;k<4;k++){
    const sheet=el('div',undefined,'bound-sheet');
    for(let side=0;side<2;side++){
      const page=k*2+side;
      const face=el('article',undefined,'bound-face '+(side?'verso ':'recto '));
      if(page===0||page===7){
        face.classList.add('cloth-cover');
        face.append(el('small','東 港　／　家 庭 相 冊'),el('strong',names[page===0?0:1]),el('span','2018　·　2021　·　2024'));
      }else{
        face.classList.add('album-side',side?'album-left':'album-right');
        fill(face,prints[page-1]);
      }
      sheet.append(face)
    }
    sheets.push(sheet);book.append(sheet)
  }
  let index=-1,turning=true,ended=false,skipLater=false;
  const tools=el('div',undefined,'album-controls'),prev=btn('← 上一頁',()=>change(-1),'small'),nextB=btn('翻下一頁 →',()=>change(1),'primary'),skip=btn('略過相冊',()=>{if(turning)skipLater=true;else close(true)},'small quiet'),count=el('span','1–2 / 6','album-count');
  tools.append(prev,count,nextB,skip);root.append(tools);
  const live=()=>mode==='album'&&book.isConnected;
  function settle(){
    sheets.forEach((s,k)=>{
      s.style.zIndex=k<=index?String(k+1):String(4-k);
      s.setAttribute('aria-hidden',String(k!==index&&k!==index+1))
    })
  }
  function pivot(layer,property){
    return Promise.all(layer.getAnimations().filter(a=>a.transitionProperty===property).map(a=>a.finished.catch(()=>{})))
  }
  async function turn(target){
    stopVoice();turning=true;clearTimeout(cinematicFrame);
    const moving=sheets[Math.max(index,target)];
    moving.style.zIndex='9';
    const forward=target>index;
    book.classList.toggle('opening',index<0);
    if(index<0)book.classList.remove('shut');
    if(target===3)book.classList.add('back-shut');
    moving.classList.toggle('leaf-left',forward);
    await pivot(moving,'transform');
    if(!live())return;
    index=target;settle();book.classList.remove('opening');book.dataset.spread=String(index);
    if(index===3){end();return}
    count.textContent=(index*2+1)+'–'+(index*2+2)+' / 6';
    prev.disabled=index===0;nextB.textContent=index===2?'合上相冊':'翻下一頁 →';
    turning=false;tools.classList.add('available');
    if(skipLater){close(true);return}
    const spread=index,queue=[['S181','S182'],['S183'],['S184']][index];
    const read=()=>{
      if(!live()||turning||ended||index!==spread)return;
      const id=queue.shift();
      Voice.play(id,()=>{cinematicFrame=setTimeout(()=>queue.length?read():change(1),queue.length?350:800)});
      Voice.warm(queue[0],spread===0?'S183':'S184');
    };
    read();
  }
  function end(){cinematicFrame=setTimeout(()=>{if(live())next()},settings.reduced?120:650)}
  async function close(early){
    if(ended||!live())return;
    stopVoice();ended=turning=true;clearTimeout(cinematicFrame);tools.classList.remove('available');
    if(!early||index===2){turn(3);return}
    // Skipping closes the whole left stack with its original front cover.
    book.classList.add('shut');
    sheets.slice(0,index+1).forEach((s,k)=>{s.style.zIndex=String(10-k);s.classList.remove('leaf-left')});
    await pivot(sheets[0],'transform');if(live())end()
  }
  function change(d){
    if(ended||turning||index+d<0)return;
    if(index+d===3){close(false);return}
    turn(index+d)
  }
  root.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){change(e.key==='ArrowRight'?1:-1);e.preventDefault()}
  });
  book.classList.add('shut');settle();prev.disabled=true;
  if(settings.reduced)book.style.setProperty('--flip','1ms');
  const decoded=Array.from(book.querySelectorAll('img'),im=>im.decode?.());
  Promise.allSettled([...decoded,new Promise(ok=>setTimeout(ok,settings.reduced?50:970))]).then(()=>{
    if(live()){void book.offsetWidth;turn(0)}
  })
}
function trainRide(){sceneChange(()=>showtrainRide());}
function showtrainRide(){
  mode='rail';clearSceneUi();
  if(!['S005','S006'].includes(Voice.current?.id))Voice.play('S007');
  Voice.warm('S007','S010','S011');
  setView({zone:'rail',style:'train',year:2018,spawn:[.90,1.68,.85,-.06,1.48]});
  const r=cinema('glass rail-stop');const body=el('div',undefined,'cinema-bottom');
  const words='下一站，林邊火車站。林邊快到了。';
  const tp=el('p','聽到廣播，我將放在腳邊的背包抱在懷裡。\n窗外的風景緩緩掠過，離東港又近了一點。');tp.style.whiteSpace='pre-line';body.append(el('span','南下自強號　／　到站廣播','kicker'),el('h2',words),tp);
  const row=el('div',undefined,'row');
  const ack=btn('傳訊息：即將到站',()=>{ack.disabled=true;ack.textContent='已回覆姑姑';chat('我快到了，看到站牌再跟妳說。',true);ack.classList.remove('primary');bag.classList.add('primary');bag.disabled=false;},'primary');
  ack.classList.add('reply-by-phone');
  const bag=btn('拿起背包',()=>{bag.disabled=true;r.hidden=true;runAction('bag',()=>{endShot();r.hidden=false;bag.textContent='已背好背包';bag.classList.remove('primary');drop.classList.add('primary');drop.disabled=false;drop.focus();});});bag.disabled=true;
  const drop=btn('準備下車',station);drop.disabled=true;
  row.append(ack,bag,drop);
  body.append(row);r.append(body);
  chat('到林邊記得下車！姑姑已經在車站門口等你了。阿公一早就在問你什麼時候到家呢！');soundscape('rail');
}
function station(){stopVoice();sceneChange(()=>showstation());}
function showstation(){
  mode='station';stopVoice();setView({zone:'station',style:'day',year:2018,spawn:[.10,-4.8,-.015,.010,1.10]});
  const r=cinema('glass');const body=el('div',undefined,'cinema-bottom');
  Voice.play('S010');
  const sp=el('p','剛走出車站，就看見姑姑熟悉的身影。\n明明離東港還有一小段車程，卻已經有了回到家的感覺。');sp.style.whiteSpace='pre-line';body.append(el('span','屏東・林邊站','kicker'),el('h2','車站門口正在招手的女性'),sp,btn('上姑姑的車',carRide,'primary'));r.append(body);soundscape('none');
}
function carRide(){stopVoice();sceneChange(()=>showcarRide());}
function showcarRide(){
  mode='car';Voice.play('S011');Voice.warm('S012','S013');setView({zone:'car',style:'day',year:2018,spawn:[.47,-.18,-.08,-.035,1.28]});
  const r=cinema('glass');const body=el('div',undefined,'cinema-bottom');
  body.append(el('span','前往東港・家人接送','kicker'),el('h2','前往東港的路途中'),el('p','姑姑：「你看，前面那間冰店，人都排到騎樓了。等一下從這邊下車，跟著鑼聲走就對了。」'),btn('下車，沿街步行',()=>{stopVoice();autoRelock=true;lockPointer(true,true);enterScene(0,true);},'primary'));r.append(body);soundscape('car');
}

function updateVisibility(){
  const can=!!isPlaying();
  $('stand-seat').hidden=true;
  const watching=!!sceneView?.ritual&&!sceneView.ritual.postview;
  $('hud').hidden=mode!=='play'||!!modal||watching;
  $('tags').hidden=!can||watching;
  $('touch-controls').hidden=!can||!isTouch||watching;
  $('interaction').hidden=!can||!activeTarget||watching;
  $('retarget').hidden=true;
  $('crosshair').hidden=watching;
  $('state-chip').textContent=can&&current?.year===2021&&(current.zone!=='house'||(current.id==='home21'&&done('mask')))?'已戴口罩　·　備用口罩在背包':'';
  if($('esc-hint'))$('esc-hint').hidden=!(!isTouch&&can&&escHintVisible&&document.pointerLockElement!==world);
}
function openScene(index,announce){
  if(!renderer){showRenderError();return;}
  if(modal){conversation=null;closeOverlay();}
  closeCinema();clearSceneUi();resetInput();clearTimeout(dateTimer);
  // An older save may have completed the mask before the selfie. Leave the mask
  // on the table in that case, so returning players also put it on after the photo.
  if(story[index].id==='home21'&&game.done.home21?.includes('mask')&&!game.done.home21.includes('pose')){
    game.done.home21=game.done.home21.filter(id=>id!=='mask');
  }
  current={...story[index],targets:story[index].targets.map(t=>({...t}))};mode='play';transitioning=true;ritualTarget=null;
  navigation=null;navigationStamp=0;
  game.index=index;game.segment='play';$('title').hidden=true;
  syncScore();setView(current);
  Voice.warm(...[...current.entry||[],...current.targets.flatMap(t=>t.lines||[])].map(dialogueVoice).filter(Boolean).slice(0,2));
  const ritual=current.targets.find(t=>t.ritual&&done(t.id));
  if(ritual){faceBoat(sceneView);sceneView.style='dawn';sceneView.ritual={elapsed:26,postview:true};startBeachDispersal(sceneView,true);}
  save();soundscape('auto');updateTasks();updateVisibility();
  const launch=()=>{
    transitioning=false;$('date-card').hidden=true;updateVisibility();
    if(current.entry?.length&&!game.viewed.includes(current.id)){
      beginDialogue(current.entry,{then:()=>{if(!game.viewed.includes(current.id))game.viewed.push(current.id);save();showHudTour();}});
    } else {
      showHudTour();
    }
  };
  if(announce){
    const card=$('date-card');card.children[0].textContent=`${current.year} ${years[current.year]}`;card.children[1].textContent=current.date;if(card.children[2])card.children[2].textContent=current.countdown||'';card.classList.remove('hide');card.hidden=false;
    dateTimer=setTimeout(()=>{card.classList.add('hide');dateTimer=setTimeout(launch,settings.reduced?10:360);},settings.reduced?40:1350);
  }else launch();
}
function done(id){return !!current&&!!game.done[current.id]?.includes(id);}
function requiredDone(){return !!current&&current.targets.filter(t=>t.required).every(t=>done(t.id));}
function exitTarget(){
  if(!requiredDone())return null;
  let x,z;
  if(current.zone==='house'){x=-3.3;z=1.35;}
  else if(current.zone==='sea'){x=.3;z=8.2;}
  else {x=-5.1;z=Math.min(sceneView.bounds[3]-2,Math.max(...current.targets.map(t=>t.z))+4.9);}
  return item('exit',current.exit,x,z,{y:1.36,range:3.35,isExit:true});
}
function targets(){const exit=exitTarget();return exit?[...current.targets,exit]:current?.targets||[];}
function available(t){return (t.needs||[]).every(done);}
function nextTask(){return current?.targets.find(t=>t.required&&!done(t.id)&&available(t))||exitTarget();}
function finishTarget(target,choice){
  if(choice&&target.choice?.effect)game.notes[target.choice.effect]=choice;
  if(target.id==='promise'&&!done(target.id)){
    const cam={...camera,x:-.7,z:3.25};aimAt(-2.65,1.03,6.4,cam);game.tablePhoto=capturePhoto(cam);
  }
  if(target.lines?.[0]?.device==='tv'&&sceneView.tv)sceneView.tv.channel='drama';
  endShot();
  if(target.roll&&!done(target.id)){
    sceneView.shipRolling=performance.now();
    aimAt(sceneView.shipX,1.7,sceneView.shipZ-2);
  }

  if(!done(target.id)){
    if(!game.done[current.id])game.done[current.id]=[];
    game.done[current.id].push(target.id);
  }
  syncPhysical(sceneView,current);
  learn(target.lesson);updateTasks();save();updateVisibility();
  navigation=null;updateNavigation();alignTags();
  const fragment=fragmentTrail.find(([s,id])=>s===current.id&&id===target.id);
  if(fragment&&!game.fragments.includes(target.id)){
    game.fragments.push(target.id);save();
    showFragmentBanner(fragment[2],game.fragments.length);
    return;
  }
  const nxt=nextTask();
  if(requiredDone()&&!target.isExit){
    showToast(`下一段的光圈亮起了。跟著金色光點，靠近後${isTouch?'點「互動」':'按 E'}繼續。`);
  } else if(nxt&&!target.isExit){
    $('compass-tip').hidden=true;
    markTime=visualTime+5.0;
    showToast('下一個任務指引：'+nxt.label);
  }
}
function updateTasks(){
  $('chapter-date').replaceChildren(el('span',years[current.year].slice(0,2),'eraSeal'),document.createTextNode(current.year+'　'+current.date));
  $('place').textContent=current.title;
  $('task').textContent='任務指引　'+(nextTask()?.label||current.goal);
  const list=$('task-list');
  const previous=list.dataset.scene===current.id?new Set([...list.querySelectorAll('.done')].map(li=>li.textContent)):null;list.dataset.scene=current.id;
  list.replaceChildren(...current.targets.filter(t=>t.required).map(t=>el('li',t.label,done(t.id)?'done':'')));
  const doneItems=[...list.querySelectorAll('.done')];
  const progress=$('task-progress');progress.replaceChildren(el('span',doneItems.length+' / '+list.children.length));
  for(const li of doneItems){
    if(previous&&!previous.has(li.textContent)){
      li.classList.add('newCheck');const badge=el('span','✓ 已完成','tick');progress.append(badge);
      setTimeout(()=>badge.remove(),1150);
    }
  }
  const set=targets();
  for(const t of set)if(!labels.has(t.id)){
    const b=btn(t.label,()=>useTarget(t),'marker');b.dataset.target=t.id;b.hidden=true;$('tags').append(b);labels.set(t.id,b);
  }
}
function useTarget(target){
  if(!isPlaying()||!available(target)||sceneView.ritual&&!sceneView.ritual.postview)return;
  if(!target.isExit&&done(target.id))return;
  const dist=Math.hypot(target.x-camera.x,target.z-camera.z);
  const canReach=dist<=target.range&&(target.id==='window'||openLine(target));
  if(!canReach){focusTarget(target,false);showToast('走近後可互動。');return;}
  if(target.isExit){advance();return;}
  const actor=sceneView.people.find(a=>target.person&&a.person===target.person);
  if(actor&&target.id!=='photo24'){
    const look=Math.atan2(camera.x-actor.x,actor.z-camera.z);
    if(actor.seated){
      const relative=Math.atan2(Math.sin(look-actor.angle),Math.cos(look-actor.angle));
      const headTurn=Math.round(clamp(relative,-.55,.55)*10)/10;
      actor.mesh=humanMesh(actor.person,actor.masked,actor.ageBand,true,null,actor.pose,headTurn);
    }else actor.angle=look;
  }
  const talk=()=>beginDialogue(target.lines,{choice:target.choice,archiveId:target.id,then:choice=>{
    if(target.ritual){restoreFaces();beginRitual(target);return;}
    if(choice&&target.choice?.effect)game.notes[target.choice.effect]=choice;
    if(target.photo){stagePhoto(target,choice);return;}
    const end=()=>finishTarget(target,choice);
    const after={supper:'lowerBowl',stitch:'keepsake',update:'pocket',tell:'retractPhone',print:'putAuntPhone',backpage:'serve'}[target.id];
    if(after)runAction(after,end);else end();
  }});
  activeShot={view:sceneView,origin:{...camera},changed:target.lines?.[0]?.device==='tv'};
  if(!target.lines?.[0]?.device&&!gestureCues[target.id]?.[0]){
    if(actor&&target.lines?.[0]?.speaker===actor.person){aimAt(actor.x,actor.seated?.95:(actor.person==='kid'?.78:actor.person==='child'?.90:1.00),actor.z);activeShot.changed=true;}
    if(['hull','paint','rig'].includes(target.id)){Object.assign(camera,detailCamera(target.id));activeShot.changed=true;}
  }
  if(target.lines?.[0]?.device==='tv')turnToTV(target,talk);else talk();
}
function detailCamera(id){
  const coords={hull:[-4.45,1.33,24.6,.90,1.32,26.3],paint:[-2.72,2.28,26.15,.91,2.1,27.1],rig:[-3.55,3.4,33.1,2.44,2.84,32.1]};
  return shotCamera(...coords[id]);
}
function advance(){
  if(!requiredDone()||transitioning)return;
  const move=()=>{
    const next=story[game.index+1];
    if(!next||next.year!==current.year){if(!game.cleared.includes(current.year))game.cleared.push(current.year);}
    if(game.replayYear&&next&&next.year!==game.replayYear){
      delete game.replayYear;game.segment='finished';save();endingRail();return;
    }
    if(!next){albumFilm(beginEpilogue);return;}
    const transfer=next.zone!==current.zone,nextIndex=game.index+1;
    if(next.year===2024&&current.year===2021){sceneChange(()=>chapterFilm(2023,()=>showmemorial(()=>enterScene(nextIndex,true))),transfer);return;}
    enterScene(nextIndex,next.date!==current.date||transfer,transfer);
  };
  if(current.end?.length&&!game.viewed.includes(`${current.id}:out`))beginDialogue(current.end,{archiveId:current.id+':out',then:()=>{endShot();game.viewed.push(`${current.id}:out`);move();}});
  else move();
}

function canStand(x,z){
  if(!sceneView)return false;
  const [a,b,c,d]=sceneView.bounds;
  if(x<a||x>b||z<c||z>d)return false;
  if(sceneView.blocks.some(([l,r,n,f])=>x>l-.16&&x<r+.16&&z>n-.16&&z<f+.16))return false;
  // Solid collision for main characters; soft core for crowd NPCs so player can physically shove/push past them!
  for(const p of sceneView.people||[]){
    if(p.hidden)continue;
    if(p.solid===false&&!p.extra)continue;
    const rad=p.extra?(p.fallUntil&&visualTime<p.fallUntil?0.22:0.32):0.48;
    if(Math.hypot(x-p.x,z-p.z)<rad)return false;
  }
  return true;
}
function openLine(target,from=camera){
  const dx=target.x-from.x,dz=target.z-from.z;
  for(const [l,r,n,f]of sceneView.blocks){
    if(target.x>=l-.12&&target.x<=r+.12&&target.z>=n-.12&&target.z<=f+.12)continue;
    for(const t of [.22,.44,.66,.85]){
      const x=from.x+dx*t,z=from.z+dz*t;
      if(x>l&&x<r&&z>n&&z<f)return false;
    }
  }
  return true;
}
function vantage(target){
  const stand=[];
  for(const radius of [1.45,1.82,2.20])for(let step=0;step<20;step++){
    const angle=(step/20)*PI*2;
    const x=target.x+Math.sin(angle)*radius,z=target.z+Math.cos(angle)*radius;
    if(canStand(x,z)&&openLine(target,{x,z}))stand.push([x,z]);
  }
  const value=stand.sort((a,b)=>Math.hypot(camera.x-a[0],camera.z-a[1])-Math.hypot(camera.x-b[0],camera.z-b[1]))[0];
  if(value)return value;
  return [camera.x,camera.z];
}
function focusTarget(target=nextTask(),move=false){
  if(!target||!sceneView)return;
  if(move){const [x,z]=vantage(target);camera.x=x;camera.z=z;}
  aimAt(target.x,target.y,target.z);
  markTime=visualTime+5.5;
  $('compass-tip').hidden=true;
  alignTags();
}
function alignTags(){
  if(!isPlaying()||sceneView.ritual&&!sceneView.ritual.postview)return;
  const set=targets(),visibleTags=[],goalID=nextTask()?.id;
  const choices=[];
  for(const t of set){
    const marker=labels.get(t.id);if(!marker)continue;
    const distance=Math.hypot(t.x-camera.x,t.z-camera.z);
    const allowed=available(t)&&(t.isExit||!done(t.id));
    const inView=allowed&&distance<40?project(t.x,(t.person?t.y+.69:t.y+.13),t.z):null;
    const near=allowed&&distance<=t.range&&(t.id==='window'||openLine(t));
    const onScreen=!!inView&&inView.x>32&&inView.x<drawWidth-36&&inView.y>85&&inView.y<drawHeight-74;
    marker.hidden=!onScreen;
    if(onScreen){
      marker.classList.toggle('near',near);
      visibleTags.push({marker,point:inView,importance:(t.id===goalID?150:0)+(near?70:0)-distance})
    }
    if(near){
      const sin=Math.sin(camera.yaw),cos=Math.cos(camera.yaw);
      const front=(t.x-camera.x)*sin+(t.z-camera.z)*cos;
      if(front>-.45||t.id===nextTask()?.id)choices.push({t,distance,front});
    }
  }
  choices.sort((a,b)=>Number(done(a.t.id))-Number(done(b.t.id))||Number(b.t.id===nextTask()?.id)-Number(a.t.id===nextTask()?.id)||a.distance-b.distance);
  if(visibleTags.length){
    const occupied=[];
    for(const id of ['chapter-info','tools','wayfinding']){
      const r=$(id)?.getBoundingClientRect();
      if(r&&r.width&&r.height)occupied.push(r);
    }
    for(const entry of visibleTags){entry.w=entry.marker.offsetWidth;entry.h=entry.marker.offsetHeight}
    for(const {marker,point,w,h} of visibleTags.sort((a,b)=>b.importance-a.importance)){
      const x=clamp(point.x,w*.5+6,drawWidth-w*.5-6);
      let ok=false;
      for(const shift of [0,-1,-2,1,-3,2]){
        const y=point.y+shift*(h+7);
        if(y-h<9||y>drawHeight-62)continue;
        if(occupied.some(r=>r.left<x+w*.5+5&&r.right>x-w*.5-5&&r.top<y+5&&r.bottom>y-h-5))continue;
        occupied.push({left:x-w*.5,right:x+w*.5,top:y-h,bottom:y});
        marker.style.left=x+'px';marker.style.top=y+'px';ok=true;break
      }
      marker.hidden=!ok
    }
  }
  activeTarget=choices[0]?.t||null;
  const action=$('interaction');action.hidden=!activeTarget;
  if(activeTarget){const label=`${isTouch?'':'E　'}${activeTarget.label}`;const translated=HarborText.text(label);if(action.textContent!==translated)action.textContent=translated;}
  $('crosshair').classList.toggle('hot',!!activeTarget);
  if(visualTime>markTime)$('compass-tip').hidden=true;
}

function faceBoat(view){
  for(const a of view.people){
    // Keep the original rig, including uniform, hairstyle, shirt and phone.
    if(a.shoreDuty || a.hidden)continue;
    a.watchYaw=Math.atan2(view.shipX-a.x,a.z-view.shipZ);
    a.walk=false;a.walkPhase=0;a.pushVx=a.pushVz=0;
    if(a.shoreWatcher && a.behavior!=='photo' && a.behavior!=='phoneScroll')a.behavior='watch';
  }
}
function startBeachDispersal(view,restored=false){
  if(!view||view._dispersed||view.name!=='sea')return;
  view._dispersed=true;
  const lanes=[-14.1,-4.7,4.7,14.1],stream=randomer(703+view.year);
  const queues=lanes.map(()=>[0,0,0]);
  for(const a of view.people){
    if(!a.shoreWatcher||a.hidden||a.shoreDuty||a.z>16.1)continue;
    if(a.shoreId%3===0)continue;
    if(restored){a.hidden=true;continue}
    const lane=lanes.reduce((best,x,i)=>Math.abs(x-a.x)<Math.abs(lanes[best]-a.x)?i:best,0);
    const slot=queues[lane].indexOf(Math.min(...queues[lane]));
    const aisle=lanes[lane],column=aisle+(slot-1)*.82+(stream()-.5)*.1;
    const n=queues[lane][slot]++;
    // Town-side rows go first. No change to position or costume during the wait.
    a.patrol=null;
    a.depart={stage:0,dist:0,turn:0,delay:.24+.126*(a.z-3)+stream()*.98+n*.26,
      speed:1.02+stream()*.34,side:slot===0?-1:slot===2?1:stream()>.5?1:-1,
      column,behind:aisle+Math.sign(aisle)*4.65};
  }
}
function beginRitual(target){
  gong();
  if(activeShot)activeShot.changed=false;
  ritualSkipHold=0;ritualSkipKeyDown=false;ritualSkipTouch=false;
  faceBoat(sceneView);ritualTarget=target;
  sceneView.ritual={elapsed:0,postview:false,event:0};
  const camSpot=vantage(target);camera.x=camSpot[0];camera.z=camSpot[1];aimAt(0,3.8,29.6);
  updateVisibility();showRitualControls();
}
function showRitualControls(){
  const root=cinema('glass');const b=el('div',undefined,'cinema-bottom');
  b.classList.add('shore-caption');
  b.append(el('span',`${current.year} · ${current.date} · 鎮海公園海邊`,'kicker'));
  const caption=el('p','（王船定位。職司人員準備立桅、掛帆。）');caption.id='ritual-line';b.append(caption);
  const row=el('div',undefined,'row');
  const leave=btn(isTouch?'安靜離場':'安靜離場 [Space / Enter]',finishRitual,'primary');leave.id='leave-shore';leave.hidden=true;row.append(leave);
  if(current.year>=2021){
    const skip=document.createElement('button');skip.type='button';skip.id='ritual-skip';skip.className='ritualSkipWrap';
    skip.innerHTML=(isTouch?'<span>長按跳過燒王船</span>':'<span>長按 <kbd>E</kbd> 跳過燒王船</span>')
      +'<span class="ritualSkipTrack"><span id="ritual-skip-fill" class="ritualSkipFill"></span></span>'
      +'<span id="ritual-skip-pct" class="ritualSkipPct">0%</span>';
    skip.addEventListener('pointerdown',e=>{e.preventDefault();ritualSkipTouch=true;});
    for(const ev of ['pointerup','pointerleave','pointercancel'])skip.addEventListener(ev,()=>{ritualSkipTouch=false;});
    row.append(skip);
  }
  b.append(row);root.append(b);
}
function ritualLoop(dt){
  const r=sceneView?.ritual;
  if(!r||r.postview||modal||mode!=='play')return;
  if(current?.year>=2021&&r.event<7){
    const holding=ritualSkipKeyDown||ritualSkipTouch;
    const holdDuration=1.2;
    ritualSkipHold=holding?Math.min(holdDuration,ritualSkipHold+dt):Math.max(0,ritualSkipHold-dt*2.4);
    const ratio=clamp(ritualSkipHold/holdDuration,0,1);
    const pct=Math.round(ratio*100);
    const fill=$('ritual-skip-fill'),wrap=$('ritual-skip'),pctEl=$('ritual-skip-pct');
    if(fill)fill.style.width=`${(ratio*100).toFixed(1)}%`;
    if(pctEl)pctEl.textContent=`${pct}%`;
    if(wrap)wrap.classList.toggle('holding',holding||ratio>0.01);
    if(ratio>=1){
      ritualSkipHold=0;ritualSkipKeyDown=false;ritualSkipTouch=false;
      stopBurn();showToast('已跳過燒王船過程');finishRitual();return;
    }
  }
  const was=r.event;
  // Audio runs on its own clock on slow phones. Do not drift behind the sequence.
  const audioAge=r.crackerClock!=null&&audioCtx?.state==='running'?audioCtx.currentTime-r.crackerClock:null;
  if(audioAge!=null&&r.elapsed<7.1&&audioAge<3.1&&HarborFoley.active('crackers')){
    dt=Math.max(dt,Math.min(.30,4.55+audioAge-r.elapsed));
  }
  r.elapsed=Math.min(26,r.elapsed+dt);
  const t=r.elapsed;updateBurn(t);
  // Look over the human cordon while the strings burn, then ease back down.
  const lift=settings.reduced?1:clamp(Math.min((t-.35)/2.55,(25.5-t)/4.5),0,1);
  camera.y=(camera.baseY??1.06)+(1.18+1.64*clamp((10.5-t)/3.4,0,1))*lift*lift*(3-2*lift);
  if(sceneView.shipZ!=null)aimAt(sceneView.shipX,3.8,sceneView.shipZ);
  // One stereo take, matching the accelerating flashes from 4.55s to 6.96s.
  if(t>=4.55&&t<7&&!r.crackersPlayed){
    r.crackersPlayed=true;
    HarborFoley.play('crackers',1,settings.reduced?.28:.38,Math.max(0,t-4.55-dt));
    if(audioCtx?.state==='running')r.crackerClock=audioCtx.currentTime-(t-4.55);
  }
  const milestones=[0,3.8,4.55,7,12,18,22,25.5];
  for(let i=milestones.length-1;i>=0;i--)if(t>=milestones[i]){r.event=i;break;}
  if(r.event!==was){
    const y=current.year;
    const text=[
      '王船就位，海邊準備立桅掛帆。',
      '帆已掛起。船底堆滿天庫金紙，旁邊放著米袋、豆包和替身。',
      '地上的連珠炮響了，火光沿著天庫金紙繞向船底。',
      y===2024?'約05:16 · 金紙起火，火光從船底向上蔓延。':'清晨 · 火光從船底向上蔓延。',
      '火光照亮海邊。四周的聲音漸漸收束。',
      y===2024?'約 2 小時後，天色已亮，火勢漸弱。':'天色慢慢亮了，火也小了。',
      y===2024?'約 7 點 14 分，桅桿倒下，船身已經焦黑。':'火光漸弱。海邊只剩浪和腳步。',
      '海灘上的船身只剩焦黑的輪廓。大家安靜地往回走。'
    ][r.event];
    $('ritual-line').textContent='（'+text+'）';
    if(r.event===1)gong(.45);
    if(r.event===3)sceneView.style='dawn';
    if(r.event>=5)sceneView.style='dawn';
    if(r.event>=7){
      startBeachDispersal(sceneView);
      $('leave-shore').hidden=false;
      const skip=$('ritual-skip');if(skip)skip.hidden=true;
      ritualSkipHold=0;ritualSkipKeyDown=false;ritualSkipTouch=false;
      unlockPointer();
    }
  }
}
function finishRitual(){
  HarborFoley.stop('crackers');
  if(!ritualTarget)return;
  ritualSkipHold=0;ritualSkipKeyDown=false;ritualSkipTouch=false;
  const target=ritualTarget;ritualTarget=null;
  sceneView.ritual.postview=true;sceneView.ritual.elapsed=26;sceneView.style='dawn';startBeachDispersal(sceneView);
  if(autoRelock&&!isTouch)lockPointer(true,true);
  closeCinema();finishTarget(target);
  const exit=exitTarget();
  if(!exit)return;
  if(settings.reduced){camera.y=camera.baseY??1.06;focusTarget(exit);return}
  const view=shotCamera(camera.x,camera.baseY??1.06,camera.z,exit.x,exit.y,exit.z);
  const delta=view.yaw-camera.yaw;
  sceneView.returnLook={time:0,yaw:camera.yaw,pitch:camera.pitch,to:view.pitch,delta:Math.atan2(Math.sin(delta),Math.cos(delta))};
  markTime=visualTime+5.5;
}

let activeShot=null,gesture=null,handMotion=null,seatedAtTable=false,vesselRoom=null;
const poseKeys=['x','y','z','angle','tilt','pitch'];
function place(d,vals){if(d)Object.assign(d,vals);return d;}
function frameMotion(ms,draw,after){
  const clock=performance.now();handMotion={clock,ms:settings.reduced?Math.min(65,ms):ms,draw,after};tickHands(clock);
}
function tickHands(now){
  const m=handMotion;if(!m)return;
  const t=clamp((now-m.clock)/Math.max(m.ms,1),0,1),k=t*t*(3-2*t);
  m.draw(k,t);if(t===1&&handMotion===m){handMotion=null;m.after?.();}
}
function shotCamera(x,y,z,tx,ty,tz){const out={x,y,z,yaw:0,pitch:0};aimAt(tx,ty,tz,out);return out;}
function cameraMove(goal,end,ms=450){
  const a={...camera},yaw=Math.atan2(Math.sin(goal.yaw-a.yaw),Math.cos(goal.yaw-a.yaw));
  frameMotion(ms,k=>{for(const v of ['x','y','z','pitch'])camera[v]=lerp(a[v],goal[v],k);camera.yaw=a.yaw+yaw*k;},end);
}
function eyePoint(distance,height=0,side=0){
  const b=cameraBasis(camera),f=b.forward,r=b.right;
  return {x:camera.x+f[0]*distance+r[0]*side,y:camera.y+f[1]*distance+height,z:camera.z+f[2]*distance+r[2]*side,angle:-camera.yaw,tilt:0,pitch:-PI/2-camera.pitch};
}
function handsForView(){
  const p=sceneView.props||={};
  if(!p.leftHand){addPhysical(sceneView,'leftHand',0,0,0,true);addPhysical(sceneView,'rightHand',0,0,0,true);}
  return p;
}
function letGo(){const p=sceneView?.props;if(p?.leftHand)p.leftHand.hidden=true;if(p?.rightHand)p.rightHand.hidden=true;}
function grip(p,id,half=.16,both=true,inset=0){
  const right=cameraBasis(camera).right,yaw=-camera.yaw,along=cameraBasis(camera).forward;
  for(const side of [-1,1]){
    const hand=p[side<0?'leftHand':'rightHand'];if(!hand)continue;
    hand.hidden=!both&&side<0;
    Object.assign(hand,{x:id.x+right[0]*half*side-along[0]*(.045+inset),y:id.y-.025-inset*.80,z:id.z+right[2]*half*side-along[2]*(.045+inset),angle:yaw+side*.10,tilt:side*.09,pitch:.04});
  }
}
function handleItem(id,to,{half=.16,both=true,release=false,lift=.04,ms=650,after}={},done){
  const p=handsForView(),item=p[id],dest=typeof to==='function'?to():to,from={...item};
  const prevR=!p.rightHand.hidden?{...p.rightHand}:null;
  const prevL=!p.leftHand.hidden?{...p.leftHand}:null;
  const alreadyHeld=!!prevR&&(!both||!!prevL);
  item.hidden=false;
  frameMotion(ms,(k,t)=>{
    const u=alreadyHeld?t:clamp((t-.18)/.82,0,1),s=u*u*(3-2*u);
    for(const a of poseKeys)if(Number.isFinite(dest[a]))item[a]=lerp(from[a]||0,dest[a],s);
    if(Number.isFinite(dest.y))item.y+=Math.sin(s*PI)*lift;
    const inset=alreadyHeld?0:Math.max(0,1-k*3.5)*.28;
    grip(p,item,half,both,inset);
    if(t<.24){
      const b=clamp(t/.24,0,1),bk=b*b*(3-2*b);
      if(prevR&&!p.rightHand.hidden)for(const a of poseKeys)p.rightHand[a]=lerp(prevR[a]||0,p.rightHand[a]||0,bk);
      if(prevL&&both&&!p.leftHand.hidden)for(const a of poseKeys)p.leftHand[a]=lerp(prevL[a]||0,p.leftHand[a]||0,bk);
    }
  },()=>{place(item,dest);if(release)letGo();after?.(item);done();});
}
function endShot(){
  const s=activeShot;leaveFamilyShot();restoreFaces();letGo();
  if(s&&s.view===sceneView){
    if(seatedAtTable){Object.assign(camera,seatView());camera.baseY=camera.y;}
    else if(s.changed)Object.assign(camera,s.origin);
  }
  activeShot=null;
}
function seatView(){
  return current.id==='home21'?shotCamera(-1.93,.98,6.57,-2.65,.92,6.65):shotCamera(-.85,1.00,4.36,.17,.88,5.88);
}
function resetShot(){gesture=null;handMotion=null;activeShot=null;seatedAtTable=false;}
function takeSeat(end){
  seatedAtTable=true;const goal=seatView();
  cameraMove(goal,()=>{camera.baseY=goal.y;walkBobAmp=0;end();},560);
}
function standFromTable(){
  seatedAtTable=false;camera.baseY=1.06;camera.y=1.06;
  if(!canStand(camera.x,camera.z)){camera.x=-1.8;camera.z=4.30;}
  updateVisibility();
}
function stageView(type){
  switch(type){
    case 'table':return shotCamera(-.02,1.18,4.39,.05,.76,5.22);
    case 'tea':return shotCamera(.13,1.14,1.28,.22,.64,2.02);
    case 'window':return shotCamera(.40,1.38,8.97,.4,1.65,10.61);
    case 'ruler':return shotCamera(-4.76,1.24,8.42,-4.76,.91,9.10);
    case 'parcel':{
      const gp=sceneView?.people?.find(a=>a.person==='grandpa');
      if(gp){
        const ang=gp.angle||0;
        return shotCamera(gp.x+Math.sin(ang)*1.28,1.12,gp.z-Math.cos(ang)*1.28,gp.x,.78,gp.z);
      }
      return shotCamera(-4.70,1.14,5.96,-4.72,.82,7.06);
    }
    case 'drawing':return shotCamera(-4.85,1.22,32.55,-6.65,.78,36.2);
    case 'bag':return shotCamera(.78,.93,1.38,.56,.41,2.03);
    case 'blackboard':return shotCamera(-.83,1.04,4.43,.36,.84,5.81);
    default:return null;
  }
}
function runAction(name,complete){
  const here=sceneView;
  const p=here.id==='back21'?here.props:handsForView();
  if(!activeShot||activeShot.view!==here)activeShot={view:here,origin:{...camera},changed:false};
  const entry=actionSequence(name,p);if(!entry){complete();return;}
  activeShot.changed=true;
  const runner={entry,i:0,complete,view:here,timer:null};gesture=runner;
  modalOpen('handling',!isTouch);$('overlay').className='handling';
  const playStep=()=>{
    if(gesture!==runner||sceneView!==runner.view)return;
    const [,move]=entry.steps[runner.i];
    move(()=>{
      if(gesture!==runner||sceneView!==runner.view)return;
      if(++runner.i<entry.steps.length){
        runner.timer=setTimeout(()=>{runner.timer=null;playStep();},30);
        return;
      }
      runner.timer=setTimeout(()=>{
        if(gesture!==runner||sceneView!==runner.view)return;
        gesture=null;closeOverlay(false,mode==='rail');runner.complete();
        if(!modal&&mode==='play'){
          if(seatedAtTable)standFromTable();
          returnToGame();
        }
      },120);
    });
  };
  const startAuto=()=>{if(gesture!==runner)return;playStep();};
  const goal=stageView(entry.shot);if(goal)cameraMove(goal,startAuto,320);else startAuto();
}
function stepAction(){}
// The two chairs and the two-shot use the same marks in house coordinates.
function familySeat(person){
  const dir=person.person==='grandpa'?1:-1;
  return {dir,x:person.x+dir*.135,z:person.z-.76,angle:dir*2.13};
}
function familyFraming(pair,t){
  const {person,hero,dir}=pair,aspect=drawWidth/drawHeight;
  const midZ=(person.z+hero.z)/2,midX=(person.x+hero.x)/2;
  const wide=clamp((aspect-1.5)/.2,0,1),heightShift=renderer.isThree?0:.245;
  const distance=lerp(1.70,1.34,wide)+.17*(1-t);
  const middle=clamp(Math.min((aspect-.69)/.25,(1.74-aspect)/.24),0,1);
  const height=lerp(.753,.686,wide)+.045*middle+heightShift;
  return shotCamera(midX+dir*(distance+.115*middle),1.17+.085*(1-t)+heightShift,midZ-.18+.24*t,
                    midX+dir*.11,height,midZ+.015);
}
function poseFamilyPhone(pair,k){
  const {person,hero,dir,d}=pair;
  const lift=clamp(k*1.24,0,1),give=k*k*(3-2*k);
  d.x=hero.x+dir*(.262+.115*lift+.039*Math.sin(PI*k));
  d.y=.508+.286*lift+.029*Math.sin(PI*k);
  d.z=hero.z+.102+.184*give;
  d.angle=dir*(-1.985+.568*give);
  d.pitch=-.49-.395*lift;
  d.tilt=.052*dir*Math.sin(PI*k);
  person.phoneFocus=give;hero.phoneFocus=.74+.26*give;
  // The software renderer uses a taller character model and world-space rods.
  if(!renderer.isThree){
    d.y+=.245;
    if(!pair.arms){pair.arms={id:'sharingArms'};sceneView.customDraws.push(pair.arms)}
    const g=geom();
    for(const side of [-1,1]){
      const a=hero.angle,b=d.angle;
      const shoulder=[hero.x+side*.17*Math.cos(a),1.055,hero.z+side*.17*Math.sin(a)];
      const hand=[d.x-side*.177*Math.cos(b),d.y-.017,d.z-side*.177*Math.sin(b)];
      const elbow=shoulder.map((q,i)=>(q+hand[i])*.5);elbow[1]-=.10;
      rod(g,shoulder,elbow,.068,'#405f75',9,.054);rod(g,elbow,hand,.055,'#405f75',9,.04);
      softSolid(g,...hand,.054,.048,.05,'#d5a87e',10,6);
    }
    pair.arms.mesh=renderer.mesh(g);
  }
  pair.zoom=k;
  Object.assign(camera,familyFraming(pair,k));
}
function presentFamilyPhoto(p,who,end){
  const person=sceneView.people.find(a=>a.person===who);
  if(!person||!p.portraitPhone){end();return;}
  const d=p.portraitPhone,seat=familySeat(person);
  const hero=sceneView.familyHero ||= {person:'player',seated:true,ageBand:1,masked:false,
    pose:'sharePhone',mesh:humanMesh('player',false,1,true,null,'sharePhone',0,'smile')};
  Object.assign(hero,seat,{heldScreen:d,hidden:false});
  if(!sceneView.people.includes(hero))sceneView.people.push(hero);
  const pair=activeShot.family={person,hero,dir:seat.dir,d,zoom:0};
  letGo();d.hidden=false;d.mesh.art?.present(who,0);
  pair.hasTrip=who==='grandpa'&&game.extras.some(item=>item.year===2021&&item.image);
  frameMotion(1070,k=>poseFamilyPhone(pair,k),end);
}
function leaveFamilyShot(){
  const pair=activeShot?.family;
  if(!pair)return;
  pair.hero.hidden=true;pair.d.hidden=true;
  if(pair.arms)activeShot.view.customDraws=activeShot.view.customDraws.filter(d=>d!==pair.arms);
  delete pair.hero.heldScreen;delete pair.person.phoneFocus;delete activeShot.family;
}
function putFamilyPhoneAway(p,who,end){
  const pair=activeShot?.family;
  if(!pair){end();return;}
  frameMotion(710,k=>poseFamilyPhone(pair,1-k),()=>{
    leaveFamilyShot();Object.assign(camera,activeShot.origin);end();
  });
}
// Show the actual screen as a readable insert without losing the two faces.
function familyInsert(panel){
  const pair=activeShot?.family,source=pair?.d.mesh.art;
  if(!source)return;
  const inset=el('canvas',undefined,'shared-photo');
  inset.width=source.width;inset.height=source.height;
  inset.setAttribute('role','img');
  inset.setAttribute('aria-label',hintCopy('手機裡的照片','手机里的照片','Photo on the phone'));
  const ctx=inset.getContext('2d');
  function redraw(){ctx.drawImage(source,0,0);pair.revision=source.revision;}
  if(pair.hasTrip&&pair.swipeAt==null)pair.swipeAt=performance.now()+(settings.reduced?0:680);
  if(pair.hasShown)inset.style.animation='none';
  pair.hasShown=true;
  pair.refresh=()=>{
    if(!inset.isConnected)return;
    if(pair.hasTrip&&!pair.slid){
      const u=settings.reduced?1:clamp((performance.now()-pair.swipeAt)/585,0,1);
      if(u>0)source.present?.('grandpa',u*u*(3-2*u));
      pair.d.tilt=.02*Math.sin(u*PI);pair.slid=u===1;
    }
    if(pair.revision!==source.revision)redraw();
  };
  redraw();panel.append(inset);
}
function actionSequence(name,p){
  const go=(id,to,opts)=>end=>handleItem(id,to,opts,end);
  const instant=fn=>end=>{fn();end();};
  const held=(side=0,height=.03,d=.49)=>eyePoint(d,height,side);
  const stow=()=>({...eyePoint(.15,-.48,.19),pitch:-.15});
  const take=(id,half,both=true)=>go(id,()=>held(),{half,both});
  const put=(id,to,half,after)=>go(id,to,{half,release:true,after});
  const hide=d=>d.hidden=true;
  const attach=(id,b,dx,dz,dy=.054)=>({x:b.x+dx,y:b.y+dy,z:b.z+dz,angle:0,pitch:0,tilt:0});
  const open=()=>{const b=p.book;place(p.openBook,{x:b.x,y:b.y,z:b.z,hidden:false});b.hidden=true;
    if(p.knot&&!p.knot.hidden){p.knot.hidden=true;if(p.looseCord)place(p.looseCord,{x:b.x-.52,z:b.z-.08,y:.695,hidden:false});}};
  const openAt=()=>{open();letGo();};

  switch(name){
    case 'presentBook':return {title:'阿公拿出相冊',shot:'parcel',steps:[
      ['阿公拿出藍布冊',end=>{
        const gp=sceneView?.people?.find(a=>a.person==='grandpa');
        if(gp){
          gp.pose='holdBook';
          gp.mesh=humanMesh('grandpa',gp.masked,gp.ageBand||0,!!gp.seated,null,'holdBook',0,'smile');
          const ang=gp.angle||0;
          if(p.book){
            p.book.hidden=false;
            p.book.x=gp.x+Math.sin(ang)*0.29;
            p.book.z=gp.z-Math.cos(ang)*0.29;
            p.book.y=0.655;
            p.book.angle=ang;
          }
        }
        setTimeout(end,380);
      }]]};
    case 'receiveBook':return {title:'阿公遞來的藍布冊',shot:'parcel',steps:[
      ['伸手接過冊子',end=>{const gp=sceneView?.people?.find(a=>a.person==='grandpa');if(gp&&gp.pose==='holdBook'){gp.pose='rest';gp.mesh=humanMesh('grandpa',gp.masked,gp.ageBand||0,!!gp.seated,null,'rest',gp.headTurn||0,gp.expr||'neutral');}take('book',.19)(end);}],
      ['收進背包',go('book',stow,{half:.19,release:true,after:hide})]]};
    case 'soup':return {title:'飯湯還熱',steps:[
      ['到桌邊坐好',end=>joinSupper(()=>takeSeat(end))],['雙手端起碗',go('bowl',()=>({...held(-.01,-.13,.48),pitch:.02}),{half:.145})],
      ['喝一口飯湯',end=>{soupSipCue();handleItem('bowl',()=>({...held(.01,-.15,.38),pitch:-.22}),{half:.178,ms:420},()=>{
        const b=p.bowl;place(p.sipped,{x:b.x,y:b.y,z:b.z,angle:b.angle,pitch:b.pitch,hidden:false});b.hidden=true;
        handleItem('sipped',()=>({...held(.06,-.23,.63),pitch:-.02}),{half:.178,ms:340,lift:0},end);
      });}]]};
    case 'lowerBowl':return {title:'桌邊',steps:[['把碗放回桌上',put('sipped',p.sipped.home,.145)]]};
    case 'openAlbum':return {title:'翻開相冊第一頁',shot:'table',steps:[
      ['翻開藍布冊',instant(()=>{openAt();})]]};
    case 'keepsake':{
      const id=game.notes.keepsake?.includes('菜色')?'menu':'ticket';
      if(p.openBook.hidden)openAt();
      return {title:'收進第一頁並用藍線捆好',shot:'table',steps:[
        ['拿起'+(id==='menu'?'菜單紙條':'林邊車票'),take(id,.096,false)],
        ['把它夾進第一頁',put(id,()=>attach(id,p.openBook,.19,0),.09)],
        ['把相冊合起來',instant(()=>{p[id].hidden=true;p.openBook.hidden=true;p.book.hidden=false;})],
        ['拿起藍線',take('thread',.076,false)],
        ['用藍線把整本相冊捆緊打結',go('thread',()=>({x:p.book.x,y:p.book.y+.075,z:p.book.z,pitch:0,tilt:0,angle:0}),{half:.073,release:true,after:d=>{d.hidden=true;place(p.knot,{hidden:false,x:p.book.x,y:p.book.y,z:p.book.z});}})]
      ]};}
    case 'mask':return {title:'出門前的兩枚口罩',shot:'table',steps:[
      ['捏住耳帶，拿起口罩',take('mask',.123)],['戴上口罩',go('mask',()=>({...eyePoint(.09,-.01),pitch:-1.46}),{half:.112,after:hide})],
      ['把備用口罩放進背包',go('spare',()=>({x:p.bag.x,y:p.bag.y+.17,z:p.bag.z,pitch:-1.34}),{half:.115,both:false,release:true,after:hide})]]};
    case 'sitSelfie':return {title:'坐到阿公旁邊',steps:[['坐好，切換前鏡頭',takeSeat]]};
    case 'messages':return {title:'茶几上的手機',shot:'tea',steps:[['伸手拿起手機',go('phone',()=>held(0,.025,.36),{half:.071,both:false})]]};
    case 'pocket':return {title:'收好手機',steps:[['把手機放回口袋',go('phone',stow,{half:.073,both:false,release:true,after:hide})]]};
    case 'call':{Object.assign(p.phone,stow(),{hidden:false});return {title:'打給阿公',steps:[['從口袋拿出手機',go('phone',()=>held(.03,.05,.39),{half:.072,both:false})],['把手機貼到耳邊',go('phone',()=>eyePoint(.085,.02,.28),{half:.073,both:false,after:hide})]]};}
    case 'showPhoneGrandpa':return {title:'拿手機給阿公看照片',
      steps:[['拿起手機遞到阿公面前',end=>presentFamilyPhoto(p,'grandpa',end)]]};
    case 'retractPhone':return {title:'把手機收回來',
      steps:[['阿公看完，把手機拿回來',end=>putFamilyPhoneAway(p,'grandpa',end)]]};
    case 'print':return {title:'拿手機給姑姑挑照片',
      steps:[['拿起手機給姑姑看自拍',end=>presentFamilyPhoto(p,'aunt',end)]]};
    case 'confirmPhoto':return {title:'傳送照片',steps:[['傳送照片',end=>{
      frameMotion(420,k=>p.portraitPhone.mesh.art?.present('aunt',0,k),end);
    }]]};
    case 'putAuntPhone':return {title:'把手機收回來',steps:[['收好手機',end=>{
      putFamilyPhoneAway(p,'aunt',end);
    }]]};
    case 'window':return {title:'窗扇與窗扣',shot:'window',steps:[
      ['把窗扇拉攏',end=>{const l=p.winL,r=p.winR;frameMotion(750,k=>{l.x=lerp(-.92,-.24,k);r.x=lerp(1.72,1.04,k);grip(p,{x:l.x+.50,y:1.70,z:l.z-.12},.06,false);},end);}],
      ['扣緊窗扣',instant(()=>{p.latch.hidden=false;sceneView.windowClosed=true;sceneView.windowAnim=1;letGo();soundscape('none');})]]};
    case 'dry':return {title:'把紙本移到乾處',shot:'table',steps:[
      ['拿起藍布冊',take('book',.188)],['移到餐桌內側，翻開',put('book',{x:-.76,y:.696,z:5.83,pitch:0,angle:0,tilt:0},.19,()=>{openAt();place(p.ticket,{x:-.58,y:.75,z:5.82,hidden:false});})]]};
    case 'envelope':return {title:'黏在一起的兩張照片',shot:'table',steps:[
      ['沿紙角揭起上面一張',take('photo21',.177)],['把自拍放進信封',put('photo21',()=>attach('',p.envelope,0,.035,.012),.17,hide)],
      ['收好另一張，合上信封',put('photo18',()=>attach('',p.envelope,0,.025,.012),.17,d=>{hide(d);p.envelope.hidden=true;p.closedEnvelope.hidden=false;})]]};
    case 'unseal':return {title:'姑姑留著的信封',shot:'table',steps:[
      ['把碗放回桌上',put('sipped',p.sipped.home,.145)],['翻開相冊，拆開信封',instant(()=>{openAt();p.closedEnvelope.hidden=true;p.envelope.hidden=false;place(p.photo21,{x:p.envelope.x,y:.727,z:p.envelope.z+.02,hidden:false});})],
      ['抽出自拍，放在冊子旁',put('photo21',{x:.37,y:.701,z:5.16,angle:0,tilt:0,pitch:0},.17)]]};
    case 'turnPrint':return {title:'二〇二一年，飯桌邊',shot:'table',steps:[
      ['拿起我和阿公的自拍',take('photo21',.184)],['親手翻到背面',go('photo21',()=>({...held(0,.05,.47),angle:-camera.yaw+PI,pitch:-PI/2+camera.pitch}),{half:.184,lift:.008,ms:920})]]};
    case 'filePrint':return {title:'最後一個空位',shot:'table',steps:[
      ['把鉛筆字朝上，放回左頁',put('photo21',()=>({...attach('',p.openBook,-.20,0),tilt:PI}),.17)],
      ['拿起今年的四人合照',end=>{place(p.photo24,{x:.63,y:.706,z:5.12,hidden:false});take('photo24',.17)(end);}],
      ['把合照放進對面那一頁',put('photo24',()=>attach('',p.openBook,.20,0),.17)]]};
    case 'serve':return {title:'換我幫姑姑添半碗',shot:'blackboard',steps:[
      ['握起湯勺',go('ladle',()=>({x:.54,y:.96,z:5.95,pitch:-.34}),{half:.035,both:false})],
      ['把湯舀進姑姑的碗',put('ladle',{x:1.15,y:.92,z:5.91,tilt:-.64},.04,()=>{if(p.emptyServed)p.emptyServed.hidden=true;p.served.hidden=false;})]]};
    case 'ruler':return {title:'阿公的木尺',shot:'ruler',steps:[['拿起木尺看刻度',take('ruler',.13)],['放回工具桌',put('ruler',p.ruler.home,.13)]]};
    case 'drawing':return {title:'弟弟跑過來交出畫作',shot:'drawing',steps:[
      ['弟弟拿著畫跑向阿母',end=>{
        const d=p.drawing,kd=sceneView?.people?.find(x=>x.person==='kid'),mo=sceneView?.people?.find(x=>x.person==='mother');
        if(!kd||!mo){end();return;}
        // Clear any stray crowd NPCs from the cutscene lane so nobody blocks the kid running over!
        for(const ex of sceneView?.people||[]){if(ex.extra&&ex.x<-3.0&&ex.z>30.0&&ex.z<41.5){ex.x=5.2;}}
        const sx=kd.x, sz=kd.z, tx=-6.45, tz=34.85;
        const runAng=Math.atan2(tx-sx,sz-tz);
        const dist=Math.hypot(tx-sx,tz-sz);
        frameMotion(1150,k=>{
          kd.x=lerp(sx,tx,k);kd.z=lerp(sz,tz,k);kd.angle=runAng;kd.walkPhase=k*dist*7.2;
          if(d){d.hidden=false;d.x=kd.x+Math.sin(runAng)*.22;d.z=kd.z-Math.cos(runAng)*.22;d.y=.52;d.angle=runAng;d.pitch=-1.35;}
        },()=>{
          kd.walkPhase=0;
          kd.angle=Math.atan2(mo.x-kd.x,kd.z-mo.z);
          const a={x:d.x,y:d.y,z:d.z,angle:d.angle};
          const moAng=mo.angle||0.4;
          const mx=mo.x+Math.sin(moAng)*.26, mz=mo.z-Math.cos(moAng)*.26;
          frameMotion(550,k=>{
            d.x=lerp(a.x,mx,k);d.y=lerp(a.y,.66,k)+.08*Math.sin(k*PI);d.z=lerp(a.z,mz,k);d.angle=lerp(a.angle,moAng,k);d.pitch=-1.35;
          },()=>{
            kd.pose='rest';kd.angle=Math.atan2(camera.x-kd.x,kd.z-camera.z);
            kd.mesh=humanMesh('kid',kd.masked,kd.ageBand,false,null,'rest',0,'smile');
            mo.pose='holdArt';mo.mesh=humanMesh('mother',mo.masked,mo.ageBand,false,null,'holdArt',0,'smile');
            end();
          });
        });
      }]]};
    case 'bag':return {title:'列車快到林邊了',shot:'bag',steps:[['勾起背帶',go('bag',()=>({...held(.03,-.16,.48),pitch:0}),{half:.09,both:false})],['把背包背上肩',go('bag',()=>eyePoint(.1,-.12,.40),{half:.09,both:false,release:true,after:hide})]]};
  }
}
// Cues are indexed by story line, so a gesture happens where the speaker refers to it.
const gestureCues={
  book:{2:'presentBook',3:'receiveBook'},supper:{0:'soup'},stitch:{0:'openAlbum'},tools:{0:'ruler'},
  mask:{1:'mask'},pose:{3:'sitSelfie'},tell:{2:'showPhoneGrandpa'},print:{1:'print',3:'confirmPhoto'},window:{0:'window'},paper:{0:'dry'},
  envelope:{1:'envelope'},update:{0:'messages'},gather:{2:'drawing'},bowl:{0:'soup',3:'unseal'},
  backpage:{0:'turnPrint',4:'filePrint'},'sea21:out':{0:'call',4:'pocket'}
};
function dialogueAction(d){
  const name=gestureCues[d.archiveId]?.[d.index];if(!name)return false;
  const seen=d.gestures||=new Set();if(seen.has(d.index))return false;
  seen.add(d.index);runAction(name,renderDialogue);return true;
}

function closeVessel(){
  if(!vesselRoom)return;
  const gallery=vesselRoom;vesselRoom=null;document.getElementById('ship-study')?.close();
  gallery.cleanupGuide?.();
  document.body.classList.remove('vessel-active');
  $('panel').classList.remove('no-guide');delete $('panel').dataset.focus;unloadView(gallery.view);closeOverlay(false);syncScore();
  if(gallery.returnTo==='journal')journal('culture');
  if(gallery.returnTo==='pause')pause();
}
function openVessel(year=2024,returnTo='title'){
  document.body.classList.add('vessel-active');
  const p=modalOpen('vessel');$('overlay').className='vessel';
  const v={year,returnTo,angle:-.22,elev:.20,radius:17,target:[0,2.05,0],view:null,rig:false,focus:'全船',camera:{},dirty:true};
  vesselRoom=v;syncScore();if(renderScale<1){renderScale=1;resize()}
  const surface=el('div',undefined,'vessel-surface');surface.tabIndex=0;surface.setAttribute('role','region');surface.setAttribute('aria-label','王船環視，拖曳旋轉或使用方向鍵');
  const head=el('div',undefined,'vessel-head'),nam=el('h2','王船展間'),exit=btn('返回',closeVessel,'small quiet');head.append(nam,exit);
  const yrs=el('div',undefined,'vessel-years'),detail=el('div',undefined,'vessel-detail'),footer=el('div',undefined,'vessel-footer'),angles=el('div',undefined,'vessel-angles');
  const marks=el('div',undefined,'vessel-zoom');marks.append(btn('−',()=>zoom(1.22),'small'),btn('＋',()=>zoom(.82),'small'));
  marks.children[0].setAttribute('aria-label','拉遠');marks.children[1].setAttribute('aria-label','拉近');
  const hint=el('small',isTouch?'拖曳旋轉，雙指縮放':'拖曳或使用方向鍵旋轉，滾輪縮放');
  footer.append(angles,marks,hint);
  for(const y of [2018,2021,2024])yrs.append(btn(String(y)+' '+vesselRecords[y].era,()=>select(y),'small'));
  for(const label of ['全船','前鏡','船眼','舷畫','艉樓','桅帆'])angles.append(btn(label,()=>frame(label),'small'));
  
  const vesselGuides={
    '前鏡':{person:'craft',speaker:'榮和師',tag:'前鏡',base:1},
    '船眼':{person:'guide',speaker:'淑琴姐',tag:'船眼',base:4},
    '舷畫':{person:'guide',speaker:'淑琴姐',tag:'船舷',base:7},
    '艉樓':{person:'craft',speaker:'榮和師',tag:'船尾',base:10},
    '桅帆':{person:'crew',speaker:'阿哲',tag:'桅帆',base:13}
  };
  (async()=>{for(let n=1;n<=5&&vesselRoom===v;n++)await Voice.pack('vessel'+n).catch(()=>{})})();
  const guideWords=["兩條龍中間那個圓，是寫大千歲姓氏的地方。這一科，寫的是「盧」。", "兩條龍中間那個圓，寫的是大千歲姓氏的地方。這一科，寫的是封。", "兩條龍中間那個圓，是寫大千歲姓氏的地方。這一科，寫的是「鄭」。", "看這條青色的龍，從船眼旁邊一路往上繞。轉到斜前方，還可以看到船眼凸了多少。", "辛丑這一科，藍白色的眼圈裡還有一圈紅。再靠近一點，正中央那個小紅點就看得見了。", "船眼旁的龍鱗帶著青灰色，底下又有一條綠龍。隔著三道彩帶，你找得到牠嗎？", "紅框裡一格一格都是人物。往下看，黃、粉紅、青綠三道色帶一路跟著船身彎。", "看完畫裡的人，再看看站在船舷上的水手爺。轉高一點，就能看見他們排在哪裡。", "這幾幅畫跟著船舷一起往上翹。遊戲把人物簡化了，點「實船照片」可以細看原畫。", "從後面看，最上面那片有彩繪的板叫後鏡。再往下，船舵就在船尾正中央。", "你把整艘船轉過來看看。船頭有前鏡，船尾也有後鏡，兩端的畫和形狀都不一樣。", "從這裡可以往甲板裡看。後頭是大公厝，前面排著五個龕位的，就是五王厝。", "在街道上，你是看不到這三面帆的啦。到了海邊，立好船架之後，帆就會慢慢升起來。欸，你看，中間那支齁是最高的。", "你從側面看，帆幾乎只剩一條線。到了船尾，三面帆的弧度就看得清楚了。", "那年遇到颱風，一直等到十月五日清晨，才在海邊看到王船揚帆。"];

  const guideStage=el('aside',undefined,'vessel-guide-stage');
  guideStage.hidden=true;
  guideStage.setAttribute('aria-live','polite');
  const speechBubble=el('div',undefined,'vessel-speech-bubble');
  const speechHead=el('div',undefined,'vessel-speech-head');
  const speechName=el('b','','vessel-speech-name');
  const speechTag=el('span','','vessel-speech-tag');
  const speechText=el('p','','vessel-speech-text');
  speechHead.append(speechName,speechTag);
  speechBubble.append(speechHead,speechText);
  const charWrap=el('div',undefined,'vessel-char-wrap');
  const charCanvas=document.createElement('canvas');
  charCanvas.className='vessel-char-canvas';
  charWrap.append(charCanvas);
  guideStage.append(speechBubble,charWrap);

  let miniRenderer=null, miniScene=null, miniCam=null, miniChar=null, miniPerson=null;
  let miniRaf=0, isSpeaking=false, fullSpeech='', speakStart=0;

  function ensureMiniThree(){
    if(miniRenderer||typeof THREE==='undefined')return !!miniRenderer;
    try{
      miniRenderer=new THREE.WebGLRenderer({canvas:charCanvas,alpha:true,antialias:true,powerPreference:'low-power'});
      miniRenderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
      miniRenderer.setSize(142,164,false);
      if('outputColorSpace' in miniRenderer && THREE.SRGBColorSpace)miniRenderer.outputColorSpace=THREE.SRGBColorSpace;
      miniScene=new THREE.Scene();
      miniCam=new THREE.PerspectiveCamera(30,142/164,0.1,20);
      miniCam.position.set(0,1.16,2.18);
      miniCam.lookAt(0,1.02,0);
      const hemi=new THREE.HemisphereLight(0xfff6e8,0x6e5b4b,1.25);
      const keyL=new THREE.DirectionalLight(0xfff2dc,1.15);
      keyL.position.set(1.8,2.6,2.8);
      const rimL=new THREE.DirectionalLight(0xffd7a8,0.55);
      rimL.position.set(-1.6,1.6,-1.2);
      miniScene.add(hemi,keyL,rimL);
      return true;
    }catch(e){
      miniRenderer=null;
      return false;
    }
  }

  function loadMiniCharacter(personKey){
    if(!ensureMiniThree())return;
    if(miniPerson===personKey&&miniChar)return;
    if(miniChar){miniScene.remove(miniChar);miniChar=null;}
    miniPerson=personKey;
    const built=createThreeACNHHuman(personKey,false,1,false,null,'rest',0,'smile',0);
    if(built&&built.group){
      miniChar=built.group;
      miniChar.position.set(0,0,0);
      miniChar.rotation.set(0,-0.32,0);
      miniScene.add(miniChar);
    }
  }

  function animateMiniChar(now){
    if(!vesselRoom||guideStage.hidden||!miniRenderer||!miniScene||!miniCam){miniRaf=0;return;}
    const t=(now-speakStart)*0.001;
    if(miniChar){
      if(isSpeaking){
        // 邊講話邊點頭＋輕快律動
        miniChar.rotation.x=Math.sin(t*7.8)*0.11+0.04;
        miniChar.rotation.y=-0.30+Math.sin(t*2.8)*0.11;
        miniChar.rotation.z=Math.sin(t*3.9)*0.04;
        miniChar.position.y=Math.abs(Math.sin(t*6.4))*0.045;
      }else{
        // 講完後溫和微笑點頭待命
        miniChar.rotation.x=Math.sin(t*2.2)*0.045+0.02;
        miniChar.rotation.y=-0.30+Math.sin(t*1.3)*0.07;
        miniChar.rotation.z=Math.sin(t*1.6)*0.02;
        miniChar.position.y=Math.sin(t*2.2)*0.014;
      }
    }
    miniRenderer.render(miniScene,miniCam);
    miniRaf=settings.reduced?0:requestAnimationFrame(animateMiniChar);
  }

  speechBubble.onclick=()=>endReveal(speechText);

  function syncVesselBubble(){
    stopVoice();
    endReveal(speechText);
    const info=v.hide?null:vesselGuides[v.focus];
    if(!info){
      guideStage.hidden=true;
      isSpeaking=false;
      if(miniRaf){cancelAnimationFrame(miniRaf);miniRaf=0;}
      return;
    }
    guideStage.hidden=false;
    speechName.textContent=info.speaker;
    speechTag.textContent=`${v.year} ${vesselRecords[v.year].era}・${info.tag}`;
    // 重新觸發彈出動畫
    speechBubble.style.animation='none';void speechBubble.offsetWidth;speechBubble.style.animation='';
    if(miniPerson!==info.person){
      charWrap.style.animation='none';void charWrap.offsetWidth;charWrap.style.animation='';
    }
    loadMiniCharacter(info.person);
    const take=info.base+[2018,2021,2024].indexOf(v.year);
    fullSpeech=HarborText.text(guideWords[take-1]);
    Voice.play('V'+String(take).padStart(3,'0'),()=>{isSpeaking=false});
    speakStart=performance.now();
    speechText.textContent=fullSpeech;revealText(speechText);
    isSpeaking=!settings.reduced;

    if(!miniRaf)miniRaf=requestAnimationFrame(animateMiniChar);
  }

  v.cleanupGuide=()=>{
    endReveal(speechText);
    if(miniRaf){cancelAnimationFrame(miniRaf);miniRaf=0;}
    if(miniRenderer){try{miniRenderer.dispose();miniRenderer.forceContextLoss?.();}catch{}miniRenderer=null;}
    miniScene=null;miniCam=null;miniChar=null;miniPerson=null;
  };

  const actions=el('div',undefined,'vessel-actions');
  const clean=btn('隱藏導覽',()=>{v.hide=!v.hide;p.classList.toggle('no-guide',v.hide);clean.textContent=v.hide?'顯示導覽':'隱藏導覽';clean.setAttribute('aria-pressed',String(v.hide));syncVesselBubble()},'small');
  const photo=link('實船照片',vesselRecords[year].url);photo.className='photoLink';
  photo.onclick=e=>{if(!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return;e.preventDefault();stopTour();compareShip(v)};
  actions.append(photo,clean,exit);head.append(actions);
  p.append(surface,head,yrs,detail,guideStage,footer);
  function distanceFor(w,h){
    const lens=lensScale();return Math.max(w*lens[0]/1.72,h*lens[1]/1.22);
  }
  function frame(label,resizeOnly=false){
    v.focus=label;v.rig=label==='桅帆';v.view.street=!v.rig;
    p.dataset.focus=label;
    const refPhoto={
      2018:['https://adson888.pixnet.net/blog/posts/14212907879','https://www.mobile01.com/topicdetail.php?f=320&t=5622966'],
      2021:['https://www.cna.com.tw/news/firstnews/202110310014.aspx','https://www.66.org.tw/m1_file/detail.php?category=x&id=1&mid=2&nid=16'],
      2024:['https://vocus.cc/article/6707e086fd897800014f4091','https://www.mobile01.com/topicdetail.php?f=320&t=7028545']};
    photo.href=v.rig?refPhoto[v.year][0]:label==='前鏡'||(label==='船眼'&&v.year===2021)?refPhoto[v.year][1]:label==='舷畫'&&v.year===2024?'https://news111.com.tw/news/49/6113':label==='艉樓'&&v.year!==2024?refPhoto[v.year][0]:vesselRecords[v.year].url;
    if(label==='前鏡'){v.target=[6.79,2.34,0];v.angle=PI/2;v.elev=.025;v.radius=distanceFor(4.2,drawWidth<drawHeight?7.38:5.97);}
    if(label==='舷畫'){v.target=[.43,1.83,-1.92];v.angle=.012;v.elev=.002;v.radius=distanceFor(5.4,2.98);}
    if(label==='全船'){v.target=[1.06,2.10,0];v.angle=.67;v.elev=.117;v.radius=distanceFor(20.45,7.90);}
    if(label==='船眼'){v.target=[4.87,2.49,-1.43];v.angle=.115;v.elev=.025;v.radius=distanceFor(4.22,3.29);}
    if(label==='艉樓'){v.target=[-4.71,2.35,-.12];v.angle=-.83;v.elev=.28;v.radius=distanceFor(9.6,7.45);}
    if(v.rig){v.target=[-.10,5.23,0];v.angle=-.34;v.elev=.074;v.radius=distanceFor(19.6,13.02);}
    [...angles.children].forEach(b=>b.setAttribute('aria-pressed',b.textContent===HarborText.text(label)));if(!resizeOnly)syncVesselBubble();v.dirty=true;
  }
  function select(y){
    warmVesselArchive(y);
    const prev=v.view&&{radius:v.radius,elev:v.elev,angle:v.angle};
    v.year=y;syncScore();if(v.view)unloadView(v.view);
    const g=geom();box(g,0,-.27,0,150,.31,150,'#263b3c');box(g,0,-.02,0,16.86,.20,4.86,'#263839');box(g,0,.075,0,16.82,.041,4.8,'#c28e54');box(g,0,.122,0,16.75,.065,4.74,'#475954');
    for(const x of [-4.45,0,4.45]){
      const high=.36+.34*(Math.abs(x/6.82)**3.15);
      box(g,x,(high+.14)/2,0,.34,high-.14,2.36,'#76533e');
      for(const sign of [-1,1]){
        box(g,x,.181,sign*.91,.53,.075,.7,'#57372a');
        box(g,x,.232,sign*.91,.435,.029,.54,'#af834d');
      }
    }
    for(const s of [-1,1]){
      for(const d of [0,.074]){
        box(g,0,.158,s*(2.27-d),16.52-d*2,.004,.011,'#d1ae70',.09);
        box(g,s*(8.26-d),.158,0,.011,.004,4.55-d*2,'#d1ae70',.09)
      }
      for(let i=-27;i<=27;i++){
        const x=i*.288;
        box(g,x,.158,s*2.131,.009,.004,i%3?.038:.082,'#af8f58',.06)
      }
    }
    v.view={name:'gallery',style:'cabinet',fixed:renderer.mesh(g),ship:buildBoat(y,false,true),shipX:0,shipZ:0,shipAngle:0,people:[],signs:[],street:true,blocks:[]};
    const info=vesselRecords[y];detail.replaceChildren(el('b',info.era+'正科'),el('p',info.detail));photo.href=info.url;
    [...yrs.children].slice(0,3).forEach((b,i)=>b.setAttribute('aria-pressed',[2018,2021,2024][i]===y));
    frame(v.focus);if(prev)Object.assign(v,prev);
    v.reframe=()=>frame(v.focus,true);
  }
  function zoom(factor){v.radius=clamp(v.radius*factor,1.35,Math.max(45,distanceFor(23,14)));v.dirty=true;}
  let drag=null;
  surface.onpointerdown=e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};surface.setPointerCapture(e.pointerId);surface.focus();};
  surface.onpointermove=e=>{if(drag?.id!==e.pointerId)return;v.angle-=(e.clientX-drag.x)*.009;v.elev=clamp(v.elev+(e.clientY-drag.y)*.006,-.06,1.18);drag.x=e.clientX;drag.y=e.clientY;v.dirty=true;};
  surface.onlostpointercapture=()=>{drag=null;};
  surface.onwheel=e=>{e.preventDefault();zoom(Math.exp(Math.sign(e.deltaY)*.11));};
  p.onkeydown=e=>{
    if(modal!=='vessel')return;
    if(/^(Arrow|[+=-])/.test(e.key))stopTour();
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')v.angle+=e.key==='ArrowLeft'?-.12:.12;
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')v.elev=clamp(v.elev+(e.key==='ArrowUp'?.07:-.07),-.06,1.18);
    else if(e.key==='+'||e.key==='=')zoom(.87);else if(e.key==='-')zoom(1.13);else return;
    e.preventDefault();v.dirty=true;
  };
  boatGestures(v,surface,zoom);
  const tour=btn('自動巡覽',()=>{
    if(v.tourTick){stopTour();return}
    let last=0,index=0,base=0,rad=0;
    const years=[2018,2021,2024],views=['全船','前鏡','船眼','舷畫','艉樓','桅帆'];
    tour.textContent='暫停巡覽';tour.setAttribute('aria-pressed','true');
    function shot(t){
      last=t;frame(views[index]);base=v.angle;rad=v.radius;
    }
    shot(performance.now());
    v.tourTick=t=>{
      const span=index===0?6900:9100;
      if(t-last>=span&&index&&Voice.current?.id.startsWith('V')&&audioCtx?.state==='running')return;
      if(t-last>=span){
        index=(index+1)%views.length;
        if(!index)select(years[(years.indexOf(v.year)+1)%years.length]);
        shot(t)
      }
      if(settings.reduced)return;
      const a=.5-.5*Math.cos(Math.PI*clamp((t-last)/span,0,1));
      v.angle=base+[.31,-.08,.12,-.09,.18,.27][index]*a;
      v.radius=rad*(1-a*(index===0?.064:.035));v.dirty=true;
    }
  },'small tour-button');
  function stopTour(){
    v.tourTick=null;tour.textContent='自動巡覽';tour.setAttribute('aria-pressed','false')
  }
  const stopIfManual=e=>{if(v.tourTick&&e.target!==tour)stopTour()};
  for(const elmt of [yrs,angles,marks])elmt.addEventListener('click',stopIfManual,true);
  for(const name of ['pointerdown','wheel','keydown'])surface.addEventListener(name,stopIfManual,true);

  yrs.append(tour);stopTour();select(year);surface.focus();
}
function renderVessel(){
  const v=vesselRoom;if(!v)return;
  if(v.width!==drawWidth||v.height!==drawHeight){if(v.width)v.reframe?.();v.width=drawWidth;v.height=drawHeight;v.dirty=true;}
  if(!v.dirty)return;
  const [x,y,z]=v.target,r=v.radius*Math.cos(v.elev),c=v.camera;
  Object.assign(c,{x:x+Math.sin(v.angle)*r,y:y+Math.sin(v.elev)*v.radius,z:z-Math.cos(v.angle)*r});
  aimAt(x,y,z,c);renderer.frame(v.view,c,true);ink.clearRect(0,0,drawWidth,drawHeight);v.dirty=false;
}
function photoReader(year,back=false){
  const record=game.memories[year];if(!record?.image)return;
  const p=modalOpen('print-reader');header(p,String(year)+'　／　回程相冊',record.caption,false);
  const frame=el('div',undefined,'album-print'+(back?' is-back':''));
  if(back){const hw=el('img');hw.src=window.GRANDPA_HANDWRITING_URI||localAsset('./assets/art/grandpa-handwriting.png');hw.alt='坐我旁邊的，是特地回來找我的';hw.className='handwriting-note';frame.append(el('small','2021 年 10 月 30 日'),hw);}
  else{const im=el('img');im.src=storyPhoto(year);im.alt=record.caption;frame.append(im,el('small',year+'　東港'));}
  const row=el('div',undefined,'row');if(year===2021&&game.done.home24?.includes('backpage'))row.append(btn(back?'翻回正面':'翻到背面',()=>photoReader(year,!back),'primary'));
  row.append(btn('回相冊',()=>journal()));p.append(frame,row);
}

function turn(dx,dy){
  if(sceneView?.returnLook&&(dx||dy))sceneView.returnLook=null;
  if(sceneView?.ritual&&!sceneView.ritual.postview)return;
  if(sceneView?.look){
    const look=sceneView.look;
    camera.yaw=clamp(camera.yaw+dx,look.yaw-look.side,look.yaw+look.side);
    camera.pitch=clamp(camera.pitch+dy,look.pitch-look.vertical,look.pitch+look.vertical);
    return;
  }
  camera.yaw+=dx;
  camera.pitch=clamp(camera.pitch+dy,-1.09,1.04);
}
// Canvas bubbles bypass the DOM translator. Resolve once when this language loads.
const ANGRY_LINES=['欸！不要一直擠啦！','借過講一下喔，別一直推！','人這麼多，不要一直撞過來啦！','喂！差點踩到我鞋子了啦！','旁邊還有路，不要一直擠我！'].map(line=>HarborText.text(line));
const FALL_LINES=['哎呀！跌倒了啦！','喂！你撞倒我了！','痛痛痛！走路看前面啦！','哇啊！別推那麼大力啦！'].map(line=>HarborText.text(line));
function movePlayer(dt){
  let x=+keys.has('d')-+keys.has('a')+stickAxis.x;
  let z=+keys.has('w')-+keys.has('s')-stickAxis.y;
  if(keys.has('arrowleft'))turn(-dt*1.55,0);
  if(keys.has('arrowright'))turn(dt*1.55,0);
  if(keys.has('arrowup'))turn(0,dt*.93);
  if(keys.has('arrowdown'))turn(0,-dt*.93);
  if(seatedAtTable){if(Math.hypot(x,z)>.06)standFromTable();else{camera.y=camera.baseY;return;}}
  const baseEye=camera.baseY??1.06;
  if(sceneView.returnLook){
    const pan=sceneView.returnLook;
    if(x||z)sceneView.returnLook=null;
    else{
      pan.time=Math.min(1,pan.time+dt/1.22);
      const k=pan.time*pan.time*(3-2*pan.time);
      camera.yaw=pan.yaw+k*pan.delta;
      camera.pitch=lerp(pan.pitch,pan.to,k);
      if(pan.time===1)sceneView.returnLook=null;
    }
  }
  if(sceneView.ritual&&!sceneView.ritual.postview){
    walkBobAmp=0;camera.y=baseEye;return;
  }
  const m=Math.hypot(x,z);
  const sprinting=keys.has('shift')&&m>.06;
  const targetSpeed=sprinting?6.6:3.9;
  currentMoveSpeed=lerp(currentMoveSpeed,targetSpeed,clamp(dt*10,0,1));
  let movedDist=0;
  if(m>.06){
    x/=Math.max(1,m);z/=Math.max(1,m);
    const a=Math.sin(camera.yaw),b=Math.cos(camera.yaw);
    const dx=(x*b+z*a)*dt*currentMoveSpeed,dz=(z*b-x*a)*dt*currentMoveSpeed;
    const ox=camera.x, oz=camera.z;
    // Physical crowd pushing: walking into crowd NPCs actually nudges/shoves them aside, with chance to make them angry OR fall over!
    let pushingCrowd=false;
    if(sceneView?.people){
      const stepLen=Math.hypot(dx,dz)||1;
      const moveDirX=dx/stepLen, moveDirZ=dz/stepLen;
      const wantX=ox+dx, wantZ=oz+dz;
      for(const npc of sceneView.people){
        if(!npc.extra||npc.hidden||npc.templeGuest)continue;
        const dist=Math.hypot(wantX-npc.x,wantZ-npc.z);
        if(dist<0.66&&(!npc.fallUntil||visualTime>=npc.fallUntil)){
          pushingCrowd=true;
          const pnx=(npc.x-ox)/(Math.hypot(npc.x-ox,npc.z-oz)||1);
          const pnz=(npc.z-oz)/(Math.hypot(npc.x-ox,npc.z-oz)||1);
          const shove=(sprinting?2.6:1.75);
          npc.pushVx=(npc.pushVx||0)*0.4+(pnx*0.65+moveDirX*0.35)*shove;
          npc.pushVz=(npc.pushVz||0)*0.4+(pnz*0.65+moveDirZ*0.35)*shove;
          npc.bumpTimer=(npc.bumpTimer||0)+dt*(sprinting?1.75:1.0);
          if(npc.bumpTimer>(sprinting?.12:.28)&&visualTime>(npc.angryCooldown||0)){
            npc.bumpTimer=0;
            npc.bumpCount=(npc.bumpCount||0)+1;
            npc.angryCooldown=visualTime+5.0;
            if(sprinting||npc.bumpCount>=3){
              npc.bumpCount=0;
              // Face the player and fall onto the back, away from the impact.
              const fx=moveDirX*.86+pnx*.14, fz=moveDirZ*.86+pnz*.14;
              npc.angle=Math.atan2(-fx,fz);
              npc.fallStart=visualTime;
              npc.fallUntil=visualTime+3.5;
              npc.angryUntil=visualTime+6.1;
              npc.angryText=FALL_LINES[Math.floor(Math.random()*FALL_LINES.length)];
              npc.pushVx=fx*2.9;
              npc.pushVz=fz*2.9;
              tone(255,.11,.052,'triangle');tone(145,.16,.06,'sine',.07);
            }else{
              npc.angle=Math.atan2(camera.x-npc.x,npc.z-camera.z);
              // Annoyed & scolds the player!
              npc.angryUntil=visualTime+3.2;
              npc.angryText=ANGRY_LINES[Math.floor(Math.random()*ANGRY_LINES.length)];
              tone(195,.09,.042,'sawtooth');
            }
          }
        }
      }
    }
    const effDx=pushingCrowd?dx*0.65:dx, effDz=pushingCrowd?dz*0.65:dz;
    if(canStand(camera.x+effDx,camera.z))camera.x+=effDx;
    if(canStand(camera.x,camera.z+effDz))camera.z+=effDz;
    movedDist=Math.hypot(camera.x-ox,camera.z-oz);
  }
  if(sceneView?.people){
    for(const npc of sceneView.people){
      if(npc.extra&&npc.bumpTimer>0&&Math.hypot(camera.x-npc.x,camera.z-npc.z)>0.9)npc.bumpTimer=Math.max(0,npc.bumpTimer-dt*0.8);
    }
  }
  const isMoving=movedDist>0.001;
  sprintFov=lerp(sprintFov, (sprinting&&isMoving)?0.075:0, clamp(dt*7.5,0,1));
  // Synchronized walking/running head-bobbing + subtle procedural footsteps
  if(isMoving){
    walkBobPhase+=movedDist*(sprinting?2.55:2.35);
    const halfStep=Math.floor((walkBobPhase+PI*0.5)/PI);
    if(halfStep!==lastStepHalf){
      lastStepHalf=halfStep;
      playFootstep(sprinting, sceneView?.name);
    }
  }
  if(settings.reduced){
    walkBobAmp=0;
    camera.y=baseEye;
  } else {
    walkBobAmp=lerp(walkBobAmp, isMoving?1:0, clamp(dt*(isMoving?9:11),0,1));
    const ampY=sprinting?0.050:0.032;
    const bobY=Math.sin(walkBobPhase)*ampY*walkBobAmp;
    camera.y=baseEye+bobY;
  }
}
function use(){if(activeTarget)useTarget(activeTarget);else if(isPlaying())showToast('任務指引：'+(nextTask()?.label||current.goal));}
let focusing=false;
function freePhoto(){
  if(focusing||!isPlaying()||sceneView.ritual&&!sceneView.ritual.postview)return;
  focusing=true;const view=sceneView;
  $('finder').hidden=false;
  setTimeout(()=>{focusing=false;$('finder').hidden=true;if(view===sceneView)takeSnapshot();},settings.reduced?70:340);
}
function takeSnapshot(){
  if(!isPlaying()||sceneView.ritual&&!sceneView.ritual.postview)return;
  if(activeTarget?.photo&&available(activeTarget)&&!done(activeTarget.id)){useTarget(activeTarget);return;}
  const image=capturePhoto(camera);
  renderer.frame(sceneView,camera,true);
  if(!image)return;
  game.extras.unshift({year:current.year,caption:current.title,image});
  game.extras=game.extras.slice(0,6);
  flashPhoto();document.getElementById('snapProof')?.remove();const proof=el('div');proof.id='snapProof';
  const print=el('img');print.src=image;print.alt='剛拍下的照片';proof.append(print);document.body.append(proof);
  setTimeout(()=>proof.remove(),2100);showToast('已加入相冊的沿途隨拍。');save();
}
addEventListener('keydown',event=>{
  const key=event.key.toLowerCase();
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  if(fadeBusy||mode==='easter'){event.preventDefault();return;}
  if(mode==='credits'&&creditView?.replay&&key==='escape'){event.preventDefault();toTitle(true);return;}
  if(modal==='handling'){event.preventDefault();return;}
  if(modal==='shutter'){
    if([' ','enter','e'].includes(key)){event.preventDefault();if(!event.repeat)$('panel').querySelector('.take-button')?.click();}
    return;
  }
  const advanceKey=event.code==='Space'||event.key===' '||key==='enter';
  if(archiveLightboxOpen){
    if(advanceKey){if(event.target.closest?.('#archive-lightbox button'))return;event.preventDefault();event.stopPropagation();return;}
    if(key==='v'||key==='escape'){event.preventDefault();if(!event.repeat)closeArchiveLightbox();return;}
    if(key==='+'||key==='='||key==='w'||key==='arrowup'){event.preventDefault();zoomArchive(0.25);return;}
    if(key==='-'||key==='_'||key==='s'||key==='arrowdown'){event.preventDefault();zoomArchive(-0.25);return;}
    if(key==='0'||key==='r'){event.preventDefault();resetArchiveZoom();return;}
    return;
  }
  if(mode==='chapter'&&$('cinema').querySelector('.retryMedia'))return;
  if((mode==='chapter'||mode==='closing')&&advanceKey){event.preventDefault();if(!event.repeat)$('cinema').querySelector('.chapterPage')?.click();return;}
  if(modal==='photo-preview'&&advanceKey){
    if(!event.repeat){event.preventDefault();modalClose(true);}
    return;
  }
  if(modal==='dialogue'&&!(event.target instanceof HTMLInputElement||event.target instanceof HTMLTextAreaElement)){
    if(key==='v'&&!event.repeat&&currentArchiveId){
      event.preventDefault();openArchiveLightbox(currentArchiveId);return;
    }
    if(conversation&&conversation.index>=conversation.lines.length&&conversation.choice){
      const idx=Number(event.key)-1;
      if(idx>=0&&idx<conversation.choice.options.length&&!event.repeat){
        event.preventDefault();finishDialogue(conversation.choice.options[idx]);return;
      }
    }
    if(advanceKey){
      if(event.target.closest?.('#archive-cue,.archiveOpenBtn'))return;
      if(event.repeat){event.preventDefault();return;}
      if(conversation?.index>=conversation?.lines.length||event.target.closest?.('.choiceRows button'))return;
      event.preventDefault();dialogNext();return;
    }
  }
  if(mode==='play'&&!modal&&sceneView?.ritual&&!sceneView.ritual.postview){
    if(sceneView.ritual.event>=6&&advanceKey){
      event.preventDefault();if(!event.repeat)finishRitual();return;
    }
    if(current?.year>=2021&&sceneView.ritual.event<6&&(key==='e'||event.code==='KeyE')){
      event.preventDefault();ritualSkipKeyDown=true;return;
    }
  }
  if(transitioning&&mode==='play')return;
  if(key==='escape'){
    if(modal==='dialogue'||modal==='handling')return;
    if(modal==='epilogue')return;
    if(modal)modalClose();else if(mode==='play'&&(!sceneView?.ritual||sceneView.ritual.postview))pause();
    return;
  }
  if(event.target instanceof HTMLInputElement||event.target instanceof HTMLTextAreaElement)return;
  if(modal)return;
  if(mode==='rail'||mode==='car'||mode==='ending'){
    if(key==='arrowleft'||key==='arrowright'){event.preventDefault();turn(key==='arrowleft'?-.085:.085,0);}return;
  }
  if(!isPlaying())return;
  if(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift'].includes(key)){
    if(key!=='shift')event.preventDefault();
    keys.add(key);
    if(!event.repeat&&restoreCamera&&key!=='shift')returnToGame();
  }
  if(event.repeat)return;
  if(key==='e'){event.preventDefault();use();}
  if(key==='j')journal();
  if(key==='m')sceneMap();
  if(key==='p')freePhoto();
});
addEventListener('keyup',event=>{const k=event.key.toLowerCase();keys.delete(k);if(k==='e'||event.code==='KeyE')ritualSkipKeyDown=false;});
addEventListener('blur',resetInput);
document.addEventListener('visibilitychange',()=>{
  resetInput();creditLast=null;if(easterState)easterState.last=null;
  const video=mode==='map'&&$('cinema').querySelector('video');
  if(document.hidden){
    video?.pause?.();
    if(audioCtx?.state==='running')audioCtx.suspend().catch(()=>{});
  }else{
    if(audioCtx)audioCtx.resume().catch(()=>{});
    if(video&&!video.ended&&!fadeBusy)video.play().catch(()=>{});
  }
});
document.addEventListener('pointerlockchange',()=>{
  lockPending=false;
  if(document.pointerLockElement===world){
    if(!mouseAvailable()){unlockPointer();return}
    wasPointerLocked=true;restoreCamera=false;escHintVisible=false;drag=null;
  }else{
    const programmed=unlockPending;
    unlockPending=false;
    if(!programmed&&wasPointerLocked&&isPlaying()&&!isTouch){
      // Escape is an intentional release. Don't re-lock on subsequent movement.
      escHintVisible=true;restoreCamera=false;
    }
    wasPointerLocked=false;
    if(!programmed)resetInput();
    if(programmed&&restoreCamera&&mouseAvailable())returnToGame();
  }
  syncPointerUi();
});
document.addEventListener('pointerlockerror',lockRejected);
document.addEventListener('mousedown',event=>{
  if(event.button!==0)return;
  if(document.pointerLockElement===world){
    if(unlockPending||archiveLightboxOpen||freeCursor)return;
    if(modal==='handling'){event.preventDefault();return;}
    if(modal==='shutter'){event.preventDefault();$('panel').querySelector('.take-button')?.click();return;}
    if(mode==='chapter'||mode==='closing'){event.preventDefault();$('cinema').querySelector('.chapterPage')?.click();return;}
    if(modal==='photo-preview'){event.preventDefault();modalClose(true);return;}
    if(modal==='dialogue'&&!archiveLightboxOpen&&conversation&&conversation.index<conversation.lines.length){
      event.preventDefault();dialogNext();
    }
  }
});
world.addEventListener('pointerdown',event=>{
  if(event.button!==0||modal||(!isPlaying()&&!['rail','car','ending'].includes(mode)))return;
  if(event.pointerType==='touch'&&!touchedScene){touchedScene=true;applyTouch();}
  if(event.pointerType==='mouse'&&!isTouch&&isPlaying()&&document.pointerLockElement!==world&&world.requestPointerLock){
    autoRelock=true;lockPointer(true);
  }
  // A captured pointer and Pointer Lock are mutually exclusive. Mouse fallback
  // dragging already listens on document. Only capture touch/pen streams.
  if(document.pointerLockElement===world)return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY};
  if(event.pointerType!=='mouse')world.setPointerCapture?.(event.pointerId);
});
document.addEventListener('pointermove',event=>{
  if(modal)return;
  if(document.pointerLockElement===world&&isPlaying()){
    turn(event.movementX*.00225,-event.movementY*.00225);return;
  }
  if(drag?.id!==event.pointerId)return;
  turn((event.clientX-drag.x)*.0042,-(event.clientY-drag.y)*.004);
  drag.x=event.clientX;drag.y=event.clientY;
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(name,event=>{if(drag?.id===event.pointerId)drag=null;});
const stick=$('stick');
function updateStick(event){
  const box=stick.getBoundingClientRect();
  const x=event.clientX-box.left-box.width/2,y=event.clientY-box.top-box.height/2;
  const r=Math.max(33,Math.hypot(x,y));stickAxis.x=x/r;stickAxis.y=y/r;
  stick.firstElementChild.style.transform=`translate(${stickAxis.x*31}px,${stickAxis.y*31}px)`;
}
stick.addEventListener('pointerdown',event=>{if(!isPlaying()||touchStick!==null)return;touchStick=event.pointerId;stick.setPointerCapture(event.pointerId);updateStick(event);event.preventDefault();});
stick.addEventListener('pointermove',event=>{if(event.pointerId===touchStick)updateStick(event);});
for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,event=>{if(event.pointerId===touchStick)resetStick();});
touchScreen.addEventListener?.('change',applyTouch);

$('hud-book').addEventListener('click',()=>journal());$('hud-map').addEventListener('click',sceneMap);$('hud-pause').addEventListener('click',pause);
$('minimap-button').addEventListener('click',sceneMap);
$('interaction').addEventListener('click',use);$('touch-use').addEventListener('click',use);
$('touch-photo').addEventListener('click',freePhoto);
$('vessel-open').addEventListener('click',()=>openVessel(2018));$('stand-seat').addEventListener('click',standFromTable);
$('title-controls').addEventListener('click',()=>openControlsGuide());
$('title-settings').addEventListener('click',Settings);
$('start').addEventListener('click',startNew);$('resume').addEventListener('click',resume);
// Treat a running context being suspended separately from initialisation failure.
// A 2D page never loses its controls, voice or save because the GPU went away.
let lostGraphics=false,pausedRenderer=null;
const albumModes=new Set(['album','epilogue','closing','credits','ending','easter']);
function savedFinale(){return ['album','epilogue','closing','credits','finished'].includes(game.segment)}
function parkFamilyScene(){
  $('scene-recovery')?.remove();
  if(!sceneView)return;
  ProcessionBand.stop();resetShot();
  unloadView(sceneView);sceneView=null;
  renderer?.park?.();
  ink.clearRect(0,0,drawWidth,drawHeight);
}
function finalRenderer(){
  $('scene-recovery')?.remove();
  if(!renderer||(lostGraphics&&renderer.isThree)){
    parkFamilyScene();
    const fallback=createCanvasRenderer(true);
    if(fallback){pausedRenderer=renderer;renderer=fallback;resize()}
  }else if(!lostGraphics&&pausedRenderer){
    parkFamilyScene();renderer.surface.remove();renderer=pausedRenderer;pausedRenderer=null;resize();
  }
}
function warnIfInterrupted(){
  if(!lostGraphics||!renderer?.isThree||albumModes.has(mode)||modal==='journal'||
    (['title','chapter'].includes(mode)&&savedFinale()))return false;
  if($('scene-recovery'))return true;
  resetInput();unlockPointer();
  const box=el('div',undefined,'scene-recovery');box.id='scene-recovery';box.setAttribute('role','alert');
  box.append(el('p',hintCopy('3D 畫面暫時中斷，正在等候瀏覽器恢復。','3D 画面暂时中断，正在等候浏览器恢复。','3D rendering was interrupted. Waiting for your browser to restore it.')),
   btn(hintCopy('重新載入遊戲','重新加载游戏','Reload game'),()=>location.reload(),'primary'));
  document.body.append(box);return true;
}
world.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  if(!renderer?.isThree&&!pausedRenderer)return;
  lostGraphics=true;
  if(mode!=='title'&&game.profile)save();
  if(['closing','easter','ending'].includes(mode)){
    const shot=easterState?.shot;
    if(mode!=='closing')finalRenderer();
    if(mode==='closing')paintReturn([0,1,2,game.closingReply?3:2,4][game.closingPage]??0);
    if(mode==='easter'&&easterState)switchEasterShot(shot===4?3:shot);
    if(mode==='ending')setView({zone:'rail',style:'train',year:2024,spawn:[.88,.71,.85,-.04,1.48]});
  }
  warnIfInterrupted();
});
world.addEventListener('webglcontextrestored',()=>{
  lostGraphics=false;$('scene-recovery')?.remove();
  if(pausedRenderer||!renderer?.isThree||['album','epilogue','credits'].includes(mode))return;
  renderer.webgl.shadowMap.needsUpdate=true;resize();
  if(vesselRoom)vesselRoom.dirty=true;
  else if(sceneView)drawScene();
});


let lastFrame=0;
let lastTag=0,lastPaintTime=0,wasModal='',wasMode='',lastSurface='';

function loop(timestamp){
  requestAnimationFrame(loop);
  if(document.hidden){lastFrame=timestamp;return;}
  if(lostGraphics&&renderer?.isThree&&mode==='title'&&savedFinale()){lastFrame=timestamp;return;}
  if(lostGraphics&&warnIfInterrupted()){lastFrame=timestamp;return;}
  if(mode==='credits'){lastFrame=timestamp;drawCredits(timestamp);syncScore();return;}
  if(mode==='closing'||mode==='epilogue'||modal==='journal'){lastFrame=timestamp;syncScore();return;}
  paceFrame(timestamp-(lastFrame||timestamp));
  const dt=Math.min(.05,(timestamp-(lastFrame||timestamp))/1000);
  lastFrame=timestamp;
  tickHands(timestamp);
  ProcessionBand.update();
  if(vesselRoom){syncScore();vesselRoom.tourTick?.(timestamp);renderVessel();return;}
  if(!modal){visualTime+=dt;}
  if(mode==='title'){
    if(!settings.reduced)titleClock+=dt;
    const portrait=drawWidth/drawHeight<=.8;
    camera.yaw=(portrait?.685:Math.max(.175,.68-Math.atan(.235*drawWidth/drawHeight)))+Math.sin(titleClock*.27)*.018;
    camera.x=-11.2+Math.sin(titleClock*.25)*.55;
    camera.pitch=portrait?.063:.115;
  }
  if(isPlaying()){
    if(!hudTourActive){movePlayer(dt);ritualLoop(dt);processionSound();}
    if(sceneView?.windowClosed&&sceneView.windowAnim<1){
      sceneView.windowAnim=Math.min(1,sceneView.windowAnim+dt*1.65);
      const k=sceneView.windowAnim*sceneView.windowAnim*(3-2*sceneView.windowAnim);
      if(sceneView.props?.winL)sceneView.props.winL.x=lerp(-0.92,-0.24,k);
      if(sceneView.props?.winR)sceneView.props.winR.x=lerp(1.72,1.04,k);
    }
    if(timestamp-lastTag>70){alignTags();updateNavigation();$('crosshair')?.classList.toggle('hot',!!activeTarget);lastTag=timestamp;}
  }
  if(mode==='approach'&&!settings.reduced){const t=clamp((timestamp-approachStart)/approachDuration,0,1);const k=t*t*(3-2*t);camera.x=lerp(-6,.4,k);camera.z=lerp(-27,-3,k);camera.y=lerp(12,2,k);aimAt(0,3.2,11);}
  syncScore();
  if(mode==='easter'){drawEasterEgg(timestamp);}
  if(['intro','chapter','map','album','memorial'].includes(mode))return;
  // Text and overlay updates stay responsive when the background is still.
  const sizeKey=world.width+'x'+world.height,still=!handMotion&&!transitioning&&!gesture&&!activeShot;
  const idle=still&&(mode==='title'||['settings','pause','controls','sources','journal'].includes(modal));
  const period=idle?(settings.reduced?700:33):still&&modal==='dialogue'?32:0;
  if(period&&wasMode===mode&&wasModal===modal&&lastSurface===sizeKey&&timestamp-lastPaintTime<period-1)return;
  wasMode=mode;wasModal=modal;lastPaintTime=timestamp;lastSurface=sizeKey;
  drawScene();
}
function setBootProgress(pct,label){window.GameLoading?.phase(pct,label)}
function nextFrame(){return new Promise(r=>requestAnimationFrame(()=>r()));}
const previewFromDisk=location.protocol==='file:'&&new URLSearchParams(location.search).get('mv')==='1';
async function bootGame(){
  clientHint();
  const directYear=testYear?0:Number(new URL(location.href).searchParams.get('tour'));
  if(![2018,2021,2024].includes(directYear)){
    await Promise.race([window.GameLoading?.first,new Promise(ok=>setTimeout(ok,2000))]);
    if(!previewFromDisk)preloadOpening()
  }
  if(!previewFromDisk)prepareCue([2018,2021,2024].includes(directYear)?'tide':({2021:'still',2024:'gale'})[testYear]||'launch',true);
  setBootProgress(45,'準備環境與儲存設定…');
  if(document.readyState==='loading'){
    await new Promise(r=>document.addEventListener('DOMContentLoaded',r,{once:true}));
  }
  await nextFrame();
  applySettings();
  setBootProgress(51,'初始化 3D 繪圖引擎…');
  await nextFrame();
  resize();
  setBootProgress(62,'建構東港王船與首頁場景…');
  await nextFrame();
  await nextFrame();
  if(testYear&&renderer){
    $('title').hidden=true;cardYear=testYear;mode='chapter'
  }else toTitle();
  await nextFrame();
  soundInit();
  setBootProgress(81,'載入字體與視覺素材…');
  await nextFrame();
  const titleImgs=[...document.querySelectorAll('#title img')];
  const imgWaits=titleImgs.map(im=>im.decode?im.decode().catch(()=>{}):Promise.resolve());
  const fontWait=document.fonts?.ready?Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,500))]):Promise.resolve();
  await Promise.all([fontWait,...imgWaits]);
  const showYear=directYear;
  if([2018,2021,2024].includes(showYear)&&renderer){
    setBootProgress(88,'準備王船展間…');
    await nextFrame();
    openVessel(showYear);
    const tour=$('panel').querySelector('.tour-button');
    tour?.click();
    if((settings.music||settings.cast)&&(!audioCtx||audioCtx.state!=='running')){
      const sound=btn('開啟聲音',()=>{soundInit();sound.remove()},'small tour-sound');
      $('panel').append(sound);
      audioCtx?.addEventListener('statechange',()=>{if(audioCtx.state==='running')sound.remove()},{once:true})
    }
  }
  setBootProgress(92,'繪製首幀畫面…');
  if(!testYear||!renderer)drawScene();
  await nextFrame();
  await window.GameLoading?.finish();
  requestAnimationFrame(loop);
  await new Promise(r=>setTimeout(r,220));
  const loader=$('boot-loader');
  if(loader){loader.classList.add('ready');setTimeout(()=>loader.remove(),500);}
  if(testYear&&renderer){
    // No title, profile form or tutorial. Start with the selected year's actual prologue.
    const index=STARTS[testYear];
    game.index=index;
    chapterFilm(testYear,testYear===2018?openingMessage:()=>{
      game.viewed.push(story[index].id+':card');openScene(index,true)
    })
  }
}

/* === 版本號與更新日誌模組 === */
(function initVersionAndChangelog(){
  const GAME_VERSION = '2026/12/20';

  const CHANGELOG_DATA = [
    {
      date: '2026/11/11',
      items: [
        '確立以 2018、2021、2024 三屆迎王為遊戲時間軸。'
      ]
    },
    {
      date: '2026/11/12',
      items: [
        '規劃玩家從臺北前往東港、經林邊車站抵達祭典現場的旅程。',
        '設定阿公、姑姑與地方人物，串起三個年份的連續故事。'
      ]
    },
    {
      date: '2026/11/13',
      items: [
        '規劃第一人稱探索、人物對話、任務引導與拍照紀錄。',
        '整理住家、車站、街道、王船與海邊等主要場景。'
      ]
    },
    {
      date: '2026/11/14',
      items: [
        '建立三個年份的劇情與場景切換流程。',
        '製作人物、王船、建築物及遊戲介面的初步版本。'
      ]
    },
    {
      date: '2026/11/15',
      items: [
        '完成 2018 → 2021 → 2024 的故事線。',
        '完成人物、王船與建築物的基礎建模。',
        '加入基礎遊戲介面及互動操作。',
        '使用裝置語音技術播放列車廣播。',
        '修正錯誤'
      ]
    },
    {
      date: '2026/11/16',
      items: [
        '調整場景探索、人物互動與任務推進的銜接。',
        '加入目標提示，協助玩家辨認下一步的位置與人物。',
        '修正錯誤'
      ]
    },
    {
      date: '2026/11/17',
      items: [
        '豐富住家、街道及祭典現場的場景配置。',
        '調整角色站位、互動距離與合照呈現。',
        '修正錯誤'
      ]
    },
    {
      date: '2026/11/18',
      items: [
        '優化阿公坐姿、手勢、住家家具、車輛及林邊車站辨識度。',
        '加入玩家姓名與性別設定，讓合照中的主角外觀對應選擇。',
        '製作臺灣地圖至林邊車站的穿梭過場，並加入阿公語音留言素材。',
        '擴充手機訊息、電視新聞、疫情與颱風相關情節。',
        '加入相冊、家祭與結尾謝幕等敘事畫面。'
      ]
    },
    {
      date: '2026/11/19',
      items: [
        '修順 2018、2021、2024 的人物台詞與場景動線。',
        '更新任務提示、小地圖、電影式對話框、拍照介面與場景淡入淡出。',
        '加入音樂、音效、環境音的獨立音量調整。',
        '調整車窗外樹木移動、王船燃燒效果與前景人物遮擋。',
        '優化相冊及謝幕音樂的情緒變化。',
        '修正錯誤'
      ]
    },
    {
      date: '2026/11/20',
      items: [
        '調整介面的暖墨、檜木與香火金配色。',
        '修正部分深藍底色與對話框邊框，使畫面風格一致。',
        '調整拍立得相框內的照片比例，減少左右黑邊。'
      ]
    },
    {
      date: '2026/11/21',
      items: [
        '在相冊與謝幕之間加入黑底白字的故事結尾。',
        '以阿公的留言呼應開場，讓阿公離開後的日常與主角的改變有完整收束。'
      ]
    },
    {
      date: '2026/11/22',
      items: [
        '檢查對話推進、拍照、相冊、場景轉換與音量設定。',
        '調整容易讓玩家不清楚下一步的提示文字。',
        '畫面優化，新增光影',
        '修正錯誤'
      ]
    },
    {
      date: '2026/11/25',
      items: [
        '新增 12 片王船拼圖、人物心聲與生活對話。',
        '擴增沿街走動的人潮，更新家中人物、座椅、晨光與電視節目。'
      ]
    },
    {
      date: '2026/12/01',
      items: [
        '優化整體劇情與角色互動細節。',
        '新增王船展間角色解說與實景照片補充。',
        '提升行動裝置與各裝置瀏覽操作體驗。',
        '精緻化升級畫面呈現與場景細節，並修正已知問題。'
      ]
    },
    {
      date: '2026/12/15',
      items: [
        '依三科實船照片重繪船眼、雙龍前鏡和舷畫，補上船楣、儀仗和分節帆。',
        '展間新增前鏡、舷畫視角。轉到喜歡的角度再換年份，能直接比對細節。',
        '調整中文分行、畫質選項與海邊、街道的聲音。',
        '加入王船自動巡覽、三段配樂、全螢幕與離線下載。',
        '調整海面、天空、牌樓、街道與室內材質，改善人群繪製效率。',
        '音樂、實景照片與南下影片分開載入。'
      ]
    },
    {
      date: '2026/12/16',
      items: [
        '更新主選單與操作說明，加入故事虛構聲明。',
        '優化載入邏輯。',
        '2024 年新增有細雨、雨傘與雨衣。',
        '優化家庭相冊可雙頁翻閱。',
        '提升衣服布紋、街屋細節。',
        '介面UI更新。',
        '正式命名遊戲名稱：火照歸港。'
      ]
    },
    {
      date: '2026/12/17',
      items: [
        '調整 2021 年自拍與戴口罩的順序，更新口罩、家祭照片和片尾回家鏡頭。',
        '修正對話、選項、物件動作和拍照後的滑鼠視角控制。',
        '新增片尾曲《星光守護》動畫與同步歌詞。通關後可在主選單重看謝幕 MV。',
        '修正已知問題。',
        '優化裝置體驗。'
      ]
    },
    {date:'2026/12/19',items:[
      '加入角色配音、章節旁白和王船展間導覽，依配音劇本更新字幕。',
      '遷船隊伍加入彭致惟的北管〈千秋歲〉，樂聲隨你與嗩吶手的距離改變。',
      '設定新增「人物音效」。切換台詞時，未播完的聲音會短暫淡出。',
      '片尾彩蛋的字幕與運鏡跟隨錄音自動播放。'
    ]},
    {date:'2026/12/20',items:[
      hintCopy('轉場時響起新鈴音。送王時鞭炮聲更輕，觀眾會從封鎖線外分批散場。','转场时响起新铃音。送王时鞭炮声更轻，观众会从封锁线外分批散场。','A new chime sounds as the scene fades. Firecrackers are quieter, and spectators leave in groups outside the cordon.'),
      hintCopy('以程式重新合成八種音效，在遊戲中走到下一個地點時加入轉場音。','用程序重新合成八种音效，在游戏中走到下一个地点时加入转场音。','Synthesized eight new sounds, including a new cue when moving between locations during play.'),
      hintCopy('更新按鈕、選項、訊息和拼圖的提示音，輕點換句時音效更短、更輕。','更新按钮、选项、消息和拼图的提示音，轻点换句时音效更短、更轻。','New sounds for buttons, choices, messages and puzzles. Dialogue now advances with a softer, shorter cue.'),
      hintCopy('修正回程與謝幕銜接，更新載入人物介紹與手機首頁提示。','修正回程与谢幕衔接，更新载入人物介绍与手机首页提示。','Improved the transition to the credits, loading cards and mobile title screen.'),
      hintCopy('重製互動與祭典音效，加入拼圖通關樂，調高太空彩蛋配樂。','重制互动与祭典音效，加入拼图通关乐，调高太空彩蛋配乐。','New interface and festival sounds, a puzzle fanfare and louder music in the space epilogue.'),
      '新增簡體中文與英文，調整配音字幕、對話鏡頭和年份音訊預載。',
      '重製彩蛋運鏡、調整北管與謝幕歌詞，簡化手機拼圖提示。',
      hintCopy('和阿公、姑姑一起看手機照片，角色名稱加上陰影。','和阿公、姑姑一起看手机照片，角色名称加上阴影。','Share the phone with Grandpa and Auntie. Improved name contrast.'),
      hintCopy('三幅王船拼圖逐片揭曉，拼好後再翻頁留言。','三幅王船拼图逐片揭晓，拼好后再翻页留言。','Reveal one of three boat pictures, then turn the page to leave a note.')
    ]}
  ];

  const verBtn = $('version-btn');
  const logModal = $('changelog-modal');
  const logBody = $('changelog-body');
  const logSortBtn = $('changelog-sort-btn');
  const logCloseBtn = $('changelog-close-btn');

  if (!verBtn || !logModal) return;

  let newestFirst = true;

  function renderChangelog() {
    const list = newestFirst ? [...CHANGELOG_DATA].reverse() : [...CHANGELOG_DATA];
    const latestDate = CHANGELOG_DATA[CHANGELOG_DATA.length - 1].date;
    const container = document.createElement('div');
    container.className = 'dg-log-list';
    list.forEach(entry => {
      const card = document.createElement('article');
      card.className = 'dg-log-entry' + (entry.date === latestDate ? ' is-latest' : '');
      const h3 = document.createElement('h3');
      h3.className = 'dg-log-date';
      h3.textContent = entry.date + '｜';
      if (entry.date === latestDate) {
        const tag = document.createElement('span');
        tag.className = 'dg-log-badge';
        tag.textContent = '最新';
        h3.appendChild(tag);
      }
      const ul = document.createElement('ul');
      ul.className = 'dg-log-items';
      entry.items.forEach(text => {
        const li = document.createElement('li');
        li.textContent = text;
        ul.appendChild(li);
      });
      card.appendChild(h3);
      card.appendChild(ul);
      container.appendChild(card);
    });
    logBody.replaceChildren(container);
    logSortBtn.textContent = newestFirst ? '由新到舊' : '由舊到新';
  }

  function openChangelog() {
    renderChangelog();
    logModal.hidden = false;
    logBody.scrollTop = 0;
    logCloseBtn.focus();
  }

  function closeChangelog() {
    logModal.hidden = true;
    if (verBtn && !verBtn.hidden) verBtn.focus();
  }

  verBtn.addEventListener('click', openChangelog);
  logCloseBtn.addEventListener('click', closeChangelog);
  logSortBtn.addEventListener('click', () => {
    newestFirst = !newestFirst;
    renderChangelog();
  });
  logModal.addEventListener('click', e => {
    if (e.target === logModal) closeChangelog();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!logModal.hidden) {
      e.preventDefault();
      closeChangelog();
    }
  });
})();

// Balance measured lines using the player's actual font. Keep explicit pauses.
function setupReading(){
  const match='.dialog-text,.chapterPage p,.filmCaption p,.filmCaption h2,.journeyCaption p,.cinema-bottom p,.vessel-speech-text,.archiveBody p,.paperpage p,.album-print p,.voiceCaption p,.dialog-choice>span:last-child,.chatTheirs,.chatMine,.tour-box p,.study-note p';
  const brush=document.createElement('canvas').getContext('2d');
  const breaker=typeof Intl.Segmenter==='function'?new Intl.Segmenter('zh-Hant',{granularity:'word'}):null;
  const seen=new WeakMap();
  function lines(text,avail,style){
    if(!text)return [''];
    const seq=Array.from(text),n=seq.length;
    brush.font=style.fontStyle+' '+style.fontWeight+' '+style.fontSize+' '+style.fontFamily;
    const em=parseFloat(style.fontSize),tracking=parseFloat(style.letterSpacing)||0;
    const lens=[0],boundary=new Set([0,n]),hard=new Set();
    for(let i=0;i<n;i++)lens.push(lens[i]+brush.measureText(seq[i]).width+tracking);
    if(lens[n]<avail-1)return [text];
    if(breaker)for(const a of breaker.segment(text))boundary.add(Array.from(text.slice(0,a.index)).length);
    const protectedTerms=/\d{4}\s*年(?:\s*\d+\s*月(?:\s*\d+\s*日)?)?|\d+\s*(?:天|歲|個人|支|張|次|面|年|月|日|點)|[A-Za-z0-9]+|東港迎王|東隆宮|林邊車站|林邊站|鎮海公園|前鏡|後鏡|船楣|船舷|綠龍|青灰色|舷板|舷畫|開光|龍鱗|畫格|桅桿|龍目|王船廠|大千歲|五王厝|水手爺|大公厝|船眼|王船|阿公|姑姑|飯湯|手機|山陀兒|林予安|戊戌正科|辛丑正科|甲辰正科|……|——/gu;
    for(const m of text.matchAll(protectedTerms)){
      const start=Array.from(text.slice(0,m.index)).length;
      if(brush.measureText(m[0]).width>avail*.9)continue;
      for(let x=1;x<Array.from(m[0]).length;x++)hard.add(start+x)
    }
    const cap=avail-Math.max(1,em*.12),cost=Array(n+1).fill(Infinity),prev=Array(n+1);
    cost[0]=0;
    for(let j=1;j<=n;j++){
      if(j<n&&(hard.has(j)||/[「『《（【〈〔“]/u.test(seq[j-1])||/[，。！？、：；）》」』】〉〕…～．,.!?%”\s]/u.test(seq[j])))continue;
      for(let i=j-1;i>=0;i--){
        const w=lens[j]-lens[i];if(w>cap)break;
        if(!isFinite(cost[i]))continue;
        const frac=w/cap;
        let v=cost[i]+9+28*(1-frac)**2;
        if(j<n){
          if(/[。！？；」』]/u.test(seq[j-1]))v-=2.8;
          else if(/[，、：]/u.test(seq[j-1]))v-=1.95;
          else if(!boundary.has(j))v+=2.35;
          if(/[的和與在就把也又但才從給要是有到著讓跟]/u.test(seq[j-1]))v+=1.4;
          if(/[的了著嗎吧喔啦耶呢啊]/u.test(seq[j]))v+=1.8
        }
        if(j-i<4&&n>=7)v+=20;
        if(v<cost[j]){cost[j]=v;prev[j]=i}
      }
    }
    if(!Number.isFinite(cost[n]))return [text];
    const out=[];
    for(let j=n;j>0;j=prev[j])out.unshift(seq.slice(prev[j],j).join(''));
    return out
  }
  function fit(e){
    if(!e.isConnected||!e.clientWidth||HarborText.lang==='en'||e.closest('[hidden]'))return;
    if(e.children.length&&!e.firstElementChild?.classList.contains('readLine'))return;
    const old=seen.get(e),style=getComputedStyle(e),width=e.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
    if(width<90)return;
    const src=old&&e.firstElementChild?.classList.contains('readLine')?old.src:e.textContent;
    if(!src||src.length>420)return;
    const signature=[width,style.fontSize,style.letterSpacing,src].join('|');
    if(old?.signature===signature&&e.firstElementChild?.classList.contains('readLine'))return;
    endReveal(e);
    const chunks=src.split('\n').flatMap(t=>lines(t,width,style));
    if(chunks.length===1&&!e.children.length)return;
    seen.set(e,{src,signature});
    e.replaceChildren(...chunks.map(row=>{const span=document.createElement('span');span.className='readLine';span.textContent=row;return span}))
  }
  window.balanceStudy=fit;
  const update=()=>document.querySelectorAll(match).forEach(fit);
  const observer=new MutationObserver(records=>{
    const q=new Set();
    for(const r of records){
      if(r.target.matches?.(match)&&!r.target.firstElementChild?.classList.contains('readLine'))q.add(r.target);
      for(const el of r.addedNodes){
        if(el.nodeType!==1||el.classList.contains('readLine'))continue;
        if(el.matches(match))q.add(el);
        el.querySelectorAll(match).forEach(t=>q.add(t))
      }
    }
    q.forEach(fit)
  });
  for(const id of ['panel','cinema','hud-tour'])observer.observe($(id),{childList:true,subtree:true});
  addEventListener('resize',update);
  document.fonts?.ready?.then(update)
}
setupReading();

for(const event of ['pointerdown','keydown','touchstart'])document.addEventListener(event,()=>{if(!audioCtx||audioCtx.state!=='running')soundInit()},{passive:true});
bootGame().catch(err=>{console.error(err);describeFailure()});
