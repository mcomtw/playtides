"use strict";
function streetShell(g, name, weather) {
  const rand=randomer(432);
  // All storefronts share a single atlas.
  const shops=['肉粿','鐘錶眼鏡','飯湯','雙糕潤','現煮魚湯','海味乾貨','旗魚黑輪','照相館','冰品','茶行','布行','機車修理','雜貨','刻印配鎖','鮮魚','理髮'];
  const signMap=artCanvas(2048,2048),brush=signMap.getContext('2d');
  g.art=signMap;
  brush.textBaseline='middle';brush.textAlign='center';
  for(let q=0;q<shops.length;q++){
    const chars=Array.from(shops[q]),tone=['#963d29','#184a4e','#292d39','#7c281b'][q%4];
    const y=q*125,x=1050+(q%4)*244,t=Math.floor(q/4)*512;
    brush.fillStyle='#f0dbb5';brush.fillRect(0,y,1024,125);
    brush.fillStyle=tone;brush.fillRect(x,t,244,512);
    brush.font='bold 96px "Noto Serif TC","Songti TC",serif';
    for(let j=0;j<chars.length;j++)brush.fillText(chars[j],512+(j-(chars.length-1)/2)*156,y+63);
    for(const fx of [43,835])brush.fillRect(fx,y+60,146,4);
    brush.fillStyle='#ffe7ae';
    brush.font='bold '+(chars.length===4?104:128)+'px "Noto Serif TC","Songti TC",serif';
    brush.strokeStyle='#e2b274';brush.lineWidth=5;brush.strokeRect(x+15,t+14,214,484);
    for(let j=0;j<chars.length;j++)brush.fillText(chars[j],x+122,t+256+(j-(chars.length-1)/2)*Math.min(148,453/chars.length))
  }
  const shopUV=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]].map(p=>p.map(v=>v/2048));
  const wet=weather==='after'||weather==='rain'||weather==='duskRain';
  const warmNight=weather==='duskRain'||weather==='night'||weather==='eve'||weather==='dawn';
  box(g,0,-.26,40,170,.43,201,'#666d68');
  box(g,0,-.047,39,19,.15,110,wet?'#4e6268':'#727870');
  // Road lane markings & white edge lines
  for(let i=-1;i<15;i++)box(g,0,.033,i*6+3,.12,.009,2.2,wet?'#92877b':'#cbb287');
  for(const side of [-1,1]) box(g,side*8.95,.032,39,.14,.009,110,'#cfc3ab');
  const signPalette=['#b64432','#3b6e66','#c88d3a','#2e5575','#8f3e4b','#4b7556'];
  const awningPalette=['#3f6d65','#9e4a38','#4b6175','#8c6d48'];
  for(const side of [-1,1]) {
    box(g,side*10.6,.05,40,2.6,.13,112,wet?'#7f8278':'#aaa18b');
    box(g,side*9.33,.092,40,.11,.091,112,'#d4c3ae');
    // Sidewalk paving seams
    for(let p=0;p<36;p++) box(g,side*10.6,.118,-10+p*3.2,2.5,.006,.04,'#8f8776');
    for(let i=0;i<12;i++) {
      const z=3+i*7.2, x=side*(15.1+rand()*1.2), h=5.6+rand()*4.2;
      const col=['#a9ada3','#c7b191','#9cafa8','#ab8f7f','#bfb5a0'][Math.floor(rand()*5)];
      const trimCol='#d3c7b0';
      // Main shophouse volume + rooftop parapet + cornice trim
      box(g,x,h*.5,z,6.28,h,6.72,col);
      box(g,x,h+.18,z,6.44,.36,6.88,'#6c787c');
      box(g,x-side*3.18,h+.34,z,.14,.16,6.88,trimCol);
      // Arcade (騎樓) ceiling slab, fascia beam, and detailed tile pillars
      box(g,x-side*2.42,2.56,z,4.54,.24,6.86,'#c7b99b');
      box(g,x-side*4.48,2.44,z,.18,.34,6.86,trimCol);
      for(const s of [-1,1]){
        box(g,x-side*4.33,1.24,z+s*2.77,.29,2.48,.31,col);
        box(g,x-side*4.33,.20,z+s*2.77,.35,.40,.37,'#7d7b70');
        box(g,x-side*4.33,2.38,z+s*2.77,.35,.14,.37,trimCol);
      }
      // Sloped corrugated Taiwanese shop awning (遮雨棚)
      const awCol=awningPalette[(i+(side>0?1:0))%awningPalette.length];
      quad(g,[x-side*4.46,2.58,z-3.1],[x-side*4.46,2.58,z+3.1],[x-side*5.28,2.24,z+3.1],[x-side*5.28,2.24,z-3.1],awCol);
      for(const sz of [-2.9,0,2.9]) rod(g,[x-side*4.46,2.42,z+sz],[x-side*5.24,2.22,z+sz],.024,'#5e6461',4);
      // Horizontal storefront signboard (橫招) + occasional vertical projecting signboard (直招)
      const sCol=signPalette[(i*3+(side>0?2:0))%signPalette.length];
      box(g,x-side*4.54,2.96,z,.14,.62,5.4,sCol,warmNight?.24:.04);
      box(g,x-side*4.60,2.96,z,.04,.46,4.8,'#f1e2c2',warmNight?.32:.06);
      const q=(i+(side>0?10:0))%16,px=x-side*4.627,ls=z+side*2.39,rs=z-side*2.39;
      paintedQuad(g,[px,3.19,ls],[px,3.19,rs],[px,2.73,rs],[px,2.73,ls],shopUV(4,q*125+6,1016,113));
      if(i%2===0){
        const vy=4.15+((i%3)*.45);
        box(g,x-side*3.82,vy,z-2.35,.82,2.05,.14,signPalette[(i+2)%signPalette.length],warmNight?.28:.05);
        for(const f of [-1,1]){
          const xx=x-side*3.82,zz=z-2.35+f*.074;
          const left=xx+f*.404,right=xx-f*.404;
          paintedQuad(g,[left,vy+1.02,zz],[right,vy+1.02,zz],[right,vy-1.02,zz],[left,vy-1.02,zz],shopUV(1054+q%4*244,Math.floor(q/4)*512+4,236,504))
        }
        rod(g,[x-side*3.14,vy+.70,z-2.35],[x-side*3.82,vy+.70,z-2.35],.026,'#555c59',4);
        rod(g,[x-side*3.14,vy-.70,z-2.35],[x-side*3.82,vy-.70,z-2.35],.026,'#555c59',4);
      }
      // Recessed shuttered shopfront with warm interior glow on alternate shops
      box(g,x-side*3.16,1.19,z,.08,2.35,3.44,['#6a807a','#879083','#5f777a'][i%3]);
      if(i%3===1) box(g,x-side*3.20,1.25,z,.04,1.75,2.40,'#e8c682',warmNight?.52:.14);
      for(let a=0;a<7;a++)box(g,x-side*3.22,.29+a*.265,z,.026,.026,3.36,'#a3a89e');
      // Upper floor windows with frames, sills, AC units & balcony railings
      for(let y=3.65;y<h-.65;y+=2.15){
        box(g,x-side*3.38,y-.66,z,.54,.08,4.6,trimCol);
        box(g,x-side*3.62,y-.22,z,.05,.82,4.55,'#596665');
        for(let r=-2;r<=2;r++) box(g,x-side*3.62,y-.22,z+r*1.05,.06,.84,.05,'#4a5453');
        for(const u of [-1.38,1.33]) {
          const litWin=(i+Math.round(y))%3===0;
          box(g,x-side*3.16,y,z+u,.08,1.24,1.44,litWin?(warmNight?'#e5be75':'#5d7d84'):'#435a60',litWin&&warmNight?.44:0);
          box(g,x-side*3.22,y,z+u,.035,1.28,.055,'#bab4a4');
          box(g,x-side*3.22,y,z+u,.035,.055,1.46,'#bab4a4');
          box(g,x-side*3.21,y-.62,z+u,.22,.07,1.60,'#ccc1a4');
        }
      }
      // Rooftop stainless steel water tower (不鏽鋼水塔) with tripod legs
      if(i%2===0){
        const wz=z-1.2;
        cyl(g,x,h+.68,wz,.56,1.18,'#9cb0ae',12,.54,.14);
        cyl(g,x,h+1.86,wz,.54,.16,'#b3c5c2',10,.14,.16);
        for(const a of [0,2.1,4.2]) rod(g,[x+Math.cos(a)*.42,h+.28,wz+Math.sin(a)*.42],[x+Math.cos(a)*.36,h+.74,wz+Math.sin(a)*.36],.038,'#6a7472',4);
      }
      // Streetlamps with double utility wires
      if(i%4===0){
        const v=side*10.72;
        cyl(g,v,0,z+2,.080,7.20,'#69726a',7,.062);
        cyl(g,v,0,z+2,.15,.45,'#7f857b',7);
        rod(g,[v,6.78,z+2],[v-side*1.45,6.74,z+2],.052,'#89968a',5);
        box(g,v-side*1.52,6.65,z+2,.32,.11,.46,'#f3da9e',.78);
        rod(g,[v,7.04,z+2],[v,7.04,z+30.8],.020,'#4e5855',4);
        rod(g,[v,6.45,z+2],[v,6.45,z+30.8],.016,'#4e5855',4);
      }
      // Properly proportioned Taiwanese 125cc scooters along curb (clear of NPCs & walkable street)
      if(i%2===0){
        const k=side*10.08, sz=z-1.6;
        const scCol=['#4e656a','#8c4539','#5a6d57','#b9a684'][i%4];
        // Front & rear tires (centered single-track)
        for(const j of [-1,1]) rod(g,[k-.09,.28,sz+j*.64],[k+.09,.28,sz+j*.64],.26,'#2b2d2c',10);
        // Main scooter body, leg shield & rear fairing
        box(g,k,.52,sz-.18,.58,.44,1.38,scCol);
        box(g,k,.78,sz+.54,.54,.62,.28,scCol);
        // Contoured black seat
        box(g,k,.80,sz-.24,.50,.15,.82,'#2f3332');
        // Handlebar, front headlight & mirrors at realistic ~1.08m height
        box(g,k,1.06,sz+.52,.32,.14,.18,scCol);
        box(g,k,1.06,sz+.62,.20,.10,.05,'#f0dfb2',.35);
        rod(g,[k-.34,1.07,sz+.50],[k+.34,1.07,sz+.50],.026,'#3a3e3d',6);
        for(const ms of [-1,1]) rod(g,[k+ms*.26,1.08,sz+.50],[k+ms*.32,1.22,sz+.48],.014,'#8f9692',4);
      }
    }
  }
  // Curving rows of silk lanterns. Stagger the tassels and the two rows of bunting.
  for(const z of [8,20,33,46,60]){
    const p=x=>[x,5.85+.58*(x/10.8)**2,z];
    for(let i=-6;i<6;i++)rod(g,p(i*1.8),p((i+1)*1.8),.018,'#59493a',4);
    for(let i=-5;i<=5;i++){
      const x=i*1.82,h=p(x)[1];
      rod(g,p(x),[x,h-.202,z],.011,'#985123',4);
      lantern(g,x,h-.43,z,.94,warmNight);
      if(i===5||Math.abs(x)<1||z>34)continue;
      const a=p(x+.64),b=p(x+1.12);
      face(g,a,b,[x+.96,h-.45,z+.15],(i%2?'#a7271f':'#cb912d'),.18)
    }
  }
  if(wet&&!renderer.isThree)for(let i=0;i<24;i++)box(g,(rand()-.5)*17,.038,rand()*64,.40+rand()*2,.011,.24+rand()*1.5,'#727c7b',.15);
  if(name==='temple') temple(g,0,57);
}
function temple(g,x,z) {
  // Temple stone plaza with patterned flagstones
  box(g,x,.08,z-4,28,.18,34,'#ab9a81');
  for(let i=-6;i<7;i++)for(let j=-7;j<5;j++) if((i+j)%3===0)box(g,x+i*1.98,.178,z+j*1.8,1.9,.013,1.73,'#9d8a70');
  // Grand temple steps with central carved dragon ramp (御路石)
  for(let i=0;i<4;i++)box(g,x,.22+i*.16,z+1.6+i*.68,18.2-i*.7,.19,5.4-i*.48,'#bfb094');
  quad(g,[x-1.25,.24,z-1.05],[x+1.25,.24,z-1.05],[x+1.25,.88,z+1.05],[x-1.25,.88,z+1.05],'#d2c3a4');
  for(let r=0;r<4;r++) box(g,x,.36+r*.15,z-.75+r*.52,1.6,.04,.22,'#c7a45c',.08);
  // Courtyard bronze incense burner (天公爐) with glowing embers
  const bz=z-6.5;
  cyl(g,x,.18,bz,.95,.22,'#8d8372',10);
  for(const a of [0,2.09,4.18]) cyl(g,x+Math.cos(a)*.52,.38,bz+Math.sin(a)*.52,.11,.52,'#6e563b',6);
  cyl(g,x,.82,bz,.74,.58,'#8f6e44',12,.82,.08);
  cyl(g,x,1.40,bz,.82,.08,'#c99c4e',12,.76,.14);
  cyl(g,x,1.38,bz,.62,.06,'#e8773c',10,.58,.65);
  // Main Hall facade, red dragon pillars with stone drum plinths & gilded capitals
  box(g,x,2.65,z+6,20.2,5.1,10.4,'#a04e39');
  box(g,x,4.90,z+.84,20.4,.42,.56,'#c89c4c',.10);
  for(const i of [-8,-5,-2,2,5,8]) {
    cyl(g,x+i,.22,z+1,.36,4.55,'#9e3c32',12,.32);
    cyl(g,x+i,.22,z+1,.49,.48,'#848274',10,.44);
    cyl(g,x+i,3.82,z+1,.40,.22,'#d4ae62',10,.44,.14);
    // Carved couplet plaques (楹聯)
    box(g,x+i,2.46,z+.64,.24,2.28,.12,'#362820');
    box(g,x+i,2.46,z+.58,.14,2.05,.04,'#e4bd67',.16);
  }
  // Ornate triple temple doors with golden door-studs (門釘) & palace lanterns
  for(const i of [-6,0,6]){
    box(g,x+i,2.18,z+.96,3.34,3.36,.28,'#4d2a22');
    box(g,x+i,3.95,z+.84,3.62,.34,.36,'#d1a34f',.16);
    for(const dx of [-.75,.75]) for(let dy=0;dy<3;dy++) box(g,x+i+dx,1.45+dy*.68,z+.80,.10,.10,.06,'#e6bc62',.14);
    lantern(g,x+i,3.66,z-.15,1.32,true);
  }
  // Double-tiered glazed temple roofs with swallowtails & ridge dragons
  roof(g,x,4.72,z+4.7,24.0,14.4,2.35,'#ab4b37','#d4a456');
  roof(g,x,7.08,z+4.5,16.4,8.6,1.92,'#924637','#e5be72');
  // Grand Donglong Temple Golden Archway (東隆宮黃金牌樓)
  const gate=z-18;
  for(const u of [-7.75,-3.74,3.74,7.75]) {
    // Octagonal carved stone base + gold-leaf dragon pillar
    box(g,x+u,.48,gate,1.16,.92,1.16,'#a89d86');
    box(g,x+u,.98,gate,.96,.18,.96,'#cfa657',.14);
    cyl(g,x+u,1.04,gate,.36,5.25,'#c49844',12,.32,.14);
    for(let j=0;j<12;j++)cyl(g,x+u,1.22+j*.39,gate,.40,.10,'#f2c562',10,.38,.28);
    // Dougong bracket cluster (斗拱) at pillar capital
    box(g,x+u,5.42,gate,.92,.22,.96,'#e5b654',.22);
    box(g,x+u,5.64,gate,1.18,.20,1.12,'#f2ca6e',.26);
  }
  // Flanking guardian stone lions (石獅座) beside main archway opening
  for(const s of [-1,1]){
    const lx=x+s*5.75, lz=gate-1.35;
    box(g,lx,.42,lz,.88,.84,.88,'#9d9482');
    box(g,lx,.98,lz,.56,.52,.64,'#b6ad9a');
    cyl(g,lx,1.22,lz-.12,.22,.34,'#c2b9a5',8,.18);
  }
  // Ornate gilded lintel beams & central 東隆宮 plaque
  box(g,x,5.84,gate,16.8,.62,.92,'#d4a64a',.22);
  box(g,x,5.25,gate,16.2,.24,.64,'#e8be5e',.24);
  // Central 東隆宮 plaque & flanking 風調雨順 medallions are rendered as true 3D front-mounted meshes in dressRooms() (zero clipping)
  // Three-tiered golden swallowtail archway roofs
  roof(g,x,6.22,gate,11.2,3.35,1.82,'#c99c42','#f6cf70');
  roof(g,x,7.68,gate,7.4,2.40,1.26,'#d8ab4c','#ffe08a');
  for(const s of [-1,1])roof(g,x+s*6.05,5.78,gate,5.15,2.55,1.26,'#c99c42','#f6cf70');
  for(const u of [-6,-3.4,3.4,6])lantern(g,x+u,4.68,gate-.60,1.02,true);
  if(renderer.isThree)decorateGate(g,gate);
}
function houseShell(g,storm) {
  box(g,0,-.13,4,34,.23,32,'#8c8871');
  for(let i=-6;i<=6;i++)box(g,i,.004,5,.015,.008,14,'#6e7060');
  for(let i=-1;i<=12;i++)box(g,0,.005,i,13,.008,.016,'#6e7060');
  box(g,-6.2,1.7,4.6,.18,3.4,12.5,'#a1947e');
  box(g,6.2,1.7,4.6,.18,3.4,12.5,'#a79781');
  box(g,0,3.41,4.7,13.2,.13,12.5,'#6c725f');
  box(g,-5.22,1.7,-1.48,2.0,3.4,.18,'#a69b82');
  box(g,2.0,1.7,-1.48,8.5,3.4,.18,'#a69b82');
  box(g,-3.3,3.03,-1.48,1.9,.74,.18,'#a69b82');
  box(g,-3.3,1.30,-1.51,1.68,2.62,.13,'#62756b');
  box(g,-3.88,1.78,10.69,4.6,3.53,.18,'#bead8f');
  box(g,4.30,1.78,10.69,3.96,3.53,.18,'#bead8f');
  box(g,.40,.60,10.69,4.01,1.20,.18,'#ad9d7d');
  box(g,.40,3.09,10.69,4.01,.91,.18,'#ad9d7d');
  box(g,.4,1.24,10.65,4.02,.14,.39,'#695444');
  box(g,.4,2.65,10.65,4.02,.14,.26,'#685747');
  for(const x of [-1.61,-.27,1.07,2.41])box(g,x,1.95,10.65,.09,1.43,.21,'#735d4a');
  if(storm)box(g,.40,2.02,11,4.02,1.42,.05,'#5d7d83');
  for(const x of [-4.85,-3.68])for(const y of [1.43,2.32]){
    box(g,x,y,10.56,.79,.61,.06,'#7b6246');box(g,x,y,10.515,.69,.52,.047,'#e0cfac');
    box(g,x,y,10.48,.61,.44,.024,'#a0b4af');
    for(let i=0;i<3;i++){const dx=x+(i-1)*.176,dy=y+(i===1?-.035:.005);
      softSolid(g,dx,dy-.095,10.459,.074,.078,.014,['#dce2d8','#f0bc48','#c9685d'][i],8,4);
      softSolid(g,dx,dy+.028,10.452,.072,.068,.018,'#f2c3a0',10,5);
      softSolid(g,dx,dy+.068,10.450,.076,.038,.018,i===0?'#e2e3d8':i===1?'#2e2621':'#4f352a',8,4);}
  }
  box(g,0,.62,5.72,3.34,.12,1.79,'#86674b');
  for(const x of [-1.48,1.48])for(const z of [5.01,6.45])box(g,x,.29,z,.14,.58,.14,'#786044');
  // Static bowls removed so dynamic soup bowls, pot, and open book never overlap
  // Dynamic tabletop props (journal, mask, photo, phone) are spawned per-year in buildView()
  box(g,-4.85,.39,9.35,1.45,.78,1.48,'#726557');
  box(g,-4.95,.855,9.22,.40,.15,.33,'#65594d');
  // Single detailed dining lamp is mounted in dressRooms() at z=5.72 to avoid overlap
}
function borderChair(g,x,z){box(g,x,.53,z,.65,.09,.60,'#897056');box(g,x,.82,z+.264,.62,.49,.075,'#7b634d');for(const a of [-.27,.27])for(const b of [-.24,.24])box(g,x+a,.23,z+b,.07,.55,.07,'#795e48');}
function transportShell(g,name) {
  if(name==='station'){
    box(g,0,-.15,5,49,.26,60,'#96987f');
    box(g,0,.05,8,14,.19,12,'#ada78e');
    for(const x of [-6,6])for(const z of [5,11,16])box(g,x,1.9,z,.35,3.9,.34,'#8d9690');
    box(g,0,3.89,10.5,14.9,.25,13.33,'#848e83');
    box(g,0,2.42,16.5,12.1,.8,.3,'#42716c');
    box(g,0,3.17,18.5,14.1,.28,.34,'#9a6f4d');
    for(let i=-5;i<7;i++)box(g,9.3,.028,i*2.3,3.2,.034,.18,'#655747');
    for(const x of [8.3,10.3])rod(g,[x,.09,-17],[x,.09,35],.042,'#7f8176',5);
    for(let i=-5;i<7;i++)box(g,5.16,.155,i*2, .22,.03,1.08,'#cab46f');
    return;
  }
  box(g,0,-.15,5,55,.26,148,'#8a947a');
  if(name==='car') {
    box(g,0,-.07,4,6.9,.10,101,'#646e65');
    for(let i=-8;i<17;i++)box(g,0,.007,5*i,.08,.012,2.7,'#c6b28d');
    box(g,0,.23,.31,3.33,.13,6.94,'#635d54');
    box(g,0,2.16,.69,3.43,.14,6.5,'#556462');
    box(g,0,.99,2.34,3.52,.58,.61,'#555e5a');
    for(const s of [-1,1]){box(g,s*1.63,.88,.25,.16,1.20,6,'#6c6b59');rod(g,[s*1.55,1.14,2.37],[s*1.61,2.12,1.73],.066,'#5d6e67',6);}
    box(g,-.74,1.24,2.23,.59,.26,.19,'#596f66');
    rod(g,[-.72,1.28,2.13],[-.67,1.69,3.4],.021,'#4f5e59',5);
    return;
  }
  box(g,0,.05,1.6,5.7,.16,18,'#88968a');
  box(g,0,3.07,1.6,5.7,.22,18,'#afaea0');
  box(g,0,1.55,10.6,5.75,3.03,.18,'#9faba0');
  box(g,0,1.56,10.47,1.36,2.63,.15,'#637e7c');
  for(const s of [-1,1]){
    box(g,s*2.85,.55,1.62,.15,1.21,18,'#aab5a7');
    box(g,s*2.85,2.77,1.62,.15,.48,18,'#a2afa5');
    rod(g,[s*2.12,2.47,-6],[s*2.12,2.47,9.5],.025,'#d0c6a7',5);
    for(let i=0;i<5;i++){
      const z=-5.50+i*3.51;
      box(g,s*2.84,1.92,z,.17,1.49,.15,'#9daca1');
      box(g,s*1.7,.58,z+1,1.44,.18,.81,'#638d86');
      box(g,s*1.70,1.04,z+1.36,1.44,.99,.17,'#6a938d');
      box(g,s*1.66,1.58,z+1.36,.66,.19,.19,'#8da399');
      box(g,0,2.89,z,1.35,.078,.24,'#dfd9b9',.8);
    }
  }
  for(let i=-3;i<10;i++) {
    box(g,16.4,-.06,i*11,12,.035,9.0,['#899b6b','#7e986f','#a4a073'][i%3]||'#879670');
    box(g,9.4,.012,i*11,1.15,.035,10.8,'#95a68f');
  }
}
function beachShell(g,title=false) {
  const stat=randomer(787);
  const rock=title?'#5f6963':'#867b67';
  box(g,0,-.28,30,350,.39,124,rock);
  if(!renderer.isThree)box(g,0,-.18,115,352,.25,150,title?'#364e5a':'#52676c',.12);
  for(let j=0;j<20;j++) {
    const z=46+j*3.9;
    if(!renderer.isThree)for(let i=0;i<13;i++)box(g,(stat()-.5)*290,-.038,z+stat()*2.3,2+stat()*19,.009,.039+stat()*.13,'#98a69c',.27);
  }
  for(let i=0;i<65;i++)box(g,(stat()-.5)*104,-.078,stat()*43,.24+stat()*1.7,.04+stat()*.14,.20+stat()*1.0,'#6f6d60');
  for(const x of [-16,-9,9,16]) {
    cyl(g,x,0,33,.10,5.05,'#62675d',7);
    box(g,x,5.07,33,.31,.25,.51,'#edd5a3',.84);
  }
  // Yellow plastic caution tape perimeter on bamboo stakes (黃色塑膠警戒線 — NO metal fences!)
  if(!title){
    for(let x=-19;x<=19;x+=3.8){
      cyl(g,x,0,16.6,.042,1.18,'#8a734a',6);
      if(x<19){
        const mx=x+1.9;
        box(g,mx,.96,16.6,3.82,.075,.018,'#f5cf28',.25);
        for(let k=-2;k<=2;k++)box(g,mx+k*.68,.96,16.585,.14,.075,.006,'#1f1d18');
      }
    }
    for(const sx of [-19,19])for(let z=16.6;z<=35.6;z+=3.8){
      cyl(g,sx,0,z,.042,1.18,'#8a734a',6);
      if(z<35.6)box(g,sx,.96,z+1.9,.018,.075,3.82,'#f5cf28',.25);
    }
  }
  // Massive golden joss-paper hill (天庫金紙山堆) piled directly UNDERNEATH & around the King Boat!
  box(g,0,.38,29.6,15.8,.76,7.6,'#b98a37',.06);
  // Individual bundles soften the geometric silhouette around the hull.
  for(let i=0;i<(useLowQuality?95:290);i++){
    const angle=i*2.3999632,r=Math.sqrt(stat()),bx=Math.cos(angle)*r*10.35+(title?1.15:0),bz=29.6+Math.sin(angle)*r*5.4;
    const height=(1-r*r)*.76+.215+stat()*.42,wd=.38+stat()*.48,dp=.25+stat()*.36;
    box(g,bx,height*.5,bz,wd,height,dp,['#c9973d','#d8a23d','#f8cb68','#daa44e','#e1ac4d'][i%5],.05);
    box(g,bx,height+.011,bz,wd*.98,.022,dp*.93,'#ffda82',.09);
    if(i%3===0)box(g,bx,height+.025,bz,wd*.11,.014,dp*.97,'#ac3622',.08)
  }
  box(g,0,.64,29.6,13.4,.52,5.6,'#e0b653',.08);
  for(let i=0;i<54;i++){
    const a=(i/54)*PI*2, rad=2.2+(i%5)*1.45;
    const jx=Math.cos(a)*rad*1.28, jz=29.6+Math.sin(a)*rad*.68;
    const jh=.36+(1-rad/8.8)*.72+(i%3)*.14;
    const jw=.62+(i%4)*.22, jd=.48+(i%3)*.18;
    box(g,jx,jh*.5,jz,jw,jh,jd,['#e3b952','#d4a43e','#f0cb68','#c49232'][i%4],.06);
    if(i%3===0)box(g,jx,jh+.02,jz,jw*.88,.045,jd*.22,'#c93828'); // Red joss-paper binding strip
  }
  // Coastal breakwater boulders / tetrapod rocks along flanks
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const bx=s*(22+i*3.8), bz=38+((i*17)%11);
    box(g,bx,.32,bz,1.35,.78,1.25,'#6f7268');
    box(g,bx+s*.45,.18,bz+.65,.92,.52,.88,'#5f645c');
  }
  // Coastal windbreak trees & beachside pavilions
  for(const s of [-1,1])for(let i=0;i<9;i++){
    const x=s*(24+i*3.5),z=2+i%3*2.4;
    box(g,x,1.7,z,2.9,3.5,2.80,'#5a6c66');
    roof(g,x,3.32,z,3.2,3.25,.68,'#6a5b4f','#b29263');
    if(i%2===0) streetTree(g,s*(21.5+i*2.6),-2+i*2.1,1.15);
  }
}

function buildFalcon9Mesh(){
  const g=geom();
  // 9 Merlin engines in Octaweb
  cyl(g,0,0,0,.22,.65,'#252a32',8,.15);
  for(let i=0;i<8;i++){
    const a=i*PI/4;
    cyl(g,Math.cos(a)*.56,0,Math.sin(a)*.56,.20,.65,'#2a303a',7,.13);
  }
  // Octaweb skirt
  cyl(g,0,.55,0,.98,1.1,'#1e232a',12,.94);
  // 4 Folded Carbon-Fiber Landing Legs
  for(let i=0;i<4;i++){
    const a=i*PI/2+PI/4;
    const bx=Math.cos(a)*1.04,bz=Math.sin(a)*1.04;
    const tx=Math.cos(a)*.86,tz=Math.sin(a)*.86;
    rod(g,[bx,.65,bz],[tx,5.4,tz],.18,'#1a1e24',6,.07);
  }
  // Stage 1 White Booster
  cyl(g,0,1.65,0,.94,13.6,'#edf1f6',14,.94);
  // Subtle LOX raceway & SpaceX dark accent bands
  box(g,.93,8.5,0,.09,12.6,.18,'#cdd5df');
  cyl(g,0,5.8,0,.955,.35,'#28303b',14,.955);
  cyl(g,0,13.8,0,.955,.28,'#252c36',14,.955);
  // Interstage (Black)
  cyl(g,0,15.25,0,.95,2.45,'#191d24',14,.95);
  // 4 Titanium Grid Fins
  for(let i=0;i<4;i++){
    const a=i*PI/2;
    const fx=Math.cos(a)*1.24,fz=Math.sin(a)*1.24;
    box(g,fx,15.55,fz,Math.abs(Math.cos(a))*.55+.12,.68,Math.abs(Math.sin(a))*.55+.12,'#343a44');
  }
  // Stage 2 White
  cyl(g,0,17.7,0,.94,3.4,'#f2f5f9',14,.94);
  cyl(g,0,19.4,0,.952,.22,'#242c38',14,.952);
  // Payload Fairing (Bulbous Shroud + Ogive Nosecone)
  cyl(g,0,21.1,0,.94,.85,'#eef2f7',14,1.16);
  cyl(g,0,21.95,0,1.16,2.45,'#f7f9fc',14,1.14);
  cyl(g,0,24.4,0,1.14,1.35,'#f7f9fc',14,.74);
  cyl(g,0,25.75,0,.74,.95,'#f7f9fc',14,.28);
  cyl(g,0,26.7,0,.28,.35,'#e3e8ef',12,.04);
  return renderer.mesh(g);
}

function buildLaunchPadMesh(g){
  // Pacific horizon sea & California Vandenberg coastal cliff
  quad(g,[-120,-.4,-40],[120,-.4,-40],[120,-.4,140],[-120,-.4,140],'#1c2e44');
  box(g,0,-.1,24,48,.5,46,'#3f444c');
  // Concrete Launch Mount & Flame Trench
  box(g,0,1.0,26,11.5,2.0,10.5,'#5e646d');
  box(g,0,.75,20.2,4.4,1.5,4.0,'#26292e');
  // Strongback / Launch Tower (steel truss behind rocket)
  const tx=-4.4,tz=26.6;
  for(const dx of [-.9,.9])for(const dz of [-.9,.9]){
    rod(g,[tx+dx,2.0,tz+dz],[tx+dx,25.5,tz+dz],.13,'#67707c',6);
  }
  for(let y=3.5;y<=24;y+=3.2){
    box(g,tx,y,tz,2.0,.18,2.0,'#7c8591');
    rod(g,[tx-.85,y-3.0,tz-.85],[tx+.85,y,tz+.85],.07,'#8e4236',5);
    rod(g,[tx+.85,y-3.0,tz-.85],[tx-.85,y,tz+.85],.07,'#8e4236',5);
  }
  // Umbilical arms reaching toward Falcon 9
  box(g,-2.2,17.2,26.2,3.4,.35,.42,'#858e99');
  box(g,-2.3,22.4,26.2,3.2,.32,.38,'#a34a3c');
  // 4 Lightning Protection Towers with glowing red aviation beacons
  for(const [lx,lz] of [[-12,17],[12,17],[-12,35],[12,35]]){
    cyl(g,lx,0,lz,.26,28,'#4f5660',6,.11);
    box(g,lx,28.3,lz,.38,.38,.38,'#ff5247',.95);
  }
  // Floodlight poles illuminating pad
  for(const [fx,fz] of [[-9,21],[9,21]]){
    cyl(g,fx,0,fz,.14,7.5,'#454b54',6);
    box(g,fx,7.7,fz,.7,.35,.4,'#ffe5b4',.9);
  }
}

function buildCubeSatBodyMesh(){
  const g=geom();
  // 3U CubeSat chassis (anodized aluminum frame + gold MLI foil)
  box(g,0,0,0,1.08,1.08,2.65,'#232933');
  box(g,0,0,0,1.02,1.02,2.52,'#d9aa4d');
  // Structural rails
  for(const sx of [-.52,.52])for(const sy of [-.52,.52]){
    box(g,sx,sy,0,.11,.11,2.74,'#8f9aa8');
  }
  // Warm golden sanctuary window holding the charred Donggang King Boat wood relic
  box(g,0,.55,0,.64,.08,.96,'#2f241c');
  box(g,0,.57,0,.52,.07,.78,'#ffca78',.85);
  // Tiny piece of charred cypress King Boat wood inside
  box(g,0,.61,0,.22,.08,.44,'#3c2419',.25);
  // Gold foil endcap & optical sensor lens
  cyl(g,0,0,1.35,.32,.14,'#33435c',10,.26,.2);
  // Fine silver telemetry antennas
  rod(g,[.4,.4,-1.35],[1.1,.95,-2.25],.024,'#d8e2ee',5);
  rod(g,[-.4,-.4,-1.35],[-1.1,-.95,-2.25],.024,'#d8e2ee',5);
  return renderer.mesh(g);
}


function pushRgbTri(g,a,b,c,r,gr,bl,glow=0){
  g.data.push(...a,r,gr,bl,glow,...b,r,gr,bl,glow,...c,r,gr,bl,glow);
}
function pushRgbQuad(g,a,b,c,d,r,gr,bl,glow=0){
  pushRgbTri(g,a,b,c,r,gr,bl,glow);
  pushRgbTri(g,a,c,d,r,gr,bl,glow);
}
function pushSmoothQuad(g,a,ca,b,cb,c,cc,d,cd,glow=0){
  g.data.push(...a,...ca,glow,...b,...cb,glow,...c,...cc,glow);
  g.data.push(...a,...ca,glow,...c,...cc,glow,...d,...cd,glow);
}
function mixHex(h1,h2,t){
  const a=rgb(h1), b=rgb(h2);
  return [lerp(a[0],b[0],t), lerp(a[1],b[1],t), lerp(a[2],b[2],t)];
}

function buildSkyDome(style){
  const g=geom();
  const themes={
    day:   {zen:'#4b7fa3',mid:'#7ea8bd',hor:'#d8cdb0',sun:[.58,.36,.73],sunCol:'#fff2cc',cldTop:'#f5efe2',cldBot:'#c7d0cc',stars:0,mtn:'#637d7d'},
    eve:   {zen:'#2a475c',mid:'#667d84',hor:'#e5a66c',sun:[.48,.16,.86],sunCol:'#ffd28c',cldTop:'#eab985',cldBot:'#8c7974',stars:18,mtn:'#485c62'},
    night: {zen:'#08111e',mid:'#132438',hor:'#384758',sun:[-.42,.42,.80],sunCol:'#e8e0c2',cldTop:'#2a3b4e',cldBot:'#1b2838',stars:110,mtn:'#1a2733'},
    dawn:  {zen:'#1b314a',mid:'#54677c',hor:'#df9e74',sun:[.55,.15,.82],sunCol:'#ffd79a',cldTop:'#eab688',cldBot:'#7c757d',stars:42,mtn:'#414d5a'},
    after: {zen:'#456d7c',mid:'#7b989d',hor:'#dfcca6',sun:[.42,.38,.82],sunCol:'#fff0c6',cldTop:'#ede7da',cldBot:'#a8b4b1',stars:0,mtn:'#587173'},
    title: {zen:'#0d253c',mid:'#305269',hor:'#e09b57',sun:[.84,.22,.56],sunCol:'#ffd99b',cldTop:'#ebaf84',cldBot:'#775760',stars:55,mtn:'#344850'},
    storm: {zen:'#1e3038',mid:'#42585e',hor:'#74857e',sun:[.20,.30,.93],sunCol:'#c4cfc8',cldTop:'#7c8b87',cldBot:'#4a595c',stars:0,mtn:'#384b4d'},
    train: {zen:'#547e96',mid:'#88a9b0',hor:'#d7cba8',sun:[.46,.42,.78],sunCol:'#fff2cc',cldTop:'#f3efe4',cldBot:'#b9c4be',stars:0,mtn:'#607c76'},
    launch:{zen:'#071022',mid:'#182a48',hor:'#8c6855',sun:[.35,.10,.93],sunCol:'#ffc382',cldTop:'#9e7864',cldBot:'#3c4559',stars:95,mtn:'#242d3d'}
  };
  const T=themes[style]||themes.day;
  if(renderer?.isThree)return coastalSky(style,T);
  const R=232, rings=useLowQuality?16:26, segs=useLowQuality?40:70;
  const pt=(el,az,rad=R)=>[rad*Math.cos(el)*Math.sin(az), rad*Math.sin(el), rad*Math.cos(el)*Math.cos(az)];
  const sunDir=T.sun;
  const sunLen=Math.hypot(...sunDir)||1;
  const sdx=sunDir[0]/sunLen, sdy=sunDir[1]/sunLen, sdz=sunDir[2]/sunLen;
  const sunRgb=rgb(T.sunCol);

  function skyColorAt(el,az){
    const hT=clamp((el+0.04)/(PI*.48),0,1);
    const baseCol = hT<0.42 ? mixHex(T.hor,T.mid,hT/0.42) : mixHex(T.mid,T.zen,(hT-0.42)/0.58);
    const vx=Math.cos(el)*Math.sin(az), vy=Math.sin(el), vz=Math.cos(el)*Math.cos(az);
    const sd=Math.max(0, vx*sdx+vy*sdy+vz*sdz);
    const glowW=Math.pow(sd,style==='title'?13:4.2)*(1-hT*.50)*(style==='title'?.57:.40);
    return [
      clamp(baseCol[0]+sunRgb[0]*glowW,0,1),
      clamp(baseCol[1]+sunRgb[1]*glowW,0,1),
      clamp(baseCol[2]+sunRgb[2]*glowW,0,1)
    ];
  }

  // Per-vertex Gouraud-interpolated atmospheric sky dome (zero banding!)
  for(let i=0;i<rings;i++){
    const e1=-0.06+(i/rings)*(PI*.52), e2=-0.06+((i+1)/rings)*(PI*.52);
    for(let j=0;j<segs;j++){
      const a1=j*2*PI/segs, a2=(j+1)*2*PI/segs;
      pushSmoothQuad(g,
        pt(e1,a1), skyColorAt(e1,a1),
        pt(e1,a2), skyColorAt(e1,a2),
        pt(e2,a2), skyColorAt(e2,a2),
        pt(e2,a1), skyColorAt(e2,a1),
        0.98
      );
    }
  }
  // Glowing sun or moon disc + soft halo ring
  const sunPos=[sdx*208, sdy*208, sdz*208];
  const sUp=Math.abs(sdy)<0.9?[0,1,0]:[1,0,0];
  const sR=[sdy*sUp[2]-sdz*sUp[1], sdz*sUp[0]-sdx*sUp[2], sdx*sUp[1]-sdy*sUp[0]];
  const sRm=Math.hypot(...sR)||1; sR[0]/=sRm; sR[1]/=sRm; sR[2]/=sRm;
  const sU=[sR[1]*sdz-sR[2]*sdy, sR[2]*sdx-sR[0]*sdz, sR[0]*sdy-sR[1]*sdx];
  const discCol=rgb(T.sunCol);
  const discR = style==='night' ? 6.2 : 8.5;
  for(let k=0;k<20;k++){
    const a=k*PI/10, b=(k+1)*PI/10;
    const p1=[sunPos[0]+(sR[0]*Math.cos(a)+sU[0]*Math.sin(a))*discR, sunPos[1]+(sR[1]*Math.cos(a)+sU[1]*Math.sin(a))*discR, sunPos[2]+(sR[2]*Math.cos(a)+sU[2]*Math.sin(a))*discR];
    const p2=[sunPos[0]+(sR[0]*Math.cos(b)+sU[0]*Math.sin(b))*discR, sunPos[1]+(sR[1]*Math.cos(b)+sU[1]*Math.sin(b))*discR, sunPos[2]+(sR[2]*Math.cos(b)+sU[2]*Math.sin(b))*discR];
    pushRgbTri(g, sunPos, p1, p2, discCol[0], discCol[1], discCol[2], 0.99);
  }
  // Smooth rounded ellipsoid 3D cumulus cloud clusters (soft per-vertex shading)
  const crng=randomer(style.charCodeAt(0)*131+47);
  const cldTop=rgb(T.cldTop), cldBot=rgb(T.cldBot);
  const cldCount = style==='night' ? 10 : 16;
  function cloudPuff(cx,cy,cz,rx,ry,rz){
    const latS=useLowQuality?4:6, lonS=useLowQuality?8:12;
    const cPt=(la,lo)=>[cx+rx*Math.cos(la)*Math.sin(lo), cy+ry*Math.sin(la), cz+rz*Math.cos(la)*Math.cos(lo)];
    const cCol=(la)=>{const t=clamp((Math.sin(la)+1)*.5,0,1);return [lerp(cldBot[0],cldTop[0],t),lerp(cldBot[1],cldTop[1],t),lerp(cldBot[2],cldTop[2],t)];};
    for(let i=0;i<latS;i++){
      const la1=-PI/2+i*PI/latS, la2=-PI/2+(i+1)*PI/latS;
      const col1=cCol(la1), col2=cCol(la2);
      for(let j=0;j<lonS;j++){
        const lo1=j*2*PI/lonS, lo2=(j+1)*2*PI/lonS;
        pushSmoothQuad(g, cPt(la1,lo1),col1, cPt(la1,lo2),col1, cPt(la2,lo2),col2, cPt(la2,lo1),col2, 0.97);
      }
    }
  }
  for(let c=0;c<cldCount;c++){
    const az=crng()*2*PI, dist=148+crng()*48, baseY=42+crng()*28;
    const cx=Math.sin(az)*dist, cz=Math.cos(az)*dist;
    const puffs=3+Math.floor(crng()*3);
    for(let p=0;p<puffs;p++){
      const ox=(p-(puffs-1)/2)*(7.5+crng()*3.5), oy=(p===1||p===2?2.2:0)+crng()*1.8, oz=(crng()-.5)*4.5;
      const rx=8.5+crng()*5.5, ry=2.6+crng()*1.8, rz=5.5+crng()*3.5;
      const px=cx+ox*Math.cos(az)-oz*Math.sin(az), py=baseY+oy, pz=cz+ox*Math.sin(az)+oz*Math.cos(az);
      cloudPuff(px,py,pz,rx,ry,rz);
    }
  }
  // Distant Pingtung / Dawu Mountain (大武山) layered silhouettes along the horizon
  const mCol=rgb(T.mtn), mSegs=48, mR=212;
  for(let i=0;i<mSegs;i++){
    const a1=i*2*PI/mSegs, a2=(i+1)*2*PI/mSegs;
    const h1=3.5+Math.max(0,Math.sin(a1*3.0+.6)*9.5+Math.sin(a1*7.0)*4.2+Math.cos(a1*2.0)*3.8);
    const h2=3.5+Math.max(0,Math.sin(a2*3.0+.6)*9.5+Math.sin(a2*7.0)*4.2+Math.cos(a2*2.0)*3.8);
    pushRgbQuad(g,
      [Math.sin(a1)*mR,-6,Math.cos(a1)*mR],
      [Math.sin(a2)*mR,-6,Math.cos(a2)*mR],
      [Math.sin(a2)*mR,h2,Math.cos(a2)*mR],
      [Math.sin(a1)*mR,h1,Math.cos(a1)*mR],
      mCol[0],mCol[1],mCol[2],0.96
    );
  }
  // Subtle twinkling stars in evening/night/dawn/title skies
  if(T.stars>0){
    const srng=randomer(991);
    for(let i=0;i<T.stars;i++){
      const el=0.14+srng()*1.25, az=srng()*2*PI, sz=.42+srng()*.48;
      const p=pt(el,az,216);
      const sc=i%5===0?[1,.92,.78]:[.88,.94,1];
      pushRgbTri(g, p, [p[0]+sz,p[1]+sz*.4,p[2]], [p[0],p[1]+sz,p[2]+sz*.4], sc[0], sc[1], sc[2], 0.99);
    }
  }
  return renderer.mesh(g);
}

function buildEarthMesh(){
  const g=geom();
  const R=12.6, latSteps=44, lonSteps=84;
  const pt=(lat,lon,rad=R)=>{
    const la=lat*PI/180, lo=lon*PI/180;
    const c=Math.cos(la);
    return [rad*c*Math.sin(lo), rad*Math.sin(la), -rad*c*Math.cos(lo)];
  };
  // Multi-octave deterministic surface noise for crisp organic coastlines & mountains
  function fbm(la,lo){
    return Math.sin(la*.19+lo*.11)*.45
         + Math.cos(la*.41-lo*.33)*.28
         + Math.sin(la*.87+lo*.69)*.16
         + Math.cos(la*1.73-lo*1.41)*.11;
  }
  // Sunlit orbital direction (illuminating Taiwan & Western Pacific from upper-right-front)
  const sun=[0.52, 0.36, -0.77];

  function earthShading(lat,lon){
    const n=fbm(lat,lon);
    const p=pt(lat,lon,1);
    const ndl=p[0]*sun[0]+p[1]*sun[1]+p[2]*sun[2];
    const dayLit=clamp(ndl*1.15+0.28, 0.16, 1.08);
    const twilight=Math.exp(-Math.pow((ndl+0.04)*5.5,2));

    let base=[0.07,0.26,0.52], glw=0.22;
    let isLand=false, isTaiwan=false;

    // Organic polar ice caps
    const poleEdge=73.5+n*5.2;
    if(Math.abs(lat)>poleEdge){
      base=[0.88,0.93,0.98]; glw=0.40; isLand=true;
    } else {
      // Recognizable sculpted Taiwan (curved leaf silhouette centered near lat 23.7, lon -8)
      const twLat=(lat-23.6)/3.7, twLon=(lon+7.8-(lat-23.6)*.22)/1.45;
      const twDist=twLat*twLat+twLon*twLon;
      if(twDist<1.08+n*.18){
        isLand=true; isTaiwan=true;
        const mtn=twDist<0.38;
        base=mtn?[0.34,0.58,0.30]:[0.44,0.74,0.38];
        // Gentle golden coastal glow around Pingtung/Donggang & western corridor
        if(lat<23.6 && lon<-7.5){ base=[0.74,0.82,0.44]; glw=0.58; }
        else glw=0.38;
      }
      // East & Southeast Asia mainland with sculpted coastline
      else if(lat>=11+n*4 && lat<=67+n*5 && lon>=-94+n*6 && lon<=-14.5+Math.sin((lat-25)*.11)*5.5+n*3.8){
        isLand=true;
        if(lat>27 && lat<40 && lon>-58 && lon<-34){ // Tibetan Plateau & Himalayas
          base=n>0.1?[0.74,0.72,0.68]:[0.56,0.52,0.44];
        } else if(lat>36 && lat<48 && lon>-55 && lon<-25){ // Gobi & Loess steppe
          base=[0.66,0.58,0.40];
        } else if(lat>52){ // Siberian taiga
          base=[0.30,0.45,0.31];
        } else {
          base=n>0.05?[0.24,0.50,0.29]:[0.32,0.58,0.34];
        }
        glw=0.20;
      }
      // Korean Peninsula & Japan archipelago
      else if((lat>=34&&lat<=42&&lon>=-14&&lon<=-9.5)||(lat>=30+n*2&&lat<=44.5&&lon>=-3.5+Math.sin((lat-30)*.25)*3&&lon<=9.5+n*2.8 && Math.abs((lon-2.5)-(lat-36)*.65)<3.2)){
        isLand=true; base=[0.29,0.54,0.33]; glw=0.24;
      }
      // Philippines archipelago
      else if(lat>=6&&lat<=18.5&&lon>=-8.5&&lon<=2.5&&n>-0.22){
        isLand=true; base=[0.26,0.55,0.32]; glw=0.24;
      }
      // Indochina, Borneo & Indonesian archipelago
      else if((lat>=-9&&lat<=9&&lon>=-36&&lon<=14&&n>-0.18)){
        isLand=true; base=[0.23,0.52,0.28]; glw=0.22;
      }
      // Australia (red Outback interior + lush green coastal rim)
      else if(lat>=-38.5+n*3&&lat<=-12.5+n*2.5&&lon>=-14+n*4&&lon<=32+n*3.5){
        isLand=true;
        const inner=(lat>-32&&lat<-18&&lon>-6&&lon<24);
        base=inner?[0.72,0.44,0.27]:[0.44,0.56,0.33];
        glw=0.22;
      }
      // Americas on far hemisphere
      else if(lat>=-46+n*4&&lat<=62+n*4&&lon>=74+Math.sin(lat*.08)*12+n*5&&lon<=144+n*5){
        isLand=true;
        base=lat>24&&lat<36?[0.64,0.54,0.38]:[0.26,0.51,0.31];
        glw=0.18;
      }
      // Ocean bathymetry (deep abyssal blue + turquoise continental shelves + subtle sun glint)
      else {
        const shelf = (lat>-12 && lat<44 && lon>-28 && lon<22 && n>0.12);
        const depthT = clamp(0.5 + n*0.5, 0, 1);
        base = shelf
          ? [lerp(0.11,0.19,depthT), lerp(0.46,0.62,depthT), lerp(0.72,0.82,depthT)]
          : [lerp(0.04,0.11,depthT), lerp(0.20,0.39,depthT), lerp(0.44,0.70,depthT)];
        const spec=Math.pow(Math.max(0,ndl),12)*0.22;
        base=[base[0]+spec, base[1]+spec*.95, base[2]+spec*.85];
        glw=0.24;
      }
    }

    // Apply solar terminator shading + warm twilight rim + night-side golden city lights
    let r=clamp(base[0]*dayLit + twilight*0.14, 0, 1);
    let gr=clamp(base[1]*dayLit + twilight*0.06, 0, 1);
    let bl=clamp(base[2]*dayLit + twilight*0.02, 0, 1);
    if(isLand && ndl<0.08 && !isTaiwan && Math.abs(lat)<56 && fbm(lat*2.1,lon*2.1)>0.42){
      r=clamp(r+0.42,0,1); gr=clamp(gr+0.32,0,1); bl=clamp(bl+0.12,0,1); glw=0.72;
    }
    return [r,gr,bl,glw];
  }

  for(let i=0;i<latSteps;i++){
    const lat1=-90+i*(180/latSteps), lat2=-90+(i+1)*(180/latSteps);
    const midLat=(lat1+lat2)/2;
    for(let j=0;j<lonSteps;j++){
      const lon1=-180+j*(360/lonSteps), lon2=-180+(j+1)*(360/lonSteps);
      const midLon=(lon1+lon2)/2;
      const [r,gr,bl,glw]=earthShading(midLat,midLon);
      pushRgbQuad(g, pt(lat1,lon1), pt(lat1,lon2), pt(lat2,lon2), pt(lat2,lon1), r, gr, bl, glw);
    }
  }

  // Curved spherical-conforming wispy cloud bands & Western Pacific weather spirals
  const cloudBands=[
    [32,-44,7,32,.35],[12,-24,6,28,-.22],[46,-18,8,36,.28],[-16,14,7,30,-.30],
    [18,26,8,34,.24],[-28,-36,7,28,.18],[4,4,6,26,-.15],[38,38,7,30,.22],
    [-8,-58,6,26,.20],[54,-52,7,32,-.18],[-34,42,7,28,.25],[22,-70,6,24,.30]
  ];
  for(const [clat,clon,ch,cw,curve] of cloudBands){
    const segU=8, segV=3;
    for(let u=0;u<segU;u++){
      const u1=u/segU, u2=(u+1)/segU;
      const env=Math.sin(((u1+u2)*.5)*PI);
      if(env<0.25) continue;
      for(let v=0;v<segV;v++){
        const v1=v/segV-.5, v2=(v+1)/segV-.5;
        const lo1=clon+(u1-.5)*cw, lo2=clon+(u2-.5)*cw;
        const la1a=clat+Math.sin(u1*PI)*curve*ch+v1*ch*env;
        const la1b=clat+Math.sin(u1*PI)*curve*ch+v2*ch*env;
        const la2a=clat+Math.sin(u2*PI)*curve*ch+v1*ch*env;
        const la2b=clat+Math.sin(u2*PI)*curve*ch+v2*ch*env;
        const pMid=pt((la1a+la2b)/2,(lo1+lo2)/2,1);
        const litC=clamp((pMid[0]*sun[0]+pMid[1]*sun[1]+pMid[2]*sun[2])*1.1+0.35, 0.28, 1.0);
        const r=0.92*litC, gr=0.96*litC, bl=1.0*litC;
        pushRgbQuad(g, pt(la1a,lo1,R+.23), pt(la2a,lo2,R+.23), pt(la2b,lo2,R+.23), pt(la1b,lo1,R+.23), r, gr, bl, 0.56);
      }
    }
  }
  return renderer.mesh(g);
}

function buildSolarWingMesh(side){
  const g=geom();
  // Wing extending along X from hinge at x=0 outward to side*3.4
  const cx=side*1.85;
  box(g,cx,0,0,3.2,.06,1.08,'#1a2433');
  for(let i=0;i<4;i++){
    const px=side*(.68+i*.78);
    box(g,px,.04,0,.68,.03,.92,'#224c8c',.24);
    box(g,px,-.04,0,.68,.03,.92,'#19396b',.16);
  }
  rod(g,[0,0,0],[side*.38,0,0],.05,'#c5cfd9',6);
  return renderer.mesh(g);
}

const pencilWords='坐我旁邊的，是專程回來陪我的。';
function softSolid(g,x,y,z,rx,ry,rz,color,sides=12,rings=6){
  const pt=(i,j)=>{const a=i*2*PI/sides,b=-PI/2+j*PI/rings;return [x+rx*Math.cos(b)*Math.cos(a),y+ry*Math.sin(b),z+rz*Math.cos(b)*Math.sin(a)];};
  for(let j=0;j<rings;j++)for(let i=0;i<sides;i++)quad(g,pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1),color);
}
function flatArt(g,x,y,z,w,h,rect=[0,0,1,1],reverse=false){
  const [a,b,c,d]=rect,flip=reverse?-1:1,hw=w/2,hh=h/2;
  paintedQuad(g,[x-hw*flip,y,z+hh],[x+hw*flip,y,z+hh],[x+hw*flip,y,z-hh],[x-hw*flip,y,z-hh],[[a,b],[c,b],[c,d],[a,d]]);
}
function paperStock(ctx,x,y,w,h,tone,seed){
  ctx.fillStyle=tone;ctx.fillRect(x,y,w,h);const rand=randomer(seed);
  for(let i=0;i<1400;i++){ctx.fillStyle=i%2?'#785a3a15':'#fffbdd35';ctx.fillRect(x+rand()*w,y+rand()*h,.7+rand()*3,1);}
}
function photoStock(year){
  const c=artCanvas(1024,512),p=c.getContext('2d');
  paperStock(p,0,0,512,512,'#f2ead7',year);
  paperStock(p,512,0,512,512,'#eee1c4',199);
  p.fillStyle='#59645f';p.fillRect(20,24,472,397);
  p.fillStyle='#eee5ce';p.font='28px serif';p.textAlign='center';p.fillText('家中的舊照片',256,230);p.textAlign='left';
  p.fillStyle='#675c49';p.font='24px serif';p.fillText('東 港　／　'+year,24,476);
  p.save();p.translate(548,77);p.rotate(-.035);p.fillStyle='#756e61';p.font='26px "KaiTi","DFKai-SB",serif';p.fillText(year===2021?'2021 年 10 月 30 日':'東港，'+year,0,15);
  if(year===2021){p.fillStyle='#4f4943';p.font='39px "KaiTi","DFKai-SB",serif';p.fillText('坐我旁邊的，',3,166);p.rotate(.016);p.fillText('是專程回來陪我的。',30,249);}
  p.restore();
  const src=game.memories[year]?.image;
  if(src){const img=new Image();img.onload=()=>{p.drawImage(img,0,0,img.naturalWidth,img.naturalHeight,19,24,474,398);c.revision=(c.revision||0)+1;};img.src=src;}
  return c;
}
function printedPhoto(g,year,w=.394,h=.254){
  g.art=photoStock(year);
  box(g,0,0,0,w,.007,h,'#d4c4a7');
  flatArt(g,0,.0042,0,w,h,[.001,.003,.499,.998]);
  flatArt(g,0,-.0042,0,w,h,[.501,.003,.999,.998],true);
}
function bookModel(g,open){
  const cloth='#365965',rim='#274650',page='#e8d8b6',w=open?.86:.44;
  box(g,0,0,0,w,.035,.39,rim);box(g,0,.016,0,w+.012,.012,.40,cloth);
  if(open){
    for(const s of [-1,1]){
      box(g,s*.212,.033,0,.415,.021,.376,page);
      for(let i=0;i<3;i++)box(g,s*.212,.037+i*.004,-.186,.407,.002,.003,'#bcae8d');
      rod(g,[s*.023,.045,-.18],[s*.023,.045,.18],.006,'#b5a381',6);
      for(let j=0;j<2;j++)for(const end of [-1,1]){
        const x=s*.212+(j?1:-1)*.170,z=end*.138;
        face(g,[x,.045,z],[x+(j?-.055:.055),.045,z],[x,.045,z-end*.043],'#bfaa83');
      }
    }
  }else{
    box(g,.007,.035,0,.424,.025,.373,page);box(g,0,.057,0,.45,.016,.403,cloth);
    g.art=artCanvas(256,256);const p=g.art.getContext('2d');p.fillStyle='#375a66';p.fillRect(0,0,256,256);
    for(let i=0;i<256;i+=2){p.fillStyle=i%4?'#80979635':'#172e3942';p.fillRect(i,0,1,256);p.fillRect(0,i,256,1);}
    p.strokeStyle='#a89d79';p.lineWidth=2;p.strokeRect(35,20,201,215);
    p.fillStyle='#eddcb3';p.font='27px serif';p.textAlign='center';p.fillText('家庭相冊',137,128);p.font='12px serif';p.fillText('東　港',137,164);
    flatArt(g,0,.066,0,.445,.397);
  }
}
function threadModel(g,tied){
  if(tied){
    // Complete 3D blue ribbon/cord wrapping snugly around the closed blue cloth album + cute bow knot on top!
    const c='#3b6d8f', c2='#4d85ab';
    // Cross-band wrapping lengthwise & widthwise around the closed book (0.45 x 0.072 x 0.405)
    box(g,0,.069,0,.464,.008,.026,c);
    box(g,0,.069,0,.026,.008,.418,c);
    for(const s of [-1,1]){
      box(g,s*.230,.034,0,.008,.072,.026,c);
      box(g,0,.034,s*.206,.026,.072,.008,c);
    }
    // Neat bow knot on top center
    softSolid(g,0,.078,0,.022,.014,.022,c2,8,5);
    for(const s of [-1,1]){
      rod(g,[0,.078,0],[s*.065,.092,s*.032],.010,c2,7);
      rod(g,[s*.065,.092,s*.032],[s*.042,.076,-s*.025],.009,c2,7);
      rod(g,[0,.076,0],[s*.052,.072,-s*.068],.007,c,6);
    }
    return;
  }
  const pts=[[-.116,0,-.04],[-.082,.004,-.025],[-.042,.003,.012],[-.005,.006,.031],[.031,.003,.029],[.062,.003,.006],[.081,.002,-.022],[.109,.003,-.030]];
  for(let i=1;i<pts.length;i++)rod(g,pts[i-1],pts[i],.0075,'#355c77',7);
}
function looseCordModel(g){
  // Neatly coiled/bundled blue string resting flat on the table beside the open album
  const c='#3b6d8f', c2='#4d85ab';
  for(let ring=0;ring<2;ring++){
    const rx=.065-ring*.018, rz=.052-ring*.014, y=.007+ring*.009;
    for(let i=0;i<14;i++){
      const a=i*2*PI/14, b=(i+1)*2*PI/14;
      rod(g,[Math.cos(a)*rx,y,Math.sin(a)*rz],[Math.cos(b)*rx,y,Math.sin(b)*rz],.0075,ring?c2:c,6);
    }
  }
  rod(g,[.042,.010,.032],[.105,.006,.078],.007,c,6);
  rod(g,[-.048,.010,-.028],[-.098,.006,-.062],.007,c2,6);
}
function clothMask(g){
  const surf=(u,v)=>[u*.16,.015*(1-u*u)+Math.sin(v*PI*3)*.005,v*.083];
  for(let i=0;i<8;i++)for(let j=0;j<6;j++){const x=-1+i/4,z=-1+j/3;quad(g,surf(x,z),surf(x+.25,z),surf(x+.25,z+1/3),surf(x,z+1/3),j%2?'#bbddd6':'#a0c9c4');}
  for(const s of [-1,1]){
    for(let i=0;i<15;i++){
      const pt=a=>[s*(.156+.070*Math.sin(a)),.005,.059*Math.cos(a)];
      rod(g,pt(i*PI/15),pt((i+1)*PI/15),.0038,'#e6e7d8',5);
    }
    rod(g,[-.145,.013,s*.068],[.145,.013,s*.068],.0035,'#e1ece0',4);
  }
}
function soupModel(g,amount=1){
  const pts=[[.069,0],[.071,.011],[.094,.019],[.133,.045],[.165,.081],[.184,.121],[.186,.133],[.178,.135],[.174,.119],[.151,.078],[.108,.041],[.065,.026]];
  for(let j=1;j<pts.length;j++)for(let i=0;i<28;i++){
    const pt=(l,k)=>[Math.cos(k*PI/14)*pts[l][0],pts[l][1],Math.sin(k*PI/14)*pts[l][0]];
    quad(g,pt(j-1,i),pt(j-1,i+1),pt(j,i+1),pt(j,i),j===6?'#447b82':j===3&&i%4===0?'#719b9d':'#d7d7c3',.08);
  }
  if(amount<=0)return;
  const h=.055+.061*amount,r=.121+.051*amount;
  cyl(g,0,h,0,r,.002,'#b8945b',32,r,.19);
  const rnd=randomer(52);
  for(let i=0;i<25;i++){const a=rnd()*2*PI,d=Math.sqrt(rnd())*r*.89,x=Math.cos(a)*d,z=Math.sin(a)*d;
    if(i%6===0)softSolid(g,x,h+.005,z,.022,.007,.011,'#dca96b',7,3);
    else if(i%4===0)box(g,x,h+.007,z,.025,.004,.009,'#5c804e');
    else softSolid(g,x,h+.003,z,.009,.003,.005,'#e8d8a5',6,3);
  }
}
function handset(g,picture=false){
  box(g,0,.002,0,.178,.022,.307,'#263334');
  g.art=picture?photoStock(2021):artCanvas(256,512);
  if(!picture){const c=g.art.getContext('2d'),grad=c.createLinearGradient(0,0,256,512);grad.addColorStop(0,'#3d5f67');grad.addColorStop(1,'#1e343c');c.fillStyle=grad;c.fillRect(0,0,256,512);c.fillStyle='#f4ead9';c.textAlign='center';c.font='600 54px sans-serif';c.fillText('15:12',128,158);c.fillStyle='rgba(244,234,217,0.55)';c.fillRect(84,468,88,6);}
  flatArt(g,0,.014,0,.158,.279,picture?[.012,.045,.485,.82]:[0,0,1,1]);
  box(g,0,.016,.123,.040,.003,.004,'#27353a');
}
function handModel(g,side){
  const mirror=p=>[p[0]*side,p[1],p[2]];
  const bone=(a,b,r,c,end)=>rod(g,mirror(a),mirror(b),r,c,12,end);
  const skin='#f0c09e',light='#f6cfb0',sleeve='#3e5e78',cuff='#82a1b5',trim='#f7efe0';
  bone([.29,-.20,-.52],[.064,-.086,-.176],.096,sleeve,.076);
  bone([.086,-.098,-.206],[.054,-.076,-.156],.082,cuff,.078);
  bone([.060,-.080,-.166],[.046,-.070,-.142],.072,trim,.068);
  bone([.052,-.074,-.152],[.020,-.034,-.074],.056,skin,.052);
  softSolid(g,side*.016,-.018,-.028,.076,.064,.092,skin,16,8);
  softSolid(g,side*.010,-.012,.030,.064,.052,.054,light,14,7);
  bone([-.022,-.008,-.056],[-.068,.018,-.008],.034,skin,.030);
  softSolid(g,-.072*side,.020,.006,.032,.030,.034,light,12,6);
}
function keepsakeModel(g,note){
  const w=.24,h=.147;box(g,0,0,0,w,.004,h,'#ceba91');g.art=artCanvas(256,128);const p=g.art.getContext('2d');
  paperStock(p,0,0,256,128,note?'#f0dfb5':'#dcb586',21);
  p.strokeStyle='#805d42';p.strokeRect(9,8,238,110);p.fillStyle='#5b4b3b';p.font='bold 26px serif';p.fillText(note?'今晚有飯湯':'臺北　→　林邊',22,61);
  p.font='15px serif';p.fillText(note?'飯、芹菜、蝦米　／　姑姑':'2018 . 11 . 03　　自強號',22,94);flatArt(g,0,.003,0,w,h);
}
function envelopeModel(g,closed){
  box(g,0,.004,0,.51,.014,.32,'#cfaf77');
  const y=.014;
  face(g,[-.252,y,-.156],[0,y+.002,.009],[.252,y,-.156],'#dbbd86');
  face(g,[-.252,y,-.156],[-.252,y,.156],[0,y+.004,.01],'#baa073');
  face(g,[.252,y,.156],[.252,y,-.156],[0,y+.004,.01],'#c7a874');
  if(closed)face(g,[-.254,y+.005,.155],[.254,y+.005,.155],[0,y+.012,-.044],'#e2c58c');
  else face(g,[-.254,y,.155],[.254,y,.155],[0,.056,.27],'#e2c58c');
}
// Full-size canvas daypack. The front faces -Z in story coordinates.
// Rounded gussets and stitched panels share the same pattern on the actor and the set.
function travelPack(g,worn=false){
  const honey='#f1af4e',gold='#d78b35',navy='#264e67',blue='#386b87',web='#233d4a',hide='#ac6031',cream='#ffe6ac',zip='#402d27';
  const path=(points,r,c)=>{for(let i=1;i<points.length;i++)rod(g,points[i-1],points[i],r,c,5)};
  // Dimensions in mm measured from the bottom seam.
  const start=g.data.length;
  function panel(w,b,t,topR,botR,z1,z2,bevel,front,side,x0=0){
    function ring(inset,z){
      const p=[];
      for(const [cx,cy,r,offset] of [[w-topR,t-topR,topR,0],[-w+topR,t-topR,topR,1],[-w+botR,b+botR,botR,2],[w-botR,b+botR,botR,3]]){
        for(let i=0;i<=5;i++){
          const a=(offset+i/5)*PI/2;
          p.push([x0+cx+(r-inset)*Math.cos(a),cy+(r-inset)*Math.sin(a),z])
        }
      }
      return p
    }
    const rings=[ring(bevel,z1),ring(bevel*.27,z1+bevel*.3),ring(0,z1+bevel),ring(0,z2-bevel),ring(bevel,z2)];
    for(let i=0;i<24;i++){
      const j=(i+1)%24;
      face(g,[x0,(t+b)/2,z1],rings[0][j],rings[0][i],front);
      face(g,[x0,(t+b)/2,z2],rings[4][i],rings[4][j],side);
      for(let k=0;k<4;k++)quad(g,rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i],k<2?front:side)
    }
    return ring
  }
  const shell=panel(155,0,373,111,38,-84,74,25,honey,gold);
  const rim=shell(14,-81);
  path([...rim,rim[0]],3,'#bf782d');
  // Zipper runs across the crown and down both sides, ending in leather pulls.
  const crown=[[156,164,-23],...shell(-1,-23).slice(0,12),[-156,164,-23]];
  path(crown,6,web);path(crown.map(([x,y,z])=>[x*1.006,y+1,z-2]),2,'#edcc91');
  for(const x of [-116,-94]){
    const y=x===-116?349:362;
    rod(g,[x,y,-25],[x-6,y-22,-62],4,'#efca86',6);
    rod(g,[x-6,y-22,-62],[x-12,y-46,-84],5,hide,5,7)
  }
  // Folded carrying loop, broad padded straps and narrower adjustment webbing.
  const loop=[[-44,361,39],[-43,396,40],[-32,412,40],[-18,417,40],[18,417,40],[32,412,40],[43,396,40],[44,361,39]];
  path(loop,10,web);path(loop.map(([x,y,z])=>[x,y,z-8]),3,'#638394');
  for(const s of [-1,1]){
    const belt=worn?[[72,320,56],[86,368,135],[103,374,215],[120,337,276],[133,206,324],[155,118,279],[140,60,80]]:
      [[72,312,55],[98,318,111],[141,268,155],[167,163,177],[160,93,153],[118,32,59]];
    for(let i=1;i<belt.length;i++){
      const q=(a,off)=>[s*(a[0]+off),a[1],a[2]];
      const w=i===belt.length-1?11:22;
      quad(g,q(belt[i-1],-w),q(belt[i-1],w),q(belt[i],w),q(belt[i],-w),web);
      for(const side of [-w,w])rod(g,q(belt[i-1],side),q(belt[i],side),4,navy,5)
    }
    panel(25,27,158,19,20,-47,59,10,navy,navy,s*149);
    panel(26,144,161,8,8,-49,61,5,blue,blue,s*149);
  }
  panel(156,0,62,14,35,-86,75,12,hide,'#8e4c2f');
  box(g,0,55,-87,283,3,2,'#edb071');
  const pocket=panel(128,47,205,43,23,-140,-76,18,blue,navy);
  const seam=pocket(12,-139);
  path([...seam,seam[0]],2.5,web);
  box(g,0,165,-142,223,12,5,web);
  box(g,0,165,-146,213,2,2,'#e4bd78');
  box(g,76,161,-150,14,15,7,'#f7ce85');
  rod(g,[76,160,-154],[66,121,-156],6,'#d58440',6,8);
  for(let i=-9;i<=9;i++)box(g,i*11,76,-142,5,1.6,1.8,'#aacbd0');
  // Woven seaside patch with a sail and two waves.
  panel(43,245,303,8,8,-90,-82,3,cream,hide);
  face(g,[-23,267,-92],[0,295,-92],[0,267,-92],navy);
  face(g,[4,267,-92],[4,288,-92],[22,267,-92],'#bd5237');
  for(const y of [256,262])path([[-27,y,-92],[-13,y-2,-92],[0,y+1,-92],[13,y-2,-92],[27,y,-92]],1.6,navy);
  for(let i=start;i<g.data.length;i+=7){g.data[i]*=.001;g.data[i+1]*=.001;g.data[i+2]*=.001}
}

function extraProp(g,id){
  if(id==='bag'){
    travelPack(g);
  }else if(id==='ruler'){
    box(g,0,0,0,.39,.014,.047,'#bc9769');for(let i=0;i<32;i++)box(g,-.18+i*.0115,.008,.013,.002,.002,i%5?.010:.022,'#554734');
  }else if(id==='ladle'){
    softSolid(g,-.025,.005,.07,.064,.022,.065,'#a4aea4',14,6);rod(g,[0,.016,.045],[.07,.08,-.19],.012,'#87968e',8,.018);rod(g,[.065,.078,-.17],[.105,.093,-.27],.022,'#8b6241',8);
  }else if(id==='pot'){
    cyl(g,0,0,0,.192,.17,'#82918c',26,.222);cyl(g,0,.17,0,.213,.009,'#b49158',26);for(const s of [-1,1])rod(g,[s*.20,.12,0],[s*.29,.12,0],.027,'#5a5142',8);
  }else if(id==='drawing'){
    g.art=artCanvas(256,192);const p=g.art.getContext('2d');paperStock(p,0,0,256,192,'#f0dec0',153);
    artPath(p,'M20 110 Q105 153 236 96 L206 143 Q112 179 41 144Z','#c96946','#76513a',4);
    artPath(p,'M125 127 L122 23 64 94 122 88 M164 120 L165 43 211 96 165 90',null,'#467b8d',5);
    flatArt(g,0,.003,0,.33,.24);
  }else if(id==='camera'){
    box(g,0,.052,0,.19,.104,.081,'#2f3a39');rod(g,[0,.052,-.041],[0,.052,-.10],.041,'#354e56',12);box(g,.052,.108,0,.041,.015,.029,'#9fa39a');
  }else if(id==='glasses'){
    for(const s of [-1,1]){for(let i=0;i<12;i++){const pt=a=>[s*.050+.044*Math.cos(a),.010,.026*Math.sin(a)];rod(g,pt(i*PI/6),pt((i+1)*PI/6),.003,'#72694f',5);}rod(g,[s*.090,.010,0],[s*.087,.012,.12],.0032,'#77654a',5);}rod(g,[-.01,.01,0],[.01,.01,0],.003,'#675e48',5);
  }
}
function addPhysical(view,id,x,y,z,hidden=false,alt){
  const g=geom();
  switch(alt||id){
    case 'book':case 'openBook':bookModel(g,(alt||id)==='openBook');break;
    case 'thread':case 'knot':threadModel(g,(alt||id)==='knot');break;
    case 'looseCord':looseCordModel(g);break;
    case 'photo18':case 'photo21':case 'photo24':printedPhoto(g,2000+Number((alt||id).slice(-2)));break;
    case 'mask':case 'spare':clothMask(g);break;
    case 'phone':case 'portraitPhone':handset(g,(alt||id)==='portraitPhone');break;
    case 'bowl':case 'served':case 'sipped':case 'emptyServed':soupModel(g,(alt||id)==='emptyServed'?0:(alt||id)==='sipped'?.46:1);break;
    case 'ticket':case 'menu':keepsakeModel(g,(alt||id)==='menu');break;
    case 'envelope':case 'closedEnvelope':envelopeModel(g,(alt||id)==='closedEnvelope');break;
    case 'leftHand':case 'rightHand':
      if(renderer&&renderer.isThree){
        const d={id,mesh:createThreeHandMesh(id==='leftHand'?-1:1),x,y,z,pitch:0,angle:0,tilt:0,hidden,home:{x,y,z,pitch:0,angle:0,tilt:0,hidden}};
        (view.customDraws||=[]).push(d);(view.props||={})[id]=d;return d;
      }
      handModel(g,id==='leftHand'?-1:1);break;
    default:extraProp(g,alt||id);
  }
  const d={id,mesh:renderer.mesh(g),x,y,z,pitch:0,angle:0,tilt:0,hidden,home:{x,y,z,pitch:0,angle:0,tilt:0,hidden}};
  (view.customDraws||=[]).push(d);(view.props||={})[id]=d;return d;
}
function dressRooms(view,spec){
  const addMesh=g=>(view.customDraws||=[]).push({mesh:renderer.mesh(g),x:0,y:0,z:0});
  if(spec.zone==='house'){
    const table=geom();table.art=artCanvas(1024,512);
    const p=table.art.getContext('2d'),r=randomer(116);p.fillStyle='#8d694b';p.fillRect(0,0,1024,512);
    for(let j=0;j<6;j++){
      const y=j*86,light=26+j%3*3;
      const gr=p.createLinearGradient(0,y,0,y+86);gr.addColorStop(0,'hsl(28 32% '+(light+8)+'%)');gr.addColorStop(.55,'hsl(29 32% '+(light+13)+'%)');gr.addColorStop(1,'hsl(26 33% '+(light+5)+'%)');p.fillStyle=gr;p.fillRect(0,y,1024,85);
      for(let k=0;k<90;k++){const v=y+r()*83,x=r()*1124-100,w=20+r()*330;p.strokeStyle=k%3?'#553a2b30':'#ddae7d36';p.lineWidth=.35+r()*.9;p.beginPath();p.moveTo(x,v);p.bezierCurveTo(x+w*.22,v-2-r()*3,x+w*.66,v+3,x+w,v);p.stroke();}
    }
    for(let i=0;i<22;i++){const x=r()*1024,y=r()*512;p.strokeStyle='#e0b08155';p.lineWidth=.5;p.beginPath();p.moveTo(x,y);p.lineTo(x+r()*82,y+r()*2-1);p.stroke();}
    flatArt(table,0,.681,5.72,3.33,1.78);addMesh(table);
    const room=geom();
    for(const [x,z] of [[-1.28,6.31],[.90,6.46]]){
      for(let k=0;k<2;k++)rod(room,[x+k*.032,.698,z],[x+.42+k*.032,.703,z-.115],.0075,'#bb905f',7);
    }
    const lamp=geom();const profile=[[.035,2.92],[.065,2.82],[.155,2.77],[.32,2.65],[.35,2.62],[.31,2.59]];
    for(let j=1;j<profile.length;j++)for(let i=0;i<28;i++){
      const v=(k,n)=>[Math.cos(n*PI/14)*profile[k][0],profile[k][1],5.72+Math.sin(n*PI/14)*profile[k][0]];
      quad(lamp,v(j-1,i),v(j-1,i+1),v(j,i+1),v(j,i),j===5?(view.lightsOff?'#776e61':'#e6c28c'):'#52716b',.15);
    }
    rod(lamp,[0,3.37,5.72],[0,2.91,5.72],.018,'#565545',6);
    softSolid(lamp,0,2.635,5.72,.145,.053,.145,view.lightsOff?'#7e817f':'#ffe6ac',12,5);

    addMesh(lamp);
    // True 3D depth-tested wall calendar (cleanly mounted on back wall clear of door, zero clipping!)
    {
      const cal=geom(), cx=-1.65, cy=2.02, cz=-1.362, cw=.62, ch=.70;
      box(cal,cx,cy,cz-.014,cw+.04,ch+.05,.020,'#7e6146');
      box(cal,cx,cy+ch/2+.015,cz-.004,cw+.08,.045,.028,'#a33f2e');
      cal.art=artCanvas(256,288);
      const cp=cal.art.getContext('2d');
      cp.fillStyle='#f4ebd4';cp.fillRect(0,0,256,288);
      cp.fillStyle='#a83f2e';cp.fillRect(0,0,256,64);
      cp.fillStyle='#fff6df';cp.textAlign='center';cp.textBaseline='middle';
      cp.font='bold 28px "Noto Serif TC","PMingLiU",serif';
      cp.fillText(spec.id==='familyVigil'?'家人合照':(spec.year+' 迎王'),128,34);
      cp.fillStyle='#7c5038';cp.font='bold 42px "Noto Serif TC",serif';
      cp.fillText(spec.id==='familyVigil'?'思念':'平安',128,136);
      cp.strokeStyle='#cbb893';cp.lineWidth=2;cp.strokeRect(12,76,232,196);
      cp.fillStyle='#6c5a46';cp.font='600 18px "PingFang TC","Microsoft JhengHei",sans-serif';
      cp.fillText('三年一科・回家吃飯',128,220);
      paintedQuad(cal,[cx+cw/2,cy+ch/2,cz],[cx-cw/2,cy+ch/2,cz],[cx-cw/2,cy-ch/2,cz],[cx+cw/2,cy-ch/2,cz],[[0,0],[1,0],[1,1],[0,1]]);
      addMesh(cal);
    }
    if(spec.year>=2023){
      // Colored memorial portrait of Grandpa + wooden shelf + 3D flower bouquets & candle
      const mem=geom(), mx=-2.52, my=1.50, mz=10.56;
      box(mem,mx,my,mz,.74,.88,.045,'#78593d');
      box(mem,mx,my,mz-.018,.66,.80,.025,'#d4ab58');
      box(mem,mx,my,mz-.026,.60,.74,.018,'#f6eedb');
      mem.art=artCanvas(256,320);
      const mp=mem.art.getContext('2d');
      const bg=mp.createLinearGradient(0,0,0,320);
      bg.addColorStop(0,'#d8e6df');bg.addColorStop(1,'#f1e5cd');
      mp.fillStyle=bg;mp.fillRect(0,0,256,320);
      // Grandpa's green-and-cream Taiwanese plaid shirt shoulders
      mp.fillStyle='#dce2d8';
      mp.beginPath();mp.ellipse(128,298,86,88,0,PI,PI*2);mp.fill();
      mp.strokeStyle='rgba(90,128,118,0.42)';mp.lineWidth=6;
      for(let k=68;k<=188;k+=24){mp.beginPath();mp.moveTo(k,220);mp.lineTo(k,320);mp.stroke();}
      mp.fillStyle='#eef2eb';
      mp.beginPath();mp.moveTo(96,222);mp.lineTo(128,256);mp.lineTo(160,222);mp.closePath();mp.fill();
      // Neck & warm colored ACNH head
      mp.fillStyle='#dfb08b';mp.fillRect(110,196,36,34);
      mp.fillStyle='#e4b48f';mp.beginPath();mp.ellipse(128,144,64,60,0,0,PI*2);mp.fill();
      // Silver-white fluffy hair
      mp.fillStyle='#e2e3d8';
      mp.beginPath();mp.ellipse(128,96,66,34,0,PI,PI*2);mp.fill();
      mp.beginPath();mp.arc(94,86,20,0,PI*2);mp.arc(128,78,24,0,PI*2);mp.arc(162,86,20,0,PI*2);mp.fill();
      // Rosy cheeks & button nose
      mp.fillStyle='rgba(242,139,125,0.42)';
      mp.beginPath();mp.arc(88,154,12,0,PI*2);mp.arc(168,154,12,0,PI*2);mp.fill();
      mp.fillStyle='#d18f6c';mp.beginPath();mp.arc(128,146,8,0,PI*2);mp.fill();
      // Kind eyes + white catchlights + silver brows
      mp.fillStyle='#241710';
      mp.beginPath();mp.ellipse(102,136,7.5,9.5,0,0,PI*2);mp.ellipse(154,136,7.5,9.5,0,0,PI*2);mp.fill();
      mp.fillStyle='#ffffff';
      mp.beginPath();mp.arc(99,132,3,0,PI*2);mp.arc(151,132,3,0,PI*2);mp.fill();
      mp.strokeStyle='#d4d5ca';mp.lineWidth=4.5;mp.lineCap='round';
      mp.beginPath();mp.moveTo(88,116);mp.lineTo(114,116);mp.moveTo(142,116);mp.lineTo(168,116);mp.stroke();
      // Gentle warm smile
      mp.strokeStyle='#965448';mp.lineWidth=3.5;
      mp.beginPath();mp.arc(128,164,12,0.15*PI,0.85*PI);mp.stroke();
      // Iconic gold double-bridge glasses
      mp.strokeStyle='#e0b868';mp.lineWidth=3.8;
      mp.beginPath();mp.arc(102,136,18,0,PI*2);mp.stroke();
      mp.beginPath();mp.arc(154,136,18,0,PI*2);mp.stroke();
      mp.beginPath();mp.moveTo(120,136);mp.lineTo(136,136);mp.moveTo(116,124);mp.lineTo(140,124);mp.stroke();
      const pw=.52, ph=.66;
      paintedQuad(mem,[mx+pw/2,my+ph/2,mz-.038],[mx-pw/2,my+ph/2,mz-.038],[mx-pw/2,my-ph/2,mz-.038],[mx+pw/2,my-ph/2,mz-.038],[[0,0],[1,0],[1,1],[0,1]]);
      addMesh(mem);

      // Wooden memorial shelf + two vases of colorful flower bouquets + warm candle
      box(room,mx,.98,10.42,.92,.05,.32,'#7c5c40');
      for(const bx of [mx-.32,mx+.32])box(room,bx,.91,10.50,.06,.11,.14,'#634831');
      for(const vx of [mx-.28,mx+.28]){
        cyl(room,vx,1.005,10.41,.062,.15,'#d7ded6',10,.048);
        cyl(room,vx,1.155,10.41,.056,.022,'#b7c4ba',10,.060);
        // Green leaves & stems
        for(let l=0;l<5;l++){
          const a=l*PI*0.4;
          rod(room,[vx,1.16,10.41],[vx+Math.cos(a)*.095,1.25+(l%2)*.03,10.41+Math.sin(a)*.08],.014,'#557d5a',5);
        }
        // Colorful chrysanthemum / lily blossoms (white, golden yellow, soft peach-pink)
        const fCols=['#fff9e8','#f4cd5c','#f0a496','#fff3d1','#e8be4a'];
        const fOffs=[[0,.29,0],[-.055,.26,-.04],[.055,.26,-.03],[-.04,.25,.05],[.045,.27,.045]];
        for(let f=0;f<fOffs.length;f++){
          const [dx,dy,dz]=fOffs[f];
          softSolid(room,vx+dx,1.005+dy,10.41+dz,.036,.030,.036,fCols[f],8,4);
          softSolid(room,vx+dx,1.015+dy,10.41+dz,.014,.014,.014,'#e09b34',6,3);
        }
      }
      // Small warm remembrance candle in center
      cyl(room,mx,1.005,10.40,.036,.022,'#c8a254',10);
      cyl(room,mx,1.027,10.40,.022,.058,'#f7efe0',10);
      softSolid(room,mx,1.102,10.40,.011,.022,.011,'#ffd275',7,4);
    }
    if(['home18','home24'].includes(spec.id)){
      const chair=geom();woodenChair(chair,0,0);mergeGeometry(room,chair,-.85,0,4.30,PI);
    }
    addMesh(room);
  }
  if(spec.zone==='temple'){
    // 3D protruding, slightly downward-tilted 東隆宮 carved golden relief plaque (zero clipping in front of archway lintel)
    const px=0, py=6.34, pz=37.20, pw=1.48, ph=2.34, tiltRad=-0.12;
    const frameG=geom();
    box(frameG,0,0,0.14,pw+0.42,ph+0.44,0.20,'#c98f22',.18);
    box(frameG,0,0,0.04,pw+0.24,ph+0.26,0.12,'#f2c54e',.22);
    box(frameG,0,ph/2+0.24,0.04,pw+0.54,0.22,0.26,'#e5b13a',.20);
    softSolid(frameG,0,ph/2+0.40,0.02,0.40,0.18,0.16,'#ffd970',12,6);
    for(const s of [-1,1]){
      softSolid(frameG,s*0.50,ph/2+0.32,0.02,0.20,0.13,0.14,'#f0bf48',10,5);
      box(frameG,s*(pw/2+0.18),0,-0.02,0.15,ph+0.18,0.15,'#edb93e',.20);
      for(let k=-3;k<=3;k++)softSolid(frameG,s*(pw/2+0.18),k*0.29,-0.10,0.08,0.08,0.05,'#ffe17d',8,4);
    }
    box(frameG,0,-ph/2-0.20,0.04,pw+0.48,0.20,0.24,'#c98f22',.16);
    box(frameG,0,-ph/2-0.34,0.08,pw+0.18,0.13,0.16,'#e6b33c',.18);
    (view.customDraws||=[]).push({mesh:renderer.mesh(frameG),x:px,y:py,z:pz,angle:0,tilt:0,pitch:tiltRad});

    // High-res glossy obsidian-lacquer plaque face with authentic calligraphic gold 東隆宮
    const pq=geom();
    pq.art=artCanvas(512,768);
    const pctx=pq.art.getContext('2d');
    const bg=pctx.createLinearGradient(0,0,512,768);
    bg.addColorStop(0,'#0e0b09');bg.addColorStop(.5,'#19120e');bg.addColorStop(1,'#0a0807');
    pctx.fillStyle=bg;pctx.fillRect(0,0,512,768);
    const goldG=pctx.createLinearGradient(0,0,512,768);
    goldG.addColorStop(0,'#fff2b2');goldG.addColorStop(.32,'#e8b33c');goldG.addColorStop(.68,'#fae082');goldG.addColorStop(1,'#b87c1e');
    pctx.strokeStyle=goldG;pctx.lineWidth=24;pctx.strokeRect(14,14,484,740);
    pctx.strokeStyle='#7a4a12';pctx.lineWidth=4;pctx.strokeRect(32,32,448,704);
    pctx.strokeStyle='#f5cf6e';pctx.lineWidth=3.5;pctx.strokeRect(44,44,424,680);
    const corners=[[54,54,1,1],[458,54,-1,1],[54,714,1,-1],[458,714,-1,-1]];
    pctx.strokeStyle='#ffd975';pctx.lineWidth=4.5;pctx.lineCap='round';
    for(const [cx,cy,sx,sy] of corners){
      pctx.beginPath();
      pctx.moveTo(cx,cy+sy*44);pctx.lineTo(cx,cy);pctx.lineTo(cx+sx*44,cy);
      pctx.moveTo(cx+sx*15,cy+sy*28);pctx.quadraticCurveTo(cx+sx*15,cy+sy*15,cx+sx*28,cy+sy*15);
      pctx.stroke();
    }
    const chars=[['東',184],['隆',384],['宮',584]];
    pctx.textAlign='center';pctx.textBaseline='middle';
    pctx.font='700 168px "DFKai-SB","BiauKai","Kaiti TC","STKaiti","KaiTi","Noto Serif TC",serif';
    for(const [ch,cy] of chars){
      pctx.fillStyle='#2e1704';pctx.fillText(ch,262,cy+8);
      pctx.lineWidth=8;pctx.strokeStyle='#8e5814';pctx.strokeText(ch,256,cy+2);
      const cg=pctx.createLinearGradient(170,cy-76,342,cy+76);
      cg.addColorStop(0,'#fff8ce');cg.addColorStop(.38,'#f7cf5a');cg.addColorStop(.76,'#d69422');cg.addColorStop(1,'#ffe999');
      pctx.fillStyle=cg;pctx.fillText(ch,256,cy);
      pctx.strokeStyle='rgba(255,252,222,0.5)';pctx.lineWidth=2.5;pctx.strokeText(ch,256,cy);
    }
    paintedQuad(pq,[-pw/2,ph/2,-0.11],[pw/2,ph/2,-0.11],[pw/2,-ph/2,-0.11],[-pw/2,-ph/2,-0.11],[[0,0],[1,0],[1,1],[0,1]]);
    (view.customDraws||=[]).push({mesh:renderer.mesh(pq),x:px,y:py,z:pz,angle:0,tilt:0,pitch:tiltRad});

    // Flanking circular black-and-gold medallions: 風 調 雨 順 (traditional right-to-left: left wing 順 雨, right wing 調 風)
    const medallions=[
      ['順',-6.72,5.38],
      ['雨',-5.16,5.38],
      ['調', 5.16,5.38],
      ['風', 6.72,5.38]
    ];
    for(const [mch,mx,my] of medallions){
      const mr=0.58, mz=37.24;
      const mf=geom();
      // 3D golden circular frame backing
      box(mf,0,0,0.08,mr*2.18,mr*2.18,0.12,'#d49b2c',.20);
      (view.customDraws||=[]).push({mesh:renderer.mesh(mf),x:mx,y:my,z:mz,angle:0,tilt:0,pitch:-0.04});
      const mq=geom();
      mq.art=artCanvas(256,256);
      const mctx=mq.art.getContext('2d');
      mctx.fillStyle='#c9932c';mctx.fillRect(0,0,256,256);
      // Carved outer gold square-frame subtle pattern
      mctx.strokeStyle='#f5d06e';mctx.lineWidth=8;mctx.strokeRect(6,6,244,244);
      // Circular obsidian medallion with ornate gold ring
      mctx.beginPath();mctx.arc(128,128,108,0,PI*2);mctx.fillStyle='#120e0b';mctx.fill();
      mctx.lineWidth=14;mctx.strokeStyle='#f3c85c';mctx.stroke();
      mctx.beginPath();mctx.arc(128,128,94,0,PI*2);mctx.lineWidth=3.5;mctx.strokeStyle='#ffe89c';mctx.stroke();
      mctx.textAlign='center';mctx.textBaseline='middle';
      mctx.font='700 126px "DFKai-SB","BiauKai","Kaiti TC","STKaiti","KaiTi","Noto Serif TC",serif';
      mctx.fillStyle='#301905';mctx.fillText(mch,132,135);
      const mcg=mctx.createLinearGradient(64,64,192,192);
      mcg.addColorStop(0,'#fff6c8');mcg.addColorStop(.45,'#f7cc54');mcg.addColorStop(1,'#c9871c');
      mctx.fillStyle=mcg;mctx.fillText(mch,128,130);
      mctx.strokeStyle='rgba(255,250,215,0.45)';mctx.lineWidth=2;mctx.strokeText(mch,128,130);
      paintedQuad(mq,[-mr,mr,-0.06],[mr,mr,-0.06],[mr,-mr,-0.06],[-mr,-mr,-0.06],[[0,0],[1,0],[1,1],[0,1]]);
      (view.customDraws||=[]).push({mesh:renderer.mesh(mq),x:mx,y:my,z:mz,angle:0,tilt:0,pitch:-0.04});
    }
  }
  if(spec.zone==='street'||spec.zone==='temple'){
    const g=geom(),rand=randomer(1827);
    if(spec.style==='after'){
      for(const side of [-1,1])for(const z of [6,16,28,42]){
        const px=side*(6.8+rand()),pz=z-1;
        for(let j=0;j<10;j++){
          const a=2*PI*j/10,b=2*PI*(j+1)/10;
          face(g,[px,.026,pz],[px+Math.cos(a)*1.13,.026,pz+Math.sin(a)*.39],[px+Math.cos(b)*1.13,.026,pz+Math.sin(b)*.39],'#859792',.13);
        }
      }
    }
    addMesh(g);
  }
}
function closingStill(index){
  // Domestic inserts are staged on a desk in Taipei and use this player's group picture.
  const v=sceneView;if(!v?.closingSet){
    setView({id:'taipei',zone:'desk',style:'house',year:2024,spawn:[0,0,0,-.24,1.22]});
  }
  const view=sceneView,p=view.props;
  for(const d of Object.values(p))if(d.home)Object.assign(d,d.home);
  let key='phone',shot=shotCamera(.04,1.22,.10,.15,.86,1.38);
  if(index===1){key='phone';place(p.phone,{x:.16,y:1.05,z:.66,pitch:-1.2});}
  if(index===2){place(p.phone,{x:.29,y:1.08,z:.40,pitch:-1.17});}
  if(index===3){key='bag';place(p.bag,{x:-.34,y:.796,z:1.28,angle:.27});p.bowl.hidden=false;}
  if(index===4){key='bowl';p.bowl.hidden=false;p.photo24.hidden=false;place(p.photo24,{x:-.23,y:1.00,z:1.36,pitch:-1.18});shot=shotCamera(.03,1.13,.22,-.04,.97,1.35);}
  Object.assign(camera,shot);if(index===1||index===2){handsForView();grip(p,p[key],.075,false);}
  drawScene();
}
function makeDesk(g,view){
  box(g,0,.74,1.31,2.66,.11,1.33,'#80634a');box(g,0,1.62,2.79,5.2,3.24,.13,'#879084');
  for(const s of [-1,1])box(g,s*.93,.38,1.30,.12,.72,.96,'#675541');
  box(g,-.72,1.52,1.94,.76,.84,.045,'#bbaa89');box(g,-.72,1.53,1.90,.60,.60,.02,'#4b6975');
  box(g,.86,.82,1.65,.35,.06,.28,'#526a70');box(g,.86,.89,1.64,.32,.06,.26,'#baa375');
  view.bounds=[-2,2,-1,2];view.closingSet=true;
  addPhysical(view,'phone',.44,.810,1.14);addPhysical(view,'bag',.695,.796,1.325);
  addPhysical(view,'bowl',.04,.80,1.18,true);addPhysical(view,'photo24',-.31,.82,1.42,true);
}

function furnishStory(view,spec){
  const add=(id,x,y,z,h=false,alt)=>addPhysical(view,id,x,y,z,h,alt),id=spec.id;
  if(spec.id==='familyVigil'){add('bowl',-1.06,.690,5.18);return;}
  if(spec.zone==='house'){
    const bookX=-.38,bz=5.17;
    add('book',bookX,.695,bz);add('openBook',bookX,.695,bz,true);
    add('knot',bookX-.19,.764,bz-.13,true);add('looseCord',bookX-.50,.695,bz-.10,true);
    if(id==='home18'){
      add('thread',.24,.697,5.06);add('ticket',.69,.699,5.10);add('menu',.95,.70,5.31);
      add('camera',1.12,.692,6.14);add('ruler',-4.74,.94,9.10);
    }
    if(id==='home21'){add('mask',.38,.696,5.12);add('spare',.77,.696,5.24);add('bag',.98,.70,6.06);}
    if(id==='back21'){add('portraitPhone',.51,.706,5.18);add('glasses',-.88,.698,5.39,true);}
    if(id==='update24')add('phone',.22,.587,2.02);
    if(id==='storm24'||id==='home24'){
      add('photo18',.36,.700,5.08);add('photo21',.44,.712,5.17);add('envelope',1.06,.696,5.42);add('closedEnvelope',1.06,.697,5.42,true);
      add('ticket',-.42,.75,5.17,true,game.notes.keepsake?.includes('菜色')?'menu':'ticket');
    }
    if(id==='home18'||id==='home24'){
      add('bowl',-1.06,.690,5.18);add('sipped',-1.06,.690,5.18,true);
      add('pot',.58,.685,6.0);add('ladle',.56,.865,5.89);
      if(id==='home24'){add('photo24',.62,.705,5.04,true);add('emptyServed',1.20,.692,5.92,false);add('served',1.20,.692,5.92,true);}
    }
  }else if(id==='book'||id==='street18'){
    add('book',-4.70,.655,6.91,true);add('openBook',-4.70,.655,6.91,true);
  }else if(id==='sea21'){add('phone',0,0,0,true);}
  else if(id==='march24'){
    const d=add('drawing',-6.15,.52,38.98);d.pitch=d.home.pitch=-1.35;
  }else if(spec.zone==='rail')add('bag',.57,.16,2.06);
  syncPhysical(view,spec);
}
function syncPhysical(view,spec){
  if(spec.boat&&spec.targets?.some(t=>t.roll&&game.done[spec.id]?.includes(t.id))&&!view.shipRolling)view.shipRolling=performance.now()-3100;
  const p=view.props;if(!p)return;
  const completed=(scene,task)=>!!game.done[scene]?.includes(task),did=k=>completed(spec.id,k);
  const show=(k,on,pos)=>{if(p[k])Object.assign(p[k],pos||{},{hidden:!on});};
  for(const d of Object.values(p))if(d.home)Object.assign(d,d.home);
  if(spec.zone==='house'){
    const stage=spec.id,dry={x:-.76,z:5.83},stitched=completed('home18','stitch')||spec.year>2018;
    const spread=stage==='storm24'&&did('paper')&&!did('envelope')||stage==='home24'&&(did('bowl')||did('backpage'));
    const placement=stage==='storm24'&&did('paper')?dry:{};
    show('book',!spread,placement);show('openBook',spread,placement);
    const b=p[spread?'openBook':'book'];show('knot',stitched&&!spread,{x:b.x,z:b.z,y:b.y});show('looseCord',stitched&&spread,{x:b.x-.52,z:b.z-.08,y:.695});
    if(stage==='home18'&&did('supper')){const elder=view.people.find(a=>a.person==='grandpa');if(elder&&!elder.seated)seatElder(elder);}
    if(stage==='home18'&&did('stitch')){
      show('thread',false);show('menu',false);show('ticket',false);
    }
    if(stage==='home18'||stage==='home24'){const taken=did(stage==='home18'?'supper':'bowl');show('bowl',!taken);show('sipped',taken);}
    if(stage==='home21'){show('mask',!did('mask'));show('spare',!did('mask'));}
    if(stage==='update24')show('phone',!did('update'));
    if(stage==='storm24'){
      show('photo18',!did('envelope'),did('paper')?{x:.22,z:5.16}:{});
      show('photo21',!did('envelope'),did('paper')?{x:.26,z:5.19}:{});
      show('envelope',!did('envelope'));show('closedEnvelope',did('envelope'));
      show('ticket',did('paper')&&!did('envelope'),{x:b.x+.17,z:b.z,y:b.y+.053});
      if(did('window')){view.windowClosed=true;view.windowAnim=1;if(p.latch)p.latch.hidden=false;if(p.winL)p.winL.x=-.24;if(p.winR)p.winR.x=1.04;}
    }
    if(stage==='home24'){
      show('photo18',false);show('envelope',did('bowl')&&!did('backpage'));show('closedEnvelope',!did('bowl'));
      show('photo21',did('bowl'),did('backpage')?{x:b.x-.20,y:.749,z:b.z,tilt:PI}:{x:.37,y:.701,z:5.16});
      show('photo24',did('backpage'),{x:b.x+.20,y:.749,z:b.z});
      show('emptyServed',!did('backpage'));show('served',did('backpage'));show('ticket',false);
    }
  }
  if(spec.id==='street18'){
    show('book',false);show('openBook',false);
    const gp=view.people?.find(a=>a.person==='grandpa');
    if(gp){
      const desiredPose=did('book')?'rest':'wave';
      if(gp.pose!==desiredPose){gp.pose=desiredPose;gp.mesh=humanMesh('grandpa',gp.masked,gp.ageBand,!!gp.seated,null,desiredPose,0,did('book')?(gp.expr||'neutral'):'smile');}
    }
  }
  if(spec.id==='back21')show('portraitPhone',!did('print'));
  if(spec.id==='march24'&&did('gather')){
    const kd=view.people?.find(a=>a.person==='kid'),mo=view.people?.find(a=>a.person==='mother');
    if(kd){kd.x=-6.45;kd.z=34.85;kd.angle=0.2;if(kd.pose!=='rest'){kd.pose='rest';kd.mesh=humanMesh('kid',kd.masked,kd.ageBand,false,null,'rest',0,kd.expr||'smile');}}
    if(mo){if(mo.pose!=='holdArt'){mo.pose='holdArt';mo.mesh=humanMesh('mother',mo.masked,mo.ageBand,false,null,'holdArt',0,mo.expr||'smile');}}
    const ang=mo?(mo.angle||0):0;
    show('drawing',true,{x:(mo?mo.x:-7.15)+Math.sin(ang)*.26,y:.66,z:(mo?mo.z:34.80)-Math.cos(ang)*.26,angle:ang,pitch:-1.35});
  }

}

const spectatorTiles=new Map();
function crowdTile(actor,cam){
  const spec=actor.mesh.sprite,yaw=Math.atan2(cam.x-actor.x,actor.z-cam.z)-actor.angle;
  const back=Math.cos(yaw)<-.35,side=Math.abs(Math.sin(yaw))>.62?Math.sign(Math.sin(yaw)):0;
  const step=actor.walkPhase?Math.round(Math.sin(actor.walkPhase)*2):0;
  const pose=actor.behavior==='photo'?'photo':actor.behavior==='chat'?'chat':'rest';
  const key=[spec.tone,spec.masked,back,side,step,pose].join('|');
  let tile=spectatorTiles.get(key);if(tile)return tile;
  tile=artCanvas(54,90);const p=tile.getContext('2d'),skin='#e9b38e',hair='#4e3e39';
  const oval=(x,y,rx,ry,col)=>{p.fillStyle=col;p.beginPath();p.ellipse(x,y,rx,ry,0,0,2*PI);p.fill();};
  oval(27,85,15,3,'#343d4035');
  for(const dir of [-1,1]){
    oval(27+dir*6+step*dir,72,4,10,'#49555c');
    oval(27+dir*6+step*dir,81-Math.max(0,step*dir),5,4,'#6d5c52');
  }
  oval(27,54,12,16,spec.tone);
  for(const d of [-1,1]){
    const offset=pose==='photo'?-8:pose==='chat'&&d===1?-4:step*d;
    oval(27+d*12,55+offset,4,8,spec.tone);oval(27+d*13,62+offset,3.5,4,skin);
  }
  oval(27,28,18,18,back?hair:skin);
  oval(27,18,18,12,hair);
  if(!back){
    const x=27+side*6;
    for(const d of [-1,1]){oval(x+d*6,29,1.7,2.8,'#382a29');oval(x+d*6-.5,28,.65,.8,'#fff8e6');}
    if(spec.masked)oval(x,36,9,5,'#c2dfd9');else{oval(x,33,2,1.5,'#cf926e');oval(x,37,2,1,'#985746');}
    if(pose==='photo'){p.fillStyle='#374248';p.fillRect(x-6,47,12,8);oval(x,51,2.5,2.5,'#a4b7b7');}
  }
  spectatorTiles.set(key,tile);return tile;
}
const crowdParts=new Map();
function crowdFigure(masked,tone,pose,variant){
  const key=[masked,tone,pose,variant%4].join('/');
  let parts=crowdParts.get(key);
  if(!parts){
    const shape=geom(), leg=geom(), arm=geom(),skin=['#efc0a1','#e0ac86','#dca479','#efbd97'][variant%4],hair=['#44352d','#35303a','#6c5245','#ada69b'][variant%4];
    const blob=(...args)=>softSolid(shape,...args);
    blob(0,.52,0,.165,.232,.135,tone,14,8);
    blob(0,.824,0,.237,.222,.21,skin,16,10);
    blob(0,.938,.018,.243,.139,.217,hair,16,8);
    for(const s of [-1,1]){
      blob(s*.084,.842,-.187,.022,.032,.015,'#332b2b',10,6);
      blob(s*.084-.005,.851,-.201,.006,.008,.003,'#fff5db',8,4);
      blob(s*.145,.80,-.156,.034,.014,.01,'#e9a092',10,5);
      blob(s*.223,.82,.002,.034,.049,.032,skin,10,6);
    }
    if(masked){blob(0,.768,-.172,.142,.058,.041,'#b5dcd6',12,6);}
    else{blob(0,.802,-.207,.023,.02,.02,'#d69270',10,6);blob(0,.752,-.19,.024,.008,.007,'#9e6053',8,4);}
    if(variant%4===1){blob(0,1.05,.13,.084,.084,.082,hair);}
    if(variant%4===2){blob(0,1.017,0,.225,.094,.213,tone);blob(0,.985,-.14,.227,.016,.166,tone);}
    if(pose==='extraPhoto'){box(shape,0,.66,-.22,.17,.10,.05,'#363c41');blob(0,.66,-.25,.031,.031,.01,'#97adaf');}
    softSolid(leg,0,-.102,0,.062,.15,.062,'#495365',10,6);
    softSolid(leg,0,-.251,-.025,.065,.047,.095,'#eee4ca',10,6);
    softSolid(arm,0,-.067,0,.068,.12,.068,tone,10,6);
    softSolid(arm,0,-.185,-.012,.052,.088,.05,skin,10,6);
    parts=[shape,leg,arm].map(g=>renderer.mesh(g).group);crowdParts.set(key,parts);
  }
  const root=new THREE.Group(),body=parts[0].clone(true);root.add(body);
  const limbs=[];
  for(const s of [-1,1]){
    const leg=parts[1].clone(true),arm=parts[2].clone(true);
    leg.position.set(s*.08,.302,0);arm.position.set(s*.155,.635,0);
    arm.rotation.z=s*.16;root.add(leg,arm);limbs.push([leg,arm,s]);
  }
  return {group:root,animate(t,a,step){
    const wave=step?Math.sin(step):0;
    body.position.y=step?Math.abs(wave)*.013:Math.sin(t*2.2+variant)*.005;
    for(const [leg,arm,s] of limbs){
      leg.rotation.x=s*wave*.48;
      arm.rotation.x=pose==='extraPhoto'?-1.05:-s*wave*.36;
      if(a.behavior==='chat'&&s===1)arm.rotation.x=-.25-.19*Math.sin(t*3+(a.chatSeed||0));
    }
  }};
}
function routeDistance(x,z,p){
  const dx=p.x1-p.x0,dz=p.z1-p.z0,u=clamp(((x-p.x0)*dx+(z-p.z0)*dz)/(dx*dx+dz*dz),0,1);
  return Math.hypot(x-p.x0-dx*u,z-p.z0-dz*u);
}
function addFestivalWalkers(view,spec,tones,rand){
  const shore=spec.zone==='sea',sparse=spec.year===2021;
  const lanes=shore?[-16.2,-11.5,-7.2,7.4,11.8,16.0]:[-8.15,-6.95,5.95,7.25,8.25];
  let k=0;
  for(const x of lanes){
    const spans=shore?[[3.5,8.8],[9.6,15.0]]:sparse?[[2,10],[14,24],[29,37]]:[[.5,7.8],[8.8,16.5],[17.5,24.8],[25.8,33.2],[34.2,41.0]];
    for(const [z0,z1] of spans){
      const p={x0:x,x1:x+(rand()-.5)*.55,z0,z1,len:z1-z0,u:.15+rand()*.70,dir:rand()>.5?1:-1,wait:rand()*1.4,seed:rand()*4,dist:0};
      if((spec.actors||[]).some(a=>routeDistance(a.x,a.z,p)<1.55))continue;
      if((spec.targets||[]).some(t=>routeDistance(t.x,t.z,p)<1.85))continue;
      if(view.exitPos&&routeDistance(view.exitPos[0],view.exitPos[1],p)<2.5)continue;
      if(spec.id==='march24'&&Math.min(p.x0,p.x1)<-3.2&&z1>30.0&&z0<41.2)continue;
      if(spec.spawn&&routeDistance(spec.spawn[0],spec.spawn[1],p)<1.65)continue;
      if(view.blocks.some(([l,r,n,f])=>Math.max(p.x0,p.x1)>=l-.45&&Math.min(p.x0,p.x1)<=r+.45&&z1>=n-.45&&z0<=f+.45))continue;
      p.speed=(.65+rand()*.35)/p.len;
      const sx=lerp(p.x0,p.x1,p.u), sz=lerp(z0,z1,p.u);
      if(view.people.some(o=>Math.hypot(o.x-sx,o.z-sz)<1.0))continue;
      view.people.push({extra:true,behavior:'stroll',patrol:p,x:sx,z:sz,angle:p.dir>0?PI:0,mesh:humanMesh('extra',sparse,0,false,tones[k++%tones.length])});
    }
  }
}
function startHouseWalk(actor,view,spec){
  if(actor.seated)return;
  const routes={
    home18:{aunt:[2.65,8.35,4.12,8.35],grandpa:[-3.12,7.52,-3.90,8.15]},
    home21:{aunt:[2.55,8.25,3.85,8.25]},
    storm24:{aunt:[-.15,8.95,1.18,8.65]},
    update24:{aunt:[2.72,7.1,2.91,8.28]}
  };
  const r=routes[spec.id]?.[actor.person];if(!r)return;
  const [x0,z0,x1,z1]=r,len=Math.hypot(x1-x0,z1-z0),u=clamp(((actor.x-x0)*(x1-x0)+(actor.z-z0)*(z1-z0))/(len*len),0,1);
  actor.patrol={x0,z0,x1,z1,len,u,dir:1,wait:.6,dist:0,seed:1.4,speed:.43/len};
  actor.followTargets=spec.targets.filter(t=>t.person===actor.person);
}
function moveResidents(view,cam){
  const now=performance.now()/1000;
  const blocked=(x,z,templeCourt=false)=>{
    const [a,b,c,d]=view.bounds||[-25,25,-10,55];
    const maxZ=templeCourt?50.5:d-.38;
    if(x<a+.38||x>b-.38||z<c+.38||z>maxZ)return true;
    return view.blocks.some(([l,r,n,f])=>x>l-.34&&x<r+.34&&z>n-.34&&z<f+.34);
  };
  const frameDt=clamp(now-(view._lastMoveT??now),0,.12);view._lastMoveT=now;
  for(const a of view.people){
    if(a.hidden)continue;
    // Apply physical knockback velocity when pushed by player (sliding cleanly without entering walls/blocks!)
    if(a.extra&&(Math.abs(a.pushVx||0)>0.02||Math.abs(a.pushVz||0)>0.02)){
      const nx=a.x+(a.pushVx||0)*frameDt, nz=a.z+(a.pushVz||0)*frameDt;
      if(!blocked(nx,a.z,!!a.patrol?.templeCourt))a.x=nx;
      if(!blocked(a.x,nz,!!a.patrol?.templeCourt))a.z=nz;
      const damp=Math.max(0,1-frameDt*6.5);
      a.pushVx=(a.pushVx||0)*damp;
      a.pushVz=(a.pushVz||0)*damp;
    }
    if(a.fallUntil&&visualTime<a.fallUntil){
      a.walkPhase=0;
      continue;
    }
    if(a.angryUntil&&visualTime<a.angryUntil){
      a.walkPhase=0;
      const look=Math.atan2(cam.x-a.x,a.z-cam.z);
      a.angle+=Math.atan2(Math.sin(look-a.angle),Math.cos(look-a.angle))*0.18;
      continue;
    }
    // Post-burn beach crowd dispersal: strictly follow clear 3.2m alleyways between buildings -> past rear wall -> turn behind building & vanish!
    if(a.depart){
      if(a.depart.delay>0){a.depart.delay-=frameDt;a.walkPhase=0;continue;}
      const dp=a.depart;
      // Stage 0: line up with alley entrance at z=-11.5; Stage 1: walk straight through 3.2m alley to z=-27.2; Stage 2: turn behind building & vanish!
      const goalX=dp.stage<2?dp.alleyX:dp.hideX;
      const goalZ=dp.stage===0?-11.5:dp.stage===1?-27.2:-28.0;
      let vx=goalX-a.x, vz=goalZ-a.z;
      const gDist=Math.hypot(vx,vz);
      if(gDist<0.7){
        if(dp.stage<2){dp.stage++;continue;}
        else{a.hidden=true;a.walkPhase=0;continue;}
      }
      vx=(vx/gDist)*dp.speed; vz=(vz/gDist)*dp.speed;
      // Steer cleanly around beach trees at z=-7.8, x=i*9.4 (stage 0 only; stage 1 is inside clear alley!)
      if(dp.stage===0&&a.z>-11.0&&a.z<-4.0){
        for(let ti=-6;ti<=6;ti+=2){
          const tx=ti*9.4, tz=-7.8, td=Math.hypot(a.x-tx,a.z-tz);
          if(td<1.85&&td>0.01){const tp=(1.85-td)/1.85;vx+=((a.x-tx)/td)*2.4*tp;vz+=((a.z-tz)/td)*1.0*tp;}
        }
      }
      // Avoid player & other NPCs
      const pd=Math.hypot(a.x-cam.x,a.z-cam.z);
      if(pd<1.15&&pd>0.01){const pp=(1.15-pd)/1.15;vx+=((a.x-cam.x)/pd)*1.9*pp;vz+=((a.z-cam.z)/pd)*1.9*pp;}
      for(const o of view.people){
        if(o===a||o.hidden)continue;
        const od=Math.hypot(a.x-o.x,a.z-o.z);
        if(od<0.85&&od>0.01){const op=(0.85-od)/0.85;vx+=((a.x-o.x)/od)*1.6*op;vz+=((a.z-o.z)/od)*1.6*op;}
      }
      const vm=Math.hypot(vx,vz)||1;
      const spd=Math.min(dp.speed*1.1,vm);
      a.x+=(vx/vm)*spd*frameDt;
      a.z+=(vz/vm)*spd*frameDt;
      dp.dist=(dp.dist||0)+spd*frameDt;
      a.walkPhase=dp.dist*5.4;
      const heading=Math.atan2(vx,-vz);
      a.angle+=Math.atan2(Math.sin(heading-a.angle),Math.cos(heading-a.angle))*Math.min(1,frameDt*6);
      continue;
    }
    const p=a.patrol;if(!p)continue;
    const dt=clamp(now-(p.lastT??now),0,.14);p.lastT=now;
    a.walkPhase=0;
    if(view.ritual||view!==sceneView||modal&&(!a.extra||modal!=='dialogue')||mode!=='play'||transitioning)continue;
    if(!a.extra){
      const near=Math.hypot(a.x-cam.x,a.z-cam.z)<2.35;
      if(near){
        const look=Math.atan2(cam.x-a.x,a.z-cam.z);
        a.angle+=Math.atan2(Math.sin(look-a.angle),Math.cos(look-a.angle))*Math.min(1,dt*5);
        continue;
      }
      if(p.wait>0){
        p.wait-=dt;
        if(view.ship){
          const lookBoat=Math.atan2((view.shipX||0)-a.x,a.z-(view.shipZ||32));
          a.angle+=Math.atan2(Math.sin(lookBoat-a.angle),Math.cos(lookBoat-a.angle))*Math.min(1,dt*3);
        }
        continue;
      }
      p.u=clamp(p.u+p.dir*p.speed*dt,0,1);p.dist+=dt*p.speed*p.len;a.walkPhase=p.dist*5.6;
      a.x=lerp(p.x0,p.x1,p.u);a.z=lerp(p.z0,p.z1,p.u);
      const heading=Math.atan2((p.x1-p.x0)*p.dir,-(p.z1-p.z0)*p.dir);
      a.angle+=Math.atan2(Math.sin(heading-a.angle),Math.cos(heading-a.angle))*Math.min(1,dt*5);
      if(p.u===0||p.u===1){p.dir*=-1;p.wait=2.0+p.seed*.6;}
      if(a.block)Object.assign(a.block,[a.x-.36,a.x+.36,a.z-.36,a.z+.36]);
      for(const t of a.followTargets||[]){t.x=a.x;t.z=a.z;}
      continue;
    }
    // Free-roaming crowd walker with full mutual NPC & player avoidance!
    if(p.wait>0){p.wait-=dt;continue;}
    const goalX=p.dir>0?p.x1:p.x0, goalZ=p.dir>0?p.z1:p.z0;
    const toGx=goalX-a.x, toGz=goalZ-a.z, gDist=Math.hypot(toGx,toGz);
    if(gDist<0.45){
      p.dir*=-1;
      p.wait=0.9+(p.seed*0.7)%2.2;
      continue;
    }
    const baseSpeed=p.speed*p.len;
    let vx=(toGx/gDist)*baseSpeed, vz=(toGz/gDist)*baseSpeed;
    // Keep walkers away from exit marker & task targets so they NEVER block task beacons!
    if(view.exitPos){
      const edx=a.x-view.exitPos[0], edz=a.z-view.exitPos[1], eDist=Math.hypot(edx,edz);
      if(eDist<2.35&&eDist>0.001){const ep=(2.35-eDist)/2.35;vx+=(edx/eDist)*2.6*ep;vz+=(edz/eDist)*2.6*ep;}
    }
    // Soft steering repulsion from player
    const pdx=a.x-cam.x, pdz=a.z-cam.z, pDist=Math.hypot(pdx,pdz);
    if(pDist<1.18&&pDist>0.001){
      const push=(1.18-pDist)/1.18;
      // Add lateral sidestep so walkers smoothly go around the player
      const nx=pdx/pDist, nz=pdz/pDist;
      const sideSign=(p.seed%2>1)?1:-1;
      vx+=(nx*1.85-nz*sideSign*1.15)*push;
      vz+=(nz*1.85+nx*sideSign*1.15)*push;
    }
    // Mutual avoidance from all other NPCs (no passing through each other!)
    for(const other of view.people){
      if(other===a)continue;
      const dx=a.x-other.x, dz=a.z-other.z;
      const d=Math.hypot(dx,dz);
      if(d<0.96&&d>0.001){
        const push=(0.96-d)/0.96;
        const nx=dx/d, nz=dz/d;
        const sideSign=(a.x+a.z>other.x+other.z)?1:-1;
        vx+=(nx*2.15-nz*sideSign*0.85)*push;
        vz+=(nz*2.15+nx*sideSign*0.85)*push;
      }
    }
    const vm=Math.hypot(vx,vz);
    if(vm>0.06){
      const spd=Math.min(baseSpeed*1.15,vm);
      const stepX=(vx/vm)*spd*dt, stepZ=(vz/vm)*spd*dt;
      const nx=a.x+stepX, nz=a.z+stepZ;
      const clearOther=(tx,tz)=>Math.hypot(tx-cam.x,tz-cam.z)>0.68&&!view.people.some(o=>o!==a&&Math.hypot(tx-o.x,tz-o.z)<0.64);
      let moved=0;
      const tc=!!p.templeCourt;
      if(!blocked(nx,nz,tc)&&clearOther(nx,nz)){
        a.x=nx;a.z=nz;moved=spd*dt;
      }else if(!blocked(nx,a.z,tc)&&clearOther(nx,a.z)){
        a.x=nx;moved=Math.abs(stepX);
      }else if(!blocked(a.x,nz,tc)&&clearOther(a.x,nz)){
        a.z=nz;moved=Math.abs(stepZ);
      }else{
        p.wait=0.55;
      }
      if(moved>0.001){
        p.dist+=moved;
        a.walkPhase=p.dist*5.6;
        const heading=Math.atan2(vx,-vz);
        a.angle+=Math.atan2(Math.sin(heading-a.angle),Math.cos(heading-a.angle))*Math.min(1,dt*6);
      }
    }
  }
}

function seatElder(actor){
  Object.assign(actor,{x:-2.65,z:6.42,angle:PI/2,seated:true,patrol:null,walkPhase:0,pose:'rest'});
  actor.mesh=humanMesh('grandpa',actor.masked,actor.ageBand,true,null,'rest');
  if(actor.block)Object.assign(actor.block,[-3.04,-2.26,6.04,6.80]);
  for(const target of actor.followTargets||[])Object.assign(target,{x:actor.x,z:actor.z});
}
function joinSupper(next){
  const a=sceneView.people.find(a=>a.person==='grandpa');
  if(current.id!=='home18'||!a||a.seated){next();return;}
  const x=a.x,z=a.z; a.patrol=null;
  const distance=Math.hypot(x+2.65,z-6.42);
  frameMotion(950*distance,(k,t)=>{
    a.x=lerp(x,-2.65,k);a.z=lerp(z,6.42,k);a.angle=Math.atan2(-2.65-x,z-6.42);a.walkPhase=t*distance*6;
  },()=>{seatElder(a);next();});
}
function installTelevision(view,spec,g){
  const retro=spec.year===2018,cx=retro?5.06:5.418,zc=retro?2.87:2.80,y=retro?1.54:1.43;
  const w=retro?1.14:1.62,h=retro?.85:.90;
  if(retro){
    box(g,5.52,1.54,2.80,.90,1.17,1.67,'#77533e');
    box(g,5.10,1.54,2.80,.105,1.09,1.57,'#403b35');
    for(const ky of [1.77,1.52])rod(g,[5.065,ky,2.15],[5.012,ky,2.15],.078,'#ba9874',12);
    for(let k=0;k<6;k++)box(g,5.036,1.18+k*.035,2.15,.016,.012,.14,'#242927');
    for(let k=0;k<9;k++)box(g,5.3+k*.055,2.127,2.76,.019,.015,.88,'#423c31');
  }else{
    box(g,5.53,1.43,2.8,.14,1.12,1.88,'#293d42');
    box(g,5.53,.85,2.8,.18,.45,.11,'#35494c');
  }
  const surface=geom();surface.art=artCanvas(480,270);surface.screen=true;
  const x=retro?5.039:cx;
  paintedQuad(surface,[x,y+h/2,zc+w/2],[x,y+h/2,zc-w/2],[x,y-h/2,zc-w/2],[x,y-h/2,zc+w/2]);
  view.tv={canvas:surface.art,retro,year:spec.year||2018,sceneId:spec.id||'',channel:view.lightsOff||spec.id==='familyVigil'?'off':'drama',lastFrame:-1};
  updateTelevision(view,0);
  view.customDraws.push({mesh:renderer.mesh(surface)});
}
function updateTelevision(view,now){
  const tv=view.tv;if(!tv)return;
  const f=tv.channel==='off'?0:Math.floor(now/100);
  if(f===tv.lastFrame&&tv.lastChannel===tv.channel)return;
  tv.lastFrame=f;tv.lastChannel=tv.channel;
  const c=tv.canvas,p=c.getContext('2d'),t=f/10;
  function fill(x,y,w,h,color){p.fillStyle=color;p.fillRect(x,y,w,h);}
  function oval(x,y,w,h,color,angle=0){p.fillStyle=color;p.beginPath();p.ellipse(x,y,w,h,angle,0,2*PI);p.fill();}
  function caption(str,x,y,size,color){p.font='bold '+size+'px system-ui,sans-serif';p.fillStyle=color;p.fillText(str,x,y);}
  function actor(x,y,scale,hair,jacket,talking,tilt=0,bun=false){
    p.save();p.translate(x,y);p.scale(scale,scale);p.rotate(tilt);
    oval(0,55,43,45,jacket);artPath(p,'M-22 27 L0 39 L22 27 L6 55 L0 69 L-8 51Z','#fbebd7');
    oval(0,0,44,44,hair);if(bun)oval(26,-35,16,15,hair);
    oval(0,7,39,34,'#edb28e');oval(-38,9,7,9,'#e6a180');oval(38,9,7,9,'#e6a180');
    artPath(p,'M-38 3 Q-46 -43 0 -42 Q42 -46 42 3 Q28 -3 21 -21 Q0 -2 -19 -1 L-13 -13 Q-25 -2 -38 3Z',hair);
    const blink=f%37===0?1:6;
    for(const s of [-1,1]){oval(s*15,8,4.4,blink,'#362e32');if(blink>1)oval(s*15-1,6,1.2,1.4,'#fff8d8');oval(s*25,17,7,3,'#e99783');}
    oval(0,14,4,3,'#d69070');oval(0,24,5,talking?2+Math.abs(Math.sin(t*15))*4.2:1.2,'#8c4b49');
    p.restore();
  }
  if(tv.channel==='off'){
    fill(0,0,480,270,'#192426');artPath(p,'M0 0H330L80 102H0Z','#202c2d');
  }else if(tv.channel==='drama'){
    const yr=tv.year||2018, sid=tv.sceneId||'';
    // Each home visit has its own curated playlist that rotates every 14 seconds!
    const playlists={
      home18:['soap','zhenhuan'],
      home21:['spongebob','viralNews','zhenhuan'],
      storm24:['nails','fruit','viralNews'],
      update24:['fruit','nails','bl'],
      home24:['bl','viralNews','fruit','nails']
    };
    const list=playlists[sid]||(yr===2021?['spongebob','viralNews']:yr===2024?['nails','fruit','bl','viralNews']:['soap','zhenhuan']);
    const showKey=list[Math.floor(t/14)%list.length];

    if(showKey==='spongebob'){
      // 2021: 海綿寶寶風格卡通《比奇堡日常》
      const beat=t%9, hop=Math.abs(Math.sin(t*4.2))*12;
      const sea=p.createLinearGradient(0,0,0,270);sea.addColorStop(0,'#2eb8d6');sea.addColorStop(.72,'#49d4e3');sea.addColorStop(1,'#e7d392');
      p.fillStyle=sea;p.fillRect(0,0,480,270);
      for(const [fx,fy,fc] of [[75,58,'#a2f0e8'],[395,52,'#c8a8f0'],[235,42,'#90e2b8']]){
        for(let k=0;k<5;k++){const a=k*PI*2/5+t*.15;oval(fx+Math.cos(a)*11,fy+Math.sin(a)*11,7,7,fc);}
        oval(fx,fy,5,5,'#fff4b8');
      }
      for(let i=0;i<10;i++){
        const bx=(i*53+Math.sin(t*2+i)*12)%480, by=230-((t*32+i*29)%220);
        p.strokeStyle='rgba(255,255,255,0.65)';p.lineWidth=2;p.beginPath();p.arc(bx,by,4+(i%3)*2.5,0,2*PI);p.stroke();
      }
      fill(0,196,480,74,'#e8d38e');
      oval(406,158,36,48,'#eb9634');
      for(let k=-2;k<=2;k++)artPath(p,`M${406+k*6} 112 Q${406+k*18} 82 ${406+k*24} 96`,'#49b856','#2d8a3b',2);
      oval(406,184,11,16,'#6197a8');
      const sx=175, sy=142-hop;
      p.save();p.translate(sx,sy);
      fill(-16,42,6,26,'#f7e64a');fill(10,42,6,26,'#f7e64a');
      oval(-16,70,11,6,'#222');oval(16,70,11,6,'#222');
      const waveA=Math.sin(t*8)*18;
      p.strokeStyle='#f7e64a';p.lineWidth=7;p.lineCap='round';
      p.beginPath();p.moveTo(-36,6);p.lineTo(-56,-14+waveA);p.moveTo(36,6);p.lineTo(58,-12-waveA);p.stroke();
      fill(-36,-44,72,72,'#f7e64a');p.strokeStyle='#b89e18';p.lineWidth=3;p.strokeRect(-36,-44,72,72);
      for(const [hx,hy,hr] of [[-24,-30,5],[24,-28,6],[-26,12,4],[25,10,5],[0,-34,4]])oval(hx,hy,hr,hr,'#c9b828');
      fill(-36,24,72,11,'#ffffff');fill(-36,35,72,13,'#8a5229');
      artPath(p,'M-5 24 L5 24 L7 38 L0 44 L-7 38Z','#d92e2e');
      for(const s of [-1,1]){
        oval(s*14,-16,13,14,'#ffffff');p.strokeStyle='#222';p.lineWidth=1.5;p.beginPath();p.ellipse(s*14,-16,13,14,0,0,2*PI);p.stroke();
        oval(s*14,-16,7,8,'#35a7e8');oval(s*14,-16,4,4.5,'#111');oval(s*14-2,-19,2,2,'#fff');
      }
      oval(0,-4,6,5,'#f7e64a');p.strokeStyle='#b89e18';p.lineWidth=1.5;p.stroke();
      p.strokeStyle='#8a2b2b';p.lineWidth=2.5;p.beginPath();p.arc(0,0,18,0.18*PI,0.82*PI);p.stroke();
      fill(-7,12,6,8,'#ffffff');fill(1,12,6,8,'#ffffff');
      p.restore();
      const px=312, py=156-Math.abs(Math.cos(t*3.2))*7;
      p.save();p.translate(px,py);
      artPath(p,'M0 -48 Q18 -14 34 24 Q20 44 0 42 Q-20 44 -34 24 Q-18 -14 0 -48Z','#f58ea8','#c95c78',2);
      fill(-28,16,56,22,'#88d452');oval(-10,27,6,5,'#9c59d1');oval(14,24,5,5,'#9c59d1');
      for(const s of [-1,1]){oval(s*9,-12,6,9,'#fff');oval(s*9,-12,3,4.5,'#111');}
      oval(0,6,9,beat>4.5?6:3,'#8a2b2b');
      p.restore();
      fill(12,12,116,28,'#f0b528');caption('比奇堡日常',20,33,18,'#263445');
      fill(0,235,480,35,'#154963');p.textAlign='center';
      caption(beat<3?'我準備好了！我準備好了！':beat<6?'派大星，今天我們去抓水母吧！':'好耶！抓完水母去吃美味蟹堡！',240,259,18,'#fff8c7');p.textAlign='left';

    }else if(showKey==='nails'){
      // 2024: AI 指甲劇《指尖宮鬥》（完全依照參考圖：古裝手指頭美女，頭頂超大美甲！左邊委屈粗糙灰甲 vs 右邊得意碎鑽粉甲！）
      const beat=t%9, rightTalk=beat<4.5;
      // Warm palace red-brown brick wall background
      const bg=p.createLinearGradient(0,0,0,270);bg.addColorStop(0,'#4f2720');bg.addColorStop(1,'#321814');
      p.fillStyle=bg;p.fillRect(0,0,480,270);
      p.strokeStyle='rgba(0,0,0,0.22)';p.lineWidth=2;
      for(let y=30;y<220;y+=38){p.beginPath();p.moveTo(0,y);p.lineTo(480,y);p.stroke();}
      fill(0,190,480,80,'#4f545e');

      // LEFT CHARACTER: Sad Qing-costume finger-head girl with dull cracked gray-pink nail
      p.save();p.translate(148,150+Math.sin(t*2)*2);
      // Gray-lavender Qing mandarin robe
      artPath(p,'M-82 110 Q-70 30 -25 22 L25 22 Q70 30 82 110Z','#b7aeb0','#7d7378',2);
      artPath(p,'M-22 22 L0 36 L22 22 L12 58 L-12 58Z','#d4ccd0','#8d8289',1.5);
      // Elongated thumb-shaped head rising tall!
      artPath(p,'M-56 12 Q-58 -52 -32 -128 Q0 -144 32 -128 Q56 -52 52 12 Q34 42 0 44 Q-34 42 -56 12Z','#f2c8b4','#c99982',2);
      oval(-57,10,9,13,'#ebbba5'); // Cute ear
      // Plain dull gray-pink cracked nail on top of forehead!
      const gNail=p.createLinearGradient(-22,-130,28,-50);
      gNail.addColorStop(0,'#d9c5c4');gNail.addColorStop(.6,'#c49d9e');gNail.addColorStop(1,'#968080');
      p.fillStyle=gNail;p.beginPath();p.ellipse(4,-86,32,46,0.06,0,2*PI);p.fill();
      p.strokeStyle='#7a6363';p.lineWidth=2;p.stroke();
      // Tiny crack lines on the gray nail
      p.strokeStyle='#635151';p.lineWidth=1.5;p.beginPath();p.moveTo(16,-54);p.lineTo(25,-63);p.lineTo(20,-48);p.stroke();
      oval(-10,-104,6,18,'rgba(255,255,255,0.28)',-.18);
      // Sad worried face looking down
      p.strokeStyle='#4a332b';p.lineWidth=3.5;p.lineCap='round';
      p.beginPath();p.moveTo(-36,-10);p.lineTo(-10,-18);p.moveTo(10,-18);p.lineTo(36,-10);p.stroke();
      for(const s of [-1,1]){
        oval(s*21,0,10,6,'#fff');oval(s*21,1,5.5,4.5,'#3b241d');
        p.strokeStyle='#2b1812';p.lineWidth=2.5;p.beginPath();p.arc(s*21,0,10,PI,0);p.stroke();
      }
      oval(0,14,4,3,'#d9957e');
      // Sad little mouth (moves when she defends herself)
      oval(0,27,rightTalk?7:9,rightTalk?2.2:4+Math.abs(Math.sin(t*14))*3,'#b56565');
      // Clasped hands in front of chest
      oval(-10,72,18,14,'#f0c4ae');oval(10,72,18,14,'#e8b8a0');
      p.restore();

      // RIGHT CHARACTER: Smug laughing Qing-costume finger-head lady with sparkling rhinestone pink nail!
      p.save();p.translate(342,144+Math.sin(t*5)*3);p.rotate(rightTalk?Math.sin(t*6)*0.03:0);
      // Pastel pink Qing silk robe + floral handkerchief
      artPath(p,'M-78 116 Q-64 34 -22 24 L26 24 Q68 34 80 116Z','#e8b6cf','#b87f9d',2);
      // Elongated thumb-head leaning slightly left to mock!
      artPath(p,'M-56 8 Q-62 -60 -36 -136 Q-4 -152 30 -132 Q58 -58 54 12 Q36 44 0 46 Q-36 44 -56 8Z','#f6cfb9','#cfa089',2);
      // Glittering pink rhinestone nail on top!
      const pNail=p.createLinearGradient(-34,-142,26,-48);
      pNail.addColorStop(0,'#ffe3f2');pNail.addColorStop(.45,'#f5a9cc');pNail.addColorStop(1,'#c77ca8');
      p.fillStyle=pNail;p.beginPath();p.ellipse(-8,-94,33,50,-0.08,0,2*PI);p.fill();
      p.strokeStyle='#fff0f8';p.lineWidth=2.5;p.stroke();
      // Sparkling rhinestones & glitter dots!
      for(let g=0;g<18;g++){
        const gx=-26+((g*17)%38), gy=-128+((g*23)%68);
        const tw=0.5+0.5*Math.sin(t*11+g*1.7);
        oval(gx,gy,2.2+tw*2.2,2.2+tw*2.2,g%3===0?'#ffffff':g%3===1?'#ffe082':'#b8f2ff');
      }
      // Purple teardrop earring
      oval(-44,44,5,8,'#a96be0');
      // Smug arched eyebrows & winged eyes looking left at the gray nail!
      p.strokeStyle='#3d241c';p.lineWidth=3.5;p.lineCap='round';
      p.beginPath();p.moveTo(-42,-18);p.quadraticCurveTo(-24,-26,-8,-16);p.moveTo(8,-18);p.quadraticCurveTo(26,-28,42,-16);p.stroke();
      for(const s of [-1,1]){
        oval(s*20,-2,12,7.5,'#fff');oval(s*20-4,-2,5.5,5.5,'#2e1a14');oval(s*20-6,-4,2,2,'#fff');
        p.strokeStyle='#1f110d';p.lineWidth=3;p.beginPath();p.moveTo(s*20-12,-4);p.quadraticCurveTo(s*20,-11,s*20+13,-5);p.stroke();
      }
      // Big laughing open mouth!
      const laughH=rightTalk?11+Math.abs(Math.sin(t*14))*5:6;
      oval(0,22,18,laughH,'#6e1b28');fill(-12,14,24,4,'#ffffff');
      // Waving silk floral handkerchief
      p.save();p.translate(-42,66);p.rotate(-0.25+Math.sin(t*7)*0.12);
      fill(-18,-10,38,52,'#f7efe8');oval(0,18,8,8,'#e88ca8');
      p.restore();
      p.restore();

      fill(12,12,148,28,'#d93b6b');caption('AI短劇 · 指尖宮鬥',20,32,16,'#fff5f8');
      // Classic bold white-with-black-stroke AI short-drama subtitle
      const nailSub=beat<3?'連個碎鑽都貼不起的粗糙灰甲！':beat<6?'妹妹，妳這副素甲怎麼見人啊～':'哼！我這叫極簡裸透風好嗎！';
      p.font='900 22px system-ui,sans-serif';p.textAlign='center';
      p.strokeStyle='#000000';p.lineWidth=5;p.strokeText(nailSub,240,248);
      p.fillStyle='#ffffff';p.fillText(nailSub,240,248);p.textAlign='left';

    }else if(showKey==='fruit'){
      // 2024: AI 水果劇《熱帶水果戀曲》（完全依照參考圖：鳳梨妹抱著戴墨鏡穿花襯衫的驚訝香蕉哥，周圍蘋果/葡萄/青檸水果路人震驚張大嘴！）
      const beat=t%9;
      // Tropical sunset party bokeh backdrop
      const bg=p.createLinearGradient(0,0,0,270);bg.addColorStop(0,'#2c1b4d');bg.addColorStop(.55,'#6b325c');bg.addColorStop(1,'#3a2138');
      p.fillStyle=bg;p.fillRect(0,0,480,270);
      for(let i=0;i<14;i++)oval((i*41)%480,24+(i*29)%110,12+(i%3)*6,12+(i%3)*6,'rgba(255,204,102,0.22)');

      // Background shocked red apple (left-back) & shocked purple grape lady (far right) & shocked green-haired lime (bottom-left)
      const shockedFruit=(x,y,rx,ry,col,hairCol,tilt=0)=>{
        p.save();p.translate(x,y+Math.sin(t*4+x)*2);p.rotate(tilt);
        oval(0,0,rx,ry,col);
        if(hairCol)artPath(p,`M${-rx} -6 Q0 ${-ry-16} ${rx} -6 Q0 ${-ry*.6} ${-rx} -6Z`,hairCol);
        for(const s of [-1,1]){oval(s*rx*.34,-ry*.14,rx*.22,ry*.22,'#fff');oval(s*rx*.34,-ry*.14,rx*.1,ry*.12,'#111');}
        oval(0,ry*.36,rx*.24,ry*.32,'#2a0a0f'); // Wide-open shocked O mouth!
        p.restore();
      };
      shockedFruit(74,132,38,44,'#d94b34','#5c7a32',-.08);
      shockedFruit(432,162,34,42,'#d990b8','#7d442b',.08);
      shockedFruit(48,208,34,40,'#e8b85a','#3d9e48',-.1);

      // PINEAPPLE GIRL (left-center, glamorous, green spiky crown, smiling slyly & hugging Banana Guy!)
      p.save();p.translate(182,148+Math.sin(t*3)*2);
      // Spiky green pineapple leaf crown
      for(let k=-4;k<=4;k++){
        p.save();p.translate(k*6,-46);p.rotate(k*0.18+Math.sin(t*3+k)*0.04);
        artPath(p,'M-10 12 Q0 -48 10 12Z',k%2?'#4fb83d':'#74d448','#266920',1.5);
        p.restore();
      }
      // Golden pineapple head with criss-cross texture
      oval(0,0,54,56,'#f2b929');
      p.strokeStyle='rgba(181,105,12,0.45)';p.lineWidth=2;
      for(let d=-36;d<=36;d+=18){p.beginPath();p.moveTo(d-20,-42);p.lineTo(d+20,42);p.moveTo(d+20,-42);p.lineTo(d-20,42);p.stroke();}
      // Glamorous eyes looking right at Banana Guy + sly smile
      for(const s of [-1,1]){
        oval(s*20,-4,14,10,'#fff');oval(s*20+4,-4,7,7,'#2d8a4e');oval(s*20+5,-4,4,4,'#111');oval(s*20+2,-7,2.2,2.2,'#fff');
        p.strokeStyle='#3d1e0a';p.lineWidth=3.5;p.beginPath();p.moveTo(s*20-14,-16);p.quadraticCurveTo(s*20,-22,s*20+14,-15);p.stroke();
      }
      p.strokeStyle='#8c2222';p.lineWidth=3;p.fillStyle='#fff';
      p.beginPath();p.arc(2,14,18,0.12*PI,0.88*PI);p.closePath();p.fill();p.stroke();
      // Gold necklace & tropical yellow dress
      oval(0,78,44,44,'#f0b323');
      p.strokeStyle='#ffe270';p.lineWidth=4;p.beginPath();p.arc(0,56,22,0.15*PI,0.85*PI);p.stroke();
      p.restore();

      // BANANA GUY (right-center, bright yellow, black sunglasses on forehead, Hawaiian shirt, totally shocked!)
      p.save();p.translate(306,144+Math.sin(t*7)*1.5);
      // Tall curved banana head & stem
      artPath(p,'M-20 -114 L20 -114 L26 -86 Q56 -48 56 38 L-56 38 Q-56 -48 -26 -86Z','#ffe135','#c99e10',2);
      // Black sunglasses resting on forehead!
      fill(-44,-82,38,24,'#1f1f24');fill(6,-82,38,24,'#1f1f24');fill(-6,-76,12,5,'#1f1f24');
      fill(-38,-78,12,6,'rgba(255,255,255,0.28)');fill(12,-78,12,6,'rgba(255,255,255,0.28)');
      // Huge shocked eyes & open O mouth!
      for(const s of [-1,1]){
        oval(s*22,-22,17,19,'#ffffff');oval(s*22+2,-20,9,11,'#5c2012');oval(s*22+2,-20,5,6,'#111');oval(s*22-2,-25,3,3,'#fff');
      }
      oval(0,14,11,beat>4.5?14:9,'#290b0b');
      // Hawaiian floral shirt
      artPath(p,'M-68 118 L-54 44 L54 44 L72 118Z','#f5efe2','#b8a890',2);
      for(const [fx,fy,fc] of [[-32,74,'#38a37f'],[28,68,'#e86f51'],[0,92,'#3d85c6'],[42,96,'#52b788']])oval(fx,fy,11,9,fc);
      p.restore();

      fill(12,12,148,28,'#e88b23');caption('AI短劇 · 熱帶水果戀',20,32,16,'#fff8e6');
      fill(0,235,480,35,'#261430');p.textAlign='center';
      caption(beat<3?'鳳梨妹：香蕉哥，今晚你是我的！':beat<6?'香蕉哥：等等！大家都在看啊！！':'蘋果路人：天啊！這進展也太快了吧！',240,259,17,'#ffe99e');p.textAlign='left';

    }else if(showKey==='zhenhuan'){
      // 經典宮廷劇《後宮甄嬛傳》
      const beat=t%8;
      const bg=p.createLinearGradient(0,0,0,270);bg.addColorStop(0,'#75221d');bg.addColorStop(1,'#c78f4a');
      p.fillStyle=bg;p.fillRect(0,0,480,270);
      // Palace red pillars & golden lattice window
      fill(18,0,34,270,'#8c1d18');fill(428,0,34,270,'#8c1d18');
      fill(150,24,180,100,'#f2d699');p.strokeStyle='#8c4a1d';p.lineWidth=3;p.strokeRect(150,24,180,100);
      // Left: Emperor (golden dragon robe + Qing hat)
      p.save();p.translate(152,146);
      oval(0,56,48,46,'#d9a528');fill(-14,22,28,40,'#b3241d');
      oval(0,6,34,34,'#f0c09a');
      artPath(p,'M-44 -12 Q0 -48 44 -12Z','#2b2626');oval(0,-36,7,7,'#d9342b');
      for(const s of [-1,1]){oval(s*12,4,4,4.5,'#221a18');}
      oval(0,22,5,beat<4?4+Math.abs(Math.sin(t*12))*3:1.5,'#7a3b34');
      p.restore();
      // Right: Consort with ornate Qing "旗頭" headdress + tassels!
      p.save();p.translate(324,144+Math.sin(t*4)*2);
      oval(0,56,46,46,'#b53b54');fill(-16,24,32,20,'#f5e4c3');
      // Ornate Qing Flag-Head (旗頭) + pink flowers + gold tassels
      fill(-52,-38,104,26,'#1f1c20');oval(-26,-26,11,11,'#f27999');oval(26,-26,11,11,'#f27999');oval(0,-30,12,12,'#ffd166');
      fill(-52,-12,4,36,'#e8b948');fill(48,-12,4,36,'#e8b948');
      oval(0,6,33,34,'#f5c9a8');
      for(const s of [-1,1]){oval(s*12,4,4,5,'#221a18');oval(s*20,14,6,3,'#ee8b8b');}
      oval(0,22,6,beat>=4?4+Math.abs(Math.sin(t*14))*4:1.5,'#b53b4a');
      p.restore();
      fill(12,12,130,28,'#8c1d18');caption('後宮甄嬛傳',22,33,18,'#ffe399');
      fill(0,235,480,35,'#381312');p.textAlign='center';
      caption(beat<4?'皇上：妳到底還有多少驚喜是朕不知道的？':'皇后：臣妾做不到啊！！',240,259,18,'#fff4d6');p.textAlign='left';

    }else if(showKey==='bl'){
      // 浪漫 BL 劇《心跳的距離》（兩個男生在溫暖床邊深情對視講曖昧的話！）
      const beat=t%9;
      const bg=p.createLinearGradient(0,0,0,270);bg.addColorStop(0,'#2a223b');bg.addColorStop(1,'#4d375c');
      p.fillStyle=bg;p.fillRect(0,0,480,270);
      // Warm bedside lamp glow & soft pillows/blanket
      oval(240,120,210,110,'rgba(255,200,170,0.16)');
      fill(20,146,440,110,'#f2e6dc'); // Cozy white/cream bedsheets
      oval(140,164,74,34,'#ffffff');oval(340,164,74,34,'#ffffff'); // Soft pillows
      fill(20,188,440,68,'#8aa2bf'); // Soft duvet blanket
      // Floating pastel hearts & sparkles
      for(let i=0;i<7;i++){
        const hx=140+i*34+Math.sin(t*2.2+i)*10, hy=125-((t*24+i*22)%95);
        caption('♥',hx,hy,14+(i%2)*4,i%2?'#ff8fab':'#ffd6e0');
      }
      // Boy A (left, leaning in with soft dark hair, looking right into Boy B's eyes)
      p.save();p.translate(166,136);p.rotate(0.14);
      oval(0,48,36,34,'#4d6b8a');oval(0,0,38,36,'#f4c7a8');
      artPath(p,'M-38 -2 Q-42 -42 2 -40 Q42 -40 38 0 Q20 -18 -2 -16 Q-22 -14 -38 -2Z','#2b252c');
      // Soft eyes gazing right + blush!
      oval(12,4,5,5.5,'#261c24');oval(-8,4,5,5.5,'#261c24');oval(13,2,1.6,1.6,'#fff');oval(-7,2,1.6,1.6,'#fff');
      oval(20,13,8,4,'rgba(245,130,145,0.55)');oval(-14,13,8,4,'rgba(245,130,145,0.55)');
      oval(4,20,5,beat<4.5?3.5+Math.abs(Math.sin(t*11))*2.5:1.5,'#b56565');
      p.restore();
      // Boy B (right, warm brown hair, blushing shyly, gazing left into Boy A's eyes)
      p.save();p.translate(314,136);p.rotate(-0.14);
      oval(0,48,36,34,'#e3d5ca');oval(0,0,38,36,'#f6ceb2');
      artPath(p,'M-38 0 Q-42 -40 0 -42 Q42 -42 38 -2 Q22 -14 2 -16 Q-20 -18 -38 0Z','#634636');
      oval(-12,4,5,5.5,'#261c24');oval(8,4,5,5.5,'#261c24');oval(-13,2,1.6,1.6,'#fff');oval(7,2,1.6,1.6,'#fff');
      oval(-20,13,9,4.5,'rgba(255,115,138,0.65)');oval(14,13,9,4.5,'rgba(255,115,138,0.65)');
      oval(-4,20,5,beat>=4.5?3.5+Math.abs(Math.sin(t*11))*2.5:1.5,'#c46872');
      p.restore();
      fill(12,12,136,28,'#c95b84');caption('深夜劇 · 心跳距離',20,32,16,'#fff2f7');
      fill(0,235,480,35,'#261933');p.textAlign='center';
      caption(beat<3?'「你靠這麼近……我怎麼睡得著啦。」':beat<6?'「笨蛋，你心跳聲比冷氣還大聲喔。」':'「那……今晚不要關燈，看著我就好。」',240,259,17,'#ffe3ee');p.textAlign='left';

    }else if(showKey==='viralNews'){
      // 特別新聞：獨立遊戲《火照歸港》掀起網路熱潮！
      const beat=t%8;
      fill(0,0,480,270,'#173a54');for(let j=0;j<6;j++)fill(j*92-90,30,72,165,j%2?'#255470':'#2f627d');
      // News inset screen showing the game "火照歸港" & glowing King Boat!
      fill(180,32,286,154,'#f0dcb4');fill(186,38,274,142,'#192838');
      oval(418,64,14,14,'#ffd885');
      artPath(p,'M205 128 Q275 154 388 134 L444 106 Q434 134 414 148 Q324 172 225 148Z','#b83625','#e8b84b',2);
      artPath(p,'M222 136 Q320 162 426 126',null,'#f5cf6b',3.5);
      fill(204,52,188,42,'rgba(20,16,12,0.82)');
      caption('火照歸港',218,80,24,'#ffd97d');
      caption('★ 爆紅熱議 #東港迎王',212,110,14,'#a8e6cf');
      actor(95,108,1.28,'#3c3339','#bc6555',true,0,true);
      fill(0,192,480,78,'#132e42');fill(0,192,480,5,'#f0be59');
      fill(15,12,62,23,'#c9382e');caption('LIVE',23,30,17,'#fff9e7');caption('港灣新聞',86,29,17,'#f2e8d2');
      caption('《火照歸港》掀起網路熱潮！',16,229,23,'#fff5d6');
      caption(beat<4?'網路焦點 ／ 3D 東港迎王遊戲感動萬人，網友淚推太想阿公':'網路焦點 ／ 動森畫風還原迎王祭典，破十萬人打卡朝聖',16,256,14,'#b8dce3');

    }else{
      // 2018: 經典台灣八點檔《港邊人家》
      const beat=t%8,slap=beat>3&&beat<3.6?Math.sin((beat-3)/.6*PI):0;
      const grad=p.createLinearGradient(0,0,0,270);grad.addColorStop(0,'#cb917b');grad.addColorStop(1,'#f0ce9b');p.fillStyle=grad;p.fillRect(0,0,480,270);
      fill(32,22,116,128,'#775343');fill(39,28,102,115,'#acd1cd');fill(88,28,5,116,'#eee0ba');fill(39,82,103,4,'#eee0ba');
      fill(296,29,99,69,'#876242');fill(301,34,89,59,'#f4d6a2');
      oval(359,60,14,13,'#df9373');artPath(p,'M303 91 Q325 48 340 73 Q353 51 391 91Z','#789b89');
      fill(0,179,480,64,'#7c8180');fill(18,169,435,23,'#8f9b8a');
      actor(153,134,1.45,'#4c3738','#427c78',beat<3,0,true);
      actor(316+slap*14,134,1.45,'#604232','#995246',beat>4,.23*slap);
      const handX=195+slap*83,handY=185-slap*54;
      p.strokeStyle='#427c78';p.lineWidth=23;p.lineCap='round';p.beginPath();p.moveTo(179,190);p.lineTo(handX,handY);p.stroke();oval(handX,handY,13,10,'#ecc09b',-.45);
      if(slap>.72){artPath(p,'M274 113 l-12 -12 14 3 -3 -13 13 15','#ffe2a0');}
      fill(12,12,101,28,'#67444b');caption('港邊人家',22,33,19,'#ffebc1');
      fill(0,235,480,35,'#473539');p.textAlign='center';caption(beat<3?'那封信……是妳拿走的？':beat<4?'妳還敢問我！':'我跑了三趟郵局，只是想把信寄給妳啊！',240,259,18,'#fff8e9');p.textAlign='left';
    }
  }else{
    const weather=tv.channel==='weather';
    fill(0,0,480,270,'#19445b');for(let j=0;j<6;j++)fill(j*92-90,30,72,165,j%2?'#2d6176':'#366d7e');
    fill(180,35,286,153,'#e8dabc');fill(186,41,274,141,weather?'#244c66':'#b3d4cb');
    if(weather){
      p.save();p.beginPath();p.rect(186,41,274,141);p.clip();
      for(let i=0;i<10;i++)fill(188+i*32,41,1,142,'#527789');for(let i=0;i<5;i++)fill(186,46+i*32,274,1,'#527789');
      artPath(p,'M363 53 Q359 78 347 98 Q331 133 323 130 Q320 114 330 93 Q345 63 363 53Z','#79a98e');
      for(let arm=0;arm<4;arm++)for(let k=0;k<30;k++){
        const r=3+k*2,a=t*.25+arm*PI/2+k*.087;oval(303+Math.cos(a)*r,118+Math.sin(a)*r*.70,4+k*.18,3+k*.13,['#e6f2eacc','#d7dfd9b0','#a8ced9ad'][k%3]);
      }oval(303,118,3,3,'#497089');p.restore();
    }else{
      fill(186,149,274,33,'#619a9a');oval(421,70,15,15,'#f1d395');
      artPath(p,'M195 120 Q259 149 372 129 L445 102 Q435 131 414 145 Q324 173 227 148Z','#a54836','#805334',2);
      artPath(p,'M211 133 Q310 163 429 123',null,'#ecc56b',4);oval(420,124,7,5,'#fff0ce');oval(421,124,2,3,'#323d3b');
      for(const [x,top,bot] of [[269,60,134],[333,48,140],[389,73,132]]){
        fill(x,top,3,bot-top,'#8b6441');artPath(p,'M'+x+' '+top+' q-25 19 -39 54 l39 -5z','#f4dca4','#ac865e',2);
      }
    }
    actor(95,106,1.28,'#3c3339','#bc6555',true,0,true);
    fill(0,194,480,76,'#18394e');fill(0,194,480,5,'#dbb276');fill(15,13,60,23,'#b4453c');caption('LIVE',22,31,17,'#fff9e7');
    caption('港灣新聞',85,30,17,'#f2e8d2');caption(weather?'山陀兒逼近　兩區遶境停止':'東港迎王　遷船分流觀禮',17,231,25,'#fff6db');
    caption(weather?'氣象快訊　／　十月一日':'地方現場　／　十月三十日',18,256,15,'#bad7d9');
  }
  if(tv.retro&&tv.channel!=='off'){
    fill(0,0,480,270,'#bd8a4629');for(let j=0;j<270;j+=4)fill(0,j,480,1,'#322b3545');
    const v=p.createRadialGradient(240,135,92,240,135,268);v.addColorStop(0,'transparent');v.addColorStop(1,'#221d2599');p.fillStyle=v;p.fillRect(0,0,480,270);
  }
  c.revision=(c.revision||0)+1;
}
function buildView(spec) {
  if(!renderer) return null;
  const g=geom();
  const view = {id:spec.id,year:spec.year,lightsOff:spec.id==='back21',name:spec.zone,style:spec.style,people:[],signs:[],street:spec.zone==='street'||spec.zone==='temple',ritual:null,blocks:[]};
  const y=spec.year||2018;
  view.drizzle=!!(y===2024&&spec.id==='street24'&&view.street);
  if(spec.zone==='house'){
    view.customDraws=[];
    view.props={};
    // Helper to create dynamic removable/animatable 3D props on tables & window
    const makeProp=(id,fn,x=0,y=0,z=0,hidden=false)=>{
      const pg=geom();fn(pg);
      const d={id,mesh:renderer.mesh(pg),x,y,z,angle:0,tilt:0,unfold:1,hidden};
      view.customDraws.push(d);view.props[id]=d;return d;
    };
    const isDoneIn=(tid)=>(game.done?.[spec.id]||[]).includes(tid);
    // 5. Dynamic 3D sliding window sashes in storm24 (start open/ajar, smoothly slide shut when 'window' completes!)
    if(spec.id==='storm24'){
      const closed=isDoneIn('window');
      view.windowClosed=closed;
      view.windowAnim=closed?1:0;
      const sash=(pg)=>{
        box(pg,0,0,0,1.28,1.34,.06,'#7a634f');
        box(pg,0,0,0,1.12,1.18,.08,'#8cb3bc',.14);
      };
      makeProp('winL',sash,closed?-0.24:-0.92,1.95,10.60,false);
      makeProp('winR',sash,closed?1.04:1.72,1.95,10.60,false);
      makeProp('latch',pg=>{box(pg,0,0,0,.18,.038,.046,'#c3a477');},.40,1.68,10.53,!closed);
    }
    view.blocks.push(...houseGeometry(g,spec,view));
    view.bounds=[-5.70,5.70,-.92,10.15];
  } else if(spec.zone==='desk'){makeDesk(g,view);
  } else if(['rail','car','station'].includes(spec.zone)){
    transport(g,spec.zone);
    view.bounds=[-.2,.2,0,.2];
    if(spec.zone==='car'){
      view.driveStarted=visualTime;view.roadside=Array.from({length:4},(_,i)=>buildRoadside(i));
    }else if(spec.zone==='rail'){
      const p=geom();
      cyl(p,0,0,0,.073,4.7,'#657468',6);
      box(p,0,4.15,0,1.01,.103,.08,'#657468');
      streetTree(p,1.9,.8,.76);
      // Taiwanese countryside house & utility shed scrolling smoothly past the train window!
      distantBuilding(p,9.5,2.4,5.8,5.4,6.2,'#b3b59e',false);
      streetTree(p,5.6,-2.4,.88);
      view.travel=renderer.mesh(p);
    }
  } else if(spec.zone==='easter_beach'){
    beach(g,false);
    view.shipX=0;view.shipZ=29.6;view.shipAngle=-.13;
    view.ship=buildBoat(2024,false);
    view.ritual={elapsed:26,postview:true};
    // Field preparation table near the charred King Boat with CubeSat & burnt wood relic
    box(g,-1.4,.52,19.4,1.7,.08,.95,'#866a4c');
    for(const dx of [-.72,.72])for(const dz of [-.38,.38])box(g,-1.4+dx,.25,19.4+dz,.08,.50,.08,'#5e4934');
    // Open CubeSat casing + glowing piece of charred King Boat wood on the table
    box(g,-1.4,.72,19.4,.42,.34,.56,'#d8aa4e',.25);
    box(g,-1.4,.91,19.4,.14,.09,.28,'#3d2418',.35);
    box(g,-1.4,.89,19.4,.32,.04,.44,'#ffcf82',.85);
    // Group of 5 people (craftsman, guide, students/researchers) gathered around the relic
    view.people.push(
      {x:-2.35,z:19.8,angle:1.2,mesh:humanMesh('craft',false,2)},
      {x:-.45,z:19.7,angle:-1.3,mesh:humanMesh('guide',false,1)},
      {x:-1.85,z:20.45,angle:2.7,mesh:humanMesh('crew',false,0)},
      {x:-.92,z:20.38,angle:-2.6,mesh:humanMesh('child',false,2)},
      {x:-2.65,z:18.9,angle:.75,mesh:humanMesh('aunt',false,1)}
    );
    view.bounds=[-20,20,-6,30];
  } else if(spec.zone==='easter_pad'){
    buildLaunchPadMesh(g);
    view.customDraws=[{id:'falcon9',mesh:buildFalcon9Mesh(),x:0,y:2.0,z:26.0,angle:0,tilt:0,unfold:1}];
    view.bounds=[-40,40,-40,80];
  } else if(spec.zone==='easter_space'){
    view.customDraws=[
      {id:'earth',mesh:buildEarthMesh(),x:0,y:-12.8,z:28.5,angle:.18,tilt:0,unfold:1},
      {id:'satBody',mesh:buildCubeSatBodyMesh(),x:0,y:1.6,z:9.5,angle:.4,tilt:.15,unfold:1},
      {id:'wingL',mesh:buildSolarWingMesh(-1),x:0,y:1.6,z:9.5,angle:.4,tilt:.15,unfold:1},
      {id:'wingR',mesh:buildSolarWingMesh(1),x:0,y:1.6,z:9.5,angle:.4,tilt:.15,unfold:1}
    ];
    view.bounds=[-40,40,-40,80];
  } else if(spec.zone==='sea'||spec.zone==='title'){
    beach(g,spec.zone==='title');
    view.shipX = spec.zone==='title' ? 4.2 : 0;
    view.shipZ=29.6;view.shipAngle=spec.zone==='title'?-.97:-.13;
    view.ship=buildBoat(y,false,false,spec.zone==='title');
    view.bounds=[-20,20,-6,16.10];
    if(spec.zone==='sea'){
      // Police officers & temple crew human wall (警察 + 指揮科/七角頭轎班人牆) standing inside the yellow caution tape watching the crowd!
      const wallXs=[-16.5,-13.0,-9.5,-6.0,-2.6,0.8,4.2,7.6,11.0,14.5,17.2];
      wallXs.forEach((wx,idx)=>{
        const role = idx%3===0 ? 'police' : idx%3===1 ? 'yellowCrew' : 'pinkCrew';
        view.people.push({x:wx,z:17.55,angle:0,walk:false,extra:true,templeGuest:true,behavior:'watch',mesh:humanMesh(role,y===2021,0,false,null,'rest')});
      });
    }
  } else {
    streetGeometry(g,spec.zone,view.drizzle?(spec.style==='eve'?'duskRain':'rain'):spec.style);
    view.bounds=[-9.14,9.14,-3,spec.zone==='temple'?40:49];
    if(spec.boat){view.shipX=2.4;view.shipZ=32;view.shipAngle=-PI/2;view.ship=buildBoat(y,true);view.blocks.push([-.72,5.52,19.4,41.3]);}
    if(spec.boat){
      // Close-guard King Boat pushers in pink shirts & blue caps (粉紅衣+藍鴨舌帽王船組)
      for(const side of [-1,1])for(const dz of [-5.2,-1.8,1.8,5.2]){
        const x=2.4+side*2.42,z=32+dz;
        view.people.push({pusher:true,x,z,angle:-side*.63,phase:dz+side,mesh:humanMesh('pinkCrew',y===2021,(y-2018)/3,false,null,'push')});
      }
      // Full daytime 遷船遶境 procession (開路鼓吹班、王爺旗隊、黃衣紅緞帶斗笠七角頭轎班 + 後方溫府千歲神轎!)
      if(spec.id==='walk18'||spec.id==='people21'||spec.id==='march24'){
        const msk=y===2021;
        // Front musicians (神樂團吹班: suona horns, gongs, flags) & yellow-uniform conical-hat escorts leading ahead of the King Boat!
        const frontTeam=[
          [0.6,17.2,'suona'],[2.4,16.5,'gong'],[4.1,17.2,'suona'],
          [0.3,18.9,'flag'],[4.4,18.9,'flag'],
          [0.5,20.8,'rest'],[4.3,20.8,'rest'],
          [0.4,22.4,'rest'],[4.4,22.4,'rest']
        ];
        for(const [fx,fz,fpose] of frontTeam){
          if((spec.actors||[]).some(a=>Math.hypot(a.x-fx,a.z-fz)<1.5))continue;
          view.people.push({x:fx,z:fz,angle:0,walk:false,extra:true,behavior:fpose==='rest'?'watch':'chat',mesh:humanMesh('yellowCrew',msk,0,false,null,fpose)});
        }
        // Rear escort: Ornate 3D 溫府千歲神轎 (palanquin sedan chair) carried by 4 yellowCrew bearers behind the King Boat!
        const palZ=44.2, palX=2.4;
        if(spec.zone==='street'){
          // Golden-red 3D temple palanquin + carrying poles
          box(g,palX,1.18,palZ,1.18,1.12,1.18,'#a8281c');
          box(g,palX,1.18,palZ,1.24,.14,1.24,'#f0c446',.16);
          roof(g,palX,1.76,palZ,1.52,1.52,.44,'#d99d2b','#ffd86b');
          for(const s of [-1,1])rod(g,[palX+s*.68,.88,palZ-2.3],[palX+s*.68,.88,palZ+2.3],.045,'#9c6b3b',8);
          view.blocks.push([palX-1.0,palX+1.0,palZ-2.4,palZ+2.4]);
          for(const sx of [-.68,.68])for(const sz of [-1.75,1.75]){
            view.people.push({x:palX+sx,z:palZ+sz,angle:0,walk:false,extra:true,behavior:'watch',mesh:humanMesh('yellowCrew',msk,0,false,null,'push')});
          }
          for(const sx of [-1.8,1.8])view.people.push({x:palX+sx,z:palZ+2.9,angle:0,walk:false,extra:true,behavior:'watch',mesh:humanMesh('yellowCrew',msk,0,false,null,'flag')});
        }
      }
    }
    // No fences around the street King Boat — real-world crowds surround the boat directly!
    for(const z of [3,12,19,39,48])view.blocks.push([-9.5,-8.92,z-.55,z+.55],[8.93,9.50,z-.55,z+.55]);
  }
  for (const actor of spec.actors||[]) {
    const {person,x,z}=actor;
    const masked=actor.masked??(y===2021&&spec.zone!=='house');
    const angle=actor.angle??(actor.seated?PI/2:0);
    view.people.push({...actor,masked,ageBand:(y-2018)/3,angle,mesh:humanMesh(person,masked,(y-2018)/3,!!actor.seated,null,actor.pose)});
    const resident=view.people[view.people.length-1];
    if(spec.zone==='house')startHouseWalk(resident,view,spec);
    else if(['street','temple','sea'].includes(spec.zone) && !actor.seated && !actor.pose && ['craft','crew','guide'].includes(person) && spec.id!=='walk18'){
      // Give standing outdoor mission NPCs gentle local pacing so they feel alive instead of frozen!
      const dx=spec.zone==='sea'?0.75:0.32, dz=spec.zone==='sea'?0.25:0.85;
      const len=Math.hypot(dx*2,dz*2);
      resident.patrol={x0:x-dx,z0:z-dz,x1:x+dx,z1:z+dz,len,u:.5,dir:1,wait:1.2,dist:0,seed:2.1,speed:.42/len};
      resident.followTargets=spec.targets.filter(t=>t.person===person);
    }
    if(actor.solid!==false){
      const radius=actor.seated?.62:.41;
      resident.block=[x-radius,x+radius,z-radius,z+radius];view.blocks.push(resident.block);
    }
  }
  if(spec.zone==='car')view.people.push({person:'aunt',x:-.47,z:.05,angle:PI,seated:true,mesh:humanMesh('aunt',false,0,true,null,'drive')});
  if(spec.zone==='station')view.people.push({person:'aunt',x:-2.63,z:2.9,angle:0,mesh:humanMesh('aunt',false,0,false,null,'wave')});
  if(spec.zone==='street'||spec.zone==='temple'||spec.zone==='sea'||spec.zone==='title'){
    const rand=randomer(y+(spec.boat?33:0)+(spec.id?spec.id.charCodeAt(0):0));
    const max=spec.zone==='title'?34:spec.zone==='sea'?74:y===2021?44:82;
    const tones=['#c96f5b','#52877f','#d9a44e','#587896','#8d7599','#7d9268','#c48464','#4d6f82','#b86878','#688c72'];
    const seaside=spec.zone==='sea'||spec.zone==='title';
    const isTitle=spec.zone==='title';
    // Precompute exit beacon position so NO crowd NPC ever spawns on or blocks the exit!
    if(spec.exit){
      if(spec.zone==='sea')view.exitPos=[0.3,8.2];
      else if(spec.zone==='street'||spec.zone==='temple'){
        const maxTz=Math.max(...(spec.targets||[{z:10}]).map(t=>t.z));
        view.exitPos=[-5.1,Math.min(view.bounds[3]-2,maxTz+4.9)];
      }
    }
    if(!isTitle)addFestivalWalkers(view,spec,tones,rand);
    const walkerRoutes=view.people.filter(a=>a.patrol).map(a=>a.patrol);
    const clearSpot=(x,z,minNpc=1.65,minAll=1.02)=>
      !view.blocks.some(([l,r,n,f])=>x>l-.34&&x<r+.34&&z>n-.34&&z<f+.34)&&
      !walkerRoutes.some(p=>routeDistance(x,z,p)<.75)&&
      !(spec.spawn&&Math.hypot(spec.spawn[0]-x,spec.spawn[1]-z)<1.75)&&
      !(view.exitPos&&Math.hypot(view.exitPos[0]-x,view.exitPos[1]-z)<2.65)&&
      !(spec.id==='march24'&&x<-3.2&&z>30.5&&z<41.2)&&
      !(spec.actors||[]).some(a=>Math.hypot(a.x-x,a.z-z)<minNpc)&&
      !(spec.targets||[]).some(t=>Math.hypot(t.x-x,t.z-z)<1.85)&&
      !view.people.some(p=>Math.hypot(p.x-x,p.z-z)<minAll);

    // Worshippers holding incense & strolling inside the 東隆宮 temple courtyard (beyond z=40, player stays outside boundary)
    if(spec.zone==='temple'){
      const praySpots=[[-3.4,47.2],[-1.5,48.1],[0.0,47.8],[1.7,48.0],[3.5,47.1],[-2.2,45.6],[2.4,45.5]];
      praySpots.forEach(([px,pz],idx)=>{
        const ang=Math.atan2(0-px,-(51.5-pz))+(rand()-.5)*.18;
        view.people.push({x:px,z:pz,angle:ang,walk:false,extra:true,templeGuest:true,behavior:'pray',mesh:humanMesh('extra',y===2021,0,false,tones[idx%tones.length],'pray')});
      });
      const courtWalks=[[-6.2,43.2,5.8,43.5],[-5.4,45.0,4.8,44.8],[5.6,46.2,-5.0,46.4]];
      courtWalks.forEach(([x0,z0,x1,z1],idx)=>{
        const len=Math.hypot(x1-x0,z1-z0);
        const p={x0,x1,z0,z1,len,u:.2+idx*.25,dir:idx%2?1:-1,wait:.4,seed:idx*1.7,dist:0,speed:(.55+rand()*.2)/len,templeCourt:true};
        view.people.push({extra:true,templeGuest:true,behavior:'stroll',patrol:p,x:lerp(x0,x1,p.u),z:lerp(z0,z1,p.u),angle:p.dir>0?PI/2:-PI/2,mesh:humanMesh('extra',y===2021,0,false,tones[(idx+4)%tones.length])});
      });
    }
    // Dense crowd ring surrounding the King Boat on the street (no fences! Grandpa holds the prime bow photo spot in walk18!)
    if(spec.boat && (spec.zone==='street'||spec.zone==='temple')){
      const ringSpots=[];
      const ringDensity=y===2021?14:26;
      for(let r=0;r<ringDensity;r++){
        const side=r%3;
        let rx,rz;
        if(side===0){rx=-1.35-(r%2)*0.95+(rand()-.5)*.4; rz=22.4+((r/3)/(ringDensity/3))*18.2;}
        else if(side===1){rx=5.85+(r%2)*0.95+(rand()-.5)*.4; rz=22.8+((r/3)/(ringDensity/3))*17.8;}
        else{rx=-0.6+rand()*5.8; rz=21.8-rand()*1.6;}
        ringSpots.push([rx,rz]);
      }
      for(let idx=0;idx<ringSpots.length;idx++){
        const [rx,rz]=ringSpots[idx];
        // Leave Grandpa's prime bow photo spot & camera sightline clear in walk18!
        if(spec.id==='walk18'&&rx<-0.6&&rz>19.5&&rz<26.8)continue;
        if(!clearSpot(rx,rz,1.45,0.92))continue;
        const mask=y===2021;
        const modeRoll=idx%5;
        const bh=modeRoll<=3?'photo':'watch';
        const ps=bh==='photo'?'extraPhoto':bh==='phoneScroll'?'phoneScroll':'rest';
        const ang=Math.atan2(2.4-rx,-(32-rz))+(rand()-.5)*.20;
        view.people.push({x:rx,z:rz,angle:ang,walk:false,extra:true,behavior:bh,mesh:humanMesh('extra',mask,0,false,tones[idx%tones.length],ps)});
      }
    }

    for(let i=0;i<max;i++) {
      const s=i%2?1:-1;
      const roleRoll=i%10;
      // 0,5 -> chatting pair (spawn 2 people facing each other!)
      if(roleRoll===0 || roleRoll===5){
        let x=0, z=0, x2=0, z2=0, placed=false;
        for(let tries=0;tries<14;tries++){
          x=seaside?s*(4.6+rand()*14.0):s*(4.8+rand()*3.9);
          z=seaside?3.8+rand()*11.8:1.2+rand()*(spec.zone==='temple'?36:45);
          const aPair=rand()*PI*2;
          x2=x+Math.cos(aPair)*1.05; z2=z+Math.sin(aPair)*1.05;
          if(seaside && Math.abs(x2)<4.4)continue;
          if(!seaside && (Math.abs(x2)<4.5 || Math.abs(x2)>8.9))continue;
          if(clearSpot(x,z,1.55,1.02)&&clearSpot(x2,z2,1.55,1.02)){placed=true;break;}
        }
        if(placed){
          const m1=y===2021, m2=y===2021;
          const ang1=Math.atan2(x2-x,-(z2-z)), ang2=ang1+PI;
          const cSeed=rand()*10;
          view.people.push({x,z,angle:ang1,walk:false,extra:true,behavior:'chat',chatSeed:cSeed,chatSlot:0,mesh:humanMesh('extra',m1,0,false,tones[i%tones.length])});
          view.people.push({x:x2,z:z2,angle:ang2,walk:false,extra:true,behavior:'chat',chatSeed:cSeed,chatSlot:1,mesh:humanMesh('extra',m2,0,false,tones[(i+3)%tones.length])});
          i++;
          continue;
        }
      }

      // Smartphone photo-takers ('photo'), phone-scrollers ('phoneScroll'), & spectators ('watch')
      let x=0, z=0, placed=false;
      for(let tries=0;tries<16;tries++){
        x=seaside?s*(4.5+rand()*14.6):s*(4.7+rand()*4.1);
        z=seaside?3.2+rand()*12.2:1.1+rand()*(spec.zone==='temple'?36.2:45.5);
        if(clearSpot(x,z,1.50,0.98)){placed=true;break;}
      }
      if(!placed)continue;
      const mask=y===2021;
      const boatView=!!(spec.boat||seaside);
      const isPhoto=boatView ? (roleRoll!==4 && roleRoll!==8) : (roleRoll===2 || roleRoll===6 || roleRoll===9);
      const isScroll=!isPhoto && (roleRoll===3 || roleRoll===7 || (boatView && roleRoll===8));
      const bh=isPhoto?'photo':isScroll?'phoneScroll':'watch';
      const ps=isPhoto?'extraPhoto':isScroll?'phoneScroll':'rest';
      let ang;
      if(seaside){
        ang=Math.atan2((view.shipX||0)-x,-((view.shipZ||29.6)-z))+(rand()-.5)*.28;
      } else if((isPhoto || !isScroll) && spec.boat){
        ang=Math.atan2(2.4-x,-(32-z))+(rand()-.5)*.25;
      } else {
        ang=-s*(PI/2-.38*rand());
      }
      view.people.push({
        x,z,angle:ang,walk:false,extra:true,behavior:bh,
        mesh:humanMesh('extra',mask,0,false,tones[i%tones.length],ps)
      });
    }
  }
  dressRooms(view,spec);furnishStory(view,spec);
  addSceneSigns(view,spec);
  if(!['house','desk','easter_space'].includes(spec.zone)){
    view.sky=buildSkyDome(spec.style);
    view.skyDrift=['street','temple','sea','title','easter_beach'].includes(spec.zone);
  }
  view.fixed=renderer.mesh(g);
  if(renderer.isThree){
    prepareWeather(view);surfaceWork(view);
    if(['sea','title','easter_beach'].includes(view.name))view.surf=tidalWater(view.name==='title',view.style)
  }
  return view;
}
function unloadView(view) {
  if(!view||!renderer)return;
  if(renderer.isThree)for(const person of view.people||[]){
    if(person.mesh?.isThreeHuman)person.mesh.group.traverse(o=>{if(!o.geometry?.userData.shared)o.geometry?.dispose?.();o.material?.dispose?.()})
  }
  view.pavement?.target?.dispose();if(view.rainSet)renderer.drop(view.rainSet);
  renderer.drop(view.fixed);if(view.surf)renderer.drop(view.surf);
  if(view.sky)renderer.drop(view.sky);
  if(view.travel)renderer.drop(view.travel);
  if(view.roadside)for(const mesh of view.roadside)renderer.drop(mesh);
  if(view.ship)for(const mesh of Object.values(view.ship))renderer.drop(mesh);
  if(view.customDraws)for(const d of view.customDraws)if(d.mesh)renderer.drop(d.mesh);
}

const smokeTiles=new Map();
function smokeTile(tint,variant){
  const key=tint+variant;if(smokeTiles.has(key))return smokeTiles.get(key);
  const tile=document.createElement('canvas');tile.width=tile.height=112;
  const ctx=tile.getContext('2d'),rng=randomer(142+variant*67);
  // Overlapping soft lobes keep the edge of the plume visible against the dawn sky.
  for(let j=0;j<9;j++){
    const a=j*Math.PI*.76,r=j<2?4:11+rng()*10;
    const x=56+Math.sin(a)*r,y=56+Math.cos(a)*r*.76,size=20+rng()*15;
    const g=ctx.createRadialGradient(x-2,y+2,0,x,y,size);
    g.addColorStop(0,'rgba('+tint+',.70)');g.addColorStop(.48,'rgba('+tint+',.47)');g.addColorStop(1,'rgba('+tint+',0)');
    ctx.fillStyle=g;ctx.fillRect(x-size,y-size,2*size,2*size);
  }
  smokeTiles.set(key,tile);return tile;
}
function drawBoatSmoke(view,cam,seconds){
  const count=useLowQuality?18:38;
  const heat=clamp((seconds-7)/2.8,0,1),dying=clamp((seconds-19)/7,0,1);
  const density=heat*(1-dying*.90);if(density<.01)return;
  const time=visualTime;
  ink.save();
  for(let i=count-1;i>=0;i--){
    const phase=(i*.61803399+time*(.12+(i%3)*.006))%1;
    const spread=(i%2?1:-1)*(1.15+.48*Math.sin(i*2.27));
    const lift=phase*(6.7+heat*3.8);
    const x=view.shipX+spread+phase*phase*5.8+Math.sin(time*.72+i*.38+phase*4)*(.2+phase*.6);
    const q=project(x,1.04+lift,view.shipZ+.26+Math.cos(i*2.7)*.58,cam);
    if(!q)continue;
    const radius=clamp(drawHeight/q.depth*(.53+phase*2.04),2,drawHeight*.17);
    const tint=phase<.24?'168,137,109':dying>.61?'158,157,153':i%4===0?'134,132,129':'86,87,88';
    ink.globalAlpha=density*Math.sin(phase*Math.PI)*(.45+(i%3)*.055);
    ink.drawImage(smokeTile(tint,i%3),q.x-radius,q.y-radius,radius*2,radius*2);
  }
  ink.restore();
}
function drawFlames(view,cam,strength){
  const count=useLowQuality?12:21,t=visualTime;
  for(let i=0;i<count;i++){
    const phase=t*(2.5+i%4*.39)+i*1.7;
    const x=view.shipX-5.2+10.4*(i+.5)/count;
    const z=view.shipZ-1.73+Math.cos(i*2.95)*.46;
    const base=project(x,.54,z,cam);
    const high=(1.4+1.08*(1+Math.sin(phase))+.65*Math.sin(i*1.83))*strength;
    const tip=project(x+.42*strength+.28*Math.sin(phase*.66),.54+high,z,cam);
    if(!base||!tip||high<.12)continue;
    const width=drawHeight/base.depth*(.16+.18*strength),length=base.y-tip.y;
    const g=ink.createLinearGradient(0,base.y+width*.2,0,tip.y);
    g.addColorStop(0,'rgba(255,230,146,.86)');g.addColorStop(.36,'rgba(255,165,58,.75)');g.addColorStop(.75,'rgba(242,102,43,.48)');g.addColorStop(1,'rgba(234,104,58,0)');
    ink.fillStyle=g;ink.beginPath();ink.moveTo(base.x-width,base.y);
    ink.bezierCurveTo(base.x-width*1.5,base.y-length*.28,tip.x+width*.50,tip.y+length*.35,tip.x,tip.y);
    ink.bezierCurveTo(tip.x+width*.65,tip.y+length*.37,base.x+width*1.55,base.y-length*.24,base.x+width,base.y);
    ink.quadraticCurveTo(base.x,base.y+width*.60,base.x-width,base.y);ink.fill();
  }
}

// Keep the same indexed triangle surface for both renderers and the effects matte.
function indexedSilhouette(data){
  const vertices=[],indices=[],lookup=new Map();
  for(let i=0;i<data.length;i+=7){
    const key=data[i]+','+data[i+1]+','+data[i+2];
    if(!lookup.has(key)){lookup.set(key,vertices.length);vertices.push([data[i],data[i+1],data[i+2]]);}
    indices.push(lookup.get(key));
  }
  return {vertices,indices};
}
function actorOffset(actor,view){
  if(actor.patrol)return [actor.x,actor.walkPhase?Math.abs(Math.sin(actor.walkPhase))*.016:0,actor.z];
  return [actor.x+(actor.walk?Math.sin(visualTime*.42+actor.x)*.31:0),
    actor.seated||view.ritual?0:Math.sin(visualTime*1.8+actor.x)*.013,actor.z];
}
function foregroundPath(actor,view,cam,b,lens){
  const mesh=actor.mesh.outline;
  const [ox,oy,oz]=actorOffset(actor,view),c=Math.cos(actor.angle),s=Math.sin(actor.angle);
  const near=.075,sx=drawWidth*lens[0]/2,sy=drawHeight*lens[1]/2;
  const points=mesh.vertices.map(([x,y,z])=>{
    const dx=c*x-s*z+ox-cam.x,dy=y+oy-cam.y,dz=s*x+c*z+oz-cam.z;
    return [dx*b.right[0]+dz*b.right[2],dx*b.up[0]+dy*b.up[1]+dz*b.up[2],dx*b.forward[0]+dy*b.forward[1]+dz*b.forward[2]];
  });
  const screen=p=>[drawWidth/2+sx*p[0]/p[2],drawHeight/2-sy*p[1]/p[2]];
  const projected=points.map(p=>p[2]>=near?screen(p):null);
  const path=new Path2D(),ind=mesh.indices;
  for(let i=0;i<ind.length;i+=3){
    const ids=[ind[i],ind[i+1],ind[i+2]];
    let poly=ids.map(k=>projected[k]);
    if(poly.some(p=>!p)){
      poly=[];
      for(let j=0;j<3;j++){
        const a=points[ids[j]],b=points[ids[(j+1)%3]];
        if(a[2]>=near)poly.push(projected[ids[j]]);
        if((a[2]>=near)!==(b[2]>=near)){
          const t=(near-a[2])/(b[2]-a[2]);poly.push(screen([lerp(a[0],b[0],t),lerp(a[1],b[1],t),near]));
        }
      }
      if(poly.length<3)continue;
    }
    // Give overlapping triangles identical winding so inner faces cannot cut holes.
    const [a,b,c]=poly;
    if((b[0]-a[0])*(c[1]-a[1])<(b[1]-a[1])*(c[0]-a[0]))poly.reverse();
    path.moveTo(...poly[0]);for(let j=1;j<poly.length;j++)path.lineTo(...poly[j]);path.closePath();
  }
  return path;
}
function maskRitual(view,cam){
  const b=cameraBasis(cam),lens=lensScale(),key=[cam.x,cam.y,cam.z,cam.pitch,cam.yaw,drawWidth,drawHeight,fx.width,fx.height].join(',');
  if(!view.matte||view.matte.key!==key){
    const canvas=document.createElement('canvas');canvas.width=fx.width;canvas.height=fx.height;
    const ctx=canvas.getContext('2d');ctx.scale(canvas.width/drawWidth,canvas.height/drawHeight);
    const depth=(x,y,z)=>(x-cam.x)*b.forward[0]+(y-cam.y)*b.forward[1]+(z-cam.z)*b.forward[2];
    const boatDepth=depth(view.shipX,1,view.shipZ);
    for(const a of view.people){
      const d=depth(a.x,1,a.z);
      if(d<-.95||d>boatDepth||!a.mesh.outline)continue;
      const center=project(a.x,1,a.z,cam);
      if(center&&d>1){const pad=drawHeight*1.9/d;if(center.x < -pad||center.x>drawWidth+pad||center.y < -pad||center.y>drawHeight+pad)continue;}
      ctx.fill(foregroundPath(a,view,cam,b,lens));
    }
    view.matte={canvas,key};
  }
  ink.save();ink.globalCompositeOperation='destination-out';ink.drawImage(view.matte.canvas,0,0,drawWidth,drawHeight);ink.restore();
}


function paintEasterFx(view,cam){
  if(!easterState)return;
  const {t,shot}=easterState;
  const W=drawWidth,H=drawHeight;
  ink.save();
  if(shot===0){
    // Shot 1: Dawn beach embers & warm glow over the King Boat wood relic
    const relic=project(-1.4,.95,19.4,cam);
    if(relic){
      const r=clamp(H*.13,34,110);
      const glw=ink.createRadialGradient(relic.x,relic.y,0,relic.x,relic.y,r);
      glw.addColorStop(0,'rgba(255,214,132,0.52)');
      glw.addColorStop(.45,'rgba(240,162,78,0.18)');
      glw.addColorStop(1,'rgba(240,162,78,0)');
      ink.fillStyle=glw;ink.fillRect(relic.x-r,relic.y-r,r*2,r*2);
    }
    for(let i=0;i<36;i++){
      const p=((t*.22+i*.137)%1);
      const px=-1.5+Math.sin(i*7.3)*7.5+Math.sin(t+i)*.4;
      const py=.5+p*5.5;
      const pz=23+Math.cos(i*4.1)*6.5;
      const q=project(px,py,pz,cam);
      if(!q)continue;
      const rad=clamp((H/q.depth)*.09*(1-p*.5),1.2,4.5);
      ink.fillStyle=`rgba(255,208,128,${Math.sin(p*PI)*.72})`;
      ink.beginPath();ink.arc(q.x,q.y,rad,0,PI*2);ink.fill();
    }
  }else if(shot===1||shot===2){
    // Twilight stars in upper sky
    for(let i=0;i<75;i++){
      const sx=((i*173.7)%1)*W,sy=((i*91.3)%1)*H*.48;
      const tw=.35+.65*Math.sin(t*2.4+i*1.9);
      ink.fillStyle=`rgba(235,244,255,${tw*(shot===2?.75:.45)})`;
      ink.fillRect(sx,sy,i%5===0?2:1.2,i%5===0?2:1.2);
    }
    const f9=view.customDraws?.[0];
    const ry=f9?f9.y:2.0;
    if(shot===1){
      // Cryogenic venting steam drifting from Falcon 9
      for(let i=0;i<18;i++){
        const p=((t*.34+i*.17)%1);
        const q=project(1.2+p*4.8,14.5+Math.sin(i*3.1)*2.5+p*1.2,26.0,cam);
        if(!q)continue;
        const r=clamp((H/q.depth)*(.45+p*1.6),6,75);
        ink.globalAlpha=(1-p)*.22;
        ink.drawImage(smokeTile('218,228,240',i%3),q.x-r,q.y-r,r*2,r*2);
      }
      ink.globalAlpha=1;
    }else{
      // Liftoff! Blinding Falcon 9 exhaust plume & billowing pad smoke
      const lt=Math.max(0,t-16.0);
      const noz=project(0,ry-.2,26.0,cam);
      const base=project(0,2.2,26.0,cam);
      if(noz){
        const pr=clamp((H/noz.depth)*2.8,18,210);
        const flare=ink.createRadialGradient(noz.x,noz.y+pr*.12,0,noz.x,noz.y+pr*.15,pr*2.2);
        flare.addColorStop(0,'rgba(255,252,235,0.95)');
        flare.addColorStop(.22,'rgba(255,198,102,0.72)');
        flare.addColorStop(.55,'rgba(238,118,48,0.28)');
        flare.addColorStop(1,'rgba(238,118,48,0)');
        ink.fillStyle=flare;ink.fillRect(noz.x-pr*2.2,noz.y-pr*1.8,pr*4.4,pr*4.4);
        // Focused Mach-diamond flame tail
        const tailLen=clamp((H/noz.depth)*(4.8+Math.sin(t*38)*.6),28,H*.42);
        const tailW=clamp((H/noz.depth)*1.05,8,48);
        const fg=ink.createLinearGradient(noz.x,noz.y,noz.x,noz.y+tailLen);
        fg.addColorStop(0,'rgba(255,255,244,0.96)');
        fg.addColorStop(.32,'rgba(255,212,118,0.88)');
        fg.addColorStop(.72,'rgba(235,112,42,0.48)');
        fg.addColorStop(1,'rgba(220,80,30,0)');
        ink.fillStyle=fg;
        ink.beginPath();
        ink.moveTo(noz.x-tailW*.55,noz.y);
        ink.lineTo(noz.x+tailW*.55,noz.y);
        ink.lineTo(noz.x,noz.y+tailLen);
        ink.closePath();ink.fill();
      }
      if(base){
        const smokeAlpha=clamp(1-lt/7.2,0,1);
        for(let i=0;i<26;i++){
          const p=((lt*.32+i*.11)%1);
          const side=(i%2?1:-1)*(1.8+p*13.5);
          const q=project(side,1.8+p*3.8,25.5+Math.sin(i*2.3)*2.2,cam);
          if(!q)continue;
          const r=clamp((H/q.depth)*(1.1+p*3.4),14,170);
          ink.globalAlpha=smokeAlpha*(1-p)*.58;
          ink.drawImage(smokeTile(p<.28?'248,214,168':'205,210,218',i%3),q.x-r,q.y-r,r*2,r*2);
        }
        ink.globalAlpha=1;
      }
    }
  }else if(shot===3||shot===4){
    // Deep space starfield (skip stars behind the 3D Earth sphere)
    const earthDraw=view.customDraws?.[0];
    const ec=earthDraw?project(earthDraw.x,earthDraw.y,earthDraw.z,cam):null;
    const er=ec?clamp((H/ec.depth)*12.8,60,H*1.4):0;
    for(let i=0;i<140;i++){
      const sx=((i*197.3+13)%1)*W,sy=((i*113.7+7)%1)*H;
      if(ec&&Math.hypot(sx-ec.x,sy-ec.y)<er*1.01)continue;
      const tw=.4+.6*Math.sin(t*1.8+i*2.3);
      const sz=i%11===0?2.1:i%4===0?1.5:1;
      ink.fillStyle=`rgba(238,245,255,${tw*.85})`;
      ink.beginPath();ink.arc(sx,sy,sz*.7,0,PI*2);ink.fill();
    }
    // Multi-layered Rayleigh atmospheric limb glow framing the refined 3D Earth sphere
    if(ec&&er>10){
      const atmo=ink.createRadialGradient(ec.x,ec.y,er*.91,ec.x,ec.y,er*1.22);
      atmo.addColorStop(0,'rgba(95,200,255,0)');
      atmo.addColorStop(.26,'rgba(130,218,255,0.56)');
      atmo.addColorStop(.54,'rgba(64,158,248,0.28)');
      atmo.addColorStop(.80,'rgba(28,88,195,0.10)');
      atmo.addColorStop(1,'rgba(14,42,115,0)');
      ink.fillStyle=atmo;ink.beginPath();ink.arc(ec.x,ec.y,er*1.22,0,PI*2);ink.fill();
    }
    // Shot 5: The CubeSat turns into a radiant warm golden star shining gently above the 3D Earth
    if(shot===4){
      const starX=W*.52,starY=H*.29;
      const pulse=.84+.16*Math.sin(t*2.6);
      const appear=clamp((t-31.2)/1.8,0,1);
      const sr=lerp(18,54,appear)*pulse;
      const sg=ink.createRadialGradient(starX,starY,0,starX,starY,sr*1.8);
      sg.addColorStop(0,`rgba(255,252,236,${appear})`);
      sg.addColorStop(.22,`rgba(255,222,146,${appear*.78})`);
      sg.addColorStop(.6,`rgba(255,186,98,${appear*.22})`);
      sg.addColorStop(1,'rgba(255,186,98,0)');
      ink.fillStyle=sg;ink.fillRect(starX-sr*1.8,starY-sr*1.8,sr*3.6,sr*3.6);
      ink.strokeStyle=`rgba(255,246,214,${appear*.82})`;ink.lineWidth=1.6;
      ink.beginPath();
      ink.moveTo(starX-sr*1.3,starY);ink.lineTo(starX+sr*1.3,starY);
      ink.moveTo(starX,starY-sr*1.3);ink.lineTo(starX,starY+sr*1.3);
      ink.stroke();
      ink.fillStyle=`rgba(255,255,248,${appear})`;
      ink.beginPath();ink.arc(starX,starY,3.6*pulse,0,PI*2);ink.fill();
    }
  }
  ink.restore();
}

function paintFx(view,cam) {
  ink.clearRect(0,0,drawWidth,drawHeight);
  if(!view)return;
  if(mode==='easter'){paintEasterFx(view,cam);return;}

  if(view.name==='title'||view.name==='sea'){
    const isFront=view.name==='title';
    const u=project(isFront?152:116,isFront?33:35,isFront?134:211,cam);
    if(u&&(isFront||view.style==='dawn')){
      const size=drawHeight*(isFront?.65:.33);
      const glow=ink.createRadialGradient(u.x,u.y,0,u.x,u.y,size);
      glow.addColorStop(0,'#ffdcaa40');glow.addColorStop(.31,'#f1a15126');glow.addColorStop(1,'#eb9e4900');
      ink.save();ink.globalCompositeOperation='screen';ink.fillStyle=glow;
      ink.fillRect(u.x-size,u.y-size,2*size,2*size);ink.restore()
    }
  }
  if(view.style==='storm') {
    const glazing=project(.40,1.96,10.72,cam);
    const a=project(-1.55,2.57,10.72,cam),b=project(2.32,1.25,10.72,cam);
    if(glazing&&a&&b){
      const w = b.x-a.x,h=b.y-a.y;
      if(w>0&&h>0){
        ink.save();ink.beginPath();ink.rect(a.x,a.y,w,h);ink.clip();ink.strokeStyle='#b9ddda55';ink.lineWidth=1;
        ink.beginPath();
        for(let i=0;i<82;i++){
          const x=a.x+((i*79+visualTime*16)%Math.max(w,1)), y=a.y+((i*121+visualTime*245)%Math.max(h,1));
          ink.moveTo(x,y);ink.lineTo(x-5,y+15);
        }
        ink.stroke();ink.restore();
      }
    }
  }
  if(!(renderer&&renderer.isThree))fireLayer(view,cam);
  // Temple courtyard rising incense smoke wisps (廟埕線香裊裊輕煙)
  if(view.name==='temple'&&!settings.reduced){
    for(let i=0;i<10;i++){
      const p=(visualTime*.22+i*.1)%1;
      const sx=Math.sin(visualTime*1.1+i*1.9)*.28+p*.35;
      const sy=1.55+p*3.4;
      const sz=50.5+Math.cos(visualTime*.9+i*1.4)*.22;
      const q=project(sx,sy,sz,cam);
      if(q&&q.depth<48){
        const rad=clamp((drawHeight/q.depth)*(.08+p*.28),2,28);
        const alpha=(1-p)*Math.min(1,p*4)*.22;
        const sg=ink.createRadialGradient(q.x,q.y,0,q.x,q.y,rad);
        sg.addColorStop(0,`rgba(235,226,208,${alpha})`);
        sg.addColorStop(1,'rgba(235,226,208,0)');
        ink.fillStyle=sg;ink.beginPath();ink.arc(q.x,q.y,rad,0,PI*2);ink.fill();
      }
    }
  }
  if(!(renderer&&renderer.isThree)&&(view.name==='title'||(view.name==='sea'&&view.ritual?.elapsed>=5.3)))maskRitual(view,cam);
  // Render floating angry speech bubbles when player bumps into crowd NPCs
  for(const a of view.people||[]){
    if(!a.angryUntil||visualTime>=a.angryUntil||!a.angryText)continue;
    const q=project(a.x,1.58,a.z,cam);
    if(!q||q.depth>24)continue;
    ink.save();
    const size=clamp(Math.round(drawWidth/innerWidth*14),14,28);
    ink.font='600 '+size+'px '+portInk.serif;
    const tw=ink.measureText(a.angryText).width;
    const bw=Math.min(drawWidth-12,tw+size*2),bh=size*2.22;
    const cx=clamp(q.x,bw/2+5,drawWidth-bw/2-5),bx=cx-bw/2,by=Math.max(5,q.y-bh-size*.85);
    ink.fillStyle='rgba(6,12,20,.55)';ink.strokeStyle='rgba(241,200,135,.58)';ink.lineWidth=Math.max(1,size/14);
    ink.fillRect(bx,by,bw,bh);ink.strokeRect(bx,by,bw,bh);
    ink.beginPath();ink.moveTo(cx-5,by+bh-1);ink.lineTo(cx,by+bh+5);ink.lineTo(cx+5,by+bh-1);ink.fill();ink.stroke();
    ink.fillStyle=portInk.cream;ink.textAlign='center';ink.textBaseline='middle';
    ink.shadowColor='#000';ink.shadowBlur=4;
    ink.fillText(a.angryText,cx,by+bh/2,bw-size);
    ink.restore();
  }
  // Cute bouncing "!" marker above active mission NPCs so players can spot them easily in the crowd!
  if(isPlaying()&&(!view.ritual||view.ritual.postview)){
    for(const t of targets()){
      if(!t.person||t.isExit||done(t.id)||!available(t))continue;
      const actor=view.people?.find(a=>a.person===t.person);
      if(!actor)continue;
      const bob=Math.sin(visualTime*5.2)*0.08;
      const headH=(actor.seated?1.45:actor.person==='kid'?1.35:actor.person==='child'?1.52:1.68)+bob;
      const q=project(actor.x,headH,actor.z,cam);
      if(!q||q.depth>36)continue;
      const sc=clamp(16/Math.max(5,q.depth),0.72,1.25);
      const r=15*sc;
      ink.save();
      ink.translate(q.x,q.y-r-4);
      // Golden quest badge
      ink.fillStyle=portInk.gold;
      ink.strokeStyle=portInk.navy;
      ink.lineWidth=2.6*sc;
      ink.beginPath();ink.arc(0,0,r,0,PI*2);ink.fill();ink.stroke();
      // Little bottom pointer triangle
      ink.beginPath();ink.moveTo(-5*sc,r-2*sc);ink.lineTo(0,r+7*sc);ink.lineTo(5*sc,r-2*sc);ink.closePath();ink.fill();ink.stroke();
      // Crisp "!" glyph
      ink.fillStyle=portInk.navy;
      ink.font=`900 ${Math.round(18*sc)}px system-ui,sans-serif`;
      ink.textAlign='center';ink.textBaseline='middle';
      ink.fillText('!',0,1);
      ink.restore();
    }
  }
  paintWorldSigns(view,cam,ink);paintGuidance(view,cam,ink);
}
function fireLayer(view,cam){
  const ritual = view.ritual?.elapsed ?? 0;
  const isTitle = view.name==='title';
  if(!isTitle&&ritual>=5.3&&ritual<6.7&&!settings.reduced){
    const f=project(view.shipX-2.4,.75,view.shipZ-1.9,cam),pulse=Math.max(0,1-Math.abs(ritual-5.70)/.23);
    if(f&&pulse){const r=drawHeight*.050,light=ink.createRadialGradient(f.x,f.y,0,f.x,f.y,r);light.addColorStop(0,'rgba(255,224,153,'+pulse*.85+')');light.addColorStop(1,'transparent');ink.fillStyle=light;ink.fillRect(f.x-r,f.y-r,r*2,r*2);}
  }
  if(!isTitle&&ritual>=7)drawBoatSmoke(view,cam,ritual);
  if(!isTitle && (ritual < 7||ritual>=25.4))return;
  const strength=isTitle ? .57 : ritual<10 ? clamp((ritual-7)/3,.09,1) : ritual>19 ? clamp((25.4-ritual)/6.4,.02,1) : 1;
  const center=project(view.shipX,1.7,view.shipZ-.6,cam);
  if (!center || center.x<-300||center.x>drawWidth+300) return;
  const radius=clamp((drawHeight/center.depth)*.95,7,160)*strength;
  const glow=ink.createRadialGradient(center.x,center.y-5,0,center.x,center.y-5,radius*2.9);
  glow.addColorStop(0,'#ffad54a0');glow.addColorStop(.25,'#f28f493c');glow.addColorStop(1,'#f7802f00');
  ink.fillStyle=glow;ink.fillRect(center.x-radius*3,center.y-radius*3,radius*6,radius*6);
  if(!isTitle)drawFlames(view,cam,strength);
  const num=useLowQuality?48:87;
  for(let i=0;i<num;i++){
    const p=(visualTime*(.44+(i%5)*.083)+i*.173)%1;
    const seed=Math.sin((i+2)*31.77);
    const px=view.shipX+seed*(isTitle?5.8:6.55)+Math.sin(visualTime*1.4+i)*.4+p*p*2.2;
    const py=.58+p*(i%4===0?7.6:5.6)*strength;
    const q=project(px,py,view.shipZ-1.45+Math.cos(i*1.7)*.9,cam);
    if(!q)continue;
    const r=clamp((drawHeight/q.depth)*(.055+.32*(1-p)),1,25)*strength;
    const halo=ink.createRadialGradient(q.x,q.y,0,q.x,q.y,Math.max(1,r*1.2));
    const color=i%4===0?'255,225,139':i%3===0?'250,120,58':'247,171,85';
    halo.addColorStop(0,`rgba(${color},${(1-p)*.78})`);halo.addColorStop(1,`rgba(${color},0)`);
    ink.fillStyle=halo;ink.fillRect(q.x-r*1.2,q.y-r*1.2,r*2.4,r*2.4);
  }

}

function updateActorExpressions(){
  if(!sceneView?.people?.length)return;
  const now=performance.now();
  const activeLine=(modal==='dialogue'&&conversation)?conversation.lines[conversation.index]:null;
  const txt=activeLine?.text||'';
  const warmRe=/笑|讚|開心|太好|歡迎|好吃|恭喜|拍照|合照|可愛|回家|吃飯|還熱|早啊|到了|平安|謝謝|好久不見|沒問題|等你|一起|漂亮|真好|記得/;
  const sadRe=/過世|不在|最後一個空位|想念|眼眶|生病|他走了|阿公走了|離開|再也|難過|遺憾|沒辦法|走不到|來不及|可惜|淋濕|別淋|鉛筆字|專程回來陪我/;
  const memorial24Re=/阿公|阿爸|他那張|留下來|照原來的樣子/;
  const isPostLoss=(sceneView?.year||0)>=2023;
  const lineSad=!!activeLine?.loss||sadRe.test(txt)||(isPostLoss&&memorial24Re.test(txt));
  const lineWarm=!lineSad&&warmRe.test(txt);
  const speakDur=activeLine?Math.min(5400,Math.max(1900,txt.length*135)):0;
  const isSpeaking=!!activeLine&&!activeLine.device&&(now-dialogueLineAt)<speakDur;
  const talkPhase=Math.floor(now/145)%4;
  for(const actor of sceneView.people){
    if(!actor.person||actor.extra||actor.masked)continue;
    let target='neutral';
    if(actor.pose==='thumb'||actor.pose==='wave')target='smile';
    if(activeLine&&actor.person===activeLine.speaker){
      if(isSpeaking){
        if(lineSad)target=talkPhase===0?'sad':'sadTalk';
        else if(lineWarm)target=talkPhase===0?'smile':talkPhase===2?'talk2':'smileTalk';
        else target=talkPhase===0?'neutral':talkPhase===2?'talk2':'talk1';
      }else{
        target=lineSad?'sad':lineWarm?'smile':'neutral';
      }
    }else if(activeLine){
      if(lineSad)target='sad';
      else if(lineWarm&&(actor.person==='child'||actor.person==='aunt'||actor.person==='grandpa'||actor.person==='mother'||actor.person==='kid'))target='smile';
    }
    let targetHead=actor.baseHeadTurn||0;
    if(activeLine&&!activeLine.device&&actor.person===activeLine.speaker){
      const lookTV = conversation?.archiveId==='tv21' && actor.person==='grandpa';
      const tx = lookTV ? 5.42 : camera.x, tz = lookTV ? 2.80 : camera.z;
      const dx=tx-actor.x,dz=tz-actor.z;
      if(Math.hypot(dx,dz)>.2){
        const desired=Math.atan2(dx,-dz);
        let diff=desired-(actor.angle||0);
        diff=Math.atan2(Math.sin(diff),Math.cos(diff));
        targetHead=Math.round(clamp(diff,-.85,.85)*10)/10;
      }
    }
    // Friendly waving greetings: Grandpa waves excitedly in street18 before giving album; 表妹 (child) waves happily when player approaches!
    if(!activeLine && !sceneView.ritual && modal!=='shutter' && !actor.seated){
      const distP=Math.hypot(camera.x-actor.x,camera.z-actor.z);
      if(sceneView.id==='street18' && actor.person==='grandpa' && !done('book')){
        if(distP<14){
          const look=Math.atan2(camera.x-actor.x,actor.z-camera.z);
          actor.angle+=Math.atan2(Math.sin(look-actor.angle),Math.cos(look-actor.angle))*0.09;
        }
        target='smile';
      } else if(actor.person==='child' && ['street18','people21','street24','march24','sea24'].includes(sceneView.id)){
        const wantWave=distP<8.5;
        if(wantWave){
          const look=Math.atan2(camera.x-actor.x,actor.z-camera.z);
          actor.angle+=Math.atan2(Math.sin(look-actor.angle),Math.cos(look-actor.angle))*0.08;
          target='smile';
          if(actor.pose!=='wave'){actor.pose='wave';actor.mesh=humanMesh('child',actor.masked,actor.ageBand||0,false,null,'wave',0,'smile');}
        }else if(actor.pose==='wave'){
          actor.pose='rest';actor.mesh=humanMesh('child',actor.masked,actor.ageBand||0,false,null,'rest',0,'neutral');
        }
      }
    }
    if((actor.expr||'neutral')!==target||(actor.headTurn||0)!==targetHead){
      actor.expr=target;
      actor.headTurn=targetHead;
      if(actor.mesh && actor.mesh.isThreeHuman && actor.mesh.setExpression){
        actor.mesh.setExpression(target, targetHead);
      } else {
        actor.mesh=humanMesh(actor.person,actor.masked,actor.ageBand||0,!!actor.seated,null,actor.pose||'rest',targetHead,target);
      }
    }
  }
}
function drawScene() {
  if(!renderer||!sceneView)return;
  moveResidents(sceneView,camera);updateTelevision(sceneView,performance.now());
  updateActorExpressions();
  renderer.frame(sceneView,camera);
  paintFx(sceneView,camera);
}
function setView(spec) {
  unloadView(sceneView);
  sceneView = buildView(spec);
  resetShot();
  const [x,z,yaw,pitch=0,eye=1.06]=spec.spawn;
  Object.assign(camera,{x,z,yaw,pitch,y:eye,baseY:eye});
  walkBobPhase=0;walkBobAmp=0;walkBobPitch=0;
  sceneView.look=spec.look||(['rail','car'].includes(spec.zone)?{yaw,pitch,side:spec.zone==='rail'?.25:.19,vertical:spec.zone==='rail'?.17:.12}:null);
  drawScene();
}
function aimAt(x,y,z,cam=camera) {
  const dx=x-cam.x,dz=z-cam.z;
  cam.yaw=Math.atan2(dx,dz);cam.pitch=Math.atan2(y-cam.y,Math.hypot(dx,dz));
}

function mergeGeometry(destination, source, x=0, y=0, z=0, angle=0) {
  const cosine=Math.cos(angle), sine=Math.sin(angle);
  for(let i=0;i<source.data.length;i+=7){
    const [a,b,c,r,g,blue,glow]=source.data.slice(i,i+7);
    destination.data.push(x+a*cosine-c*sine,y+b,z+a*sine+c*cosine,r,g,blue,glow);
  }
}

function woodenChair(g,x,z) {
  box(g,x,.32,z+.04,.55,.065,.52,'#8e7050');
  for(const side of [-1,1]){
    box(g,x+side*.22,.16,z-.16,.056,.32,.056,'#72573f');
    box(g,x+side*.22,.38,z+.24,.056,.76,.056,'#72573f');
    box(g,x+side*.225,.48,z+.01,.058,.06,.44,'#947750');
    box(g,x+side*.225,.41,z-.12,.044,.14,.044,'#72573f');
  }
  box(g,x,.68,z+.25,.48,.16,.065,'#967b56');
  for(const side of [-1,0,1])box(g,x+side*.13,.54,z+.25,.034,.18,.04,'#785c42');
}

function potPlant(g,x,z,size=1) {
  cyl(g,x,.02,z,.23*size,.39*size,'#a07754',9,.31*size);
  cyl(g,x,.40*size,z,.31*size,.045*size,'#bb9067',9);
  for(let i=0;i<6;i++){
    const angle=i*PI/3;
    const end=[x+Math.sin(angle)*.36*size,(.8+(i%3)*.17)*size,z+Math.cos(angle)*.36*size];
    rod(g,[x,.34*size,z],end,.025*size,'#6f7952',5,.016*size);
    const leafTip=[end[0]+Math.sin(angle)*.19*size,end[1]+.27*size,end[2]+Math.cos(angle)*.19*size];
    const edge=[Math.cos(angle)*.12*size,0,-Math.sin(angle)*.12*size];
    quad(g,[end[0]-edge[0],end[1]-.15*size,end[2]-edge[2]],leafTip,[end[0]+edge[0],end[1],end[2]+edge[2]],end,i%2?'#5c8064':'#789260');
  }
}

function streetTree(g,x,z,size=1) {
  // Multi-branch banyan/coastal trunk with flared root base
  cyl(g,x,0,z,.20*size,.45*size,'#6d5943',8,.14*size);
  cyl(g,x,.40*size,z,.14*size,2.15*size,'#7c674e',8,.085*size);
  rod(g,[x,1.85*size,z],[x-.58*size,2.65*size,z+.18*size],.065*size,'#735e46',5,.035*size);
  rod(g,[x,1.95*size,z],[x+.56*size,2.55*size,z-.20*size],.065*size,'#735e46',5,.035*size);
  const foliage=[
    [0,0,2.30,1.28,'#4f7256'],[-.62,.16,2.55,.94,'#5c8062'],[.60,-.18,2.48,.92,'#55795b'],
    [.08,.56,2.62,.86,'#628766'],[-.16,-.54,2.52,.84,'#4a6b50'],[0,.08,3.20,.88,'#6a8e6c']
  ];
  for(const [dx,dz,height,radius,col] of foliage){
    cyl(g,x+dx*size,height*size,z+dz*size,radius*size,.86*size,col,9,.22*size);
  }
}

function distantBuilding(g,x,z,width,height,depth,tone,front=true) {
  const seed=Math.abs(Math.round(x*13+z*7));
  const trim='#d1c4ab';
  const signCols=['#a94635','#3c6d65','#c18a3e','#365976','#7f464e'];
  // Main building volume + parapet wall (女兒牆) + cornice trim
  box(g,x,height/2,z,width,height,depth,tone);
  box(g,x,height+.22,z,width+.26,.44,depth+.28,'#6a767a');
  box(g,x,height+.46,z,width+.34,.10,depth+.36,trim);
  // Rooftop corrugated iron shed (鐵皮加蓋) or stainless steel water tower (不鏽鋼水塔)
  if(seed%2===0){
    box(g,x,height+.92,z,width*.68,.95,depth*.64,'#617376');
    quad(g,[x-width*.38,height+1.40,z-depth*.36],[x+width*.38,height+1.40,z-depth*.36],[x+width*.38,height+1.58,z+depth*.36],[x-width*.38,height+1.58,z+depth*.36],'#4c6668');
  } else {
    cyl(g,x+width*.18,height+.52,z,.52,1.05,'#98acab',10,.50,.12);
    cyl(g,x+width*.18,height+1.57,z,.50,.14,'#b0c2bf',8,.14,.14);
  }
  // Helper to dress any visible facade with arcade canopy, signboard, balconies, windows & AC units
  function dressFront(wz,dir){
    // Ground-floor arcade fascia + shuttered storefront + horizontal signboard
    box(g,x,2.52,wz+dir*.38,width+.10,.22,.82,'#c4b698');
    box(g,x,2.37,wz+dir*.38,width+.09,.07,.75,'#5e655f');
    box(g,x,1.20,wz+dir*.04,width*.62,2.30,.08,'#5b7372');
    box(g,x,2.92,wz+dir*.46,width*.72,.52,.10,signCols[seed%signCols.length],.08);
    // Thin shutter ribs, downpipe and weathered storefront edges.
    if(!useLowQuality){
      for(let slit=-Math.floor(width*.25);slit<Math.floor(width*.25);slit+=.36)box(g,x+slit,1.19,wz+dir*.095,.024,1.97,.033,'#74908a');
      box(g,x-width*.43,1.45,wz+dir*.48,.07,2.9,.09,'#6e807c');
      for(let stain=0;stain<3;stain++)box(g,x+(stain-1)*width*.24,3.23,wz+dir*.5,width*.12,.025,.018,'#c4b8a2');
    }
    // Upper floor windows with frames, sills, balcony rails & occasional warm interior glow
    for(let floor=4.0;floor<height-.55;floor+=2.15){
      box(g,x,floor-.62,wz+dir*.26,width*.86,.08,.48,trim);
      box(g,x,floor-.68,wz+dir*.27,width*.84,.045,.44,'#56696c');
      box(g,x,floor-.26,wz+dir*.48,width*.84,.62,.05,'#576362');
      for(let col=-width/2+1.15;col<width/2-.65;col+=1.85){
        const lit=((seed+Math.round(floor+col))%4===0);
        box(g,x+col,floor,wz+dir*.04,1.06,1.08,.06,lit?'#d8b46d':'#486268',lit?.26:0);
        box(g,x+col,floor,wz+dir*.07,.04,1.10,.04,'#b8b1a2');
        box(g,x+col,floor-.54,wz+dir*.08,1.18,.07,.12,trim);
      }
      // AC condenser with a visible louver and drainage pipe.
      if(width>5.5){
        const acx=x+width*.36;
        box(g,acx,floor-.28,wz+dir*.24,.64,.44,.32,'#b7bfb4');
        if(!useLowQuality){for(let l=-1;l<=1;l++)box(g,acx,floor-.28+l*.11,wz+dir*.43,.48,.018,.014,'#5c7275');
        box(g,acx+.31,floor-.7,wz+dir*.31,.035,.63,.05,'#849795')}
      }
    }
  }
  function dressSide(wx,dir){
    box(g,wx+dir*.36,2.52,z,.78,.22,depth+.10,'#c4b698');
    box(g,wx+dir*.04,1.20,z,.08,2.30,depth*.60,'#5c7473');
    box(g,wx+dir*.44,2.92,z,.10,.52,depth*.68,signCols[(seed+2)%signCols.length],.08);
    for(let floor=4.0;floor<height-.55;floor+=2.15){
      box(g,wx+dir*.24,floor-.62,z,.46,.08,depth*.82,trim);
      box(g,wx+dir*.44,floor-.26,z,.05,.62,depth*.80,'#576362');
      for(let col=-depth/2+1.35;col<depth/2-.85;col+=2.1){
        const lit=((seed+Math.round(floor+col))%4===0);
        box(g,wx+dir*.04,floor,z+col,.06,1.08,1.06,lit?'#d8b46d':'#486268',lit?.26:0);
        box(g,wx+dir*.08,floor-.54,z+col,.12,.07,1.18,trim);
      }
    }
  }
  if(front){
    dressFront(z-depth/2, -1);
  } else {
    // Border buildings flanking the street: dress the street-facing side facade!
    const faceDir = x > 0 ? -1 : 1;
    dressSide(x + faceDir*(width/2), faceDir);
    dressFront(z-depth/2, -1);
  }
}

function streetGeometry(g,name,weather) {
  streetShell(g,name,weather);
  box(g,0,-.30,0,420,.10,390,'#6a746a');
  const rand=randomer(938);
  const tones=['#aaa998','#bca690','#8eaaa5','#a99283','#bbb9a1'];
  for(const side of [-1,1]){
    for(const z of [-89,-66,-44,-24,101,121,143]){
      const h=5.8+rand()*4;
      distantBuilding(g,side*14.9,z,6.9,h,9,tones[Math.floor(rand()*tones.length)],false);
      box(g,side*11.35,1.35,z,.12,2.65,6.2,'#5e7777');
      for(const offset of [-2.3,0,2.3])box(g,side*11.27,4.1,z+offset,.07,1.35,1.2,'#4e6a70');
    }
    for(let i=0;i<11;i++){
      const z=-49+i*17.5, x=side*(28+(i%3)*3.2);
      distantBuilding(g,x,z,12,6+(i%4)*2.4,13,tones[i%5],false);
    }
    for(const z of [5,23,47,69]){
      potPlant(g,side*10.7,z,1.1);
    }
    for(const z of [-18,92]){
      streetTree(g,side*9.4,z,1.05);
      box(g,side*9.4,.14,z,1.5,.26,1.5,'#8b8c77');
    }
  }
  for(const z of [-42,112]){
    for(let i=-3;i<=3;i++){
      if(Math.abs(i)<1)continue;
      distantBuilding(g,i*8,z,7.6,6+(i%3+3)*1.35,7.8,tones[(i+5)%5]);
    }
  }
  for(const side of [-1,1]){
    box(g,side*11.30,2.35,18,.12,.66,3.30,side>0?'#9b4c38':'#557e74');
  }
  // Full-size parked sedans in open curbside bays clear of all NPCs & walkable bounds
  sedanGeometry(g,-7.55,-10.2,0,'#7c9194','#9eb0ac');
  sedanGeometry(g,7.55,-11.5,PI,'#9e9a8d','#b8b4a6');
}

function houseGeometry(g,spec,view) {
  houseShell(g,spec.style==='storm');
  const blocks=[[-1.72,1.72,4.77,6.66],[-5.58,-4.12,8.61,10.12]];
  // A left-side sofa leaves a clear route between the door and dining table.
  box(g,-5.28,.35,2.55,1.34,.43,3.12,'#626e65');
  box(g,-5.78,.87,2.55,.34,1.17,3.10,'#748477');
  for(const z of [1.55,2.55,3.55]){
    box(g,-5.12,.60,z,.94,.20,.94,'#8c9b84');
    box(g,-5.56,1.02,z,.33,.67,.86,'#9eaa91');
  }
  for(const z of [1.02,4.08])box(g,-5.15,.79,z,1.4,.65,.23,'#748477');
  box(g,-5.02,.78,1.76,.45,.18,.57,'#c4aa83');
  blocks.push([-5.95,-4.44,.86,4.21]);
  box(g,-.05,.025,2.31,4.85,.018,2.95,'#7f8370');
  for(const x of [-2.3,2.2])box(g,x,.037,2.31,.055,.007,2.68,'#c9b78b');
  for(const z of [.95,3.67])box(g,-.05,.037,z,4.53,.007,.05,'#c9b78b');
  box(g,.04,.52,2.33,1.77,.10,1.05,'#856c50');
  for(const x of [-.69,.75])for(const z of [1.94,2.72])box(g,x,.24,z,.09,.48,.09,'#6a5844');
  cyl(g,.40,.58,2.34,.13,.19,'#b8c2ad',10);
  cyl(g,.40,.77,2.34,.10,.008,'#655446',10);
  box(g,-.40,.59,2.33,.50,.045,.36,'#b9a783');
  box(g,-.44,.62,2.30,.45,.025,.31,'#46666c');
  blocks.push([-.88,.94,1.77,2.91]);
  // Television, low cabinet (deeper in 2018 so retro CRT TV never overhangs!)
  const deepCab = spec.year===2018;
  box(g,deepCab?5.44:5.68,.48,2.80,deepCab?1.12:.62,.94,deepCab?3.14:3.06,'#786b55');
  for(const z of [1.88,2.78,3.69])box(g,deepCab?4.86:5.34,.56,z,.04,.48,.77,'#887d65');
  installTelevision(view,spec,g);
  cyl(g,deepCab?5.22:5.43,.95,4.0,.11,.22,'#c6b18c',8);
  blocks.push([deepCab?4.82:5.24,6.05,1.19,4.45]);
  // Bookshelves sit against the right wall, away from interaction targets.
  box(g,5.66,1.20,6.05,.65,2.40,2.35,'#7c674e');
  for(const y of [.38,.93,1.48,2.03]){
    box(g,5.28,y,6.05,.08,.075,2.24,'#b19770');
    for(let k=0;k<7;k++){
      const height=.23+(k%3)*.075;
      box(g,5.25,y+height/2+.04,5.14+k*.28,.29,height,.19,['#7d9b91','#b8986f','#7c858e','#a9735c'][k%4]);
    }
  }
  blocks.push([5.18,6.04,4.84,7.28]);
  // A compact kitchen, refrigerator, sink and a pot on the stove.
  box(g,3.70,.48,9.66,3.15,.95,1.12,'#798c7b');
  box(g,3.70,.99,9.65,3.30,.09,1.24,'#c7bda2');
  for(const x of [2.51,3.53,4.55]){
    box(g,x,.50,9.02,.93,.72,.035,'#97a794');
    box(g,x+.23,.65,8.98,.19,.027,.045,'#d8ceaa');
  }
  box(g,3.19,1.055,9.58,.79,.05,.70,'#6c7f7e');
  box(g,3.19,1.08,9.58,.56,.035,.45,'#425e62');
  rod(g,[3.54,1.05,9.86],[3.54,1.39,9.86],.034,'#bac3b5',7);
  rod(g,[3.54,1.39,9.86],[3.29,1.39,9.86],.034,'#bac3b5',7);
  box(g,4.55,1.06,9.60,.70,.055,.65,'#3f4b48');
  cyl(g,4.55,1.1,9.60,.24,.24,'#8b9690',12);
  cyl(g,4.55,1.35,9.60,.26,.035,'#b3b6a1',12,.23);
  cyl(g,4.55,1.39,9.60,.054,.055,'#4c5d56',8);
  box(g,5.56,1.06,9.54,.91,2.10,1.13,'#c0c3ad');
  box(g,5.55,1.46,8.96,.81,.025,.045,'#8c9c90');
  for(const y of [.91,1.78])box(g,5.15,y,8.94,.045,.30,.07,'#60766b');
  box(g,3.78,2.24,10.48,1.90,.82,.32,'#9c9276');
  blocks.push([2.02,6.02,8.97,10.28]);
  // Cupboard left of front door + era-evolving audio device (2018 Vintage Radio / 2021 Marshall Speaker / 2024 HomePod mini)!
  box(g,-5.42,.39,-.42,1.12,.76,.70,'#7f6b51');
  for(const y of [.20,.48])box(g,-5.42,y,-.82,.98,.06,.10,'#a38c66');
  for(const x of [-5.66,-5.23])box(g,x,.25,-.88,.21,.13,.34,'#414d4b');
  {
    const ax=-5.42, ay=0.77, az=-0.40, yr=spec.year||2018;
    if(yr===2018){
      // 2018: Retro wooden tabletop radio with glowing amber tuning dial & metal antenna
      box(g,ax,ay+.135,az,.46,.27,.22,'#6e4326');
      box(g,ax-.07,ay+.135,az+.112,.24,.18,.012,'#a8936f');
      for(let i=0;i<5;i++)box(g,ax-.07,ay+.075+i*.03,az+.12,.22,.008,.006,'#593f28');
      // Glowing warm amber frequency dial + red needle
      box(g,ax+.13,ay+.175,az+.112,.14,.065,.012,'#f7d07a',.55);
      box(g,ax+.12,ay+.175,az+.12,.008,.055,.006,'#d13224');
      // Dual silver tuning knobs
      for(const dx of [.09,.17])rod(g,[ax+dx,ay+.085,az+.105],[ax+dx,ay+.085,az+.132],.024,'#c9c4b8',10);
      // Angled telescopic metal antenna
      rod(g,[ax+.16,ay+.27,az-.05],[ax+.34,ay+.62,az-.08],.006,'#cfd4d6',6);
      softSolid(g,ax+.34,ay+.62,az-.08,.012,.012,.012,'#dfe4e6',6,4);
    }else if(yr===2021){
      // 2021: Cream-white Marshall Bluetooth speaker (exact reference style!)
      box(g,ax,ay+.125,az,.44,.25,.22,'#ebe5d8');
      // Little black rubber feet
      for(const dx of [-.17,.17])for(const dz of [-.07,.07])cyl(g,ax+dx,ay,az+dz,.018,.015,'#232326',8);
      // Gold bottom accent strip
      box(g,ax,ay+.025,az+.112,.38,.010,.008,'#c8a45c');
      // Top brass panel + 4 little brass control knobs + toggle switch
      box(g,ax,ay+.252,az-.01,.34,.008,.075,'#d4b26a');
      for(let k=0;k<4;k++)cyl(g,ax-.11+k*.065,ay+.256,az-.01,.016,.022,'#c8a355',10);
      rod(g,[ax+.14,ay+.256,az-.01],[ax+.14,ay+.288,az-.01],.005,'#d9bc7a',6);
      // Salt-and-pepper woven front grille with cursive "Marshall" script logo!
      const mg=geom();
      mg.art=artCanvas(256,144);
      const mp=mg.art.getContext('2d');
      mp.fillStyle='#9e9c96';mp.fillRect(0,0,256,144);
      for(let gy=0;gy<144;gy+=4)for(let gx=0;gx<256;gx+=4){
        mp.fillStyle=(gx+gy)%8===0?'#d8d5cc':'#5c5b57';mp.fillRect(gx,gy,2,2);
      }
      mp.strokeStyle='#ebe5d8';mp.lineWidth=6;mp.strokeRect(3,3,250,138);
      mp.font='italic 700 44px Georgia,"Times New Roman",serif';mp.textAlign='center';mp.textBaseline='middle';
      mp.fillStyle='#2a2723';mp.fillText('Marshall',130,74);
      mp.fillStyle='#f7f2e4';mp.fillText('Marshall',128,72);
      paintedQuad(mg,[ax+.195,ay+.225,az+.114],[ax-.195,ay+.225,az+.114],[ax-.195,ay+.035,az+.114],[ax+.195,ay+.035,az+.114],[[0,0],[1,0],[1,1],[0,1]]);
      (view.customDraws||=[]).push({mesh:renderer.mesh(mg),x:0,y:0,z:0});
    }else{
      // 2024: Sleek true-round Three.js PBR Space-Gray HomePod mini (smooth woven acoustic mesh sphere + circular recessed Siri touch top!)
      if(renderer&&renderer.isThree){
        const grp=new THREE.Group();
        // Woven diamond acoustic mesh texture
        const mCan=artCanvas(128,128), mp=mCan.getContext('2d');
        mp.fillStyle='#24272c';mp.fillRect(0,0,128,128);
        mp.strokeStyle='#363a42';mp.lineWidth=1.4;
        for(let i=-128;i<256;i+=8){mp.beginPath();mp.moveTo(i,0);mp.lineTo(i+128,128);mp.moveTo(i+128,0);mp.lineTo(i,128);mp.stroke();}
        const mTex=new THREE.CanvasTexture(mCan);mTex.wrapS=mTex.wrapT=THREE.RepeatWrapping;mTex.repeat.set(5,3);
        // Smooth oblate mesh body
        const body=new THREE.Mesh(new THREE.SphereGeometry(0.106,32,24),new THREE.MeshStandardMaterial({map:mTex,roughness:0.86,metalness:0.06}));
        body.scale.set(1,0.84,1);body.position.set(0,0.089,0);body.castShadow=true;
        // Matte silicone base ring
        const base=new THREE.Mesh(new THREE.CylinderGeometry(0.062,0.066,0.012,28),new THREE.MeshStandardMaterial({color:0x17181b,roughness:0.9}));
        base.position.set(0,0.006,0);
        // Recessed circular bezel collar on top
        const rim=new THREE.Mesh(new THREE.TorusGeometry(0.056,0.010,12,32),new THREE.MeshStandardMaterial({color:0x22252b,roughness:0.75}));
        rim.rotation.x=PI/2;rim.position.set(0,0.174,0);
        // True circular glowing Siri touch surface nested cleanly inside rim (zero square overhang!)
        const sCan=artCanvas(128,128), sp=sCan.getContext('2d');
        const sg=sp.createRadialGradient(64,64,4,64,64,62);
        sg.addColorStop(0,'#ffffff');sg.addColorStop(.32,'#9cecff');sg.addColorStop(.62,'#f48cd4');sg.addColorStop(.86,'#6272e8');sg.addColorStop(1,'#24272c');
        sp.fillStyle=sg;sp.beginPath();sp.arc(64,64,62,0,PI*2);sp.fill();
        sp.fillStyle='rgba(36,42,56,0.62)';sp.font='bold 24px sans-serif';sp.textAlign='center';sp.textBaseline='middle';
        sp.fillText('−',30,64);sp.fillText('+',98,64);
        const sTex=new THREE.CanvasTexture(sCan);sTex.colorSpace=THREE.SRGBColorSpace;
        const topDisc=new THREE.Mesh(new THREE.CircleGeometry(0.054,32),new THREE.MeshBasicMaterial({map:sTex}));
        topDisc.rotation.x=-PI/2;topDisc.position.set(0,0.178,0);
        grp.add(body,base,rim,topDisc);
        (view.customDraws||=[]).push({mesh:{isThree:true,group:grp,disposables:[mTex,sTex]},x:ax,y:ay,z:az,angle:0,tilt:0});
      }else{
        softSolid(g,ax,ay+.088,az,.105,.088,.105,'#2a2d33',18,12);
      }
    }
  }
  blocks.push([-6.0,-4.80,-.88,.04]);
  // Old blank calendar frame removed; 3D calendar is mounted cleanly in dressRooms()
  potPlant(g,4.50,.05,.88);
  cyl(g,4.50,0,7.58,.26,.08,'#7a8878',10);
  cyl(g,4.50,.07,7.58,.034,1.03,'#6a796b',7);
  rod(g,[4.50,1.08,7.58],[4.50,1.40,7.66],.27,view.lightsOff?'#8a967a':'#788c7f',16,.27,view.lightsOff?.18:0);
  rod(g,[4.50,1.08,7.54],[4.50,1.40,7.62],.22,view.lightsOff?'#ffe69e':'#a3b3a0',12,.22,view.lightsOff?.88:0);
  box(g,4.50,1.25,7.53,.07,.07,.055,view.lightsOff?'#fff4c2':'#c4c8ae',view.lightsOff?.95:0);
  blocks.push([4.15,4.88,7.23,7.92]);
  // A speckled terrazzo threshold and old square kitchen tiles.
  const flecks=randomer(73);
  for(let k=0;k<95;k++){
    const x=-4.16+flecks()*1.67,z=-1.18+flecks()*.73,r=.013+flecks()*.021;
    face(g,[x,.012,z],[x+r,.012,z+.015],[x+.006,.012,z+r],k%3?'#b1a897':'#626d64');
  }
  for(let i=0;i<12;i++)for(let j=0;j<3;j++){
    const x=2.62+i*.28,y=1.16+j*.27;
    box(g,x,y,10.565,.268,.257,.018,(i+j)%3?'#aebbaa':'#bec6b0');
  }
  // The curtains frame the window instead of filling the outdoor view.
  rod(g,[-1.9,2.91,10.38],[2.72,2.91,10.38],.036,'#78664f',7);
  for(const side of [-1,1]){
    const x=side<0?-1.47:2.27;
    for(let i=0;i<6;i++)box(g,x+(i-2.5)*.075,2.05,10.40+(i%2)*.035,.07,1.55,.06,i%2?'#baa87f':'#cbbb96');
  }
  potPlant(g,-.95,11.73,1.1);
  streetTree(g,3.8,15.3,.85);
  distantBuilding(g,-1,23,16,5.5,6,'#8e9c8e');
  box(g,0,-.12,16,34,.18,18,'#7b9479');
  for(const x of [-5.7,5.7])box(g,x,1.1,16,.18,2.15,12,'#9ca38c');
  box(g,-5.96,2.94,4.9,.34,.46,1.8,'#c4c7b0');
  for(let i=0;i<7;i++)box(g,-5.77,2.79+i*.025,4.9,.025,.012,1.60,'#6c837a');
  // Round wall clock mounted flush on the solid wall left of the window (facing the room)
  rod(g,[-2.52,2.34,10.58],[-2.52,2.34,10.52],.28,'#7c6244',16);
  rod(g,[-2.52,2.34,10.52],[-2.52,2.34,10.505],.23,'#efe4c7',16);
  box(g,-2.52,2.41,10.495,.022,.15,.012,'#342c24');
  box(g,-2.46,2.34,10.495,.12,.022,.012,'#342c24');
  // A spare dining chair is placed on the opposite side of the table.
  const chair=geom();woodenChair(chair,0,0);
  mergeGeometry(g,chair,.30,0,7.35,0);
  blocks.push([-.08,.68,6.98,7.76]);
  // Room furniture persists through dialogue, the shutter, and the saved photo.
  const elder=(spec.actors||[]).find(a=>a.person==='grandpa'&&a.seated);
  const chairs=[[elder?.x??-2.65,elder?.z??6.42,elder?.angle??PI/2]];
  if(spec.id==='home21')chairs.push([-1.93,6.57,0]);
  const aunt=(spec.actors||[]).find(a=>a.person==='aunt'&&a.seated);
  if(aunt)chairs.push([aunt.x,aunt.z,aunt.angle??0]);
  for(const [x,z,angle] of chairs){
    mergeGeometry(g,chair,x,0,z,angle);
    blocks.push([x-.30,x+.30,z-.31,z+.32]);
  }
  return blocks;
}

function ring(g,cx,cy,cz,radius,tube,color,plane='xy') {
  for(let i=0;i<20;i++){
    const a=i*PI/10,b=(i+1)*PI/10;
    const point=t=>plane==='xy'?[cx+Math.cos(t)*radius,cy+Math.sin(t)*radius,cz]:[cx,cy+Math.sin(t)*radius,cz+Math.cos(t)*radius];
    rod(g,point(a),point(b),tube,color,5);
  }
}

function sedanGeometry(g,x,z,angle=0,bodyCol='#7c9394',roofCol='#9eb2ac') {
  const car=geom();
  // Full-size realistic sedan proportions (~1.96m W x 1.62m H x 4.58m L) matching 1.67m characters
  box(car,0,.52,0,1.96,.62,4.58,bodyCol);
  box(car,0,.92,.98,1.86,.18,2.28,roofCol);
  box(car,0,.90,-1.80,1.82,.15,.82,bodyCol);
  box(car,0,1.58,-.32,1.66,.14,1.82,roofCol);
  quad(car,[-.82,1.54,.60],[.82,1.54,.60],[.91,.96,1.34],[-.91,.96,1.34],'#46646d',.12);
  quad(car,[-.82,1.54,-1.16],[.82,1.54,-1.16],[.91,.94,-1.68],[-.91,.94,-1.68],'#3d5b61');
  for(const side of [-1,1]){
    quad(car,[side*.84,1.52,-1.10],[side*.85,1.52,.54],[side*.95,.98,1.26],[side*.95,.98,-1.58],'#4e6a70',.10);
    rod(car,[side*.86,1.56,-.30],[side*.98,.92,-.30],.056,'#adc0b7',6);
    box(car,side*.98,.82,-.42,.045,.045,.28,'#d5d6be');
    box(car,side*1.08,1.12,.88,.26,.15,.22,roofCol);
    for(const wheelZ of [-1.42,1.38]){
      rod(car,[side*.86,.39,wheelZ],[side*1.08,.39,wheelZ],.38,'#2c3637',12);
      rod(car,[side*1.078,.39,wheelZ],[side*1.092,.39,wheelZ],.22,'#a4b1a8',10);
      rod(car,[side*1.093,.39,wheelZ],[side*1.104,.39,wheelZ],.08,'#566c6a',8);
    }
    box(car,side*.64,.72,2.30,.46,.22,.05,'#eedba9',.55);
    box(car,side*.68,.70,-2.31,.32,.17,.045,'#b54d3b',.20);
  }
  box(car,0,.52,2.32,.84,.21,.065,'#3c4f51');
  for(let i=0;i<4;i++)box(car,0,.46+i*.045,2.36,.76,.016,.016,'#a3b5aa');
  box(car,0,.41,2.38,.46,.13,.032,'#dce0c8');
  mergeGeometry(g,car,x,0,z,angle);
}

function stationGeometry(g) {
  box(g,0,-.16,14,180,.25,180,'#858e81');
  box(g,0,.04,6.8,24,.18,25,'#b2ae96');
  for(let x=-11;x<=11;x+=1.15)box(g,x,.139,6.7,.015,.01,24,'#8f9a8b');
  for(let z=-5;z<18;z+=1.15)box(g,0,.14,z,23,.01,.015,'#8f9a8b');
  box(g,0,2.7,15.0,23,5.4,7.5,'#b5b79f');
  box(g,0,5.47,14.3,24,.25,10,'#75948c');
  box(g,0,3.08,10.50,23,.23,4.1,'#b6c3ad');
  for(const x of [-10.5,-5.8,5.8,10.5]){
    box(g,x,1.55,8.7,.34,3.13,.38,'#7d958a');
    box(g,x,.25,8.7,.47,.37,.51,'#a4aa91');
  }
  box(g,0,4.28,11.22,13.2,1.10,.22,'#375e58');
  box(g,0,4.96,11.25,13.5,.10,.28,'#e0cfaa');
  for(const x of [-7.5,-3,0,3,7.5]){
    box(g,x,1.46,11.20,2.4,2.64,.10,'#41676d');
    for(const dx of [-1.18,0,1.18])box(g,x+dx,1.46,11.11,.045,2.64,.07,'#9db0a2');
    box(g,x,1.58,11.10,2.4,.06,.06,'#c1c7af');
  }
  for(const x of [-4.8,4.8]){
    box(g,x,1.06,11.02,.69,1.57,.26,'#477a75');
    box(g,x,1.45,10.85,.42,.32,.07,'#d5c69f',.2);
    box(g,x,.99,10.85,.19,.07,.05,'#d1d1b2');
  }
  for(const x of [-7.5,7.5]){
    box(g,x,.56,6.15,2.25,.12,.57,'#967c56');
    for(const dx of [-.91,.91])box(g,x+dx,.28,6.15,.08,.55,.41,'#6f7a68');
    potPlant(g,x+1.7,8.20,1.35);
  }
  sedanGeometry(g,-4.8,2.3,PI);
  for(let i=-2;i<=2;i++)box(g,i*.47,.155,-.72,.27,.015,2.7,'#e3d7ae');
  for(const side of [-1,1]){
    for(let i=0;i<5;i++)distantBuilding(g,side*(18+i%2*7),-7+i*11,9,5+(i%3)*2,8,['#b6ac94','#a0ada0','#a88f7c'][i%3]);
    streetTree(g,side*12.4,6,1.3);
  }
  for(const z of [23,38,53])distantBuilding(g,0,z,30,6.3,7,'#89978d');
}

const roadBlockLength=32;
const driveSpeed=7.8;
function buildRoadside(section){
  const g=geom();
  const facades=['#b3b5a0','#bbad99','#98aaa1','#bdbaa7'];
  for(let i=0;i<4;i++)box(g,0,.046,3+i*8,.10,.014,3.35,'#d4c39b');
  for(const side of [-1,1]){
    const right=side===1?1:0,seed=section*2+right;
    for(let k=0;k<2;k++){
      const x=side*(5.50+.27*((seed+k)%3));
      const z=3.0+right*5.40+16*k+(section%3)*1.15;
      streetTree(g,x,z,.88+.065*((seed+k*2)%4));
    }
    const z=right?7+section*1.4:22-section*.9;
    distantBuilding(g,side*(13.1+(seed%3)*.9),z,7.7,3.9+.7*(seed%4),7.9,facades[seed%4],false);
    box(g,side*22,-.052,right?21:10,10,.035,14,section%2?'#8d9b75':'#9da579');
  }
  if(section%2===0){
    cyl(g,-7.5,0,12,.078,5.28,'#69756d',7);
    box(g,-7.5,4.79,12,1.21,.11,.09,'#748176');
  }
  return renderer.mesh(g);
}
function drawRoadside(view,draw){
  const distance=(visualTime-view.driveStarted)*driveSpeed;
  const block=Math.floor(distance/roadBlockLength),within=distance-block*roadBlockLength;
  const variants=view.roadside.length;
  // The same physical stretch keeps its mesh on both sides of the wrap.
  for(let i=-1;i<=6;i++){
    const index=((block+i)%variants+variants)%variants;
    draw(view.roadside[index],0,0,i*roadBlockLength-within);
  }
}

function carInterior(g) {
  box(g,0,-.17,28,180,.20,260,'#82917a');
  box(g,0,-.012,40,7.2,.10,240,'#66736d');
  for(const side of [-1,1]){
    box(g,side*3.45,.06,40,.11,.06,230,'#c7c5a4');
    box(g,side*.94,.59,-.20,.15,1.03,3.62,'#676e61');
    box(g,side*.84,.91,.05,.18,.12,1.72,'#aaa990');
    rod(g,[side*.91,.88,.95],[side*.74,1.79,.53],.064,'#c2c4aa',7);
    rod(g,[side*.91,.84,-1.03],[side*.74,1.79,-.75],.072,'#c2c4aa',7);
    box(g,side*.89,.75,-.17,.10,.28,.59,'#4e6058');
    box(g,side*.85,.90,.06,.10,.047,.32,'#c1c5a8');
    // Separate sculpted seat cushions and headrests.
    box(g,side*.47,.42,-.20,.64,.21,.85,'#6a756c');
    box(g,side*.47,.92,-.63,.65,.94,.19,'#738076');
    box(g,side*.47,1.46,-.66,.43,.28,.18,'#879383');
    for(const dx of [-.13,.13])rod(g,[side*.47+dx,1.25,-.65],[side*.47+dx,1.43,-.65],.018,'#b6bda6',5);
  }
  box(g,0,.23,-.15,1.87,.13,3.58,'#545d55');
  box(g,0,1.85,-.15,1.81,.10,2.33,'#b5baa3');
  box(g,0,.92,1.03,1.75,.29,.48,'#475d58');
  box(g,0,1.065,1.03,1.76,.07,.49,'#6d7a6d');
  box(g,0,.78,.86,.38,.45,.24,'#677565');
  box(g,.07,.93,.787,.25,.15,.025,'#335b61',.2);
  for(const x of [-.69,-.32,.43,.69]){
    box(g,x,1.04,.78,.18,.07,.029,'#253f42');
    for(let i=0;i<3;i++)box(g,x-.065+i*.061,1.04,.76,.009,.055,.016,'#899c8a');
  }
  box(g,-.46,1.12,.905,.39,.13,.06,'#293e42');
  for(const x of [-.55,-.38])cyl(g,x,1.12,.86,.041,.012,'#b7c4aa',8);
  ring(g,-.46,1.10,.72,.225,.022,'#374c49');
  for(const [x,y]of [[-.46,.91],[-.65,1.15],[-.27,1.15]])rod(g,[-.46,1.10,.72],[x,y,.72],.016,'#88958a',6);
  cyl(g,-.46,1.08,.72,.047,.035,'#b2baa4',8);
  box(g,0,.54,.07,.29,.24,.68,'#576359');
  cyl(g,0,.67,.35,.026,.21,'#697c6b',7);
  cyl(g,0,.87,.35,.062,.053,'#bbc0a5',8);
  box(g,0,1.60,.97,.40,.15,.07,'#4a605d');
  box(g,0,1.60,.919,.34,.10,.01,'#829a92',.16);
  rod(g,[0,1.68,1.01],[0,1.80,.94],.025,'#a7b49e',6);
  box(g,0,.86,1.81,1.73,.15,1.05,'#8ba6a0');
  for(const side of [-1,1])rod(g,[side*.74,1.80,.52],[side*.89,.95,1.10],.045,'#a2b7aa',6);
  for(const x of [-.52,.51])box(g,x,1.76,.83,.48,.09,.28,'#b4bca5');
}

function transport(g,name) {
  if(name==='station'){stationGeometry(g);return;}
  if(name==='car'){carInterior(g);return;}
  transportShell(g,name);
  for(const side of [-1,1]){
    for(const z of [-4,0,4,8]){
      cyl(g,side*.84,.12,z,.032,2.72,'#c2c5ae',7);
      rod(g,[side*.84,2.68,z],[side*2.18,2.68,z],.029,'#d3cfb2',6);
      ring(g,side*1.35,2.33,z,.115,.015,'#cdbd94');
      box(g,side*1.70,.48,z+1.3,1.46,.06,.78,'#b1bd9c');
    }
    for(const z of [-5,2,8]){
      box(g,side*2.80,.98,z,.055,.045,2.33,'#bfc8b0');
      box(g,side*2.80,2.65,z,.055,.045,2.33,'#c9d1b7');
    }
  }
  box(g,0,2.54,10.34,1.10,.27,.05,'#2f4747');
  box(g,-1.25,.37,-1.58,.50,.62,.30,'#6e7971');
  rod(g,[-1.46,.69,-1.58],[-1.46,1.05,-1.58],.02,'#adbbab',6);
  rod(g,[-1.04,.69,-1.58],[-1.04,1.05,-1.58],.02,'#adbbab',6);
  rod(g,[-1.46,1.05,-1.58],[-1.04,1.05,-1.58],.02,'#adbbab',6);
  // Countryside buildings moved into view.travel so they scroll smoothly past the train window
}

function beach(g,title=false) {
  beachShell(g,title);
  const tones=['#9b9d89','#adb09b','#8c9b90','#9d8e79'];
  for(let i=-6;i<=6;i++){
    // Spaced every 9.4m with 6.2m width -> real 3.2m-wide Donggang town alleyways at x = ±4.7, ±14.1, ±23.5!
    distantBuilding(g,i*9.4,-20.2-(Math.abs(i)%2)*2.0,6.2,5.4+(Math.abs(i)%4)*1.8,8.6,tones[(i+8)%4],false);
    if(i%2===0)streetTree(g,i*9.4,-7.8,1.12);
  }
  for(const side of [-1,1]){
    box(g,side*45,.15,30,1.4,.55,85,'#8c9081');
    for(let i=0;i<7;i++){
      distantBuilding(g,side*(59+i*5),35+i*7.3,7.3,4.1+(i%3),6.1,tones[i%4],false);
    }
    for(const z of [-2,7,17]){
      box(g,side*22,.51,z,2.8,.12,.72,'#8e7e61');
      for(const dx of [-1.1,1.1])box(g,side*22+dx,.25,z,.14,.5,.59,'#67766c');
    }
  }
  if(!renderer.isThree)for(const z of [175,240])box(g,0,-.12,z,680,.12,80,title?'#425a64':'#60777c',.08);
  for(const side of [-1,1]){
    box(g,side*72,.22,112,48,.45,2.1,'#78877e');
    cyl(g,side*72,.25,112,.55,3.6,'#bdbaa0',9);
  }
}

const signImages=new Map();
function wallSign(view,text,x,y,z,width,height,angle=0,background='#35574f',foreground='#f1dfb2',subtitle='') {
  const key=JSON.stringify([text,background,foreground,subtitle,width/height]);
  if(!signImages.has(key)){
    const canvas=document.createElement('canvas');
    canvas.width=1024;canvas.height=Math.round(1024*height/width);
    const context=canvas.getContext('2d');
    const h=canvas.height;
    context.fillStyle=background;context.fillRect(0,0,canvas.width,h);
    context.strokeStyle=foreground;context.lineWidth=Math.max(1,h*.015);
    context.strokeRect(9,7,1006,h-14);
    context.fillStyle=foreground;context.textAlign='center';context.textBaseline='middle';
    context.font=`600 ${Math.min(h*(subtitle?.51:.65),880/text.length)}px "PingFang TC","Microsoft JhengHei",sans-serif`;
    context.fillText(text,512,h*(subtitle?.41:.52),930);
    if(subtitle){
      context.font=`500 ${Math.min(h*.19,560/subtitle.length)}px system-ui,sans-serif`;
      context.fillText(subtitle,512,h*.80,900);
    }
    signImages.set(key,canvas);
  }
  view.signs.push({image:signImages.get(key),x,y,z,width,height,angle});
}

function addSceneSigns(view,spec) {
  if(spec.zone==='station'){
    wallSign(view,'林邊火車站',0,4.28,11.08,12.6,.97,0,'#365c55','#f3e7c4','LINBIAN STATION');
    wallSign(view,'出入口',0,2.92,11.06,2.2,.42,0,'#3b6059','#f3dfb3');
  }
  if(spec.zone==='rail')wallSign(view,'下一站　林邊',0,2.54,10.29,1.05,.21,0,'#263b3d','#e2be80');
  // House calendar is now a true 3D depth-tested wall mesh in dressRooms() (zero clipping)
  if(view.street){
    wallSign(view,'飯湯',-11.20,2.35,18,2.7,.57,-PI/2,'#40695f','#ebd9a5','東港・家常味');
    wallSign(view,'雜貨',11.20,2.35,18,2.7,.57,PI/2,'#944b38','#ebd5a2','街角小店');
    // 東隆宮 ornate vertical plaque is now a true 3D textured plaque in dressRooms()
  }
}

function imageTriangle(context,image,source,destination) {
  const [s0,s1,s2]=source,[p0,p1,p2]=destination;
  const den=(s1[0]-s0[0])*(s2[1]-s0[1])-(s2[0]-s0[0])*(s1[1]-s0[1]);
  if(Math.abs(den)<.0001)return;
  const ax=((p1.x-p0.x)*(s2[1]-s0[1])-(p2.x-p0.x)*(s1[1]-s0[1]))/den;
  const ay=((p1.y-p0.y)*(s2[1]-s0[1])-(p2.y-p0.y)*(s1[1]-s0[1]))/den;
  const bx=((p2.x-p0.x)*(s1[0]-s0[0])-(p1.x-p0.x)*(s2[0]-s0[0]))/den;
  const by=((p2.y-p0.y)*(s1[0]-s0[0])-(p1.y-p0.y)*(s2[0]-s0[0]))/den;
  const center={x:(p0.x+p1.x+p2.x)/3,y:(p0.y+p1.y+p2.y)/3};
  const clip=destination.map(p=>{
    const length=Math.hypot(p.x-center.x,p.y-center.y)||1;
    return {x:p.x+(p.x-center.x)/length*.8,y:p.y+(p.y-center.y)/length*.8};
  });
  context.save();
  context.beginPath();context.moveTo(clip[0].x,clip[0].y);context.lineTo(clip[1].x,clip[1].y);context.lineTo(clip[2].x,clip[2].y);context.closePath();context.clip();
  context.transform(ax,ay,bx,by,p0.x-ax*s0[0]-bx*s0[1],p0.y-ay*s0[0]-by*s0[1]);
  context.drawImage(image,0,0);context.restore();
}

const portraitImages=new Map();
function familyPicture(view,x,y,z,type) {
  if(!portraitImages.has(type)){
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=288;
    const context=canvas.getContext('2d');
    context.fillStyle=type?'#a6bcb1':'#a6b3bd';context.fillRect(0,0,384,288);
    context.fillStyle='#738e70';context.fillRect(0,176,384,112);
    for(const [index,px]of [86,193,298].entries()){
      const cy=index===1?138:112, hr=index===1?38:44;
      context.fillStyle=['#dce2d8','#f0bc48','#c9685d'][index];
      context.beginPath();context.ellipse(px,246,index===1?46:54,index===1?62:82,0,PI,PI*2);context.fill();
      context.fillStyle=index===0?'#e4b48f':'#f3c4a4';context.beginPath();context.ellipse(px,cy,hr,hr*0.92,0,0,PI*2);context.fill();
      context.fillStyle=index===0?'#e2e3d8':index===1?'#2e2621':'#4f352a';
      context.beginPath();context.ellipse(px,cy-hr*0.42,hr*1.04,hr*0.52,0,PI,PI*2);context.fill();
      context.fillStyle='rgba(242,139,125,0.45)';
      context.beginPath();context.arc(px-hr*0.52,cy+hr*0.18,9,0,PI*2);context.arc(px+hr*0.52,cy+hr*0.18,9,0,PI*2);context.fill();
      context.fillStyle='#241710';
      context.beginPath();context.ellipse(px-hr*0.34,cy-2,5.5,7,0,0,PI*2);context.ellipse(px+hr*0.34,cy-2,5.5,7,0,0,PI*2);context.fill();
      context.fillStyle='#ffffff';
      context.beginPath();context.arc(px-hr*0.34-2,cy-5,2.2,0,PI*2);context.arc(px+hr*0.34-2,cy-5,2.2,0,PI*2);context.fill();
      context.fillStyle='#de9a76';context.beginPath();context.arc(px,cy+6,5,0,PI*2);context.fill();
      context.strokeStyle='#965448';context.lineWidth=2.6;context.beginPath();context.arc(px,cy+14,8,0.15*PI,0.85*PI);context.stroke();
      if(index===0){
        context.strokeStyle='#e0b868';context.lineWidth=3.2;
        context.beginPath();context.arc(px-hr*0.36,cy-2,13,0,PI*2);context.stroke();
        context.beginPath();context.arc(px+hr*0.36,cy-2,13,0,PI*2);context.stroke();
        context.beginPath();context.moveTo(px-hr*0.36+13,cy-2);context.lineTo(px+hr*0.36-13,cy-2);context.stroke();
      }
    }
    context.strokeStyle='#ece2bd';context.lineWidth=14;context.strokeRect(5,5,374,278);
    portraitImages.set(type,canvas);
  }
  view.signs.push({image:portraitImages.get(type),x,y,z,width:.64,height:.48,angle:0});
}

function paintWorldSigns(view,cam,context) {
  for(const sign of view.signs){
    const facing=Math.sin(sign.angle)*(cam.x-sign.x)-Math.cos(sign.angle)*(cam.z-sign.z);
    if(facing<.1||Math.hypot(cam.x-sign.x,cam.z-sign.z)>65)continue;
    const point=(horizontal,vertical)=>project(sign.x+horizontal*Math.cos(sign.angle),sign.y+vertical,sign.z+horizontal*Math.sin(sign.angle),cam);
    const topLeft=point(-sign.width/2,sign.height/2),bottomRight=point(sign.width/2,-sign.height/2);
    if(!topLeft||!bottomRight)continue;
    if(Math.abs(bottomRight.x-topLeft.x)<7)continue;
    const count=6;
    for(let i=0;i<count;i++){
      const u=i/count,v=(i+1)/count;
      const a=point((u-.5)*sign.width,sign.height/2),b=point((v-.5)*sign.width,sign.height/2);
      const c=point((v-.5)*sign.width,-sign.height/2),d=point((u-.5)*sign.width,-sign.height/2);
      if(!a||!b||!c||!d)continue;
      const w=sign.image.width,h=sign.image.height;
      imageTriangle(context,sign.image,[[u*w,0],[v*w,0],[v*w,h]],[a,b,c]);
      imageTriangle(context,sign.image,[[u*w,0],[v*w,h],[u*w,h]],[a,c,d]);
    }
  }
}
