'use strict';
window.GameLoading=(()=>{
 const scene=document.querySelector('#boot-loader .reel'),status=document.querySelector('#boot-status');
 const dock=document.querySelector('#loading-dock'),pct=dock.querySelector('b');
 const people=[
  ['grandpa','harbor','阿公','你的阿公','「這邊啦！阿公幫你留了位置。」'],
  ['aunt','street','真姨','你的姑姑','「相機背好，肚子餓了就回來吃飯湯。」'],
  ['child','lanterns','小禾','你的表妹','「這次換我拍！你也要在照片裡面。」'],
  ['craft','temple','榮和師','造船師傅','「靠過來看，船身這條弧線是怎麼彎的？」'],
  ['crew','street','阿哲','轎班人員','「王船要過來了，跟我站到騎樓下。」'],
  ['guide','temple','淑琴姐','導覽志工','「看到船頭那雙眼睛了嗎？再靠近一點看。」'],
  ['player','harbor','你','返鄉的學生','「今年，我想把阿公也拍進去。」']
 ];
 const introEN={'你的阿公':'Your grandpa','你的姑姑':'Your aunt','你的表妹':'Your younger cousin','你':'You','「這邊啦！阿公幫你留了位置。」':'“Over here! I saved you a seat.”'};
 const facts=['東港迎王三年一科，三年後又是新造的王船。','遷船時，王船沿著街道前進，也叫「陸上行舟」。','船頭的彩繪叫前鏡，船尾的彩繪叫後鏡。','王船到海邊定位後，才會立起桅杆、掛上船帆。','送王是東港迎王平安祭典的尾聲。'];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let who=Math.floor(Math.random()*people.length),fact=Math.floor(Math.random()*facts.length),rotator=0,closed=false;
 let shownAt=0;
 async function portrait(){
   const [actor,location,name,role,quote]=people[who];
   const panel=document.createElement('div');panel.className='portrait-slide';
   const shot=document.createElement('div');shot.className='location-shot';
   const info=document.createElement('div');info.className='cast-line';
   for(const [kind,value] of [['strong',name],['small',role],['p',quote]]){
     const e=document.createElement(kind);e.textContent=HarborText.lang==='en'&&introEN[value]||value;info.append(e)
   }
   const landscape=new Image(),person=new Image();
   for(const [im,file] of [[person,actor],[landscape,location]]){
     im.alt='';im.fetchPriority='high';im.src='./assets/cast/'+file+'.webp';
   }
   shot.append(landscape);panel.append(shot,person,info);
   const old=scene.firstElementChild;
   if(!old){document.querySelector("#knowledge span").textContent=facts[fact]}
   await Promise.allSettled([person.decode(),landscape.decode()]);
   if(closed)return;
   if(!person.naturalWidth)person.hidden=true;
   if(!landscape.naturalWidth)landscape.hidden=true;
   if(reduced&&person.naturalWidth){
    const still=document.createElement('canvas');still.width=person.naturalWidth;still.height=person.naturalHeight;
    still.getContext('2d').drawImage(person,0,0);person.replaceWith(still)
   }
   if(!old){
     scene.append(panel);panel.classList.add("visible");
     await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
     shownAt=performance.now()
   }
   if(old){
     scene.append(panel);void panel.offsetWidth;panel.classList.add('visible');old.classList.remove('visible');
     setTimeout(()=>old.remove(),700)
   }
   document.querySelector('#knowledge span').textContent=facts[fact];
   who=(who+1)%people.length;fact=(fact+1+Math.floor(Math.random()*(facts.length-1)))%facts.length;
   rotator=setTimeout(portrait,5400)
 }
 const born=performance.now(),first=portrait();
 let serial=0,progress=0,target=3,tick=0,last=born,ending=false,cleanup;
 function write(n){
   const amount=Math.floor(n);
   dock.style.setProperty('--empty',(100-n)+'%');pct.textContent=amount+'%';
   dock.setAttribute('aria-valuenow',amount)
 }
 function frame(now){
   const dt=Math.min(.16,(now-last)/1000);last=now;
   if(!closed&&!ending)target=Math.max(target,42*(1-Math.exp(-(now-born)/2300)));
   // Smooth the visible progress through the minimum reading time.
   const ceiling=closed||ending?100:shownAt?Math.min(99,24+75*(now-shownAt)/5000):20;
   const goal=Math.min(target,ceiling);
   const next=progress+(goal-progress)*(1-Math.exp(-dt*(ending?10:4)));
   progress=goal-next<.45?goal:next;write(progress);
   if(progress<target||!closed&&!ending)tick=requestAnimationFrame(frame);else tick=0
 }
 function phase(n,label){
   if(label&&!closed)status.textContent=label;
   target=Math.max(n,target);
   if(!tick){last=performance.now();tick=requestAnimationFrame(frame)}
 }
 function hide(id){
   if(id!==serial)return;
   ending=true;phase(100);
   cleanup=setTimeout(()=>{
     if(id!==serial)return;cancelAnimationFrame(tick);tick=0;write(100);
     dock.classList.add('gone');
     cleanup=setTimeout(()=>{if(id===serial)dock.hidden=true},370)
   },reduced?40:310)
 }
 function begin(){
   clearTimeout(cleanup);const id=++serial;
   cancelAnimationFrame(tick);tick=0;progress=target=0;ending=false;
   write(0);dock.style.zIndex="111";dock.hidden=false;void dock.offsetWidth;dock.classList.remove('gone');phase(3);
   return {update(n){if(id===serial)phase(n)},done(){hide(id)}}
 }
 const events=typeof PerformanceObserver==='function'?new PerformanceObserver(()=>{
    const files=performance.getEntriesByType('resource').filter(e=>e.name.match(/\.(css|js|webp)(\?|$)/));
    phase(Math.min(44,files.length*2.7))
 }):null;
 try{events?.observe({type:'resource',buffered:true})}catch{}
 phase(5);
 return {phase,begin,first,async finish(){
   await Promise.race([first,new Promise(r=>setTimeout(r,8500))]);
   clearTimeout(rotator);
   const remaining=5000-(performance.now()-(shownAt||born));
   if(remaining>0)await new Promise(r=>setTimeout(r,remaining));
   closed=true;clearTimeout(rotator);events?.disconnect();hide(serial)
 }};
})();
