"use strict";
// Only install an offline copy on request. Check existing installations at startup.
const canOffline=!!window.FireportUpdates?.supported;
const gameUpdate=(()=>{
 const api=window.FireportUpdates;
 const build=document.querySelector('meta[name="fireport-build"]')?.content||'legacy';
 const tx=(tw,cn,en)=>document.documentElement.lang==='en'?en:document.documentElement.lang==='zh-Hans'?cn:tw;
 let current=null,pending='',busy='',message='',lastCheck=0;
 // Only the running page knows whether the player is at the menu.
 const retryKey='fireport:auto:'+new URL('./',location.href).pathname;
 let quietUntil=0,homeSince=null,notified=false,leaving=false,auto=false;
 const touches=new Set();
 const quiet=()=>{quietUntil=performance.now()+1500};
 function safeMenu(){
  return !document.hidden&&mode==='title'&&!modal&&!vesselRoom&&!transitioning&&!fadeBusy&&!lostGraphics&&
   !$('title').hidden&&!$('boot-loader')&&$('overlay').hidden&&$('cinema').hidden&&
   $('changelog-modal').hidden&&$('archive-lightbox').hidden&&!document.querySelector('dialog[open]')&&
   !document.activeElement?.matches('input,textarea,select,[contenteditable="true"]')&&
   !touches.size&&!busy;
 }
 function tick(){
  if(!pending||leaving)return;
  if(!safeMenu()){
   homeSince=null;
   if(auto&&!notified&&mode==='play'&&!modal&&!transitioning&&!fadeBusy&&$('toast').hidden){
    notified=true;
    showToast(tx('新版已就緒，回首頁後會自動更新。','新版已就绪，回首页后会自动更新。','Update ready. It will load at the main menu.'));
   }
   return;
  }
  if(!auto)return;
  const now=performance.now();
  if(homeSince===null)homeSince=now;
  if(now-homeSince<1800||now<quietUntil)return;
  // Preserve the original launch URL and avoid repeated refreshes on a stale response.
  try{sessionStorage.setItem(retryKey,pending)}catch{auto=false;show();return}
  leaving=true;
  location.reload();
 }
 function queue(version){
  if(pending===version)return;
  pending=version;homeSince=null;notified=false;
  try{auto=sessionStorage.getItem(retryKey)!==version}catch{auto=false}
 }
 try{if(sessionStorage.getItem(retryKey)===build)sessionStorage.removeItem(retryKey)}catch{}
 function show(){
  const apply=document.getElementById('apply-update');
  if(apply){
   apply.hidden=!pending;
   apply.textContent=auto?tx('新版已就緒，即將自動更新','新版已就绪，即将自动更新','Update ready · Reloading soon'):tx('新版已就緒，點此重新載入','新版已就绪，点此重新加载','Update ready · Reload');
   apply.onclick=()=>api.enter(pending);
  }
  const b=document.getElementById('cache-game'),update=document.getElementById('check-game'),hint=document.getElementById('cache-hint');
  if(!b||!hint||!update)return;
  const complete=current?.missing?.length===0;
  const some=current&&current.missing.length<current.total;
  b.textContent=busy==='copy'?tx('正在預載…','正在预载…','Downloading…'):
   complete?tx('已完成預載','已完成预载','Downloaded'):some?tx('補齊預載檔案','补齐预载文件','Resume download'):tx('預載所有內容','预载所有内容','Download all');
  b.disabled=!!busy||complete||!!pending;
  update.disabled=!!busy;
  update.textContent=pending?tx('重新載入新版','重新加载新版','Reload update'):
   busy==='check'?tx('檢查中…','检查中…','Checking…'):tx('檢查更新','检查更新','Check for updates');
  const status=pending?tx('新版已就緒。重新載入會離開目前畫面。','新版已就绪。重新加载会离开当前画面。','An update is ready. Reloading leaves the current screen.'):
   message||(!navigator.onLine?tx('目前離線，連線後可再檢查。','当前离线，联网后可再检查。','Offline. Check again when connected.'):
   complete?tx('已可離線遊玩。','已可离线游玩。','Ready to play offline.'):
   tx('預載會將遊戲、配音和影片儲存在這個瀏覽器。','预载会将游戏、配音和视频保存在这个浏览器。','Download the game, voices and films to this browser.'));
  hint.textContent=status+(current&&!busy&&!complete&&!pending?'　'+(current.total-current.missing.length)+' / '+current.total:'');
 }
 function record(state){
  if(!state?.version)return;
  if(state.version!==build){
   if(!/^\d{8}-\d+$/.test(state.version)||state.coreReady===false)return;
   if(state.onlineOnly){pending=state.version;auto=false}
   else if(state.coreReady===true&&navigator.serviceWorker.controller)queue(state.version);
   else {pending=state.version;auto=false}
  }
  else if(!state.onlineOnly)current=state;
  show();
 }
 async function inspect(){
  try{const r=await api.registration();if(r?.active?.state==='activated')record(await api.ask(r.active))}catch{}
  show();
 }
 async function check(manual=false){
  if(busy||pending)return;
  busy='check';lastCheck=Date.now();message='';show();
  try{
   if(!manual&&!await api.registration())return;
   if(!navigator.onLine){await inspect();return}
   record(await api.check());
   if(manual)message=tx('目前是最新版本。','当前是最新版本。','You have the latest version.');
  }catch{
   await inspect();
   message=tx('無法確認新版，請稍後重試。','无法确认新版，请稍后重试。','Update check failed. Try again later.');
  }finally{busy='';show()}
 }
 async function preload(){
  if(busy||pending)return;
  busy='copy';message=tx('準備下載，請保持畫面開啟。','准备下载，请保持页面打开。','Keep this screen open while downloading.');show();
  try{
   const state=await api.check(true);
   record(state);
   if(pending)return;
   const result=await api.ask(state.worker,'dg-preload');
   record(result);
   message=result.missing.length?tx('部分檔案未下載，可稍後補齊。','部分文件未下载，可稍后补齐。','Some files are missing. Resume later.')+' '+result.missing.slice(0,3).map(p=>p.split('/').pop()).join('、'):'';
  }catch{
   await inspect();
   message=tx('未完成下載。請確認連線、可用空間後再試。','未完成下载。请确认连接、可用空间后再试。','Download incomplete. Check your connection and storage.');
  }finally{busy='';show()}
 }
 if(canOffline){
  document.addEventListener('pointerdown',e=>{touches.add(e.pointerId);quiet()},true);
  for(const ev of ['pointerup','pointercancel'])document.addEventListener(ev,e=>{touches.delete(e.pointerId);quiet()},true);
  document.addEventListener('keydown',quiet,true);
  addEventListener('blur',()=>{touches.clear();homeSince=null});
  document.addEventListener('visibilitychange',()=>{touches.clear();homeSince=null;quiet()});
  navigator.serviceWorker.addEventListener('message',e=>{
   if(e.data?.type==='dg-activated'&&e.source===navigator.serviceWorker.controller){
    api.ask(e.source).then(record).catch(()=>{});return;
   }
   if(busy!=='copy'||e.data?.type!=='dg-copy')return;
   message=tx('正在儲存遊戲檔案','正在保存游戏文件','Saving game files')+'　'+e.data.count+' / '+e.data.total;show();
  });
  navigator.serviceWorker.addEventListener('controllerchange',inspect);
  addEventListener('online',()=>check());
  addEventListener('pageshow',e=>{if(e.persisted)check()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastCheck>60000)check()});
  check();
 }
 return {inspect,preload,show,tick,manual(){
  if(!pending)return check(true);
  if(!document.getElementById('title')?.hidden||confirm(tx('要離開目前畫面並載入新版嗎？尚未儲存的進度可能會遺失。','要离开当前画面并加载新版吗？尚未保存的进度可能丢失。','Reload now? Unsaved progress may be lost.')))api.enter(pending);
 }};
})();
const hasFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
const fullAvailable=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
function fullscreenText(){
 document.querySelectorAll('.fullscreen-label').forEach(b=>{
  b.textContent=hasFull()?'離開全螢幕':'全螢幕';b.setAttribute('aria-pressed',hasFull())
 });
}
async function setFullscreen(){
 try{
  if(hasFull())await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else {const el=document.documentElement;await (el.requestFullscreen||el.webkitRequestFullscreen).call(el)}
 }catch{showToast('請用瀏覽器選單切換全螢幕。')}
 fullscreenText()
}
for(const name of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(name,fullscreenText);
function screenSettings(panel){
 if(!fullAvailable&&!canOffline)return;
 const row=el('div',undefined,'view-options');
 if(fullAvailable)row.append(btn('全螢幕',setFullscreen,'small fullscreen-label'));
 if(canOffline){
  const b=btn('預載所有內容',gameUpdate.preload,'small');b.id='cache-game';
  const update=btn('檢查更新',gameUpdate.manual,'small');update.id='check-game';
  b.dataset.verbatim=update.dataset.verbatim='1';row.append(b,update);
  const info=el('p','','smallnote');info.id='cache-hint';info.setAttribute('aria-live','polite');
  info.dataset.verbatim='1';row.append(info)
 }
 panel.append(row);fullscreenText();gameUpdate.show();if(canOffline)gameUpdate.inspect()
}
function describeFailure(){
 const label=document.getElementById('boot-status');
 if(!label||document.querySelector('#boot-loader.ready'))return;
 label.textContent='檔案載入失敗，請確認網路後再試。';
 if(!document.querySelector('#reload-game')){
  const retry=document.createElement('button');retry.id='reload-game';retry.textContent='重新載入';retry.onclick=()=>location.reload();label.parentElement.after(retry)
 }
}

function clientHint(){
 const nav=document.querySelector('#title .home-links');
 if(nav&&(mobileDevice||touchScreen.matches)){
   const tip=el('p',undefined,'desktop-tip');
   tip.dataset.verbatim='1';
   tip.textContent=hintCopy('使用電腦遊玩，體驗更佳','使用电脑游玩，体验更佳','Best played on a computer');
   nav.prepend(tip);
 }
 if(!fullAvailable)return;
 const button=btn('全螢幕',setFullscreen,'fullscreen-label');
 button.id='go-wide';button.title='切換全螢幕';
 document.querySelector('#title').append(button);fullscreenText()
}
function boatGestures(v,surface,zoom){
 const touches=new Map();let prior=0;
 function gap(){
  const [a,b]=touches.values();return b?Math.hypot(a[0]-b[0],a[1]-b[1]):0
 }
 surface.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;
  touches.set(e.pointerId,[e.clientX,e.clientY]);prior=gap()
 },true);
 surface.addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId))return;
  touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(touches.size>1){
   const next=gap();
   if(next>6&&prior>6)zoom(prior/next);
   prior=next;e.stopImmediatePropagation()
  }
 },true);
 for(const event of ['pointercancel','pointerup','lostpointercapture'])surface.addEventListener(event,e=>{touches.delete(e.pointerId);prior=0},true)
}

// A local catalogue, fetched only when requested. Image rights stay with each source.
let shipCatalogue;
const studyWarm=new Map();
async function warmVesselArchive(year=2024){
 try{
   if(!shipCatalogue){const response=await fetch('./assets/archive/vessels.json');if(!response.ok)return;shipCatalogue=await response.json()}
   const picks=shipCatalogue.filter(item=>Number(item.y)===Number(year)).slice(0,4);
   for(const item of picks){
     if(studyWarm.has(item.img)||navigator.connection?.saveData)continue;
     const image=new Image();image.referrerPolicy='no-referrer';image.decoding='async';image.src=item.local||item.img;studyWarm.set(item.img,image);
   }
 }catch{}
}
async function compareShip(v){
  if(document.getElementById('ship-study'))return;
  const dialog=el('dialog');dialog.id='ship-study';dialog.lang=HarborText.lang;dialog.setAttribute('aria-labelledby','study-title');
  const bar=el('div',undefined,'study-bar');
  const name=el('strong','實船照片');name.id='study-title';
  const exit=btn('回到模型',()=>dialog.close(),'small');
  const frame=el('section',undefined,'study-frame');
  const note=el('div',undefined,'study-note'),status=el('p','正在讀取圖說…','study-status');
  const heading=el('h3'),text=el('p'),credit=el('small'),badge=el('small'),row=el('div',undefined,'study-links');
  const source=link('來源文章 ↗','#'),original=link('原圖 ↗','#');
  const controls=el('div',undefined,'study-steps'),index=el('span');
  const left=btn('上一張',()=>go(-1),'small'),right=btn('下一張',()=>go(1),'small');
  controls.append(left,index,right);
  bar.append(name,exit);frame.append(status);row.append(source);
  note.append(badge,heading,text,credit,row,controls);note.hidden=true;
  dialog.append(bar,frame,note);
  let items=[],cur=0,token=0;
  function go(delta){
    if(!items.length)return;
    cur=(cur+delta+items.length)%items.length;
    const no=++token,item=items[cur],im=new Image();
    badge.textContent=v.year+'　'+vesselRecords[v.year].era+'正科　／　'+item.date;
    heading.textContent=HarborText.text(item.h);text.textContent=HarborText.text(item.d);credit.textContent=item.name;
    index.textContent=(cur+1)+' / '+items.length;original.href=item.img;source.href=item.src;
    im.alt=item.h;im.referrerPolicy='no-referrer';im.decoding='async';
    status.textContent='正在讀取原站照片…';status.hidden=false;
    frame.replaceChildren(status);note.hidden=false;
    frame.classList.remove('enlarge','preview');window.balanceStudy?.(text);
    function preview(label){
      if(no!==token||!dialog.open)return;
      frame.classList.add('preview');
      const copy=document.createElement('canvas'),src=renderer.surface||world;
      copy.width=Math.min(1024,src.width);copy.height=Math.round(copy.width*src.height/src.width);
      copy.getContext('2d').drawImage(src,0,0,copy.width,copy.height);
      copy.setAttribute('aria-label','遊戲中的王船模型');
      status.textContent=label;
      frame.replaceChildren(copy,status)
    }
    const fail=()=>preview('遊戲模型　／　原圖暫時無法載入\n可從來源文章查看照片。');
    if(!navigator.onLine&&!item.local){preview('遊戲模型　／　目前離線\n連線後即可查看實船照片。');return}
    im.onload=()=>{if(no===token&&dialog.open){frame.classList.remove('preview');frame.replaceChildren(im);im.onclick=()=>frame.classList.toggle('enlarge')}};
    frame.classList.remove('enlarge');
    im.onerror=fail;im.src=item.local||item.img;
    setTimeout(()=>{if(no===token&&status.isConnected)fail()},8500);
  }
  dialog.onkeydown=e=>{
    e.stopPropagation();
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(e.key==='ArrowRight'?1:-1)}
  };
  const refresh=()=>go(0);
  dialog.onclose=()=>{token++;removeEventListener('online',refresh);dialog.remove();if(vesselRoom===v)document.querySelector('.photoLink')?.focus()};
  document.body.append(dialog);dialog.showModal();exit.focus();
  addEventListener('online',refresh);
  try{
    if(!shipCatalogue){
      const r=await fetch('./assets/archive/vessels.json');
      if(!r.ok)throw Error();
      shipCatalogue=await r.json()
    }
    if(!dialog.open)return;
    const mark={'前鏡':'首','船眼':'眼','舷畫':'舷','艉樓':'尾','桅帆':'帆'}[v.focus]||'';
    const best={'前鏡':[7,32,9],'船眼':[34,11,12],'舷畫':[4,5,6],'艉樓':[16,17,18],'桅帆':[22,23,21]}[v.focus]?.[[2018,2021,2024].indexOf(v.year)];
    const rank=a=>a.id===best?-10:a.tag.includes(mark)?0:1;
    items=shipCatalogue.filter(i=>+i.y===v.year).sort((a,b)=>rank(a)-rank(b));
    go(0)
  }catch{status.textContent='暫時無法取得照片索引，請稍後再試。'}
}
