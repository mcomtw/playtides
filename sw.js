// Paths are relative to the published directory, including /<repository>/.
const VERSION='20261223-20';
const PREFIX='donggang:'+self.registration.scope+':', NAME=PREFIX+'app:'+VERSION;
const FILES=[
  "assets/js/updates.js",
  "assets/js/language.js", "assets/css/december.css", "assets/css/musical.css",
  "assets/audio/beiguan-qianqiusui.mp3",
  "assets/js/voice.js",
  "assets/voice/intro.js",
  "assets/voice/rail.js",
  "assets/voice/street18.js",
  "assets/voice/craft18.js",
  "assets/voice/walk18.js",
  "assets/voice/home18.js",
  "assets/voice/sea18.js",
  "assets/voice/start21.js",
  "assets/voice/home21.js",
  "assets/voice/flow21.js",
  "assets/voice/people21.js",
  "assets/voice/sea21.js",
  "assets/voice/back21.js",
  "assets/voice/memorial.js",
  "assets/voice/start24.js",
  "assets/voice/street24.js",
  "assets/voice/storm24.js",
  "assets/voice/update24.js",
  "assets/voice/march24.js",
  "assets/voice/sea24.js",
  "assets/voice/home24.js",
  "assets/voice/album.js",
  "assets/voice/closing.js",
  "assets/voice/easter.js",
  "assets/voice/vessel1.js",
  "assets/voice/vessel2.js",
  "assets/voice/vessel3.js",
  "assets/voice/vessel4.js",
  "assets/voice/vessel5.js",

  "assets/js/house-photos.js",
  "assets/audio/starlight.srt",
  "assets/js/starlight.js",
  "assets/video/starlight.mp4",
  "assets/video/memory-0.webp",
  "assets/video/memory-1.webp",
  "assets/video/memory-2.webp",
  "assets/video/memory-3.webp",
  "assets/video/memory-4.webp",
  "assets/video/memory-5.webp",
  "assets/video/memory-6.webp",
  "assets/video/memory-7.webp",
  "assets/video/memory-8.webp",
  "assets/video/memory-9.webp",
  "assets/video/memory-10.webp",
  "assets/video/memory-11.webp",
  "assets/video/memory-12.webp",
  "assets/video/memory-13.webp",
  "assets/video/memory-14.webp",
  "assets/video/memory-15.webp",
  "assets/video/memory-16.webp",
  "assets/video/memory-17.webp",
  "assets/video/memory-18.webp",
  "assets/video/memory-19.webp",
  "assets/video/memory-20.webp",
  "assets/video/memory-21.webp",
  "assets/video/memory-22.webp",
  "assets/video/memory-23.webp",
  "assets/video/memory-24.webp",
  "assets/video/memory-25.webp",
  "assets/video/memory-26.webp",
  "assets/video/memory-27.webp",
  "assets/video/memory-28.webp",
  "assets/video/memory-29.webp",
  "assets/video/memory-30.webp",
  "assets/video/memory-31.webp",

  "index.html",
  "manifest.webmanifest",
  "assets/archive/craft21.jpg",
  "assets/archive/explain.jpg",
  "assets/archive/guide.jpg",
  "assets/archive/history.jpg",
  "assets/archive/hull.jpg",
  "assets/archive/hullCurve.jpg",
  "assets/archive/paint.jpg",
  "assets/archive/rig.jpg",
  "assets/archive/route24.jpg",
  "assets/archive/send.jpg",
  "assets/archive/send21.jpg",
  "assets/archive/sign.jpg",
  "assets/archive/tools.jpg",
  "assets/archive/update.jpg",
  "assets/archive/vessels.json",
  "assets/archive/watch.jpg",
  "assets/art/boat-192.png",
  "assets/art/boat-512.png",
  "assets/art/boat.svg",
  "assets/art/digihumanity.png",
  "assets/art/fireport.png",
  "assets/art/harbor-tide.svg",
  "assets/art/mark-0.png",
  "assets/art/mark-1.png",
  "assets/art/memory.webp", "assets/art/procession.webp", "assets/art/workshop.webp",
  "assets/art/ntnu.png",
  "assets/art/sticker-gotit.png",
  "assets/audio/album.mp3",
  "assets/audio/bowl.mp3",
  "assets/audio/empty.mp3",
  "assets/audio/gale.mp3",
  "assets/audio/grandpa.mp3",
  "assets/audio/lanes.mp3",
  "assets/audio/launch.mp3",
  "assets/audio/linbian.mp3",
  "assets/audio/march.mp3",
  "assets/audio/mist.mp3",
  "assets/audio/sea.mp3",
  "assets/audio/starlight.mp3",
  "assets/audio/still.mp3",
  "assets/audio/table.mp3",
  "assets/audio/tide.mp3",
  "assets/cast/aunt.webp",
  "assets/cast/child.webp",
  "assets/cast/craft.webp",
  "assets/cast/crew.webp",
  "assets/cast/grandpa.webp",
  "assets/cast/guide.webp",
  "assets/cast/harbor.webp",
  "assets/cast/lanterns.webp",
  "assets/cast/player.webp",
  "assets/cast/street.webp",
  "assets/cast/temple.webp",
  "assets/css/game.css",
  "assets/css/harbor.css",
  "assets/css/interface.css",
  "assets/js/characters.js",
  "assets/js/coast.js",
  "assets/js/crowd.js",
  "assets/js/display.js",
  "assets/js/drizzle.js",
  "assets/js/embers.js",
  "assets/js/game.js",
  "assets/js/loading.js",
  "assets/js/places.js",
  "assets/js/score.js",
  "assets/js/sound.js",
  "assets/js/story.js",
  "assets/js/vessels.js",
  "assets/js/world.js",
  "assets/vendor/three.r128.min.js",
  "assets/video/flight-cover.jpg",
  "assets/video/flight.mp4",
  "assets/video/flight.webm"
];
const at=p=>new URL(p,self.registration.scope).href;
// Ship the app as one unit. Large media are independent and resumable.
// For a changed media file, set its path to a new revision in MEDIA_REV.
const MEDIA_REV=Object.fromEntries(FILES.filter(p=>p.includes('/starlight.')||p.startsWith('assets/video/memory-')).map(p=>[p,'20261223-20']));
const CORE=FILES.filter(p=>p==='index.html'||/^assets\/(js|css|vendor)\//.test(p));
const MEDIA=FILES.filter(p=>!CORE.includes(p));
const mediaKey=p=>at(p)+(MEDIA_REV[p]?'?rev='+encodeURIComponent(MEDIA_REV[p]):'');
const paths=new Map(FILES.map(p=>[at(p),p]));
const readyKey=at('ready.donggang'),pointer=at('media.donggang');
async function download(cache,path,key,revision,timeout){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeout);
 try{
  const url=new URL(at(path));url.searchParams.set('v',revision);
  const res=await fetch(url,{cache:'no-store',signal:controller.signal});
  if(res.status!==200||res.type==='opaque'||res.redirected||
    (path!=='index.html'&&/text\/html/i.test(res.headers.get('Content-Type')||'')))throw Error(path);
  if(path==='index.html'&&!(await res.clone().text()).includes('name="fireport-build" content="'+VERSION+'"'))throw Error('Release mismatch');
  await cache.put(key,res);
 }finally{clearTimeout(timer)}
}
async function pool(list,limit,work){
 let next=0,failed;
 async function run(){
  while(!failed&&next<list.length){
   try{await work(list[next++])}catch(err){failed=err}
  }
 }
 await Promise.all(Array.from({length:limit},run));
 if(failed)throw failed;
}
async function getStore(){
 const app=await caches.open(NAME);
 const current=await app.match(pointer);
 if(current){
  const name=await current.text();
  if(name.startsWith(PREFIX)&&!name.startsWith(PREFIX+'app:'))return name;
 }
 // Retain the original media cache in place. No second copy of the videos.
 const names=(await caches.keys()).filter(n=>n.startsWith(PREFIX)&&!n.startsWith(PREFIX+'app:'));
 for(const n of names.reverse()){
  const old=await caches.open(n);
  if(await old.match(readyKey)||await old.match(at('shared.donggang')))return n;
 }
 return PREFIX+'media';
}
let shared;
function mediaStore(){return shared||(shared=getStore().then(n=>caches.open(n)).catch(e=>{shared=null;throw e}))}
async function install(){
 const app=await caches.open(NAME);
 if(!await app.match(readyKey)){
  try{
   await pool(CORE,4,p=>download(app,p,at(p),VERSION,45000));
   await app.put(pointer,new Response(await getStore()));
   await app.put(readyKey,new Response(VERSION));
  }catch(err){await caches.delete(NAME);throw err}
 }
 await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(install()));
async function activate(){
 const keep=await getStore();
 const media=await mediaStore();
 await media.put(at('shared.donggang'),new Response('1'));
 await self.clients.claim();
 await notify({type:'dg-activated',version:VERSION});
 // Only prune this game's previous code after the new core has installed.
 const wanted=new Set(MEDIA.map(mediaKey));
 for(const req of await media.keys()){
  if(req.url!==at('shared.donggang')&&!wanted.has(req.url))await media.delete(req);
 }
 for(const n of await caches.keys()){
  if(n.startsWith(PREFIX)&&n!==keep&&n!==NAME)await caches.delete(n);
 }
}
self.addEventListener('activate',e=>e.waitUntil(activate().catch(console.warn)));
async function status(){
 const app=await caches.open(NAME),media=await mediaStore();
 const keys=new Set((await app.keys()).concat(await media.keys()).map(r=>r.url));
 const missing=CORE.filter(p=>!keys.has(at(p))).concat(MEDIA.filter(p=>!keys.has(mediaKey(p))));
 return {version:VERSION,total:FILES.length,missing,coreReady:!missing.some(p=>CORE.includes(p))};
}
async function notify(data){
 const pages=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 for(const page of pages)if(page.url.startsWith(self.registration.scope))page.postMessage(data);
}
let copying;
async function preload(){
 const app=await caches.open(NAME),media=await mediaStore();
 const {missing,total}=await status();
 let done=total-missing.length;
 const progress=()=>notify({type:'dg-copy',count:done,total});
 await progress();
 await pool(missing,3,async p=>{
  const core=CORE.includes(p);
  try{
   await download(core?app:media,p,core?at(p):mediaKey(p),MEDIA_REV[p]||VERSION,180000);
   done++;await progress();
  }catch(err){console.warn('Preload incomplete',p,err)}
 });
 return status();
}
self.addEventListener('message',e=>{
 const port=e.ports[0],type=e.data?.type;
 if(!port||!['dg-status','dg-preload'].includes(type))return;
 e.waitUntil((async()=>{
  try{
   if(type==='dg-preload'&&!copying)copying=preload().finally(()=>{copying=null});
   port.postMessage(await (type==='dg-preload'?copying:status()));
  }catch(err){port.postMessage({error:String(err)})}
 })());
});
async function respond(req,path){
 const core=CORE.includes(path);
 const cache=core?await caches.open(NAME):await mediaStore();
 const stored=await cache.match(core?at(path):mediaKey(path));
 if(!stored)return fetch(req,{cache:'no-store'});
 const range=req.headers.get('Range');if(!range)return stored;
 const match=/^bytes=(\d*)-(\d*)$/i.exec(range);
 if(!match||(!match[1]&&!match[2]))return fetch(req);
 const data=await stored.blob(),size=data.size;
 const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
 const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
 if(start>=size||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 return new Response(data.slice(start,end+1),{status:206,headers:{
  'Content-Type':data.type||'application/octet-stream','Content-Length':String(end-start+1),
  'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+size
 }})
}
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.search='';u.hash='';
 const path=u.href===self.registration.scope?'index.html':paths.get(u.href);
 if(path)e.respondWith(respond(e.request,path).catch(()=>fetch(e.request)));
});
