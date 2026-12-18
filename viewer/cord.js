import {neuroGroup} from "./systems.js";

// Intersection of the displayed surface with an axial plane. No inferred tissue
// outside the mesh. Half-open edges avoid double counts through a vertex.
export function crossings(geo,y){
 const p=geo.attributes.position.array,ix=geo.index.array,edges=[];
 for(let i=0;i<ix.length;i+=3){
  let hits=[];
  for(let j=0;j<3;j++){
   const a=3*ix[i+j],b=3*ix[i+(j+1)%3];
   if((p[a+1]<y)===(p[b+1]<y))continue;
   const t=(y-p[a+1])/(p[b+1]-p[a+1]);
   hits.push([p[a]+t*(p[b]-p[a]),p[a+2]+t*(p[b+2]-p[a+2])])
  }
  if(hits.length===2)edges.push(hits)
 }
 return edges
}
export function cordView(parent,parts){
 const rows=parts.filter(a=>neuroGroup(a)==="Spinal cord");
 const d=document.createElement("dialog");d.className="cord-view";d.setAttribute("aria-label","Spinal cord cross-section");
 d.innerHTML=`<div class="ba-row"><strong>Cord cross-section</strong><button autofocus>Done</button></div>
 <canvas width="660" height="660" aria-label="Axial model section, anterior at top, right on left"></canvas>
 <label>Lower to upper cord <input aria-label="Lower to upper cord" type="range" min="1060" max="1540" value="1460"></label>
 <select aria-label="Identify a cord structure"></select>
 <p aria-live="polite"></p><small>Model cut · beige white matter, brown gray matter horns, teal selection. Boundaries are schematic. Levels are model positions, not patient measurements.</small>`;
 parent.append(d);const canvas=d.querySelector("canvas"),ctx=canvas.getContext("2d"),range=d.querySelector("input"),sel=d.querySelector("select");
 let paths=[],chosen=null;
 function draw(){
  const all=rows.map(a=>({a,edges:crossings(a.mesh.geometry,+range.value/1000)})).filter(x=>x.edges.length);
  const shell=all.find(x=>x.a.name==="White matter of spinal cord");if(!shell)return;
  const zs=shell.edges.flat(1).map(p=>p[1]),mid=(Math.min(...zs)+Math.max(...zs))/2;
  paths=all.map(({a,edges})=>{
   const path=new Path2D();
   for(const [p,q] of edges){path.moveTo(330+p[0]*35500,330-(p[1]-mid)*35500);path.lineTo(330+q[0]*35500,330-(q[1]-mid)*35500)}
   return {a,path,edges}
  });
  if(!paths.some(x=>x.a===chosen))chosen=null;
  sel.replaceChildren(new Option("Choose a structure",""),...paths.map(({a})=>new Option(a.name,a.id)));
  sel.value=chosen?.id||"";
  ctx.fillStyle="#0b1420";ctx.fillRect(0,0,660,660);ctx.lineJoin="round";ctx.lineCap="round";
  for(const {a,path} of paths){
   const horn=a.name.includes("horn of spinal cord"),shell=a.name.startsWith("White matter");
   ctx.lineWidth=shell||horn?7:2;ctx.strokeStyle=horn?"#f09f75":shell?"#ffe5bc":"#78899c";ctx.stroke(path)
  }
  if(chosen){ctx.strokeStyle="#62f3dc";ctx.lineWidth=8;ctx.stroke(paths.find(x=>x.a===chosen).path)}
  ctx.fillStyle="#ffffff";ctx.textAlign="center";ctx.font="bold 28px system-ui";
  for(const [l,x,y] of [["R",24,340],["L",636,340],["A",330,32],["P",330,648]])ctx.fillText(l,x,y);
  d.querySelector("p").textContent=chosen?.name||"Tap a contour or choose a structure.";
 }
 canvas.onclick=e=>{
  const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*660/rect.width,y=(e.clientY-rect.top)*660/rect.height;
  let hit;for(const w of [5,13,25]){ctx.lineWidth=w;const found=paths.filter(r=>ctx.isPointInStroke(r.path,x,y));if(found.length){if(found.length===1)hit=found[0].a;break}}
  chosen=hit&&chosen!==hit?hit:null;draw()
 };
 sel.onchange=()=>{chosen=rows.find(a=>a.id===sel.value);draw()};
 range.oninput=draw;d.querySelector("button").onclick=()=>d.close();d.onclose=()=>d.remove();d.showModal();draw()
}
