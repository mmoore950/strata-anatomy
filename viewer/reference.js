import centers from "./centers.json";
import {readAsset,meshBytes} from "./mobile.js";
// McGill ICBM 2009a symmetric. Source IDs from mni_lobe_segment 1.4.
const pairs=[
 ["Frontal",210,211],["Occipital",8,4],["Temporal",218,219],["Parietal",6,2],
 ["Cerebellum",67,76],["Thalamus",102,203],["Putamen",14,16],
 ["Globus pallidus",12,11],["Caudate nucleus",39,53],["Brainstem",20]
];
let grid,pending;
export function loadRegions(){
 return pending??=readAsset("mni-regions.bin").then(meshBytes).then(bytes=>{
  if(bytes.byteLength!==197*233*189)throw Error("Reference atlas size");
  grid=new Uint8Array(bytes);
 }).catch(()=>{pending=null});
}
export const regionCode=(x,y,z)=>grid?.[196-x+197*(y+233*z)]||0;
export function lookup(point){
 const [x,y,z]=point;
 const code=grid?.[196-x+197*(y+233*z)];
 if(!code)return null;
 const [name,l,r]=pairs.find(([,a,b])=>a===code||b===code)||[];
 if(!name)return null;
 const side=!r?"":code===l?"Left":"Right";
 const text=(side?side+" ":"")+name+(l>=2&&l<=8||l===210||l===218?" lobe":"");
 return {name,side,text,code};
}
export function referenceFor(a,key){
 const pair=pairs.find(([name])=>name===a.name)||pairs.find(([name])=>name===key);
 if(!pair||pair[2]&&!a.side)return null;
 return centers[pair[a.side==="Right"&&pair[2]?2:1]]?.slice();
}
