// The PNG remains the visible lettering. Light and moving fire live in this
// small additive layer, in the coordinate system of the original artwork.
(()=>{
  const title=document.getElementById('title'),sheet=document.getElementById('port-flame');
  if(!sheet)return;
  const ctx=sheet.getContext('2d',{alpha:true}),media=matchMedia('(prefers-reduced-motion: reduce)');
  if(!ctx)return;
  const PI=Math.PI;
  const fires=[
    // Source, trail, plume width, phase
    [153,353,[[193,302],[202,251],[185,218],[173,172]],37,0],
    [528,465,[[536,395],[631,330],[644,259],[701,200],[722,146]],41,1.9],
    [192,706,[[216,660],[278,620],[306,561],[309,511]],29,3.3],
    [563,479,[[595,446],[595,415],[606,381]],19,5.4],
    [227,798,[[237,753],[205,715],[199,657]],25,3.6]
  ];
  let raf=0,last=0,active=false;
  const sparks=Array.from({length:27},(_,i)=>[i%fires.length,Math.random(),Math.random()*6.28,Math.random()]);
  function glow(x,y,r,energy){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba(255,156,30,'+energy+')');
    g.addColorStop(.36,'rgba(252,74,10,'+energy*.52+')');
    g.addColorStop(1,'rgba(246,45,0,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  function tongue(x,y,knots,w,t,hot){
    const path=[[x,y,w*.31]],n=knots.length;
    for(let i=0;i<n;i++){
      const [u,v]=knots[i],f=(i+1)/n;
      const dx=f*(28*Math.sin(t*4.1-f*6)+12*Math.sin(t*7.9-f*10));
      const dy=f*f*(Math.sin(t*4.8+2*f)*24+11*Math.sin(t*9.7-f*5));
      path.push([u+dx+(hot?-6:0),v+dy+(hot?41:0)*f*f,w*(1-f)*(.61+.32*Math.sin(t*5.2-f*9))])
    }
    const grad=ctx.createLinearGradient(0,y,0,path[n][1]);
    grad.addColorStop(0,'rgba(255,151,32,0)');
    grad.addColorStop(.32,hot?'rgba(255,205,91,.88)':'rgba(255,78,2,.82)');
    grad.addColorStop(.77,hot?'rgba(255,145,26,.82)':'rgba(255,76,0,.64)');
    grad.addColorStop(1,'rgba(229,35,0,.05)');
    ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(x,y);
    for(let side of [1,-1]){
      const curve=side===1?path:path.slice().reverse();
      for(let i=1;i<=n;i++){
        const [a,b,r]=curve[i-1],[u,v,k]=curve[i];
        const mx=(b+v)*.5;
        ctx.bezierCurveTo(a+side*r,mx,u+side*k,mx,u+side*k,v)
      }
    }
    ctx.closePath();ctx.fill()
  }
  function frame(now){
    if(!active)return;
    raf=requestAnimationFrame(frame);
    if(now-last<32)return;
    last=now;
    const t=now/1000;
    ctx.clearRect(0,0,1254,1254);
    ctx.globalCompositeOperation='lighter';
    for(const [x,y,k,width,phase] of fires){
      const q=t+phase;
      const e=.43+.12*Math.sin(q*6)+.09*Math.sin(q*9);
      glow(x,y-56,width*4,e);
      tongue(x,y,k,width,q,false);tongue(x,y,k,width*.45,q,true)
    }
    for(const [index,seed,phase,rate] of sparks){
      const [x,y,knots]=fires[index],end=knots[knots.length-1];
      const f=(seed+t*(.32+rate*.4))%1,bright=Math.sin(f*PI);
      const px=x+(end[0]-x)*f+Math.sin(phase+f*6)*53+65*f*f;
      const py=y+(end[1]-y-100)*f;
      const s=(2+rate*3)*bright;
      ctx.beginPath();ctx.ellipse(px,py,s*.62,1.58*s,.45+.38*Math.cos(phase+t),0,2*PI);
      ctx.fillStyle='rgba(255,183,70,'+bright+')';ctx.fill();
      glow(px,py,12,.32*bright)
    }
  }
  function size(){
    const w=Math.min(900,Math.max(1,Math.ceil(sheet.clientWidth*Math.min(2,devicePixelRatio||1))));
    if(sheet.width!==w||sheet.height!==w){sheet.width=w;sheet.height=w;ctx.setTransform(w/1254,0,0,w/1254,0,0)}
  }
  function sync(){
    const run=!media.matches&&!document.body.classList.contains('reduced')&&!title.hidden&&!document.hidden&&
      !document.getElementById('boot-loader')&&document.getElementById('overlay').hidden;
    if(active===run)return;
    active=run;
    if(run){size();raf=requestAnimationFrame(frame)}
    else{cancelAnimationFrame(raf);ctx.clearRect(0,0,1254,1254)}
  }
  const watch=new MutationObserver(sync);
  for(const e of [title,document.getElementById('overlay')])watch.observe(e,{attributes:true,attributeFilter:['hidden']});
  watch.observe(document.body,{childList:true,attributes:true,attributeFilter:['class']});
  addEventListener('resize',size);document.addEventListener('visibilitychange',sync);
  media.addEventListener?.('change',sync);sync()
})();
