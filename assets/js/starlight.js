'use strict';
// The same clock drives the song, credits, projected handwriting and the silent film.
// The 20 fps film was rendered from the game's 2018 vessel and original character rigs.
const memoryCuts=[0,8.3,14,20.4,26.94,33.34,39.12,45.68,49.8,52.32,61.84,65.379,72.06,78.62,82.42,86.08,93.66];
const paperTransforms=[[0.1935, 0.05026, 0.00612, 0.6015, 501.68688, 337.17858], [0.31393, 0.0474, 0.00734, 0.60809, 460.87345, 337.43483], [0.42103, 0.04331, 0.0085, 0.61723, 422.85139, 338.17066], [0.51167, 0.03833, 0.00953, 0.62855, 388.564, 339.33015], [0.58452, 0.03286, 0.01036, 0.64154, 358.74086, 340.83101], [0.63989, 0.02731, 0.01092, 0.65559, 333.83495, 342.56963], [0.67936, 0.02203, 0.01117, 0.67002, 313.97587, 344.42865], [0.7054, 0.01733, 0.01107, 0.6841, 298.95491, 346.28625], [0.72097, 0.01348, 0.01064, 0.69711, 288.25557, 348.02599], [0.72917, 0.01064, 0.0099, 0.70837, 281.13651, 349.54569], [0.73292, 0.00895, 0.00887, 0.71728, 276.76367, 350.76426], [0.73464, 0.00848, 0.00763, 0.72331, 274.37935, 351.62648], [0.73592, 0.00921, 0.0062, 0.72608, 273.4625, 352.1157], [0.7372, 0.01035, 0.00469, 0.72772, 272.98685, 352.53702], [0.73848, 0.0115, 0.00313, 0.72936, 272.51596, 353.03189], [0.73974, 0.01266, 0.00154, 0.731, 272.04975, 353.58957], [0.741, 0.01383, -9e-05, 0.73263, 271.58812, 354.19871], [0.74224, 0.01501, -0.00175, 0.73426, 271.13092, 354.84748], [0.74348, 0.01621, -0.00344, 0.73588, 270.67797, 355.52365], [0.74471, 0.01741, -0.00514, 0.73748, 270.22903, 356.21473], [0.74593, 0.01862, -0.00686, 0.73906, 269.78383, 356.90812], [0.74715, 0.01985, -0.00857, 0.74063, 269.34209, 357.59121], [0.74835, 0.02107, -0.01029, 0.74218, 268.90348, 358.2515], [0.74956, 0.0223, -0.012, 0.74371, 268.46766, 358.87676], [0.75075, 0.02354, -0.01369, 0.74522, 268.03427, 359.45513], [0.75195, 0.02477, -0.01536, 0.7467, 267.60294, 359.97524], [0.75314, 0.026, -0.017, 0.74816, 267.1733, 360.42634], [0.75432, 0.02723, -0.0186, 0.7496, 266.74496, 360.7984], [0.7555, 0.02845, -0.02016, 0.75101, 266.31758, 361.08222], [0.75668, 0.02965, -0.02166, 0.75241, 265.8908, 361.26951], [0.75786, 0.03085, -0.0231, 0.75378, 265.46431, 361.35301], [0.75903, 0.03202, -0.02449, 0.75513, 265.0378, 361.32653], [0.7602, 0.03318, -0.0258, 0.75646, 264.61104, 361.18503], [0.76137, 0.03432, -0.02704, 0.75777, 264.18382, 360.92468], [0.76254, 0.03543, -0.0282, 0.75905, 263.75599, 360.54291], [0.7637, 0.03651, -0.02928, 0.76032, 263.32745, 360.0384], [0.76486, 0.03757, -0.03027, 0.76157, 262.89819, 359.41115], [0.76602, 0.03859, -0.03118, 0.7628, 262.46823, 358.66245], [0.76718, 0.03958, -0.032, 0.764, 262.0377, 357.79487], [0.76832, 0.04054, -0.03274, 0.76519, 261.60681, 356.81227], [0.76947, 0.04146, -0.03338, 0.76635, 261.17581, 355.71972], [0.7706, 0.04234, -0.03394, 0.76749, 260.74508, 354.52348], [0.77173, 0.04318, -0.03442, 0.7686, 260.31506, 353.23093], [0.77285, 0.04398, -0.03481, 0.76969, 259.88627, 351.85052], [0.77396, 0.04475, -0.03513, 0.77075, 259.45932, 350.39164], [0.77505, 0.04547, -0.03537, 0.77179, 259.03489, 348.86458], [0.77613, 0.04616, -0.03555, 0.77279, 258.61373, 347.2804], [0.7772, 0.04681, -0.03566, 0.77377, 258.19666, 345.65081], [0.77825, 0.04742, -0.03572, 0.77472, 257.78457, 343.9881], [0.77928, 0.04799, -0.03573, 0.77563, 257.3784, 342.30498], [0.78028, 0.04854, -0.03569, 0.77651, 256.97913, 340.61445], [0.78127, 0.04905, -0.03562, 0.77736, 256.58778, 338.9297], [0.78223, 0.04953, -0.03553, 0.77818, 256.20541, 337.26398], [0.78316, 0.04998, -0.03541, 0.77897, 255.83307, 335.63043], [0.78406, 0.05041, -0.03529, 0.77972, 255.47185, 334.04202], [0.78493, 0.05082, -0.03516, 0.78044, 255.12282, 332.51134], [0.78577, 0.0512, -0.03504, 0.78114, 254.78705, 331.05055], [0.78656, 0.05157, -0.03493, 0.7818, 254.46559, 329.67124], [0.78733, 0.05192, -0.03484, 0.78243, 254.15943, 328.38429], [0.78805, 0.05227, -0.03478, 0.78304, 253.86955, 327.19982], [0.78873, 0.0526, -0.03475, 0.78362, 253.59689, 326.12703], [0.78937, 0.05292, -0.03476, 0.78418, 253.34229, 325.17418], [0.78996, 0.05324, -0.03481, 0.7847, 253.10656, 324.34845], [0.79051, 0.05356, -0.03491, 0.78521, 252.89043, 323.65594], [0.791, 0.05387, -0.03506, 0.78569, 252.69454, 323.10153], [0.79146, 0.05418, -0.03527, 0.78614, 252.51947, 322.68891], [0.79186, 0.05449, -0.03553, 0.78657, 252.36568, 322.42052], [0.79221, 0.05479, -0.03585, 0.78697, 252.23357, 322.29752], [0.79251, 0.0551, -0.03622, 0.78735, 252.12344, 322.3198], [0.79275, 0.05541, -0.03665, 0.78769, 252.03546, 322.48596], [0.79295, 0.05571, -0.03713, 0.78801, 251.96976, 322.79334], [0.79309, 0.05601, -0.03766, 0.78829, 251.92632, 323.23808], [0.79318, 0.0563, -0.03824, 0.78855, 251.90506, 323.81508], [0.79322, 0.05659, -0.03885, 0.78876, 251.90579, 324.51815], [0.79321, 0.05686, -0.0395, 0.78894, 251.92824, 325.33998], [0.79315, 0.05712, -0.04018, 0.78907, 251.97206, 326.2723]];
let nextFilm=null;
function prepareFilm(){
  if(nextFilm||settings.reduced)return;
  const video=el('video',undefined,'memoryVideo');
  video.muted=video.defaultMuted=video.playsInline=true;
  video.disablePictureInPicture=true;
  video.setAttribute('playsinline','');video.preload=mobileDevice?'metadata':'auto';video.src='./assets/video/starlight.mp4';
  nextFilm=video;
}
function creditPages(){
  const pages=[creditsHeader()];
  const split=(sec,key,rows,n)=>{
    for(let j=0;j<rows.length;j+=n)pages.push(renderCreditSection({...sec,note:j?'':sec.note,[key]:rows.slice(j,j+n)}))
  };
  for(const sec of CREDIT_SECTIONS){
    if(sec.groups)split(sec,'groups',sec.groups,1);
    if(sec.cast)split(sec,'cast',sec.cast,2);
    if(sec.notices)split(sec,'notices',sec.notices,2);
  }
  pages.push(renderCreditSection(CREDIT_SECTIONS.at(-1)));
  return pages;
}
function createCreditFilm(stage,reduced){
  try{prepareFilm()}catch(e){console.warn('使用片尾相片',e)}
  const film=el('div',undefined,'memoryFilm'),frame=el('div',undefined,'memoryFrame');
  const still=el('img',undefined,'memoryStill'),video=nextFilm;nextFilm=null;
  still.alt='';still.src='./assets/video/memory-0.webp';
  film.setAttribute('aria-hidden','true');
  frame.append(still);if(video)frame.append(video);
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),note=document.createElementNS(ns,'g');
  svg.setAttribute('viewBox','0 0 1100 880');svg.append(note);frame.append(svg);
  function pencil(line,x,y,width){
    const text=document.createElementNS(ns,'text');text.textContent=line;
    text.setAttribute('x',x);text.setAttribute('y',y);note.append(text);
    if(line.length>width/58){text.setAttribute('textLength',width);text.setAttribute('lengthAdjust','spacingAndGlyphs')}
  }
  const name=game.profile?.name||'予安';
  pencil('坐我旁邊的，',0,0,756);
  if([...name].length>5){
    pencil('是專程回來陪我的',55,126,725);pencil(name+'。',84,220,690)
  }else pencil('是專程回來陪我的'+name+'。',36,146,738);
  const intro=el('div',undefined,'memorySong');
  intro.append(el('small','片 尾 曲'),el('strong','星光守護'));
  film.append(frame);stage.append(film,intro);
  let shot=0,lastSeek=-10,localSong=null,prompt=null,dead=false,failed=false;
  const stillsOnly=()=>{failed=true;if(video)video.style.opacity='0'};
  function playVideo(){
    if(!video||failed||dead)return;
    try{video.play()?.catch(stillsOnly)}catch{stillsOnly()}
  }
  if(video){
    video.onerror=stillsOnly;
    playVideo();
  }
  // file:// blocks fetch and AudioBuffer decoding. Use the same local MP3 directly.
  function playLocal(){
    if(!localSong||dead)return;
    if(localSong.readyState>0&&Math.abs(localSong.currentTime-creditElapsed/1000)>.15)localSong.currentTime=creditElapsed/1000;
    localSong.play().then(()=>{prompt?.remove();prompt=null}).catch(e=>{
      if(!dead&&!prompt&&e.name==='NotAllowedError'){
        prompt=btn('播放片尾曲',playLocal,'creditAudio');stage.append(prompt)
      }
    });
  }
  if(location.protocol==='file:'&&settings.music){
    localSong=new Audio(SCORE_MEDIA.credits);localSong.volume=channelVolume('music')*.78;playLocal()
  }
  function visibility(){
    if(document.hidden){video?.pause();localSong?.pause()}
    else if(!dead){playVideo();playLocal()}
  }
  document.addEventListener('visibilitychange',visibility);
  return {
    localTime(){
      return localSong&&!localSong.paused&&localSong.readyState>=2?localSong.currentTime*1000:null
    },
    paint(ms){
      const t=ms/1000;
      let idx=memoryCuts.length-1;
      while(idx>0&&memoryCuts[idx]>t)idx--;
      if(shot!==idx){shot=idx;still.src='./assets/video/memory-'+idx+'.webp'}
      let moving=false;
      if(video&&!failed){try{
        const drift=t-video.currentTime;
        // A host without HTTP byte ranges may reset to frame zero on any seek.
        const canSeek=video.seekable?.length>0&&video.seekable.end(video.seekable.length-1)>=t;
        if(canSeek&&Math.abs(drift)>.43&&video.readyState>=1&&!video.seeking&&t-lastSeek>1.5){
          lastSeek=t;video.currentTime=Math.min(t,101.95)
        }
        // Gradual correction keeps a long shot continuous across audio-device drift.
        if(!video.seeking&&video.readyState>=2){
          const speed=Math.abs(drift)<.035?1:1+clamp(drift*.56,-.18,.30);
          if(Math.abs(speed-video.playbackRate)>.008)video.playbackRate=speed
        }
        moving=video.readyState>=2&&Math.abs(drift)<.38;
        video.style.opacity=moving?'1':'0';
      }catch{moving=false;stillsOnly()}}else if(video)video.style.opacity='0';
      const u=moving?video.currentTime:t,stamp=moving?Math.round(u*20):1680;
      let alpha=clamp((u-82.31)*4,0,1)*clamp((86.39-u)/.7,0,1);
      if(!moving)alpha=idx===14?1:0;
      svg.style.opacity=String(alpha);
      if(alpha)note.setAttribute('transform','matrix('+paperTransforms[clamp(stamp-1646,0,paperTransforms.length-1)].join(' ')+')');
      intro.style.opacity=String(clamp(Math.min((t-4.05)/1.2,(12.05-t)/1.1),0,1));
    },
    dispose(){
      dead=true;document.removeEventListener('visibilitychange',visibility);
      for(const m of [video,localSong])if(m)try{m.onerror=null;m.pause();m.removeAttribute('src');m.load()}catch{}
    }
  }
}
function replayCreditFilm(){
  if(mode!=='title'||fadeBusy||modal)return;
  soundInit();$('title').hidden=true;showstartCredits(true)
}
