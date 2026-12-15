"use strict";
// A tileable noise field shared by the coast, cloud layer and painted surfaces.
let noiseField;
function districtNoise(){
  if(noiseField)return noiseField;
  const n=256,field=new Uint8Array(n*n*4);let a=934311;
  for(let i=0;i<field.length;i++){a=(Math.imul(1664525,a)+1013904223)>>>0;field[i]=a>>>24}
  const tex=new THREE.DataTexture(field,n,n,THREE.RGBAFormat);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps=true;tex.needsUpdate=true;
  return noiseField=tex
}
function coastalSky(style,T){
  const title=style==='title',night=style==='night'||style==='launch',warm=['title','eve','dawn'].includes(style);
  const from=hex=>new THREE.Vector3(...rgb(hex));
  const uniforms={
    seeds:{value:districtNoise()},phase:{value:0},
    disc:{value:new THREE.Vector3(...(title?[.81,.154,-.616]:[T.sun[0],T.sun[1],-T.sun[2]])).normalize()},
    skyTop:{value:from(title?'#102841':T.zen)},skyLow:{value:from(title?'#ffd29c':T.hor)},
    skyMid:{value:from(title?'#446983':T.mid)},silk:{value:from(T.sunCol)},
    hill:{value:from(T.mtn)},cover:{value:0},night:{value:night?1:0},warm:{value:warm?1:0},fine:{value:1}
  };
  const mat=new THREE.ShaderMaterial({
    uniforms,side:THREE.BackSide,depthWrite:false,toneMapped:false,
    vertexShader:`varying vec3 ray;
    void main(){
      ray=position;
      vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position=clip.xyww;
    }`,
    fragmentShader:`varying vec3 ray;
    uniform sampler2D seeds;
    uniform float phase,night,warm,fine,cover;
    uniform vec3 disc,skyTop,skyMid,skyLow,silk,hill;
    float field(vec2 v){return texture2D(seeds,(v+.5)/256.).r;}
    float banks(vec2 p){
      vec2 t=floor(p),s=fract(p);s=s*s*(3.-2.*s);
      return field(t+s);
    }
    void main(){
      vec3 d=normalize(ray);float h=max(d.y,.0);
      float glow=length(d-disc);
      vec3 col=mix(skyLow,skyMid,smoothstep(-.055,.52,h));
      col=mix(col,skyTop,smoothstep(.31,.96,h));
      col+=silk*exp(-5.3*glow)*mix(.28,.15,night);
      col+=vec3(.36,.115,.018)*warm*exp(-2.8*glow);
      vec2 uv=d.xz/(h+.095);
      uv=mat2(.876,-.482,.482,.876)*uv;uv.y*=1.22;
      uv+=vec2(.003,.004)*phase;
      float f=.565*banks(uv*2.2)+.25*banks(uv*4.7+3.)+.13*banks(uv*10.)+.055*banks(uv*25.);
      if(fine>.5)f+=.025*banks(uv*51.)-.0125;
      float cloud=smoothstep(.506,.685,f)*smoothstep(.005,.14,h);
      vec3 under=mix(skyMid*.93,skyLow,.40)+vec3(.057,.032,.017);
      vec3 lit=mix(vec3(.99,.966,.898),vec3(1.,.78,.61),warm);
      under=mix(under,lit,.4*(1.-night)*smoothstep(.52,.68,f));
      vec3 cc=mix(under,lit,.67*exp(-19.*abs(f-.555))*(1.-night));
      cc+=silk*exp(-glow*6.)*.31;
      col=mix(col,cc,cloud*.75);
      if(cover>0.){
        float grey=smoothstep(.21,.57,f);
        vec3 storm=mix(skyLow,skyMid,smoothstep(0.,.43,h));
        storm=mix(storm,skyTop,smoothstep(.22,.89,h));
        storm=mix(storm,skyMid*(1.15-.45*grey)+vec3(.065,.058,.053)*f,smoothstep(.015,.19,h));
        col=mix(col,storm,cover);
      }
      float radius=mix(.029,.021,night);
      col+=silk*exp(-22.*glow)*.36;
      col=mix(col,mix(vec3(1.,.985,.825),vec3(.93,.96,.97),night),1.-smoothstep(radius-.0016,radius+.0016,glow));
      float star=step(.993,field(floor(uv*63.)))*(1.-smoothstep(.04,.14,length(fract(uv*63.)-.5)));
      col+=vec3(star*night*.62*smoothstep(.11,.43,h));
      float horiz=atan(d.x,d.z);
      float farBank=.014+.031*banks(vec2(horiz*7.,30.))+.018*banks(vec2(horiz*19.,23.))+.007*banks(vec2(horiz*47.,60.));
      float nearBank=.005+.021*banks(vec2(horiz*5.+75.,5.))+.014*banks(vec2(horiz*22.,2.))+.003*banks(vec2(horiz*98.,3.));
      col=mix(mix(hill,skyLow,.62),col,smoothstep(farBank-.002,farBank+.002,d.y));
      col=mix(mix(hill,skyLow,.24),col,smoothstep(nearBank-.0015,nearBank+.0015,d.y));
      col+=(field(gl_FragCoord.xy)-.5)*.006;
      gl_FragColor=vec4(col,1.);
    }`
  });
  const group=new THREE.Group(),g=new THREE.SphereGeometry(3,28,18);
  const dome=new THREE.Mesh(g,mat);dome.renderOrder=-990;dome.frustumCulled=false;group.add(dome);
  return {group,isThree:true,disposables:[mat,g],count:1,uniforms}
}
function tidalWater(title,style){
  const group=new THREE.Group(),g=new THREE.PlaneGeometry(340,180,150,104);
  g.rotateX(-Math.PI/2);g.translate(0,0,-128);
  const uniforms={phase:{value:0},seeds:{value:districtNoise()},fine:{value:1},gold:{value:title?1:style==='dawn'?.71:.12},night:{value:style==='night'?1:0}};
  const mat=new THREE.ShaderMaterial({
    uniforms,side:THREE.DoubleSide,toneMapped:false,
    vertexShader:`uniform float phase;varying vec3 pos;
    void main(){
      pos=position;
      float z=-pos.z,x=pos.x;
      float k=sin(z*1.8+phase*1.25+x*.52)+.66*sin(x*.92+z*2.21+phase*1.71);
      pos.y=-.041+min(1.,max(0.,(z-38.)*.093))*(.057*k+.026*cos(z*.5+x*.12+phase));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
    }`,
    fragmentShader:`uniform float phase,fine,gold,night;uniform sampler2D seeds;varying vec3 pos;
    void main(){
      float z=-pos.z;vec2 q=vec2(pos.x,z); vec3 eye=normalize(cameraPosition-pos);
      float t=phase;
      vec2 n=texture2D(seeds,q*vec2(.005,.046)+vec2(.003,.009)*t).rg-.5;
      n+=.52*(texture2D(seeds,q*vec2(.022,.105)-vec2(.003,-.019)*t).rb-.5);
      float align=abs(eye.x+.757+.066*n.x);
      float ripple=sin(4.7*z+1.77*t+n.y*4.)*.24+sin(z*1.6+.37*q.x+t)*.17+n.y*.7;
      vec3 sea=mix(vec3(.10,.32,.34),vec3(.44,.63,.63),smoothstep(-.31,.54,ripple));
      sea=mix(sea,vec3(.105,.18,.26)+vec3(.20,.14,.12)*ripple,night);
      sea=mix(sea,vec3(.90,.59,.37),gold*(.32+.17*ripple));
      sea+=vec3(1.,.75,.36)*gold*exp(-align*14.)*smoothstep(-.07,.35,ripple)*1.5;
      float d=z-39.2+.61*sin(t*1.2+q.x*.4)+n.x*1.17;
      if(d<0.)discard;
      sea=mix(sea,vec3(.88,.89,.8),.7*(1.-smoothstep(0.,1.24,d))*(1.-night*.6));
      sea+=fine*.135*smoothstep(.43,.64,ripple);
      gl_FragColor=vec4(sea,1.);
    }`
  });
  const surf=new THREE.Mesh(g,mat);surf.frustumCulled=false;group.add(surf);
  return {group,uniforms,disposables:[mat,g],isThree:true,count:1}
}
function tideFrame(mesh){
  if(!mesh?.uniforms)return;
  mesh.uniforms.phase.value=settings.reduced?0:visualTime;
  mesh.uniforms.fine.value=useLowQuality?0:1;
}
// Fragment-level finishes attach to scene geometry only. UI, people and images remain unmodified.
function surfaceWork(view){
  const kind=view.street?1:view.name==='house'?2:['title','sea','easter_beach'].includes(view.name)?3:0;
  if(!kind||!view.fixed?.group)return;
  view.finish={type:{value:kind},rain:{value:view.style==='after'||view.drizzle?1:0},noise:{value:districtNoise()},amount:{value:1}};
  for(const mesh of view.fixed.group.children){
    const mat=mesh.material;if(!mat?.isMeshStandardMaterial||mat.map)continue;
    mat.customProgramCacheKey=()=>view.pavement?'rain16':'coast16';
    mat.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,{dgField:view.finish.noise,dgKind:view.finish.type,dgWet:view.finish.rain,dgAmount:view.finish.amount});
      sh.vertexShader='varying vec3 dgPos;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n dgPos=position;');
      sh.fragmentShader='varying vec3 dgPos;uniform sampler2D dgField;uniform float dgKind,dgWet,dgAmount;\n'+sh.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      if(dgAmount>0.){
        vec3 w=dgPos;w.z=-w.z;
        vec2 floorUV=w.xz;
        vec3 grain=texture2D(dgField,(floorUV+w.y*.3)*.184).rgb;
        float grit=texture2D(dgField,(floorUV+w.y)*.039).r;
        if(dgKind==1.){
          if(w.y>=.016&&w.y<.031&&abs(w.x)<9.25){
            float offset=texture2D(dgField,w.xz*.0019).g;
            float spots=smoothstep(.48,.67,offset*.82+grain.y*.1+grit*.08);
            diffuseColor.rgb*=.79+.31*grain.x+.14*(grit-.48)+.105*(offset-.5);
            diffuseColor.rgb*=1.-.34*dgWet*spots;
            roughnessFactor=mix(.91,.265,spots*dgWet);
          }else if(w.z>35.&&w.y>.1&&w.y<.21){
            vec2 stone=floorUV*vec2(.68,.97);stone.x+=.5*mod(floor(stone.y),2.);
            vec2 a=abs(fract(stone)-.5);
            float joint=smoothstep(.479,.50,max(a.x,a.y));
            diffuseColor.rgb*=.93+.13*grain.r+.06*grit-.22*joint;
          }else{
            float grainV=texture2D(dgField,vec2(w.x+w.z,w.y)*.07).a;
            diffuseColor.rgb*=.952+.094*grainV;
            if(w.z>36.&&w.y>1.&&diffuseColor.r>diffuseColor.b*1.8){
              roughnessFactor=.38+.16*grainV;
              diffuseColor.rgb*=1.+.12*grainV;
            }
          }
        }else if(dgKind==2.){
          if(w.y<.02){
            vec2 tile=abs(fract(floorUV)-.5);
            float borders=smoothstep(.445,.461,max(tile.x,tile.y))*(1.-smoothstep(.474,.485,max(tile.x,tile.y)));
            diffuseColor.rgb*=.90+.19*grain.b-.19*borders;
            roughnessFactor=.38;
          }else{
            float wood=texture2D(dgField,vec2(w.x*.008+w.z*.042,w.y*.135+w.z*.053+sin(w.x*4.)*.001)).r;
            diffuseColor.rgb*=.89+.23*wood;
            roughnessFactor*=.86;
          }
        }else if(w.y<.12){
          float sand=texture2D(dgField,vec2(w.x*.1,w.z*.37)).b;
          float wash=smoothstep(30.,39.,w.z);
          diffuseColor.rgb*=.75+.31*grain.r+.17*sand+.09*grit-.21*wash;
          roughnessFactor=.90-wash*.6;
        }else if(w.y<1.6&&w.z>19.&&w.z<37.){
          diffuseColor.rgb*=.92+.095*grain.g+.068*sin(w.y*177.);
        }
      }
      `);
      if(view.pavement)wetFinish(sh,view.pavement);
    }
  }
}

// Reliefs built into the same geometry as the arch. No extra draw per bracket.
function decorateGate(g,z){
  const gilt='#dba650',warm='#b6732f',light='#ffdc7a',shadow='#7e4624';
  const line=(a,b,r,c=gilt)=>rod(g,a,b,r,c,6,r*.93,.13);
  for(const u of [-7.75,-3.74,3.74,7.75]){
    for(let i=0;i<3;i++)for(const s of [-1,1]){
      const a=u+s*(.28+.135*i),h=4.88+i*.18;
      box(g,a,h,z-.07,.36+i*.23,.11,.73+i*.08,i%2?warm:gilt,.11);
      box(g,a+s*.15,h+.09,z-.09,.19,.14,.79+i*.07,light,.16)
    }
    const strand=(v,k=0)=>[u+.41*Math.cos(v*11+k),1.27+v*3.37,z+.409*Math.sin(v*11+k)];
    for(let i=0;i<43;i++){
      const v=i/43,t=(i+1)/43;
      line(strand(v),strand(t),.077,i%3?gilt:warm);
      line(strand(v,.21),strand(t,.21),.019,light);
      if(i%3===0)line(strand(v),strand(t,-.65),.036,light)
    }
    for(let i=0;i<10;i++){
      const a=i*.6283;
      softSolid(g,u+Math.sin(a)*.34,1.16,z+Math.cos(a)*.34,.105,.143,.094,gilt,6,4)
    }
  }
  for(const h of [5.8,7.27]){
    const span=h<6?8.3:3.61,front=z-(h<6?.545:.55);
    box(g,0,h,front,span*2,.402,.16,shadow,.08);
    for(const s of [-1,1])box(g,0,h+s*.193,front-.11,span*2,.053,.11,gilt,.12);
    const n=Math.floor(span/.54),step=span/n;
    for(let i=-n;i<n;i++){
      const x=(i+.5)*step;
      for(const s of [-1,1]){
        line([x-step/2,h,front-.102],[x,h+.165*s,front-.11],.034,gilt);
        line([x+step/2,h,front-.102],[x,h+.165*s,front-.11],.034,gilt)
      }
      rod(g,[x,h,front-.1],[x,h,front-.175],.076,i%2?light:warm,8,.045,.21)
    }
  }
  for(const s of [-1,1]){
    const crest=(k,h=0,d=0)=>[s*(.54+k*3.54),9.27+Math.sin(k*6.28)*.35+k*k*.56+h,z+d-.18];
    for(let j=0;j<30;j++){
      let k=j/30,t=k+.033333;
      line(crest(k),crest(t),.126-.068*k,gilt);
      line(crest(k,.071,-.047),crest(t,.071,-.047),.036,light);
      if(j%2===0)line(crest(k,.063),crest(t,.22),.031,warm);
    }
    softSolid(g,s*.66,9.48,z-.2,.24,.153,.127,gilt,8,5);
    line([s*.65,9.55,z-.2],[s*.91,9.96,z-.2],.029,light);
    line([s*.82,9.82,z-.2],[s*1.08,9.85,z-.2],.021,gilt);
    for(const x of [1.5,2.8]){
      const p=s*x;
      line([p,9.3,z-.19],[p+s*.26,9.06,z-.29],.053,warm)
    }
  }
}

// Transition from predawn to the warm light at the end of the beach scene.
function seaDawn(view){
  if(view.name!=='sea'||!view.ritual||!view.sky?.uniforms)return;
  const u=view.sky.uniforms;
  let f=clamp((view.ritual.elapsed-6)/15,0,1);f=f*f*(3-2*f);
  if(view.sky.dawn===f)return;
  view.sky.dawn=f;
  u.night.value=1-f;u.warm.value=f;
  const pair=(key,a,b)=>{const h=rgb(a),j=rgb(b);u[key].value.set(...h.map((v,i)=>lerp(v,j[i],f)))};
  pair('skyTop','#08111e','#34526f');pair('skyMid','#132438','#7394a1');
  pair('skyLow','#384758','#ffbd87');pair('silk','#e8e0c2','#ffd79a');
  pair('hill','#1a2733','#455b68');
  u.disc.value.set(.55,.205*f-.055,-.82).normalize();
  if(view.surf){view.surf.uniforms.gold.value=.71*f;view.surf.uniforms.night.value=1-f}
}
