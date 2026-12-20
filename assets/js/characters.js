"use strict";
const acnhTexCache = new Map();
function getACNHTex(kind) {
  if (acnhTexCache.has(kind)) return acnhTexCache.get(kind);
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');
  if (kind === 'grandpa_plaid') {
    ctx.fillStyle = '#dce2d8'; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = 'rgba(90, 128, 118, 0.36)';
    for (let i = 0; i < 256; i += 32) { ctx.fillRect(i, 0, 7, 256); ctx.fillRect(0, i, 256, 7); }
    ctx.fillStyle = 'rgba(170, 142, 98, 0.30)';
    for (let i = 16; i < 256; i += 32) { ctx.fillRect(i, 0, 3, 256); ctx.fillRect(0, i, 256, 3); }
  } else if (kind === 'aunt_floral') {
    ctx.fillStyle = '#c9685d'; ctx.fillRect(0, 0, 256, 256);
    const rnd = randomer(307);
    for (let i = 0; i < 36; i++) {
      const x = rnd() * 256, y = rnd() * 256;
      ctx.fillStyle = 'rgba(255, 236, 212, 0.60)';
      for (let p = 0; p < 5; p++) {
        const a = p * PI * 0.4;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 6.5, y + Math.sin(a) * 6.5, 4.0, 0, PI * 2); ctx.fill();
      }
      ctx.fillStyle = 'rgba(246, 206, 110, 0.85)';
      ctx.beginPath(); ctx.arc(x, y, 3.0, 0, PI * 2); ctx.fill();
    }
  } else if (kind === 'denim') {
    ctx.fillStyle = '#47688a'; ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(235, 245, 255, 0.16)'; ctx.lineWidth = 2;
    for (let i = -256; i < 512; i += 7) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 256, 256); ctx.stroke(); }
  } else if (kind === 'crew_towel') {
    ctx.fillStyle = '#faf5ea'; ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#d4422c'; ctx.fillRect(0, 24, 256, 12); ctx.fillRect(0, 220, 256, 12);
    ctx.font = 'bold 46px "Noto Serif TC", "PMingLiU", serif'; ctx.textAlign = 'center';
    ctx.fillText('迎王平安', 128, 128);
    ctx.font = 'bold 30px "Noto Serif TC", sans-serif';
    ctx.fillText('東港', 128, 176);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(kind === 'crew_towel' ? 1 : 2, kind === 'crew_towel' ? 1 : 2);
  t.encoding = THREE.sRGBEncoding;
  acnhTexCache.set(kind, t);
  return t;
}

function makeACNHLimb(a, b, rTop, rBot, mat, segs = 12) {
  const va = new THREE.Vector3(a[0], a[1], a[2]);
  const vb = new THREE.Vector3(b[0], b[1], b[2]);
  const dir = new THREE.Vector3().subVectors(vb, va);
  const len = dir.length();
  const geo = sharedShape('Cylinder',rTop, rBot, Math.max(0.001, len), segs);
  const m = new THREE.Mesh(geo, mat);
  m.position.addVectors(va, vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

let contactTexture;
function clothContact(){
 if(contactTexture)return contactTexture;
 const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
 const g=ctx.createRadialGradient(32,32,1,32,32,31);g.addColorStop(0,'rgba(8,19,23,.7)');g.addColorStop(.48,'rgba(8,19,23,.31)');g.addColorStop(1,'rgba(8,19,23,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
 contactTexture=new THREE.CanvasTexture(c);return contactTexture
}
const fabricCache=new Map();
function clothTexture(color,variant=0){
 const key=color+'/'+variant;if(fabricCache.has(key))return fabricCache.get(key);
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,128,128);
 for(let y=0;y<128;y+=3){ctx.fillStyle='rgba(255,244,224,.10)';ctx.fillRect(0,y,128,1)}
 for(let x=0;x<128;x+=4){ctx.fillStyle='rgba(15,29,32,.095)';ctx.fillRect(x,0,1,128)}
 for(let y=0;y<128;y+=8)for(let x=(y%16?3:0);x<128;x+=8){ctx.fillStyle='rgba(246,230,199,.11)';ctx.fillRect(x,y,2,2)}
 if(variant%3===1){ctx.strokeStyle='rgba(255,238,210,.12)';ctx.lineWidth=1;for(let x=-128;x<128;x+=19){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+128,128);ctx.stroke()}}
 const tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(2.2,1.8);tex.anisotropy=Math.min(8,renderer?.webgl?.capabilities.getMaxAnisotropy()||4);
 fabricCache.set(key,tex);return tex
}

let extraVariantCursor = 0;
let crewVariantCursor = 0;

// One indexed mesh shared by all masked actors. Coordinates are head-local.
// The upper edge rises over the bridge, then dips clear of the two eyes.
let surgicalMaskGeometry;
function fittedMask(){
  if(surgicalMaskGeometry)return surgicalMaskGeometry;
  const pos=[],colors=[],indices=[],palette=new Map();
  function point(xyz,tint){
    if(!palette.has(tint))palette.set(tint,new THREE.Color(tint).convertSRGBToLinear().toArray());
    colors.push(...palette.get(tint));pos.push(...xyz);return pos.length/3-1;
  }
  const strip=(a,b)=>{
    for(let i=1;i<a.length;i++)indices.push(a[i-1],b[i-1],a[i],a[i],b[i-1],b[i]);
  };
  function fabric(u,v,fold=0){
    const a=Math.abs(u),s=Math.sin(1.04*u)/Math.sin(1.04);
    const top=.195+.041*Math.exp(-u*u*22)-.011*a;
    const bottom=.038+.055*s*s;
    const x=.222*s*(1-v*.075),y=top+(bottom-top)*v;
    const z=.249*Math.sqrt(Math.max(.024,1-(x/.272)**2-((y-.23)/.241)**2));
    const nose=.034*Math.exp(-u*u*14-v*v*7);
    return [x,y,z+.006+nose+fold*(1-a**4)];
  }
  const rows=[[0,0,0xe5f6f5],[.059,.001,0xe0f2f1],[.068,0,0x86babd],[.105,.001,0xa1d6da]];
  for(const v of [.25,.49,.73]){
    rows.push([v,.007,0xb9e4e7],[v+.035,.007,0xcdf0f0],[v+.049,-.001,0x538f9c],[v+.096,0,0x85c4d0]);
  }
  rows.push([.91,.001,0xa3dadd],[.92,.002,0xe7f7f5],[1,0,0xc4e6e8]);
  let prev=null;
  for(const [v,h,tint] of rows){
    const r=[];
    for(let j=0;j<=32;j++){
      const u=(j-16)/16;
      r.push(point(fabric(u,v,h),Math.abs(u)>=.9375?0xe4f4f0:tint));
    }
    if(prev)strip(prev,r);prev=r;
  }
  for(const s of [-1,1]){
    const path=[fabric(s,.045),[s*.25,.205,.075],[s*.266,.23,.026],[s*.275,.233,-.005],[s*.278,.181,.004],[s*.253,.14,.054],fabric(s,.96)];
    const curve=new THREE.CatmullRomCurve3(path.map(p=>new THREE.Vector3(...p)));
    const tube=new THREE.TubeGeometry(curve,18,.0044,5,false),base=pos.length/3;
    for(let j=0;j<tube.attributes.position.count;j++)point(new THREE.Vector3().fromBufferAttribute(tube.attributes.position,j).toArray(),0xf9f7ee);
    for(const k of tube.index.array)indices.push(base+k);
    tube.dispose();
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();g.userData.shared=true;
  return surgicalMaskGeometry=g;
}

function createThreeACNHHuman(person, masked, ageBand, seated = false, shirtOverride = null, pose = 'rest', headTurn = 0, expr = 'neutral', variantIdx = 0) {
  const profiles = {
    player:  { scale: 1.00, skin: '#f0c09e', nose: '#de9a76', hair: '#2a2420', shirt: '#3e5e78', inner: '#f7efe0', pants: '#38434e', shoe: '#453e38' },
    grandpa: { scale: 1.00, skin: '#e4b48f', nose: '#d18f6c', hair: '#e2e3d8', shirt: '#dce2d8', inner: '#f4efe0', pants: '#b5a280', shoe: '#4e3f32', hunched: 0.04 },
    aunt:    { scale: 0.98, skin: '#f3c4a4', nose: '#e09a7c', hair: '#4f352a', shirt: '#c9685d', inner: '#f8f1e4', pants: '#394657', shoe: '#63433b' },
    mother:  { scale: 0.98, skin: '#f3c4a4', nose: '#e09a7c', hair: '#4f352a', shirt: '#c9685d', inner: '#f8f1e4', pants: '#394657', shoe: '#63433b' },
    child:   { scale: [0.82, 0.89, 0.96][ageBand] || 0.89, skin: '#f4c6a2', nose: '#e39e7a', hair: '#2e2621', shirt: '#f0bc48', inner: '#faf3e3', pants: '#47688a', shoe: '#f0ebe0' },
    kid:     { scale: 0.78, skin: '#f0be96', nose: '#df9672', hair: '#2a221d', shirt: '#5aaae0', inner: '#ffffff', pants: '#344963', shoe: '#db5442', shorts: true },
    craft:   { scale: 1.02, skin: '#d6a37c', nose: '#c2845e', hair: '#74776f', shirt: '#546e84', inner: '#e0e4e6', pants: '#3e464d', shoe: '#453528' },
    guide:   { scale: 0.99, skin: '#f2c5a4', nose: '#df9c7c', hair: '#2f2824', shirt: '#368d82', inner: '#faf6ec', pants: '#38424a', shoe: '#403b38' },
    crew:       { scale: 1.02, skin: '#ce976e', nose: '#ba7b54', hair: '#25201c', shirt: '#df5c34', inner: '#f7f1e6', pants: '#363d45', shoe: '#323438', capri: true },
    yellowCrew: { scale: 1.00, skin: '#d8a47c', nose: '#c2845e', hair: '#26201c', shirt: '#f2d349', inner: '#fff7d4', pants: '#e8c83c', shoe: '#3a342e' },
    pinkCrew:   { scale: 1.00, skin: '#deae86', nose: '#c98e68', hair: '#2b2420', shirt: '#f0a6b8', inner: '#fff2f5', pants: '#3e4756', shoe: '#3b3836' },
    police:     { scale: 1.03, skin: '#e6b892', nose: '#cf956e', hair: '#24201e', shirt: '#27384d', inner: '#e8eef5', pants: '#1f2b3a', shoe: '#1d1f24' },
    extra:      { scale: 0.97, skin: '#ecc09c', nose: '#d89674', hair: '#3b302a', shirt: '#6a8b84', inner: '#f6efe0', pants: '#414c54', shoe: '#4a433d' }
  };
  const P = { ...(profiles[person] || profiles.extra) };
  let extraStyle = -1, crewStyle = 0;
  if (person === 'extra') {
    extraStyle = variantIdx % 12;
    const skins = ['#f2c4a2', '#e6b58e', '#d9a47c', '#f5cba9'];
    const noses = ['#df9b78', '#d28e69', '#c4835c', '#e4a480'];
    const hairs = ['#2d2520', '#4c382c', '#63564c', '#352d2a', '#c9cac0', '#5a3c2e'];
    const shirts = ['#c96f5b', '#52877f', '#d9a44e', '#587896', '#8d7599', '#7d9268', '#c48464', '#4d6f82', '#b86878', '#688c72', '#d18952', '#707e8c'];
    const pantsList = ['#3d4a56', '#5c5346', '#455450', '#38424d', '#8c7d66'];
    const shoes = ['#484038', '#ece6d8', '#6e493b', '#3a4652', '#c85b48'];
    P.scale = 0.92 + (extraStyle % 4) * 0.032;
    P.skin = skins[extraStyle % skins.length];
    P.nose = noses[extraStyle % noses.length];
    P.hair = hairs[extraStyle % hairs.length];
    P.shirt = (typeof shirtOverride === 'string' && shirtOverride.startsWith('#')) ? shirtOverride : shirts[extraStyle % shirts.length];
    P.pants = pantsList[extraStyle % pantsList.length];
    P.shoe = shoes[extraStyle % shoes.length];
    if (extraStyle % 3 === 1) P.shorts = true;
  } else if (person === 'crew') {
    crewStyle = variantIdx % 6;
    const crewShirts = ['#df5c34', '#d4482e', '#d97a32', '#c84b3a', '#e06938', '#bf412b'];
    const crewSkins = ['#ce976e', '#d8a47c', '#c68d64', '#deae86', '#cf966a', '#d6a078'];
    P.shirt = crewShirts[crewStyle];
    P.skin = crewSkins[crewStyle];
    P.nose = mixHex(P.skin, '#a85a3c', 0.28);
  } else if (typeof shirtOverride === 'string' && shirtOverride.startsWith('#')) {
    P.shirt = shirtOverride;
  }

  const mat = (hex, rough = 0.70, metal = 0.03, extra = {}) =>
    new THREE.MeshStandardMaterial({ color: new THREE.Color(hex).lerp(new THREE.Color(hex).convertSRGBToLinear(),.67), roughness: rough, metalness: metal, ...extra });

  const skinMat = mat(P.skin, 0.56, 0.01);
  const noseMat = mat(P.nose, 0.54, 0.01);
  const hairMat = mat(P.hair, 0.52, 0.06);
  const shirtMat = person === 'grandpa'
    ? new THREE.MeshStandardMaterial({ map: getACNHTex('grandpa_plaid'), roughness: 0.74 })
    : person === 'aunt'
      ? new THREE.MeshStandardMaterial({ map: getACNHTex('aunt_floral'), roughness: 0.74 })
      : new THREE.MeshStandardMaterial({map:clothTexture(P.shirt,person==='extra'?extraStyle:person==='player'?3:1),roughness:.86,metalness:0});
  const innerMat = mat(P.inner, 0.78, 0.01);
  const pantsMat = person === 'child'
    ? new THREE.MeshStandardMaterial({ map: getACNHTex('denim'), roughness: 0.80 })
    : mat(P.pants, 0.78, 0.02);
  const shoeMat = mat(P.shoe, 0.46, 0.06);
  const soleMat = mat('#f2ece0', 0.82, 0.0);

  const root = new THREE.Group();


  const rig = new THREE.Group();
  rig.scale.setScalar(P.scale);
  root.add(rig);

  // Soft radial contact shadow stays below each animated person.
  const ao = new THREE.Mesh(
    sharedShape('Circle',seated ? 0.36 : 0.32, 24),
    new THREE.MeshBasicMaterial({ map:clothContact(), transparent: true, opacity:0.56, depthWrite: false, polygonOffset:true,polygonOffsetFactor:-1 })
  );
  ao.rotation.x = -PI / 2;
  ao.position.y = 0.008;
  root.add(ao);

  // ---------------- CUTE STURDY ACNH LEGS & CHUNKY SHOES ----------------
  const hipY = seated ? (0.34 / P.scale) : 0.36;
  const legPivots = [];
  for (const s of [-1, 1]) {
    const leg = new THREE.Group();
    leg.position.set(s * 0.092, hipY, 0);
    rig.add(leg);
    legPivots.push(leg);

    if (seated) {
      // Forward thigh (+Z) + bent lower leg down to floor
      const thigh = makeACNHLimb([0, 0.01, 0], [0, -0.04, 0.28], 0.064, 0.060, pantsMat, 12);
      const shinMat = P.shorts ? skinMat : pantsMat;
      const shin = makeACNHLimb([0, -0.04, 0.28], [0, -(hipY - 0.09), 0.30], 0.056, 0.050, shinMat, 12);
      leg.add(thigh, shin);
      const shoe = new THREE.Group();
      shoe.position.set(0, -(hipY - 0.058), 0.35);
      const body = new THREE.Mesh(sharedShape('Sphere',0.064, 12, 10), shoeMat);
      body.scale.set(0.95, 0.72, 1.42); body.castShadow = true;
      const sole = new THREE.Mesh(sharedShape('Cylinder',0.060, 0.064, 0.022, 12), soleMat);
      sole.scale.set(0.98, 1, 1.38); sole.position.y = -0.032;
      shoe.add(body, sole);
      leg.add(shoe);
    } else {
      if (P.shorts) {
        const upper = new THREE.Mesh(sharedShape('Cylinder',0.060, 0.066, 0.14, 12), pantsMat);
        upper.position.y = -0.07; upper.castShadow = true;
        const calf = new THREE.Mesh(sharedShape('Cylinder',0.045, 0.049, 0.12, 12), skinMat);
        calf.position.y = -0.185;
        const sock = new THREE.Mesh(sharedShape('Cylinder',0.048, 0.048, 0.055, 12), mat('#ffffff', 0.8));
        sock.position.y = -0.255;
        leg.add(upper, calf, sock);
      } else if (P.capri) {
        const upper = new THREE.Mesh(sharedShape('Cylinder',0.062, 0.067, 0.19, 12), pantsMat);
        upper.position.y = -0.095; upper.castShadow = true;
        const calf = new THREE.Mesh(sharedShape('Cylinder',0.046, 0.049, 0.09, 12), skinMat);
        calf.position.y = -0.23;
        leg.add(upper, calf);
      } else {
        const pantLeg = new THREE.Mesh(sharedShape('Cylinder',0.058, 0.066, 0.27, 12), pantsMat);
        pantLeg.position.y = -0.135; pantLeg.castShadow = true;
        leg.add(pantLeg);
        if (person === 'child') {
          const cuff = new THREE.Mesh(sharedShape('Cylinder',0.064, 0.064, 0.036, 12), mat('#7596b8', 0.8));
          cuff.position.y = -0.245;
          leg.add(cuff);
        }
      }
      const shoe = new THREE.Group();
      shoe.position.set(0, -0.31, 0.036);
      const body = new THREE.Mesh(sharedShape('Sphere',0.064, 12, 10), shoeMat);
      body.scale.set(0.95, 0.72, 1.42); body.castShadow = true;
      const sole = new THREE.Mesh(sharedShape('Cylinder',0.060, 0.064, 0.022, 12), soleMat);
      sole.scale.set(0.98, 1, 1.38); sole.position.y = -0.032;
      shoe.add(body, sole);
      leg.add(shoe);
    }
  }

  // ---------------- CHUBBY BELL/PEAR ACNH TORSO ----------------
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, hipY, 0);
  torsoGroup.rotation.x = P.hunched || 0;
  rig.add(torsoGroup);

  const torsoH = 0.40;
  const pts = [
    new THREE.Vector2(0.02, 0.0),
    new THREE.Vector2(0.175, 0.03),
    new THREE.Vector2(0.195, 0.13),
    new THREE.Vector2(0.172, 0.27),
    new THREE.Vector2(0.135, 0.36),
    new THREE.Vector2(0.078, 0.41)
  ];
  const torsoMesh = new THREE.Mesh(sharedShape('Lathe',pts, 18), shirtMat);
  torsoMesh.scale.set(1.04, 1.0, 0.88);
  torsoMesh.castShadow = true; torsoMesh.receiveShadow = true;
  torsoGroup.add(torsoMesh);

  const hem = new THREE.Mesh(sharedShape('Torus',0.170, 0.021, 8, 18), pantsMat);
  hem.rotation.x = PI / 2; hem.scale.set(1.04, 0.88, 1); hem.position.y = 0.02;
  torsoGroup.add(hem);

  // Taiwanese Wardrobe Details
  if (person === 'aunt' || person === 'player' || person === 'guide' || (person === 'extra' && extraStyle % 4 === 0)) {
    const inner = new THREE.Mesh(sharedShape('Box',0.115, 0.33, 0.036), innerMat);
    inner.position.set(0, 0.21, 0.148);
    torsoGroup.add(inner);
    for (const s of [-1, 1]) {
      const lapel = new THREE.Mesh(sharedShape('Box',0.046, 0.33, 0.044), shirtMat);
      lapel.position.set(s * 0.078, 0.21, 0.144);
      torsoGroup.add(lapel);
    }
    if (person === 'guide') {
      for (const s of [-1, 1]) {
        const lan = new THREE.Mesh(sharedShape('Box',0.014, 0.16, 0.012), mat('#f2cb52', 0.45));
        lan.position.set(s * 0.036, 0.29, 0.160); lan.rotation.z = s * 0.26;
        torsoGroup.add(lan);
      }
      const badge = new THREE.Mesh(sharedShape('Box',0.082, 0.10, 0.016), mat('#fffaf0', 0.4));
      badge.position.set(0, 0.19, 0.170);
      const bTop = new THREE.Mesh(sharedShape('Box',0.082, 0.026, 0.018), mat('#2d7e73', 0.5));
      bTop.position.set(0, 0.226, 0.172);
      const amp = new THREE.Mesh(sharedShape('Box',0.080, 0.092, 0.046), mat('#282c30', 0.38, 0.3));
      amp.position.set(-0.195, 0.07, 0.05);
      const gr = new THREE.Mesh(sharedShape('Circle',0.028, 12), mat('#555d64', 0.5));
      gr.position.set(-0.195, 0.068, 0.075);
      torsoGroup.add(badge, bTop, amp, gr);
    }
  } else if (person === 'grandpa') {
    for (const s of [-1, 1]) {
      const col = new THREE.Mesh(sharedShape('Box',0.066, 0.048, 0.024), shirtMat);
      col.position.set(s * 0.056, 0.36, 0.112); col.rotation.z = -s * 0.35;
      torsoGroup.add(col);
    }
    const pocket = new THREE.Mesh(sharedShape('Box',0.072, 0.072, 0.016), mat('#c2ccc0', 0.78));
    pocket.position.set(-0.076, 0.24, 0.156);
    const pen = new THREE.Mesh(sharedShape('Cylinder',0.006, 0.006, 0.072, 8), mat('#2a55a0', 0.3, 0.4));
    pen.position.set(-0.058, 0.288, 0.164); pen.rotation.z = -0.10;
    torsoGroup.add(pocket, pen);
  } else if (person === 'mother') {
    const apron = new THREE.Mesh(sharedShape('Box',0.19, 0.26, 0.030), mat('#d6ccb4', 0.84));
    apron.position.set(0, 0.15, 0.158);
    const pocket = new THREE.Mesh(sharedShape('Box',0.10, 0.075, 0.018), mat('#c2b69b', 0.86));
    pocket.position.set(0, 0.12, 0.175);
    torsoGroup.add(apron, pocket);
  } else if (person === 'child') {
    const bib = new THREE.Mesh(sharedShape('Box',0.17, 0.18, 0.032), pantsMat);
    bib.position.set(0, 0.15, 0.158);
    torsoGroup.add(bib);
    for (const s of [-1, 1]) {
      const st = new THREE.Mesh(sharedShape('Box',0.034, 0.18, 0.026), pantsMat);
      st.position.set(s * 0.068, 0.28, 0.140);
      const btn = new THREE.Mesh(sharedShape('Sphere',0.015, 8, 8), mat('#f2c555', 0.25, 0.75));
      btn.position.set(s * 0.068, 0.23, 0.174);
      torsoGroup.add(st, btn);
    }
  } else if (person === 'kid') {
    const s1 = new THREE.Mesh(sharedShape('Torus',0.166, 0.019, 8, 18), innerMat);
    s1.rotation.x = PI / 2; s1.scale.set(1.04, 0.88, 1); s1.position.y = 0.22;
    const s2 = new THREE.Mesh(sharedShape('Torus',0.172, 0.013, 8, 18), mat('#eb5c44', 0.7));
    s2.rotation.x = PI / 2; s2.scale.set(1.04, 0.88, 1); s2.position.y = 0.165;
    torsoGroup.add(s1, s2);
  } else if (person === 'craft') {
    const apron = new THREE.Mesh(sharedShape('Box',0.23, 0.34, 0.032), mat('#73573d', 0.86));
    apron.position.set(0, 0.17, 0.160);
    const pocket = new THREE.Mesh(sharedShape('Box',0.125, 0.092, 0.022), mat('#5c442e', 0.88));
    pocket.position.set(0.02, 0.15, 0.180);
    const ruler = new THREE.Mesh(sharedShape('Box',0.024, 0.12, 0.012), mat('#f2cf66', 0.4));
    ruler.position.set(0.052, 0.23, 0.180); ruler.rotation.z = -0.14;
    const pencil = new THREE.Mesh(sharedShape('Cylinder',0.007, 0.007, 0.11, 8), mat('#d4422c', 0.45));
    pencil.position.set(0.01, 0.22, 0.180); pencil.rotation.z = 0.08;
    const shTowel = new THREE.Mesh(sharedShape('Box',0.082, 0.20, 0.17), mat('#faf4e8', 0.88));
    shTowel.position.set(-0.15, 0.33, 0.01); shTowel.rotation.z = 0.22;
    torsoGroup.add(apron, pocket, ruler, pencil, shTowel);
  } else if (person === 'crew') {
    const towelMat = new THREE.MeshStandardMaterial({ map: getACNHTex('crew_towel'), roughness: 0.88 });
    const wrap = new THREE.Mesh(sharedShape('Torus',0.112, 0.030, 8, 16), mat('#faf5ea', 0.88));
    wrap.rotation.x = PI / 2; wrap.position.set(0, 0.37, 0.01);
    torsoGroup.add(wrap);
    if (crewStyle % 3 !== 2) {
      for (const s of [-1, 1]) {
        const tail = new THREE.Mesh(sharedShape('Box',0.072, 0.22, 0.028), towelMat);
        tail.position.set(s * 0.086, 0.25, 0.162); tail.rotation.z = -s * 0.08;
        torsoGroup.add(tail);
      }
    }
  }

  if (person === 'player') {
    if(pose!=='sharePhone'){
      const pattern=geom();travelPack(pattern,true);
      const pack=renderer.mesh(pattern).group;
      pack.rotation.y=Math.PI;pack.scale.setScalar(.92);pack.position.set(0,.009,-.209);
      torsoGroup.add(pack);
    }
    const camBody = new THREE.Mesh(sharedShape('Box',0.130, 0.088, 0.064), mat('#242b30', 0.28, 0.65));
    camBody.position.set(0.03, 0.19, 0.195);
    const camTop = new THREE.Mesh(sharedShape('Box',0.130, 0.024, 0.064), mat('#dce3e6', 0.22, 0.85));
    camTop.position.set(0.03, 0.242, 0.195);
    const lens = new THREE.Mesh(sharedShape('Cylinder',0.032, 0.034, 0.054, 14), mat('#171b1f', 0.18, 0.85));
    lens.rotation.x = PI / 2; lens.position.set(0.03, 0.19, 0.240);
    const ring = new THREE.Mesh(sharedShape('Cylinder',0.036, 0.036, 0.010, 14), mat('#eef3f6', 0.2, 0.9));
    ring.rotation.x = PI / 2; ring.position.set(0.03, 0.19, 0.258);
    torsoGroup.add(camBody,camTop,lens,ring);
  } else if (person === 'aunt' || (person === 'extra' && extraStyle % 4 === 2)) {
    const bag = new THREE.Mesh(sharedShape('Box',0.078, 0.135, 0.165), mat('#784836', 0.48));
    bag.position.set(0.205, 0.07, 0.02);
    const clasp = new THREE.Mesh(sharedShape('Sphere',0.015, 8, 8), mat('#f2c75c', 0.2, 0.85));
    clasp.position.set(0.246, 0.085, 0.02);
    torsoGroup.add(bag, clasp);
  }

  // ---------------- CUTE STUBBY ACNH ARMS & MITTEN HANDS ----------------
  const shortSleeve = ['grandpa', 'kid', 'crew', 'craft'].includes(person) || (person === 'extra' && extraStyle % 2 === 0);
  const foreMat = shortSleeve ? skinMat : (person === 'guide' ? innerMat : shirtMat);
  const armPivots = [];
  let spectatorPhone=null;

  for (const s of [-1, 1]) {
    const arm = new THREE.Group();
    const sh = [s * 0.162, 0.33, 0];
    arm.position.set(sh[0], sh[1], sh[2]);
    torsoGroup.add(arm);
    armPivots.push(arm);

    const raised = (pose === 'thumb' || pose === 'wave') && s === -1;
    let handPos;
    // Exact hand targets in torso-local coords (Note: +Z is forward!)
    // holdBook -> world y = hipY + 0.29 = 0.65 (Grandpa), z = +0.29 -> matches book at y=0.65, dz=-0.29!
    // holdArt  -> Kid (scale 0.78): world y = (0.36+0.29)*0.78 = 0.51 -> matches drawing at y=0.52!
    //             Mother (scale 0.99): world y = (0.36+0.29)*0.99 = 0.64 -> matches drawing at y=0.66!
    if (raised) handPos = [s * 0.14, 0.12, 0.19];
    else if (pose === 'extraPhoto') handPos = [-s * 0.075, 0.11, 0.27];
    else if (pose === 'phoneScroll') handPos = [-s * 0.065, -0.05, 0.26];
    else if (pose === 'pray') handPos = [-s * 0.095, 0.02, 0.27];
    else if (pose === 'suona') handPos = [-s * 0.06, 0.09, 0.26];
    else if (pose === 'gong') handPos = [s * 0.08, 0.02, 0.28];
    else if (pose === 'flag') handPos = [s === 1 ? 0.08 : -0.10, s === 1 ? 0.08 : -0.12, 0.24];
    else if (pose === 'holdBook') handPos = [-s * 0.01, -0.04, 0.29];
    else if (pose === 'holdArt') handPos = [-s * 0.02, -0.04, 0.26];
    else if (pose === 'drive' || pose === 'push' || (pose === 'selfie' && s === -1)) handPos = [s * 0.02, pose === 'push' ? -0.10 : -0.02, 0.34];
    else if (pose === 'cook') handPos = [-s * 0.02, -0.05, 0.25];
    else handPos = [s * 0.095, -0.25, seated ? 0.16 : 0.02];

    const mid = [handPos[0] * 0.5 + s * 0.02, handPos[1] * 0.5 - (raised ? 0.03 : 0), handPos[2] * 0.5];
    const upper = makeACNHLimb([0, 0, 0], mid, 0.046, 0.052, shirtMat, 12);
    const fore = makeACNHLimb(mid, handPos, 0.040, 0.046, foreMat, 12);
    arm.add(upper, fore);
    if (pose === 'thumb' && raised) {
      // Unmistakable cute horizontal clenched fist + 4 curled finger rolls + inner-top angled thumb (👍!)
      const fist = new THREE.Group();
      fist.position.set(handPos[0], handPos[1], handPos[2]);
      const palm = new THREE.Mesh(sharedShape('Sphere',0.048, 12, 10), skinMat);
      palm.scale.set(1.12, 1.04, 0.92);
      palm.castShadow = true;
      fist.add(palm);
      // 4 clearly stacked curled fingers on the front/outer side of the fist
      const creaseMat = mat(mixHex(P.skin, '#9a6848', 0.25), 0.65);
      for (let f = 0; f < 4; f++) {
        const fy = 0.028 - f * 0.0185;
        const finger = new THREE.Mesh(sharedShape('Sphere',0.0145, 10, 8), skinMat);
        finger.scale.set(1.55, 0.72, 1.05);
        finger.position.set(s * 0.018, fy, 0.036);
        fist.add(finger);
        if (f < 3) {
          const line = new THREE.Mesh(sharedShape('Box',0.036, 0.003, 0.012), creaseMat);
          line.position.set(s * 0.018, fy - 0.0095, 0.044);
          fist.add(line);
        }
      }
      // Chubby thumb rising from the INNER-TOP edge of the fist & curving gently inward (classic 👍!)
      const thumbBase = [-s * 0.030, 0.026, 0.006];
      const thumbMid  = [-s * 0.044, 0.068, 0.010];
      const thumbTop  = [-s * 0.040, 0.098, 0.014];
      fist.add(makeACNHLimb(thumbBase, thumbMid, 0.019, 0.022, skinMat, 10));
      fist.add(makeACNHLimb(thumbMid, thumbTop, 0.016, 0.019, skinMat, 10));
      const tip = new THREE.Mesh(sharedShape('Sphere',0.017, 10, 8), skinMat);
      tip.position.set(thumbTop[0], thumbTop[1], thumbTop[2]);
      fist.add(tip);
      arm.add(fist);
    } else {
      const mitten = new THREE.Mesh(sharedShape('Sphere',0.049, 12, 10), skinMat);
      mitten.position.set(handPos[0], handPos[1], handPos[2]);
      mitten.castShadow = true;
      const th = new THREE.Mesh(sharedShape('Sphere',0.021, 8, 8), skinMat);
      th.position.set(handPos[0] - s * 0.038, handPos[1] + 0.016, handPos[2] + 0.018);
      arm.add(mitten, th);
    }

    if (person === 'grandpa' && s === -1) {
      const watch = new THREE.Mesh(sharedShape('Torus',0.044, 0.008, 8, 12), mat('#cfd6db', 0.2, 0.85));
      watch.rotation.x = PI / 2;
      watch.position.set((mid[0] + handPos[0]) * 0.5, (mid[1] + handPos[1]) * 0.5, (mid[2] + handPos[2]) * 0.5);
      arm.add(watch);
    }
    if (person === 'guide' && s === 1 && pose === 'rest') {
      const board = new THREE.Mesh(sharedShape('Box',0.18, 0.22, 0.016), mat('#946a44', 0.72));
      board.position.set(handPos[0] - 0.02, handPos[1], handPos[2] + 0.07);
      board.rotation.set(-0.35, -0.2, -0.15);
      const paper = new THREE.Mesh(sharedShape('Box',0.15, 0.18, 0.018), mat('#fffaf0', 0.8));
      board.add(paper);
      arm.add(board);
    }
    if (pose === 'suona' && s === 1) {
      // Traditional Taiwanese suona (嗩吶) brass trumpet horn
      const horn = new THREE.Group();
      horn.position.set(handPos[0] - 0.06, handPos[1] + 0.04, handPos[2] + 0.08);
      horn.rotation.x = PI / 2 - 0.18;
      const tube = new THREE.Mesh(sharedShape('Cylinder',0.012, 0.018, 0.24, 8), mat('#5e3820', 0.6));
      const bell = new THREE.Mesh(sharedShape('Cylinder',0.058, 0.018, 0.10, 12), mat('#f0c446', 0.22, 0.85));
      bell.position.y = 0.15;
      horn.add(tube, bell);
      arm.add(horn);
    }
    if (pose === 'gong' && s === -1) {
      // Brass temple gong (銅鑼) held in left hand
      const gongM = new THREE.Mesh(sharedShape('Cylinder',0.14, 0.14, 0.022, 16), mat('#f0be3c', 0.25, 0.82));
      gongM.rotation.x = PI / 2;
      gongM.position.set(handPos[0] + 0.04, handPos[1], handPos[2] + 0.04);
      arm.add(gongM);
    }
    if (pose === 'flag' && s === 1) {
      // Crimson & gold ceremonial Wangye procession banner (王爺三角旗)
      const fl = new THREE.Group();
      fl.position.set(handPos[0], handPos[1], handPos[2] + 0.04);
      const pole = new THREE.Mesh(sharedShape('Cylinder',0.013, 0.013, 1.55, 6), mat('#8a633c', 0.7));
      pole.position.y = 0.42;
      const cloth = new THREE.Mesh(sharedShape('Box',0.012, 0.48, 0.42), mat('#cf3426', 0.72));
      cloth.position.set(0, 0.90, -0.22);
      const trim = new THREE.Mesh(sharedShape('Box',0.016, 0.50, 0.05), mat('#f5c946', 0.45));
      trim.position.set(0, 0.90, -0.02);
      fl.add(pole, cloth, trim);
      arm.add(fl);
    }
    if (pose === 'pray' && s === 1) {
      // Three slender Taiwanese incense sticks with glowing red ember tips held in prayer!
      const incense = new THREE.Group();
      incense.position.set(handPos[0] - 0.06, handPos[1] + 0.03, handPos[2] + 0.02);
      incense.rotation.x = 0.24;
      for (const ix of [-0.014, 0, 0.014]) {
        const stick = new THREE.Mesh(sharedShape('Cylinder',0.0035, 0.0035, 0.26, 6), mat('#8a5a36', 0.8));
        stick.position.set(ix, 0.11, 0);
        const redBase = new THREE.Mesh(sharedShape('Cylinder',0.004, 0.004, 0.06, 6), mat('#c8382b', 0.7));
        redBase.position.set(ix, -0.02, 0);
        const ember = new THREE.Mesh(sharedShape('Sphere',0.007, 6, 6), new THREE.MeshBasicMaterial({ color: 0xff5a26 }));
        ember.position.set(ix, 0.24, 0);
        incense.add(stick, redBase, ember);
      }
      arm.add(incense);
    }
    if ((pose === 'extraPhoto' || pose === 'phoneScroll') && s === 1) {
      // Cute 3D smartphone held up (photo) or tilted down (scrolling)
      const phone = new THREE.Group();
      const isScroll = pose === 'phoneScroll';
      phone.position.set(handPos[0] - (isScroll ? 0.075 : 0.088), handPos[1] + (isScroll ? 0.015 : 0.025), handPos[2] + 0.024);
      phone.rotation.x = isScroll ? -0.95 : -0.18;
      const body = new THREE.Mesh(sharedShape('Box',isScroll ? 0.072 : 0.125, isScroll ? 0.125 : 0.075, 0.014), mat('#242b30', 0.3, 0.6));
      const screen = new THREE.Mesh(sharedShape('Box',isScroll ? 0.058 : 0.108, isScroll ? 0.108 : 0.060, 0.004), new THREE.MeshBasicMaterial({ color: isScroll ? 0xcbe8ff : 0xffe4b0 }));
      screen.position.z = -0.007;
      const lens = new THREE.Mesh(sharedShape('Cylinder',0.010, 0.010, 0.008, 8), mat('#11161a', 0.15, 0.9));
      lens.rotation.x = PI / 2; lens.position.set(isScroll ? 0.016 : 0.036, isScroll ? 0.038 : 0.016, 0.008);
      phone.add(body, screen, lens);
      arm.add(phone);spectatorPhone=phone;
    }
  }

  // ---------------- BIG ROUND ACNH HEAD + SUPER EXPRESSIVE FACE ----------------
  const headGroup = new THREE.Group();
  headGroup.position.set(0, torsoH + 0.01, (P.hunched || 0) * 0.2);
  headGroup.rotation.x = -(P.hunched || 0) * 0.8;
  headGroup.rotation.y = headTurn || 0;
  torsoGroup.add(headGroup);

  const headR = 0.245;
  const headY = 0.23;
  const headGeo = sharedShape('Sphere',headR, 22, 16);
  if(!headGeo.userData.moulded){
  const hp = headGeo.attributes.position;
  for (let i = 0; i < hp.count; i++) {
    let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
    x *= 1.04; y *= 0.96; z *= 0.98;
    if (y < 0.02 && y > -0.16) {
      const ch = Math.sin(((0.02 - y) / 0.18) * PI);
      x *= (1 + ch * 0.05);
    }
    hp.setXYZ(i, x, y, z);
  }
  headGeo.computeVertexNormals();headGeo.userData.moulded=true;
  }
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.position.set(0, headY, 0);
  headMesh.castShadow = true; headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  const fz = headR * 0.96;

  // Cute Rounded Ears (+ Aunt's gold bead earrings)
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(sharedShape('Sphere',0.045, 10, 8), skinMat);
    ear.scale.set(0.55, 1.08, 0.82);
    ear.position.set(s * (headR * 1.02), headY - 0.015, 0.0);
    headGroup.add(ear);
    if (person === 'aunt') {
      const ring = new THREE.Mesh(sharedShape('Sphere',0.019, 10, 8), mat('#f2c75c', 0.16, 0.88));
      ring.position.set(s * (headR * 1.07), headY - 0.064, 0.008);
      headGroup.add(ring);
    }
  }

  // Cute Button Nose
  const nose = new THREE.Mesh(sharedShape('Sphere',0.027, 10, 8), noseMat);
  nose.scale.set(1.15, 0.92, 0.95);
  nose.position.set(0, headY - 0.022, fz + 0.014);
  headGroup.add(nose);

  // Rosy Cheek Blush Discs
  const blushMat = new THREE.MeshBasicMaterial({
    color: 0xf28b7d, transparent: true,
    opacity: (person === 'child' || person === 'kid' || person === 'aunt') ? 0.42 : 0.25
  });
  for (const s of [-1, 1]) {
    const bl = new THREE.Mesh(sharedShape('Circle',0.038, 12), blushMat);
    bl.position.set(s * 0.130, headY - 0.048, fz - 0.022);
    bl.rotation.y = s * 0.46;
    if(!masked)headGroup.add(bl);
  }

  // Big Glossy ACNH Eyes + Happy ^ ^ Smile Arcs + Expressive Eyebrows
  const eyeWhiteMat = mat('#ffffff', 0.15);
  const irisMat = mat('#241710', 0.08, 0.15);
  const browMat = mat(person === 'grandpa' ? '#dcdcd2' : P.hair, 0.6);
  const openEyeGroups = [], smileEyeGroups = [], browMeshes = [];

  for (const s of [-1, 1]) {
    const ex = s * 0.092, ey = headY + 0.018, ez = fz - 0.010;
    const eg = new THREE.Group();
    eg.position.set(ex, ey, ez); eg.rotation.y = s * 0.30;
    headGroup.add(eg); openEyeGroups.push(eg);

    const sclera = new THREE.Mesh(sharedShape('Sphere',0.037, 12, 10), eyeWhiteMat);
    sclera.scale.set(0.95, 1.18, 0.32);
    const iris = new THREE.Mesh(sharedShape('Cylinder',0.025, 0.025, 0.012, 12), irisMat);
    iris.rotation.x = PI / 2; iris.scale.set(0.92, 1.18, 1); iris.position.set(0, -0.002, 0.009);
    const glint1 = new THREE.Mesh(sharedShape('Sphere',0.009, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint1.position.set(-0.008, 0.011, 0.017);
    const glint2 = new THREE.Mesh(sharedShape('Sphere',0.0045, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint2.position.set(0.008, -0.009, 0.016);
    const lash = new THREE.Mesh(sharedShape('Torus',0.037, 0.0055, 6, 12, PI), mat('#241812', 0.5));
    lash.scale.set(0.98, 1.18, 1); lash.position.set(0, 0.002, 0.010);
    eg.add(sclera, iris, glint1, glint2, lash);

    const sg = new THREE.Group();
    sg.position.set(ex, ey - 0.006, ez + 0.010); sg.rotation.y = s * 0.30;
    const arc = new THREE.Mesh(sharedShape('Torus',0.029, 0.0068, 6, 12, PI), mat('#2b1e16', 0.5));
    sg.add(arc); sg.visible = false;
    headGroup.add(sg); smileEyeGroups.push(sg);

    const brow = new THREE.Mesh(sharedShape('Box',0.058, (person === 'grandpa' || person === 'craft') ? 0.016 : 0.011, 0.014), browMat);
    brow.position.set(ex, ey + 0.060, ez + 0.006); brow.rotation.y = s * 0.30;
    brow.userData = { side: s, baseY: ey + 0.060 };
    headGroup.add(brow); browMeshes.push(brow);
  }

  // Cute Expressive Mouth
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, headY - 0.078, fz - 0.002);
  headGroup.add(mouthGroup);
  const lipMat = mat((person === 'aunt' || person === 'guide') ? '#c96559' : '#9c5b4f', 0.45);
  const mNeutral = new THREE.Mesh(sharedShape('Torus',0.025, 0.0055, 6, 12, PI * 0.85), lipMat);
  mNeutral.rotation.z = PI * 1.075; mNeutral.position.y = 0.012;
  const mSmile = new THREE.Mesh(sharedShape('Circle',0.034, 12, PI, PI), mat('#d96e62', 0.4));
  mSmile.position.y = 0.012;
  const mSad = new THREE.Mesh(sharedShape('Torus',0.025, 0.0055, 6, 12, PI), lipMat);
  mSad.position.y = -0.014;
  const mTalk = new THREE.Mesh(sharedShape('Sphere',0.023, 10, 8), mat('#592922', 0.7));
  mTalk.scale.set(1.15, 1.05, 0.4);
  mouthGroup.add(mNeutral, mSmile, mSad, mTalk);

  // ---- GRANDPA'S ICONIC BIG GOLD DOUBLE-BRIDGE GLASSES ----
  if (person === 'grandpa' || (person === 'extra' && extraStyle === 5)) {
    const glasses = new THREE.Group();
    const frameMat = person === 'grandpa' ? mat('#e5be64', 0.16, 0.90) : mat('#433c36', 0.3, 0.6);
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xeaf8ff, transparent: true, opacity: 0.32, roughness: 0.04, metalness: 0.25, side: THREE.DoubleSide
    });
    const gz = fz + 0.034, gy = headY + 0.015, rRim = person === 'grandpa' ? 0.060 : 0.050;
    for (const s of [-1, 1]) {
      const gx = s * 0.094;
      const rim = new THREE.Mesh(sharedShape('Torus',rRim, 0.0075, 8, 20), frameMat);
      rim.position.set(gx, gy, gz);
      const lens = new THREE.Mesh(sharedShape('Circle',rRim - 0.003, 16), lensMat);
      lens.position.set(gx, gy, gz - 0.002);
      const arm = new THREE.Mesh(sharedShape('Cylinder',0.005, 0.005, gz + 0.01, 6), frameMat);
      arm.rotation.x = PI / 2; arm.position.set(s * (headR * 0.98), gy + 0.008, gz * 0.48);
      const hinge = new THREE.Mesh(sharedShape('Box',0.088, 0.008, 0.008), frameMat);
      hinge.position.set(s * 0.192, gy + 0.008, gz);
      glasses.add(rim, lens, arm, hinge);
    }
    const bridgeLow = new THREE.Mesh(sharedShape('Cylinder',0.005, 0.005, 0.068, 6), frameMat);
    bridgeLow.rotation.z = PI / 2; bridgeLow.position.set(0, gy + 0.008, gz + 0.002);
    glasses.add(bridgeLow);
    if (person === 'grandpa') {
      const bridgeHigh = new THREE.Mesh(sharedShape('Cylinder',0.0048, 0.0048, 0.110, 6), frameMat);
      bridgeHigh.rotation.z = PI / 2; bridgeHigh.position.set(0, gy + 0.038, gz + 0.002);
      glasses.add(bridgeHigh);
    }
    headGroup.add(glasses);
  }

  // ---- 2021 MEDICAL MASK ----
  if (masked) {
    nose.visible=false;mouthGroup.visible=false;
    const maskMesh=new THREE.Mesh(fittedMask(),new THREE.MeshStandardMaterial({
      vertexColors:true,roughness:.94,side:THREE.DoubleSide
    }));
    headGroup.add(maskMesh);
  }

  // ---- CHUNKY STYLIZED ACNH HAIRSTYLES & CAPS (ALWAYS CLEAR OF EYES!) ----
  const hairGroup = new THREE.Group();
  headGroup.add(hairGroup);
  const scalp = new THREE.Mesh(sharedShape('Sphere',headR * 1.07, 18, 12, 0, PI * 2, 0, PI * 0.50), hairMat);
  scalp.scale.set(1.04, 0.98, 1.02); scalp.position.set(0, headY + 0.034, -0.018); scalp.rotation.x = -0.40; scalp.castShadow = true;
  hairGroup.add(scalp);

  if (person === 'grandpa') {
    for (let k = -1; k <= 1; k++) {
      const puff = new THREE.Mesh(sharedShape('Sphere',0.075, 10, 8), hairMat);
      puff.scale.set(1.2, 0.55, 0.85); puff.position.set(k * 0.072 + 0.02, headY + 0.215, 0.055);
      hairGroup.add(puff);
    }
  } else if (person === 'aunt') {
    for (const s of [-1, 1]) {
      const puff = new THREE.Mesh(sharedShape('Sphere',0.118, 12, 10), hairMat);
      puff.scale.set(0.68, 1.38, 1.08); puff.position.set(s * (headR * 0.98), headY - 0.02, -0.025);
      hairGroup.add(puff);
    }
    const back = new THREE.Mesh(sharedShape('Sphere',headR * 1.06, 14, 10), hairMat);
    back.scale.set(1.06, 1.05, 0.82); back.position.set(0, headY - 0.02, -0.10);
    const clip = new THREE.Mesh(sharedShape('Sphere',0.021, 8, 8), mat('#fff4d6', 0.15, 0.3));
    clip.scale.set(1.9, 0.65, 0.65); clip.position.set(-0.148, headY + 0.148, fz - 0.055); clip.rotation.z = 0.42;
    hairGroup.add(back, clip);
  } else if (person === 'mother') {
    for (const s of [-1, 1]) {
      const sideH = new THREE.Mesh(sharedShape('Sphere',0.095, 10, 8), hairMat);
      sideH.scale.set(0.62, 1.25, 1.05); sideH.position.set(s * (headR * 0.95), headY, -0.02);
      hairGroup.add(sideH);
    }
    const bun = new THREE.Mesh(sharedShape('Sphere',0.095, 12, 10), hairMat);
    bun.position.set(0, headY - 0.02, -headR * 1.06);
    const pin = new THREE.Mesh(sharedShape('Cylinder',0.008, 0.008, 0.22, 6), mat('#6ea88b', 0.3, 0.3));
    pin.rotation.z = 1.25; pin.position.set(0, headY - 0.02, -headR * 1.06);
    hairGroup.add(bun, pin);
  } else if (person === 'child') {
    const scrunchie = new THREE.Mesh(sharedShape('Torus',0.056, 0.022, 8, 14), mat('#ffd052', 0.5));
    scrunchie.position.set(0, headY + 0.138, -headR * 1.02);
    const tail = new THREE.Mesh(sharedShape('Sphere',0.112, 12, 10), hairMat);
    tail.scale.set(0.85, 1.55, 0.85); tail.position.set(0, headY + 0.06, -headR * 1.38); tail.rotation.x = 0.45;
    const bangs = new THREE.Mesh(sharedShape('Sphere',headR * 0.98, 14, 10, 0, PI * 2, 0, PI * 0.34), hairMat);
    bangs.position.set(0, headY + 0.098, 0.02);
    hairGroup.add(scrunchie, tail, bangs);
  } else if (person === 'kid') {
    const bowl = new THREE.Mesh(sharedShape('Sphere',headR * 1.10, 16, 10, 0, PI * 2, 0, PI * 0.44), hairMat);
    bowl.position.set(0, headY + 0.060, 0.005);
    hairGroup.add(bowl);
  } else if (person === 'guide') {
    for (const s of [-1, 1]) {
      const bob = new THREE.Mesh(sharedShape('Sphere',0.098, 12, 10), hairMat);
      bob.scale.set(0.62, 1.28, 1.05); bob.position.set(s * (headR * 0.96), headY - 0.01, -0.02);
      hairGroup.add(bob);
    }
    const back = new THREE.Mesh(sharedShape('Sphere',headR * 1.03, 14, 10), hairMat);
    back.scale.set(1.04, 0.96, 0.78); back.position.set(0, headY - 0.01, -0.09);
    hairGroup.add(back);
  } else if (person === 'player') {
    for (let k = -1; k <= 1; k++) {
      const lock = new THREE.Mesh(sharedShape('Sphere',0.090, 10, 8), hairMat);
      lock.scale.set(1.15, 0.55, 1.25); lock.position.set(k * 0.078, headY + 0.205, 0.045 + (k === 0 ? 0.02 : 0));
      lock.rotation.set(0.18, k * 0.15, -0.10);
      hairGroup.add(lock);
    }
  } else if (person === 'craft' || person === 'crew') {
    const capHex = person === 'craft' ? '#3a546b' : ['#d93d2e', '#c9382a', '#2e5575', '#d9782e', '#b83226', '#d45834'][crewStyle];
    const capMat = mat(capHex, 0.65);
    const dome = new THREE.Mesh(sharedShape('Sphere',headR * 1.14, 16, 12, 0, PI * 2, 0, PI * 0.46), capMat);
    dome.position.set(0, headY + 0.070, 0.005); dome.castShadow = true;
    const visor = new THREE.Mesh(sharedShape('Cylinder',headR * 1.12, headR * 1.24, 0.020, 16, 1, false, -PI * 0.36, PI * 0.72), capMat);
    visor.position.set(0, headY + 0.100, fz - 0.075); visor.rotation.x = 0.06;
    const btn = new THREE.Mesh(sharedShape('Sphere',0.022, 8, 6), capMat);
    btn.position.set(0, headY + 0.070 + headR * 1.14, 0.005);
    const emb = new THREE.Mesh(sharedShape('Circle',0.042, 12), mat(person === 'crew' ? '#ffd25a' : '#e4ecf2', 0.25, 0.5));
    emb.position.set(0, headY + 0.168, fz + 0.012);
    hairGroup.add(dome, visor, btn, emb);
  } else if (person === 'extra') {
    const hs = extraStyle % 6;
    if (hs === 0) {
      for (let k = -1; k <= 1; k++) {
        const lock = new THREE.Mesh(sharedShape('Sphere',0.082, 10, 8), hairMat);
        lock.scale.set(1.15, 0.55, 1.1); lock.position.set(k * 0.072, headY + 0.205, 0.045);
        hairGroup.add(lock);
      }
    } else if (hs === 1) {
      for (const s of [-1, 1]) {
        const bob = new THREE.Mesh(sharedShape('Sphere',0.092, 10, 8), hairMat);
        bob.scale.set(0.62, 1.25, 1.0); bob.position.set(s * (headR * 0.96), headY - 0.01, -0.02);
        hairGroup.add(bob);
      }
    } else if (hs === 2) {
      const bun = new THREE.Mesh(sharedShape('Sphere',0.088, 10, 8), hairMat);
      bun.position.set(0, headY + 0.24, -0.09);
      hairGroup.add(bun);
    } else if (hs === 3) {
      const hatMat = mat('#dec490', 0.80);
      const brim = new THREE.Mesh(sharedShape('Cylinder',headR * 1.55, headR * 1.60, 0.022, 18), hatMat);
      brim.position.set(0, headY + 0.135, 0);
      const crown = new THREE.Mesh(sharedShape('Sphere',headR * 1.08, 14, 10, 0, PI * 2, 0, PI * 0.50), hatMat);
      crown.position.set(0, headY + 0.135, 0);
      const band = new THREE.Mesh(sharedShape('Cylinder',headR * 1.09, headR * 1.11, 0.042, 16), mat('#c95c48', 0.7));
      band.position.set(0, headY + 0.155, 0);
      hairGroup.add(brim, crown, band);
    } else if (hs === 4) {
      const capMat = mat(['#466c85', '#c85b42', '#4c7864', '#b88c46'][extraStyle % 4], 0.65);
      const dome = new THREE.Mesh(sharedShape('Sphere',headR * 1.13, 14, 10, 0, PI * 2, 0, PI * 0.46), capMat);
      dome.position.set(0, headY + 0.068, 0.005);
      const visor = new THREE.Mesh(sharedShape('Cylinder',headR * 1.10, headR * 1.22, 0.020, 14, 1, false, -PI * 0.36, PI * 0.72), capMat);
      visor.position.set(0, headY + 0.098, fz - 0.072);
      hairGroup.add(dome, visor);
    } else {
      const tail = new THREE.Mesh(sharedShape('Sphere',0.10, 10, 8), hairMat);
      tail.scale.set(0.85, 1.45, 0.85); tail.position.set(0, headY + 0.05, -headR * 1.32); tail.rotation.x = 0.42;
      hairGroup.add(tail);
    }
  }

  // Special headwear & uniform accents for 東港迎王 yellowCrew (斗笠+紅緞帶), pinkCrew (藍鴨舌帽), & police (警察帽+反光背心)!
  if (person === 'yellowCrew') {
    // Classic woven bamboo conical hat (黃色斗笠) with vibrant red ribbon band (紅緞帶) — matching reference procession photo!
    const hatG = new THREE.Group();
    hatG.position.set(0, headY + 0.16, 0);
    const cone = new THREE.Mesh(sharedShape('Cone',0.39, 0.19, 18), mat('#e3be68', 0.78));
    cone.position.y = 0.06; cone.castShadow = true;
    const ribbon = new THREE.Mesh(sharedShape('Torus',0.18, 0.022, 8, 18), mat('#d92e26', 0.55));
    ribbon.rotation.x = PI / 2; ribbon.position.y = 0.08;
    const topCap = new THREE.Mesh(sharedShape('Cone',0.12, 0.07, 14), mat('#d92e26', 0.55));
    topCap.position.y = 0.145;
    hatG.add(cone, ribbon, topCap);
    headGroup.add(hatG);
  } else if (person === 'pinkCrew') {
    // Royal-blue baseball cap (藍色鴨舌帽) worn by King Boat crew!
    const capG = new THREE.Group();
    capG.position.set(0, headY + 0.12, 0);
    const dome = new THREE.Mesh(sharedShape('Sphere',headR * 1.05, 16, 10, 0, PI * 2, 0, PI * 0.54), mat('#2d62b5', 0.62));
    const brim = new THREE.Mesh(sharedShape('Cylinder',0.20, 0.21, 0.018, 14, 1, false, -PI * 0.42, PI * 0.84), mat('#224d94', 0.60));
    brim.position.set(0, 0.015, 0.17);
    capG.add(dome, brim);
    headGroup.add(capG);
  } else if (person === 'police') {
    // Taiwanese police peaked cap with gold badge + neon-yellow reflective vest stripes on torso!
    const capG = new THREE.Group();
    capG.position.set(0, headY + 0.15, 0);
    const crown = new THREE.Mesh(sharedShape('Cylinder',0.25, 0.22, 0.11, 16), mat('#1f2c3d', 0.55));
    const band = new THREE.Mesh(sharedShape('Cylinder',0.225, 0.225, 0.032, 16), mat('#d8b24c', 0.3, 0.6));
    band.position.y = -0.04;
    const visor = new THREE.Mesh(sharedShape('Box',0.24, 0.016, 0.14), mat('#14181f', 0.2, 0.4));
    visor.position.set(0, -0.045, 0.20);
    const badge = new THREE.Mesh(sharedShape('Sphere',0.028, 8, 8), mat('#f5cf58', 0.2, 0.85));
    badge.position.set(0, 0.01, 0.235);
    capG.add(crown, band, visor, badge);
    headGroup.add(capG);
    const vestStrip = new THREE.Mesh(sharedShape('Box',0.35, 0.042, 0.28), new THREE.MeshBasicMaterial({ color: 0xdcf538 }));
    vestStrip.position.set(0, 0.17, 0);
    torsoGroup.add(vestStrip);
  }

  let currentExpr = expr;
  function setExpression(e, hTurn) {
    currentExpr = e || 'neutral';
    if (typeof hTurn === 'number') headGroup.rotation.y = hTurn;
    const isHappy = currentExpr === 'smile';
    const isSad = currentExpr === 'sad' || currentExpr === 'sadTalk';
    const isAngry = currentExpr === 'angry';
    const keepOpen = (typeof forceEyesOpen !== 'undefined' && forceEyesOpen) || modal === 'shutter' || modal === 'dialogue';
    const showSmileArc = isHappy && !keepOpen;
    for (const eg of openEyeGroups) { eg.visible = !showSmileArc; if (keepOpen) eg.scale.y = 1; }
    for (const sg of smileEyeGroups) sg.visible = showSmileArc;
    mNeutral.visible = currentExpr === 'neutral';
    mSmile.visible = isHappy;
    mSad.visible = currentExpr === 'sad';
    mTalk.visible = currentExpr === 'talk1' || currentExpr === 'talk2' || currentExpr === 'smileTalk' || currentExpr === 'sadTalk' || isAngry;
    for (const b of browMeshes) {
      const s = b.userData.side;
      b.position.y = b.userData.baseY + (isHappy ? 0.010 : isAngry ? -0.011 : isSad ? -0.004 : 0);
      // Correct Three.js +Z face orientation: +s tilts inner brow DOWN (angry V), -s tilts inner brow UP (sad/worried / \)
      b.rotation.z = isAngry ? s * 0.36 : isSad ? -s * 0.26 : isHappy ? -s * 0.10 : 0;
    }
  }
  setExpression(expr, headTurn);

  const phaseSeed = (variantIdx * 1.37 + person.charCodeAt(0) * 0.73) % 6.28;
  // Convert the handset's two ends into the player's shoulder space each frame.
  // Both sleeves bend at a real elbow. The thumb wraps over the bezel.
  let fitPhone;
  if(pose==='sharePhone'){
    const V=THREE.Vector3,up=new V(0,1,0),zero=new V(),dir=new V(),joint=new V(),wrist=new V();
    const orientation=new THREE.Euler(0,0,0,'YZX'),inverse=new THREE.Quaternion();
    const center=new V(),local=new THREE.Quaternion(),turn=new THREE.Quaternion();
    const arms=armPivots.map((arm,i)=>{
      const [upper,fore,palm,thumb]=arm.children;
      const elbow=new THREE.Mesh(sharedShape('Sphere',.047,10,8),shirtMat);
      const cuff=new THREE.Mesh(sharedShape('Cylinder',.045,.048,1,12),innerMat);
      upper.geometry=sharedShape('Cylinder',.047,.055,1,12);
      fore.geometry=sharedShape('Cylinder',.042,.047,1,12);
      arm.add(elbow,cuff);
      return {s:i?1:-1,arm,upper,fore,palm,thumb,elbow,cuff};
    });
    function span(node,a,b){
      node.position.addVectors(a,b).multiplyScalar(.5);
      node.scale.y=dir.subVectors(b,a).length();
      node.quaternion.setFromUnitVectors(up,dir.normalize());
    }
    fitPhone=actor=>{
      const d=actor.heldScreen;
      if(!d)return;
      turn.setFromAxisAngle(up,-actor.angle);
      inverse.copy(torsoGroup.quaternion).invert();
      center.set(d.x-actor.x,d.y,actor.z-d.z).applyQuaternion(turn)
        .sub(torsoGroup.position).applyQuaternion(inverse);
      local.setFromEuler(orientation.set(-d.pitch,d.angle,d.tilt,'YZX')).premultiply(turn).premultiply(inverse);
      for(const {s,arm,upper,fore,palm,thumb,elbow,cuff} of arms){
        arm.rotation.set(0,0,0);
        function gripAt(out,w,h,z){
          return out.set(-s*w,h,z).applyQuaternion(local).add(center).sub(arm.position);
        }
        const hand=gripAt(palm.position,.178,-.009,.024);
        gripAt(thumb.position,.145,.021,.019);
        const bend=clamp(.186-.2*hand.length(),.046,.14);
        elbow.position.copy(hand).multiplyScalar(.48);
        elbow.position.y-=bend;elbow.position.x+=s*.043;
        span(upper,zero,elbow.position);span(fore,elbow.position,hand);
        joint.lerpVectors(elbow.position,hand,.74);
        span(cuff,joint,wrist.lerpVectors(joint,hand,.38));
      }
      headGroup.rotation.x=.31-.095*(actor.phoneFocus||0);
    };
  }
  return {
    isThree: true,
    isThreeHuman: true,
    contact:ao,
    wearCoat(){
      if(this.coat||!this.rainReady)return;
      const yellow=mat('#ffcf26',.49),trim=mat('#fff4aa',.46);
      const attach=(part,shape,color,y,z=0)=>{
        const piece=new THREE.Mesh(shape,color);piece.position.set(0,y,z);part.add(piece);return piece
      };
      const coat=attach(torsoGroup,sharedShape('Lathe',[[.236,-.138],[.241,-.118],[.207,.147],[.201,.293],[.177,.35],[.10,.405]].map(v=>new THREE.Vector2(...v)),16),yellow,0);
      coat.scale.z=.91;this.coat=coat;
      attach(torsoGroup,sharedShape('Cylinder',.235,.239,.023,16,1,true),trim,-.087).scale.z=.91;
      attach(torsoGroup,sharedShape('Box',.014,.436,.011),trim,.106,.194).rotation.x=-.094;
      for(const arm of armPivots)for(const limb of arm.children.slice(0,2))limb.material=yellow;
      const hood=attach(headGroup,sharedShape('Sphere',.309,18,12,0,Math.PI*2,0,2.21),yellow,.235,-.032);
      hood.rotation.x=-Math.PI/2;hood.scale.z=1.04;
      attach(headGroup,sharedShape('Torus',.248,.014,5,18),trim,.235,.15).scale.y=1.04;
    },
    rainReady:person==='extra'&&pose==='rest'?torsoGroup:null,
    group: root,
    disposables: [],
    setExpression,
    animate(t, actor, walkPhase) {
      // Gentle cute breathing & blinking (STRICTLY disabled during photos AND dialogues!)
      const photoOpen = (typeof forceEyesOpen !== 'undefined' && forceEyesOpen) || modal === 'shutter' || modal === 'dialogue';
      const strideBounce = walkPhase ? Math.abs(Math.sin(walkPhase)) * 0.018 : 0;
      torsoGroup.position.y = hipY + Math.sin(t * 2.1 + phaseSeed) * 0.006 + strideBounce;
      if (photoOpen) {
        for (const eg of openEyeGroups) { eg.visible = true; eg.scale.y = 1; }
        for (const sg of smileEyeGroups) sg.visible = false;
      } else if (currentExpr !== 'smile') {
        const blink = ((t + phaseSeed) % 4.3) > 4.16;
        for (const eg of openEyeGroups) { eg.visible = true; eg.scale.y = blink ? 0.12 : 1; }
        for (const sg of smileEyeGroups) sg.visible = false;
      } else {
        for (const eg of openEyeGroups) eg.visible = false;
        for (const sg of smileEyeGroups) sg.visible = true;
      }
      if (pose === 'wave') {
        armPivots[0].rotation.z = Math.sin(t * 7.2 + phaseSeed) * 0.26;
        armPivots[0].rotation.x = Math.sin(t * 3.6 + phaseSeed) * 0.08;
      }
      if (actor && actor.fallUntil && t < actor.fallUntil) {
        if (currentExpr !== 'angry') setExpression('angry');
        const elapsed=t-(actor.fallStart||t),remaining=actor.fallUntil-t;
        headGroup.rotation.y = Math.sin(t * 8 + phaseSeed) * (remaining<.8?.08:.18);
        const brace=elapsed<.5?-.8:remaining<.8?-1.35:-1.0;
        armPivots[0].rotation.x = brace + Math.sin(t * 11) * .12;
        armPivots[1].rotation.x = brace - Math.sin(t * 11) * .12;
        legPivots[0].rotation.x = Math.sin(t * 11) * (remaining<.8?.17:.36);
        legPivots[1].rotation.x = -Math.sin(t * 11) * (remaining<.8?.17:.36);
        return;
      }
      if (actor && actor.angryUntil && t < actor.angryUntil) {
        if (currentExpr !== 'angry') setExpression('angry');
        headGroup.rotation.y = Math.sin(t * 16 + phaseSeed) * 0.18;
        headGroup.rotation.x = -0.05;
        armPivots[0].rotation.x = -0.55 + Math.sin(t * 14) * 0.25;
        armPivots[1].rotation.x = -0.55 - Math.sin(t * 14) * 0.25;
        legPivots[0].rotation.x *= 0.8;
        legPivots[1].rotation.x *= 0.8;
        return;
      } else if (actor && actor.extra && currentExpr === 'angry') {
        setExpression('neutral');
      }
      if (walkPhase) {
        legPivots[0].rotation.x = Math.sin(walkPhase) * 0.42;
        legPivots[1].rotation.x = -Math.sin(walkPhase) * 0.42;
        if (pose === 'rest') {
          armPivots[0].rotation.x = -Math.sin(walkPhase) * 0.30;
          armPivots[1].rotation.x = Math.sin(walkPhase) * 0.30;
        }
      } else {
        legPivots[0].rotation.x *= 0.80;
        legPivots[1].rotation.x *= 0.80;
        if (actor && actor.behavior === 'chat') {
          const turnSlot = Math.floor((t * 0.55 + (actor.chatSeed || 0))) % 2;
          const talking = turnSlot === (actor.chatSlot || 0);
          headGroup.rotation.x = -(P.hunched || 0) * 0.8 + (talking ? Math.sin(t * 5.2 + phaseSeed) * 0.065 : Math.sin(t * 2.4 + phaseSeed) * 0.04);
          headGroup.rotation.y = Math.sin(t * 1.4 + phaseSeed) * 0.12;
          armPivots[0].rotation.x = talking ? -0.28 + Math.sin(t * 4.5 + phaseSeed) * 0.16 : 0;
          armPivots[1].rotation.x = talking ? -0.18 - Math.sin(t * 4.5 + phaseSeed) * 0.12 : 0;
          if (!masked && !photoOpen) {
            const chatMouth = talking ? (Math.floor(t * 6) % 2 === 0 ? 'talk1' : 'smile') : 'smile';
            if (currentExpr !== chatMouth) setExpression(chatMouth);
          }
        } else if (actor && actor.behavior === 'photo') {
          headGroup.rotation.y = Math.sin(t * 0.75 + phaseSeed) * 0.14;
          headGroup.rotation.x = -(P.hunched || 0) * 0.8 - 0.04 + Math.sin(t * 1.1 + phaseSeed) * 0.03;
          armPivots[0].rotation.x = Math.sin(t * 0.9 + phaseSeed) * 0.05;
          armPivots[1].rotation.x = Math.sin(t * 0.9 + phaseSeed) * 0.05;
        } else if (actor && actor.behavior === 'phoneScroll') {
          headGroup.rotation.x = 0.24 + Math.sin(t * 1.6 + phaseSeed) * 0.03;
          headGroup.rotation.y = Math.sin(t * 0.8 + phaseSeed) * 0.08;
          armPivots[1].rotation.x = Math.sin(t * 3.8 + phaseSeed) * 0.06;
          armPivots[0].rotation.x *= 0.85;
        } else if (actor && actor.behavior === 'pray') {
          const bow = 0.5 + 0.5 * Math.sin(t * 2.1 + phaseSeed);
          torsoGroup.rotation.x = 0.05 + bow * 0.16;
          headGroup.rotation.x = 0.06 + bow * 0.12;
          armPivots[0].rotation.x = -bow * 0.24;
          armPivots[1].rotation.x = -bow * 0.24;
        } else if (actor && actor.behavior === 'watch') {
          headGroup.rotation.y = Math.sin(t * 0.65 + phaseSeed) * 0.24;
          armPivots[0].rotation.x *= 0.85;
          armPivots[1].rotation.x *= 0.85;
        } else if (pose === 'rest') {
          armPivots[0].rotation.x *= 0.85;
          armPivots[1].rotation.x *= 0.85;
        }
      }
      if(actor?.depart?.turn>0){
        const t=actor.depart.turn,down=t*t*(3-2*t);
        headGroup.rotation.x*=1-down;headGroup.rotation.y*=1-down;
        if(spectatorPhone){
          // Both hands descend together, phone stays in the hand until waist height.
          const swing=(pose==='extraPhoto'?1.39:1.04)*down;
          const rock=walkPhase?Math.sin(walkPhase)*.14:0;
          armPivots[0].rotation.x=swing-rock;
          armPivots[1].rotation.x=swing+rock;
          spectatorPhone.visible=down<.91;
        }
      }
      if(actor?.person==='grandpa'||actor?.person==='aunt'){
        const attention=actor.phoneFocus||0;
        headGroup.rotation.x=-(P.hunched||0)*.8+attention*(.165+(settings.reduced?0:.012*Math.sin(t*2)));
      }
      if(fitPhone)fitPhone(actor);
      if(this.rainHandle){
        const lift=settings.reduced?0:Math.sin(phaseSeed+t*1.6)*.018;
        armPivots[1].rotation.set(-1.344,0,0);
        this.rainHandle.rotation.x=-.052+lift;
      }
    }
  };
}

// Matching Three.js PBR First-Person Animal Crossing / Overcooked Chubby Mitten Hand!
function createThreeHandMesh(side) {
  const root = new THREE.Group();
  const mat = (hex, rough = 0.60, metal = 0.02) =>
    new THREE.MeshStandardMaterial({ color: new THREE.Color(hex).lerp(new THREE.Color(hex).convertSRGBToLinear(),.67), roughness: rough, metalness: metal });
  const skinMat = mat('#f0c09e', 0.54, 0.01);
  const lightMat = mat('#f6cfb0', 0.52, 0.01);
  const sleeveMat = mat('#3e5e78', 0.76, 0.02);
  const cuffMat = mat('#82a1b5', 0.72, 0.02);
  const trimMat = mat('#f7efe0', 0.78, 0.01);

  // Convert original handModel coords (x*side, y, z) -> Three.js (x*side, y, -z)
  const pt = (x, y, z) => [x * side, y, -z];
  // Chunky rounded ocean-blue sleeve
  root.add(makeACNHLimb(pt(0.29, -0.20, -0.52), pt(0.064, -0.086, -0.176), 0.094, 0.075, sleeveMat, 14));
  // Cozy rounded cuff + warm cream trim
  root.add(makeACNHLimb(pt(0.086, -0.098, -0.206), pt(0.054, -0.076, -0.156), 0.082, 0.078, cuffMat, 14));
  root.add(makeACNHLimb(pt(0.060, -0.080, -0.166), pt(0.046, -0.070, -0.142), 0.072, 0.068, trimMat, 14));
  // Stubby soft rounded wrist
  root.add(makeACNHLimb(pt(0.052, -0.074, -0.152), pt(0.020, -0.034, -0.074), 0.055, 0.051, skinMat, 14));
  // Signature ACNH / Overcooked plump rounded mitten-ball palm (zero stick fingers!)
  const palm = new THREE.Mesh(new THREE.SphereGeometry(0.080, 18, 14), skinMat);
  palm.scale.set(0.96, 0.82, 1.15);
  palm.position.set(0.016 * side, -0.018, 0.028);
  palm.castShadow = true;
  root.add(palm);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.064, 16, 12), lightMat);
  tip.scale.set(0.98, 0.80, 0.86);
  tip.position.set(0.010 * side, -0.012, -0.030);
  root.add(tip);
  // Cute stubby rounded mitten thumb on inner side
  root.add(makeACNHLimb(pt(-0.022, -0.008, -0.056), pt(-0.068, 0.018, -0.008), 0.033, 0.029, skinMat, 12));
  const thumbTip = new THREE.Mesh(new THREE.SphereGeometry(0.033, 12, 10), lightMat);
  thumbTip.position.set(-0.072 * side, 0.020, -0.006);
  root.add(thumbTip);

  return { isThree: true, group: root, disposables: [] };
}

const peopleMesh = new Map();
function humanMesh(person,masked,ageBand,seated=false,shirtOverride,pose='rest',headTurn=0,expr='neutral') {
  if (renderer && renderer.isThree) {
    if (person === 'extra') {
      return createThreeACNHHuman('extra', masked, ageBand, seated, shirtOverride, pose, headTurn, expr, extraVariantCursor++);
    }
    if (person === 'crew' && pose === 'push') {
      const cIdx = crewVariantCursor++;
      return createThreeACNHHuman(person, masked, ageBand, seated, shirtOverride, pose, headTurn, expr, cIdx);
    }
    return createThreeACNHHuman(person, masked, ageBand, seated, shirtOverride, pose, headTurn, expr, 0);
  }
  if(person==='extra')return {sprite:{tone:shirtOverride||'#718f88',masked}};
  const longHair=false;
  const key=JSON.stringify([person,masked,ageBand,seated,shirtOverride,pose,headTurn,expr]);
  if (peopleMesh.has(key)) return peopleMesh.get(key);
  const g=geom();
  const design={mother:['#c9685d','#4f352a','#f3c4a4'],grandpa:['#627a78','#c8c9ba','#bd9875'],aunt:['#a36257','#483d39','#cb9f7e'],guide:['#548d83','#4a403d','#d1a380'],craft:['#506273','#777971','#ae896a'],crew:['#bd774a','#453b32','#c99b73'],child:['#d0a455','#3a3531','#cd9e74'],kid:['#83a2ad','#453c38','#c18c67'],player:['#405f75','#38352f','#c79c7d'],extra:['#637d85','#4d413b','#b98e70']};
  const [shirt,hair,skin] = design[person] || design.extra;
  const tall = person==='child' ? [1.24,1.43,1.58][ageBand] : person==='kid' ? 1.12 : person==='grandpa' ? 1.61 : 1.67;
  const h=seated?.27:0;
  const neck=tall*.82-h;
  const hip=seated?.59:tall*.50;
  const width=tall*.25;
  const pants='#3c4a50';
  for(let i=0;i<14;i++){
    const a=i*PI/7,b=(i+1)*PI/7;
    const rx=seated?.40:.27,rz=seated?.50:.22;
    face(g,[0,.016,0],[Math.sin(a)*rx,.016,Math.cos(a)*rz],[Math.sin(b)*rx,.016,Math.cos(b)*rz],'#516459');
  }
  for(const side of [-1,1]) {
    if(seated) {
      rod(g,[side*.102,hip+.01,.01],[side*.11,.50,-.34],.09,pants,7);
      rod(g,[side*.11,.50,-.34],[side*.118,.09,-.38],.074,pants,7,.061);
    } else rod(g,[side*.095,hip+.02,.006],[side*.10,.09,.012],.090,pants,7,.061);
    box(g,side*.10,.065,seated?-.44:-.041,.15,.12,.25,'#3b3732');
  }
  rod(g,[0,hip,0],[0,neck,.014],width*.42,shirtOverride||shirt,8,width*.49);
  if(person==='guide'){
    box(g,.075,neck-.12,-.178,.11,.085,.023,'#f8d79e',.2);
    rod(g,[-.11,neck,.005],[-.133,hip,-.067],.023,'#c6c991',4);
  }
  for(const s of [-1,1]) {
    if(pose==='sharePhone')continue;
    const raised=(pose==='thumb'||pose==='wave')&&s===-1;
    const hand=raised?[s*.29,neck+.025,-.23]:pose==='holdBook'?[s*.18,hip+.24,-.29]:pose==='holdArt'?[s*.165,hip+.24,-.25]:(pose==='drive'||pose==='push'||(pose==='selfie'&&s===-1))?[s*.20,neck-(pose==='push'?.24:.14),-.43]:pose==='cook'?[s*.18,hip+.19,-.27]:[s*.25,hip+.053,seated?-.24:-.04];
    const elbow=raised?[s*.34,neck-.21,-.12]:[s*.259,(neck+hand[1])*.50,hand[2]*.48];
    rod(g,[s*width*.40,neck-.035,.012],elbow,.067,shirtOverride||shirt,10,.052);
    cyl(g,elbow[0],elbow[1]-.038,elbow[2],.052,.078,skin,10);
    rod(g,elbow,hand,.052,skin,10,.034);
    if(raised){
      const [x,y,z]=hand;
      box(g,x,y+.037,z,.105,.092,.064,skin);
      for(let j=0;j<4;j++){
        const fx=x-.039+j*.026;
        rod(g,[fx,y+.052,z-.021],[fx,y+(pose==='wave'?.145-Math.abs(j-1)*.009:.080),z-.035],.016,skin,8);
      }
      rod(g,[x+.044,y+.043,z],[x+.073,y+.083,z-.012],.025,skin,9,.023);
      rod(g,[x+.073,y+.083,z-.012],[x+.08,y+(pose==='thumb'?.162:.11),z-.016],.023,skin,9,.018);
    }else cyl(g,hand[0],hand[1]-.038,hand[2],.044,.075,skin,9,.039);
  }
  const headStart=g.data.length;
  cyl(g,0,neck-.017,-.012,.071,.13,skin,8,.067);
  const faceY=neck+.071;
  softSolid(g,0,faceY+.107,-.027,.137,.146,.132,skin,18,10);
  softSolid(g,0,faceY+.045,-.075,.099,.061,.074,skin,15,7);
  cyl(g,0,faceY+.175,-.017,.129,.058,hair,12,.102);
  // Sculpted hair silhouette, bangs, bun or crew cap
  if(person==='child'||person==='aunt'||person==='mother'||longHair){
    box(g,0,faceY+.095,.083,.196,.224,.095,hair);
    if(longHair){softSolid(g,0,faceY+.016,.088,.135,.172,.079,hair,15,7);}
    else cyl(g,0,faceY+.13,.132,.072,.085,hair,9,.058);
  } else if(person==='crew'||person==='craft'){
    // Traditional temple crew cap with brim
    cyl(g,0,faceY+.20,-.02,.138,.055,person==='crew'?'#c94c38':'#455764',12,.124);
    box(g,0,faceY+.20,-.135,.22,.024,.11,person==='crew'?'#a83b2a':'#374652');
  }
  // Shirt collar & shoulder line accent
  cyl(g,0,neck-.035,.006,width*.51,.055,shirtOverride||shirt,10,width*.44);
  for(const side of [-1,1]) {
    cyl(g,side*.134,faceY+.066,-.02,.024,.067,skin,7);
    softSolid(g,side*.051,faceY+.133,-.151,.023,.009,.010,'#e0c4a3',9,4);
    softSolid(g,side*.051,faceY+.133,-.159,.009,.009,.006,'#433b32',8,4);
    const browLift=(expr==='smile'||expr==='smileTalk')?.007:expr==='sad'?-.004:0;
    rod(g,[side*.027,faceY+.155+browLift,-.143],[side*.077,faceY+.160+(expr==='sad'?-.008:browLift),-.131],.006,hair,6,.004);
    if(person==='grandpa')rod(g,[side*.069,faceY+.110,-.140],[side*.093,faceY+.099,-.121],.0028,'#a07c60',5);
    else if(person==='aunt'){softSolid(g,side*.138,faceY+.059,-.013,.008,.010,.008,'#ba9356',7,4);}
  }
  if(!masked)softSolid(g,0,faceY+.091,-.155,.024,.030,.023,skin,12,6);
  if(masked) {
    const cloth=(u,v)=>[u*.125,faceY+.104+.015*(1-Math.abs(u))-v*(.109-.042*u*u),-.196+.083*u*u+.029*v*v];
    for(let i=0;i<10;i++){
      const u=-1+i*.2,w=u+.2;
      for(let j=0;j<7;j++)quad(g,cloth(u,j/7),cloth(w,j/7),cloth(w,(j+1)/7),cloth(u,(j+1)/7),j===0||j===6?'#e0f4ef':j%2?'#a7dada':'#86bcbc');
    }
    for(const s of [-1,1])for(const v of [0,1])rod(g,cloth(s,v),[s*.157,faceY+(v?.065:.109),-.008],.004,'#faf7ef',5);
  } else if(expr==='smile'){
    rod(g,[-.032,faceY+.049,-.152],[-.013,faceY+.039,-.156],.0075,'#7c4f43',5);
    rod(g,[-.013,faceY+.039,-.156],[.013,faceY+.039,-.156],.0075,'#7c4f43',5);
    rod(g,[.013,faceY+.039,-.156],[.032,faceY+.049,-.152],.0075,'#7c4f43',5);
  } else if(expr==='talk1'){
    softSolid(g,0,faceY+.041,-.154,.022,.012,.009,'#58362e',8,4);
    rod(g,[-.024,faceY+.049,-.155],[.024,faceY+.049,-.155],.0055,'#865a4c',4);
  } else if(expr==='talk2'){
    softSolid(g,0,faceY+.039,-.154,.026,.020,.010,'#4b2b24',8,4);
    rod(g,[-.025,faceY+.051,-.155],[.025,faceY+.051,-.155],.0055,'#865a4c',4);
  } else if(expr==='smileTalk'){
    softSolid(g,0,faceY+.041,-.154,.024,.014,.009,'#58362e',8,4);
    rod(g,[-.033,faceY+.051,-.152],[-.016,faceY+.044,-.156],.0065,'#865a4c',4);
    rod(g,[.016,faceY+.044,-.156],[.033,faceY+.051,-.152],.0065,'#865a4c',4);
  } else if(expr==='sad'){
    rod(g,[-.027,faceY+.037,-.153],[-.010,faceY+.044,-.155],.007,'#735d4e',4);
    rod(g,[-.010,faceY+.044,-.155],[.010,faceY+.044,-.155],.007,'#735d4e',4);
    rod(g,[.010,faceY+.044,-.155],[.027,faceY+.037,-.153],.007,'#735d4e',4);
  } else rod(g,[-.026,faceY+.042,-.154],[.026,faceY+.042,-.154],.008,'#776050',4);
  if(person==='grandpa'){
    for(const side of [-1,1]){
      for(let j=0;j<14;j++){
        const v=a=>[side*.055+.045*Math.cos(a),faceY+.134+.029*Math.sin(a),-.170];
        rod(g,v(j*PI/7),v((j+1)*PI/7),.0038,'#675b48',5);
      }
      rod(g,[side*.102,faceY+.137,-.165],[side*.137,faceY+.130,-.022],.004,'#70634e',5);

    }
    rod(g,[-.018,faceY+.134,-.174],[.018,faceY+.134,-.174],.008,'#696452',4);
  }
  if(headTurn){
    const cosine=Math.cos(headTurn),sine=Math.sin(headTurn);
    for(let i=headStart;i<g.data.length;i+=7){
      const x=g.data[i],z=g.data[i+2];
      g.data[i]=x*cosine-z*sine;
      g.data[i+2]=x*sine+z*cosine;
    }
  }
  if(person==='player'){
    box(g,0,neck-.19,-.18,.075,.34,.033,'#d0bb8d');
    box(g,0,hip+.18,.18,.30,.39,.17,'#627c75');
    for(const side of [-1,1])rod(g,[side*.12,neck-.02,.07],[side*.13,hip+.06,.10],.024,'#c1aa7f',5);
    box(g,.18,hip+.15,-.11,.115,.14,.065,'#303e43');
  }
  const fabric=shirtOverride||shirt;
  for(const side of [-1,1]){
    const edge=[side*.108,neck-.012,-.12],mid=[side*.045,neck-.114,-.165],fold=[0,neck-.052,-.177];
    face(g,edge,mid,fold,mixHex(fabric,'#d9c8a7',.26));
  }
  if(['grandpa','craft','aunt','player'].includes(person)){
    for(let j=0;j<4;j++)softSolid(g,0,neck-.14-j*.081,-.175,.009,.009,.005,'#c2b899',6,3);
    box(g,-.114,neck-.22,-.152,.077,.070,.012,mixHex(fabric,'#594c3e',.16));
  }
  if(person==='craft'){quad(g,[-.14,neck-.12,-.153],[.14,neck-.12,-.153],[.163,hip-.035,-.138],[-.163,hip-.035,-.138],'#695c49');}

  const mesh=renderer.mesh(g);
  mesh.outline=indexedSilhouette(g.data);
  peopleMesh.set(key,mesh);return mesh;
}
function randomer(seed) {
  return ()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296;};
}
