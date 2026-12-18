import {rotation} from "./drag.js";
import {orientationLabels} from "./axis.js";
import {guide} from "./brain-guide.js";
import {regionCode,lookup,loadRegions,referenceFor} from "./reference.js";
import {guideAt} from "./imaging-landmarks.js";
import {cordView} from "./cord.js";
import {detailModel} from "./brain-detail.js";
import {lessons,sourceFor} from "./pathways.js";
import * as T from "three";
import {OrbitControls} from "three/examples/jsm/controls/OrbitControls.js";
import {neuroGroup,tint} from "./systems.js";
import {meshBytes,readAsset} from "./mobile.js";
async function template(){
 const [res]=await Promise.all([readAsset("mni-1mm.bin"),loadRegions()]);if(!res.ok)throw Error("Missing reference");
 const grey=new Uint8Array(await meshBytes(res));
 if(grey.length!==197*233*189)throw Error("Incomplete reference");
 return {size:[197,233,189],pitch:[1,1,1],brain:true,grey,region:regionCode,
   color:(x,y,z)=>grey[196-x+197*(y+233*z)]*0x010101};
}
import {raster,planes} from "./mri.js";
import {study} from "./study.js";
import "./brain.css";

const extras=["Glands","Arteries","Venous sinuses","Cranial nerves","Spinal cord","Spinal roots","Peripheral nerves","Autonomic"];
const regions={
 Glands:0xdb88ae,Arteries:0xf36867,"Venous sinuses":0x748ef5,"Cranial nerves":0xeabc64,"Spinal cord":0xfaf1de,"Spinal roots":0xdca746,"Peripheral nerves":0xd5a941,Autonomic:0xbfa2df,
 Frontal:0xd88e73,Parietal:0x77bdab,Temporal:0xe4ba64,Occipital:0x8da3e7,
 Insula:0xee99ac,Limbic:0xc49ada,Cerebellum:0x84bacf,Brainstem:0xe7aa8a,
 "Other landmarks":0xcbbcb4,"CSF spaces":0x5ac9f2,Coverings:0xd3c7eb
};
function region(a){
 const n=a.name;
 if(neuroGroup(a)!=="Brain")return neuroGroup(a);
 if(/cerebell|vermis|central lobule|quadrangular|floccul|culmen|declive|biventral|semilunar|gracile lobule/i.test(n))return "Cerebellum";
 if(/pons|medulla|midbrain|colliculus|olive|base of peduncle|interpeduncular|red nucleus|nucleus of .*nerve|vestibular nuclei|cochlear nucleus|salivatory nucleus|nucleus ambiguus|solitary tract/i.test(n))return "Brainstem";
 if(/^(Insula|Circular sulcus of insula)/i.test(n))return "Insula";
 if(/cingulate|hippocamp|amygdal/i.test(n))return "Limbic";
 if(/postcentral|parietal lobule|^angular gyrus|supramarginal|precuneus|intraparietal/i.test(n))return "Parietal";
 if(/precentral|frontal|straight gyrus|orbital gyri|orbital sulci/i.test(n))return "Frontal";
 if(/temporal pole|temporal gyrus|temporal plane|temporal sulcus|transverse temporal/i.test(n))return "Temporal";
 if(/occipital pole|occipital gyrus|occipital gyri|calcarine|^cuneus|lingual gyrus/i.test(n))return "Occipital";
 return "Other landmarks";
}
const titleFor=k=>({"Autonomic":"Autonomic · sympathetic trunks","Spinal roots":"Spinal roots & cauda equina","Peripheral nerves":"Peripheral nerves & plexuses","Venous sinuses":"Venous sinuses","Coverings":"Dural folds & spinal dura"}[k]||k);
const label=a=>[a.side,a.name].filter(Boolean).join(" ");
export function installAtlas(items,loadSystem){
 document.addEventListener("strata-brain",e=>open(items,loadSystem,e.detail));
}
async function open(items,loadSystem,initial){
 if(document.querySelector("#brain-atlas"))return;
 const focus=document.activeElement,d=document.createElement("dialog");
 d.id="brain-atlas";d.setAttribute("aria-label","Brain Atlas");
 d.innerHTML=`<header><strong>Brain Atlas</strong><button autofocus id="ba-close" aria-label="Close Brain Atlas">×</button></header>
 <nav aria-label="View"><button>3D Anatomy</button><button>MRI</button><button>Compare</button></nav>
 <div class="ba-content"><div class="ba-stage"><div id="ba-world"><div id="ba-orientation"></div><div id="ba-sides"><b>R</b><b>L</b></div><output class="ba-badge" hidden></output><canvas aria-label="3D brain. Drag to rotate or tap a structure."></canvas><div class="ba-tools"><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button>Fit</button></div></div>
 <div id="ba-scan" hidden><canvas></canvas></div></div>
 <div class="ba-controls">
 <div id="ba-mri" hidden><div class="ba-row"><select aria-label="MRI plane"><option>Axial</option><option>Coronal</option><option>Sagittal</option></select><output></output><button id="ba-full">All Planes · 2 mm</button></div><input aria-label="MRI slice" type="range"><div class="ba-match"><strong id="ba-location" aria-live="polite"></strong><button id="ba-view" hidden>View in 3D</button></div><small>MNI152 · 1 mm. Regional estimates only. Different sources, no exact 3D alignment.</small></div>
 <section id="ba-model"><button id="ba-return" hidden>Back to MRI</button><nav aria-label="Brain colors"><button>Natural Appearance</button><button>Color by Region</button></nav><button id="ba-expand" aria-expanded="false" aria-controls="ba-gap">Spread Parts Apart</button>
 <div id="ba-legend" hidden></div><div id="ba-gap" hidden><label>Distance apart <output>0%</output></label><input type="range" value="0" aria-label="Distance apart"><div class="ba-row"><button id="ba-guides" aria-pressed="true">Origin Guides</button></div><small>Rings mark original positions. Dotted lines show displacement, not fibers.</small></div>
 <div class="ba-row"><button id="ba-find">Find</button><button id="ba-layers">Visibility</button><button id="ba-reset">Reset View</button></div>
 <button id="ba-learn">Guided Pathways</button>
 <div id="ba-info" aria-live="polite">Loading brain…</div></section></div></div>
 <dialog aria-label="Brain structures"><div class="ba-row"><strong></strong><button>Done</button></div><input type="search" aria-label="Search brain structures" placeholder="Find a structure"><div id="ba-results"></div></dialog>`;
 document.body.append(d);d.showModal();
 const q=s=>d.querySelector(s),all=s=>[...d.querySelectorAll(s)],pane=q("dialog"),world=q("#ba-world"),canvas=q("#ba-world canvas"),scan=q("#ba-scan"),info=q("#ba-info");
 d.addEventListener("keydown",e=>e.stopPropagation());
 d.addEventListener("cancel",e=>{if(e.target===d&&route){e.preventDefault();q("#ba-exit").click()}});
 q("#ba-close").onclick=()=>d.close();
 let matched=null,unlinked=false;
 let pendingRef,mode=0,style=0,expanded=false,context=false,chosen,only=false,hidden=new Set(),disabled=new Set(["Coverings","CSF spaces",...extras]),spread=0,frame=0,anim=0,ref,point=[98,134,84],plane=0;
 let route=null,step=0,timer=null,pace=1,prior,playing=false,elapsed=0,t0,active=[],loading=new Map();
 async function ensure(key){
   if(!loading.has(key))loading.set(key,loadSystem(key).then(()=>{
     if(!d.open)return;
     for(const a of entries.filter(a=>a.system===key&&!meshes.some(m=>m.userData.a===a))){
      const m=new T.Mesh(a.mesh.geometry,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.84}));m.userData={a,key:region(a)};group.add(m);meshes.push(m)
     }
   }).catch(e=>{loading.delete(key);throw e}));
   return loading.get(key)
 }
 const group=new T.Group(),scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.001,5),center=new T.Vector3(0,1.623,-.04);
 let gl,controls,observer;
 const guideCanvas=document.createElement("canvas");guideCanvas.id="ba-guides-canvas";guideCanvas.setAttribute("aria-hidden","true");world.append(guideCanvas);
 const side=q("#ba-sides"),sideA=side.firstElementChild,sideB=side.lastElementChild;
 let guides=true,oldSide="";
 function orientation(){
  const {left,right,caption}=orientationLabels(cam.matrixWorld.elements);
  const sign=caption+left+right;
  if(sign!==oldSide){
   sideA.textContent=left;sideB.textContent=right;q("#ba-orientation").textContent=caption;
   side.setAttribute("aria-label",caption+" · screen left "+left+" · screen right "+right);oldSide=sign
  }
  guideCanvas.hidden=!(guides&&expanded&&spread>0&&!only&&!route);
  if(guideCanvas.hidden)return;
  const w=world.clientWidth,h=world.clientHeight,ctx=guideCanvas.getContext("2d");
  if(guideCanvas.width!==2*w||guideCanvas.height!==2*h){guideCanvas.width=2*w;guideCanvas.height=2*h}
  ctx.setTransform(2,0,0,2,0,0);ctx.clearRect(0,0,w,h);
  const project=v=>{v.project(cam);return [(v.x+1)*w/2,(1-v.y)*h/2]};
  const used=new Set();
  for(const m of meshes){
   const {a,key}=m.userData;
   if(!m.visible||!m.position.lengthSq()||!["Middle frontal gyrus","Middle temporal gyrus","White matter of telencephalon","Thalamus","Pons","Superior semilunar lobule","Superior parietal lobule"].includes(a.name))continue;
   const marker=key+a.side;if(used.has(marker))continue;used.add(marker);
   const mid=new T.Vector3(...a.min).lerp(new T.Vector3(...a.max),.5),from=project(mid.clone()),to=project(mid.add(m.position));
   if(Math.hypot(from[0]-to[0],from[1]-to[1])<6)continue;
   for(const [col,size] of [["#0a1926",3.5],["#a5ffed",1.5]]){
    ctx.strokeStyle=col;ctx.lineWidth=size;ctx.beginPath();ctx.setLineDash([3,4]);ctx.moveTo(...from);ctx.lineTo(...to);ctx.stroke();
    ctx.setLineDash([]);ctx.beginPath();ctx.arc(...from,3,0,Math.PI*2);ctx.stroke()
   }
   ctx.beginPath();ctx.fillStyle="#a5ffed";ctx.arc(...to,2.8,0,Math.PI*2);ctx.fill()
  }
 }
 q("#ba-guides").onclick=e=>{guides=!guides;e.currentTarget.setAttribute("aria-pressed",String(guides));draw()};
 function legend(){
  const el=q("#ba-legend");el.hidden=style!==1;if(el.hidden)return;
  const keys=new Set(meshes.filter(m=>m.visible).map(m=>m.userData.key));
  const identity=[...keys].join("|");if(el.dataset.keys===identity)return;el.dataset.keys=identity;el.replaceChildren();
  for(const key of keys){
   const item=document.createElement("span");item.textContent=titleFor(key);item.style.setProperty("--swatch","#"+regions[key].toString(16).padStart(6,"0"));el.append(item)
  }
 }

 const meshes=[],ray=new T.Raycaster(),entries=items.filter(a=>!!neuroGroup(a));
 d.onclose=()=>{pause();cancelAnimationFrame(frame);cancelAnimationFrame(anim);observer?.disconnect();controls?.dispose();for(const m of meshes){m.material.dispose();if(m.userData.base)m.geometry.dispose()}gl?.dispose();d.remove();if(focus?.isConnected)focus.focus({preventScroll:true})};
 function draw(){if(!frame&&d.open)frame=requestAnimationFrame(()=>{frame=0;if(gl&&!world.hidden){gl.render(scene,cam);orientation()}})}
 function fit(reset=false){
  const includeContext=route&&active.some(a=>a.name==="Precentral gyrus"||
    a.name==="Postcentral gyrus"||["Spinal cord","Spinal roots"].includes(neuroGroup(a)));
  const box=new T.Box3();
  for(const m of meshes)if(m.visible&&(!route||includeContext||active.includes(m.userData.a))){const a=m.userData.a,[lo,hi]=a.bounds||[a.min,a.max];box.union(new T.Box3(new T.Vector3(...lo),new T.Vector3(...hi)).translate(m.position))}
  if(box.isEmpty())return;
  const delta=reset?new T.Vector3(0,0,1):cam.position.clone().sub(controls.target).normalize();
  box.getCenter(center);controls.target.copy(center);cam.position.copy(center).add(delta);
  const extent=box.getSize(new T.Vector3());
  cam.zoom=Math.min(18,.185/Math.max(extent.x,extent.y,extent.z));cam.updateProjectionMatrix();controls.update();draw()
 }
 function resize(){
  const w=world.clientWidth,h=world.clientHeight;if(!w||!h||!gl)return;
  gl.setSize(w,h,false);cam.right=.11*Math.max(1,w/h);cam.left=-cam.right;cam.top=.11*Math.max(1,h/w);cam.bottom=-cam.top;cam.updateProjectionMatrix();draw()
 }
 function paint(){
  const groups=new Set(route?active.map(neuroGroup):[]);
  const cord=groups.has("Spinal cord")||groups.has("Spinal roots");
  const cerebral=groups.has("Brain")||groups.has("CSF spaces")||groups.has("Cranial nerves");
  if(route)player.querySelector("small").textContent=cord
    ?"Amber · pathway step. Gray · cord and nearby anatomy."
    :"Amber · illustrative sequence";
  for(const m of meshes){
   const {a,key}=m.userData;
   const cueOn=route&&active.includes(a);
   const match=matched?.has(a);
   // The cord shell alone is only a few pixels wide at full length.
   // Retain the existing roots and medulla as translucent spatial context.
   const spinalContext=cord&&(a.name==="White matter of spinal cord"||
     a.name==="Medulla oblongata"||key==="Spinal roots");
   const ghost=(!route&&context&&chosen&&a!==chosen)||(!route&&matched&&!match)||route&&!cueOn&&!groups.has("Arteries")&&(spinalContext||
     (cerebral&&neuroGroup(a)==="Brain"));
   m.visible=route?cueOn||ghost:only?a===chosen:!hidden.has(a)&&!disabled.has(key);
   // Keep the selected surface readable through translucent context.
   m.material.transparent=!!ghost||!!(context&&a===chosen&&!route);
   m.renderOrder=context&&a===chosen&&!route?2:0;
   m.material.opacity = !ghost ? 1 : !route ? .052 : spinalContext ? (key==="Spinal roots" ? .44 : .24) : .034;
   m.material.depthWrite=!ghost;
   m.material.color.set(ghost?0x9aaab9:route?0xffb454:match||a===chosen?0x38dcc9:style===1?regions[key]:tint(a));
   m.material.emissive.setHex(!route&&(match||a===chosen)?0x0c4942:cueOn?0x713c05:0);
   const shift=expanded&&!only&&!route?spread/100:0;
   m.position.set((a.side==="Right"?-1:a.side==="Left"?1:0)*shift*(["Other landmarks","Brainstem"].includes(key)?.022:.065),
    shift*(key==="Cerebellum"?-.054:key==="Brainstem"?-.078:key==="Frontal"?.035:key==="Parietal"?.05:0),shift*(key==="Occipital"?-.04:key==="Frontal"?.04:0));
  }
  legend();draw()
 }
 function select(a){
  context=false;
  matched=null;unlinked=false;
  if(mode===2&&a)syncToScan(a);
  if(mode===2)showScan();
  chosen=a;only=false;info.replaceChildren();
  const badge=q(".ba-badge");badge.hidden=!a;badge.textContent=a?label(a):"";
  badge.setAttribute("aria-live","polite");
  if(!a){q(".ba-controls").scrollTop=0;info.textContent="Drag to rotate · Tap a part to identify it";paint();return}
  hidden.delete(a);disabled.delete(region(a));
  const title=document.createElement("strong");title.textContent=label(a);info.append(title);
  const [refID,description,example]=guide(a,region(a));
  const note=document.createElement("p");note.textContent=region(a)+" · "+(study(a)||a.action||description);info.append(note);
  const actions=document.createElement("div");actions.className="ba-row";info.insertBefore(actions,note);
  const mriButton=document.createElement("button");mriButton.textContent="Compare with reference MRI";mriButton.onclick=()=>changeMode(2);info.append(mriButton);
  const relevant=lessons.filter(row=>row[2].some(x=>x[0]===a.name));
  if(relevant.length){const studyButton=document.createElement("button");studyButton.textContent="Explore connections · "+relevant[0][0];studyButton.onclick=()=>menu("lessons",relevant[0]);info.append(studyButton)}
  const more=document.createElement("details"),summary=document.createElement("summary");summary.textContent="Learn more";more.append(summary);
  const text=document.createElement("p");text.textContent=[a.latin&&a.latin!==a.name?a.latin:"",a.region,neuroGroup(a)].filter(Boolean).join(" · ");more.append(text);
  const extra=document.createElement("p");extra.textContent=(note.textContent.includes(description)?"":description+" ")+example;more.append(extra);
  const cite=document.createElement("a");cite.href=region(a)==="Other landmarks"&&refID==="544297"?"https://openstax.org/books/anatomy-and-physiology-2e/pages/13-2-the-central-nervous-system":sourceFor(refID);cite.target="_blank";cite.rel="noreferrer";cite.textContent="Regional reference ↗";more.append(cite);
  for(const row of relevant){
   const line=document.createElement("p");line.textContent=row[2].find(x=>x[0]===a.name)[1];more.append(line);
   const source=document.createElement("a");source.href=sourceFor(row[1]);source.textContent=row[0]+" · source ↗";source.target="_blank";source.rel="noreferrer";more.append(source);
   const related=document.createElement("p");related.textContent="Also in this lesson: "+row[2].filter(x=>x[0]!==a.name).map(x=>x[0]).join(", ");more.append(related)
  }
  if(!relevant.length&&a.link?.startsWith("https://")){const link=document.createElement("a");link.textContent="Atlas reference ↗";link.href=a.link;link.target="_blank";link.rel="noreferrer";more.append(link)}
  info.append(more);
  for(const [name,fn] of [["Isolate",e=>{collapse();context=false;only=!only;e.currentTarget.textContent=only?"Surroundings":"Isolate";paint();fit()}],["Hide",()=>{if(only||meshes.filter(m=>m.visible).length>1){hidden.add(a);select(null);if(!meshes.some(m=>m.visible)){hidden.delete(a);select(a)}fit()}else note.textContent="Keep one part visible. Enable another layer first."}],["Clear",()=>{const reset=only;select(null);if(reset)fit()}]]){
   const b=document.createElement("button");b.textContent=name;b.onclick=fn;actions.append(b)
  }
  paint();const rail=q(".ba-controls");if(mode!==2)rail.scrollTop=Math.max(0,actions.offsetTop+actions.offsetHeight+8-rail.clientHeight);else info.scrollTop=0
 }
 const pressed=(sel,n)=>all(sel).forEach((b,i)=>b.setAttribute("aria-pressed",String(i===n)));
 function changeStyle(n){
  style=n;pressed("#ba-model nav button",n);paint()
 }
 function collapse(){
  cancelAnimationFrame(anim);if(expanded)updateSpread(0);
  expanded=false;q("#ba-gap").hidden=true;
  q("#ba-expand").setAttribute("aria-expanded","false");q("#ba-expand").textContent="Spread Parts Apart"
 }
 q("#ba-expand").onclick=()=>{
  if(expanded){reassemble();return}
  if(only||context||matched){select(null);fit()}
  expanded=true;q("#ba-gap").hidden=false;
  q("#ba-expand").setAttribute("aria-expanded","true");q("#ba-expand").textContent="Reassemble";
  updateSpread(55)
 }
 function updateSpread(x){
  if(!only&&expanded)cam.zoom*= (1+spread*.008)/(1+x*.008);
  cam.updateProjectionMatrix();spread=x;q("#ba-gap input").value=x;q("#ba-gap output").textContent=Math.round(x)+"%";paint()}
 q("#ba-gap input").oninput=e=>{cancelAnimationFrame(anim);updateSpread(+e.target.value)};
 function reassemble(){cancelAnimationFrame(anim);const t=performance.now(),start=spread;
  function step(now){const k=matchMedia("(prefers-reduced-motion: reduce)").matches?1:Math.min(1,(now-t)/380);updateSpread(start*(1-k)**3);if(k<1)anim=requestAnimationFrame(step);else collapse()}step(t)};
 all("#ba-model nav button").forEach((b,i)=>b.onclick=()=>changeStyle(i));
 function syncToScan(a){
  const next=referenceFor(a,region(a));
  unlinked=!next;
  if(next)point=next;
 }
 function syncToModel(fromMRI=false){
  if(mode!==2&&!fromMRI)return;
  const location=lookup(point);
  select(null);fit();
  if(!location){showScan();return}
  const matches=meshes.filter(({userData:{a}})=>regionMatches(a,location));
  if(!matches.length){info.textContent=location.text+' · No matching 3D group';showScan();return}
  matched=new Set(matches.map(m=>m.userData.a));
  for(const a of matched){hidden.delete(a);disabled.delete(region(a))}
  info.textContent=location.text+" · regional match. Tap a 3D structure for details.";
  paint();fit();showScan()
 }
 function regionMatches(a,location){
  return (!location.side||a.side===location.side)&&(a.name===location.name||region(a)===location.name);
 }
 function showScan(){
  if(!ref||!mode)return;
  const ax=planes[plane][3],range=q("#ba-mri input");range.max=ref.size[ax]-1;range.value=point[ax];
  q("#ba-mri output").textContent=(point[ax]+1)+" / "+ref.size[ax];
  range.setAttribute("aria-valuetext",planes[plane][0]+" "+(point[ax]+1)+" of "+ref.size[ax]);
  const mapped=lookup(point);
  const c=q("#ba-scan canvas"),loc=raster(c,ref,point,1,planes[plane],null,null,mapped?.code,null);
  q("#ba-view").hidden=mode!==1||!mapped||!meshes.some(m=>regionMatches(m.userData.a,mapped));
  q("#ba-view").onclick=()=>{
   collapse();changeMode(0);syncToModel(true);
   q("#ba-return").textContent="Back to MRI · "+mapped.text;q("#ba-return").hidden=false;q("#ba-return").focus({preventScroll:true})
  };
  const half=point.map(v=>Math.round(v/2));
  const area=guideAt("brain",half,{size:[99,117,95],color:(x,y,z)=>ref.color(2*x,2*y,2*z)},null,[]);
  const raw=ref.color(...point)&255;
  const supported=area&&raw>15&&point.every((v,i)=>[-1,1].every(sign=>{
   const test=point.slice();test[i]+=sign;return test[i]>=0&&test[i]<ref.size[i]&&(ref.color(...test)&255)>15;
  }));
  q("#ba-location").textContent=unlinked?"No matching MRI region · slice unchanged":mapped?"Estimate · "+mapped.text:supported?"Approximate region · "+area[0]:"No verified label here";
  c.onclick=e=>{const pos=loc(e);if(pos){point=pos;syncToModel();showScan()}}
 }
 q("#ba-mri select").onchange=e=>{plane=e.target.selectedIndex;showScan()};
 q("#ba-mri input").oninput=e=>{point[planes[plane][3]]=+e.target.value;syncToModel();showScan()};
 q("#ba-full").onclick=()=>document.dispatchEvent(new CustomEvent("strata-full-mri"));
 q("#ba-return").onclick=()=>{changeMode(1);q("#ba-view").focus({preventScroll:true})};
 async function changeMode(n){
  q("#ba-return").hidden=true;
  const mri=q("#ba-mri"),panel=q("#ba-model");
  if(n===2&&mri.querySelector("small")){panel.append(mri.querySelector("small"),q("#ba-full"));panel.scrollTop=0}
  else if(n!==2){mri.append(q("#ba-full"));mri.append(q("#ba-model>small")||mri.querySelector("small"))}
  d.dataset.view=n;mode=n;matched=null;unlinked=false;
  if(n===2&&chosen)syncToScan(chosen);else if(n===2&&ref)syncToModel();
  paint();pressed("#brain-atlas>nav button",n);world.hidden=q("#ba-model").hidden=n===1;scan.hidden=q("#ba-mri").hidden=!n;
  q(".ba-controls").scrollTop=0;resize();if(n){try{ref??=await (pendingRef??=template());if(d.open)showScan()}catch(error){pendingRef=null;console.error(error.message);q("#ba-mri output").textContent="MRI unavailable"}}
 }
 all("#brain-atlas>nav button").forEach((b,i)=>b.onclick=()=>changeMode(i));
 function menu(layers,preferred){
  pane.querySelector("strong").textContent=layers==="lessons"?"Guided Pathways":layers?"Visibility":"Find anatomy";
  const input=pane.querySelector("input"),list=q("#ba-results");input.hidden=layers;input.value="";
  function rows(){
   list.replaceChildren();list.scrollTop=0;
   const add=(text,fn)=>{const b=document.createElement("button");b.textContent=text;b.onclick=fn;list.append(b);return b};
   if(layers==="lessons"){
    for(const row of preferred?[preferred]:lessons)add(row[0]+" · "+row[2].length+" steps",async()=>{
      const names=row[2].map(x=>x[0]);
      try{await Promise.all([...new Set(entries.filter(a=>names.includes(a.name)).map(a=>a.system))].map(ensure))}catch{list.textContent="Unable to load lesson. Close and retry.";return}
      if(!pane.open||!d.open)return;pane.close();start(row)
    });
   }else if(layers){
    for(const a of hidden)add("Show "+label(a),()=>{hidden.delete(a);disabled.delete(region(a));paint();fit();rows()});
    add("Cord cross-section",()=>{pane.close();cordView(d,entries)});
    add("Restore brain view",()=>{disabled=new Set(["Coverings","CSF spaces",...extras]);hidden.clear();select(null);paint();fit();rows()});
    for(const key of Object.keys(regions)){
     const b=add(titleFor(key)+(disabled.has(key)?" · Off":" · On"),async()=>{
      if(disabled.has(key)){
       try{await Promise.all([...new Set(entries.filter(a=>region(a)===key).map(a=>a.system))].map(ensure))}catch{list.textContent="Layer unavailable";return}
      }
      if(!pane.open)return;const scroll=list.scrollTop;only=false;if(chosen||matched)select(null);
      if(!disabled.has(key)&&!meshes.some(m=>m.visible&&m.userData.key!==key)){pane.querySelector("strong").textContent="Keep one layer visible";return}
      if(disabled.has(key)){disabled.delete(key);for(const a of hidden)if(region(a)===key)hidden.delete(a)}else disabled.add(key);if(chosen&&disabled.has(region(chosen)))select(null);paint();fit();rows();list.scrollTop=scroll;list.querySelectorAll("button")[Array.from(list.children).findIndex(el=>el.textContent.startsWith(titleFor(key)+" ·"))]?.focus({preventScroll:true})
     });b.setAttribute("aria-pressed",String(!disabled.has(key)));b.style.borderLeft="6px solid #"+regions[key].toString(16).padStart(6,"0")
    }
   }else{
    const term=input.value.trim().toLowerCase();
    if(!term&&!preferred){
     for(const key of Object.keys(regions)){
      const count=entries.filter(a=>region(a)===key).length;
      if(count)add(titleFor(key)+" · "+count+" ›",()=>{preferred=key;rows()})
     }
     return
    }
    if(preferred&&!term)add("‹ All structures",()=>{preferred=null;rows()});
    const hits=entries.filter(a=>term?[label(a),a.latin,region(a)].some(v=>v?.toLowerCase().includes(term)):region(a)===preferred).sort((a,b)=>a.name.localeCompare(b.name));
    for(const a of hits)add(label(a),async()=>{try{await ensure(a.system)}catch{list.textContent="Structure unavailable";return}if(!pane.open)return;pane.close();collapse();select(a);context=true;paint();fit();q("#ba-model").scrollTop=0});
    if(!hits.length)list.textContent="No matching structure"
   }
  }
  input.oninput=()=>{preferred=null;rows()};rows();pane.showModal()
 }
 const player=document.createElement("section");player.id="ba-player";player.hidden=true;
 q(".ba-controls").prepend(player);
 function pause(){
  if(playing)elapsed+=Math.max(0,performance.now()-t0)*pace;
  playing=false;clearTimeout(timer);if(route)q("#ba-play").textContent="Play"
 }
 function run(){
  if(playing||!route)return;
  if(step===route[2].length-1&&elapsed>=5000){step=0;elapsed=0;cue()}
  t0=performance.now();playing=true;q("#ba-play").textContent="Pause";
  timer=setTimeout(()=>{pause();if(step===route[2].length-1){elapsed=5000;q("#ba-play").textContent="Replay";return}step++;elapsed=0;cue();run()},Math.max(0,5000-elapsed)/pace)
 }
 function cue(){
  const [name,why]=route[2][step];active=entries.filter(a=>a.name===name);
  q("#ba-step").textContent=(step+1)+" / "+route[2].length+" · "+name;
  q("#ba-explain").textContent=why;q("#ba-time").value=step;
  q("#ba-prev").disabled=!step;q("#ba-next").disabled=step===route[2].length-1;
  paint();fit();q(".ba-controls").scrollTop=0
 }
 function start(row){
  q(".ba-badge").hidden=true;prior={position:cam.position.clone(),target:controls.target.clone(),zoom:cam.zoom,mode};route=row;step=0;elapsed=0;cancelAnimationFrame(anim);
  player.hidden=false;q("#ba-model").hidden=true;q("#ba-mri").hidden=true;scan.hidden=true;world.hidden=false;q("#brain-atlas>nav").hidden=true;
  player.innerHTML='<div class="ba-row"><strong></strong><a target="_blank" rel="noreferrer">Source ↗</a><button id="ba-exit">Exit lesson</button></div><div class="ba-row"><button id="ba-prev">Previous</button><button id="ba-play">Play</button><button id="ba-next">Next</button><select aria-label="Lesson speed"><option value="1">1×</option><option value="0.5">½×</option><option value="2">2×</option></select></div><input id="ba-time" type="range" min="0" aria-label="Lesson step"><strong id="ba-step" aria-live="polite"></strong><p id="ba-explain"></p><small>Amber · illustrative sequence</small>';
  player.querySelector("strong").textContent=row[0];player.querySelector("a").href=sourceFor(row[1]);q("#ba-time").max=row[2].length-1;
  const seek=i=>{pause();elapsed=0;step=i;cue()};
  q("#ba-prev").onclick=()=>seek(step-1);q("#ba-next").onclick=()=>seek(step+1);
  q("#ba-time").oninput=e=>seek(+e.target.value);
  const speed=player.querySelector("select");speed.value=pace;speed.onchange=()=>{const live=playing;pause();pace=+speed.value;if(live)run()};
  q("#ba-play").onclick=()=>playing?pause():run();
  q("#ba-exit").onclick=()=>{pause();route=null;q(".ba-badge").hidden=!chosen;player.hidden=true;q("#brain-atlas>nav").hidden=false;changeMode(prior.mode);cam.position.copy(prior.position);controls.target.copy(prior.target);cam.zoom=prior.zoom;cam.updateProjectionMatrix();controls.update();paint();q("#ba-learn").focus()};
  cue();q("#ba-play").focus({preventScroll:true})
 }
 function visibility(){if(document.hidden)pause()}
 document.addEventListener("visibilitychange",visibility);
 d.addEventListener("close",()=>document.removeEventListener("visibilitychange",visibility));
 q("#ba-learn").onclick=()=>menu("lessons");
 pane.querySelector("button").onclick=()=>pane.close();
 q("#ba-find").onclick=()=>menu(false);q("#ba-layers").onclick=()=>menu(true);
 try{
  await Promise.all(["Neural","Nerves"].map(loadSystem));if(!d.open)return;
  gl=new T.WebGLRenderer({canvas,antialias:true,alpha:true});gl.setPixelRatio(Math.min(2,devicePixelRatio));
  controls=new OrbitControls(cam,canvas);rotation(controls);controls.enablePan=false;controls.minZoom=.25;controls.maxZoom=25;controls.addEventListener("change",draw);
  scene.add(group,new T.HemisphereLight(0xfffaf5,0xd3bfbd,1.7));const light=new T.DirectionalLight(0xfff8ed,2);light.position.set(-2,4,3);scene.add(light);const fill=new T.DirectionalLight(0xfff5ed,.75);fill.position.set(1,-2,-2);scene.add(fill);
  for(const a of entries.filter(a=>a.mesh)){
   const m=new T.Mesh(a.mesh.geometry,new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.84}));m.userData={a,key:region(a)};group.add(m);meshes.push(m)
  }
  observer=new ResizeObserver(resize);observer.observe(world);resize();
  select(entries.find(a=>a===initial));changeStyle(0);changeMode(0);fit(true);
  if(initial?.mni){point=initial.mni;await changeMode(2);if(d.open)syncToModel()}
  if(!document.body.classList.contains("low-data"))detailModel(meshes,()=>d.open,draw).catch(()=>{if(d.open)info.append(" · Standard detail")});
  q("#ba-reset").onclick=()=>{collapse();fit(true)};
  all(".ba-tools button").forEach((b,i)=>b.onclick=()=>{if(i===2)return fit();cam.zoom=Math.min(25,Math.max(.25,cam.zoom*(i?.8:1.25)));cam.updateProjectionMatrix();draw()});
  let down=null;
  canvas.addEventListener("pointerdown",e=>{down=down?null:[e.clientX,e.clientY,e.pointerId]});
  canvas.addEventListener("pointercancel",()=>down=null);
  canvas.addEventListener("pointermove",e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)down=null});
  canvas.addEventListener("pointerup",e=>{
   if(!down||down[2]!==e.pointerId)return;
   down=null;
   if(route)return;
   const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);
   const hit=ray.intersectObjects(meshes.filter(m=>m.visible),false)[0]?.object.userData.a;const reset=only;select(hit===chosen?null:hit);if(reset)fit();if(!chosen)q(".ba-controls").scrollTop=0
  })
 }catch(e){console.error(e);info.textContent="Brain data unavailable. Close and reopen to retry."}
}

