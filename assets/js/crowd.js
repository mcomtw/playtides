"use strict";
// A single rig still drives each person. Only drawing of visible parts is batched.
// Geometry is immutable, incl. the parts shared with the small exhibition guide.
const peopleShapes=new Map();
function sharedShape(kind,...args){
  const id=kind+JSON.stringify(args);
  let shape=peopleShapes.get(id);
  if(!shape){
    shape=new THREE[kind+'Geometry'](...args);
    shape.userData.shared=true;
    peopleShapes.set(id,shape)
  }
  return shape
}
function distantPart(g){

  const p=g.parameters;let result=g;
  if(g.type==='SphereGeometry'&&p.widthSegments>8)result=sharedShape('Sphere',p.radius,9,7,p.phiStart,p.phiLength,p.thetaStart,p.thetaLength);
  else if(g.type==='TorusGeometry')result=sharedShape('Torus',p.radius,p.tube,4,9,p.arc);
  else if(g.type==='CylinderGeometry'&&p.radialSegments>8)result=sharedShape('Cylinder',p.radiusTop,p.radiusBottom,p.height,7,p.heightSegments,p.openEnded,p.thetaStart,p.thetaLength);
  else if(g.type==='LatheGeometry')result=sharedShape('Lathe',p.points,10,p.phiStart,p.phiLength);
  // Do not put a geometry reference into userData, which is serializable.

  return result
}
function createCrowdBatches(webgl){
  if(!THREE.InstancedMesh||(!webgl.capabilities.isWebGL2&&!webgl.extensions.has('ANGLE_instanced_arrays')))return null;
  const collection=new THREE.Group(),sets=new Map(),low=new WeakMap(),keys=new WeakMap();
  const lit=new Map();
  function family(m){
    let result=keys.get(m); if(result)return result;
    const r=Math.round((m.roughness||0)*8)/8,metal=Math.round((m.metalness||0)*8)/8;
    const id=[m.type,!!m.vertexColors,m.map?.id||0,m.opacity,m.transparent,m.depthWrite,m.side,r,metal,m.emissive?.getHex()||0].join(':');
    if(!lit.has(id)){
      const mat=m.clone();mat.color.setHex(0xffffff);
      if(mat.isMeshStandardMaterial){mat.roughness=Math.max(.12,r);mat.metalness=metal}
      lit.set(id,mat);
    }
    result=lit.get(id);keys.set(m,result);return result
  }
  function make(g,m,n,shadow,receive){
    const k=new THREE.InstancedMesh(g,m,n);
    k.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    k.frustumCulled=false;k.castShadow=shadow;k.receiveShadow=receive;
    k.setColorAt(0,m.color);k.instanceColor.setUsage(THREE.DynamicDrawUsage);
    k.count=0;collection.add(k);return k
  }
  function grow(k){
    const copy=make(k.geometry,k.material,k.instanceMatrix.count*2,k.castShadow,k.receiveShadow);
    copy.instanceMatrix.array.set(k.instanceMatrix.array);copy.instanceColor.array.set(k.instanceColor.array);
    copy.count=k.count;collection.remove(k);k.dispose?.();return copy
  }
  let far=false,tiny=false;
  function addPart(part){
    if(!part.isMesh)return;
    let g=part.geometry;const p=g.parameters;
    if(tiny&&p&&((p.radius&&p.radius<.022)||(p.radiusTop&&p.radiusTop<.01)))return;
    if(far){
      if(!low.has(g))low.set(g,distantPart(g));
      g=low.get(g)
    }
    const m=family(part.material);
    const id=g.id+'_'+m.id+'_'+(+part.castShadow)+'_'+(+part.receiveShadow);
    let obj=sets.get(id);
    if(!obj){obj=make(g,m,32,part.castShadow,part.receiveShadow);sets.set(id,obj)}
    else if(obj.count===obj.instanceMatrix.count){obj=grow(obj);sets.set(id,obj)}
    obj.setMatrixAt(obj.count,part.matrixWorld);
    obj.setColorAt(obj.count++,part.material.color)
  }
  return {
    begin(){for(const o of sets.values())o.count=0},
    add(node,distance){
      far=distance>(useLowQuality?6:exhibitQuality?19:12);
      tiny=distance>(useLowQuality?14:26);
      node.updateMatrixWorld(true);
      node.traverseVisible(addPart)
    },
    flush(parent){
      for(const o of sets.values()){
        o.visible=o.count>0;if(!o.visible)continue;
        o.instanceMatrix.updateRange.count=o.count*16;o.instanceColor.updateRange.count=o.count*3;
        o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true;
      }
      parent.add(collection)
    }
  }
}
