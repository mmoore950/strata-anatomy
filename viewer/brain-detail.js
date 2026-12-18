import * as T from "three";
import {transformGeometry} from "./geometry-codec.js";
import {readAsset,meshBytes} from "./mobile.js";
import rows from "./detail-map.json";

export async function detailModel(meshes,active,draw){
 const r=await readAsset("brain-detail.bin");
 if(!r.ok)throw Error("Detail file not found");
 const raw=await meshBytes(r);if(!active())return;
 const buf=transformGeometry(new Uint8Array(raw),rows).buffer;
 const map=new Map(meshes.map(m=>[m.userData.a.id,m]));
 let t=performance.now();
 for(const {id,n,off,count} of rows){
  if(!active())return;
  const m=map.get(id);if(!m)continue;
  const {min,max}=m.userData.a,data=new Uint16Array(buf,off,4*n),g=new T.BufferGeometry(),pos=new Float32Array(n*3);
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)pos[3*i+j]=min[j]+data[4*i+j]*(max[j]-min[j])/65535;
  g.setAttribute("position",new T.BufferAttribute(pos,3));
  g.setIndex(new T.BufferAttribute(new Uint16Array(buf,off+n*8,count).slice(),1));
  g.computeVertexNormals();g.computeBoundingSphere();
  m.userData.base=m.geometry;m.geometry=g;
  if(performance.now()-t>6){await new Promise(resolve=>setTimeout(resolve,0));t=performance.now()}
 }
 draw()
}
