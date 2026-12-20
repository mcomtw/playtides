// Paths are relative to the published directory, including /<repository>/.
const VERSION='20261221-harbor-15';
const PREFIX='donggang:'+self.registration.scope+':', NAME=PREFIX+VERSION;
const FILES=[
  "assets/js/language.js", "assets/css/december.css",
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
const notify=async n=>{
 const clients=await self.clients.matchAll({includeUncontrolled:true,type:'window'});
 for(const page of clients)if(page.url.startsWith(self.registration.scope))page.postMessage({type:'dg-copy',count:n,total:FILES.length})
};
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(NAME);
 let cursor=0,done=0;
 async function run(){
  while(cursor<FILES.length){
   const file=FILES[cursor++];
   const res=await fetch(at(file),{cache:'reload'});
   if(res.status!==200||res.type==='opaque'||(file!=='index.html'&&/text\/html/.test(res.headers.get('content-type')||'')))throw Error(file);
   await cache.put(at(file),res);await notify(++done)
  }
 }
 try{
  await Promise.all(Array.from({length:4},run));
  await cache.put(at('ready.donggang'),new Response(VERSION));await self.skipWaiting()
 }catch(err){await caches.delete(NAME);throw err}
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const names=await caches.keys();
 await Promise.all(names.filter(n=>n.startsWith(PREFIX)&&n!==NAME).map(n=>caches.delete(n)));
 await self.clients.claim();
})()));
async function respond(req,key){
 const cache=await caches.open(NAME);
 const stored=await cache.match(key);
 if(!stored)return fetch(req);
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
const available=new Set(FILES.map(at));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.search='';u.hash='';
 const key=u.href===self.registration.scope?at('index.html'):u.href;
 if(available.has(key))e.respondWith(respond(e.request,key))
});
