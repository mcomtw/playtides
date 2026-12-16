'use strict';
(function(){
 const root=document.getElementById('boot-loader'),track=root.querySelector('.bootTrack');
 const face=document.createElement('div');face.className='loading-character';
 face.innerHTML='<div class="character-art"><div class="character-hair"></div><div class="character-head"><i></i><i></i><b></b></div><div class="character-body"></div><div class="character-arm"></div></div><div class="character-copy"><small>街口會遇見誰</small><strong></strong><span></span></div>';
 root.querySelector('.bootPrint').insertBefore(face,root.querySelector('.bootTrack'));
 const people=[['林予安','從臺北回東港的你，帶著相機記錄三次迎王。','#57748c','#292321'],['阿公','在街口等你的人，總說飯湯會留一碗。','#dfe4d7','#e2e5d8'],['真姨','予安的姑姑。她會提醒你相機背好。','#c96c61','#4f352b'],['小禾','予安的表妹，長大後仍會把合照的位置留給你。','#e9b650','#362820'],['阿哲','一起走在遷船隊伍旁的東港朋友。','#cb6a43','#29241f'],['淑琴姐','帶你看王船與迎王習俗的人。','#45938b','#302720'],['榮和師','熟悉王船工藝的師傅。','#667d96','#929087']];
 let at=Math.floor(Math.random()*people.length);
 function showPerson(){const p=people[at++%people.length];face.style.setProperty('--shirt',p[2]);face.style.setProperty('--hair',p[3]);face.querySelector('strong').textContent=p[0];face.querySelector('span').textContent=p[1];face.classList.remove('greet');void face.offsetWidth;face.classList.add('greet')}
 showPerson();const peopleTimer=setInterval(showPerson,3600);
 const dock=document.createElement('div');dock.id='loading-dock';dock.innerHTML='<div class="load-boat"><div class="load-boat-gray"></div><div class="load-boat-color"></div></div><span>載入中</span><b>0%</b>';
 const source=root.querySelector('.boatPrint');for(const target of dock.querySelectorAll('.load-boat>div'))target.append(source.cloneNode(true));document.body.append(dock);
 const scenecard=document.createElement('div');scenecard.id='scene-ready';scenecard.innerHTML='<small>下一幕</small><strong>正在準備場景</strong><span>請稍候</span>';document.getElementById('scene-fade').append(scenecard);
 const facts=[...root.querySelectorAll('.bootTips span')].map(s=>s.textContent);let tip=Math.floor(Math.random()*facts.length);let text=root.querySelector('.bootTips');
 text.replaceChildren();const fact=document.createElement('span');fact.textContent=facts[tip];text.append(fact);setInterval(()=>{tip=(tip+1+Math.floor(Math.random()*(facts.length-1)))%facts.length;fact.classList.remove('fresh');fact.textContent=facts[tip];void fact.offsetWidth;fact.classList.add('fresh')},4700);
 let actual=0,target=5,boot=true,hold=false;const begun=performance.now();
 setInterval(()=>{if(boot&&!hold)target=Math.max(target,Math.min(24,5+(performance.now()-begun)/900))},280);
 function paint(){actual+=Math.min(2.3,Math.max(.055,(target-actual)*.09));actual=Math.min(target,actual);root.querySelector('#boot-bar').style.width=actual.toFixed(1)+'%';root.querySelector('#boot-pct').textContent=Math.floor(actual)+'%';track.setAttribute('aria-valuenow',String(Math.floor(actual)));dock.style.setProperty('--fill',actual.toFixed(1)+'%');dock.querySelector('b').textContent=Math.floor(actual)+'%';if(boot)requestAnimationFrame(paint)}
 requestAnimationFrame(paint);
 const expected=['game.css','three.r128.min.js','crowd.js','coast.js','display.js','sound.js','world.js','vessels.js','characters.js','places.js','story.js','score.js','drizzle.js','game.js'];
 const observer=typeof PerformanceObserver==='function'?new PerformanceObserver(()=>{if(!boot||hold)return;let seen=0;for(const p of performance.getEntriesByType('resource')){if(expected.some(n=>p.name.endsWith('/'+n)))seen++}target=Math.max(target,8+Math.floor(seen/expected.length*35))}):null;
 try{observer?.observe({type:'resource',buffered:true})}catch{}
 const api={
  phase(n,label){hold=true;target=Math.max(target,n);if(label)root.querySelector('#boot-status').textContent=label},
  finish(){target=100;actual=100;paint();boot=false;clearInterval(peopleTimer);observer?.disconnect();dock.classList.add('done')},
  transition(label){dock.classList.remove('done');dock.classList.add('active');scenecard.classList.add('show');scenecard.querySelector('strong').textContent=label||'正在準備場景';scenecard.querySelector('span').textContent='檢查下一幕的畫面與聲音';dock.querySelector('span').textContent='載入中';dock.style.setProperty('--fill','12%');dock.querySelector('b').textContent='12%';},
  step(n,label){dock.style.setProperty('--fill',n+'%');dock.querySelector('b').textContent=n+'%';if(label)scenecard.querySelector('span').textContent=label},
  endTransition(){dock.style.setProperty('--fill','100%');dock.querySelector('b').textContent='100%';setTimeout(()=>{dock.classList.remove('active');scenecard.classList.remove('show')},450)},
  cache(count,total){dock.classList.add('active');dock.querySelector('span').textContent='預載中';dock.style.setProperty('--fill',(100*count/total).toFixed(1)+'%');dock.querySelector('b').textContent=count+' / '+total},
  cacheDone(){dock.classList.remove('active')}
 };window.GameLoading=api;
})();
