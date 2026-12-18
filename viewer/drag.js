const key="strata-orbit-speed-v1";
function speed(){
 try{return [.5,1,1.5].includes(+localStorage.getItem(key))?+localStorage.getItem(key):1}catch{return 1}
}
let factor=speed();
export function rotation(controls,base=1){
 const update=()=>controls.rotateSpeed=base*factor;
 update();window.addEventListener("strata-speed",update);
 const dispose=controls.dispose.bind(controls);
 controls.dispose=()=>{window.removeEventListener("strata-speed",update);dispose()};
}
export function speedMenu(){
 const label=document.createElement("label");
 label.className="drag-speed";label.textContent="3D drag speed";
 const sel=document.createElement("select");sel.setAttribute("aria-label","3D rotation speed");
 for(const [v,n] of [[.5,"Slow"],[1,"Normal"],[1.5,"Fast"]])sel.add(new Option(n,v,false,v===factor));
 sel.onchange=()=>{factor=+sel.value;document.querySelectorAll(".drag-speed select").forEach(e=>e.value=sel.value);try{localStorage.setItem(key,sel.value)}catch{}window.dispatchEvent(new Event("strata-speed"))};
 label.append(sel);return label
}
