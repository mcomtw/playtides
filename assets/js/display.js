"use strict";
// Download only on request. No save slots, names or feedback are cached by the worker.
let offlineBusy=false,offlineText='',availableOffline=false,autoUpdateRequested=false;
const homeDir=new URL('./',location.href).href;
const canOffline=window.isSecureContext&&'serviceWorker' in navigator&&'caches' in window&&/^https?:$/.test(location.protocol);
const localPrefix='donggang:'+homeDir+':';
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
function syncCopyUI(){
 const b=document.getElementById('cache-game'),hint=document.getElementById('cache-hint');
 if(!b||!hint)return;
 b.textContent=offlineBusy?'正在預載…':availableOffline?'已完成預載':'預載所有內容';
 b.disabled=offlineBusy||availableOffline;
 hint.textContent=offlineText||(availableOffline?'預載完成。留在這個網址遊玩，斷網也能開啟。':'將遊戲、音樂與影片存於這個瀏覽器，同一網址直接遊玩。')
}
async function offlineState(){
 try{
  const reg=await navigator.serviceWorker.getRegistration(homeDir);
  const entries=(await caches.keys()).filter(n=>n.startsWith(localPrefix));
  const ready=await caches.match(new URL('ready.donggang',homeDir));
  const version=ready?await ready.text():'';
  availableOffline=!!(reg?.active&&reg.scope===homeDir&&entries.length&&version==='20261221-harbor-16');
  syncCopyUI();
  if(reg?.active&&version&&!availableOffline&&navigator.onLine&&!autoUpdateRequested&&!offlineBusy){autoUpdateRequested=true;reg.update().catch(()=>{})}
 }catch{}
}
if(canOffline)navigator.serviceWorker.addEventListener('message',e=>{
 if(!offlineBusy||e.data?.type!=='dg-copy')return;
 
 offlineText='正在儲存遊戲檔案　'+e.data.count+' / '+e.data.total;
 syncCopyUI()
});
async function cacheGame(){
 if(offlineBusy)return;
 offlineBusy=true;offlineText='準備中…';syncCopyUI();
 try{
  if(availableOffline){offlineText='遊戲檔案已存入這個瀏覽器。';return
  }else{
   const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   const worker=reg.installing||reg.waiting||reg.active;
   if(!worker)throw Error('worker');
   if(worker.state!=='activated')await new Promise((ok,fail)=>{
    const check=()=>{
     if(worker.state==='activated')ok();
     else if(worker.state==='redundant')fail(Error('incomplete'))
    };
    worker.addEventListener('statechange',check);check()
   });
   await offlineState();
   if(!availableOffline)throw Error('storage');
   offlineText=''
  }
 }catch{offlineText='未完成下載。請檢查網路和瀏覽器儲存空間後再試。'}
 finally{offlineBusy=false;syncCopyUI()}
}
function screenSettings(panel){
 if(!fullAvailable&&!canOffline)return;
 const row=el('div',undefined,'view-options');
 if(fullAvailable)row.append(btn('全螢幕',setFullscreen,'small fullscreen-label'));
 if(canOffline){
  const b=btn('預載所有內容',cacheGame,'small');b.id='cache-game';row.append(b);
  const info=el('p','','smallnote');info.id='cache-hint';info.setAttribute('aria-live','polite');
  row.append(info)
 }
 panel.append(row);fullscreenText();syncCopyUI();if(canOffline)offlineState()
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
