"use strict";
// Download only on request. No save slots, names or feedback are cached by the worker.
let offlineBusy=false,offlineText='',availableOffline=false;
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
 b.textContent=offlineBusy?'正在下載…':availableOffline?'移除離線檔案':'下載離線版';
 b.disabled=offlineBusy;
 hint.textContent=offlineText||(availableOffline?'已可離線遊玩。請用此瀏覽器開啟原網址。':'下載約 16 MB，斷網後仍可用原網址遊玩。')
}
async function offlineState(){
 try{
  const reg=await navigator.serviceWorker.getRegistration(homeDir);
  const entries=(await caches.keys()).filter(n=>n.startsWith(localPrefix));
  availableOffline=!!(reg?.active&&reg.scope===homeDir&&entries.length&&await caches.match(new URL('ready.donggang',homeDir)));
  syncCopyUI()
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
  if(availableOffline){
   const reg=await navigator.serviceWorker.getRegistration(homeDir);
   if(reg?.scope===homeDir&&reg?.active?.scriptURL===homeDir+'sw.js')await reg.unregister();
   for(const name of await caches.keys())if(name.startsWith(localPrefix))await caches.delete(name);
   availableOffline=false;offlineText='已移除離線檔案。遊戲進度與相冊仍會保留。'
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
  const b=btn('下載離線版',cacheGame,'small');b.id='cache-game';row.append(b);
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
const warmed=new Set();
function warmMedia(url){
 if(!url||warmed.has(url)||navigator.connection?.saveData||['slow-2g','2g'].includes(navigator.connection?.effectiveType))return;
 warmed.add(url);
 const l=document.createElement('link');l.rel='prefetch';l.href=url;l.fetchPriority='low';document.head.append(l)
}
function clientHint(){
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
async function compareShip(v){
  if(document.getElementById('ship-study'))return;
  const dialog=el('dialog');dialog.id='ship-study';dialog.lang='zh-Hant';dialog.setAttribute('aria-labelledby','study-title');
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
  bar.append(name,exit);frame.append(status);row.append(original,source);
  note.append(badge,heading,text,credit,row,controls);note.hidden=true;
  dialog.append(bar,frame,note);
  let items=[],cur=0,token=0;
  function go(delta){
    if(!items.length)return;
    cur=(cur+delta+items.length)%items.length;
    const no=++token,item=items[cur],im=new Image();
    badge.textContent=v.year+'　'+vesselRecords[v.year].era+'正科　／　'+item.date;
    heading.textContent=item.h;text.textContent=item.d;credit.textContent=item.name;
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
