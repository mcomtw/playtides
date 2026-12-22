'use strict';
const memoryCuts=[0, 7.52, 9.88, 11.7, 12.7, 14.28, 15.73, 16.94, 19.99, 23.86, 27.25, 31.07, 34.86, 37.29, 39.36, 41.12, 43.85, 44.87, 48.37, 51.54, 55.18, 58.52, 62.44, 65.37, 68.35, 71.31, 72.55, 75.04, 77.52, 78.43, 79.39, 83.58];
let nextFilm=null;
function prepareFilm(){
 if(nextFilm||settings.reduced)return;
 const video=document.createElement('video');
 video.muted=video.defaultMuted=video.playsInline=true;
 video.disablePictureInPicture=true;
 video.setAttribute('playsinline','');video.preload=mobileDevice?'metadata':'auto';
 video.src='./assets/video/starlight.mp4?v=20261223-20';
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
 const frame=create('div','musicalFrame',stage);
 const dim=create('div','stageShade',frame);
 const lane=create('div','stageNames',frame);
 const roll=create('article','stageRoll',lane);
 const title=create('aside','stageTitle',frame);
 const caption=create('aside','stageLyric',frame);
 const line=create('p','stageLine',caption);
 caption.setAttribute('aria-label',hintCopy('歌詞','歌词','Lyrics'));
 line.setAttribute('aria-live','polite');
 const intro=create('div','stageIntro',frame);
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
 return ms=>{
   const t=ms*.001;
   stage.classList.toggle("withNames",t>=20&&t<72.566667);
   const fade=(a,b,c,d)=>Math.min(smooth(a,b,t),1-smooth(c,d,t));
   show(logos,1-smooth(1.56,2.13,t));
   show(year,fade(2.03,2.47,5.09,5.57));
   show(dedication,fade(5.52,5.93,7.65,8.13));
   show(title,fade(16.97,17.58,19.77,20.33));
   show(dim,fade(16.94,17.55,72.52,72.56));
   show(lane,fade(19.99,20.59,68.91,70.48));
   if(!lane.hidden){
     const u=clamp((t-20.02)/(66.74-20.02),0,1);
     if(reduced){
       const n=u*(pages.length-1);
       const idx=Math.floor(n);
       if(current!==idx){
         current=idx;roll.replaceChildren(pages[idx]);
       }
       const scale=Math.min(1,lane.clientHeight*.84/Math.max(1,roll.offsetHeight));
       roll.style.transform='translateY(-50%) scale('+scale+')';
       roll.style.opacity=idx===pages.length-1?'1':String(Math.min(smooth(0,.06,n-idx),1-smooth(.94,1,n-idx)));
     }else{
       const end=lane.clientHeight*.50-roll.offsetHeight+roll.lastElementChild.firstElementChild.offsetHeight*.5;
       const start=lane.clientHeight*.69;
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
   const incoming=cue?smooth(cue[0],cue[0]+235,ms):0;
   show(caption,cue?Math.min(incoming,1-smooth(cue[1]-205,cue[1],ms)):0);
   if(cue&&!reduced)line.style.transform='translateY('+((1-incoming)*.19).toFixed(3)+'em)';
 };
}

function createCreditFilm(stage,reduced){
 if(!reduced)prepareFilm();
 const video=reduced?null:nextFilm;nextFilm=null;
 const still=new Image();still.alt='';
 stage.style.cssText='position:fixed;inset:0;background:#000;display:block;overflow:hidden;padding:0';
 for(const m of [still,video])if(m){
   m.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:contain;background:#000;pointer-events:none';
   m.classList.add('stagePicture');m.setAttribute('aria-hidden','true');stage.append(m);
 }
 const paintTitles=buildMusicalTitles(stage,reduced);
 let dead=false,failed=false,localSong=null,prompt=null,shot=-1,lastSeek=-2,show=false;
 const fail=()=>{failed=true;if(video)video.style.opacity='0'};
 const resume=()=>{if(video&&!failed&&!dead)video.play()?.catch(e=>{if(!document.hidden&&e.name!=='AbortError')fail()})};
 function local(){
  if(!localSong||dead)return;
  if(localSong.readyState>0&&Math.abs(localSong.currentTime-creditElapsed/1000)>.16)localSong.currentTime=creditElapsed/1000;
  localSong.play().then(()=>{prompt?.remove();prompt=null}).catch(e=>{
   if(!dead&&!prompt&&e.name==='NotAllowedError'){
     prompt=btn('播放片尾曲',local,'creditAudio');stage.append(prompt);
   }
  });
 }
 if(location.protocol==='file:'&&settings.music){
   localSong=new Audio(SCORE_MEDIA.credits);localSong.volume=channelVolume('music')*.78;local();
 }
 if(video){video.style.opacity='0';video.onerror=fail;resume()}
 function visibility(){
  if(document.hidden){video?.pause();localSong?.pause()}
  else if(!dead){resume();local()}
 }
 document.addEventListener('visibilitychange',visibility);
 return {
  waiting(){return !!prompt},
  localTime(){return localSong&&!localSong.paused&&localSong.readyState>=2?localSong.currentTime*1000:null},
  paint(ms){
   const t=ms/1000;
   let moving=false;
   if(video&&!failed&&video.readyState>=2){
    const drift=t-video.currentTime;
    if(Math.abs(drift)>.32&&video.seekable.length&&video.seekable.end(video.seekable.length-1)>=t&&!video.seeking&&t-lastSeek>1.1){
     lastSeek=t;try{video.currentTime=Math.min(t,90.96)}catch{}
    }
    if(!video.seeking){
     const speed=Math.abs(drift)<.028?1:clamp(1+drift*.5,.87,1.24);
     if(Math.abs(video.playbackRate-speed)>.008)video.playbackRate=speed;
    }
    moving=Math.abs(drift)<.34;
    if(video.paused&&!video.ended&&!document.hidden)resume();
   }
   if(!moving){
    let i=memoryCuts.length-1;
    while(i>0&&memoryCuts[i]>t)i--;
    if(shot!==i){shot=i;still.src='./assets/video/memory-'+i+'.webp?v=20261223-20'}
    still.style.opacity=String(Math.min(clamp((t-7.52)/.81,0,1),clamp((83.57-t)/1.69,0,1)));
   }
   if(video&&moving!==show){show=moving;video.style.opacity=show?'1':'0'}
   paintTitles(ms);
  },
  dispose(){
   dead=true;document.removeEventListener('visibilitychange',visibility);
   for(const m of [video,localSong])if(m)try{m.onerror=null;m.pause();m.removeAttribute('src');m.load()}catch{}
   stage.removeAttribute('style');stage.replaceChildren();
  }
 };
}
function replayCreditFilm(){
  if(mode!=='title'||fadeBusy||modal)return;
  soundInit();$('title').hidden=true;showstartCredits(true)
}
