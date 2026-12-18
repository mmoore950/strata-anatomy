import "./text-size.css";
const key = "strata-large-ui";
let chosen = "auto", metric, observer;
export function textOptions() {
  const opts=[["auto","Follow iPhone"],["1","Large"],["0","Standard"]];
  return '<label for="text-size">Reading text and controls</label><select id="text-size">'+opts.map(([value,label])=>'<option value="'+value+'"'+(value===chosen?' selected':'')+'>'+label+'</option>').join("")+'</select>';
}
function refresh() {
  const body = document.body;
  const n = parseFloat(getComputedStyle(metric).fontSize);
  const size = chosen==="1" ? 18 : chosen==="auto" && n>17 ? n : 16;
  body.classList.toggle("large-ui",size>16);
  body.style.setProperty("--reading-size",size+"px");
  body.style.setProperty("--button-size",Math.min(22,size)+"px");
}
export function saveTextSize(value){
  chosen=value;
  refresh();
  try {
    if(value==="auto") localStorage.removeItem(key);
    else localStorage.setItem(key,value);
    return true;
  }catch{return false}
}
export function initTextSize(){
  try {
    const value=localStorage.getItem(key);
    if(value==="0"||value==="1")chosen=value;
  }catch{}
  metric=document.createElement("div");
  metric.id="ios-body-metric";
  metric.setAttribute("aria-hidden","true");
  document.body.append(metric);
  // Let WebKit resolve the device metric once instead of forcing layout during boot.
  if(chosen!=="auto")refresh();
  observer=new ResizeObserver(refresh);
  observer.observe(metric);
  window.addEventListener("pageshow",refresh);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
}
