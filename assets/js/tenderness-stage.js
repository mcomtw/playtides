'use strict';
const memoryCuts=[0, 7.52, 9.88, 11.7, 12.7, 14.28, 15.73, 16.94, 19.99, 23.86, 27.25, 31.07, 34.86, 37.29, 39.36, 41.12, 43.85, 44.87, 48.37, 51.54, 55.18, 58.52, 62.44, 65.37, 68.35, 71.31, 72.55, 75.04, 77.52, 78.43, 79.39, 83.58];
let nextFilm=null;
const stageMovie='./assets/video/tenderness-stage-v21.mp4';
function prepareFilm(){
 if(nextFilm||settings.reduced)return;
 const video=document.createElement('video');
 video.playsInline=true;
 video.disablePictureInPicture=true;
 video.disableRemotePlayback=true;
 video.setAttribute('playsinline','');
 video.setAttribute('webkit-playsinline','');
 video.preload=navigator.connection?.saveData?'metadata':'auto';
 video.src=stageMovie;
 nextFilm=video;
}
// All titles, credit names and song captions are live website text.
// The same soundtrack clock controls the main and reduced-motion presentations.
function buildMusicalTitles(stage,reduced){
 const create=(tag,cls,parent,copy)=>{
   const e=document.createElement(tag);
   e.className=cls;
   if(copy!==undefined)e.textContent=copy;
   parent.append(e);return e;
 };
 const portrait=matchMedia('(max-aspect-ratio:1/1)');
 const frame=create('div','musicalFrame',stage);
 document.fonts?.load('24px HarborWenKai','你的溫柔').catch(()=>{});
 const dim=create('div','stageShade',frame);
 const lane=create('div','stageNames',frame);
 const roll=create('article','stageRoll',lane);
 const title=create('aside','stageTitle',frame);
 const caption=create('aside','stageLyric creditLyrics',frame);
 const line=create('p','stageLine lyricText',caption);
 caption.setAttribute('aria-label',hintCopy('歌詞','歌词','Lyrics'));
 line.setAttribute('aria-live','polite');
 const intro=create('div','stageIntro',stage);
 const year=create('div','stagePrologue',intro);
 const dedication=create('div','stageDedication',intro);
 for(const view of [intro,caption,title])view.dataset.verbatim='1';
 create('span','stageDate',year,hintCopy('兩年後　·　2026 年','两年后　·　2026 年','TWO YEARS LATER   ·   2026'));
 create('p','',year,hintCopy('我把那些年在東港的故事，','我把那些年在东港的故事，','I turned my memories of Donggang'));
 create('p','',year,hintCopy('寫成了一齣音樂劇《火照歸港》。','写成了一出音乐剧《火照归港》。','into a musical called Firelight Harbor.'));
 create('p','',dedication,hintCopy('最後這首歌，是我寫給阿公的。','最后这首歌，是我写给阿公的。','I wrote this last song for Grandpa.'));
 create('span','stageKicker',title,hintCopy('音樂劇《火照歸港》選曲','音乐剧《火照归港》选曲','FROM THE MUSICAL'));
 create('h2','',title,hintCopy('你的溫柔','你的温柔','Your Tenderness'));
 const logos=create('div','creditLogos',stage);
 const pair=create('div','logoPair',logos);
 const school=create('img','schoolMark',pair);
 school.src=localAsset(NTNU_LOGO);school.alt='國立臺灣師範大學';
 const identity=create('span','digiWindow',pair);
 const dh=create('img','',identity);dh.src=localAsset(DIGI_LOGO);dh.alt='DigiHumanity 數位人文計畫';
 let pages=[],current=-1,cachedLine=null;
 if(reduced){
   roll.classList.add('stageCards');pages.push(creditsHeader());
   for(const section of CREDIT_SECTIONS){
     if(section.final){pages.push(renderCreditSection(section));continue}
     const key=section.cast?'cast':section.groups?'groups':'notices';
     const count=section.cast?4:section.groups?2:3;
     for(let i=0;i<section[key].length;i+=count){
       pages.push(renderCreditSection({...section,note:i?'':section.note,[key]:section[key].slice(i,i+count)}));
     }
   }
 }else roll.append(creditsHeader(),...CREDIT_SECTIONS.map(renderCreditSection));
 const smooth=(from,to,x)=>{
   const p=clamp((x-from)/(to-from),0,1);
   return p*p*(3-2*p);
 };
 const show=(node,value)=>{
   const a=String(+value.toFixed(3));
   if(node.style.opacity!==a)node.style.opacity=a;
   if(node.hidden!==(value===0))node.hidden=value===0;
 };
 const english=[
   'I used to think a photo could hold time still',
   'That I could keep your smile safe in a frame',
   'Every time I left, you’d say, “Let me know when you get there.”',
   'It felt so ordinary. I never thought we’d run out of time.',
   'I’ve made it here now',
   'But who do I tell?',
   'I miss you as the night grows cool',
   'I remember the light you always left on for me',
   'What hurts the most isn’t that you’re gone',
   'Only now do I feel how warm your love was',
   'I look up, and you’re starlight now',
   'Still watching over me, just like before',
   'Don’t worry. I’ll keep going.',
   'I won’t let you down'
 ];
 // Read layout only at first display, font load, a new card or a resize.
 let metrics=null;
 const invalidate=()=>{metrics=null};
 const observer=window.ResizeObserver?new ResizeObserver(invalidate):null;
 observer?.observe(lane);observer?.observe(roll);
 window.addEventListener('resize',invalidate);
 function measure(){
   if(!metrics){
     const h=lane.clientHeight,r=roll.offsetHeight;
     metrics={scale:Math.min(1,h*.84/Math.max(1,r)),start:h*.69,
       end:h*.5-r+(reduced?0:roll.lastElementChild.firstElementChild.offsetHeight*.5)};
   }
   return metrics;
 }
 const paint=ms=>{
   const t=ms*.001;
   const fade=(a,b,c,d)=>Math.min(smooth(a,b,t),1-smooth(c,d,t));
   show(logos,1-smooth(1.56,2.13,t));
   show(intro,1-smooth(7.52,8.32,t));
   show(year,fade(2.03,2.47,5.09,5.57));
   show(dedication,fade(5.52,5.93,7.65,8.13));
   show(title,portrait.matches?fade(16.97,17.58,69.4,70.62):fade(16.97,17.58,19.77,20.33));
   show(dim,fade(16.94,17.55,69.1,70.7));
   show(lane,fade(19.99,20.59,68.91,70.48));
   if(!lane.hidden){
     const u=clamp((t-20.02)/(66.74-20.02),0,1);
     if(reduced){
       const n=u*(pages.length-1);
       const idx=Math.floor(n);
       if(current!==idx){
         current=idx;roll.replaceChildren(pages[idx]);invalidate();
       }
       const {scale}=measure();
       roll.style.transform='translateY(-50%) scale('+scale+')';
       roll.style.opacity=idx===pages.length-1?'1':String(Math.min(smooth(0,.06,n-idx),1-smooth(.94,1,n-idx)));
     }else{
       const {start,end}=measure();
       const ease=u>.96?1-.04*Math.pow((1-u)/.04,2)*(2-(1-u)/.04):u;
       roll.style.transform='translate3d(0,'+(start+(end-start)*ease).toFixed(2)+'px,0)';
     }
   }
   const ix=activeCreditsLyrics.findIndex(c=>ms>=c[0]&&ms<c[1]);
   const cue=activeCreditsLyrics[ix];
   if(cachedLine!==cue){
     cachedLine=cue;
     line.textContent=cue?(HarborText.lang==='en'&&cue[2]===CREDITS_LYRICS[ix]?.[2]?english[ix]:HarborText.lang==='zh-Hans'?HarborText.text(cue[2]):cue[2]):'';
   }
   const incoming=cue?smooth(cue[0],cue[0]+340,ms):0;
   show(caption,cue?Math.min(incoming,1-smooth(cue[1]-310,cue[1],ms)):0);
 };
 paint.dispose=()=>{observer?.disconnect();window.removeEventListener('resize',invalidate)};
 return paint;
}
// The film owns its soundtrack. One media clock also drives the live text.
// A short wait for data must leave the last decoded picture on screen.
function createCreditFilm(stage,reduced){
 document.body.classList.add('stagePlayback');
 const screen=el('div',undefined,'stageScreen');
 stage.append(screen);
 const paintTitles=buildMusicalTitles(stage,reduced);
 // A single opaque curtain spans the entire viewport, including portrait margins.
 const curtain=el('div',undefined,'stageCurtain');
 curtain.setAttribute('aria-hidden','true');stage.append(curtain);
 const still=new Image();
 still.alt='';still.className='stagePicture';still.decoding='async';
 let media=null,source=null,level=null,buttons=null,delay=0,dead=false,frames=false;
 let last=0,lastFrame=-1,shot=-1,manual=false,ended=false,blocked=false;
 const text=hintCopy;
 function clearNotice(){
   clearTimeout(delay);buttons?.remove();buttons=null;blocked=false;
 }
 function notice(label,retry,allowStill=false){
   if(dead||buttons||document.hidden)return;
   buttons=el('div',undefined,'stageControls');
   buttons.append(btn(label,()=>{clearNotice();retry()},'filmPlay'));
   if(allowStill)buttons.append(btn(text('改用靜態分鏡','改用静态分镜','Use stills'),()=>{clearNotice();useStills()},'filmPlay'));
   stage.append(buttons);
 }
 function delayNotice(){
   clearTimeout(delay);
   delay=setTimeout(()=>{
     if(!dead&&!document.hidden&&!ended&&!manual&&!buttons){
       notice(text('重新載入','重新加载','Reload'),()=>install(frames?new Audio():document.createElement('video')),!frames)
     }
   },15000);
 }
 function release(){
   if(!media)return;
   const m=media;media=null;
   m.onended=m.onerror=m.onplaying=m.onwaiting=m.onpause=m.onloadedmetadata=m.ontimeupdate=null;
   m.pause();m.remove();m.removeAttribute('src');m.load();
   source?.disconnect();level?.disconnect();source=level=null;
 }
 function play(){
   if(!media||dead||ended||document.hidden||blocked)return;
   const m=media;
   if(audioCtx?.state==='suspended')audioCtx.resume().catch(()=>{});
   delayNotice();
   const reject=error=>{
     if(dead||m!==media||document.hidden||error.name==='AbortError')return;
     if(error.name==='NotAllowedError'){
       clearNotice();blocked=true;
       notice(text('播放演出','播放演出','Play performance'),play);
     }else if(m.error||error.name==='NotSupportedError')fail();
   };
   try{m.play()?.catch(reject)}catch(error){reject(error)}
 }
 function fail(){
   if(dead)return;
   clearNotice();
   if(!frames){useStills();return}
   // Even if both media files are unavailable, retain a navigable finale.
   release();manual=true;
 }
 function install(m){
   release();clearNotice();
   media=m;
   if(!frames){
     m.className='stagePicture';m.playsInline=true;
     m.setAttribute('playsinline','');m.setAttribute('webkit-playsinline','');
     m.disablePictureInPicture=true;m.disableRemotePlayback=true;
     screen.replaceChildren(m);
   }
   m.preload='auto';
   m.muted=!channelVolume('music');
   // Use the existing volume bus when available, including on touch devices.
   // MediaElementSource cannot read audio from a file:// origin.
   if(location.protocol!=='file:'&&audioCtx?.state==='running'&&buses?.music){
     try{
       level=audioCtx.createGain();level.gain.value=.78;
       source=audioCtx.createMediaElementSource(m);
       source.connect(level).connect(buses.music);
     }catch{level?.disconnect();level=source=null}
   }
   if(!source)m.volume=channelVolume('music')*.78;
   m.onended=()=>{ended=true;clearNotice()};
   m.onplaying=clearNotice;
   m.onwaiting=delayNotice;
   m.ontimeupdate=()=>{if(!m.paused&&m.readyState>=3&&!m.seeking)clearNotice()};
   m.onpause=()=>{
     if(!document.hidden&&!dead&&!m.ended&&!m.error&&!buttons&&!ended){
       notice(text('繼續播放','继续播放','Resume'),play)
     }
   };
   m.onerror=fail;
   if(last>0)m.onloadedmetadata=()=>{m.currentTime=Math.min(last/1000,m.duration||91)};
   if(!m.getAttribute('src'))m.src=frames?SCORE_MEDIA.credits:stageMovie;
   if(m.error){fail();return}
   play();
 }
 function useStills(){
   frames=true;release();screen.replaceChildren(still);
   if(channelVolume('music'))install(new Audio());
   else manual=true;
 }
 function visibility(){
   if(document.hidden){clearTimeout(delay);media?.pause()}
   else if(!dead&&!buttons&&!ended)play()
 }
 document.addEventListener('visibilitychange',visibility);
 if(reduced)useStills();
 else{prepareFilm();const main=nextFilm;nextFilm=null;install(main)}
 return {
   time(delta){
     if(ended)return CREDITS_DURATION_MS;
     if(manual)last+=delta;
     else if(media&&media.readyState>=1&&!media.seeking)last=media.currentTime*1000;
     return last;
   },
   paint(ms){
     // The film is 30 fps. A 90/120 Hz display need not recomposite the
     // transparent roll four times before the next picture is available.
     const f=Math.floor(ms*.03);
     if(f===lastFrame)return;
     lastFrame=f;
     if(frames){
       const t=ms/1000;
       let i=memoryCuts.length-1;
       while(i>0&&memoryCuts[i]>t)i--;
       if(shot!==i){shot=i;still.src='./assets/video/tenderness-v21-'+i+'.webp'}
       const a=String(Math.min(clamp((t-7.52)/.81,0,1),clamp((83.57-t)/1.69,0,1)));
       if(still.style.opacity!==a)still.style.opacity=a;
     }
     paintTitles(f*1000/30);
     if(ms>=82800||curtain.style.opacity){
       const v=clamp((ms-82800)/800,0,1);
       const alpha=v===0?'':String(v*v*(3-2*v));
       if(curtain.style.opacity!==alpha)curtain.style.opacity=alpha;
     }
   },
   dispose(){
     dead=true;clearNotice();release();paintTitles.dispose();
     document.body.classList.remove('stagePlayback');
     document.removeEventListener('visibilitychange',visibility);
     stage.replaceChildren();
   }
 };
}
function replayCreditFilm(){
  if(mode!=='title'||fadeBusy||modal)return;
  soundInit();$('title').hidden=true;showstartCredits(true)
}
