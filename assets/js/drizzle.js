"use strict";
// A gently scalloped canopy, built from stitched gores and bowed ribs.
// Shared geometry keeps the entire procession in the crowd batches.
let canopySet=null;
function canopyShapes(){
 if(canopySet)return canopySet;
 const sections=8,arc=2*Math.PI/sections,arrays=[[],[],[]];
 const p=(j,u,r)=>{const a=(j+u)*arc,b=Math.sin(Math.PI*u);
  const d=r*.612*(1-.061*b*r);
  return [d*Math.cos(a),1.054-.204*r*r-.038*r**5+.029*r*r*b,d*Math.sin(a)]};
 function face(k,a,b,c,d){arrays[k].push(...a,...b,...c,...a,...c,...d)}
 for(let n=0;n<sections;n++){
  for(let i=0;i<6;i++){
   const u=i/6,v=(i+1)/6;
   for(let j=0;j<6;j++){
    const r=j/6,t=(j+1)/6;
    face(n%2,p(n,u,r),p(n,v,r),p(n,v,t),p(n,u,t))
   }
   const top=p(n,u,1),end=p(n,v,1);
   face(2,top,end,[end[0],end[1]-.013,end[2]],[top[0],top[1]-.013,top[2]]);
   const edge=(t,x)=>{const a=p(n,0,t);return [a[0]+x*Math.sin(n*arc),a[1]+.002,a[2]-x*Math.cos(n*arc)]};
   face(2,edge(u,.003),edge(v,.003),edge(v,-.003),edge(u,-.003))
  }
 }
 return canopySet=arrays.map(values=>{
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(values,3));g.computeVertexNormals();g.userData.shared=true;return g
 })
}
function takeUmbrella(mesh,num){
 if(!mesh?.rainReady)return;
 const palette=[['#b84639','#c84c3e'],['#306c7d','#377d88'],['#d6a145','#e8ad51'],['#ede2c4','#f8eedb'],['#416084','#4d7097'],['#628d83','#77a099'],['#8e5660','#a46072']];
 const pair=palette[num%palette.length],g=new THREE.Group();
 const material=(col,r=.52)=>new THREE.MeshStandardMaterial({color:col,roughness:r,side:THREE.DoubleSide});
 const add=(geo,mat,x=0,y=0,z=0)=>{
   const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m
 };
 const bone=material('#3b3936',.36),edge=material('#e4d4b2');
 canopyShapes().forEach((geo,i)=>add(geo,i===2?edge:material(pair[i],.42)));
 add(sharedShape('Cylinder',.009,.009,1.15,7),bone,0,.479);
 add(sharedShape('Cylinder',.017,.026,.062,9),bone,0,1.08);
 add(sharedShape('Cylinder',.015,.015,.201,7),bone,0,-.024);
 const curve=add(sharedShape('Torus',.043,.011,5,11,Math.PI),bone,0,-.118,.043);
 curve.rotation.x=Math.PI;curve.rotation.y=Math.PI/2;
 add(sharedShape('Cylinder',.012,.012,.035,7),bone,0,-.101,.086);
 const hat=add(sharedShape('Sphere',.016,8,5),bone,0,-.086,.086);
 g.rotation.z=.055+(num%3)*.021;g.rotation.x=-.044;
 g.position.set(.257,.294,.249);
 mesh.rainReady.add(g);mesh.rainHandle=g
}
function setUmbrellas(view){
 let n=0;
 const chosen=[];
 const candidates=view.people.filter(a=>a.extra&&a.mesh?.rainReady&&(a.behavior==='stroll'||a.behavior==='watch'||a.behavior==='chat'));
 candidates.sort((a,b)=>Number(!!b.patrol)-Number(!!a.patrol));
 for(let i=0;i<candidates.length;i++){
   const a=candidates[i];
   if(a.pusher||a.templeGuest&&!a.patrol||a.z>42||(!a.patrol&&i%3===1))continue;
   if(chosen.some(b=>Math.hypot(b.x-a.x,b.z-a.z)<1.34))continue;
   if(view.people.some(b=>!b.extra&&Math.hypot(b.x-a.x,b.z-a.z)<1.18))continue;
   takeUmbrella(a.mesh,n*3+2);chosen.push(a);n++
 }
 view.canopyCount=n;
}
function canopyPatina(){
 if(!audioCtx||!buses)return;
 const ctx=audioCtx,b=ctx.createBuffer(2,ctx.sampleRate*9,ctx.sampleRate),random=randomer(1021);
 for(let c=0;c<2;c++){
  const d=b.getChannelData(c);
  for(let n=0;n<305;n++){
   const i=Math.floor(random()*d.length),f=570+random()**2*2500,damp=100+random()*180,vol=.017+random()**3*.11;
   for(let j=0;j<ctx.sampleRate*.046;j++){
    const u=j/ctx.sampleRate;
    d[(i+j)%d.length]+=vol*Math.sin(6.283*u*f*(1+.85*u))*Math.exp(-u*damp)*(1-Math.exp(-u*2400))
   }
  }
 }
 const source=ctx.createBufferSource(),gain=ctx.createGain(),depth=ctx.createGain(),lfo=ctx.createOscillator();
 source.buffer=b;source.loop=true;gain.gain.value=0;gain.gain.setTargetAtTime(.58,ctx.currentTime,.35);
 source.connect(gain).connect(buses.ambience);source.start();lfo.start();audioBeds.push({source,gain,lfo,depth})
}
function makeRain(view){
 // Camera-centred volume in world coordinates. Depth testing hides drops behind the boat and roofs.
 const geom=new THREE.BufferGeometry(),values=[],delta=[],rand=randomer(20211030);
 for(let i=0;i<2900;i++){
   const x=(rand()-.5)*25,y=rand()*8,z=(rand()-.5)*25;
   values.push(x,y,z,x,y,z);delta.push(0,.078+.054*rand())
 }
 geom.setAttribute('position',new THREE.Float32BufferAttribute(values,3));
 geom.setAttribute("dropEnd",new THREE.Float32BufferAttribute(delta,1));const uniforms={phase:{value:0},density:{value:view.id==='flow21'?.25:.19}};
 const mat=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:`attribute float dropEnd;uniform float phase,density; varying float alpha;
  void main(){
    vec3 p=position;
    float speed=3.6+fract(abs(p.x*2.114+p.z*.641))*2.;
    p.y=mod(p.y-speed*phase,8.)+dropEnd;
    p.x+=.6*sin(phase*.41)-.104*p.y;p.z+=.033*p.y;
    p.xz=mod(p.xz-cameraPosition.xz+12.5,25.)-12.5+cameraPosition.xz;
    float d=length(p-cameraPosition);
    alpha=density*(1.-smoothstep(8.,13.,d))*smoothstep(.75,2.,d);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.84,.94,1.,alpha);}`});
 const lines=new THREE.LineSegments(geom,mat);lines.frustumCulled=false;lines.renderOrder=16;
 return {lines,uniforms,disposables:[mat,geom]}
}
function prepareWeather(view){
 if(view.drizzle){
   setUmbrellas(view);view.rainSet=makeRain(view);
   const u=view.sky.uniforms,even=view.id==='street24'&&view.style==='eve';
   const color=(k,v)=>u[k].value.set(...rgb(v));
   color('skyTop',even?'#293c54':'#445d72');color('skyMid',even?'#526379':'#748896');
   color('skyLow',even?'#db9975':'#cfcebe');color('hill','#536573');color('silk','#abb6b0');
   u.cover.value=even?.48:.82;u.disc.value.set(.17,-.92,-.65).normalize();u.warm.value=even?.17:.045;
 }
 if(view.drizzle||view.street&&view.style==='after'){
  view.pavement={map:{value:null},projector:{value:new THREE.Matrix4()},strength:{value:0},rain:{value:view.drizzle?1:0},
    time:{value:0},mirror:{value:0},camera:new THREE.PerspectiveCamera(),last:-1,target:null};
 }
}
function airLight(view,hemi,sun,fog,lanterns){
 if(!view.drizzle)return;
 const eve=view.id==='street24'&&view.style==='eve';
 hemi.color.setHex(eve?0xabbedc:0xcddfed);hemi.groundColor.setHex(0x716866);
 hemi.intensity=eve?.70:.87;sun.intensity=eve?.69:.67;
 sun.color.setHex(eve?0xffc7a0:0xe4eff6);
 if(fog){fog.color.setHex(eve?0x9f9ca2:0xa9b9bf);fog.near=10;fog.far=eve?78:89}
}
function reflections(view,scene,main,gl,now,w,h){
 const a=view.pavement,rain=view.rainSet;
 if(!a)return;
 a.time.value=settings.reduced?0:visualTime;
 if(rain){rain.lines.visible=false;rain.uniforms.phase.value=a.time.value;rain.lines.geometry.setDrawRange(0,useLowQuality?1250:exhibitQuality?5800:3440)}
 if(useLowQuality||main.getWorldDirection(new THREE.Vector3()).y>.76){
   a.strength.value=0;
   if(useLowQuality&&a.target){a.target.dispose();a.target=null;a.map.value=null}
   return
 }
 const cw=Math.floor(Math.min(w,exhibitQuality?1024:640)),ch=Math.floor(cw*h/w);
 const close=forceEyesOpen||a.last<0||now-a.last>(exhibitQuality?39:77);
 if(!a.target||a.target.width!==cw||a.target.height!==ch){
   a.target?.dispose();a.target=new THREE.WebGLRenderTarget(cw,ch,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true,stencilBuffer:false})
 }else if(!close&&a.strength.value>0)return;
 const cam=a.camera;cam.copy(main);cam.position.y=.056-main.position.y;
 const v=main.getWorldDirection(new THREE.Vector3());v.y=-v.y;cam.up.y*=-1;cam.lookAt(v.add(cam.position));cam.updateMatrixWorld(true);
 a.projector.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 const dest=gl.getRenderTarget(),tone=gl.toneMapping;
 a.mirror.value=1;a.map.value=null;a.strength.value=0;
 try{
   gl.setRenderTarget(a.target);gl.toneMapping=THREE.NoToneMapping;
   gl.render(scene,cam)
 }finally{
   gl.setRenderTarget(dest);gl.toneMapping=tone;
   a.map.value=a.target.texture;a.mirror.value=0;a.strength.value=1;a.last=now
 }
}


// Project the reflected scene onto patchy asphalt. Rain rings stay in street coordinates.
function wetFinish(sh,a){
 Object.assign(sh.uniforms,{dgImage:a.map,dgCamera:a.projector,dgMirror:a.mirror,dgShow:a.strength,dgTime:a.time,dgShower:a.rain});
 sh.fragmentShader=`uniform float dgMirror,dgShow,dgTime,dgShower;
 uniform mat4 dgCamera;uniform sampler2D dgImage;
 `+sh.fragmentShader.replace('#include <tonemapping_fragment>',`
 if(dgMirror>.5&&dgPos.y<.19)discard;
 if(dgPos.y>.014&&dgPos.y<.139&&abs(dgPos.x)<10.9&&dgMirror<.5){
   vec2 uv=dgPos.xz;
   vec4 field=texture2D(dgField,uv*vec2(.0023,.00125)+.5);
   vec3 grain=texture2D(dgField,uv*vec2(.093,.066)).rgb-.5;
   vec2 chip=texture2D(dgField,uv*.012).xy-.5;
   float low=texture2D(dgField,uv*vec2(.00084,.00058)).a;
   float border=smoothstep(6.1,8.68,abs(uv.x));
   float pool=smoothstep(.487,.682,.53*field.x+.4*low+.144*chip.x+.085*grain.g+.085*border);
   float puddle=mix(.063,.45,pool)*dgShow*(.77+.23*dgShower);
   vec2 tile=uv*1.8;
   vec3 seed=texture2D(dgField,(floor(tile)+.5)/256.).rgb;
   vec2 radial=fract(tile)-(.31+.38*seed.xy);
   float d=length(radial);
   float cycle=fract(dgTime*(.72+.7*seed.x)+seed.z);
   float pulse=exp(-abs(d-.26*cycle)*75.)*(1.-cycle)*step(.23,seed.z)*dgShower;
   vec2 waves=grain.xy*.0036+chip*.005+field.gb*.001+radial*pulse*.088;
   vec4 proj=dgCamera*vec4(dgPos,1.);
   vec2 pos=proj.xy/proj.w*.5+.5+waves;
   float fresnel=1.-clamp(abs(normalize(cameraPosition-dgPos).y),0.,1.);
   float edge=smoothstep(0.,.025,min(min(pos.x,1.-pos.x),min(pos.y,1.-pos.y)));
   vec3 mir=texture2D(dgImage,pos).rgb;
   mir=mix(mir,texture2D(dgImage,pos+vec2(.0005,.004)).rgb,.22);
   vec3 shade=gl_FragColor.rgb*(.98-.32*pool)+vec3(.004,.008,.011);
   float weight=(.46+.54*fresnel)*puddle*edge;
   gl_FragColor.rgb=mix(shade,mir*vec3(.81,.92,1.),weight);
   gl_FragColor.rgb+=vec3(.083,.116,.13)*pulse*(.16+pool)*dgAmount;
 }
 #include <tonemapping_fragment>`)
}
