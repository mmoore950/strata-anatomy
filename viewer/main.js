import {termsFor} from "./systems.js";
import "./camera.css";
import {installAtlas} from "./brain.js";
import { neuroGroup } from "./systems.js";
import { layerMenu, choosePart } from "./layer-menu.js";
import { makeLookup } from "./lookup.js";
import { setupReader } from "./reader.js";
import { studyHub } from "./study-hub.js";
import "./study-hub.css";
let hub;
import {
  library,
  systems,
  families,
  views,
  belongs,
  level,
  comparison,
  referenceBody,
} from "./systems.js";
import { study, reference } from "./study.js";
import "./library.css";
import { zones, zone, pathMember, restingPathOpacity } from "./nerves.js";
import "./overlay.css";
import { studio as createStudio } from "./studio.js";
let lab,
  wholeBody = false;
import { anatomyDetails } from "./attachments.js";
import "./style.css";
import { setupNavigation, chooseMuscle } from "./navigation.js";
import { setupSheets } from "./sheets.js";
import { readAsset, prepareOffline, setupPhone, phoneBuild, prefetchBase } from "./mobile.js";
import { references, referenceGroups, boneNote } from "./notes.js";
import {
  createElement,
  Ellipsis,
  Box,
  Undo2,
  Redo2,
  Maximize,
  CircleHelp,
  Scan,
  Plus,
  Minus,
  RotateCcw,
  Search,
  X,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  Info,
  MousePointer2,
  Focus,
  Tag,
  LocateFixed,
  Play,
  Pause,
  PanelLeft,
  BookOpen,
  ArrowUpRight,
  Check,
  SlidersHorizontal,
  Rotate3d,
  BicepsFlexed,
  ListTree,
  ArrowLeft,
} from "lucide";
import { viewer } from "./viewer";
import { motionPhase, motionProgress, motions, makePose, resolveMotion, actionIndexes, configureGroups } from "./motion";
const $ = (id) => document.getElementById(id);
const symbols = {
  Ellipsis,
  Box,
  Undo2,
  Redo2,
  Maximize,
  CircleHelp,
  Scan,
  Plus,
  Minus,
  RotateCcw,
  Search,
  X,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  Info,
  MousePointer2,
  Focus,
  Tag,
  LocateFixed,
  Play,
  Pause,
  PanelLeft,
  BookOpen,
  ArrowUpRight,
  Check,
  SlidersHorizontal,
  Rotate3d,
  BicepsFlexed,
  ListTree,
  ArrowLeft,
};
const iconCache = new Map();
function icon(name) {
  if (!iconCache.has(name)) {
    const id = name.replace(/(?:^|-)(\w)/g, (_, c) => c.toUpperCase());
    iconCache.set(name, createElement(symbols[id], { "aria-hidden": "true" }).outerHTML);
  }
  return iconCache.get(name);
}
const btn = (act, symbol, label = "", cls = "", title = label) =>
  `<button data-act="${act}" class="${cls}" title="${title}" aria-label="${title}">${symbol ? icon(symbol) : ""}${label}</button>`;
const color = Object.fromEntries(systems.map((k) => [k, library[k][1]]));
const esc = (v) => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const byName = (a, b) => a.name.localeCompare(b.name);
const actionButton = (id, name, title) => btn(id, name, title, "action");
const defaultState = () => ({
  levels: Object.fromEntries(systems.map((k) => [k, k === "Muscles" || k === "Skeleton" ? 100 : 0])),
  hidden: [],
  iso: [],
  selected: [],
  group: "",
  tab: "Overview",
});
// Only the opening atlas and a user reset include the venous overlay.
// Motion and study presets build their own sets of layers.
function openingState() {
  const state = defaultState();
  state.levels.Veins = 50;
  state.levels.Tendons = 100;
  return state;
}
let s = openingState(),
  items,
  groups,
  atlas,
  groupNames,
  bySystem,
  pose = null;
let past = [],
  future = [],
  tool = "select",
  labels = false,
  sliders = false,
  browsing = "";
let move = 0,
  side = "Right",
  progress = 0,
  speed = 1,
  playing = false,
  lastFrame = 0,
  beforePose = null,
  phase = 0;
const selected = () => s.selected.map((i) => items[i]);
const targetParts = () =>
  s.group ? members(s.group).filter((a) => !s.hidden.includes(a.index)) : selected();
const motionIndex = () => resolveMotion(targetParts(), s.group);
let iosPaused = false;
let pendingFrame = 0,
  messageTimer,
  poseTargets = [],
  poseTitle = "",
  poseGroup = "",
  lastSide = "Right",
  panelKey = "";
function requestDraw() {
  if (import.meta.env.MODE === "ios" && iosPaused) return;
  if (!pendingFrame) pendingFrame = requestAnimationFrame(frame);
}
function notify(message, duration = 2400) {
  const el = $("notice");
  el.textContent = message;
  el.hidden = false;
  clearTimeout(messageTimer);
  if (!duration) return;
  messageTimer = setTimeout(() => {
    el.hidden = true;
  }, duration);
}
function finishPose() {
  if (pose) exitMotion();
}
function dissection(action) {
  finishPose();
  const list = targetParts();
  if (action==="isolate" && s.iso.length && (!list.length || sameIsolation(list))) return showBody();
  if (list.length) {
    tool = "select";
    if (action === "hide") hide(list);
    else if (action === "isolate") isolate(list);
    else atlas.fit(list, undefined, !lab?.mode && !document.body.dataset.lesson);
  } else if (action === "isolate") {
    tool = tool === action ? "select" : action;
    $("notice").hidden = true;
    render();
  }
}

// Repeated hiding is an explicit tool. Neither selection button can arm it.
function toggleHideMode() {
  if (pose || targetParts().length) return;
  tool = tool === "hide" ? "select" : "hide";
  if (tool === "hide") notify("Tap parts to hide them. Tap Done to finish.");
  else $("notice").hidden = true;
  render();
}

const members = (g) => items.filter((a) => a.group === g || a.extra?.includes(g));
const peers = (a) => (a.whole ? items.filter((b) => a.whole === b.whole && b.side === a.side) : [a]);
const indices = (list) => list.map((a) => a.index);
function snapshot() {
  return {
    data: structuredClone(s),
    camera: atlas.save(),
    overlay: { ...nerves },
    labels,
  };
}
// Commit a single reversible edit only after its state has actually changed.
// Range gestures start history at the first input, never on mere focus or touch.
let pendingEdit;
function updateHistory(){
  const back=document.querySelector('[data-act="undo"]'),forward=document.querySelector('[data-act="redo"]');
  for(const [b,stack,verb] of [[back,past,"Undo"],[forward,future,"Redo"]]){
    const exit=b===back && !!pose;
    const text=exit?"Exit muscle demo":verb+(stack.length?" "+stack.at(-1).action:"");
    b.disabled=exit?false:!!pose||!stack.length;
    b.title=text;
    b.setAttribute("aria-label",text);
    const span=b.querySelector("span");
    if(span)span.textContent=text;
  }
  const menu=$("undo-context");
  menu.textContent=back.title;menu.disabled=back.disabled;
}
function commit(){
  if (!pendingEdit) return;
  const entry=pendingEdit;
  pendingEdit=null;
  if(JSON.stringify(entry.data)===JSON.stringify(s)&&JSON.stringify(entry.overlay)===JSON.stringify(nerves)&&entry.labels===labels)return;
  past.push(entry);
  if(past.length>60)past.shift();
  future=[];
  updateHistory();
}
function rememberView(before,action){
  past.push({...before,action});
  if(past.length>60)past.shift();
  future=[];updateHistory();
}
function record(action="selection"){
  if(pose)return;
  commit();
  pendingEdit={...snapshot(),action};
  queueMicrotask(commit);
}
function history(undo){
  commit();
  const from=undo?past:future,to=undo?future:past;
  if(!from.length||pose)return;
  hub?.stop();
  const old=from.pop();
  to.push({...snapshot(),action:old.action});
  s=old.data;
  Object.assign(nerves,old.overlay);
  labels=old.labels;
  tool="select";
  lastSide=selected()[0]?.side||lastSide;
  render();
  atlas.resize();
  atlas.restore(old.camera);
  notify((undo?"Undid ":"Redid ")+old.action);
}
function sameIsolation(list){
  return list.length===s.iso.length && list.every(a=>s.iso.includes(a.index));
}
function context(){
  return s.context||{levels:{...s.levels},overlay:{...nerves},hidden:s.hidden.slice()};
}
function leaveIsolation(){
  const saved=s.context;
  if(saved){
    s.levels=saved.levels;
    s.hidden=[...new Set([...saved.hidden,...s.hidden])];
    Object.assign(nerves,saved.overlay);
  }
  delete s.context;
  s.iso=[];
  s.group="";
  s.selected=s.selected.filter(i=>!s.hidden.includes(i)&&(level(items[i],s.levels)||includedPath(items[i])));
  tool="select";
}
function showBody(){
  if(pose||!s.iso.length)return;
  record("show full body");
  leaveIsolation();
  closePanels();
  render();
  atlas.resize();
  atlas.fitScreen();
}
const activeBody = () => referenceBody(systems.find((k) => s.levels[k]));
function visible(withOverlay = false) {
  const body = activeBody();
  const hidden = new Set(s.hidden),
    iso = new Set(s.iso);
  return items.filter((a) => {
    if (hidden.has(a.index) || referenceBody(a.system) !== body) return false;
    // The independent X-ray overlay can remain visible outside an isolation.
    if (withOverlay && includedPath(a)) return true;
    if (iso.size && !iso.has(a.index)) return false;
    return level(a, s.levels) > 0;
  });
}
const nerves = { on: false, zone: "all", side: "", opacity: restingPathOpacity };
function syncNerves() {
  if (activeBody() !== "body" && !lab?.mode) nerves.on = false;
  $("nerve-toggle").setAttribute("aria-checked", String(nerves.on));
  $("mobile-menu").setAttribute("aria-label", nerves.on ? "Systems, gold nerve overlay on" : "Systems");
  $("open-systems").setAttribute("aria-label", nerves.on ? "Systems, gold nerve overlay on" : "Systems");
  const layers = s.levels;
  $("overlap-setting").hidden = !!lab?.mode || !!pose || !(nerves.on ||
    (layers.Nerves && layers.Muscles));
  const entry = $("layer-overlay");
  if (entry) {
    entry.setAttribute("aria-checked", String(nerves.on));
    entry.hidden = $("path-settings").hidden = activeBody() !== "body";
  }
  document.body.classList.toggle("overlay-on", nerves.on);
  $("nerve-region").value = nerves.zone;
  $("nerve-side").value = nerves.side;
  $("nerve-opacity").value = nerves.opacity;
  $("nerve-percent").textContent = nerves.opacity + "%";
  if (lab?.mode) atlas.nerves.rig(nerves, lab.bones, s.hidden);
  else
    atlas.nerves.configure(nerves, {
      pose,
      side,
      full: wholeBody,
      selected: s.selected,
      hidden: s.hidden,
    });
  if (nerves.on && !nerveLoad && !bySystem.Nerves[0].mesh) {
    nerveLoad = loadSystem("Nerves")
      .then(updateCount, () => {
        if (!nerves.on) return;
        nerves.on = false;
        syncNerves();
        notify(
          import.meta.env.MODE === "ios"
            ? "Could not open the on-device nerves. Turn the overlay on again to retry."
            : "Nerve paths unavailable. Reconnect and turn the overlay on again.",
        );
      })
      .finally(() => {
        nerveLoad = null;
      });
  }
  updateCount();
}
function updateCount() {
  const n = Number(document.body.dataset.paths);
  $("nerve-count").textContent = !nerves.on
    ? "Changing a filter turns on gold paths."
    : n === 0
      ? "No paths match this view. Try Reset filters or Full body."
      : n
        ? n + " modeled paths shown"
        : "Loading nerve paths…";
}
let openSystems;
function closeOptions() {
  $("system-sheet").close();
}
function setupNerves() {
  $("nerve-region").innerHTML = Object.entries(zones)
    .map(([k, n]) => `<option value="${k}">${n}</option>`)
    .join("");
  const brainOpen=document.createElement("button");brainOpen.textContent="Open Brain Atlas";brainOpen.id="open-brain";
  brainOpen.onclick=()=>document.dispatchEvent(new CustomEvent("strata-brain"));
  $("core-layers").before(brainOpen);
  openSystems = layerMenu({
    state: () => ({body:lab.mode?"body":activeBody(),mode:lab.mode?"studio":pose?"demo":"",levels:s.levels}),
    toggle:layer,
    browse(){
      if(lab.mode || pose)act("explore");
      browsing="";
      clearSearch();
      renderLayers();
      if ($("mobile-menu").offsetWidth) document.body.classList.add("menu");
      $("systems").scrollTop=0;
      $("jump").focus({preventScroll:true});
    }
  });
  $("nerve-toggle").onclick = () => {
    if (!lab.mode && !pose) record("nerve paths");
    nerves.on = !nerves.on;
    if (!lab.mode && !pose) render();
    else syncNerves();
    $("notice").hidden = true;
  };
  $("nerve-all").onclick = () => {
    if (!lab.mode && !pose) record("nerve paths");
    Object.assign(nerves, { on: true, zone: "all", side: "", opacity: restingPathOpacity });
    syncNerves();
  };
  for (const [id, k] of [
    ["nerve-region", "zone"],
    ["nerve-side", "side"],
    ["nerve-opacity", "opacity"],
  ]) {
    $(id).oninput = (e) => {
      if (!lab.mode && !pose && (k!=="opacity"||rangeEdit!==e.target)) record("nerve paths");
      if(k==="opacity")rangeEdit=e.target;
      nerves[k] = k === "opacity" ? +e.target.value : e.target.value;
      nerves.on = true;
      if (
        !pose &&
        !lab.mode &&
        !s.levels.Nerves &&
        selected().some((a) => a.system === "Nerves" && !includedPath(a))
      )
        render();
      else syncNerves();
    };
  }
  $("nerve-opacity").onchange=()=>{rangeEdit=null;};
}
function includedPath(a) {
  return (
    nerves.on &&
    pathMember(a) &&
    (!nerves.side || !a.side || nerves.side === a.side) &&
    (nerves.zone === "all" || zone(a) === nerves.zone)
  );
}
const loadingSystems = new Map();
let nerveLoad;
function loadSystem(sys) {
  if (!loadingSystems.has(sys)) {
    const task = atlas.load(sys).catch((error) => {
      loadingSystems.delete(sys);
      throw error;
    });
    loadingSystems.set(sys, task);
  }
  return loadingSystems.get(sys);
}
// Landmarks are display-only. Never add their IDs to selection, saves or the picker.
const deepNames=new Set(["Thalamus","Hypothalamus","Hippocampus","Amygdaloid body","Caudate nucleus","Putamen","Globus pallidus","Fornix","Septal nuclei","Mammillary body","Corpus callosum","Lateral ventricle","Third ventricle","Fourth ventricle","Aqueduct of midbrain","Midbrain","Pons","Medulla oblongata"]);
const deepPart=a=>["Brain","CSF spaces"].includes(neuroGroup(a)) && deepNames.has(a.name);
let bonesEnabled=true,referenceBones=[];
const sparse=new Set(["Tendons","Ligaments","Cartilage","Joints","Endocrine","Membranes","Lymphatic","Senses","Fascia","Arteries","Veins","Neural"]);
function boneGuide(list,active){
 const button=$("bone-guide");
 const groups=s.iso.length ? new Set(list.map(neuroGroup)) : null;
 const groupGuide=groups && [...groups].every(g=>["Spinal roots","Spinal cord","Peripheral nerves","Autonomic","Cranial nerves"].includes(g));
 const key=active.length===1?active[0]:null;
 const deep=groups&&list.length>12&&list.every(deepPart);
 const available=list.length>1 && !s.group && !nerves.on && !document.body.dataset.lesson && (groups?groupGuide||deep:sparse.has(key));
 button.hidden=!available;
 if(!available)return [];
 button.textContent=bonesEnabled?"Guide on":"Guide off";
 button.setAttribute("aria-pressed",String(bonesEnabled));
 button.setAttribute("aria-label","Faint bone guide");
 button.title="Faint bones show location. Turn on Skeleton to select bones.";
 if(!bonesEnabled)return [];
 const low=Math.min(...list.map(a=>a.min[1]))-.045, high=Math.max(...list.map(a=>a.max[1]))+.045;
 const shaft=a=>/^(Atlas|Axis|Vertebra |Sacrum|Coccyx)/.test(a.name);
 const head=a=>a.region==="Head & neck"&&!shaft(a);
 const mid=a=>!["Upper limb","Lower limb"].includes(a.region);
 const include=deep||key==="Senses" ? head :
   key==="Neural" ? a=>head(a)||shaft(a) :
   groups?.has("Cranial nerves") ? a=>head(a)||shaft(a) :
   groups&&!groups.has("Peripheral nerves") ? shaft :
   ["Endocrine","Membranes"].includes(key) ? mid : ()=>true;
 return bySystem.Skeleton.filter(a=>!s.hidden.includes(a.index)&&a.max[1]>=low&&a.min[1]<=high&&include(a));
}
let viewTicket = 0;
function updateView() {
  if (lab?.mode) return;
  const ticket = ++viewTicket;
  referenceBones=[];
  if($("bone-guide"))$("bone-guide").hidden=true;
  document.body.dataset.study = activeBody();
  document.body.dataset.layers = systems.filter((k) => s.levels[k]).join(" ");
  const pending = $("layer-status");
  pending.hidden = true;
  const guide = $("system-info");
  const active = systems.filter((k) => s.levels[k]);
  const one = active[0];
  guide.hidden = !!pose || active.length !== 1 || s.selected.length > 0 || !!s.group || s.iso.length > 0;
  if (!guide.hidden && guide.dataset.system !== one) {
    guide.dataset.system = one;
    guide.innerHTML = `<div class="eyebrow">System guide</div><h2>${library[one][0]}</h2><p>${library[one][2]}</p>${btn(
      "list-" + one,
      "list-tree",
      "Browse " + bySystem[one].length + " structures",
      "wide",
    )}`;
  }
  syncNerves();
  if (pose) {
    const list = pose.list.filter(
      (a) => s.levels[a.system] && !s.hidden.includes(a.index) && (!s.iso.length || s.iso.includes(a.index)),
    );
    atlas.display(list, pose.active, s.levels, false, pose);
    atlas.poseAt(pose.reverse ? 1 - progress : progress);
  } else {
    const list = visible();
    const landmarks=referenceBones=boneGuide(list,active);
    const missing = [...new Set([...list,...landmarks].filter((a) => !a.mesh).map((a) => a.system))];
    if (missing.length) {
      pending.hidden = false;
      pending.textContent = "Loading " + missing.map((k) => library[k][0]).join(", ") + "…";
      Promise.all(missing.map(loadSystem))
        .then(() => {
          if (ticket === viewTicket && !lab.mode) updateView();
        })
        .catch(() => {
          if (ticket === viewTicket) pending.textContent = "Layer unavailable · Tap to retry";
        });
    }
    atlas.display(
      list,
      s.group && !s.iso.length ? targetParts() : selected(),
      s.levels,
      labels,
      null,
      s.hidden,landmarks,
    );
  }
}
function clearSearch() {
  $("search").value = "";
  $("search").blur();
  search();
}
function closePanels() {
  document.body.classList.remove("menu");
  clearSearch();
}
function selectParts(list, focus = false, remember = true) {
  if (pose) exitMotion();
  $("notice").hidden = true;
  const armed = tool === "isolate" && list.length;
  if (remember) record(armed ? "isolate" : "selection");
  if (s.iso.length && list.some(a=>!s.iso.includes(a.index)))leaveIsolation();
  if (focus) browsing = "";
  closePanels();
  s.group = "";
  s.tab = "Overview";
  s.selected = indices(list);
  tool = "select";
  if (list[0]?.side) lastSide = list[0].side;
  if (list.length) {
    if (activeBody() !== referenceBody(list[0].system)) {
      s.levels = Object.fromEntries(systems.map((k) => [k, 0]));
      s.hidden = [];
      s.iso = [];
      nerves.on = false;
    }
    if (list[0].system === "Hepatic") s.levels.Digestive = 0;
    if (list[0].name === "Liver") s.levels.Hepatic = 0;
    if (s.iso.length && list.some((a) => !s.iso.includes(a.index) && !includedPath(a))) {
      if (s.iso.every((i) => items[i].whole === list[0].whole) && list[0].whole) s.iso = indices(list);
      else s.iso = [];
    }
    s.hidden = s.hidden.filter((i) => !s.selected.includes(i));
    for (const a of list) {
      if (nerves.on && pathMember(a) && !level(a, s.levels)) {
        if (nerves.side && a.side && nerves.side !== a.side) nerves.side = "";
        if (nerves.zone !== "all" && zone(a) !== nerves.zone) nerves.zone = "all";
      } else if (!level(a, s.levels)) s.levels[a.system] = 100;
    }
  }
  if (list.length === 1 && ["Hair", "Nail unit"].includes(list[0].kind)) {
    isolate(list, false);
    notify("Separate detail · Show full body to return");
    return;
  }
  if (armed) return isolate(list, false);
  render();
  if (focus && list.length) {
    atlas.resize();
    atlas.fit(list, 0);
  }
}
function pick(a, hits, x, y) {
  const lesson=document.body.dataset.lesson;
  if(lesson==="cycle") return hub?.pickOrgan(a, x, y);
  if(lesson==="joint")return;
  if(lesson==="region" && $("region-parts")){
    const menu=$("region-parts"), key=String(a?.index??-1);
    if([...menu.options].some(o=>o.value===key)){
      menu.value=key;menu.dispatchEvent(new Event("change"));
    }
    return;
  }
  $("notice").hidden = true;
  if (pose) return;
  if (document.body.classList.contains("menu")) {
    closePanels();
    return;
  }
  if (hits?.length > 1) {
    const preference = $("tap-priority").value;
    const preferred = tool === "select" && !$("overlap-setting").hidden && !document.body.dataset.lesson && $("study-bar").hidden &&
      preference && hits.find(({item}) => item.system === preference);
    if (!preferred) return choosePart(hits, tool, pick);
    a = preferred.item;
  }
  if (!a) {
    if(tool==="isolate")return;
    selectParts([]);
    return;
  }
  if (tool === "hide") hide([a]);
  else if (tool === "isolate") {
    record("isolate");
    s.selected = [a.index];
    s.tab = "Overview";
    s.group = "";
    isolate([a], false);
  } else selectParts([a]);
}
function hide(list) {
  if (!list.length) return;
  record("hide");
  s.hidden = [...new Set([...s.hidden, ...indices(list)])];
  const name = s.group || (list.length > 1 ? list[0].whole : list[0].name);
  notify((name || "Selection") + " hidden");

  s.selected = [];
  s.group = "";
  const leaveIso = s.iso.length && s.iso.every((i) => s.hidden.includes(i));
  if (leaveIso) leaveIsolation();
  render();
  if (leaveIso) {
    atlas.resize();
    atlas.fitScreen(false,true);
  }
}
function isolate(list, remember = true) {
  if (!list.length) return;
  if (remember) record("isolate");
  tool="select";
  s.context=context();
  s.iso = [...new Set(indices(list))];
  nerves.on = false;
  for (const a of list) if (!level(a, s.levels)) s.levels[a.system] = 100;
  s.hidden = s.hidden.filter((i) => !s.iso.includes(i));
  closePanels();
  render();
  atlas.resize();
  atlas.fitScreen(false,true);
}
function openGroup(name) {
  if (pose) exitMotion();
  record("isolate group");
  if (activeBody() !== "body") s = defaultState();
  s.context=context();
  nerves.on=false;
  tool = "select";
  s.group = name;
  s.selected = [];
  s.tab = "Group";
  closePanels();
  const list = members(name).filter(a=>!s.hidden.includes(a.index));
  if(!list.length){leaveIsolation();render();notify("All group members are hidden. Use Restore hidden first.");return;}
  s.iso = indices(list);
  s.hidden = s.hidden.filter((i) => !s.iso.includes(i));
  s.levels.Muscles = 100;
  render();
  atlas.resize();
  atlas.fitScreen(false,true);
}
function solo(sys, preview=false) {
  hub?.stop();
  if (pose) exitMotion();
  if(sys==="deepBrain" || sys==="brain" || sys==="cordStudy" || sys==="cranialStudy" || sys==="plexusStudy" || sys==="sympatheticStudy" || sys==="rootStudy"){
    if(!preview)record("brain view");
    if(activeBody()!=="body")s=defaultState();
    s.selected=[]; s.group=""; browsing="";
    const targets={brain:["Brain"],cordStudy:["Spinal cord","Spinal roots"],cranialStudy:["Cranial nerves"],plexusStudy:["Peripheral nerves"],sympatheticStudy:["Autonomic"],rootStudy:["Spinal roots"]}[sys];
    isolate(items.filter(a=>sys==="deepBrain"?deepPart(a):targets.includes(neuroGroup(a))),false);
    return;
  }
  if(!preview)record("system change");
  nerves.on = false;
  s = defaultState();
  tool = "select";
  const chosen = sys==="allMain"?systems.filter(k=>referenceBody(k)==="body"&&k!=="Hepatic"):views[sys]?.[1] || [sys];
  systems.forEach((k) => (s.levels[k] = chosen.includes(k) ? 100 : 0));
  if (sys === "man") s.levels.Veins = 50;
  if (sys === "connective") {
    s.levels.Fascia = 16;
    s.levels.Joints = 48;
  }
  browsing = "";
  closePanels();
  render();
  atlas.resize();
  const list = visible();
  if(sys!=="organs")atlas.fitScreen(false,true);
  else atlas.fit(sys === "organs" ? list.filter((a) => a.kind !== "Lymph node group") : list, 0);
  $("notice").hidden=true;
  if(!preview)$("system-announcement").textContent=(sys==="allMain"?"All main systems. Liver segments replace the whole liver separately.":(library[sys]||views[sys])[0])+(!$("bone-guide").hidden&&bonesEnabled?" · Faint bones show location":"");
}
function layerWarning(sys, message, source) {
  const popup = $("system-sheet").open;
  const panel = $(popup ? "system-sheet" : "systems");
  const control = source || panel.querySelector(popup ? '[data-quick-layer="'+sys+'"]' : '[data-act="layer-'+sys+'"]');
  if (!control || !control.getClientRects().length) return notify(message);
  panel.querySelector(".layer-warning")?.remove();
  const warning = document.createElement("div");
  warning.className = "layer-warning";
  warning.setAttribute("role", "alert");
  (control.closest(".layer") || control).after(warning);
  control.focus({preventScroll:true});
  warning.textContent = message;
  warning.scrollIntoView({block:"nearest"});
}
function layer(sys) {
  if (referenceBody(sys) !== activeBody()) return solo(sys);
  if (pose && (sys === "Muscles" || sys === "Skeleton")) {
    const other = sys === "Muscles" ? "Skeleton" : "Muscles";
    if (
      s.levels[sys] &&
      (!s.levels[other] || (s.iso.length && sys === "Muscles") || !pose.list.some((a) => a.system === other))
    ) {
      layerWarning(sys,"Keep one visible system in the motion view");
      return;
    }
    if (!s.levels[sys] && !pose.list.some((a) => a.system === sys)) {
      notify("This study only shows the selected muscles");
      return;
    }
    if (sys === "Skeleton" && s.iso.length) s.iso = [];
    s.levels[sys] = s.levels[sys] ? 0 : 100;
    render();
    return;
  }
  if (pose) exitMotion();
  const wasOn = Boolean(s.levels[sys]);
  if (wasOn && !systems.some(k=>k!==sys && (s.context?.levels ?? s.levels)[k])) return layerWarning(sys,"Keep one layer visible. Turn on another system first.");
  record("layer change");
  if(s.iso.length)leaveIsolation();
  if (!s.levels[sys] && sys === "Hepatic") s.levels.Digestive = 0;
  if (!s.levels[sys] && sys === "Digestive") s.levels.Hepatic = 0;
  s.levels[sys] = wasOn ? 0 : 100;
  if (s.iso.length) s.iso = [];
  s.group = "";
  if (selected().some((a) => !level(a, s.levels) && !includedPath(a))) s.selected = [];
  render();
  if(systems.filter(k=>s.levels[k]).length===1)atlas.fitScreen(false);
}
function lastLayer(sys,levels=s.levels) {
  return levels[sys] && !systems.some((k) => k !== sys && levels[k]);
}
const armSelection = () => indices(items.filter((a) => a.side === "Right" && a.whole === "Biceps brachii"));
function reset(selectArm = false) {
  if (!selectArm) {$("tap-priority").value = "";bonesEnabled=true;}
  hub?.stop();
  if (pose) exitMotion();
  record("reset");
  Object.assign(nerves, { on: false, zone: "all", side: "", opacity: restingPathOpacity });
  s = selectArm ? defaultState() : openingState();
  if (selectArm) s.selected = armSelection();
  lastSide = "Right";
  $("notice").hidden = true;
  labels = false;
  tool = "select";
  browsing = "";
  closePanels();
  render();
  if(selectArm)atlas.fit(selected(),0);else atlas.fitScreen(false,true);
}
const pelvicLists = {};
const listTitle = (key) => ({Nerves:"Nerves & Ganglia",Neural:"Brain & Spinal Cord",Hepatic:"Liver Segments",Digestive:"Digestive System",Respiratory:"Respiratory System",Male:"Male Reproductive",Skin:"Skin, Hair & Nails",Lymphatic:"Lymphatic System",Joints:"Joint Capsules & Bursae",Endocrine:"Endocrine System",Urinary:"Urinary System"})[key] ?? pelvicLists[key]?.[0] ?? (key === "Female" ? "Female reproductive anatomy" : library[key]?.[0]);
let partsQuery = "";
function anatomyList(key) {
  return bySystem[key] ?? (pelvicLists[key] && items.filter(pelvicLists[key][2]).sort(byName));
}
function updateGlossary() {
  const list = $("glossary-results"), rows = anatomyList(browsing);
  if (!list || !rows) return;
  const visibleIds = new Set(visible().map(a => a.index));
  const count = rows.filter(a => visibleIds.has(a.index)).length;
  const terms = partsQuery.toLowerCase().trim().split(/\s+/);
  const found = rows.filter(a => {
    const label = [a.name,a.side,a.kind,a.id,a.region].join(" ").toLowerCase();
    return terms.every(term => label.includes(term));
  });
  const countText = (browsing === "Skin" && rows.some(a=>a.kind==="Surface region" && visibleIds.has(a.index)) ? rows.filter(a=>a.kind==="Surface region" && visibleIds.has(a.index)).length + " of 242 regions · 14 separate details" : count + " visible of " + rows.length) + (partsQuery.trim() ? " / " + found.length + " matches" : "");
  if ($("glossary-count").textContent !== countText) $("glossary-count").textContent = countText;
  const signature = [partsQuery,...found.map(a => (visibleIds.has(a.index) ? 1 : -1)*(a.index+1))].join(",");
  if (list.dataset.rendered !== signature || !list.firstChild) {
    list.dataset.rendered = signature;
    list.innerHTML = found.map(a => resultRow(a, visibleIds.has(a.index))).join("") || '<p class="system-note">No matches in this list. Try a different name or side.</p>';
  }
  $("browse").querySelector('[data-act="focusListed"]').disabled = !selected().some(a => rows.includes(a) && visibleIds.has(a.index));
  $("browse").querySelector('[data-act="hideListed"]').disabled = count === 0;
  $("browse").querySelector('[data-act="showListed"]').disabled = count === rows.length;
}
function setListed(show) {
  const rows = anatomyList(browsing);
  if (!rows?.length) return;
  const ids = new Set(rows.map(a => a.index));
  const label = listTitle(browsing);
  const actions=$("browse").querySelector(".glossary-actions");
  $("browse").querySelector(".layer-warning")?.remove();
  if(!show&&!visible().some(a=>!ids.has(a.index))){
    const note=document.createElement("p");
    note.className="layer-warning";note.setAttribute("role","alert");
    actions.after(note);note.textContent="Keep one system visible. Turn on another system before hiding these parts.";
    note.scrollIntoView({block:"nearest"});return;
  }
  record((show ? "show " : "hide ") + label.toLowerCase());
  if (show) {
    if (s.iso.length) leaveIsolation();
    const body = referenceBody(rows[0].system);
    if (activeBody() !== body) {
      s = defaultState();
      for (const k of systems) s.levels[k] = 0;
      nerves.on = false;
    }
    s.hidden = s.hidden.filter(i => !ids.has(i));
    if(browsing==="Hepatic")s.levels.Digestive=0;
    if(browsing==="Digestive")s.levels.Hepatic=0;
    if(systems.includes(browsing))s.levels[browsing] ||= 100;
    for (const a of rows) {
      if (!level(a,s.levels)) s.levels[a.system] = 100;
    }
  } else {
    s.hidden = [...new Set([...s.hidden,...ids])];
    s.selected = s.selected.filter(i => !ids.has(i));
  }
  render();
  if (show) {
    closePanels();
    atlas.resize();
    atlas.fitScreen(true);
    notify(label + " shown. Use Systems to change visibility.");
  }
}
function renderLayers() {
  const key = JSON.stringify([browsing, sliders, s.levels, atlas?.skinRegions]);
  const restoreFilter = document.activeElement === $("glossary-filter") && $("glossary-filter")?.selectionStart;
  if (key === panelKey) { updateGlossary(); return; }
  panelKey = key;
  $("left").classList.toggle("browsing", !!browsing);
  $("systems").innerHTML = `<div class="heading"><h3>Body Systems</h3>${btn(
    "sliders",
    "",
    "Opacity",
    sliders ? "tint" : "",
    sliders ? "Done adjusting opacity" : "Layer opacity",
  )}</div><div class="views global-systems">${btn("allSystems","","Show All")}${btn("defaultSystems","","Reset to Default")}</div>
<div class="layer-guide">Tap a name for only that system. Use the eyes to combine layers. Show All uses the whole liver.</div>
<select id="jump" aria-label="Presets"><option value="">Presets</option>${Object.entries(views).map(([id,[name]])=>`<option value="${id}">${name}</option>`).join("")}</select>${Object.entries(families)
    .map(
      ([name, keys]) =>
        `<div class="family">${name}</div>${name==="Nervous System"?btn("openbrain","","Brain Atlas","wide")+`<details id="neuro-studies"><summary>Brain, Cord &amp; Nerves</summary><div class="views">${btn("solo-deepBrain","","Deep Brain Structures")}${btn("solo-cordStudy","","Cord & Roots")}${btn("solo-cranialStudy","","Cranial Nerves")}${btn("solo-rootStudy","","Spinal Roots")}${btn("solo-plexusStudy","","Peripheral Nerves")}${btn("solo-sympatheticStudy","","Sympathetic Trunks")}</div><p>These views show selected anatomy. In Brain Atlas use Visibility to combine groups. Gold paths are an illustrative overlay.</p></details>`:""}${keys
          .map(
            (sys, i) => `<div class="layer ${s.levels[sys] ? "on" : ""}">
 <button class="layername" data-act="solo-${sys}" aria-label="${listTitle(sys)} · Only This System" title="Only This System"><img alt="" src="${"/" + sys + ".png?v=" + document.querySelector('meta[name=local-payload]').content}"><span>${listTitle(sys)}<small>${sys === "Female" ? "Separate 3D study" : bySystem[sys].length + " parts"}</small></span></button>
 ${btn("list-" + sys, "", "Parts", "contents", "Browse " + listTitle(sys) + " parts")}
 ${btn("layer-" + sys, s.levels[sys] ? "eye" : "eye-off", s.levels[sys] ? "On" : "Off", "toggle", listTitle(sys) + " visibility")}
 ${sliders ? `<div class="fade"><input type="range" aria-label="${library[sys][0]} opacity" data-layer="${sys}" value="${s.levels[sys]}"><small>${s.levels[sys]}%</small></div>` : ""}</div>`,
          )
          .join("")}`,
    )
    .join("")}`;
  $("systems").querySelector('[data-act="sliders"]').setAttribute("aria-pressed",String(sliders));
  for (const button of $("systems").querySelectorAll(".toggle[data-act^='layer-']")) {
    button.setAttribute("role","switch");
    button.setAttribute("aria-checked",String(Boolean(s.levels[button.dataset.act.slice(6)])));
  }
  const nerveRow=$("systems").querySelector('[data-act="layer-Nerves"]').closest(".layer");
  nerveRow.insertAdjacentHTML("afterend", `<button id="layer-overlay" role="switch" aria-checked="${nerves.on}"><span>Gold nerve overlay<small>Trace selected nerve routes through visible tissues. The Nerves layer shows anatomical depth.</small></span><span class="track"></span></button><button id="path-settings">Path settings</button>`);
  $("layer-overlay").hidden=$("path-settings").hidden=activeBody()!=="body";
  $("layer-overlay").onclick = () => $("nerve-toggle").click();
  $("path-settings").onclick=()=>openSystems(true);
  const menu = $("browse");
  if (!browsing) {
    menu.innerHTML =
      btn("groups", "biceps-flexed", "Muscle groups", "row") +
      btn("structures", "list-tree", "All structures", "row");
    for (const b of menu.children) b.insertAdjacentHTML("beforeend", icon("chevron-right"));
  } else {
    let head =
      browsing === "groups"
        ? "Muscle groups"
        : browsing === "structures"
          ? "All structures"
          : listTitle(browsing) || browsing;
    const listBody = anatomyList(browsing)?.[0];
    const contextKey = listBody && {body:"Skeleton"}[referenceBody(listBody.system)];
    const canShowContext = contextKey && browsing !== "Skeleton";
    menu.innerHTML = `<div class="heading">${btn(
      "back",
      "arrow-left",
      head,
      "back",
    )}</div><div class="scroll">${
      browsing === "groups"
        ? groupNames.map((g, i) => btn("group-" + i, "", g, "entry")).join("")
        : browsing === "structures"
          ? systems
              .map((sys) => btn("list-" + sys, "", listTitle(sys) + " · " + bySystem[sys].length, "entry"))
              .join("") + btn("list-Text only", "book-open", "Text only · " + references.length, "entry")
          : browsing === "Text only"
            ? references.map((_, i) => articleRow(i)).join("")
            : `<div class="system-note"><p>${pelvicLists[browsing]?.[1] ?? library[browsing][2]}</p>
                ${browsing === "Membranes" ? '<a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/4-1-types-of-tissues" rel="noopener noreferrer" target="_blank">Read about serous membranes</a>' : ""}
                ${browsing === "Skin" ? "<p>The smooth surface uses the registered BodyParts3D 4.0 FJ2810 model (DBCLS, CC BY 4.0). Show boundaries to see individual regions. Choose hair or nails below to inspect separately, then Show full body to return.</p>" : ""}
                <div class="glossary-actions">${btn("showListed","","Show all")}${btn("hideListed","","Hide all")}${btn("focusListed","","Focus selected")}${canShowContext ? btn("bodyContext","","View with skeleton") : ""}${btn("solo-"+browsing,"","Only This System")}${browsing === "Skin" ? btn("skinRegions","",atlas.skinRegions?"Hide skin boundaries":"Show skin boundaries") : ""}</div>
                <label for="glossary-filter">Find a part in ${esc(head)}</label><input id="glossary-filter" type="text" inputmode="search" value="${esc(partsQuery)}">
                <p id="glossary-count" role="status"></p></div><div id="glossary-results"></div>`
    }</div>`;
    const filter = $("glossary-filter");
    if (filter) {
      filter.oninput = () => { partsQuery = filter.value; updateGlossary(); };
      if (restoreFilter !== false && restoreFilter != null) {
        filter.focus({preventScroll:true});
        filter.setSelectionRange(restoreFilter,restoreFilter);
      }
      updateGlossary();
    }
  }
}
function resultRow(a, shown) {
  const scope = ["Hair","Nail unit"].includes(a.kind) ? "Separate detail" : shown == null ? "" : shown ? "Visible" : "Hidden";
  const kind = shown != null && a.id==="HRA-bladder" ? "Urinary organ / pelvic context" : a.kind;
  return `<button class="entry result" data-act="find-${a.index}"><b style="background:${color[a.system]}"></b><span>${esc(a.name)}<small>${[a.side,kind,scope].filter(Boolean).join(" · ")}</small></span></button>`;
}
function articleRow(i) {
  const [name, g] = references[i];
  return `<button class="entry result" data-act="article-${i}">${icon("book-open")}<span>${esc(name)}<small>Text only · ${esc(g)}</small></span></button>`;
}
let lookup,
  results = [],
  shown = 0;
function appendResults() {
  const list = $("result-list");
  const more = list.querySelector('[data-act="moreResults"]');
  const hadFocus = more && document.activeElement === more;
  more?.remove();
  const start = shown;
  const rows = results.slice(shown, shown + 32);
  shown += rows.length;
  list.insertAdjacentHTML(
    "beforeend",
    rows
      .map((id) => {
        const [type, i] = id.split("-");
        if (type === "group") return btn(id, "biceps-flexed", esc(groupNames[i]), "entry");
        return type === "article" ? articleRow(i) : resultRow(items[i]);
      })
      .join("") +
      (shown < results.length
        ? btn("moreResults", "", "Show more · " + (results.length - shown) + " left", "entry more-results")
        : ""),
  );
  if (hadFocus) list.children[start]?.focus();
}
function search() {
  const q = $("search").value.trim();
  $("results").hidden = !q;
  $("systems").hidden = $("browse").hidden = !!q;
  document.querySelector(".search kbd").hidden = !!q;
  document.querySelector('[data-act="clear"]').hidden = !q;
  const list = $("result-list");
  list.replaceChildren();
  list.scrollTop = 0;
  shown = 0;
  const match = lookup(q);
  results = match.ids;
  const term = q.toLowerCase().replace(/ system$/, "");
  const shortcut =
    {
      lung: "Respiratory",
      lungs: "Respiratory",
      uterus: "Female",
      female: "Female",
      male: "man",
      man: "man",
      "male body": "man",
      woman: "Female",
      "female body": "Female",
      ovaries: "Female",
      brain: "brain",
      "deep": "deepBrain", "deep structures":"deepBrain", "deep brain":"deepBrain", "deep brain structures":"deepBrain", "brain & csf":"Neural",
      nerves:"Nerves",
      skin: "Skin",
      tendon: "Tendons",
      ligament: "Ligaments",
      "connective tissue": "connective",
      integumentary: "Skin",
      venous: "Veins",
      arterial: "Arteries",
      nervous: "neuro",
      urogenital: "urogenital",
      organs: "organs",
      bowel: "Digestive",
      cardiovascular: "circulation",
      renal: "Urinary",
    }[term] || systems.find((k) => library[k][0].toLowerCase() === term);
  const matches = term.length < 2 || (results.length && ["female","male"].some(model=>model.startsWith(term))) ? [] : [...systems,...Object.keys(views)].filter(k=>{
    const label=(library[k]||views[k])[0].toLowerCase();
    return k!==shortcut && (label.startsWith(term) || label.split(" · ").some(n=>n.startsWith(term)));
  }).slice(0,shortcut ? 0 : 2);
  for(const k of matches) list.insertAdjacentHTML("beforeend",btn("solo-"+k,"layers","View "+esc((library[k]||views[k])[0]),"wide shortcut"));
  if (typeof shortcut === "string" && q)
    list.insertAdjacentHTML(
      "afterbegin",
      btn("solo-" + shortcut, "layers", shortcut==="deepBrain"?"View deep brain structures":"View " + (library[shortcut] || views[shortcut])[0], "wide shortcut"),
    );
  $("result-summary").textContent = !q
    ? ""
    : match.suggested
      ? "Similar spellings · choose a match"
      : results.length
        ? results.length + " result" + (results.length === 1 ? "" : "s")
        : matches.length || typeof shortcut === "string"
          ? "Body system"
          : "No matches. Try a shorter name.";
  list.dataset.suggested = String(match.suggested);
  if (results.length) appendResults();
}
function groupBody(g, a) {
  const list = members(g);
  return `<h4>${esc(g)}</h4><p>${groups[g]}</p>${btn("group-" + groupNames.indexOf(g), "focus", "Isolate group", "wide")}
 <div class="eyebrow">Members · ${list.length}</div>${list.sort(byName).map(resultRow).join("")}`;
}
const overview = {
  Bone: "Forms part of the skeleton. Use Focus to examine its surfaces and Isolate to see its shape from all sides.",
  Cartilage: "Flexible supporting tissue associated with the skeleton.",
  Artery: "Part of the arterial circulation, which carries blood away from the heart.",
  Vein: "Part of the venous circulation, which returns blood toward the heart.",
  Tooth: "A mineralized structure of the dental arch.",
  "Nervous tissue": "Part of the nervous system. Isolate it to examine its form and course.",
};
const nerveLinks = new Map();
function connectNerves() {
  // Match only explicitly named, same-side structures. Keep the more specific
  // branch when both the branch and its parent appear in the same phrase.
  const nerves = bySystem.Nerves.map((n) => ({ n, key: n.name.toLowerCase() }));
  for (const a of bySystem.Muscles) {
    if (a.kind !== "Muscle") continue;
    const note = (anatomyDetails(a.name) || anatomyDetails(a.whole))?.[3]?.toLowerCase();
    if (!note) continue;
    const found = nerves.filter(({ n, key }) => n.side === a.side && note.includes(key));
    const matches = found
      .filter((part) => !found.some((other) => other !== part && other.key.includes(part.key)))
      .map((part) => part.n);
    if (!matches.length) continue;
    nerveLinks.set(a, matches);
    for (const nerve of matches) {
      if (!nerveLinks.has(nerve)) nerveLinks.set(nerve, []);
      nerveLinks.get(nerve).push(a);
    }
  }
}
let otherTab;
function inspect(tabOnly = false) {
  if (!tabOnly) otherTab = null;
  const arr = selected(),
    a = arr[0],
    panel = $("inspector");
  panel.hidden = !a && !s.group && !pose;
  if (pose) {
    panel.innerHTML = motionSummary();
    return;
  }
  if (panel.hidden) return;
  const close = btn("close", "x", "", "", "Close inspector");
  if (s.group) {
    const m = targetParts();
    panel.innerHTML = `<div class="heading"><span class="eyebrow">${
      s.group === "Connective tissue" ? "Study group" : "Muscle group"
    }</span>${close}</div><section><h2>${s.group}</h2><p>${groups[s.group]}</p><div class="group-actions">${btn(
      "hide",
      "eye-off",
      "Hide",
    )}${s.iso.length ? "" : btn("isolate", "focus", "Isolate")}</div><div class="eyebrow">Members · ${m.length}</div>${m
      .sort(byName)
      .map(resultRow)
      .join("")}${references.map(([, g], i) => (g === s.group ? articleRow(i) : "")).join("")}</section>`;
    return;
  }
  const all = arr.length > 1,
    name = all ? a.whole : a.name;
  const parts = peers(a),
    specific = a.kind === "Muscle" && anatomyDetails(name),
    fact = specific || anatomyDetails(a.whole),
    g = a.group;
  const ids = actionIndexes(arr);
  let content = "";
  if (s.tab === "Group" && g) {
    content =
      groupBody(g, a) +
      (a.extra || []).map((v) => btn("group-" + groupNames.indexOf(v), "biceps-flexed", v, "entry")).join("");
  } else {
    content = `<h5>${a.kind === "Muscle" ? "Action" : "Overview"}</h5><p>${specific?.[0] || (all ? arr.map((x) => x.action).join(" ") : a.action) || (a.kind === "Bone" && boneNote(a.name)) || study(a) || overview[a.kind]}</p>`;
    if(neuroGroup(a)==="Brain") content=btn("openbrain","layers","Open Brain Atlas","wide")+content;
    if (a.approx)
      content += '<p class="fine">The boundary between adjacent bowel regions is approximate.</p>';
    const related = comparison(a);
    if (related && items.filter(related[1]).length > 1)
      content += btn("related", "layers", "Study · " + esc(related[0]), "wide");
    if (a.parentId || a.tendon)
      content += btn(
        "pair-" + (a.parentId ? a.muscle.index : a.tendon.index),
        "layers",
        a.parentId ? "View with muscle" : all ? "Study tendinous portions" : "Study tendinous portion",
        "wide",
      );
    if (a.name === "Liver") content += btn("solo-Hepatic", "layers", "View eight liver segments", "wide");
    if (a.system === "Hepatic")
      content += btn("solo-Digestive", "layers", "Return to digestive system", "wide");
    if (!["Muscles", "Skeleton"].includes(a.system)) {
      content += `<h5>${library[a.system][0]}</h5><p>${library[a.system][2]}</p>${btn("solo-" + a.system, "layers", "View system", "wide")}`;
      if (reference(a))
        content += `<a class="reading" target="_blank" rel="noreferrer" href="${reference(a)}">Study reference ${icon("arrow-up-right")}</a>`;
    }
    if (a.kind === "Muscle") {
      content += ids.length
        ? `<div class="other-actions demo-list">${ids.map((i) => btn("play-" + i, "play", motions[i][0])).join("")}</div>`
        : '<p class="fine">The demo highlights this tissue. No joint animation is available for this action.</p>';
    }
    if (fact && !specific)
      content += `<h5>Whole muscle attachments and nerve supply</h5><p>${esc(a.whole)}</p>`;
    if (fact)
      content += ["Origin", "Insertion", "Innervation"]
        .map((k, i) => `<h5>${k}</h5><p>${fact[i + 1]}</p>`)
        .join("");
    if (a.kind === "Muscle") {
      const nerves = [...new Set(arr.flatMap((part) => nerveLinks.get(part) || []))];
      if (nerves.length) {
        content += `<div class="nerveLinks">${nerves
          .map((n) => btn("compare-" + n.index, "layers", "View with " + esc(n.name), "wide"))
          .join("")}</div>`;
      }
    } else if (a.system === "Nerves" && nerveLinks.has(a)) {
      content += "<h5>Muscle notes mentioning this nerve</h5>" + nerveLinks.get(a).map(resultRow).join("");
    }
    if (parts.length > 1)
      content += `<h5>Muscle parts</h5><div class="parts">${btn(
        "whole",
        "",
        "Whole",
        all ? "tint" : "",
      )}${parts
        .map((b) => btn("part-" + b.index, "", b.part, !all && a === b ? "tint" : ""))
        .join("")}</div>`;
    if (a.link)
      content += `<a class="reading" target="_blank" rel="noreferrer" href="${esc(a.link)}">Further reading ${icon("arrow-up-right")}</a>`;
  }
  if (tabOnly) return content;
  const movement = motionIndex();
  panel.innerHTML = `<div class="heading"><span class="badge" style="--c:${color[a.system]}">${a.kind}</span>${close}</div>
 <div class="identity"><h2>${esc(name)}</h2>${(all ? a.wholeLatin : a.latin) ? `<i>${esc(all ? a.wholeLatin : a.latin)}</i>` : ""}
 <div class="meta">${[a.side, a.region].filter(Boolean).join(" <b>·</b> ")}<span hidden id="mesh-detail" title="Full-resolution surface"> · HD</span></div></div>
 <div class="actions">${actionButton("hide", "eye-off", "Hide")}${sameIsolation(selected())?"":actionButton("isolate", "focus", "Isolate")}${actionButton("focus", "locate-fixed", "Focus")}</div>
 ${g ? `<div class="tabs">${["Overview", "Group"].map((v) => btn(v, "", v === "Group" ? "Group function" : v, v === s.tab ? "chosen" : "")).join("")}</div>` : ""}
 <section>${content}</section>
 ${movement !== null ? `<footer>${btn("play-" + movement, "play", "Muscle demo", "primary")}</footer>` : ""}`;
  if (phoneBuild && movement !== null)
    panel
      .querySelector(".actions")
      .insertAdjacentHTML(
        "beforeend",
        btn(
          "play-" + movement,
          "play",
          "Demo",
          "primary compact-play",
          movement < 0 ? "Demo · View muscle activation" : "Demo · " + motions[movement][0],
        ),
      );
}
function render() {
  if (
    !pose &&
    !s.levels.Nerves &&
    selected().some((a) => a.system === "Nerves" && !level(a, s.levels) && !includedPath(a))
  )
    s.selected = [];
  renderLayers();
  inspect();
  $("inspector").scrollTop = 0;
  const test = (name, value) =>
    document.querySelector('[data-act="' + name + '"]').classList.toggle("active", value);
  test("explore", !pose);
  test("motion", !!pose);
  const motionButton = document.querySelector('[data-act="motion"]');
  motionButton.setAttribute("aria-pressed", String(Boolean(pose)));
  const needsMuscle = !pose && motionIndex() === null;
  motionButton.toggleAttribute("data-pick-muscle", needsMuscle);
  motionButton.title = needsMuscle ? "Choose a muscle to watch it work" : "Watch the selected muscle work";
  document.body.dataset.motion = pose?.name || "";
  document.body.dataset.side = pose ? side : "";
  document.body.dataset.hiddenCount = String(s.hidden.length);
  document.body.dataset.isolatedCount = String(s.iso.length);
  const targets = targetParts();
  document.body.dataset.selection = targets.map((a) => a.id).join("|");
  commit();
  updateHistory();
  $("restore").innerHTML =
    (!pose && s.iso.length ? btn("uniso", "layers", "Show full body", "glass") : "") +
    (!pose && !s.iso.length && tool==="isolate" ? btn("tool-select","x","Tap a part to isolate · Cancel","glass"):"") +
    (!pose && !s.iso.length && tool!=="isolate" && s.hidden.length
      ? btn("showHidden", "eye", "Restore hidden (" + s.hidden.length + ")", "glass")
      : "");
  $("dock").classList.toggle("player", !!pose);
  $("dock").innerHTML = pose
    ? player()
    : [
        ["select", "mouse-pointer-2", "Select"],
        targets.length
          ? ["hide", "eye-off", "Hide now"]
          : ["hideMode", tool === "hide" ? "check" : "eye-off", tool === "hide" ? "Done" : "Hide mode"],
        ...((s.iso.length && (!targets.length || sameIsolation(targets))) || tool==="isolate" ? [] : [["isolate", "focus", "Isolate"]]),
        ["labels", "tag", "Labels"],
      ]
        .map(([key, sym, name]) =>
          btn(
            "tool-" + key,
            sym,
            name,
            (key === "labels" ? labels : key === "hideMode" ? tool === "hide" : key === tool) ? "active" : "",
          ),
        )
        .join("");
  document.body.classList.toggle("moving", !!pose);
  document.body.classList.toggle("detail", !$("inspector").hidden);
  updateView();
}

function startMotion(index = motionIndex(), autoplay = true, requestedSide) {
  if (document.body.classList.contains("calm")) autoplay = false;
  hub?.stop();
  if (index === null) {
    notify("Select a muscle or muscle group to play its action");
    return;
  }
  if (!pose) {
    beforePose = snapshot();
    poseTargets = targetParts();
    poseGroup = s.group;
    poseTitle = poseGroup || (poseTargets.length > 1 ? poseTargets[0].whole : poseTargets[0].name);
    side = poseTargets[0]?.side && !poseGroup ? poseTargets[0].side : lastSide;
  }
  side = requestedSide || side;
  move = index;
  pose = makePose(index, side, items, poseTargets, poseGroup);
  if (wholeBody) extendPose();
  pose.focus = pose.active.filter((a) => poseTargets.some((t) => t.name === a.name));
  if (!pose.active.length) {
    exitMotion();
    notify("No matching action for this side");
    return;
  }
  progress = phase = 0;
  playing = autoplay;
  lastFrame = performance.now();
  s = defaultState();
  const original = beforePose.data;
  s.hidden = original.hidden.filter((i) => !pose.active.some((a) => a.index === i));
  s.levels.Skeleton = wholeBody ? 100 : pose.joint === "study" ? 0 : original.levels.Skeleton;
  s.levels.Muscles = original.levels.Muscles || 100;
  if (
    !wholeBody &&
    original.iso.length &&
    !poseGroup &&
    original.iso.every((i) => original.selected.includes(i))
  ) {
    const focused = pose.active.filter((a) => poseTargets.some((t) => t.name === a.name));
    if (focused.length) s.iso = indices(focused);
  }
  closePanels();
  $("notice").hidden = true;
  render();
  atlas.resize();
  frameMotion();
}
function extendPose() {
  const subset = new Set(pose.list),
    weight = pose.weight,
    joint = pose.joint;
  pose.list = items.filter((a) => ["Muscles", "Skeleton"].includes(a.system));
  pose.weight = (a) => {
    if (subset.has(a)) return weight(a);
    if (joint === "trunk" && a.region === "Upper limb") return 1;
    if (joint === "scapula" && a.side === side && a.region === "Upper limb") return 1;
    return 0;
  };
}
function frameMotion() {
  if (wholeBody) {
    const [w, h] = atlas.size();
    const dir = pose.orient || 0;
    atlas.cameraView([0, h < 420 ? 0.70 : 0.82, 0], Math.max(h < 420 ? 2.62 : h < 530 ? 2.46 : 2.1, (1.96 * h) / w), dir);
    if (dir === 2 || dir === 3) atlas.oblique(dir === 2 ? 0.36 : -0.36, 0.03);
    return;
  }
  if (pose.joint === "study") {
    atlas.fit(pose.list, 0);
    return;
  }
  const [w, h] = atlas.size();
  const center = [...pose.center];
  const compact = phoneBuild && h < 600;
  const padding = compact ? Math.max(1.05, h / Math.max(h - 62, h * 0.75)) : 1;
  const height = pose.height * Math.max(padding, (0.98 * h) / w);
  if (compact) center[1] -= height * 0.046;
  atlas.cameraView(center, height, pose.orient);
}
function exitMotion() {
  if (!pose) return;
  playing = false;
  wholeBody = false;
  pose = null;
  s = beforePose.data;
  Object.assign(nerves,beforePose.overlay);
  atlas.restore(beforePose.camera);
  render();
}
function motionSummary() {
  const choices = actionIndexes(poseTargets);
  const focus = pose.active.filter((a) => poseTargets.some((t) => a.name === t.name));
  const names = [...new Set(pose.active.map((a) => a.name))];
  const bilateral =
    !pose.twist && pose.active.some((a) => a.side === "Left") && pose.active.some((a) => a.side === "Right");
  const canFlip = !bilateral && pose.active.some((a) => a.side);
  const shownSide = bilateral ? "Both sides" : canFlip ? side : "Midline";
  const flip = canFlip
    ? btn(
        "side-" + (side === "Right" ? "Left" : "Right"),
        "rotate-3d",
        side,
        "switch-side",
        side + " · Switch side",
      )
    : `<small>${shownSide}</small>`;
  const switcher =
    choices.length > 1 && move >= 0
      ? `<select id="motion-choice" aria-label="Movement for this selection">${choices.map((i) => `<option ${i === move ? "selected" : ""} value="${i}">${motions[i][0]}</option>`).join("")}</select>`
      : `<strong>${pose.name}</strong>`;
  const note = pose.joint === "study" ? (poseGroup ? groups[poseGroup] : poseTargets[0].action) : pose.note;
  return `<div class="heading"><span class="badge" style="--c:var(--mint)">${pose.joint === "study" ? "Activation study" : "Muscle demo"}</span>${btn("explore", "x", "", "", "Return to selection")}</div>
 <div class="identity"><h2>${esc(poseTitle)}</h2><div class="motion-scope"><div class="now-playing">${switcher}${flip}</div>${btn("scope", "", wholeBody ? "Close-up" : "Full body")}</div></div>
 <section>${pose.twist ? `<p class="turn-note">${pose.joint === "neck" ? "Face" : "Chest"} turns ${(side === "Right") !== pose.opposite ? "right" : "left"}.</p>` : ""}<p>${note}</p>
 ${pose.joint === "study" ? `<p class="fine">${pose.note}</p>` : btn("drivers", "focus", s.iso.length ? "Show in context" : "Isolate contributors", "wide")}
 ${pose.joint === "study" ? "" : "<h5>Contributors shown</h5>" + names.map((name) => `<div class="contrib ${focus.some((a) => a.name === name) ? "target" : ""}">${esc(name)}</div>`).join("")}
 <p class="fine">Illustrative study. Choose Explore to return to your selection.</p></section>`;
}
function readout() {
  const t = pose.reverse ? 1 - progress : progress;
  return pose.degrees ? Math.round(t * pose.degrees) + "°" : Math.round(progress * 100) + "%";
}
function player() {
  return `${btn(
    "toggle",
    playing ? "pause" : "play",
    "",
    "primary",
    playing ? "Pause" : "Play",
  )}<input id="time" type="range" min="0" max="1000" value="${progress * 1000}" aria-label="Movement phase"><strong id="degrees">${readout()}</strong><select aria-label="Playback speed" id="speed">${[
    0.25, 0.5, 1, 1.5, 2,
  ]
    .map((x) => `<option value="${x}" ${x === speed ? "selected" : ""}>${x}×</option>`)
    .join("")}</select>${btn("rewind", "rotate-ccw", "", "", "Rewind")}`;
}
function updatePlayer() {
  $("time").value = progress * 1000;
  const t = pose.reverse ? 1 - progress : progress;
  const degrees = readout();
  if ($("degrees").textContent !== degrees) $("degrees").textContent = degrees;
  atlas.poseAt(t);
}
function toggle(play) {
  if (playing === play) return;
  playing = play;
  lastFrame = performance.now();
  requestDraw();
  const b = document.querySelector('[data-act="toggle"]');
  b.innerHTML = icon(play ? "pause" : "play");
  b.title = b.ariaLabel = play ? "Pause" : "Play";
}
function frame(t) {
  pendingFrame = 0;
  const animating = lab?.tick(t);
  if (pose && playing) {
    phase = (phase + Math.min(.2, Math.max(0,(t-lastFrame)*.001))*speed/pose.duration)%1;
    progress = motionProgress(pose, phase);
    updatePlayer();
  }
  lastFrame = t;
  atlas.draw(t, animating || playing);
  if (playing) requestDraw();
}
function act(key) {
  $("notice").hidden = true;
  if(key==="undoContext")key="undo";
  const [op, arg] = key.split("-"),
    a = selected()[0];
  if(op==="openbrain"){document.dispatchEvent(new CustomEvent("strata-brain",{detail:neuroGroup(a||{})==="Brain"?a:null}));return}
  if (op === "motion" && !pose && motionIndex() === null) {
    chooseMuscle(items, selected()[0], lastSide, peers, (part, whole) => {
      if (lab.mode) lab.close();
      hub?.stop();
      selectParts(whole ? peers(part) : [part]);
      startMotion();
    });
    return;
  }
  if (op === "pose" || op === "actions") {
    hub?.stop();
    if (pose) exitMotion();
    closePanels();
    lab.open(op);
    return;
  }
  if (lab.mode) {
    if (op === "fit") {
      lab.fit();
      return;
    }
    if (op === "reset") {
      if (lab.mode === "pose") lab.command("resetPose");
      else lab.command("do-" + document.body.dataset.activity);
      return;
    }
    if (!["in", "out", "screen", "help", "closeHelp"].includes(op)) {
      lab.close();
      render();
    }
  } else if (op === "explore" || op === "motion") lab.close();
  switch (op) {
    case "scope": {
      if (!pose) return;
      const oldProgress = progress,
        oldPhase = phase;
      wholeBody = !wholeBody;
      startMotion(move, playing, side);
      progress = oldProgress;
      phase = oldPhase;
      updatePlayer();
      break;
    }
    case "explore":
      exitMotion();
      break;
    case "motion":
      if (!pose) startMotion();
      break;
    case "play":
      startMotion(Number(key.slice(5)), true);
      break;
    case "side":
      side = arg;
      lastSide = side;
      startMotion(move, playing, side);
      break;
    case "toggle":
      toggle(!playing);
      break;
    case "rewind":
      toggle(false);
      phase = progress = 0;
      updatePlayer();
      break;
    case "drivers":
      s.iso = s.iso.length ? [] : indices(pose.active);
      s.levels.Muscles = 100;
      render();
      break;
    case "undo":
      if (pose) exitMotion();
      else history(true);
      break;
    case "redo":
      history(false);
      break;
    case "menu":
      if (document.body.classList.contains("menu")) {
        closePanels();
        $("mobile-menu").focus({preventScroll:true});
      } else {
        browsing = "";
        clearSearch();
        renderLayers();
        document.body.classList.add("menu");
        $("systems").scrollTop=0;
        $("done").focus({preventScroll:true});
      }
      break;
    case "article": {
      const [name, g, note] = references[+arg];
      $("article").innerHTML =
        `<div class="eyebrow">Text only · Muscle</div><h2>${name}</h2><h5>Action</h5><p>${note}</p><h5>${g}</h5><p>${
          groups[g] || referenceGroups[g]
        }</p><p class="fine">No independent 3D surface is available in this model.</p>`;
      $("reading").showModal();
      break;
    }
    case "dismiss":
      $("reading").close();
      break;
    case "startGuide":
      $("help").close();
      if (lab.mode) lab.close();
      if (pose) exitMotion();
      if (arg === "explore" || arg === "motion") {
        reset(true);
        if (arg === "motion") startMotion();
        else notify("Hide the biceps to reveal brachialis. Undo brings it back.");
        return;
      }
      if (arg === "find") {
        document.body.classList.add("menu");
        $("search").focus();
        return;
      }
      if (arg === "arm" || arg === "side") {
        lab.open("pose").then(() => {
          if (lab.mode === "pose") {
            lab.command(arg === "arm" ? "Rotate" : "Side");
            if (arg === "arm") lab.command("bendElbow");
          }
        });
      } else act("actions");
      return;
    case "help":
      explainCoverage();
      $("help").showModal();
      $("help").scrollTop = 0;
      break;
    case "closeHelp":
      $("help").close();
      break;

    case "in":
      atlas.zoom(1.24);
      break;
    case "out":
      atlas.zoom(1 / 1.24);
      break;
    case "allSystems":
      solo("allMain");break;
    case "defaultSystems":
      reset();break;
    case "fitLayers":
    case "fit":
      if (pose) frameMotion();
      else {
        closeOptions();
        document.body.classList.remove("menu");
        atlas.resize();
        if(document.body.dataset.lesson){atlas.fitScreen();break;}
        commit();
        const before=snapshot();
        const fit=atlas.fitScreen(true);
        if(!fit)notify("Nothing to fit. Show a layer or restore hidden anatomy.");
        else if(fit!=="centered")rememberView(before,"fit");
      }
      break;
    case "reset":
      $("reset-dialog").showModal();
      break;
    case "close":
      s.selected = [];
      s.group = "";
      render();
      break;
    case "clear":
      clearSearch();
      break;
    case "showListed":
    case "hideListed":
      setListed(op === "showListed");
      break;
    case "skinRegions":
      atlas.setSkinRegions(!atlas.skinRegions);
      closePanels();
      render();
      notify(atlas.skinRegions ? "Individual skin boundaries shown" : "Smooth skin surface shown where all regions are visible");
      break;
    case "bodyContext": {
      const part = anatomyList(browsing)?.[0];
      if (!part) break;
      const body = referenceBody(part.system);
      if (body !== "body") break;
      const key=browsing;
      if(!systems.includes(key))break;
      record("show system with skeleton");
      if(pose)exitMotion();
      s=defaultState();
      for(const k of systems)s.levels[k]=k===key?100:k==="Skeleton"?16:0;
      browsing="";tool="select";nerves.on=false;
      closePanels();
      render();
      atlas.resize();
      atlas.fitScreen(true);
      break;
    }
    case "focusListed": {
      const part = selected().find(a => anatomyList(browsing)?.includes(a));
      if (part) {
        closePanels();
        atlas.resize();
        atlas.fit([part]);
      }
      break;
    }
    case "sliders":
      sliders = !sliders;
      render();
      break;
    case "layer": {
      const restore = document.activeElement?.dataset.act===key;
      layer(arg);
      if (restore) $("systems").querySelector('[data-act="'+key+'"]')?.focus({preventScroll:true});
      break;
    }
    case "solo":
      if ($("help").open) $("help").close();
      solo(arg);
      break;
    case "pair": {
      if (!a) return;
      const b = items[+arg];
      record("isolate pair");
      const pair = a.parentId ? [a, b] : selected().flatMap((m) => (m.tendon ? [m, m.tendon] : [m]));
      s.selected = [(a.parentId ? a : b).index];
      isolate(pair, false);
      break;
    }
    case "related": {
      if (!a) return;
      const related = comparison(a);
      if (!related) return;
      const list = items.filter(related[1]);
      record("isolate related");
      if (!list.includes(a)) s.selected = [];
      isolate(list, false);
      notify(related[0] + " · " + list.length + " pieces");
      break;
    }
    case "retry":
      updateView();
      break;
    case "groups":
    case "structures":
      browsing = op;
      $("left").scrollTop = 0;
      render();
      break;
    case "back":
      partsQuery = "";
      browsing = systems.includes(browsing) || pelvicLists[browsing] || browsing === "Text only" ? "structures" : "";
      $("left").scrollTop = 0;
      render();
      break;
    case "list":
      browsing = arg;
      partsQuery = "";
      $("left").scrollTop = 0;
      render();
      $("browse").querySelector(".heading button")?.focus({preventScroll:true});
      break;
    case "group":
      openGroup(groupNames[+arg]);
      break;
    case "compare": {
      const nerve = items[+arg];
      if (!nerve || !selected().some((part) => nerveLinks.get(part)?.includes(nerve))) break;
      tool = "select";
      isolate([...selected(), nerve]);
      notify("Gold shows the nerve through the muscle");
      break;
    }
    case "moreResults":
      appendResults();
      break;
    case "find":
      selectParts([items[+arg]], true);
      break;
    case "part":
      selectParts([items[+arg]]);
      break;
    case "whole":
      if (a) selectParts(peers(a));
      break;
    case "hide":
    case "isolate":
    case "focus":
      dissection(op);
      break;
    case "tool":
      if (arg === "hideMode") toggleHideMode();
      else if (arg === "hide" || arg === "isolate") dissection(arg);
      else {
        if (arg === "labels") labels = !labels;
        else tool = arg;
        render();
      }
      break;
    case "uniso":
      showBody();
      break;
    case "showHidden":
      if (!s.hidden.length || s.iso.length)return;
      record("restore hidden");
      for (const i of s.hidden)
        if (!(nerves.on && items[i].system === "Nerves"))
          if (!level(items[i], s.levels)) s.levels[items[i].system] = 100;
      s.hidden = [];
      s.iso = [];
      s.group = "";
      $("notice").hidden = true;
      render();
      break;
    case "Overview":
    case "Group": {
      if (s.tab === op) break;
      s.tab = op;
      const panel = $("inspector"),
        current = panel.querySelector("section");
      if (!otherTab) {
        otherTab = document.createElement("section");
        otherTab.innerHTML = inspect(true);
      }
      current.replaceWith(otherTab);
      otherTab = current;
      // A detached section returns at its start. Only the phone panel can retain its own scroll.
      if (phoneBuild && document.body.classList.contains("expanded"))
        requestAnimationFrame(() => {
          if (panel.contains(current) === false) panel.scrollTop = 0;
        });
      for (const b of panel.querySelectorAll(".tabs button"))
        b.classList.toggle("chosen", b.dataset.act === op);
      break;
    }
  }
}
let rangeEdit=null;
function events() {
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.matches("nav button.active, #movement-menu button.active")) {
      if (!lab.mode) lab.close(); // Cancel a pending studio load without leaving the current mode.
      return;
    }
    act(b.dataset.act);
  });
  $("search").oninput = search;
  $("search").parentElement.onclick = (e) => {
    if (!e.target.closest("button, input")) $("search").focus();
  };
  if (phoneBuild)
    window.addEventListener("orientationchange", () =>
      setTimeout(() => {
        atlas.resize();
        if (lab.mode) lab.fit();
        else if (pose) frameMotion();
      }, 300),
    );
  const list = $("view-list"), picker = $("choose-views");
  picker.textContent = "Camera angles";
  $("extra-tools").prepend(picker);
  $("camera-title").textContent = "Camera angles";
  const frontButton = $("face-front");
  frontButton.lastChild.textContent = "Reset to front";
  frontButton.setAttribute("aria-label","Reset to front, fit visible anatomy");
  $("nerve-percent").textContent = restingPathOpacity + "%";
  $("nerve-opacity").value = restingPathOpacity;
  const focusAngles = () => ($("more-tools").offsetWidth ? $("more-tools") : picker).focus({preventScroll:true});
  list.addEventListener("close",() => {
    if (!$("reset-dialog").open) focusAngles();
  });

  const angles = [["Front","Anterior"],["Back","Posterior"],["Right side","Right lateral"],["Left side","Left lateral"],["From above","Superior"],["From below","Inferior"]];
  function setDirection(i) {
    if (list.open) list.close();
    if (!pose && !lab.mode && !visible(true).length) return notify("Nothing visible. Open Systems or restore hidden anatomy.");
    atlas.angle(i);
    if (pose || lab.mode) return;
    closeOptions();
    atlas.resize();
    if (!atlas.fitScreen()) notify("Nothing visible. Open Systems or restore hidden anatomy.");
    else $("notice").hidden = true;
  }
  for (const [i,[plain,clinical]] of angles.entries()) {
    const b = document.createElement("button");
    b.innerHTML = "<strong>" + plain + "</strong><small>" + clinical + "</small>";
    b.onclick = () => setDirection(i);
    $("camera-grid").append(b);
  }
  $("reset-dialog").addEventListener("cancel",()=>picker.focus({preventScroll:true}));
  $("face-front").onclick = () => {
    if (lab.mode) return lab.front();
    if(pose||document.body.dataset.lesson)return setDirection(0);
    commit();
    closeOptions();
    atlas.resize();
    const previous=snapshot();
    const reset=atlas.fitScreen(true,true);
    if(!reset)return notify("Nothing visible. Open Systems or restore hidden anatomy.");
    if(reset==="centered")return notify("Already centered from the front");
    rememberView(previous,"view reset");
    notify("Front view · fitted to visible anatomy");
  };
  picker.onclick = () => {
    const current = Number(picker.dataset.direction);
    $("camera-status").textContent = "Current angle · " + (angles[current]?.[0] || "Custom");
    for (const [i,b] of [...$("camera-grid").children].entries()) b.setAttribute("aria-pressed",String(i===current));
    $("reset-atlas").hidden = $("fit-hint").hidden = !!(lab.mode || pose || document.body.dataset.lesson);
    list.showModal(); list.scrollTop = 0;
  };
  $("views-close").onclick = () => list.close();
  $("reset-atlas").onclick = () => { list.close(); act("reset"); };
  $("reset-cancel").onclick = () => { $("reset-dialog").close(); picker.click(); };
  $("reset-confirm").onclick = () => { $("reset-dialog").close();reset(); focusAngles();notify("Anatomy and layers reset"); };
  for (const dialog of [list,$("reset-dialog")]) dialog.addEventListener("click",e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  document.addEventListener("change", (e) => {
    if (e.target.id === "jump" && e.target.value) {
      const k = e.target.value;
      e.target.value = "";
      if (systems.includes(k) || Object.hasOwn(views,k)) solo(k);
      else act(k);
      return;
    }
    if (e.target.id === "motion-choice" && pose) startMotion(+e.target.value, playing, side);
    if (e.target.id === "speed") speed = +e.target.value;
    if (e.target.dataset.layer) {
      rangeEdit=null;
      panelKey = "";
      render();
    }
  });

  document.addEventListener("input", (e) => {
    const input = e.target;
    if (input.id === "time") {
      toggle(false);
      progress = input.value / 1000;
      phase = motionPhase(pose, progress);
      updatePlayer();
    }
    if (input.dataset.layer) {
      const sys = input.dataset.layer;
      if (!pose && +input.value === 0 && lastLayer(sys)) {
        input.value = s.levels[sys];
        layerWarning(sys, "Keep one layer visible. Turn on another system first.", input);
        return;
      }
      if(!pose&&rangeEdit!==input&&+input.value!==s.levels[sys]){
        record("layer change");
        rangeEdit=input;
        if(s.iso.length)leaveIsolation();
      }
      if (
        pose &&
        +input.value === 0 &&
        !pose.list.some(
          (a) => a.system !== sys && s.levels[a.system] && (!s.iso.length || s.iso.includes(a.index)),
        )
      )
        input.value = 1;

      if (!pose && +input.value === 0) {
        if (selected().some((a) => a.system === sys)) s.selected = [];
        if (s.iso.some((i) => items[i].system === sys)) {
          s.iso = [];
          s.group = "";
        }
      }
      if (pose && !["Skeleton", "Muscles"].includes(input.dataset.layer)) exitMotion();
      if (+input.value > 0 && referenceBody(sys) !== activeBody()) {
        s = defaultState();
        systems.forEach((k) => (s.levels[k] = 0));
        nerves.on = false;
      }
      if (+input.value > 0 && sys === "Hepatic") s.levels.Digestive = 0;
      if (+input.value > 0 && sys === "Digestive") s.levels.Hepatic = 0;
      s.levels[input.dataset.layer] = +input.value;
      input.nextElementSibling.textContent = input.value + "%";
      updateView();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) toggle(false);
  });
  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]")) return;
    if (lab.mode) {
      if (e.key === "Escape") act("explore");
      if (!["INPUT", "SELECT", "BUTTON"].includes(e.target.tagName)) {
        if (e.key === " " && lab.mode === "actions") {
          e.preventDefault();
          lab.command("go");
        }
        if (e.key === "f") lab.fit();
        if (e.key === "r") act("reset");
      }
      return;
    }
    if (e.key === "Escape") {
      if (
        document.body.classList.contains("menu") ||
        $("search").value ||
        document.activeElement === $("search")
      )
        closePanels();
      else if (pose) exitMotion();
      else if(tool!=="select")act("tool-select");
      else if (s.iso.length) act("uniso");
      else act("close");
      return;
    }
    if (e.target === $("search")) {
      if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        const first = $("result-list").querySelector("button");
        if ($("result-list").dataset.suggested === "true") first?.focus();
        else first?.click();
      }
      return;
    }
    if (e.key === "/" && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      document.body.classList.add("menu");
      $("search").focus();
      return;
    }
    if (
      ["INPUT", "SELECT"].includes(e.target.tagName) ||
      (e.key === " " && e.target.closest("button,#nerve-bar,#nerve-panel,#layer-overlay"))
    )
      return;
    const k = e.key.toLowerCase();
    const key =
      e.ctrlKey || e.metaKey
        ? { z: e.shiftKey ? "redo" : "undo", y: "redo" }[k]
        : {
            r: "reset",
            h: pose || targetParts().length ? "hide" : "tool-hideMode",
            i: "isolate",
            f: "fit",
            " ": pose ? "toggle" : null,
          }[k];
    if (key) {
      e.preventDefault();
      act(key);
    }
  });
}
import { initTextSize } from "./text-size.js";
async function init() {
  const catalogRequest=readAsset("catalog.json");
  const directStudy=new URLSearchParams(location.search).get("mode")==="study";
  if(!directStudy)prefetchBase();
  for (const cls of ["calm", "low-data", "full-mesh"]) {
    let enabled = cls === "calm" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      const stored = localStorage.getItem("strata-" + cls);
      if (stored !== null) enabled = stored === "1";
    } catch {}
    document.body.classList.toggle(cls, enabled);
  }
  for (const node of document.querySelectorAll("i[data-lucide]")) node.outerHTML = icon(node.dataset.lucide);
  initTextSize();
  setupPhone();
  setupNavigation();
  const data = await (await catalogRequest).json();
  items = data.items;
  // Two legacy right-side IDs have no suffix. Check the entire bounding box
  // and contralateral partner before displaying a side. IDs remain unchanged.
  for(const a of items)if(!a.side&&["Cochlear nerve","Common plantar digital branches of medial plantar nerve"].includes(a.id)&&a.max[0]<0&&items.some(b=>b.name===a.name&&b.side==="Left"&&b.min[0]>0))a.side="Right";
  const contextPart = items.find(a=>a.id==="HRA-bladder");
  if(contextPart)contextPart.kind="Urinary organ · pelvic context";
  // Preserve opaque source IDs for legacy selections. The corrupted names cannot establish vessel identity.
  for(const part of items){
    if(!["????????","?x.r","?x.l"].includes(part.id))continue;
    part.unverified=true;
    part.name=part.system==="Veins"?"Vein in chest (name unknown)":"Artery in head and neck (name unknown)";
    part.action="The source lacks a readable vessel name. Its system and region are shown for orientation only.";
  }
  groups = data.groups;
  configureGroups(items, groups);
  groupNames = Object.keys(groups).sort();
  items.forEach((a, i) => {
    a.index = i;

  });
  const byId = new Map();
  for(const part of items) byId.set(part.id,part);
  for (const a of items)
    if (a.parentId) {
      a.muscle = byId.get(a.parentId);
      a.muscle.tendon = a;
    }

  lookup = makeLookup(items, groupNames, references);
  const openReader = setupReader(items, groups, esc, (a) => {
    if (lab?.mode) {
      lab.close();
      render();
    }
    selectParts([a], true);
  });
  // Prepare terms only while a search field is active. A paste or immediate
  // keystroke uses the same synchronous lookup and never waits for this work.
  let prepared=0, preparing=0;
  function prepareTerms(){
    preparing=0;
    if(!["keyword","search"].includes(document.activeElement?.id))return;
    const end=performance.now()+3;
    while(prepared<items.length){
      const stop=Math.min(items.length,prepared+64);
      while(prepared<stop)termsFor(items[prepared++]);
      if(performance.now()>=end)break;
    }
    if(prepared<items.length)preparing=requestAnimationFrame(prepareTerms);
  }
  for(const input of [$("keyword"),$("search")])input.addEventListener("focus",()=>{
    if(!preparing&&prepared<items.length)preparing=requestAnimationFrame(prepareTerms);
  });
  if (directStudy) {
    openReader(true);
    return;
  }
  bySystem=Object.fromEntries(systems.map(k=>[k,[]]));
  for(const a of items){
    bySystem[a.system]?.push(a);
    if(a.also)for(const k of new Set(a.also))if(k!==a.system)bySystem[k]?.push(a);
  }
  for(const rows of Object.values(bySystem))rows.sort(byName);
  connectNerves();
  // Storage bundles split CNS anatomy. Add display memberships after resolving genuine nerve links.
  for(const a of items){
    const group=neuroGroup(a);
    const key=a.system==="Nerves" && ["Brain","Spinal cord","Spinal roots"].includes(group) ? "Neural" :
              a.system==="Neural" && group==="Brain" ? "Nerves" : null;
    if(key&&!a.also?.includes(key)){a.also=[...(a.also||[]),key];bySystem[key].push(a)}
  }
  for(const key of ["Nerves","Neural"])bySystem[key].sort(byName);
  const button=document.createElement("button");
  const status=document.createElement("span");
  status.id="system-announcement";
  status.setAttribute("role","status");
  status.style.cssText="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
  document.body.append(status);
  button.id="bone-guide";
  button.hidden=true;
  button.onclick=()=>{bonesEnabled=!bonesEnabled;updateView();button.focus({preventScroll:true})};
  document.querySelector("#stage .corner").append(button);
  atlas = viewer(items, {
    fitParts: () => hub?.bounds?.() || visible(true).concat(referenceBones),
    originals: data.originals,
    notify,
    click: pick,
    invalidate: requestDraw,
    onDraw: () => lab?.refreshHandles(),
  });
  lab = createStudio(atlas, items, requestDraw, notify, syncNerves, nerves);
  if (phoneBuild) setupSheets(atlas);
  installAtlas(items,loadSystem);
  setupNerves();
  await Promise.all([
    loadSystem("Muscles"),
    loadSystem("Skeleton"),
    // A missing vein file can use the normal layer retry without blocking 3D.
    loadSystem("Veins").catch(() => {}),
  ]);
  s.selected = armSelection();
  render();
  atlas.resize();
  events();
  $("loading").hidden = true;
  const coach = $("coach");
  try {
    coach.hidden = localStorage.getItem("strata-guide-v1") === "seen";
  } catch {
    coach.hidden = false;
  }
  // Settle once before first paint. Dismissing the hint leaves the camera alone.
  atlas.fitScreen(false,true);
  if (!coach.hidden)
    document.addEventListener(
      "click",
      (event) => {
        coach.hidden = true;
        if (!event.target.closest('[data-act="help"],[data-act="dismissCoach"]')) return;
        try {
          localStorage.setItem("strata-guide-v1", "seen");
        } catch {}
      },
      { capture: true, once: true },
    );
  if (playing) requestDraw();
  document.body.dataset.loaded = "true";
  hub = studyHub({
    items,
    atlas,
    lab,
    notify,
    visible,
    render,
    esc,
    solo,
    disableOverlay() {
      nerves.on = false;
      syncNerves();
    },
    get caption() {
      return lab.mode === "actions"
        ? $("action-list").selectedOptions[0]?.textContent
        : lab.mode === "pose"
          ? "Pose"
          : pose?.name ||
            s.group ||
            selected()[0]?.whole ||
            selected()[0]?.name ||
            library[systems.find((k) => s.levels[k])]?.[0] ||
            "Explore";
    },
    explore() {
      lab.close();
      if (pose) exitMotion();
      closePanels();
      render();
    },
    snapshot() {
      return pose ? beforePose : snapshot();
    },
    restore(data, camera, overlay, returning) {
      if(!returning)record("load view");
      s = { ...defaultState(), ...data };
      Object.assign(nerves, overlay);
      tool = "select";
      browsing = "";
      labels = returning?.labels ?? false;
      render();
      atlas.resize();
      atlas.restore(camera);
    },
    activeBody,
    organNote: (a) => a.action || study(a),
    pointOut(index) {
      s.selected=index<0?[]:[index];
      labels=false;render();
    },
    study(list, selectedList = [],contextOpacity=100) {
      if(!list.length)return;
      if(!["joint","cycle","region"].includes(document.body.dataset.lesson))record("isolate study");
      const same=activeBody()===referenceBody(list[0].system);
      const saved=same?context():null;
      s = defaultState();
      if(saved)s.context=saved;
      else{
        const other=referenceBody(list[0].system)!=="body";
        s.context={levels:other?Object.fromEntries(systems.map(k=>[k,k===list[0].system?100:0])):openingState().levels,hidden:[],overlay:{...nerves,on:false}};
      }
      nerves.on = false;
      systems.forEach((k) => (s.levels[k] = 0));
      for (const a of list) s.levels[a.system] = contextOpacity;
      for(const a of selectedList)s.levels[a.system]=100;
      s.iso = indices(list);
      s.selected = indices(selectedList);
      tool = "select";
      labels = false;
      browsing = "";
      render();
      atlas.resize();
      if (document.body.dataset.lesson === "tour") {
        atlas.angle(0);
        atlas.fitScreen();
      } else atlas.fit(list, 0);
    },
    motion: () => (pose ? { move, side, progress, wholeBody } : null),
    playMotion(m) {
      if (
        motionIndex() === null ||
        (motionIndex() !== m.move && !actionIndexes(targetParts()).includes(m.move))
      )
        return;
      wholeBody = m.wholeBody;
      startMotion(m.move, false, m.side);
      if (pose) {
        progress = m.progress;
        phase = motionPhase(pose, progress);
        updatePlayer();
      }
    },
  });
  hub.start();
  if (import.meta.env.MODE === "ios") {
    const pause = () => {
      if (iosPaused) return;
      iosPaused = true;
      if (playing) toggle(false);
      lab.suspend();
      hub.suspend();
      cancelAnimationFrame(pendingFrame);
      pendingFrame = 0;
    };
    const resume = () => {
      if (document.hidden || !iosPaused) return;
      iosPaused = false;
      // A local model may have finished loading while the scene was inactive.
      lab.suspend();
      atlas.resize();
      atlas.invalidate();
      requestDraw();
    };
    document.addEventListener("pause", pause);
    document.addEventListener("resume", resume);
    window.addEventListener("pagehide", pause);
    window.addEventListener("pageshow", resume);
    document.addEventListener("visibilitychange", () => (document.hidden ? pause() : resume()));
    if (document.hidden) pause();
  }
  updateCount();
  prepareOffline();
}
init().catch((e) => {
  console.error(e);
  $("loading").hidden = false;
  $("loading").querySelector("span").textContent = /webgl/i.test(e.message)
    ? import.meta.env.MODE === "ios"
      ? "3D graphics are unavailable. Reload or study the on-device catalog without 3D."
      : "3D graphics unavailable. Enable hardware acceleration or open Strata in a browser with WebGL 2."
    : import.meta.env.MODE === "ios"
      ? "Could not open the on-device atlas. Reload to retry. No connection is needed."
      : "Could not load the atlas. Check your connection or reopen the downloaded file.";
  $("retry-start").hidden = false;
  if ($("fallback-study").onclick) $("fallback-study").hidden = false;
  $("retry-start").onclick = () => location.reload();
});



function explainCoverage(){
  if($("coverage").textContent.trim())return;
  const muscles = items.filter((a) => a.kind === "Muscle");
  const animatedCount = muscles.filter((a) => actionIndexes([a]).length).length;
  $("coverage").textContent =
    motions.length +
    " demonstrations cover " +
    animatedCount +
    " muscle pieces. Other muscle selections use a color pulse. The atlas has " +
    items.length.toLocaleString() +
    " selectable pieces across the main male model and a separate partial female reproductive study, including " +
    muscles.length +
    " skeletal muscle pieces. Some parts share a surface or appear in several systems. Tendinous areas are extracted from muscle surfaces. Some tissues, individual slips, small branches, lymph vessels and microscopic structures are absent. Bowel divisions are approximate. The organ and connective tissue layers are available in Explore. Muscle demo, Pose and Activities use simplified musculoskeletal models.";
}

