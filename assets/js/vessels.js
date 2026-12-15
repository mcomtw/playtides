"use strict";
const vesselRecords={
  2018:{era:'戊戌',detail:'盧府｜青綠龍紋與朱紅畫框',source:'中央社｜戊戌遷船，街道上的王船',url:'https://www.cna.com.tw/news/acul/201811030131.aspx',beam:[.59,1.42,1.81,1.95,1.98,1.87,1.64,1.28,.57]},
  2021:{era:'辛丑',detail:'封府｜橙金雲地與綠鱗龍身',source:'中央社｜辛丑遷船，船眼與舷畫',url:'https://www.cna.com.tw/news/ahel/202110300051.aspx',beam:[.70,1.46,1.88,2.03,2.04,1.93,1.71,1.37,.63]},
  2024:{era:'甲辰',detail:'鄭府｜金黃雲地與青灰龍鱗',source:'中央社｜甲辰遷船，前鏡與舷側',url:'https://www.cna.com.tw/news/aloc/202410040362.aspx',beam:[.66,1.51,1.86,1.99,2.01,1.94,1.76,1.40,.62]}
};
function artCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function paintedQuad(g,a,b,c,d,uv=[[0,0],[1,0],[1,1],[0,1]]){
  (g.patches||=[]).push([g.data.length/7,[...uv[0],...uv[1],...uv[2],...uv[0],...uv[2],...uv[3]]]);
  quad(g,a,b,c,d,'#ffffff',.19);
}
function artPath(ctx,d,fill,stroke,width=2){
  const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p);}
  if(stroke){ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(p);}
}
// Boat atlas. The colour studies are original line work; no remote imagery at runtime.
const hullArtCache=new Map();
const boatStudy={
  2018:{clan:'盧',lacquer:'#df2d20',sea:'#4ac3ab',band:'#f38a77',ground:'#edb966',ink:'#278f80',rim:'#e3c174',mane:'#467290',face:'#a8251a',pose:0,curve:1.59,lift:1.00,eye:.671,rig:[.70,.46,.32]},
  2021:{clan:'封',lacquer:'#b71f1c',sea:'#1c959b',band:'#db6371',ground:'#dc8624',ink:'#47812e',rim:'#a63c29',mane:'#487ca2',face:'#c82b1c',pose:1,curve:1.48,lift:1.10,eye:.666,rig:[.34,.18,.13]},
  2024:{clan:'鄭',lacquer:'#bb2922',sea:'#43ada0',band:'#ea8672',ground:'#e1a636',ink:'#435e74',rim:'#e8d18e',mane:'#956951',face:'#c42117',pose:2,curve:1.69,lift:1.02,eye:.683,rig:[.78,.72,.61]}
};
function vesselPainting(year){
  const scale=renderer?.isThree&&!useLowQuality&&renderer.webgl.capabilities.maxTextureSize>=4096?2:1;
  const id=year+'@'+scale;
  if(hullArtCache.has(id))return hullArtCache.get(id);
  const S=boatStudy[year],k=S.pose,c=artCanvas(2048*scale,1024*scale),p=c.getContext('2d'),rnd=randomer(year);
  p.scale(scale,scale);p.lineCap='round';p.lineJoin='round';
  const ink='#402536',cream='#fff0cb',gold='#ffcc58',blue='#153f68',red=S.lacquer;
  function rect(x,y,w,h,f){p.fillStyle=f;p.fillRect(x,y,w,h)}
  function path(d,f,l=ink,w=1.3){artPath(p,d,f,l,w)}
  function circle(x,y,r,f,l,w=1){p.beginPath();p.arc(x,y,r,0,PI*2);if(f){p.fillStyle=f;p.fill()}if(l){p.strokeStyle=l;p.lineWidth=w;p.stroke()}}
  function at(x,y,sx,sy,fn,a=0){p.save();p.translate(x,y);p.rotate(a);p.scale(sx,sy);fn();p.restore()}
  function grad(h,...cols){const g=p.createLinearGradient(0,0,0,h);cols.forEach((c,j)=>g.addColorStop(j/(cols.length-1),c));return g}
  function clip(x,y,w,h,fn){
    p.save();p.beginPath();p.rect(x,y,w,h);p.clip();p.translate(x,y);fn();p.restore()
  }
  function cloud(col=cream,line='#b78253'){
    path('M-70 15 Q-49 13 -38 3 C-49 -16 -19 -29 -10 -16 C-3 -44 34 -36 33 -15 C57 -17 58 8 39 9 Q31 23 -2 15 Q-21 9 -38 18 L-83 24 Q-63 20 -53 14Z',col,line,1.6);
    path('M-46 12 Q-11 -2 1 7 Q29 18 39 1 Q42 -8 32 -7 M-36 4 Q-35 -11 -16 -9 M-8 -9 Q2 -32 20 -21 C38 -9 9 6 5 -3 Q1 -11 14 -10',null,line,1.15)
  }
  function clouds(w,h,n,colors,stroke){
    for(let i=0;i<n;i++){const s=.25+rnd()*.67;at(rnd()*w,rnd()*h,(i%2?1:-1)*s,s,()=>cloud(colors[i%colors.length],stroke),rnd()*.7-.35)}
  }
  function head(color,hair){
    for(let j=0;j<12;j++)at(-12,0,1,1,()=>{
      path('M3 7 C-21 5 -44 -9 -49 -24 Q-36 -11 -29 -19 Q-20 -23 0 0Z',j%3?hair:gold,ink,1.5);
      path('M-4 1 Q-27 -11 -37 -16',null,cream,1.3)
    },-1.87+j*.284);
    for(const s of [-1,1])at(0,0,1,s,()=>path('M-10 -13 L-31 -35 -49 -40 -34 -40 -39 -54 -26 -38 -5 -21Z',gold,ink,2));
    path('M-17 -17 Q1 -28 11 -13 L34 -8 Q55 -19 53 -1 L44 5 L22 5 L13 12 L32 22 L46 17 L41 30 Q17 40 -11 17 L-22 4Z',color,ink,2.4);
    path('M44 4 Q11 -3 4 8 Q17 24 41 21 Q37 9 66 17 Q43 4 33 17 L17 10Z','#d53b1f',ink);
    path('M17 4 l6 8 3 -8 5 6 3 -6 4 9 4 -10 M25 21 l4 -7 3 7',cream,cream);
    path('M-21 -26 Q-1 -25 11 -10 Q-8 -13 -21 -26 M-6 0 Q-1 13 -19 23 Q-2 24 10 6',gold,ink);
    circle(0,-8,7,cream,ink,1.8);circle(2,-8,4,ink);circle(3,-10,1.5,'#fff');circle(44,-5,2.8,ink);
    for(const t of [-1,1])at(43,0,1,t,()=>{
      path('M0 0 C28 -2 24 -52 71 -30 Q90 -18 67 -20 Q61 -22 69 -25',null,ink,3.1);
      path('M0 0 C28 -2 24 -52 71 -30 Q90 -18 67 -20 Q61 -22 69 -25',null,gold,1.65)
    });
  }
  function dragon(len,amp,phase,color,hair,w,cycles){
    const yy=t=>amp*(.35+.65*Math.min(1,t*3))*Math.sin(t*cycles*PI*2+phase);
    const angle=t=>Math.atan2(yy(t+.001)-yy(t-.001),.002*len);
    const n=Math.ceil(len/(w*.33));
    for(let i=0;i<=n;i++){
      const t=i/n,r=w*(.13+.87*Math.min(1,t*3))*(.96+.06*Math.sin(t*10));
      at(len*t,yy(t),r/20,r/20,()=>{
        path('M-10 -11 Q-24 -14 -23 -30 Q-15 -19 3 -26 L11 -10',i%3?hair:gold,ink,1);
        path('M-14 16 Q-5 25 13 16 L12 -14 Q-4 -22 -14 -15 Q-6 0 -14 16Z',color,ink,1.2);
        path('M-13 11 Q1 18 14 11 L13 17 Q1 24 -12 17Z',cream,'#652e28',1.2);
        for(let j=0;j<4;j++){
          const x=-9+(j%2)*3,y=-15+j*6.5;
          path('M'+x+' '+y+' q8 -1 4 6.8 q-8 2 -4 -6.8Z',j===1?'#fff1b64a':null,'#29333c',1.05);
        }
      },angle(t))
    }
    for(let t of [.29,.41,.69,.82])at(t*len,yy(t),w/22,(t===.29||t===.69?1:-1)*w/22,()=>{
      path('M0 0 Q19 15 9 34 L-25 47 -43 42 -31 52 -46 55 -30 56 -37 66 -21 54 21 42 Q37 7 7 -5',color,ink,1.4);
      path('M1 5 Q19 18 14 36 L-20 50 M-22 49l-10 -16 M-23 52l-15 7',null,gold,2.2)
    },.28);
    at(len,clamp(yy(1),-32,32),w/15,w/16,()=>head(color,hair),angle(1)*.21);
  }
  function figure(i){
    const robe=['#067c7c','#c53927','#4b678c','#d69437','#86405b','#29834d'][(i+2*k)%6];
    path('M-19 24 Q-51 43 -67 8 C-74 -16 -46 -17 -55 -43 Q-58 -55 -72 -40 M13 -13 Q68 -29 57 6 T81 33',null,robe,4);
    path('M-33 47 Q-24 70 -53 75 L-5 75 L-4 46 M26 49 L30 70 L52 73 L39 79 L17 76 L3 54',ink);
    path('M-13 -31 Q-38 -29 -45 1 L-62 36 -40 34 -24 13 Q-31 43 -47 61 Q-12 74 17 57 L47 69 28 17 44 25 56 -5 39 -11 27 -24 10 -34Z',robe,ink,2);
    path('M-26 -24 L8 10 L28 -19 M-24 14 Q1 22 27 12 M-28 36 L-36 54 Q-20 61 1 52 M-42 0 L-37 23 M28 13 L41 15',null,gold,3);
    for(let j=0;j<8;j++)circle(rnd()*38-17,rnd()*51-7,2.2,gold,ink,.6);
    path('M-17 -49 Q-18 -19 0 -19 Q22 -21 16 -48 L0 -60Z','#eeb787',ink,1.7);
    path('M-12 -39 l8 2 M4 -37 l8 -3 M0 -40 l-2 6 4 0 M-6 -29 l11 0',null,ink,2);
    if(i%3)path('M-13 -33 Q-4 -21 15 -33 Q6 -9 17 3 Q-5 -6 -13 -33',i%4===0?cream:ink);
    path('M-19 -45 Q-37 -51 -26 -62 L-16 -58 -8 -73 0 -65 13 -74 18 -59 28 -67 19 -44Z',i%2?gold:blue);
    circle(0,-54,5,red,gold,2);circle(48,-6,6,'#f3cba6');
    path('M51 23 L43 -66',null,'#924a31',3);circle(43,-67,5,gold);
  }
  function panel(w,h,i,count=1){
    rect(0,0,w,h,grad(h,'#c3c5ac','#fbebd2','#a2c7c9','#fcdda0'));
    clouds(w,h,10*count,['#fbf2d4','#b9d6d0','#edd4a6'],'#9c8060');
    for(let j=0;j<count;j++){
      const sc=Math.min(w/count/114,h/175)*(.69+.21*rnd());
      at(w*(j+.5)/count,h*(.46+.064*Math.cos(i*3+j)),((i+j)%2?-1:1)*sc*.84,sc,()=>figure(i+j),.25*Math.sin(i*2.41+j));
      if(count===1&&i%3!==1)at(w*(i%2?.83:.19),h*.6,(i%2?1:-1)*.37,.49,()=>figure(i+4),-.2)
    }
    for(let j=0;j<4*count;j++)at(rnd()*w,h*(.81+.14*rnd()),.46,.44,()=>cloud('#e1eee3','#756556'));
    for(let [col,sw,off] of [[cream,7,3],[ink,1.5,6],[gold,2,9]]){p.lineWidth=sw;p.strokeStyle=col;p.strokeRect(off,off,w-off*2,h-off*2)}
  }
  function scrolls(w,h){
    rect(0,0,w,h,'#113056');
    for(let j=0;j<w/100+1;j++)at(j*100,h*.52,1,h/85,()=>{
      path('M-55 2 Q-8 -46 19 -18 T65 1 M-45 0 Q-24 35 -10 19 T-23 7 Q-34 10 -26 16 M31 -5 Q44 33 61 22',null,gold,5);
      path('M-8 -8 Q-32 -39 -50 -18 Q-21 -20 -8 -8 M1 10 Q37 -28 38 20 Q23 8 1 10','#46a783',cream,1);
      circle(4,-4,6,'#db4324',gold,2)
    })
  }
  rect(0,0,2048,1024,red);
  clip(0,0,2048,222,()=>{
    rect(0,0,2048,222,grad(222,S.ground,k===1?'#e39a24':k===2?'#e6b74f':'#efc06b',S.ground));
    clouds(2048,222,88,['#f3d594','#fff0c6','#f9dfab'],'#ad7149');
    at(236,106,-.78,.77,()=>dragon(218,46,2,S.ink,S.mane,19,1.1));
    for(let i=0;i<9;i++){
      const w=138,x=265+i*w;
      rect(x,0,w,222,red);clip(x+6,10,w-12,202,()=>panel(w-12,202,i+k*2))
    }
    // Local twists and scale bands in the dragon around the projecting eye.
    at(k===1?2015:1532,104,k===1?-1:1,1,()=>dragon(388,60,[.1,1.85,3.3][k],S.ink,S.mane,21,[1.52,1.8,1.34][k]));
    rect(0,0,2048,7,red);rect(0,215,2048,7,'#5c241c');
    for(const y of [7,213])rect(0,y,2048,2,cream)
  });
  clip(0,230,2048,222,()=>{
    rect(0,0,2048,222,grad(222,'#dbbd8b','#fff0cb','#eee1b9'));
    clouds(2048,222,88,['#ffe6a1','#e8ceb7','#ebd9a4'],'#976239');
    at(1030,92,-1,1,()=>dragon(859,49,1.7+k,'#418751','#38619a',22,2.07));
    at(1030,92,1,1,()=>dragon(879,50,.37+k,'#668842','#32748b',20,2.06));
    for(let j=0;j<64;j++)at(j*33,160+11*Math.sin(j*.9),.55,.56,()=>cloud('#a7d3ca','#31596b'));
    at(0,177,1,1,()=>scrolls(2048,45))
  });
  // 托浪板、船楣與後鏡
  clip(0,464,580,548,()=>{
    rect(0,0,580,548,grad(548,S.face,'#981719','#bc2c1c'));
    clouds(580,548,49,['#dd6153','#ecb076','#ffc882'],'#fbe9bd');
    for(const side of [-1,1]){
      at(290+side*202,463,side*.84,.91,()=>dragon(414,54,k*.33,'#f1aa29','#289b89',26,1.42),side*-1.81);
      at(290+side*119,153,side*-1.38,1.44,()=>head('#f6b335','#349491'),side*.31);
      for(let i=0;i<6;i++)at(290+side*(23+i*46),41+i%2*13,side*.75,.66,()=>cloud('#ffe7cb','#bc8376'))
    }
    for(let [x,y,w,h,line,width] of [[5,5,570,538,'#229686',11],[13,13,554,522,cream,5],[20,20,540,508,gold,3]]){
      p.strokeStyle=line;p.lineWidth=width;p.strokeRect(x,y,w,h)
    }
    circle(290,152,68,'#e67d1a',ink,5);circle(290,152,64,gold,cream,4);circle(290,152,56,'#ffc54b','#99391a',3);
    p.fillStyle='#a02313';p.textAlign='center';p.textBaseline='middle';p.font='900 91px "Kaiti TC","DFKai-SB","Noto Serif CJK TC",serif';p.fillText(S.clan,290,157)
  });
  clip(590,465,770,255,()=>panel(770,255,k,7));
  clip(1370,465,670,315,()=>panel(670,315,k+1,5));
  clip(590,732,548,280,()=>{
    rect(0,0,548,280,'#911c25');clouds(548,280,22,['#d68c53','#8e9b8c'],cream);
    at(52,143,1,1,()=>dragon(375,55,2.8,gold,'#55ae95',23,1.4))
  });
  clip(1148,810,890,88,()=>scrolls(890,88));
  for(let i=0;i<28000;i++){p.fillStyle=i%2?'#fff9d636':'#46191526';p.fillRect(rnd()*2048,rnd()*1024,rnd()*2+.2,.66)}
  if(hullArtCache.size>=2)hullArtCache.delete(hullArtCache.keys().next().value);
  hullArtCache.set(id,c);return c
}

function sectionAt(rec,t){
  const f=clamp((t+1)*4,0,8),i=Math.min(7,Math.floor(f)),a=f-i;
  const sample=arr=>{
    const v0=arr[Math.max(0,i-1)],v1=arr[i],v2=arr[i+1],v3=arr[Math.min(8,i+2)];
    return .5*((2*v1)+(-v0+v2)*a+(2*v0-5*v1+4*v2-v3)*a*a+(-v0+3*v1-3*v2+v3)*a*a*a);
  };
  return [sample(rec.beam)];
}
// The strakes, open bow, stern and deck share the same section curves.
function hull(g,dark,year,street,display=false,fittings=g){
  const S=boatStudy[year],k=S.pose,rec=vesselRecords[year],R=dark?'#45302a':S.lacquer,G=dark?'#534131':'#f7bc49',wood=dark?'#4a3731':'#b97339',char='#302525';
  if(!dark){g.art=vesselPainting(year);g.pigment=true}
  const color=c=>dark?char:c;
  function patch(a,b,c,d,x,y,w,h){
    if(dark){quad(g,a,b,c,d,'#49312b');return}
    const u=(x+.06)/2048,v=(y+.06)/1024,r=(x+w-.06)/2048,s=(y+h-.06)/1024;
    paintedQuad(g,a,b,c,d,[[u,v],[r,v],[r,s],[u,s]])
  }
  const rail=(a,b,r,col,n=6)=>rod(g,a,b,r,col,n,r,.07);
  const bend=t=>t<0?Math.pow(-t,3.15):Math.pow(t,3.35);
  function section(t){
    const f=bend(t),fore=t>0,bal=fore?S.lift:1;
    const z=sectionAt(rec,t)[0]*.74+.44+.175*f;
    const foot=.36+.34*f,x=6.82*t,waist=1.64+f*(fore?.79:.90)*bal;
    const top=waist+.81+f*(fore?S.curve:1.04);
    return {z,foot,x,waist,top}
  }
  function lower(t,v,s){
    const {z,foot,x,waist}=section(t);
    return [x-t*(1-v)*(t>0?1.48:1.02),lerp(foot,waist,v),s*z*(.35+.65*Math.pow(Math.sin(v*1.49),.58))]
  }
  function upper(t,v,s){
    const {z,x,top,waist}=section(t),f=bend(t);
    return [x+f*(t>0?(Math.sin(v*1.64)*.62-.03*v):-.72*v),lerp(waist,top,v),s*(z-.016+v*(.015+f*.12))]
  }
  const count=64;
  for(let i=0;i<count;i++){
    const t=i*2/count-1,u=(i+1)*2/count-1,A=section(t),B=section(u),x=i*2048/count,dx=2048/count;
    const at=(t,s)=>upper(t,t>.86?.21*(1-t)/.14:.21,s);
    quad(g,lower(t,0,-1),lower(t,0,1),lower(u,0,1),lower(u,0,-1),wood);
    quad(g,at(t,-1),at(u,-1),at(u,1),at(t,1),i%2?wood:color('#cb894a'));
    if(!dark&&i%3===1)rail(at(t,-1),at(t,1),.009,'#724225',4);
    for(let side of [-1,1]){
      const lv=[0,.08,.20,.34,.48,.62,.73,.82,.91,1];
      for(let j=1;j<lv.length;j++){
        const lo=lv[j-1],hi=lv[j],a=lower(t,hi,side),b=lower(u,hi,side),c=lower(u,lo,side),d=lower(t,lo,side);
        if(j<3)quad(g,a,b,c,d,color(j===1?'#7c3326':'#9d4929'));
        else if(hi<=.73)patch(a,b,c,d,x,230+222*(.73-hi)/.53,dx,222*(hi-lo)/.53);
        else quad(g,a,b,c,d,color([S.sea,S.band,'#f7b647'][j-7]),.09)
      }
      for(let j=0;j<3;j++){
        const lo=j/3,hi=(j+1)/3;
        patch(upper(t,hi,side),upper(u,hi,side),upper(u,lo,side),upper(t,lo,side),x,1+220*(1-hi),dx,220*(hi-lo));
      }
      if(!dark){
        // Painted inner bulwark with a deep cap, open between the two cheeks.
        const inside=(t,v)=>upper(t,v,side).map((n,i)=>i===2?n-side*.087:n);
        quad(g,inside(t,1),inside(u,1),inside(u,.205),inside(t,.205),'#8b3724');
        if(i%3===0)rail(inside(t,.21),inside(t,1),.04,wood,4);
        if(t>.50||u<-.69){
          const a=upper(t,1,side),b=upper(u,1,side),height=t>0?.15:.12;
          const plus=q=>[q[0],q[1]+height,q[2]];
          patch(plus(a),plus(b),b,a,1149+888*(i%8)/8,811,111,86);
          rail(plus(a),plus(b),.015,G)
        }
        for(const [v,w,cc] of [[.2,.026,G],[.73,.016,'#fff0bf'],[.82,.016,'#d49a54'],[.91,.016,'#fbd980']])
          rail(lower(t,v,side),lower(u,v,side),w,cc,5);
        rail(upper(t,.065,side),upper(u,.065,side),.016,'#eee1c5',5)
      }
      rail(upper(t,1,side),upper(u,1,side),.061,R);
      rail(upper(t,0,side),upper(u,0,side),.065,color('#251e27'),7);
      rail(lower(t,0,side),lower(u,0,side),.037,wood)
    }
  }
  // Fore and aft mirrors, open lintels, scalloped edges and brocade.
  for(const end of [1,-1]){
    const front=end>0,U=(v,s)=>upper(end,v,s*end),L=(v,s)=>lower(end,v,s*end);
    const plate=(v,s)=>{
      const a=L(v,s);a[0]+=end*(.025+.055*v);
      a[2]+=s*end*(.07*v+.045*Math.sin(PI*9*v)*v);return a
    };
    const uv=front?[0,464,580,548]:[590,732,548,280];
    for(let j=0;j<22;j++){
      const a=j/22,b=(j+1)/22;
      patch(plate(b,-1),plate(b,1),plate(a,1),plate(a,-1),uv[0],uv[1]+uv[3]*(1-b),uv[2],uv[3]/22);
      for(let s of [-1,1])rail(plate(a,s),plate(b,s),.034,R);
    }
    const lip=(s,h)=>{let pt=U(h,s);pt[1]+=(1-s*s)*.093;return pt};
    const start=front?.55:.37;
    for(let s of [-1,1]){
      rail(U(0,s),U(1,s),.081,R,8);
      if(front)rail(L(1,s),plate(1,s),.10,color('#432d28'));
    }
    if(!front)quad(g,U(0,-1),U(0,1),U(start,1),U(start,-1),wood);
    for(let j=0;j<12;j++){
      const s=-1+j/6,u=s+1/6;
      const a=lip(s,1),b=lip(u,1),d=lip(s,start),c=lip(u,start);
      patch(a,b,c,d,front?590+770*j/12:1370+670*j/12,465,(front?770:670)/12,front?255:315);
      const raise=q=>[q[0]+end*.035,q[1]+.15,q[2]];
      patch(raise(a),raise(b),b,a,1148+890*j/12,810,890/12,88);
      rail(a,b,.065,R);rail(d,c,.065,R);rail(raise(a),raise(b),.022,G)
    }
    rail(plate(1,-1),plate(1,1),.048,color('#3f2421'));
    if(!dark)for(let s of [-1,0,1]){
      const [x,y,z]=lip(.97*s,1);
      for(let j=0;j<9;j++){
        const angle=j*PI*2/9;
        softSolid(g,x+end*.085,y+.15+Math.sin(angle)*.098,z+Math.cos(angle)*.105,.072,.073,.067,j%2?'#ea3025':'#b21513',6,4)
      }
      softSolid(g,x+end*.13,y+.15,z,.087,.108,.104,'#e33425',8,5);
      if(display&&!useLowQuality){
        for(let n=0;n<14;n++){
          const a=n*PI/7,t=Math.sin(a),u=Math.cos(a);
          softSolid(g,x+end*.191,y+.152+.061*t,z+.065*u,.027,.043,.038,n%2?'#f13024':'#b31816',6,4)
        }
      }
    }
  }
  const deck=x=>upper(x/6.82,.21,0)[1];
  // Stern house, five bays and raised roof ridge.
  for(const [x,w,d,h] of [[-4.62,1.72,2.29,1.28],[.04,2.24,2.28,1.18]]){
    const y=deck(x),r=y+h;
    box(g,x,y+h*.5,0,w,h,d,R);
    box(g,x,r,0,w+.25,.09,d+.24,G);
    for(let s of [-1,1]){
      const f=x+s*(w/2+.02);
      for(let j=0;j<5;j++){
        const z=(j-2)*d/5;
        box(g,f,r-.56,z,.04,.87,.36,color('#3a2830'));
        box(g,f+s*.027,r-.51,z,.04,.60,.26,color(j%2?'#207565':'#874726'));
        box(g,f+s*.05,r-.10,z,.045,.16,.392,G);
        box(g,f+s*.055,r-.55,z-.19,.05,.94,.039,G);
        if(!dark)for(let a of [-1,1])rail([f+s*.06,r-.77,z+.11*a],[f+s*.06,r-.24,z-.11*a],.015,G,4)
      }
      if(!dark){
        const z=s*(d/2+.03);
        patch([x-w*.44,r-.13,z],[x+w*.44,r-.13,z],[x+w*.44,y+.16,z],[x-w*.44,y+.16,z],1372,466,665,312);
        for(let j=0;j<10;j++){
          const z1=-1.28+j*.256,z2=z1+.256;
          const P=(t,z)=>[x+t*(w*.5+.11),r+.08+.155*Math.cos(z*1.23)+.07*z*z,z];
          quad(g,P(-1,z1),P(1,z1),P(1,z2),P(-1,z2),j%2?'#a13522':'#b93923');
          if(s===1)rail(P(-1,z1),P(1,z1),.024,'#e66e30',5)
        }
        rail([x-w/2-.16,r+.24,s*1.28],[x+w/2+.16,r+.24,s*1.28],.03,G)
      }
    }
    if(!dark)rail([x-w/2-.18,r+.26,0],[x+w/2+.18,r+.26,0],.053,G)
  }
  rail([-6.56,3.04,0],[-7.19,.43,0],.086,wood,9);
  quad(g,[-6.89,1.92,0],[-7.47,1.75,0],[-7.59,.27,0],[-7.18,.33,0],R);
  if(dark)return;
  for(const s of [-1,1]){
    // Sculpted eye perpendicular to the local hull, with a rounded glazed pupil.
    const t=S.eye,pt=upper(t,.435,s),dir=[.257,-.045,s*.966];
    const off=v=>pt.map((n,i)=>n+v*dir[i]);
    const r=[.246,.277,.258][k];
    for(const [a,b,r1,r2,co] of (year===2021?
      [[-.085,.025,.92,1.08,'#1a3954'],[.025,.061,1.08,.99,'#427498'],[.061,.11,.99,.77,'#8ab7cf'],[.11,.141,.77,.637,'#d9e4eb'],[.141,.169,.637,.356,'#972a20'],[.169,.211,.356,.315,'#eda630'],[.211,.25,.315,.20,'#20202a']]:
      [[-.09,.028,.94,1.07,'#463530'],[.028,.064,1.07,1.02,year===2018?'#687972':'#345664'],[.064,.126,1.02,.80,year===2018?'#d8c391':'#92b5ba'],[.126,.17,.80,.636,'#f4efcf'],[.17,.19,.64,.59,S.rim],[.19,.232,.595,.48,'#291f21'],[.232,.251,.48,.25,'#110f14']]))
      rod(g,off(a),off(b),r*r1,co,32,r*r2,.07);
    const f=off(.245);if(year===2021)rod(g,off(.25),off(.259),.023,'#ed3821',10,.017,.19);
    softSolid(g,f[0]+.03,f[1]+.046,f[2],.022,.022,.024,'#ffffe6',8,5);
    // Carved crew with hands, coloured caps, hems, and separated legs.
    const crew=['#1f697d','#e75e32','#477844','#844c86','#d14a3c','#23796b'];
    for(let j=0;j<14;j++){
      const a=-.793+j*.095+(j>=7?.046:0),[x,y,z0]=upper(a,1,s),z=z0-s*.056,shirt=crew[(j+k*2+(s===1?1:0))%6];
      box(g,x,y+.062,z,.18,.065,.17,'#63291b');
      for(let q of [-1,1]){
        rail([x+q*.054,y+.10,z],[x+q*.031,y+.225,z],.029,'#24394b',5);
        rail([x+q*.052,y+.306,z],[x+q*.128,y+.24+.10*((j+q+3)%3),z+s*.046],.028,shirt,5)
      }
      cyl(g,x,y+.192,z,.099,.161,shirt,7,.066);
      cyl(g,x,y+.235,z,.099,.028,G,7,.095);
      softSolid(g,x,y+.417,z,.066,.077,.068,'#edb67d',7,4);
      cyl(g,x,y+.453,z,.079,.073,j%3?'#20202c':R,7,.043);
      if(display&&!useLowQuality){
        const darkCap=j%3?'#23202f':R;
        cyl(g,x,y+.453,z,.084,.009,G,10,.084);
        softSolid(g,x,y+.534,z,.018,.017,.019,G,5,3);
        for(const q of [-1,1]){
          softSolid(g,x+.027*q,y+.427,z+s*.062,.008,.011,.008,'#241e1e',5,3);
          softSolid(g,x+.128*q,y+.24+.10*((j+q+3)%3),z+s*.057,.031,.031,.034,'#e5ab76',6,4);
          rail([x+.081*q,y+.346,z+s*.026],[x+.04*q,y+.288,z+s*.071],.008,G,4)
        }
        cyl(g,x,y+.351,z,.046,.014,darkCap,7,.055);
      }
    }
    for(let j=0;j<12;j++){
      const t=.535+j*.021,[x,y,z]=upper(t,1,s),h=y+.84+.125*Math.sin(j*.25+k);
      rail([x,y,z],[x,h,z],.021,R,5);
      box(g,x,h,z,.094,.109,.06,G);
      if(j%3===0)rail([x-.072,h,z],[x+.07,h,z],.025,G);
      if(display&&!useLowQuality){
        for(const off of [.12,.18,.69])cyl(g,x,h-off,z,.028,.013,G,8);
        rail([x-.043,h-.04,z+.031*s],[x+.042,h+.04,z+.031*s],.009,R,4)
      }
      cyl(g,x,h+.043,z,.045,.055,j%4===0?'#378674':G,5,.017);
    }
    for(let j=0;j<2;j++){
      const x=3.48+j*.32;
      box(g,x,deck(x)+.27,s*.63,.16,.53,.18,wood)
    }
  }
  rail([3.64,deck(3.56)+.47,-.87],[3.64,deck(3.56)+.47,.87],.138,wood,14);
  for(let j=0;j<9;j++)rail([3.64,deck(3.56)+.47,-.31+j*.07],[3.64,deck(3.56)+.47,-.26+j*.07],.149,'#efd18c',10);
  for(let j=0;j<3;j++)for(let i=0;i<22;i++){
    const rope=a=>[2.51+(.27+j*.05)*Math.cos(a),deck(2.51)+.038,Math.sin(a)*(.27+j*.05)-.6];
    rail(rope(i*PI/11),rope((i+1)*PI/11),.022,'#dbbb80',5)
  }
  // Deck fittings, stern pennants, wheels and tow ropes.
  for(let j=0;j<5;j++){
    const z=(j-2)*.41,x=-6.54,y=deck(x),h=y+1.53+.23*Math.cos(j*1.56+k);
    rail([x,y,z],[x-.27,h,z*1.22],.024,'#af7344');
    const apex=[x-.27,h,z*1.22],foot=[x-.21,h-.38,z*1.18],tip=[x-.74,h-.26,z*1.34+.14];
    face(g,apex,foot,tip,['#d99418','#ba3724','#286f69','#303c66','#edb743'][(j+k)%5]);
    rail(apex,tip,.015,G);rail(foot,tip,.015,G)
  }
  if(street){
    box(g,0,.31,0,10.94,.22,2.59,'#794928');
    for(let x of [-4.5,-2.3,2.3,4.5])for(let s of [-1,1]){
      rod(g,[x,.26,s*1.1],[x,.26,s*1.45],.247,'#382c24',12);
      rod(g,[x,.26,s*1.46],[x,.26,s*1.49],.117,G,10)
    }
    for(let s of [-1,1]){
      rail([6.89,2.46,s*1.06],[8.43,1.01,s*1.18],.038,'#eac264');
      rail([8.43,1.01,s*1.18],[10.08,.81,s*1.15],.035,'#e1af50')
    }
  }
  // Two banks of paper lanterns with a gap amidships. Keep the paint visible in the unrigged exhibit.
  if(!street){
    const lamps=display?fittings:g;
    const paper=(x,y,z,sz,side)=>{
      const tiers=[[-.25,.094],[-.212,.14],[-.123,.169],[.123,.169],[.212,.14],[.25,.094]];
      for(let l=1;l<tiers.length;l++){
        const [lo,r]=tiers[l-1],[hi,t]=tiers[l];
        cyl(lamps,x,y+lo*sz,z,r*sz,(hi-lo)*sz,'#fff2d1',10,t*sz,.64)
      }
      for(const a of [-1,1]){
        cyl(lamps,x,y+sz*(a*.202-.011),z,.15*sz,.022*sz,'#b83822',10,.15*sz,.19);
        cyl(lamps,x,y+sz*(a*.25-.018),z,.095*sz,.036*sz,'#6d331e',8,.095*sz,.02)
      }
      for(let q=-1;q<=1;q++){
        const cx=x+(side?0:sz*.171),cz=z+side*sz*.171;
        const dx=side?sz*.122:.012,dz=side?.012:sz*.122;
        box(lamps,cx,y+sz*q*.075,cz,dx,.021*sz,dz,'#b63721',.24);
        if(q===0)box(lamps,cx,y,cz,side?.021:.012,.194*sz,side?.012:.021,'#b63721',.24)
      }
    };
    for(const s of [-1,1]){
      for(let j=0;j<16;j++){
        const t=-.625+j*.071+(j>=8?.135:0),[x,y,z]=upper(t,.56,s),v=z+s*.211;
        rod(lamps,[x,y+.4,z],[x,y+.24,v],.014,'#c68a3d',4);
        paper(x,y,v,1,s)
      }
      const [x,y,z]=upper(1,0,s);
      rod(lamps,[x,y+.28,z],[x+.19,y-.08,z+s*.06],.02,'#c68a3d',5);
      paper(x+.19,y-.416,z+s*.06,1.48,0)
    }
  }
  // A yellow streamer hangs down the transom in the street and stands above it at sea.
  const flags=display?fittings:g;
  const root=street?[-7.82,4.71,0]:[-8.86,8.01,0];
  const [xx,yy,zz]=root;
  rod(flags,[-7.17,3.12,0],root,.044,'#ae6433',7,.028);
  rod(flags,[xx,yy,-.49],[xx,yy,.49],.032,'#c27837',7);
  const silk=(t,u)=>[xx+(street?-.13:1.11)*t-.052*Math.sin(11*t+u*2),yy-3.45*t-.04*Math.sin(u*3),u*.4+.091*Math.sin(t*8)];
  for(let j=0;j<17;j++){
    let a=j/17,b=(j+1)/17;
    for(const [m,n,c] of [[-1,-.92,'#b7311b'],[-.92,-.18,'#f5bb20'],[-.18,.39,'#ffcb34'],[.39,.92,'#efb019'],[.92,1,'#b7311b']]){
      quad(flags,silk(a,m),silk(a,n),silk(b,n),silk(b,m),c,.3)
    }
    if(j%3===0){
      const f=(v,u)=>{const p=silk(v,u);p[0]-=.03;return p};
      for(const sign of [-1,1]){
        rod(flags,f(a,0),f((a+b)/2,sign*.27),.019,'#ae301c',4);
        rod(flags,f(b,0),f((a+b)/2,sign*.27),.019,'#ae301c',4)
      }
    }
  }
  for(let j=0;j<9;j++)rod(flags,silk(.996,j/4-1),silk(1.07+(j%3)*.015,j/4-1),.015,j%2?'#efa91d':'#c93315',4);
}

function sails(g,dark,year){
  const S=boatStudy[year],cols=['#fff4df','#f5e9cf','#fff3de'],rope=dark?'#433229':'#aa8758';
  const pole=dark?'#48382c':'#a87843';
  const atlas=artCanvas(512,1024),p=atlas.getContext('2d');
  if(!dark){
    g.art=atlas;
    const linen=p.createLinearGradient(0,0,512,120);
    [cols[S.pose],'#eacdad','#fff7dc','#efd6ae'].forEach((c,j)=>linen.addColorStop(j/3,c));
    p.fillStyle=linen;p.fillRect(0,0,512,1024);
    const rnd=randomer(year);
    for(let i=0;i<9000;i++){p.fillStyle=i%2?'#87572a11':'#fff7da55';p.fillRect(rnd()*512,rnd()*1024,1,10+rnd()*44)}
    for(let i=0;i<512;i+=83){p.fillStyle='#a074543b';p.fillRect(i,0,2,1024);p.fillStyle='#fff8df9a';p.fillRect(i+2,0,2,1024)}
  }
  for(let i=0;i<3;i++){
    const x=[-5.57,-1.2,4.67][i],h=[8.14,10.62,8.47][i],bottom=[3.32,3.15,3.35][i],w=[2.44,3.62,2.84][i],rows=[9,12,10][i];
    const a=S.rig[i],zTurn=-Math.sqrt(1-a*a),rake=i===0?-.49:i===2?.19:-.14;
    const poleAt=v=>[x+rake*v,bottom+(h-bottom)*v,0];
    rod(g,[x,1.85,0],poleAt(1.055),.083,pole,12,.048);
    const cloth=(u,v)=>{
      const fan=.79+.25*Math.sin(v*3.35)-.41*Math.pow(v,5);
      const offset=(u-.17)*w*fan,billow=.165*Math.sin(u*PI)+.042*Math.sin(v*rows*PI)**2;
      return [x+rake*v+offset*a-billow*zTurn,bottom+v*(h-bottom)+(u-.17)*(.16-v*v*.99),offset*zTurn+billow*a]
    };
    for(let j=0;j<=rows;j++){
      const v=j/rows,b=(j+1)/rows;
      for(let m=0;m<8;m++){
        let u=m/8,t=(m+1)/8;
        if(j<rows){
          const pts=[cloth(u,b),cloth(t,b),cloth(t,v),cloth(u,v)];
          if(dark)quad(g,...pts,'#695146');
          else paintedQuad(g,...pts,[[u,1-b],[t,1-b],[t,1-v],[u,1-v]])
        }
        if(m%2===0)rod(g,cloth(u,v),cloth(u+.25,v),j===0||j===rows?.024:.013,rope,4)
      }
      for(let u of [0,1])if(j<rows)rod(g,cloth(u,v),cloth(u,b),.016,rope,4);
      if(j%2===0)rod(g,cloth(1,v),[x-.72,2.59,-.78],.0065,rope,4)
    }
    for(let s of [-1,1])rod(g,poleAt(1.035),[x+s*1.24,2.42,s*1.44],.011,rope,4);
    if(!dark){
      const [tx,ty]=poleAt(1.053);
      for(let j=0;j<3;j++)cyl(g,tx,ty+j*.078,0,.10-j*.016,.08,['#128c77','#ce3727','#f4b92b'][j],8);
      rod(g,[tx-.32,ty+.25,0],[tx+.29,ty+.25,0],.036,'#eac35a',6);
      face(g,[tx,ty+.22,0],[tx-.72,ty+.26,.14],[tx-.04,ty+.03,0],'#f4b826',.32);
      lantern(g,tx-.23,ty-.39,0,.6,true);
      rod(g,[tx-.24,ty+.23,0],[tx-.23,ty-.28,0],.012,rope,4)
    }
  }
}
function buildBoat(year,street,display=false,unburnt=false){
  const g=geom(),char=geom(),white=geom(),black=geom();
  hull(g,false,year,street,display,white);
  if(!street)sails(white,false,year);
  if(unburnt||display||street)return {body:renderer.mesh(g),sails:renderer.mesh(white)};
  hull(char,true,year,street);sails(black,true,year);
  return {body:renderer.mesh(g),charred:renderer.mesh(char),sails:renderer.mesh(white),darkSails:renderer.mesh(black)}
}

function geom(){return {data:[]};}

// ============================================================================
// ANIMAL CROSSING / OVERCOOKED PBR 3D CHARACTER & FIRST-PERSON HAND SYSTEM
// Smooth sculpted clay/toy PBR materials, procedural Taiwanese fabrics,
// expressive glossy eyes + happy ^ ^ smile arcs, iconic accessories,
// 12 passerby variants + 6 King Boat crew variants, & matching mitten hands!
// ============================================================================
