'use strict';
window.FireportUpdates=(()=>{
 const scope=new URL('./',location.href).href;
 const supported=window.isSecureContext&&'serviceWorker' in navigator&&'caches' in window&&/^https?:$/.test(location.protocol);
 const sw=navigator.serviceWorker;
 async function registration(){
  if(!supported)return null;
  const r=await sw.getRegistration(scope);
  return r?.scope===scope&&[r.active,r.installing,r.waiting].some(w=>w&&new URL(w.scriptURL).pathname===new URL('sw.js',scope).pathname)?r:null;
 }
 function ask(worker,type='dg-status'){
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel();
   const finish=(fn,data)=>{clearTimeout(timer);channel.port1.close();fn(data)};
   const timer=setTimeout(()=>finish(reject,Error('timeout')),type==='dg-status'?8000:900000);
   channel.port1.onmessage=e=>e.data?.error?finish(reject,Error(e.data.error)):finish(resolve,e.data);
   worker.postMessage({type},[channel.port2]);
  });
 }
 function activated(worker){
  if(!worker)throw Error('worker');
  return new Promise((resolve,reject)=>{
   const end=ok=>{
    clearTimeout(timer);worker.removeEventListener('statechange',check);
    if(ok)resolve(worker);else reject(Error('install'));
   };
   const check=()=>{if(worker.state==='activated')end(true);else if(worker.state==='redundant')end(false)};
   const timer=setTimeout(()=>end(false),120000);
   worker.addEventListener('statechange',check);check();
  });
 }
 async function remote(){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),15000);
  try{
   const r=await fetch(new URL('sw.js?check='+Date.now(),scope),{cache:'no-store',signal:ctrl.signal});
   const build=r.ok&&(await r.text()).match(/^const VERSION='(\d{8}-\d+)';/m);
   if(!build)throw Error('release');
   return build[1];
  }finally{clearTimeout(timer)}
 }
 async function check(install=false){
  const version=await remote();
  let reg=await registration();
  if(!reg&&!install)return {version,onlineOnly:true};
  if(!reg){
   const existing=await sw.getRegistration(scope);
   if(existing?.scope===scope)throw Error('different app');
   reg=await sw.register('./sw.js',{scope:'./',updateViaCache:'none'});
  }else if(!reg.installing&&!reg.waiting)await reg.update();
  const worker=await activated(reg.installing||reg.waiting||reg.active);
  const state=await ask(worker);
  if(state.version!==version)throw Error('inconsistent deployment');
  return {...state,worker};
 }
 function enter(version,home=false){
  const dest=new URL(home?scope:location.href);
  dest.searchParams.set('build',version);
  location.replace(dest.href);
 }
 return {supported,registration,ask,check,enter};
})();
