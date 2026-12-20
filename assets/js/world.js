"use strict";
'use strict';
const $ = id => document.getElementById(id);
const world = $('world');
const fx = $('fx');
const ink = fx.getContext('2d');
let gl = null; // Managed by Three.js WebGLRenderer (with 2D Canvas fallback)
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b-a)*t;
const PI = Math.PI;
const camera = {x:0, y:1.61, baseY:1.61, z:0, yaw:0, pitch:0};
let walkBobPhase = 0, walkBobAmp = 0, walkBobPitch = 0, currentMoveSpeed = 3.9, sprintFov = 0, lastStepHalf = 0;
let useLowQuality = false, exhibitQuality=false;
let sceneView;
let visualTime = 0;
let drawWidth = 1;
let drawHeight = 1;

const palette = {
  cabinet:['#304549','#64716c','#d7c395',1.04], title:['#274a57','#a48163','#b28665',0.78], day:['#8caeb2','#bbb99e','#cfb57e',1.02],
  eve:['#54747b','#a4866e','#e2a46d',.84], night:['#122537','#485362','#876e58',.58],
  dawn:['#344e64','#a68275','#b99172',.77], after:['#62858d','#adaba0','#dab480',.92],
  house:['#2f4a4e','#6c6c58','#946f4e',.86], storm:['#30474c','#687c78','#8d8871',.66],
  train:['#708e91','#b8c5a5','#d1b18a',.91],
  launch:['#132038','#3e506b','#9e7356',.86],
  space:['#03060e','#050914','#0b1326',.92]
};
const rgbCache = new Map();
function rgb(hex) {
  if(Array.isArray(hex))return hex;
  if (!rgbCache.has(hex)) rgbCache.set(hex, [1,3,5].map(i => parseInt(hex.slice(i,i+2),16)/255));
  return rgbCache.get(hex);
}

// ============================================================================
// THREE.JS r128 FULL PBR RENDERER (Z -> -Z right-handed exact parity)
// Real-time PCFSoftShadowMap, ACESFilmicToneMapping, Night Lantern PointLights,
// Soft Fog, & 3D Hardware Depth-Tested King Boat Fire/Smoke (Zero Layer Glitch!)
// ============================================================================
// Settle the keel into the spent offerings while the flames still cover it.
function shoreHullHeight(view,seconds){
  if(view.name==='title')return .68;
  if(view.name!=='sea'&&view.name!=='easter_beach')return 0;
  const u=view.name==='easter_beach'?1:clamp((seconds-17.6)/4.4,0,1);
  return lerp(.68,-.10,u*u*(3-2*u));
}
function ritualHeat(seconds){
  if(seconds<7||seconds>=25.4)return 0;
  const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
  const pulse=settings.reduced?1:1+.055*Math.sin(seconds*5.3)+.032*Math.sin(seconds*9.7);
  return (.12+.88*ease((seconds-7)/4.25))*(1-ease((seconds-17.65)/7.75))*pulse;
}
// Times are the 32 main transients of the in-game stereo firecracker cue.
// The strands follow the heap on the sand. Share the same hinges, clock and
// debris trajectories between the depth-tested scene and the canvas renderer.
const shoreSalute=(()=>{
  const marks=[4.55,4.66,4.78,4.88,5.02,5.11,5.19,5.30,5.38,5.46,5.55,5.62,5.70,5.77,5.85,5.92,
               5.99,6.06,6.13,6.20,6.27,6.33,6.40,6.46,6.52,6.58,6.64,6.70,6.76,6.82,6.89,6.96];
  // Match the boat's rotation. Sections of the ground ring light in both directions.
  function rim(a,inset=0){
    const s=Math.sin(a),c=Math.cos(a),x=(8.48-inset)*c,z=(4.56-inset)*s;
    return [x*.99156+z*.12963,.035+inset*.335,29.6-x*.12963+z*.99156]
  }
  const hits=marks.map((time,i)=>{
    const side=i%2?1:-1,step=i>>1,angle=-Math.PI/2+side*(step+.5)*Math.PI/16;
    const [x,y,z]=rim(angle);
    return {time,side,x,y,z,angle,big:i%5===0||i>28};
  });
  function pair(g,h,i){
    const a=h.angle,delta=Math.PI/32;
    const A=rim(a-delta),B=rim(a+delta);
    rod(g,A,B,.035,'#90221a',5);
    const len=Math.hypot(A[0]-B[0],A[2]-B[2]),n=Math.ceil(len/(useLowQuality?.21:.153));
    function red(p,q,k){
      rod(g,p,q,.049,k%2?'#fc3f20':'#d32014',5,.05);
      rod(g,p.map((x,j)=>x*.21+q[j]*.79),q,.051,'#ffbd40',5);
    }
    for(let k=0;k<n;k++){
      const t=a-delta+2*delta*(k+.5)/n,p=rim(t);
      for(const s of [-1,1]){
        const q=rim(t+.009,s*.194);q[1]=.036;
        red(p,q,i+k);
      }
    }
    if(i%3!==2){
      let prev=rim(a);
      for(let k=1;k<10;k++){
        const pt=rim(a+.017*Math.sin(k),k*.274);
        rod(g,prev,pt,.028,'#a12211',5);
        const end=rim(a+.03*(k%2?1:-1),k*.274-.074);
        red(pt,end,k);prev=pt;
      }
    }
  }
  function paint(sec,brush,low,calm){
    let left=0,right=0;
    for(let i=0;i<hits.length;i++){
      const h=hits[i],t=sec-h.time,{x,y,z,big,side}=h;
      if(t<-.15)break;
      if(t<0){
        const u=1+t/.15;
        brush.flare(x,y+.05+u*.035,z-.11,.13+.10*u,.78,false);
        continue;
      }
      const strength=big?1:.73;
      if(t<.19){
        const a=strength*Math.exp(-t/.072);
        if(i%3!==2){
          const pt=rim(h.angle,1.76);
          brush.flare(pt[0],pt[1]+.08,pt[2],1.12,calm?.12:a*.93,false);
        }
        if(side<0)left=Math.max(left,a);else right=Math.max(right,a);
        if(!calm)brush.flare(x,y,z-.15,1.85*strength+2.1*t,a*1.16,true);
        brush.flare(x,y,z-.18,.32+strength*.50,calm?.19:a*1.52,false);
      }
      if(t<2.72&&(!low||i%4<2)){
        const u=t/2.72,scale=(.54+1.82*Math.sqrt(t)+.56*t)*strength;
        const alpha=Math.min(1,t*17)*Math.pow(1-u,1.72)*(low?.66:.42);
        const drift=.58*t*t+side*Math.sin(i*4.32)*t*.75;
        brush.cloud(x+drift,y+.87*t+.33*Math.sin(t*2.7+i)*t,z-.18-.42*t,
                    scale,alpha,i*2.31+side*.65*t,t<.16&&!calm);
      }
      if(!calm&&t<.36){
        const count=low?5:big?14:9;
        for(let k=0;k<count;k++){
          const a=2.39996*k+3.52*i,ttl=.125+.033*((k+3*i)%8);
          if(t>=ttl)continue;
          const v=(3+((k+7*i)%6)*.8)*strength;
          const vx=v*Math.cos(a),vy=v*Math.sin(a)+.42,vz=Math.sin(4*i+1.71*k)*2.7;
          const px=x+vx*t,py=y+vy*t-5.8*t*t,pz=z-.095+vz*t;
          if(py<-.02)continue;
          const l=(.048+.015*(k%4))*(1-t/ttl);
          brush.strip(px,py,pz,vx*l,(vy-11.6*t)*l,vz*l,.016+.011*(1-t/ttl),t<ttl*.45?0:1);
        }
      }
      // Curling paper first tumbles, then settles flat on the sand.
      const scraps=calm?2:low?3:7;
      for(let k=0;k<scraps;k++){
        const n=7*i+k,vx=Math.cos(n*2.39)*(.8+n%5*.61),vy=.63+Math.sin(n*4.13)*2.63;
        const vz=-.18+1.67*Math.sin(n*2.7),land=(vy+Math.sqrt(vy*vy+10.8*(y+.062)))/5.4;
        const u=Math.min(t,land),fall=u<land;
        const drift=(1-Math.exp(-u*1.95))*.51;
        const px=x+vx*drift+.37*u,py=y+vy*u-2.7*u*u,pz=z+vz*drift-.18;
        const a=n*2.41+u*(8+n%11),size=.072+(n%4)*.022;
        brush.strip(px,py,pz,size*Math.cos(a),fall?size*Math.sin(a):0,fall?.036*Math.cos(2*a):size*Math.sin(a),.044+.027*Math.cos(a*2),2+n%4);
      }
    }
    return {left,right};
  }
  let smoke;
  function vapor(){
    if(smoke)return smoke;
    const c=document.createElement('canvas');c.width=c.height=192;
    const ctx=c.getContext('2d'),rand=randomer(19243);
    for(let j=0;j<170;j++){
      const angle=rand()*Math.PI*2,r=Math.sqrt(rand())*66,sz=6+rand()*24+(66-r)*.24;
      const cx=96+Math.cos(angle)*r,cy=96+Math.sin(angle)*r*.87;
      const gradient=ctx.createRadialGradient(cx,cy,0,cx,cy,sz);
      const light=Math.floor(223-rand()*41-(cy-96)*.56);
      gradient.addColorStop(0,'rgba('+light+','+(light+1)+','+(light+6)+',.41)');
      gradient.addColorStop(1,'rgba(208,212,222,0)');
      ctx.fillStyle=gradient;ctx.fillRect(cx-sz,cy-sz,sz*2,sz*2);
    }
    smoke=c;return c;
  }
  const colors=['#fff3ae','#ff991f','#da2614','#861b11','#ff5632','#edb947'];
  return {hits,pair,paint,vapor,colors};
})();

function createRenderer() {
  if (typeof THREE === 'undefined') return null;
  let webgl;
  try {
    webgl = new THREE.WebGLRenderer({
      canvas: world,
      antialias: !useLowQuality,
      alpha: false,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
  } catch (e) {
    console.warn('Three.js WebGLRenderer init failed, falling back:', e);
    return null;
  }

  webgl.shadowMap.enabled = true;
  webgl.shadowMap.type = THREE.PCFSoftShadowMap;
  webgl.outputEncoding = THREE.sRGBEncoding;
  webgl.toneMapping = THREE.ACESFilmicToneMapping;
  webgl.toneMappingExposure = 1.08;
  webgl.setPixelRatio(1);

  const scene = new THREE.Scene();
  let shadowView=null,shadowTime=-1,shadowCam='',shadowSize=0;
  webgl.shadowMap.autoUpdate=false;
  const threeCam = new THREE.PerspectiveCamera(60, 16 / 9, 0.075, 280);
  const dynamicRoot = new THREE.Group();
  scene.add(dynamicRoot);

  // Ambient Hemisphere + Shadow-Casting Sun/Moon Directional Light
  const hemiLight = new THREE.HemisphereLight(0xdcebf2, 0x4c4238, 0.90);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4e0, 1.25);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = useLowQuality ? 1024 : 2048;
  sunLight.shadow.mapSize.height = useLowQuality ? 1024 : 2048;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 120;
  sunLight.shadow.camera.left = -36;
  sunLight.shadow.camera.right = 36;
  sunLight.shadow.camera.top = 36;
  sunLight.shadow.camera.bottom = -36;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Indoor / Gallery warm key light
  const fillLight = new THREE.PointLight(0xffddb0, 0, 32, 1.45);
  scene.add(fillLight);

  // Warm Taiwanese Lantern PointLights for eve / night / temple / street
  const lanternLights = [];
  for (let i = 0; i < 3; i++) {
    const pl = new THREE.PointLight(0xffb45c, 0, 26, 1.6);
    scene.add(pl);
    lanternLights.push(pl);
  }

  // Dynamic King Boat Firelights
  const fireLight = new THREE.PointLight(0xff7824, 0, 52, 1.3);
  scene.add(fireLight);
  const fireLight2 = new THREE.PointLight(0xffb44c, 0, 26, 1.45);
  scene.add(fireLight2);

  // ---------------- 3D DEPTH-TESTED KING BOAT FIRE, GLOW, EMBERS & SMOKE ----------------
  function makeParticleTex(kind) {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const ctx = c.getContext('2d');
    if (kind === 'flame') {
      const g = ctx.createRadialGradient(64, 82, 4, 64, 64, 58);
      g.addColorStop(0.00, 'rgba(255,252,215,1.0)');
      g.addColorStop(0.28, 'rgba(255,196,82,0.92)');
      g.addColorStop(0.60, 'rgba(244,104,36,0.55)');
      g.addColorStop(1.00, 'rgba(220,60,20,0.0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(64, 6);
      ctx.bezierCurveTo(108, 42, 114, 96, 64, 122);
      ctx.bezierCurveTo(14, 96, 20, 42, 64, 6);
      ctx.fill();
    } else if (kind === 'glow') {
      const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
      g.addColorStop(0.00, 'rgba(255,192,98,0.85)');
      g.addColorStop(0.35, 'rgba(245,130,52,0.38)');
      g.addColorStop(1.00, 'rgba(240,100,32,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    } else if (kind === 'ember') {
      const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 56);
      g.addColorStop(0.00, 'rgba(255,244,185,1.0)');
      g.addColorStop(0.35, 'rgba(255,165,68,0.85)');
      g.addColorStop(1.00, 'rgba(250,95,30,0.0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
    } else {
      // Soft multi-lobe smoke puff
      for (let j = 0; j < 7; j++) {
        const a = j * 2.1, r = j === 0 ? 0 : 14 + (j % 3) * 8;
        const x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r * 0.82, sz = 28 + (j % 2) * 12;
        const g = ctx.createRadialGradient(x, y, 2, x, y, sz);
        g.addColorStop(0.0, 'rgba(130,126,122,0.58)');
        g.addColorStop(0.55, 'rgba(105,104,104,0.30)');
        g.addColorStop(1.0, 'rgba(90,90,92,0.0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - sz, y - sz, sz * 2, sz * 2);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  const flameTex = makeParticleTex('flame');
  const glowTex = makeParticleTex('glow');
  const emberTex = makeParticleTex('ember');
  const smokeTex = makeParticleTex('smoke');

  const boatFxGroup = new THREE.Group();
  boatFxGroup.visible = false;
  scene.add(boatFxGroup);

  const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, transparent: true, opacity: 0.72,
    blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false, fog: false
  }));
  boatFxGroup.add(glowSprite);

  const flameSprites = [];
  const FLAME_COUNT = useLowQuality ? 14 : 24;
  for (let i = 0; i < FLAME_COUNT; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: flameTex, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false, fog: false
    }));
    boatFxGroup.add(sp);
    flameSprites.push(sp);
  }

  const smokeSprites = [];
  const SMOKE_COUNT = useLowQuality ? 14 : 26;
  for (let i = 0; i < SMOKE_COUNT; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: smokeTex, transparent: true, opacity: 0.45,
      color: new THREE.Color(0x9a938b),
      depthTest: true, depthWrite: false, fog: true
    }));
    boatFxGroup.add(sp);
    smokeSprites.push(sp);
  }

  const emberSprites = [];
  const EMBER_COUNT = useLowQuality ? 26 : 52;
  for (let i = 0; i < EMBER_COUNT; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: emberTex, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false, fog: false
    }));
    boatFxGroup.add(sp);
    emberSprites.push(sp);
  }

  // Build the red cases once. Advancing the draw range consumes each pair.
  function makeSalute(){
    const node=new THREE.Group();
    node.name='shore-salute';scene.add(node);
    const g=geom(),begin=[];
    shoreSalute.hits.forEach((h,i)=>{begin.push(g.data.length/7);shoreSalute.pair(g,h,i)});
    const count=g.data.length/7;
    begin.push(count);
    const pos=[],col=[];
    for(let j=0;j<g.data.length;j+=7){
      pos.push(g.data[j],g.data[j+1],-g.data[j+2]);
      for(let k=3;k<=5;k++)col.push(Math.pow(g.data[j+k],2.2));
    }
    const cases=buildBufferGeo(pos,col);
    const shell=new THREE.Mesh(cases,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,toneMapped:false}));
    shell.name='paper-cases';node.add(shell);
    const vapor=new THREE.CanvasTexture(shoreSalute.vapor());vapor.encoding=THREE.sRGBEncoding;
    const puffs=[],flashes=[];
    function sprite(pool,index,smoke){
      if(pool[index])return pool[index];
      const obj=new THREE.Sprite(new THREE.SpriteMaterial({
        map:smoke?vapor:glowTex,transparent:true,depthTest:true,depthWrite:false,
        fog:false,toneMapped:false,blending:smoke?THREE.NormalBlending:THREE.AdditiveBlending
      }));
      obj.renderOrder=smoke?4:6;node.add(obj);pool.push(obj);return obj;
    }
    // One dynamic mesh for the spark streaks and folded paper. Depth testing
    // keeps the cordon, onlookers and other foreground objects in front.
    const ribbons=new THREE.BufferGeometry(),points=new THREE.BufferAttribute(new Float32Array(384*18),3),
      shades=new THREE.BufferAttribute(new Float32Array(384*18),3);
    points.setUsage(THREE.DynamicDrawUsage);shades.setUsage(THREE.DynamicDrawUsage);
    ribbons.setAttribute('position',points);ribbons.setAttribute('color',shades);
    const streaks=new THREE.Mesh(ribbons,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true,toneMapped:false}));
    streaks.frustumCulled=false;streaks.name='sparks-paper';node.add(streaks);
    const inks=shoreSalute.colors.map(c=>new THREE.Color(c).convertSRGBToLinear());
    let hot=0,haze=0,n=0;
    const brush={
      cloud(x,y,z,d,a,r,lit){
        const puff=sprite(puffs,haze++,true);
        puff.visible=true;puff.position.set(x,y,-z);puff.scale.set(d*1.15,d,1);
        puff.material.rotation=r;puff.material.opacity=a;
        puff.material.color.setHex(lit?0xffc487:0xe6ebff);
      },
      flare(x,y,z,d,a,warm){
        const flash=sprite(flashes,hot++,false);
        flash.visible=true;flash.position.set(x,y,-z);flash.scale.set(d,d,1);
        flash.material.map=warm?glowTex:emberTex;
        flash.material.opacity=Math.min(1,a);flash.material.color.setHex(warm?0xffb454:0xffffff);
      },
      strip(x,y,z,dx,dy,dz,w,kind){
        const color=inks[kind],ground=y<-.05;
        const scale=w*.5/Math.max(.0001,Math.hypot(dx,ground?dz:dy));
        const sx=-(ground?dz:dy)*scale,sy=ground?0:dx*scale,sz=ground?dx*scale:0;
        for(let v=0;v<6;v++){
          const side=(v===0||v===3||v===5)?-1:1,end=v===2||v>=4?1:0;
          points.setXYZ(n,x+sx*side-dx*end,y+sy*side-dy*end,-z-sz*side+dz*end);
          shades.setXYZ(n++,color.r,color.g,color.b);
        }
      }
    };
    return (view,time)=>{
      node.visible=view.name==='sea';
      if(!node.visible)return;
      node.position.set(view.shipX,0,29.6-view.shipZ);
      let index=0;
      while(index<shoreSalute.hits.length&&time>=shoreSalute.hits[index].time)index++;
      cases.setDrawRange(begin[index],count-begin[index]);shell.visible=index<begin.length-1;
      for(const sp of flashes)sp.visible=false;
      for(const sp of puffs)sp.visible=false;
      n=hot=haze=0;
      if(time>=4.39&&time<10.2){
        const {left,right}=shoreSalute.paint(time,brush,useLowQuality,settings.reduced);
        if(time<7&&!settings.reduced){
          const j=Math.max(0,index-1);
          const l=shoreSalute.hits[j&~1],r=shoreSalute.hits[j|1];
          fireLight.position.set(l.x,.68,-l.z);
          fireLight2.position.set(r.x,.68,-r.z);
          fireLight.intensity=left*3.35;fireLight2.intensity=right*3.35;
        }
      }
      if(time>=10.2&&index){
        if(!node.userData.landed){
          shoreSalute.paint(10.2,brush,useLowQuality,settings.reduced);
          node.userData.landed=n;
        }else return;
      }else node.userData.landed=0;
      streaks.visible=n!==0;ribbons.setDrawRange(0,n);
      if(n){
        points.updateRange.count=shades.updateRange.count=n*3;
        points.needsUpdate=shades.needsUpdate=true;
      }
    }
  }
  let tickSalute=null;

  // All ritual effects use the boat's own coordinates. No screen-space overlay.
  function buildBurn(){
    const root=new THREE.Group();
    scene.add(root);
    root.visible=false;
    let seed=712398;
    const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const bytes=new Uint8Array(128*128*4);
    for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(rnd()*256);
    const noise=new THREE.DataTexture(bytes,128,128,THREE.RGBAFormat);
    noise.wrapS=noise.wrapT=THREE.RepeatWrapping;
    noise.minFilter=noise.magFilter=THREE.LinearFilter;
    noise.needsUpdate=true;
    const age={value:-7},wind={value:0},field={value:noise},reduced={value:0};
    const uniforms={burnAge:age,flowTime:wind,fieldTex:field,calm:reduced};
    const coords=[],uvs=[],spec=[],triangles=[];
    function sheet(x,y,z,w,h,delay,type){
      const n=coords.length/3;
      for(let k=0;k<4;k++){
        coords.push(x,y,z);uvs.push(k===0||k===3?0:1,k<2?0:1);
        spec.push(w,h,delay,type);
      }
      triangles.push(n,n+1,n+2,n,n+2,n+3);
    }
    // From the paper offerings on the sand to the gunwales and raised deck.
    for(let layer=0;layer<3;layer++){
      const count=[10,15,21][layer];
      for(let i=0;i<count;i++){
        const x=13.45*((i+.5)/count-.5)+.19*(rnd()-.5),u=Math.abs(x/6.82);
        const hull=2.16-.72*u*u*u,delay=.19*rnd()+.044*Math.abs(x);
        if(layer===0)sheet(x,2.5+.88*u**3,-.82,4.5,5.4+rnd()*4.5,delay+1.70,1);
        if(layer===1)sheet(x,2.21+1.16*u**3,.65,2.66,3.6+4.7*rnd(),delay+1.18,1);
        if(layer===2)sheet(x,.12+.58*rnd()+.29*u**3,hull+.12*rnd(),1.8+.64*rnd(),2.5+3.55*rnd(),delay,0);
      }
    }
    // Low flames follow the perimeter, then catch beneath both sides of the keel.
    for(const hit of shoreSalute.hits){
      const a=hit.angle;
      sheet(7.9*Math.cos(a),.075,-4.06*Math.sin(a),1.68,1.30+rnd()*1.11,hit.time-6.94,0);
      sheet(6.77*Math.cos(a),.57,-2.86*Math.sin(a),1.78,1.89+rnd()*1.29,hit.time-6.39,0);
    }
    for(const [x,h,delay] of [[-5.57,8.82,3.65],[-1.2,11.30,2.48],[4.67,9.15,4.17]]){
      for(let i=0;i<5;i++){
        const f=i/5;
        sheet(x+(rnd()-.45)*.75,3.15+(h-3.45)*f+.53*rnd(),.62+.4*rnd(),2.08+1.16*rnd(),3.1+1.88*rnd(),delay+(h-3.45)*f*.66,2);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geo.setAttribute('plume',new THREE.Float32BufferAttribute(spec,4));
    // Drop the rear plume layer on low settings while keeping the hull and masts.
    const fullIndex=new THREE.Uint16BufferAttribute(triangles,1);
    const compactIndex=new THREE.Uint16BufferAttribute(triangles.filter((v,i)=>{
      const k=Math.floor(i/6);
      return k>=25||k>=10&&k%3!==0;
    }),1);
    geo.setIndex(fullIndex);
    const mat=new THREE.ShaderMaterial({
      uniforms,transparent:true,depthTest:true,depthWrite:false,toneMapped:false,
      vertexShader:`
        uniform float burnAge,flowTime,calm;
        attribute vec4 plume;
        varying vec2 st;
        varying vec3 phase;
        void main(){
          st=uv;
          float deck=step(.5,plume.w),sail=step(1.5,plume.w);
          float time=burnAge-plume.z;
          float ignite=smoothstep(0.,1.5,time);
          float fall=1.-smoothstep(10.4,18.35-deck*2.-sail*2.3,burnAge);
          float power=ignite*fall;
          float seed=position.x*5.123+position.y*4.3;
          float wave=sin(flowTime*3.4+seed)+.55*sin(flowTime*6.2+seed*3.);
          float high=plume.y*(.35+.65*power)*(.98+(.11-.075*calm)*wave);
          float height=high*uv.y;
          vec3 p=position;
          p.y+=height;
          p.x+=(uv.x-.5)*plume.x+height*(.095+.048*sin(flowTime*1.6+position.x*.62));
          phase=vec3(seed,power,plume.w);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        uniform sampler2D fieldTex;
        uniform float flowTime,calm;
        varying vec2 st;
        varying vec3 phase;
        void main(){
          if(phase.y<.005)discard;
          float y=st.y,t=flowTime,s=phase.x;
          float mast=step(1.5,phase.z);
          vec2 q=vec2(st.x*3.6+s,y*4.8-t*(2.8+.34*sin(s)));
          vec2 sw=texture2D(fieldTex,q*vec2(.54,.42)/128.).rg-.5;
          float x=st.x*2.-1.+sw.r*(.40+.9*y)+.12*y*sin(9.*y-t*3.+s);
          vec2 v=q+sw*1.58;
          float a=texture2D(fieldTex,v/128.).b;
          float b=texture2D(fieldTex,(v*2.43+vec2(.4,t*.8))/128.).a;
          float c=texture2D(fieldTex,(v*5.7+sw*3.)/128.).g;
          float turbulence=(a-.5)*.69+(b-.5)*.36+(c-.5)*.18;
          float heat=1.02-y*1.12-abs(x)*(.74+.22*y)+turbulence*(.6+.75*y);
          float base=smoothstep(-.02,.21+.26*mast,y+.13*turbulence-.06*abs(x));
          float edge=smoothstep(0.,.20,st.x)*smoothstep(0.,.20,1.-st.x)
                     *base*smoothstep(0.,.05,y)*smoothstep(0.,.15,1.-y);
          heat-=mast*.34*(1.-smoothstep(.0,.47,y));
          float alpha=smoothstep(-.16,.23,heat)*edge*phase.y;
          vec3 col=mix(vec3(.86,.095,.008),vec3(1.,.455,.012),smoothstep(-.1,.34,heat));
          col=mix(col,vec3(1.,.84,.21),smoothstep(.27,.68,heat));
          col=mix(col,vec3(1.,.995,.84),smoothstep(.63,.94,heat));
          gl_FragColor=vec4(col,alpha*(.88-.13*mast));
        }`
    });
    const fire=new THREE.Mesh(geo,mat);
    fire.frustumCulled=false;fire.renderOrder=3;root.add(fire);

    // Wind carries small incandescent splinters above the moving flame front.
    const flying=new THREE.BufferGeometry(),sparks=[];
    for(let i=0;i<320;i++)sparks.push(rnd(),rnd(),rnd());
    flying.setAttribute('position',new THREE.Float32BufferAttribute(sparks,3));
    const grains=new THREE.Points(flying,new THREE.ShaderMaterial({
      uniforms:{...uniforms,pixels:{value:1}},transparent:true,depthWrite:false,
      blending:THREE.AdditiveBlending,toneMapped:false,
      vertexShader:`
        uniform float pixels,flowTime,burnAge,calm;
        varying float light;
        void main(){
          float i=position.x,p=fract(position.y+flowTime*(.23+.32*position.z));
          float x=(i-.5)*12.6;
          float life=smoothstep(.23,2.,burnAge-abs(x)*.048)*(1.-smoothstep(11.,18.3,burnAge));
          float height=p*(3.+11.*position.z)*(.3+.7*life);
          vec3 pos=vec3(x+.65*sin(7.*p+21.*i+flowTime)+height*p*.32,1.05+height,2.28+sin(i*55.+p*3.));
          vec4 eye=modelViewMatrix*vec4(pos,1.);
          gl_Position=projectionMatrix*eye;
          gl_PointSize=clamp(pixels*(.103+.167*position.z)/max(1.,-eye.z),1.5,9.);
          light=life*1.42*(1.-p*p)*smoothstep(.0,.09,p)*(.68+.32*sin(100.*i+flowTime*6.));
        }`,
      fragmentShader:`
        varying float light;
        void main(){
          vec2 p=gl_PointCoord-.5;p.x+=p.y*.26;
          float k=1.-smoothstep(.03,.5,length(p*vec2(1.6,1.)));
          gl_FragColor=vec4(1.,.31+.55*k,.06+.35*k,light*k);
        }`
    }));
    grains.frustumCulled=false;grains.renderOrder=5;root.add(grains);

    // Scorch the actual painted boat and perforate only the linen, not the spars.
    const prepared=new WeakSet();
    function scorch(model,cloth){
      if(!model?.group||prepared.has(model))return;
      prepared.add(model);
      for(const obj of model.group.children){
        const m=obj.material;
        const fabric=cloth&&!!m.map;
        m.customProgramCacheKey=()=>fabric?'linen5':cloth?'rigging5':'planks5';
        m.onBeforeCompile=shader=>{
          Object.assign(shader.uniforms,uniforms);
          shader.vertexShader='varying vec3 boatP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nboatP=position;');
          shader.fragmentShader='uniform float burnAge,flowTime; uniform sampler2D fieldTex; varying vec3 boatP;\n'+shader.fragmentShader.replace('#include <encodings_fragment>',`
            #include <encodings_fragment>
            if(burnAge>0.){
              vec2 pos=vec2(boatP.x+.58*boatP.z,boatP.y-.22*boatP.z);
              float grain=texture2D(fieldTex,pos*3.6/128.).r*.66+texture2D(fieldTex,pos*13./128.).g*.34;
              float front=burnAge-(abs(boatP.x)*.038+boatP.y*.72+.45)+(grain-.5)*2.45;
              float black=smoothstep(.08,2.45,front);
              vec3 charColor=vec3(.102,.062,.048)*(.48+grain);
              gl_FragColor.rgb=mix(gl_FragColor.rgb,charColor,black*.96);
              float rim=1.-smoothstep(.04,.64,abs(front-1.1));
              float coal=smoothstep(.64,.91,grain)*black*(1.-smoothstep(11.,15.,burnAge));
              gl_FragColor.rgb+=vec3(1.,.30,.026)*(rim*.85+coal*(.79+.18*sin(boatP.x*3.+flowTime*4.)));
              ${fabric?'if(front>1.3)discard;':''}
            }`);
        };
        m.needsUpdate=true;
      }
    }
    return view=>{
      const sec=view.ritual?.elapsed??0,beach=view.name==='sea';
      age.value=beach?sec-7:-7;
      root.visible=beach&&sec>=4.55&&sec<25.4;
      if(!beach)return;
      if(sec<22){scorch(view.ship?.body,false);scorch(view.ship?.sails,true)}
      if(!root.visible)return;
      geo.setIndex(useLowQuality?compactIndex:fullIndex);
      root.position.set(view.shipX,0,-view.shipZ);root.rotation.y=view.shipAngle||0;
      reduced.value=settings.reduced?1:0;
      wind.value=age.value*(settings.reduced?.32:1);
      grains.material.uniforms.pixels.value=world.height;
      flying.setDrawRange(0,settings.reduced?32:useLowQuality?90:320);
    };
  }
  const animateBurn=buildBurn();
  const ashTint=new THREE.Color(0xe6ded4),lowTint=new THREE.Color(0xff9750),midTint=new THREE.Color(0x967871),highTint=new THREE.Color(0x69646b);

  function updateThreeBoatFire(view) {
    animateBurn(view);
    const ritual = view.ritual?.elapsed ?? 0;
    const isTitle = view.name === 'title';
    if(view.name==='sea'&&!tickSalute)tickSalute=makeSalute();
    if(tickSalute)tickSalute(view,ritual);
    const isSeaBurn = view.name === 'sea' && ritual >= 7 && ritual < 25.4;
    if (!isTitle && !isSeaBurn) {
      boatFxGroup.visible = false;
      return;
    }
    boatFxGroup.visible = true;
    const sx = view.shipX || 0;
    const sz = view.shipZ || 29.6;
    const t = visualTime;

    if(isSeaBurn){
      // Preserve the title treatment. At the beach keep the foreground depth-tested.
      for(const sp of flameSprites)sp.visible=false;
      for(const sp of emberSprites)sp.visible=false;
      const u=ritual-7,heat=ritualHeat(ritual),clock=settings.reduced?t*.45:t;
      glowSprite.visible=true;
      glowSprite.position.set(sx,1.3+1.75*heat,-sz+2.5);
      glowSprite.scale.set(5+heat*14,3+heat*8,1);
      glowSprite.material.opacity=(.14+.30*heat)*Math.min(1,(25.4-ritual)*.85);
      const smokeRise=clamp(u/3.8,0,1);
      const fade=clamp((25.4-ritual)/4,0,1);
      for(let i=0;i<SMOKE_COUNT;i++){
        const sp=smokeSprites[i];
        sp.visible=true;
        const p=(clock*(.135+.007*(i%4))+i*.618034)%1;
        const lift=p*(4.5+smokeRise*10.5);
        const base=Math.sin(i*28.11)*(4.5-p*1.9);
        const x=base+lift*p*.43+(.35+p*.83)*Math.sin(i*3.1+clock*.91+p*5.);
        const radius=(2.2+3.8*smokeRise)*(1+p*1.15);
        sp.position.set(sx+x,1.22+lift,-sz-.8+Math.cos(i)*.7);
        sp.scale.set(radius,radius*.93,1);
        sp.material.rotation=i+Math.sin(p*3.+i)*.77;
        sp.material.opacity=fade*Math.sin(PI*p)*(.19+.51*smokeRise)*(useLowQuality?1.3:1);
        const grey=Math.max(1-clamp(u/2,0,1),clamp((u-11)/5,0,1));
        sp.material.color.copy(lowTint).lerp(midTint,clamp((p-.12)/.28,0,1))
          .lerp(highTint,clamp((p-.4)/.3,0,1)).lerp(ashTint,grey);
      }
      return;
    }
    const strength = 0.58;

    // Main warm aura glow centered right on the King Boat hull
    glowSprite.visible = true;
    glowSprite.position.set(sx, 2.1, -(sz - 0.4));
    const gSize = (10.5 + Math.sin(t * 5.2) * 0.8) * strength;
    glowSprite.scale.set(gSize * 1.45, gSize, 1);
    glowSprite.material.opacity = 0.56 * strength;

    // Volumetric flickering 3D flame tongues along the King Boat deck
    for (let i = 0; i < FLAME_COUNT; i++) {
      const sp = flameSprites[i];
      if (isTitle && i % 2 === 1) { sp.visible = false; continue; }
      sp.visible = true;
      const phase = t * (2.8 + (i % 4) * 0.42) + i * 1.73;
      const fx = sx - 5.2 + 10.4 * (i + 0.5) / FLAME_COUNT;
      const fz = sz - 0.55 + Math.cos(i * 2.95) * 0.85;
      const h = (2.2 + 1.35 * (0.5 + 0.5 * Math.sin(phase)) + 0.55 * Math.sin(i * 1.83)) * strength;
      const w = (1.15 + 0.55 * strength) * (0.85 + 0.25 * Math.cos(phase * 0.8));
      sp.position.set(fx + Math.sin(phase * 0.7) * 0.22, 0.85 + h * 0.42, -fz);
      sp.scale.set(w, h, 1);
      sp.material.opacity = clamp((0.68 + 0.22 * Math.sin(phase)) * strength, 0, 0.92);
    }

    // Rising dawn smoke plume behind/above the burning King Boat
    const heat = clamp((ritual - 7) / 2.8, 0, 1);
    const dying = clamp((ritual - 19) / 7, 0, 1);
    const smokeDensity = isTitle ? 0.25 : heat * (1 - dying * 0.88);
    for (let i = 0; i < SMOKE_COUNT; i++) {
      const sp = smokeSprites[i];
      if (smokeDensity < 0.02) { sp.visible = false; continue; }
      sp.visible = true;
      const p = (i * 0.61803399 + t * (0.11 + (i % 3) * 0.008)) % 1;
      const spread = (i % 2 ? 1 : -1) * (1.2 + 0.6 * Math.sin(i * 2.27));
      const lift = p * (7.2 + strength * 4.2);
      const px = sx + spread + p * p * 5.2 + Math.sin(t * 0.72 + i * 0.38 + p * 4) * (0.25 + p * 0.65);
      const pz = sz + 0.65 + Math.cos(i * 2.7) * 0.75;
      const szScale = 2.4 + p * 6.8;
      sp.position.set(px, 1.5 + lift, -pz);
      sp.scale.set(szScale, szScale * 0.85, 1);
      sp.material.rotation=0;
      sp.material.opacity = smokeDensity * Math.sin(p * Math.PI) * 0.38;
      sp.material.color.setHex(p < 0.24 ? 0xb59578 : dying > 0.6 ? 0x9e9d99 : 0x6b6b6e);
    }

    // Rising glowing golden embers
    for (let i = 0; i < EMBER_COUNT; i++) {
      const sp = emberSprites[i];
      sp.visible = true;
      const p = (t * (0.40 + (i % 5) * 0.075) + i * 0.173) % 1;
      const seed = Math.sin((i + 2) * 31.77);
      const px = sx + seed * (isTitle ? 5.6 : 6.4) + Math.sin(t * 1.5 + i) * 0.45 + p * p * 2.1;
      const py = 0.75 + p * (i % 4 === 0 ? 8.2 : 5.8) * strength;
      const pz = sz - 0.6 + Math.cos(i * 1.7) * 1.1;
      const es = (0.18 + 0.26 * (1 - p)) * strength;
      sp.position.set(px, py, -pz);
      sp.scale.set(es, es, 1);
      sp.material.opacity = (1 - p) * 0.88 * strength;
    }
  }

  const toLin = c => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));

  function buildBufferGeo(positions, colors, uvs) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    if (colors) geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    if (uvs) geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  }

  function mesh(g) {
    const data = g.data || [];
    const vertCount = Math.floor(data.length / 7);
    const triCount = Math.floor(vertCount / 3);

    let uvFlat = null;
    if (g.art && g.patches) {
      uvFlat = new Float32Array(vertCount * 2).fill(-1);
      for (const [at, values] of g.patches) uvFlat.set(values, at * 2);
    }

    const stdPos = [], stdCol = [];
    const glowPos = [], glowCol = [];
    const texPos = [], texCol = [], texUv = [];

    for (let t = 0; t < triCount; t++) {
      const i0 = t * 3, i1 = i0 + 1, i2 = i0 + 2;
      const o0 = i0 * 7, o1 = i1 * 7, o2 = i2 * 7;

      const isTex = uvFlat && uvFlat[i0 * 2] >= 0 && uvFlat[i1 * 2] >= 0 && uvFlat[i2 * 2] >= 0;
      const avgGlow = (data[o0 + 6] + data[o1 + 6] + data[o2 + 6]) / 3;

      const idxs = [i0, i2, i1];
      if (isTex) {
        for (const idx of idxs) {
          const o = idx * 7;
          texPos.push(data[o], data[o + 1], -data[o + 2]);
          texCol.push(1, 1, 1);
          texUv.push(uvFlat[idx * 2], 1 - uvFlat[idx * 2 + 1]);
        }
      } else if (avgGlow > 0.16) {
        for (const idx of idxs) {
          const o = idx * 7;
          glowPos.push(data[o], data[o + 1], -data[o + 2]);
          glowCol.push(toLin(clamp(data[o + 3], 0, 1)), toLin(clamp(data[o + 4], 0, 1)), toLin(clamp(data[o + 5], 0, 1)));
        }
      } else {
        for (const idx of idxs) {
          const o = idx * 7;
          stdPos.push(data[o], data[o + 1], -data[o + 2]);
          stdCol.push(toLin(clamp(data[o + 3], 0, 1)), toLin(clamp(data[o + 4], 0, 1)), toLin(clamp(data[o + 5], 0, 1)));
        }
      }
    }

    const group = new THREE.Group();
    const disposables = [];
    let artTex = null;

    if (stdPos.length > 0) {
      const geo = buildBufferGeo(stdPos, stdCol, null);
      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.78,
        metalness: 0.05,
        side: THREE.DoubleSide
      });
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      disposables.push(geo, mat);
    }

    if (glowPos.length > 0) {
      const geo = buildBufferGeo(glowPos, glowCol, null);
      const isSkyLike = stdPos.length === 0 && texPos.length === 0 && glowPos.length > 1500;
      const mat = new THREE.MeshBasicMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        fog: !isSkyLike,
        depthWrite: !isSkyLike
      });
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = false;
      m.receiveShadow = false;
      if (isSkyLike) m.renderOrder = -10;
      group.add(m);
      disposables.push(geo, mat);
    }

    if (texPos.length > 0 && g.art) {
      artTex = new THREE.CanvasTexture(g.art);
      artTex.encoding = THREE.sRGBEncoding;
      artTex.anisotropy = Math.min(g.pigment?(exhibitQuality?16:8):4, webgl.capabilities.getMaxAnisotropy());
      const geo = buildBufferGeo(texPos, null, texUv);
      const mat = g.screen ? new THREE.MeshBasicMaterial({map:artTex,side:THREE.DoubleSide,toneMapped:false}) : new THREE.MeshStandardMaterial({
        map: artTex,
        roughness: g.pigment ? .65 : 0.54,
        emissive: g.pigment ? 0xffffff : 0x000000, emissiveMap: g.pigment ? artTex : null, emissiveIntensity: g.pigment ? .085 : 0,
        metalness: 0.06,
        side: THREE.DoubleSide
      });
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      disposables.push(geo, mat, artTex);
    }

    return {
      isThree: true,
      group,
      disposables,
      art: g.art || null,
      artTex,
      rev: g.art ? (g.art.revision || 0) : -1,
      count: vertCount
    };
  }

  const batches=createCrowdBatches(webgl);
  const drawPool = [];
  let poolCursor = 0;

  function placeObject(obj, x = 0, y = 0, z = 0, angle = 0, lean = 0, unfold = 1, pitch = 0) {
    obj.rotation.order = 'YZX';
    obj.rotation.set(-pitch, angle, lean);
    if (Math.abs(unfold - 1) > 1e-4) {
      obj.scale.set(1, unfold, 1);
      obj.position.set(x, y + 1.83 * (1 - unfold), -z);
    } else {
      obj.scale.set(1, 1, 1);
      obj.position.set(x, y, -z);
    }
  }

  function draw(model, x = 0, y = 0, z = 0, angle = 0, lean = 0, unfold = 1, pitch = 0) {
    if (!model || !model.group) return;
    if (model.art && model.artTex && model.rev !== (model.art.revision || 0)) {
      model.artTex.needsUpdate = true;
      model.rev = model.art.revision || 0;
    }

    let node = model.group;
    if (node.parent === dynamicRoot) {
      let clone = drawPool[poolCursor++];
      if (!clone) {
        clone = new THREE.Group();
        drawPool.push(clone);
      } else {
        while (clone.children.length > 0) clone.remove(clone.children[0]);
      }
      for (const ch of node.children) clone.add(ch.clone(false));
      node = clone;
    }
    placeObject(node, x, y, z, angle, lean, unfold, pitch);
    dynamicRoot.add(node);
  }

  function configureAtmosphere(view, cam) {
    const profile = palette[view.style] || palette.day;
    const skyCol = new THREE.Color(profile[0]);
    const fogCol = new THREE.Color(profile[1]);
    const warmCol = new THREE.Color(profile[2]);
    const intensity = profile[3] || 0.9;

    scene.background = skyCol;
    
    const extent=view.name==='gallery'?11:view.name==='house'?13:36;
    const grazing=['title','eve','dawn'].includes(view.style);
    const texel=extent*2/sunLight.shadow.mapSize.width;
    sunLight.shadow.normalBias=Math.max(.014,texel*(grazing?1.75:.98));
    sunLight.shadow.bias=-Math.max(.00014,texel*(grazing?.026:.018));
    if(sunLight.shadow.camera.right!==extent){
      Object.assign(sunLight.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent});
      sunLight.shadow.camera.updateProjectionMatrix();
    }
    if(view.name==='gallery')fogCol.copy(skyCol);
    const fogNear = view.name==='gallery'?32:view.name === 'house' ? 11 : view.name === 'easter_space' ? 180 : 32;
    const fogFar = view.name==='gallery'?60:view.name === 'house' ? 34 : view.name === 'easter_space' ? 400 : 180;
    if (!scene.fog) scene.fog = new THREE.Fog(fogCol, fogNear, fogFar);
    else {
      scene.fog.color.copy(fogCol);
      scene.fog.near = fogNear;
      scene.fog.far = fogFar;
    }

    const isNight = view.style === 'night' || view.style === 'launch' || view.style === 'space';
    const isWarm = view.style === 'eve' || view.style === 'dawn' || view.style === 'title';

    hemiLight.color.copy(isNight ? new THREE.Color(0x527196) : isWarm ? new THREE.Color(0xf8d8ad) : new THREE.Color(0xe0f0f8));
    hemiLight.groundColor.copy(isNight ? new THREE.Color(0x232a33) : new THREE.Color(0x5c4f40));
    hemiLight.intensity = isNight ? 0.60 : view.name === 'house' ? 0.84 : 0.92 * intensity;

    const sunVec = view.style === 'night'
      ? [-18, 26, -34]
      : (view.style === 'eve' || view.style === 'dawn' || view.style === 'title')
        ? [28, 16, -36]
        : [24, 38, -28];

    sunLight.color.copy(isNight ? new THREE.Color(0x9bb8e0) : isWarm ? warmCol.clone().lerp(new THREE.Color(0xffffff), 0.35) : new THREE.Color(0xfff6e6));
    sunLight.intensity = view.name === 'house' ? 0.72 : isNight ? 0.58 : 1.24 * intensity;
    sunLight.position.set(cam.x + sunVec[0], sunVec[1], -cam.z + sunVec[2]);
    sunLight.target.position.set(cam.x, 0, -cam.z);
    sunLight.target.updateMatrixWorld();

    if(view.name==='title'||view.name==='sea'){
      hemiLight.groundColor.setHex(0x624534);
      hemiLight.color.setHex(isNight?0x6e8fa5:0xffe3c0);
      hemiLight.intensity=isNight?.48:.79;
      sunLight.intensity=isNight?.59:1.57;
      if(!isNight)sunLight.color.setHex(0xffcf94);
    }
    if (view.name === 'house') {
      if (view.lightsOff) {
        // Main ceiling lights off; dim warm amber glow from the standing floor lamp beside the kitchen!
        hemiLight.color.setHex(0x98b2c8);hemiLight.intensity=.48;
        sunLight.color.setHex(0xb8cfe0);sunLight.intensity=.30;sunLight.position.set(1,3,-14);
        fillLight.color.setHex(0xffc368);
        fillLight.intensity = 0.96 + 0.04 * Math.sin(visualTime * 3.1);
        fillLight.position.set(4.50, 1.32, -7.58);
      } else {
        fillLight.color.setHex(0xffd99e);
        fillLight.intensity = 1.55;
        fillLight.position.set(0, 2.75, -5.8);
      }
    } else if (view.name === 'gallery') {
      fillLight.color.setHex(0xffe7c2);
      fillLight.intensity = .77;
      fillLight.position.set(-4, 7, 9);
      sunLight.position.set(10,15,12);
      sunLight.intensity=.91;
      sunLight.target.position.set(0,1,0);
      sunLight.target.updateMatrixWorld();
      hemiLight.intensity=.87;
      hemiLight.groundColor.setHex(0xbca68f);
    } else {
      fillLight.intensity = 0;
    }

    // Warm Taiwanese street & temple lantern PointLights (real warm glow at eve/night/dawn!)
    const lanternActive = (view.street || view.name === 'temple') && (isWarm || isNight || view.style === 'after');
    if (lanternActive) {
      const flicker = 0.94 + 0.06 * Math.sin(visualTime * 4.5);
      const baseInt = isNight ? 2.1 : isWarm ? 1.55 : 0.75;
      const baseZ = Math.round(cam.z / 13) * 13;
      const zs = [baseZ - 12, baseZ + 2, baseZ + 16];
      for (let i = 0; i < 3; i++) {
        lanternLights[i].intensity = baseInt * flicker;
        lanternLights[i].position.set(i === 1 ? 0 : (i === 0 ? -3.2 : 3.2), 4.9, -zs[i]);
      }
    } else {
      for (const pl of lanternLights) pl.intensity = 0;
    }

    const elapsed = view.ritual?.elapsed ?? 0;
    const heat = view.name === 'title'
      ? 0.65
      : view.name==='sea'?ritualHeat(elapsed):0;

    if (heat > 0.001) {
      const fx=view.shipX||0, fz=-(view.shipZ||0),shore=view.name==='sea';
      const spread=clamp((elapsed-7)/3.3,0,1);
      fireLight.intensity = heat * (shore?6.55:5.2);
      fireLight.position.set(fx-(shore?2.45:0),shore?2.7+heat*.97:2.9+Math.sin(visualTime*7.1)*.25,fz+(shore?3.34:0));
      fireLight2.intensity = heat * (shore?4.9:2.6);
      fireLight2.position.set(fx+(shore?2.45+spread*.45:Math.cos(visualTime*5.2)*1.8),1.9,fz+(shore?3.05:Math.sin(visualTime*4.8)*1.2));
    } else {
      fireLight.intensity = fireLight2.intensity = 0;
    }

    webgl.toneMappingExposure = view.name==='gallery'?.82:view.name==='title'?1.07:view.lightsOff ? .89 : isNight ? 1.14 : view.name === 'house' ? 1.12 : 1.08;
  }

  function frame(view, cam) {
    if (!view) return;
    const w = world.width || 1, h = world.height || 1;
    webgl.setViewport(0, 0, w, h);

    const b = cameraBasis(cam);
    const a = lensScale();
    threeCam.aspect = drawWidth / Math.max(1, drawHeight);
    threeCam.fov = 2 * Math.atan(1 / Math.max(0.1, a[1])) * (180 / Math.PI);
    threeCam.near = 0.075;
    threeCam.far = 280;
    if(view.name==='gallery'){
      const lift=drawHeight<550?.005:drawWidth<=740?.042:.019;
      threeCam.setViewOffset(w,h,0,Math.round(h*lift),w,h);
    }else if(threeCam.view?.enabled)threeCam.clearViewOffset();
    threeCam.updateProjectionMatrix();

    threeCam.position.set(cam.x, cam.y, -cam.z);
    threeCam.up.set(b.up[0], b.up[1], -b.up[2]);
    threeCam.lookAt(cam.x + b.forward[0], cam.y + b.forward[1], -(cam.z + b.forward[2]));

    configureAtmosphere(view, cam);
    airLight(view,hemiLight,sunLight,scene.fog,lanternLights);
    updateThreeBoatFire(view);

    while (dynamicRoot.children.length > 0) dynamicRoot.remove(dynamicRoot.children[0]);
    poolCursor = 0;

    if (view.sky) {
      draw(view.sky, cam.x, 0, cam.z, view.skyDrift ? visualTime * 0.0022 : 0);
    }
    seaDawn(view);tideFrame(view.sky);
    if(view.finish)view.finish.amount.value=useLowQuality?0:1;
    if(view.surf){tideFrame(view.surf);draw(view.surf)}
    if (view.fixed) draw(view.fixed);
    if(view.treasury){
      const age=view.ritual?.elapsed||0,bed=age>=22&&view.ashBank?view.ashBank:view.treasury;
      const burn=clamp((age-6.4)/9,0,1);
      if(bed===view.treasury&&bed.group)for(const part of bed.group.children){
        if(part.material?.color)part.material.color.setRGB(1-.90*burn,1-.93*burn,1-.94*burn);
      }
      draw(bed,view.shipX,0,view.shipZ,view.shipAngle);
    }

    const elapsed = view.ritual?.elapsed ?? 0;
    if (view.ship) {
      const moving = view.shipRolling ? clamp((performance.now() - view.shipRolling) / 1000, 0, 3.0) * 0.72 : 0;
      const lowering = view.ritual ? clamp((elapsed - 20.2) / 1.8, 0, 1) : 0;
      const rolledZ = view.shipZ - moving;
      const shipY = shoreHullHeight(view,elapsed);
      draw(elapsed >= 22 ? view.ship.charred : view.ship.body, view.shipX, shipY, rolledZ, view.shipAngle);
      if (!view.street && (view.name === 'title' || view.name === 'gallery' || (view.ritual && elapsed >= 1.5))) {
        const rise = !view.ritual ? 1 : clamp((elapsed - 1.5) / 2.5, 0, 1);
        if (elapsed < 22) {
          draw(view.ship.sails, view.shipX, shipY, rolledZ, view.shipAngle, 0, Math.max(0.03, rise * (1 - lowering)));
        }
      }
    }

    batches?.begin();
    for (const actor of view.people) {
      if (actor.hidden) continue;
      let ax, ay, az, aAngle = actor.angle || 0, aLean = 0, aPitch = 0, walkPhase = 0;
      if (actor.pusher) {
        const t = view.shipRolling ? clamp((performance.now() - view.shipRolling) / 1000, 0, 3) : 0;
        const step = t > 0 && t < 3 ? Math.sin(t * 10 + actor.phase) : 0;
        ax = actor.x; ay = 0.024 * Math.abs(step); az = actor.z - t * 0.72; aLean = step * 0.025; walkPhase = t > 0 && t < 3 ? t * 10 + actor.phase : 0;
      } else {
        [ax, ay, az] = actorOffset(actor, view);
        walkPhase = actor.walkPhase||0;
      }
      if (actor.fallUntil && visualTime < actor.fallUntil) {
        const elapsedF = visualTime - (actor.fallStart || 0);
        const remainF = actor.fallUntil - visualTime;
        let fallAmt = 1;
        if (elapsedF < 0.16) {
          // Stage 1: Initial stumble / recoil lean back
          fallAmt = (elapsedF / 0.16) * 0.22;
        } else if (elapsedF < 0.62) {
          // Stage 2: Accelerating gravity tumble down!
          const u = (elapsedF - 0.16) / 0.46;
          fallAmt = 0.22 + 0.78 * (u * u);
        } else if (elapsedF < 0.78) {
          // Stage 2b: Tiny comical bounce on hitting ground
          const b = Math.sin(((elapsedF - 0.62) / 0.16) * Math.PI);
          fallAmt = 1.0 - 0.08 * b;
        } else if (remainF < 0.65) {
          // Stage 4: Smoothly pushing back up to standing
          const u = remainF / 0.65;
          fallAmt = u * u * (3 - 2 * u);
        }
        aPitch = 1.42 * fallAmt;
        ay += 0.13 * fallAmt;
      }
      if(actor.extra&&!actor.pusher){
        const dx=ax-cam.x,dy=ay+.92-cam.y,dz=az-cam.z;
        const zf=dx*b.forward[0]+dy*b.forward[1]+dz*b.forward[2];
        const sx=dx*b.right[0]+dz*b.right[2];
        if(zf < -1.9 || Math.abs(sx)>(zf+1.9)/a[0]+1.7)continue;
      }
      if (actor.mesh && actor.mesh.animate) {
        actor.mesh.animate(visualTime, actor, walkPhase);
        if(actor.mesh.contact&&view.street)actor.mesh.contact.position.y=.036;
      }
      if(batches&&actor.mesh?.isThreeHuman){
        placeObject(actor.mesh.group,ax,ay,az,aAngle,aLean,1,aPitch);
        batches.add(actor.mesh.group,actor.extra?Math.hypot(ax-cam.x,az-cam.z):0);
      }else draw(actor.mesh, ax, ay, az, aAngle, aLean, 1, aPitch);
    }

    batches?.flush(dynamicRoot);
    // Keep held story props dynamically locked to their holder's position & rotation
    if (view.props && !handMotion) {
      if (view.id === 'street18' && view.props.book && !view.props.book.hidden) {
        const gp = view.people.find(a => a.person === 'grandpa');
        if (gp && gp.pose === 'holdBook') {
          const ang = gp.angle || 0;
          view.props.book.x = gp.x + Math.sin(ang) * 0.29;
          view.props.book.z = gp.z - Math.cos(ang) * 0.29;
          view.props.book.y = 0.655;
          view.props.book.angle = ang;
        }
      }
      if (view.id === 'march24' && view.props.drawing && !view.props.drawing.hidden) {
        const holder = view.people.find(a => (a.person === 'kid' || a.person === 'mother') && a.pose === 'holdArt');
        if (holder) {
          const ang = holder.angle || 0;
          const dist = holder.person === 'kid' ? 0.22 : 0.26;
          view.props.drawing.x = holder.x + Math.sin(ang) * dist;
          view.props.drawing.z = holder.z - Math.cos(ang) * dist;
          view.props.drawing.y = holder.person === 'kid' ? 0.52 : 0.66;
          view.props.drawing.angle = ang;
          view.props.drawing.pitch = -1.35;
        }
      }
    }
    if (view.customDraws) {
      for (const d of view.customDraws) {
        if (d.mesh && !d.hidden) {
          draw(d.mesh, d.x || 0, d.y || 0, d.z || 0, d.angle || 0, d.tilt || 0, d.unfold ?? 1, d.pitch || 0);
          if(d.scale!=null)d.mesh.group?.scale.setScalar(d.scale);
        }
      }
    }
    if (view.roadside) drawRoadside(view, draw);
    if (view.travel) {
      for (let i = 0; i < 12; i++) {
        const z = 62 - ((visualTime * 11 + i * 13) % 156);
        draw(view.travel, 6, 0, z);
      }
    }

    const now=performance.now(),key=view.name==='gallery'?String(view.street):[cam.x.toFixed(1),cam.z.toFixed(1),view.lightsOff,!!view.street].join('/');
    if(view.pavement){
      updateRaindrops(view);
      if(view.rainSet&&!settings.reduced){
        view.rainSet.lines.visible=true;
        dynamicRoot.add(view.rainSet.lines)
      }
    }
    const change=shadowView!==view||shadowSize!==sunLight.shadow.mapSize.width||shadowCam!==key;
    if(change||forceEyesOpen||(view.name!=='gallery'&&now-shadowTime>(useLowQuality?110:exhibitQuality?28:48))){
      webgl.shadowMap.needsUpdate=true;shadowView=view;shadowTime=now;shadowCam=key;shadowSize=sunLight.shadow.mapSize.width;
    }
    webgl.render(scene, threeCam);
  }

  function drop(model) {
    if (!model) return;
    if (model.disposables) {
      for (const d of model.disposables) {
        if (d && typeof d.dispose === 'function') d.dispose();
      }
      model.disposables.length = 0;
    }
  }

  function quality(){
    const size=Math.min(webgl.capabilities.maxTextureSize,useLowQuality?1024:exhibitQuality?4096:2048);
    const sh=sunLight.shadow;
    if(sh.mapSize.width!==size){sh.map?.dispose();sh.map=null;sh.mapSize.set(size,size);sh.needsUpdate=true;}
  }
  function park(){
    dynamicRoot.clear();shadowView=null;shadowTime=-1;
    if(sunLight.shadow.map){sunLight.shadow.map.dispose();sunLight.shadow.map=null}
    webgl.renderLists.dispose();webgl.shadowMap.needsUpdate=true;
  }
  return { isThree: true, webgl, mesh, frame, drop, quality, park, surface: world };
}

let renderer;
try { renderer = createRenderer(); } catch (error) { console.error('3D 初始化失敗',error); }
if(!renderer) renderer=createCanvasRenderer();
if (!renderer) document.body.classList.add('no3d');

let renderScale=1,frameCost=20,slowSeconds=0,fastSeconds=0;
function paceFrame(ms){
  if(!renderer?.isThree||useLowQuality||exhibitQuality||mode!=='play'||modal||transitioning||ms>240||ms<3)return;
  frameCost+=.09*(ms-frameCost);
  slowSeconds=frameCost>34?slowSeconds+ms:0;
  fastSeconds=frameCost<20?fastSeconds+ms:0;
  const start=renderScale;
  if(slowSeconds>1800&&start>.76)renderScale-=.125;
  if(fastSeconds>5500&&start<1)renderScale+=.125;
  if(start!==renderScale){slowSeconds=fastSeconds=0;resize()}
}
function resize() {
  const pixels=Math.max(1,innerWidth*innerHeight);
  const target=useLowQuality?Math.min(1,Math.sqrt(1500000/pixels)):exhibitQuality?Math.min(2.5,Math.max(1.45,devicePixelRatio||1)):Math.min(1.65,devicePixelRatio||1);
  const dpr=(exhibitQuality||useLowQuality?1:renderScale)*Math.min(target,Math.sqrt((exhibitQuality?8294400:4200000)/pixels),7680/Math.max(1,innerWidth,innerHeight));
  drawWidth = innerWidth;
  drawHeight = innerHeight;
  world.width = Math.max(1,Math.round(drawWidth*dpr));
  world.height = Math.max(1,Math.round(drawHeight*dpr));
  if(renderer?.isThree && renderer.webgl){
    renderer.webgl.setSize(world.width, world.height, false);
  }
  if(renderer?.surface&&renderer.surface!==world){renderer.surface.width=world.width;renderer.surface.height=world.height;}
  fx.width = world.width; fx.height = world.height;
  ink.setTransform(dpr,0,0,dpr,0,0);
}
addEventListener('resize',resize);
resize();

function cameraBasis(cam) {
  const s=Math.sin(cam.yaw), c=Math.cos(cam.yaw), p=Math.sin(cam.pitch), q=Math.cos(cam.pitch);
  return {right:[c,0,-s],up:[-s*p,q,-c*p],forward:[s*q,p,c*q]};
}

function createCanvasRenderer(separate=false) {
  // Keep full perspective and collision behavior when graphics acceleration is unavailable.
  const surface=(separate||gl)?document.createElement('canvas'):world;
  const ctx=surface.getContext('2d',{alpha:false});
  if(!ctx)return null;
  if(surface!==world){surface.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none';world.after(surface);document.body.append($('fx'),$('vignette'));}
  let lastDraw=-1;
  let previousView;
  let previousCamera;
  function mesh(g){
    const faces=[];
    const d=g.data, texUV=new Map();
    for(const [at,coords] of g.patches||[])for(let j=0;j<coords.length;j+=2)texUV.set(at+j/2,[coords[j]*g.art.width,coords[j+1]*g.art.height]);
    const identical=(a,b)=>d[a]===d[b]&&d[a+1]===d[b+1]&&d[a+2]===d[b+2];
    for(let i=0;i<d.length;i+=21){
      const polygon=d.length-i>=42&&identical(i,i+21)&&identical(i+14,i+28)&&Math.abs(d[i+3]-d[i+24])<.005&&Math.abs(d[i+4]-d[i+25])<.005&&Math.abs(d[i+5]-d[i+26])<.005;
      const indices=polygon?[i,i+7,i+14,i+35]:[i,i+7,i+14];
      const points=indices.map(n=>[d[n],d[n+1],d[n+2]]);
      const lo=Math.min(...points.map(a=>a[1])),hi=Math.max(...points.map(a=>a[1]));
      if(hi<.01&&hi-lo>.03){if(polygon)i+=21;continue;}
      const floor=hi<.20&&hi-lo<.001&&(Math.max(...points.map(a=>a[0]))-Math.min(...points.map(a=>a[0]))>3||Math.max(...points.map(a=>a[2]))-Math.min(...points.map(a=>a[2]))>3);
      faces.push({points,uv:texUV.has(i/7)?indices.map(n=>texUV.get(n/7)):null,color:[d[i+3],d[i+4],d[i+5]],glow:d[i+6],floor,level:hi});
      if(polygon)i+=21;
    }
    return {faces,art:g.art};
  }
  function frame(view,cam,force=false){
    const now=performance.now();
    if(!force&&view===previousView&&cam===previousCamera&&now-lastDraw<(view.name?.startsWith("easter_")?15:35))return;
    lastDraw=now;previousView=view;previousCamera=cam;
    const W=surface.width,H=surface.height;
    const b=cameraBasis(cam), lens=lensScale();
    const sx=W*lens[0]/2,sy=H*lens[1]/2;
    const prof=palette[view.style]||palette.day;
    const fog=rgb(prof[1]);
    const gradient=ctx.createLinearGradient(0,0,0,H*.73);
    gradient.addColorStop(0,prof[0]);gradient.addColorStop(.62,prof[0]);gradient.addColorStop(1,prof[1]);
    ctx.fillStyle=gradient;ctx.fillRect(0,0,W,H);
    if(view.name==='title'||view.name==='sea'){
      const sun=project(29,12,140,cam);
      const px=(sun?.x??drawWidth*.78)*W/drawWidth,py=(sun?.y??drawHeight*.39)*H/drawHeight;
      const spread=H*(view.style==='night'?.10:.24);
      const halo=ctx.createRadialGradient(px,py,0,px,py,spread);
      halo.addColorStop(0,view.style==='night'?'#e8dbb55a':'#ffd2a278');halo.addColorStop(1,'#ffbd8600');ctx.fillStyle=halo;
      ctx.fillRect(px-spread,py-spread,spread*2,spread*2);
    }
    const elapsed=view.ritual?.elapsed??0;
    const heat=view.name==='title'?.49:ritualHeat(elapsed)*.88;
    const floors=[],shapes=[];
    const far=view.name==='house'?30:200;
    const light=view.lightsOff?.48:prof[3];
    function append(model,mx=0,my=0,mz=0,angle=0,lean=0,unfold=1,pitch=0,scale=1){
      if(!model)return;
      const c=Math.cos(angle),s=Math.sin(angle),k=Math.cos(lean),j=Math.sin(lean);
      if(model!==view.fixed&&!model.shorePair){
        const d1=mx-cam.x,d2=mz-cam.z;
        if(d1*b.forward[0]+d2*b.forward[2]<-13||Math.hypot(d1,d2)>far+6)return;
      }
      for(const f of model.faces){
        let depth=0,averageX=0,averageZ=0;
        const xyz=f.points.map(v=>{
          if(scale!==1)v=v.map(q=>q*scale);
          const h=1.83+(v[1]-1.83)*unfold,vy=h*Math.cos(pitch)-v[2]*Math.sin(pitch),vz=h*Math.sin(pitch)+v[2]*Math.cos(pitch);const x=k*v[0]-j*vy;
          const ax=c*x-s*vz+mx-cam.x,ay=j*v[0]+k*vy+my-cam.y,az=s*x+c*vz+mz-cam.z;
          const z=ax*b.forward[0]+ay*b.forward[1]+az*b.forward[2];
          depth+=z;averageX+=ax;averageZ+=az;
          return [ax*b.right[0]+az*b.right[2],ax*b.up[0]+ay*b.up[1]+az*b.up[2],z];
        });
        if(xyz.every(v=>v[2]<.13)||depth/f.points.length>far)continue;
        const clipped=[];
        for(let i=0;i<xyz.length;i++){
          const a=xyz[i],o=xyz[(i+1)%xyz.length];
          if(a[2]>=.13)clipped.push(a);
          if((a[2]<.13)!==(o[2]<.13)){
            const t=(.13-a[2])/(o[2]-a[2]);clipped.push([lerp(a[0],o[0],t),lerp(a[1],o[1],t),.13]);
          }
        }
        if(clipped.length<3)continue;
        const points=clipped.map(v=>[W/2+v[0]/v[2]*sx,H/2-v[1]/v[2]*sy]);
        if(points.every(p=>p[0]<0)||points.every(p=>p[0]>W)||points.every(p=>p[1]<0)||points.every(p=>p[1]>H))continue;
        const z=depth/xyz.length;
        const haze=clamp((z-(view.name==='house'?11:31))/(view.name==='house'?39:154),0,.92);
        const warmth=heat*Math.max(0,1-Math.hypot(cam.x+averageX/xyz.length-(view.shipX||0),cam.z+averageZ/xyz.length-(view.shipZ||0))/32);
        const color=f.color.map((n,i)=>Math.round(clamp(lerp(lerp(n*(light+warmth*.42)+[.15,.05,.008][i]*warmth,n,f.glow),fog[i],haze),0,1)*255));
        const ready={points,art:model.art,uv:xyz.every(p=>p[2]>=.13)?f.uv:null,color:`rgb(${color.join(',')})`,z,level:f.level};
        (f.floor?floors:shapes).push(ready);
      }
    }
    append(view.fixed);
    if(view.treasury)append(elapsed>=22&&view.ashBank?view.ashBank:view.treasury,view.shipX,0,view.shipZ,view.shipAngle);
    if(view.salutePairs)for(let i=0;i<view.salutePairs.length;i++){
      if(elapsed<shoreSalute.hits[i].time)append(view.salutePairs[i]);
    }
    if(view.ship){
      const z=view.shipZ-(view.shipRolling?clamp((now-view.shipRolling)/1000,0,3)*.72:0);
      const shipY=shoreHullHeight(view,elapsed);
      append(elapsed>=22?view.ship.charred:view.ship.body,view.shipX,shipY,z,view.shipAngle);
      if(!view.street&&(view.name==='title'||view.name==='gallery'||(view.ritual&&elapsed>=1.5))&&elapsed<22){
        const rise=!view.ritual?1:clamp((elapsed-1.5)/2.5,0,1);
        const lowering=view.ritual?clamp((elapsed-20.2)/1.8,0,1):0;
        append(elapsed>=12?view.ship.darkSails:view.ship.sails,view.shipX,shipY,z,view.shipAngle,0,Math.max(.03,rise*(1-lowering)));
      }
    }
    for(const actor of view.people){
      if(actor.hidden)continue;
      if(actor.mesh?.sprite){
        const foot=project(actor.x,0,actor.z,cam),head=project(actor.x,1.16,actor.z,cam);
        if(!foot||!head||foot.depth>far)continue;
        const height=(foot.y-head.y)*H/drawHeight,width=height*.60;
        if(height<=0||foot.x<-width||foot.x>drawWidth+width)continue;
        shapes.push({sprite:crowdTile(actor,cam),x:foot.x*W/drawWidth-width/2,y:head.y*H/drawHeight,width,height,z:foot.depth});
        continue;
      }
      if(actor.pusher){const t=view.shipRolling?clamp((performance.now()-view.shipRolling)/1000,0,3):0;
        const step=t>0&&t<3?Math.sin(t*10+actor.phase):0;
        append(actor.mesh,actor.x,.024*Math.abs(step),actor.z-t*.72,actor.angle,step*.025);continue;}
      append(actor.mesh,...actorOffset(actor,view),actor.angle);
    }
    if(view.customDraws)for(const d of view.customDraws){
      if(!d.mesh||d.hidden)continue;
      if(d.id==='earth'){paintSoftwareEarth(ctx,d,cam,W,H);continue}
      append(d.mesh,d.x||0,d.y||0,d.z||0,d.angle||0,d.tilt||0,d.unfold??1,d.pitch||0,d.scale??1);
    }
    if(view.roadside)drawRoadside(view,append);
    if(view.travel)for(let i=0;i<12;i++)append(view.travel,6,0,62-((visualTime*11+i*13)%156));
    floors.sort((a,b)=>a.level-b.level||b.z-a.z);shapes.sort((a,b)=>b.z-a.z);
    function paint(list){
      for(const shape of list){
        if(shape.sprite){ctx.drawImage(shape.sprite,shape.x,shape.y,shape.width,shape.height);continue;}
        ctx.beginPath();
        ctx.moveTo(...shape.points[0]);
        for(let i=1;i<shape.points.length;i++)ctx.lineTo(...shape.points[i]);
        ctx.closePath();ctx.fillStyle=shape.color;ctx.fill();
        if(shape.uv&&shape.art)for(let k=1;k<shape.points.length-1;k++){
          const ids=[0,k,k+1];imageTriangle(ctx,shape.art,ids.map(i=>shape.uv[i]),ids.map(i=>({x:shape.points[i][0],y:shape.points[i][1]})));
        }
      }
    }
    paint(floors);paint(shapes);
  }
  return {mesh,frame,drop:()=>{},surface};
}
function lensScale() {
  const aspect = drawWidth/drawHeight;
  const fovBoost = settings.reduced ? 0 : sprintFov;
  const y = Math.min(sceneView?.name==='easter_pad'?1.42:1.63,1.91*aspect) * (1 - fovBoost);
  return [y/aspect,y];
}
function project(x,y,z,cam=camera) {
  const b=cameraBasis(cam), a=lensScale();
  const d=[x-cam.x,y-cam.y,z-cam.z];
  const dot=v=>d[0]*v[0]+d[1]*v[1]+d[2]*v[2];
  const depth=dot(b.forward);
  if(depth<=.17) return null;
  return {x:(.5+dot(b.right)*a[0]/(2*depth))*drawWidth,y:(.5-dot(b.up)*a[1]/(2*depth))*drawHeight,depth};
}
function face(g,a,b,c,col,glow=0) {
  const u=b.map((v,i)=>v-a[i]), v=c.map((w,i)=>w-a[i]);
  const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  const mag=Math.hypot(...n)||1;
  const shade = glow ? 1 : .70+.30*Math.abs((n[0]*-.28+n[1]*.90+n[2]*-.32)/mag);
  const color=rgb(col).map(x=>x*shade);
  for (const point of [a,b,c]) g.data.push(...point,...color,glow);
}
function quad(g,a,b,c,d,col,glow=0) {face(g,a,b,c,col,glow);face(g,a,c,d,col,glow);}
function box(g,x,y,z,w,h,d,col,glow=0) {
  const [xa,xb,ya,yb,za,zb] = [x-w/2,x+w/2,y-h/2,y+h/2,z-d/2,z+d/2];
  const a=[xa,ya,za], b=[xb,ya,za], c=[xb,yb,za], e=[xa,yb,za], f=[xa,ya,zb], k=[xb,ya,zb], l=[xb,yb,zb], m=[xa,yb,zb];
  quad(g,a,b,c,e,col,glow);quad(g,k,f,m,l,col,glow);quad(g,f,a,e,m,col,glow);
  quad(g,b,k,l,c,col,glow);quad(g,e,c,l,m,col,glow);quad(g,f,k,b,a,col,glow);
}
function rod(g,a,b,r,col,ends=7,rEnd=r,glow=0) {
  const axis=b.map((x,i)=>x-a[i]);
  const length=Math.hypot(...axis) || 1;
  const t=axis.map(n=>n/length);
  const tmp=Math.abs(t[1])<.85?[0,1,0]:[1,0,0];
  const right=[t[1]*tmp[2]-t[2]*tmp[1],t[2]*tmp[0]-t[0]*tmp[2],t[0]*tmp[1]-t[1]*tmp[0]];
  const m=Math.hypot(...right)||1;
  const q=right.map(n=>n/m);
  const u=[t[1]*q[2]-t[2]*q[1],t[2]*q[0]-t[0]*q[2],t[0]*q[1]-t[1]*q[0]];
  const tip=(p,radius,i)=>p.map((n,j)=>n+radius*(q[j]*Math.cos(i*2*PI/ends)+u[j]*Math.sin(i*2*PI/ends)));
  for(let i=0;i<ends;i++){
    const x=tip(a,r,i),y=tip(a,r,i+1),z=tip(b,rEnd,i+1),w=tip(b,rEnd,i);
    quad(g,x,y,z,w,col,glow);face(g,a,y,x,col,glow);face(g,b,w,z,col,glow);
  }
}
function cyl(g,x,y,z,r,h,col,s=8,rt=r,glow=0){rod(g,[x,y,z],[x,y+h,z],r,col,s,rt,glow);}
function roof(g,x,y,z,w,d,raise,col,trim='#d2a35a') {
  const run = [-.5,-.42,-.30,-.16,0,.16,.30,.42,.5];
  const ridge = q=>y+raise*(1-Math.abs(q)*1.80)+.28*Math.pow(Math.abs(q)*2,5.5);
  for(let k=0;k<run.length-1;k++) {
    const r=run[k], t=run[k+1];
    quad(g,[x-w/2,ridge(r),z+d*r],[x+w/2,ridge(r),z+d*r],[x+w/2,ridge(t),z+d*t],[x-w/2,ridge(t),z+d*t],col);
  }
  // Eave fascia trim & underside rafters
  for(const s of [-1,1]){
    box(g,x,ridge(.5*s)-.06,z+s*d*.49,w*1.02,.09,.12,trim,.08);
  }
  // Glazed tile ribs along both slopes
  const ribCount = useLowQuality?10:Math.max(8,Math.min(42,Math.round(w*2.1)));
  for(let i=-ribCount;i<=ribCount;i++) {
    const rx = x + (i/ribCount)*w*.48;
    for(const s of [-1,1]) rod(g,[rx,y+raise+.05,z],[rx,y+.34,z+d*.49*s],.028,trim,4);
  }
  // Upturned swallowtail (燕尾脊) eaves
  const route=[[-.58,1.06],[-.51,.62],[-.38,.16],[-.22,.02],[0,0],[.22,.02],[.38,.16],[.51,.62],[.58,1.06]];
  for(let j=0;j<route.length-1;j++)for(const s of [-1,1]) {
    const [a,b]=route[j], [c,e]=route[j+1];
    const z2 = z+s*d*.50;
    rod(g,[x+w*a,y+.30+b*raise,z2],[x+w*c,y+.30+e*raise,z2],.065,trim,5);
  }
  // Main roof ridge with gilded swallowtail tips & central pearl/pagoda finial
  rod(g,[x-w*.54,y+raise+.15,z],[x+w*.54,y+raise+.15,z],.105,trim,7);
  for(const s of [-1,1]){
    rod(g,[x+s*w*.50,y+raise+.15,z],[x+s*w*.60,y+raise+.58,z],.075,trim,6,.025,.14);
    rod(g,[x+s*w*.56,y+raise+.42,z],[x+s*w*.64,y+raise+.72,z],.042,trim,5,.014,.18);
  }
  if(w>=5.5){
    cyl(g,x,y+raise+.20,z,.18,.34,trim,8,.10,.22);
    cyl(g,x,y+raise+.54,z,.12,.20,'#f2ca70',8,.03,.32);
    for(const s of [-1,1]){
      rod(g,[x+s*.55,y+raise+.24,z],[x+s*1.25,y+raise+.42,z],.07,'#d9a54a',6,.045,.16);
      rod(g,[x+s*1.25,y+raise+.42,z],[x+s*1.65,y+raise+.22,z],.055,'#c78f3c',5,.03,.12);
    }
  }
}
function lantern(g,x,y,z,size=1,night=true) {
  const r=.24*size;
  if(renderer?.isThree&&size>.65){
    const shine=night?.57:.09;
    const tiers=[[-1,.58],[-.79,.81],[-.44,.99],[.01,1.04],[.43,.99],[.8,.81],[1,.58]];
    for(let i=1;i<tiers.length;i++){
      const [a,w]=tiers[i-1],[b,v]=tiers[i];
      cyl(g,x,y+a*r,z,r*w,r*(b-a),['','#a42b21','#d94724','#ec6032','#e44a20','#c7331f','#a82719'][i],12,r*v,shine)
    }
    for(const v of [-1,1]){
      cyl(g,x,y+(v>0?1:-1.12)*r,z,.61*r,.12*r,'#623c2b',10,.61*r,.06);
      cyl(g,x,y+v*.735*r,z,.86*r,.046*r,'#ffd57c',12,.86*r,.25);
    }
    for(let i=-2;i<=2;i++){
      const a=i*.57,px=Math.sin(a)*r,pz=-Math.cos(a)*r;
      for(let j of [-1,1])rod(g,[x+px*.81,y+j*r*.8,z+pz*.81],[x+px*1.05,y,z+pz*1.05],.008,'#fca949',4,.007,.2);
    }
    cyl(g,x,y-1.46*r,z,.095*r,.3*r,'#da9426',6,.10*r,.23);
    cyl(g,x,y-1.95*r,z,.149*r,.55*r,'#b73b20',6,.071*r,.22);return
  }
  cyl(g,x,y-r,z,r*.65,r*.57,'#9c3b29',8,r,night?.37:0);
  cyl(g,x,y-r*.43,z,r,r*1.18,'#e47943',10,r*.88,night?.83:.16);
  cyl(g,x,y+r*.75,z,r*.88,r*.42,'#e7a158',8,r*.5,night?.7:.07);
  box(g,x,y-r-.04,z,r*.92,.07,r*.92,'#d6a44e');
  rod(g,[x,y-r-.03,z],[x,y-r-.22*size,z],.02*size,'#d57b4c',4);
}
function rail(g,x,z,len,angle=0,col='#6e7d71') {
  const t=p=>[x+Math.cos(angle)*p,z+Math.sin(angle)*p];
  const [xa,za]=t(-len/2),[xb,zb]=t(len/2);
  rod(g,[xa,.88,za],[xb,.88,zb],.042,col,5);
  rod(g,[xa,.42,za],[xb,.42,zb],.026,col,5);
  const count=Math.max(2,Math.ceil(len/2));
  for(let i=0;i<=count;i++){const [a,b]=t(-len/2+i*len/count);cyl(g,a,0,b,.055,.9,col,5);}
}
