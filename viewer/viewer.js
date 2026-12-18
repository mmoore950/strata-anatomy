import {rotation} from "./drag.js";
import {orientationLabels} from "./axis.js";
import { loadSkinSurface } from "./body.js";
import {applyShift} from "./motion.js";
import { normalAt, surfaceMap, direction, textileVertex, textileFragment } from "./surfaces.js";
import { batches } from "./batches.js";
import { layerQuality } from "./layer-quality.js";
import { tint, level, neuroGroup } from "./systems.js";
import { nerveOverlay } from "./nerves.js";
import { readAsset, phoneBuild, packed, meshBytes } from "./mobile.js";
import { transformGeometry } from "./geometry-codec.js";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { screenFrame, screenControls } from "./explore-fit.js";

const V = T.Vector3,
  el = (id) => document.getElementById(id);
const vectors = [
  [0, 0, 1],
  [0, 0, -1],
  [-1, 0, 0],
  [1, 0, 0],
  [0, 1, 0.001],
  [0, -1, 0.001],
];
const vertex = `
attribute vec2 surface;
${textileVertex}
#ifdef BATCHED_PARTS
attribute vec4 tint;
attribute vec3 flow;
varying vec4 part;
#else
uniform vec3 grain;
#endif
uniform vec3 pivot,axis,center,shift;
uniform float angle,rigid,flex,span,folded;
uniform vec4 organ,digit;
varying vec3 norm,loc;
varying vec2 tex;
void bendElbow(inout vec3 pos,inout vec3 n,float amount){
 float a=-1.49*amount;
 mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
 vec2 c=vec2(1.103,-.033);
 pos.yz=c+r*(pos.yz-c);
 n.yz=r*n.yz;
}
vec3 turn(vec3 p,float a){
 return p*cos(a)+cross(axis,p)*sin(a)+axis*dot(axis,p)*(1.-cos(a));
}
void main(){
 vec3 pos=position;
 loc=pos;
 #ifdef BATCHED_PARTS
 part=vec4(tint.xyz/255.,tint.w);
 mapSurface(pos,normal,normalize(flow));
 #else
 mapSurface(pos,normal,grain);
 #endif
 if(organ.x==1.){
   // Adjacent lobes share a displacement field at their common borders.
   float lower=1.-smoothstep(1.03,1.43,pos.y);
   float sideCenter=sign(pos.x)*.092;
   pos.x=sideCenter+(pos.x-sideCenter)*(1.+.019*organ.y*lower);
   pos.y-=.013*organ.y*lower;

 }else if(organ.x==2.){
   pos.y-=.013*organ.y*smoothstep(center.y-.065,center.y+.012,pos.y);
 }else if(organ.x==3.){
   // One continuous deformation field for the entire heart. Adjacent
   // surfaces share the same displacement even at a valve insertion.
   float atrial=smoothstep(1.26,1.329,pos.y-0.62*(pos.z-.03)-.26*pos.x);
   float pulse=mix(organ.z,organ.y,atrial);
   vec3 axisCenter=vec3(.019,1.29,.031);
   // Keep a shared deformation across chambers and leaflet attachment points.
   pos=axisCenter+(pos-axisCenter)*(vec3(1.)-vec3(.105,.075,.105)*pulse);
 }else if(organ.x==4.){
   float u=(pos.y-organ.z)/max(.001,organ.w-organ.z);
   float band=1.-smoothstep(.0,.095,abs(u-(1.1-1.2*organ.y)));
   pos.xz=mix(pos.xz,center.xz,band*.32);
 }
 tex=surface;
 float w=rigid;
 if(rigid<0.){
   float dy=pos.y-pivot.y;
   w=1.-smoothstep(-span,span,dy);
   if(rigid==-2.) w=1.-w;
   if(rigid==-3.) w=smoothstep(.018,.133,abs(pos.x));
   if(rigid==-4.) w=smoothstep(-span,span,pos.z-pivot.z);
   if(rigid==-5.) w=smoothstep(1.088,1.22,pos.y);
   if(rigid==-6.) w=-.53*smoothstep(-.085,.035,pos.z);
   if(rigid==-7.) w=smoothstep(.106,.18,abs(pos.x))*smoothstep(1.22,1.35,pos.y);
   if(rigid==-8.) w=1.-smoothstep(-.20,.015,dy);
   if(rigid==-9.) w=smoothstep(.282,.316,abs(pos.x));
   if(rigid==-10.) w=1.-smoothstep(.0,.04,distance(pos,pivot));
 }
 
 float belly=sin(clamp((pos.y-center.y)/max(.001,span*6.)+.5,0.,1.)*3.14159);
 pos.xz+=(pos.xz-center.xz)*flex*belly*belly;
 pos.y-=(pos.y-center.y)*flex*.55*belly;
 vec3 localNormal=normal;
 float elbowWeight=abs(folded)>1. ? 1.-smoothstep(1.045,1.156,pos.y) : abs(folded);
 if(folded>0.)bendElbow(pos,localNormal,elbowWeight);
 float extra=0.;
 if(digit.x>0.){
    if(digit.x>1.){
      vec3 dip=vec3(0.,digit.z,digit.w);
      extra=.44*angle;
      pos=turn(pos-dip,extra)+dip;
    }
    vec3 pip=vec3(0.,digit.y,.054);
    pos=turn(pos-pip,.85*angle)+pip;
    extra+=.85*angle;
 }
 if(rigid==-6.)pos.xz+=vec2(pos.x*.58,pos.z+.05)*(-shift.y*1.55)*(1.-smoothstep(1.12,1.45,pos.y));
 pos=turn(pos-pivot,angle*w)+pivot+shift*w;
 localNormal=turn(localNormal,angle*w+extra);
 if(folded<0.)bendElbow(pos,localNormal,elbowWeight);
 norm=normalMatrix*localNormal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
}`;
const fragment = `
varying vec3 norm,loc;
varying vec2 tex;
${textileFragment}
#ifdef BATCHED_PARTS
varying vec4 part;
#else
uniform vec3 base;
uniform float fibers;
#endif
uniform float highlighted,opacity,occlude,cut,organPick,pickedEdge;
uniform vec4 section;
void main(){
 if(dot(vec4(loc,1.),section)>0.) discard;
 if(cut > .5 && tex.x > .995) discard;
 vec3 n=normalize(norm)*(gl_FrontFacing?1.:-1.);
 #ifdef BATCHED_PARTS
 vec3 base=part.rgb;
 float fibers=part.w;
 #endif
 vec3 lit=surfaceLight(n,base,fibers,tex.x,tex.y*occlude,highlighted);
 if (pickedEdge>.5 && organPick<.5) {
   float edge=abs(n.z);
   lit=mix(vec3(.02,.08,.12),lit,smoothstep(.32,.48,edge));
   lit=mix(vec3(.78,1.,.96),lit,smoothstep(.13,.25,edge));
 }
 if (organPick>.5) {
   float stripe=step(.68,fract((gl_FragCoord.x+gl_FragCoord.y)/8.));
   lit=mix(lit,vec3(1.,.76,.29),.37+.37*stripe);
 }
 gl_FragColor=vec4(lit,opacity);
}`;
const colors = {
  Skeleton: [0.955, 0.881, 0.745],
  Muscles: [0.78, 0.262, 0.212],
  Arteries: [1, 0.208, 0.17],
  Veins: [0.23, 0.55, 1],
  Nerves: [1, 0.755, 0.23],
};
export function viewer(items, callbacks) {
  const section = new T.Vector4(0, 0, 0, 0);
  const materialMap = surfaceMap(invalidate);
  let plane = false;
  const canvas = el("view"),
    stage = el("stage");
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.001, 30);
  camera.position.set(0, 0.86, 4);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.86, 0);
  controls.zoomSpeed = 1.3;
  controls.minZoom = 0.35;
  controls.maxZoom = 340;
  rotation(controls,.72);
  const scene = new T.Scene(),
    ray = new T.Raycaster();
  const ghosts = [];
  const merged = batches(scene, vertex, fragment),
    nerves = nerveOverlay(scene, items, invalidate, vertex);
  let pickables = [],
    deferLabels = false,
    refreshLabels;
  let dirty = true,
    selected = [],
    shown = [],
    motion = null,
    labels = false;
  let w,
    h,
    fitted = false;
  let cycleFrame;
  function syncCycleOffset() {
    if (cycleFrame && document.body.dataset.lesson==="cycle") {
      camera.setViewOffset(w,h,w * (.5-cycleFrame.x),h * (.5-cycleFrame.y),w,h);
    } else if (camera.view?.enabled) {
      cycleFrame = null;
      camera.clearViewOffset();
    }
  }
  let focusFrame = 0;
  function stopFocus() {
    if (focusFrame) cancelAnimationFrame(focusFrame);
    focusFrame = 0;
  }
  for (const name of ["pointerdown", "wheel"])
    canvas.addEventListener(name, stopFocus, { passive: true, capture: true });
  document.addEventListener("keydown", e=>{
    if(e.key==="Escape" || e.key.startsWith("Arrow"))stopFocus();
  },true);
  function invalidate() {
    dirty = true;
    callbacks.invalidate?.();
  }
  el("retry-graphics").onclick = () => location.reload();
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    el("gpu-lost").hidden = false;
  });
  canvas.addEventListener("webglcontextrestored", () => {
    el("gpu-lost").hidden = true;
    invalidate();
  });
  const lowData = () => document.body.classList.contains("low-data");
  let resolution,
    reduced = false,
    streak = 0,
    previousFrame = 0;
  function resolutionForMotion(t, running) {
    const dt = t - previousFrame;
    previousFrame = running ? t : 0;
    const adaptive = running && !document.body.classList.contains("full-mesh");
    streak = adaptive && dt > 0 && (reduced ? dt < 24 : dt > 45 && dt < 800) ? streak + 1 : 0;
    if (!adaptive ? reduced : streak >= (reduced ? 90 : 4)) {
      reduced = !reduced;
      streak = 0;
      scene.userData.playback?.(reduced);
      if (resolution > 1) renderer.setDrawingBufferSize(w, h, reduced ? 1 : resolution);
      dirty = true;
    }
  }
  function resize(force) {
    if (document.body.classList.contains("sheet-active")) return;
    if (force !== true && w === stage.clientWidth && h === canvas.clientHeight) return;
    stopFocus();
    w = Math.max(1, stage.clientWidth);
    h = Math.max(1, canvas.clientHeight);
    if (reduced) scene.userData.playback?.(false);
    reduced = false;
    streak = 0;
    // A downward swipe grows the compact projection up to 2x. Retain
    // enough samples at rest without reallocating on each touch move.
    const density = Math.min(2.25, window.devicePixelRatio * 1.4);
    const preview = document.body.matches(".mobile-build.detail.expanded:not(.moving):not([data-studio])")
      ? Math.min(2, 0.64 * stage.parentElement.clientHeight / h)
      : 1;
    resolution = lowData() ? 1 : Math.min(density * preview, Math.sqrt(4400000 / (w * h)));
    renderer.setDrawingBufferSize(w, h, resolution);
    camera.left = -w / h;
    camera.right = w / h;
    camera.updateProjectionMatrix();
    if (fitted && !motion) fitScreen(force === "sheet");
    invalidate();
  }
  new ResizeObserver(() => {
    if (document.body.classList.contains("sheet-active")) return;
    resize();
    draw();
  }).observe(stage);
  new ResizeObserver(() => {
    if (fitted && !motion && ["cycle","tour","joint","region"].includes(document.body.dataset.lesson)) fitScreen();
  }).observe(el("study-bar"));
  controls.addEventListener("change", () => {
    if (labels) {
      deferLabels = true;
      clearTimeout(refreshLabels);
      refreshLabels = setTimeout(() => {
        deferLabels = false;
        invalidate();
      }, 140);
    }
    invalidate();
  });
  canvas.addEventListener("webglcontextrestored", invalidate);
  controls.addEventListener("start", () => {
    stopFocus();
    fitted = false;
    el("hover").style.display = "none";
  });
  function cameraView(target, height, orientation) {
    stopFocus();
    fitted = false;
    let dir =
      orientation == null
        ? camera.position.clone().sub(controls.target).normalize()
        : new V(...vectors[orientation]);
    controls.target.copy(target);
    camera.position.copy(target).addScaledVector(dir, 4);
    camera.zoom = Math.min(340, 2 / height);
    camera.updateProjectionMatrix();
    syncCycleOffset();
    controls.update();
    camera.updateMatrixWorld();
    invalidate();
  }
  function fitScreen(animate = false, front = false) {
    camera.updateMatrixWorld();
    const axes = front ? [[1,0,0],[0,1,0],[0,0,1]] : [0, 1, 2].map((i) => new V().setFromMatrixColumn(camera.matrixWorld, i).toArray());
    let parts=callbacks.fitParts();
    if (useSkin) {
      const box=smoothSkin.geometry.boundingBox;
      parts=[{min:box.min.toArray(),max:box.max.toArray()}];
    }
    const frame = screenFrame(
      parts,
      axes,
      plane ? section.toArray() : null,
      w,
      h,
      screenControls(stage),
    );
    fitted = false;
    if (!frame) return false;
    const cycle=document.body.dataset.lesson==="cycle";
    if (cycle) cycleFrame={x:frame.x/w,y:frame.y/h};
    syncCycleOffset();
    const target = new V(...(cycle ? frame.orbit : frame.target));
    if(controls.target.distanceToSquared(target)<1e-12 &&
      Math.abs(2/camera.zoom-frame.height)<1e-6 &&
      (!front || camera.position.clone().sub(controls.target).normalize().z>1-1e-10)) {
      stopFocus();fitted=true;return "centered";
    }
    moveCamera(target,frame.height,front ? 0 : undefined,animate,true);
    fitted = true;
    return true;
  }
  function fit(list = shown, orient, animate = false) {
    if (!list.length) return;
    const box = new T.Box3();
    for (const a of list) box.union(a.box);
    const center = box.getCenter(new V()),
      size = box.getSize(new V());
    const full = size.y > 1.56;
    const margin = full
      ? phoneBuild && h < 430
        ? Math.max(1.28, 1 + (w < 370 ? 148 : 101) / Math.max(215, h))
        : h < 600
          ? 1.23
          : 1.18
      : 1.39;
    const height =
      Math.max(0.018, size.y, Math.max(size.x, size.z) * Math.max(0.87, (h / w) * 1.04)) * margin;
    center.y -= height * (h < 680 ? 0.045 : 0.029);
    moveCamera(center, height, orient, animate);
  }
  function moveCamera(center, height, orient, animate, refit = false) {
    const reduced = () => document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate || reduced()) return cameraView(center, height, orient);
    stopFocus();
    fitted = false;
    const start = performance.now(), from = controls.target.clone(), initial = 2 / camera.zoom;
    const turn=orient===0;
    const direction=new T.Spherical().setFromVector3(camera.position.clone().sub(from));
    function ease(now) {
      focusFrame = 0;
      const t = reduced() ? 1 : Math.min(1, Math.max(0, now - start) / (turn ? 315 : refit ? 155 : 290));
      const u = t * t * (3 - 2 * t);
      if(turn){
        // Shortest yaw with a separate pitch avoids a pole flip from the back.
        const dir=new V().setFromSphericalCoords(4,T.MathUtils.lerp(direction.phi,Math.PI/2,u),direction.theta*(1-u));
        camera.position.copy(controls.target).add(dir);
      }
      cameraView(from.clone().lerp(center, u), initial * (height / initial) ** u);
      if (refit) fitted = !turn || t===1;
      if (t < 1) focusFrame = requestAnimationFrame(ease);
    }
    focusFrame = requestAnimationFrame(ease);
  }
  function angle(i) {
    cameraView(controls.target.clone(), 2 / camera.zoom, i);
  }
  function zoom(f) {
    stopFocus();
    fitted = false;
    camera.zoom = T.MathUtils.clamp(camera.zoom * f, 0.35, 340);
    camera.updateProjectionMatrix();
    invalidate();
  }
  function decode(a, buf, off, n, count, oct) {
    const { min, max, system } = a;
    const data = new Uint16Array(buf, off, n * 4);
    const pos = new Float32Array(n * 3),
      surface = new Uint8Array(n * 2);
    const scale = max.map((x, j) => (x - min[j]) / 65535);
    for (let i = 0; i < n; i++) {
      pos[3*i] = min[0]+scale[0]*data[4*i];
      pos[3*i+1] = min[1]+scale[1]*data[4*i+1];
      pos[3*i+2] = min[2]+scale[2]*data[4*i+2];
      surface[i * 2] = data[4 * i + 3] >> 8;
      surface[i * 2 + 1] = system === "Muscles" || system === "Skeleton" ? data[4 * i + 3] & 255 : 0;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(pos, 3));
    geo.setIndex(
      new T.BufferAttribute(
        (n > 65535
          ? new Uint32Array(buf, off + n * 8, count)
          : new Uint16Array(buf, off + n * 8, count)
        ).slice(),
        1,
      ),
    );
    geo.setAttribute("surface", new T.BufferAttribute(surface, 2, true));
    if (oct) {
      // Compact normalized shading directions. Nerve paths directly copy float normals.
      const compact = system!=="Nerves" && system!=="Wnerves";
      const normal = compact ? new Int16Array(3*n) : new Float32Array(3*n);
      for (let i = 0; i < n; i++) normalAt(normal,3*i,oct[2*i],oct[2*i+1],compact?32767:1);
      geo.setAttribute("normal", new T.BufferAttribute(normal,3,compact));
    } else geo.computeVertexNormals();
    geo.boundingBox = a.box;
    geo.computeBoundingSphere();
    geo.userData = { pos, scale };
    return geo;
  }
  // Maintain the lightweight base mesh for instant offline use. Upgrade just the current
  // selection and release the previous GPU buffers when the selection changes.
  const hd = new Map();
  function swap(a, geometry) {
    for (const shadow of ghosts) if (shadow.geometry === a.mesh.geometry) shadow.geometry = geometry;
    a.mesh.geometry = geometry;
  }
  let focus = [];
  const originals = layerQuality({
    items,
    packs: callbacks.originals,
    swap,
    decode,
    merged,
    notify: callbacks.notify,
    refresh() {
      detailFor(focus);
      reportDetail();
      invalidate();
    },
  });
  let requested = new Set(),
    delay;
  function detailFor(list) {
    if (!phoneBuild) return;
    const next = new Set(
      lowData() ? [] : list.filter((a) => a.detail && a.mesh && !originals.has(a.system)).slice(0, 6),
    );
    if (next.size === requested.size && [...next].every((a) => requested.has(a))) return;
    requested = next;
    clearTimeout(delay);
    for (const [a, entry] of hd) {
      if (next.has(a)) continue;
      entry.controller.abort();
      if (entry.base) {
        a.mesh.geometry.dispose();
        swap(a, entry.base);
      }
      hd.delete(a);
    }
    reportDetail();
    delay = setTimeout(async () => {
      for (const a of next) {
        if (next !== requested || (!navigator.onLine && !navigator.serviceWorker?.controller)) return;
        if (hd.has(a)) continue;
        const [id, n, count] = a.detail;
        const entry = { controller: new AbortController() };
        hd.set(a, entry);
        try {
          const res = await fetch("/assets/hd/" + id + ".bin", {
            signal: entry.controller.signal,
          });
          if (!res.ok || res.status === 204) throw Error("Detail unavailable");
          const buf = await res.arrayBuffer();
          if (hd.get(a) !== entry) continue;
          if (buf.byteLength !== 8 * n + count * (n > 65535 ? 4 : 2)) throw Error("Invalid detail");
          const mesh = decode(a, buf, 0, n, count);
          mesh.userData = {};
          entry.base = a.mesh.geometry;
          swap(a, mesh);
          reportDetail();
          invalidate();
        } catch {
          if (hd.get(a) === entry) hd.delete(a);
        }
      }
    }, 240);
  }
  function reportDetail() {
    const whole = focus.filter((a) => originals.has(a.system)).length;
    const ready = [...hd.values()].filter((a) => a.base).length + whole;
    document.body.dataset.fullDetail = String(ready);
    const el = document.getElementById("mesh-detail");
    if (el) el.hidden = !ready || ready !== requested.size + whole;
  }
  window.addEventListener("online", () => {
    const again = [...requested];
    requested = new Set();
    detailFor(again);
  });
  async function load(system) {
    const response = await readAsset(system + ".bin");
    if (!response.ok) throw Error("Missing " + system + " data");
    const rows = items.filter((x) => x.system === system);
    const source = await meshBytes(response);
    const buf =
      packed || window.strataPacked ? transformGeometry(new Uint8Array(source), rows).buffer : source;
    // Validate the entire buffer before attaching any partial layer to the scene.
    const end = rows.at(-1);
    const bytes = end.off + 8 * end.n + end.count * (end.n > 65535 ? 4 : 2);
    let normalOffset = (bytes + 3) & ~3;
    const baked = buf.byteLength > normalOffset;
    if (
      baked ? buf.byteLength !== normalOffset + rows.reduce((s, a) => s + a.n * 2, 0) : buf.byteLength < bytes
    )
      throw Error("Invalid size for " + system);
    for (const a of rows) {
      const geo = decode(
        a,
        buf,
        a.off,
        a.n,
        a.count,
        baked ? new Uint8Array(buf, normalOffset, 2 * a.n) : null,
      );
      normalOffset += 2 * a.n;
      const { pos, scale } = geo.userData;
      geo.userData = {};
      const color =
        a.kind === "Cartilage"
          ? [0.72, 0.84, 0.84]
          : a.kind === "Connective tissue"
            ? [0.9, 0.805, 0.699]
            : (neuroGroup(a)==="Brain" || neuroGroup(a)==="Spinal cord" ? null : colors[system]) || new T.Color(tint(a)).convertLinearToSRGB().toArray();
      let base = new V(...color);
      if (a.kind === "Muscle") base.multiplyScalar(0.945 + (a.name.charCodeAt(1) % 11) * 0.009);
      const grain = direction(a);
      const tissue =
        a.kind === "Muscle"
          ? 1
          : ["Tendons", "Fascia", "Ligaments"].includes(system) || a.kind === "Connective tissue"
            ? 2
            : system === "Skeleton"
              ? 3
              : ["Arteries", "Veins", "Wvessels"].includes(system)
                ? 5
                : ["Skin", "Wskin"].includes(system)
                  ? 6
                  : a.kind === "Cartilage"
                    ? 7
                    : 4;
      const props = {
        base,
        grain,
        center: a.center,
        highlighted: 0,
        organPick: 0, pickedEdge: 0,
        opacity: 1,
        occlude: 0.55,
        fibers: tissue,
        pivot: new V(),
        axis: new V(1, 0, 0),
        shift: new V(),
        angle: 0,
        rigid: 0,folded:0,
        span: 0.06,
        flex: 0,
        cut: 0,
        organ: new T.Vector4(),digit:new T.Vector4(),
      };
      const uniforms = {};
      for (const key in props) uniforms[key] = { value: props[key] };
      Object.assign(uniforms, materialMap);
      uniforms.section = { value: section };
      const mat = new T.ShaderMaterial({
        uniforms,
        vertexShader: vertex,
        fragmentShader: fragment,
        side: T.DoubleSide,
      });
      const mesh = new T.Mesh(geo, mat);
      if (a.parentId) {
        mat.polygonOffset = true;
        mat.polygonOffsetFactor = -1;
        mat.polygonOffsetUnits = -1;
      }
      mesh.visible = false;
      mesh.userData.item = a;
      mesh.frustumCulled = false;
      a.mesh = mesh;
      scene.add(mesh);
      // Anchor annotations to the actual surface nearest the bounding box center.
      let best = Infinity;
      const elbow=a.name==="Extensor carpi radialis brevis"&&a.side==="Right";
      if(elbow)a.proximal=new V(0,-1,0);
      a.anchor = a.center.clone();
      for (let i = 0; i < pos.length; i += 3) {
        const ds =
          (pos[i] - a.center.x) ** 2 + (pos[i + 1] - a.center.y) ** 2 + (pos[i + 2] - a.center.z) ** 2;
        if(elbow && pos[i+1]>a.proximal.y)a.proximal.fromArray(pos,i);
        if (ds < best) {
          best = ds;
          a.anchor.fromArray(pos, i);
        }
      }
    }
    if (system !== "Tendons" && (rows.length > 75 || system === "Skeleton")) merged.add(rows);
    if (system === "Nerves") nerves.ready();
    if (system === "Skin") await requestSkin();
  }
  for (const a of items) {
    const [min, max] = a.bounds || [a.min, a.max];
    a.box = new T.Box3(new V(...min), new V(...max));
    a.center = a.box.getCenter(new V());
  }
  const moving = [],
    flexing = [];
  let previous = [], smoothSkin, splitSkin = false;
  const skinPatches = items.filter(a=>a.system==="Skin" && a.kind==="Surface region");
  let useSkin = false;
  function updateSkin() {
    const skin = previous.filter(a => a.system==="Skin" && a.kind==="Surface region");
    const layered = skin[0]?.mesh?.material.uniforms.opacity.value === 1;
    useSkin = !!smoothSkin && !splitSkin && !motion && !plane && layered && skin.length === skinPatches.length;
    if (smoothSkin) smoothSkin.visible = useSkin;
    for (const a of previous) {
      if (!a.mesh) continue;
      // Accessory surfaces come from a different skin reference. Inspect
      // them separately to avoid floating nails and intersecting hair.
      const detail = a.kind === "Hair" || a.kind === "Nail unit";
      // The complete opaque skin shell is a different fit. Suppress
      // interior meshes only in this mode so they cannot pierce it.
      a.mesh.visible = !useSkin && !(detail && skin.length);
    }
    invalidate();
  }
  function setSkinRegions(on) {
    splitSkin = on;
    updateSkin();
  }
  let skinLoad;
  function requestSkin() {
    if (skinLoad) return skinLoad;
    skinLoad = loadSkinSurface().then(geometry => {
      const uniforms = {...skinPatches[0].mesh.material.uniforms, highlighted:{value:0},opacity:{value:1},
        occlude:{value:0},cut:{value:0},base:{value:new V(.80,.57,.43)},grain:{value:new V(0,1,0)}};
      smoothSkin = new T.Mesh(geometry,new T.ShaderMaterial({
        uniforms, vertexShader:vertex, fragmentShader:fragment, side:T.FrontSide
      }));
      scene.add(smoothSkin);
      updateSkin();
    }).catch(() => { skinLoad = null; });
    return skinLoad;
  }
  function display(visible, highlight, opacity, lab, pose, hidden = [], landmarks=[]) {
    stopFocus();
    moving.length = flexing.length = 0;
    shown = visible;
    axisHint.hidden=!(visible.length>=100&&visible.every(a=>neuroGroup(a)==="Brain"));
    selected = highlight;
    labels = lab;
    motion = pose;
    if (motion) clearLabels();
    for (const mesh of ghosts) {
      scene.remove(mesh);
      mesh.material.dispose();
    }
    ghosts.length = 0;
    const nervePair =
      !pose &&
      highlight.length > 0 &&
      shown.length === highlight.length + 1 &&
      highlight.every((a) => a.kind === "Muscle" && shown.includes(a)) &&
      shown.some((a) => a.system === "Nerves");
    focus = nervePair ? shown : pose ? pose.focus || [] : highlight.length <= 6 ? highlight : [];
    originals.update(shown);
    detailFor(focus);
    reportDetail();
    pickables = [];
    const sel = new Set(highlight);
    const cut = new Set();
    if (!pose) {
      for (const a of shown) if (a.parentId) cut.add(a.parentId);
      for (const i of hidden) if (items[i]?.parentId) cut.add(items[i].parentId);
    }
    for (const a of previous) if (a.mesh) a.mesh.visible = false;
    previous = shown.concat(landmarks);
    const guide=new Set(landmarks);
    for (const a of previous) {
      const mesh = a.mesh;
      if (!mesh) continue;
      mesh.visible = true;
      const m = mesh.material,
        u = m.uniforms;
      u.pickedEdge.value = !pose && sel.has(a) ? 1 : 0;
      u.highlighted.value = sel.has(a) ? (pose?.focus?.length && !pose.focus.includes(a) ? 0.44 : 1) : 0;
      u.occlude.value = sel.has(a) || shown.length < 85 ? 0.22 : 0.61;
      u.cut.value = Number(cut.has(a.id));
      const reveal =
        a.system === "Female" &&
        !sel.has(a) &&
        shown.length > 1 &&
        ["HRA-bladder", "HRA-broad-ligament", "HRA-mesosalpinx", "HRA-mesovarium"].includes(a.id);
      const covering=!pose && opacity.Neural && shown.length>100 && !sel.has(a) && ["Coverings","CSF spaces"].includes(neuroGroup(a));
      const alpha = guide.has(a) ? .066 : (level(a, opacity) / 100) * (covering ? .11 : reveal ? 0.33 : 1);
      u.opacity.value = alpha;
      if (alpha > 0 && !guide.has(a)) pickables.push(mesh);
      mesh.frustumCulled = !pose;
      u.shift.value.set(0, 0, 0);u.digit.value.set(0,0,0,0);
      if (m.transparent !== alpha < 1) {
        m.transparent = alpha < 1;
        m.depthWrite = alpha === 1;
        m.needsUpdate = true;
      }
      m.forceSinglePass = true;
      u.angle.value = u.folded.value = u.flex.value = 0;
      if (a.system !== "Skin" && (!pose || pose.focus?.includes(a)) && sel.has(a) && shown.length > selected.length && alpha === 1) {
        // A faint silhouette indicates a selected structure behind an opaque layer.
        const mat =
          pose || plane
            ? new T.ShaderMaterial({
                vertexShader: vertex,
                fragmentShader: fragment,
                uniforms: { ...u, opacity: { value: 0.32 } },
                transparent: true,
                depthWrite: false,
                depthFunc: T.GreaterDepth,
              })
            : new T.MeshBasicMaterial({
                color: 0x63e6cf,
                transparent: true,
                opacity: 0.27,
                depthWrite: false,
                depthFunc: T.GreaterDepth,
              });
        const overlay = new T.Mesh(mesh.geometry, mat);
        overlay.frustumCulled = !pose;
        overlay.renderOrder = 2;
        ghosts.push(overlay);
        scene.add(overlay);
      }
      if (nervePair && a.system === "Nerves" && alpha === 1) {
        // Keep the buried course visible, including when the muscle fully covers the nerve.
        const overlay = new T.Mesh(
          mesh.geometry,
          new T.MeshBasicMaterial({
            color: 0xffc83d,
            transparent: true,
            opacity: 0.86,
            depthWrite: false,
            depthFunc: T.GreaterDepth,
          }),
        );
        overlay.renderOrder = 3;
        ghosts.push(overlay);
        scene.add(overlay);
      }
      if (pose) {
        u.pivot.value.fromArray(pose.pivot);
        u.axis.value.fromArray(pose.axis);
        u.span.value = pose.span;
        u.rigid.value = pose.weight(a);
        if(pose.folded && a.region==="Upper limb" && a.side===(pose.sign<0?"Right":"Left")){
          if(a.kind==="Bone")u.folded.value=/Humerus|Clavicle|Scapula/.test(a.name)?0:pose.folded;
          else if(a.min[1]<1.15)u.folded.value=pose.folded*2;
        }
        if(pose.carrying && (u.rigid.value===.25||u.rigid.value===.085)){
          u.axis.value.set(0,0,pose.sign);
          if(a.name==="Clavicle")u.pivot.value.set(pose.sign*.016,1.385,.042);
        }
        // Separate the rigid phalanges at each interphalangeal joint.
        if(pose.joint==="fingers"&&u.rigid.value===1&&/phalanx/.test(a.name)){
          const j=["second","third","fourth","fifth"].findIndex(n=>a.name.includes(n));
          if(j>=0){
            u.pivot.value.set(pose.sign*[.298,.273,.252,.238][j],[.77,.77,.775,.782][j],.04);
            u.digit.value.set(/^Distal/.test(a.name)?2:/^Middle/.test(a.name)?1:0,
              [.735,.733,.74,.753][j],[.719,.71,.718,.734][j],[.073,.08,.08,.07][j]);
          }
        }
        if (u.rigid.value !== 0) moving.push(u);
        if (sel.has(a) && a.kind === "Muscle") flexing.push(u);
      }
    }
    el("hover").style.display = "none";
    updateSkin();
  }
  function poseAt(amount) {
    nerves.phase(amount);
    const angle = motion.radians * amount;
    for (const u of moving) {
      applyShift(u.shift.value,motion,amount);
      u.angle.value = angle;
    }
    if (motion.joint === "study") {
      for (const u of flexing) u.highlighted.value = 0.12 + 0.88 * amount;
    } else {
      const scale = ["thumb", "foot", "hyoid", "trunk", "neck", "jaw", "breath", "scapula"].includes(
        motion.joint,
      )
        ? 0.025
        : 0.077;
      const amountFlex = (motion.reverse ? 1 - amount : amount) * scale;
      for (const u of flexing) u.flex.value = amountFlex;
    }
    invalidate();
  }
  const project = (p) => {
    const q = p.clone().project(camera);
    return [((1 + q.x) * w) / 2, ((1 - q.y) * h) / 2];
  };
  function clearLabels() {
    el("tag").style.display = el("wire").style.display = "none";
    el("labels").replaceChildren();
  }
  const viewDir = new V();
  const orientations = vectors.map((v) => new V(...v));
  function overlays() {
    viewDir.copy(camera.position).sub(controls.target).normalize();
    const index = orientations.findIndex((v) => viewDir.dot(v) > 0.9995);
    const views = el("choose-views");
    if (views.dataset.direction !== String(index)) {
      views.dataset.direction = String(index);
      const name = el("camera-grid").children[index]?.querySelector("strong")?.textContent;
      views.setAttribute("aria-label", "Camera angles, current angle " + (name || "Custom"));
    }
    const caption=el("joint-view");
    if(caption && document.body.dataset.lesson==="joint"){
      const name=["Front · anterior","Back · posterior","Right · lateral","Left · lateral","Above · superior","Below · inferior"][index]||"Rotated view";
      if(caption.textContent!==name)caption.textContent=name;
    }
    if (motion) return;
    clearLabels();
    const tag = el("tag"),
      wire = el("wire");
    const targets = selected.filter((x) => (shown.includes(x) || nerves.pickable().includes(x.mesh)) && notClipped(x.anchor || x.center));
    if (
      targets.length &&
      (targets.length === 1 ||
        (targets[0].whole &&
          targets.every((a) => a.whole === targets[0].whole && a.side === targets[0].side))) &&
      !labels
    ) {
      const p = targets.reduce((v, a) => v.add(a.anchor || a.center), new V()).divideScalar(targets.length);
      if(document.body.dataset.lesson==="joint" && targets[0].proximal)p.copy(targets[0].proximal);
      const [x, y] = project(p);
      if(document.body.dataset.lesson==="joint"){
        // The focused muscle may extend well beyond the joint. Point to the
        // visible highlight only when its own center remains on the stage.
        const bar=el("study-bar").getBoundingClientRect(),area=stage.getBoundingClientRect();
        if(x>14&&x<w-14&&y>17&&y<h-17&&(x+area.left<bar.left-16||y+area.top<bar.top-16)){
          wire.style.display="block";
          const dir=x<w*.5?1:-1;
          wire.querySelector("path").setAttribute("d","M"+x+" "+y+" l"+(dir*25)+" -25 h"+(dir*23));
          const c=wire.querySelector("circle");
          c.setAttribute("cx",x);c.setAttribute("cy",y);
        }
        return;
      }
      if (x > 0 && y > 0 && x < w && y < h - 55) {
        tag.textContent = targets.length > 1 ? targets[0].whole || targets[0].name : targets[0].name;
        tag.style.display = wire.style.display = "block";
        const tw = tag.offsetWidth,
          th = tag.offsetHeight;
        const coach = el("coach");
        // Keep the opposite limb free for repeated selections. Leave room
        // for the camera controls even when a long nerve name wraps.
        const paired = !el("overlap-setting").hidden;
        const rightEdge = w - (paired ? 8 : w < 550 ? 55 : 74);
        const left = paired ? x < w / 2 :
          x > rightEdge / 2 ||
          (!coach.hidden && x > tw + 20 && y < coach.offsetTop + coach.offsetHeight + 48 + th / 2);
        const tx = T.MathUtils.clamp(left ? x - tw - 86 : x + 86, 8, rightEdge - tw);
        const study = el("open-studies"),
          bar = el("study-bar");
        const low = 49 + th / 2,
          high = (bar.hidden ? h - 64 : bar.offsetTop - 5) - th / 2;
        let ty = T.MathUtils.clamp(y - 45, low, high);
        if (!study.hidden && tx < study.offsetLeft + study.offsetWidth + 6) {
          const gap = (study.offsetHeight + th) / 2 + 6;
          if (Math.abs(ty - study.offsetTop) < gap) {
            ty = study.offsetTop - gap >= low ? study.offsetTop - gap : study.offsetTop + gap;
          }
        }
        if (paired && !left) {
          const zoom = stage.querySelector(".zoom");
          const zoomTop = zoom.getBoundingClientRect().top - stage.getBoundingClientRect().top;
          if (tx + tw > zoom.offsetLeft - 4 && ty + th / 2 > zoomTop - 4 &&
              ty - th / 2 < zoomTop + zoom.offsetHeight + 4) {
            const above = zoomTop - 6 - th / 2;
            const below = zoomTop + zoom.offsetHeight + 6 + th / 2;
            ty = above >= low && (below > high || y - above < below - y) ? above : below;
          }
          if (!coach.hidden && ty < coach.offsetTop + coach.offsetHeight + 4 + th / 2)
            ty = coach.offsetTop + coach.offsetHeight + 4 + th / 2;
        }
        const end = left ? tx + tw : tx;
        tag.style.left = tx + "px";
        tag.style.top = ty - tag.offsetHeight / 2 + "px";
        wire
          .querySelector("path")
          .setAttribute("d", "M" + x + " " + y + " L" + (x + (end - x) * 0.46) + " " + ty + " H" + end);
        const c = wire.querySelector("circle");
        c.setAttribute("cx", x);
        c.setAttribute("cy", y);
        if (ty > high || ty < low || Math.abs(x - end) < 15 || tw > w * 0.59) {
          tag.style.display = wire.style.display = "none";
        }
      }
    }
    if (labels && !deferLabels) {
      const busy = [],
        ys = [];
      for (let j = 1; j <= 10; j++)
        for (let i of j % 2
          ? [0.46, 0.4, 0.32, 0.5, 0.54, 0.6, 0.68]
          : [0.54, 0.6, 0.68, 0.5, 0.46, 0.4, 0.32]) {
          const sx = w * i,
            sy = ((h - 75) * j) / 11;
          if (ys.includes(sy)) break;
          if (sy < 60 || sy > h - 94 || ys.some((v) => Math.abs(v - sy) < 42)) break;
          if (Math.min(sx, w - sx) < (w < 480 ? 95 : 150)) continue;
          if (sx < w / 2 && Math.abs(sy - h * 0.55) < 58) continue;
          if (!el("study-bar").hidden && sy > el("study-bar").offsetTop - 26) continue;
          const a = pick(sx, sy);
          if (!a || busy.some((b) => b.name === a.name) || targets.includes(a)) continue;
          const [x, y] = [sx, sy];
          if (
            y < 60 ||
            y > h - 94 ||
            Math.min(x, w - x) < (w < 480 ? 95 : 150) ||
            x < 15 ||
            x > w - 20 ||
            ys.some((v) => Math.abs(v - y) < 42)
          )
            continue;
          busy.push(a);
          ys.push(y);
          let b = document.createElement("button");
          b.textContent = a.name;
          b.style.top = y + "px";
          b.style[x < w / 2 ? "left" : "right"] = x >= w / 2 && Math.abs(y - h / 2) < 116 ? "65px" : "10px";
          const line = document.createElement("div");
          line.className = "leader";
          line.style.top = y + "px";
          line.style.left = x < w / 2 ? "10px" : x + "px";
          line.style.width =
            Math.max(0, (x < w / 2 ? x : w - x) - (x >= w / 2 && Math.abs(y - h / 2) < 116 ? 65 : 10)) + "px";
          if (x >= w / 2) line.classList.add("rev");
          el("labels").append(line);
          b.onclick = () => callbacks.click(a);
          el("labels").append(b);
        }
    }
  }
  const axisHint=document.createElement("div");axisHint.id="explore-axis";axisHint.hidden=true;stage.append(axisHint);
  function draw(t, running) {
    if (t !== undefined) resolutionForMotion(t, running);
    if (!dirty || renderer.getContext().isContextLost()) return;
    nerves.beforeDraw(camera.zoom, h);
    merged.prepare(motion);
    try {
      renderer.render(scene, camera);
      if(!axisHint.hidden){
       const {left,right,caption}=orientationLabels(camera.matrixWorld.elements),hint=left+" · "+caption+" · "+right;
       if(axisHint.textContent!==hint)axisHint.textContent=hint;
      }
    } finally {
      merged.restore();
    }
    overlays();
    callbacks.onDraw?.();
    dirty = false;
  }
  function notClipped(point) {
    return !plane || point.x * section.x + point.y * section.y + point.z * section.z + section.w <= 0;
  }
  function pick(x, y, layers) {
    if (motion) return null;
    ray.setFromCamera({ x: (x / w) * 2 - 1, y: 1 - (y / h) * 2 }, camera);
    // Only actual anatomy participates here. Highlight silhouettes and guide
    // strokes have no anatomical depth and must never occlude a real hit.
    const entry = new V(),
      hits = [],
      candidates = [];
    for (const mesh of pickables) {
      if (!mesh.visible && !(useSkin && mesh.userData.item.kind === "Surface region")) continue;
      if (ray.ray.intersectBox(mesh.geometry.boundingBox, entry))
        candidates.push([entry.distanceTo(ray.ray.origin), mesh]);
    }
    const skinLimit = .022;
    let shellDepth = Infinity;
    if (useSkin && ray.ray.intersectBox(smoothSkin.geometry.boundingBox, entry)) {
      smoothSkin.raycast(ray,hits);
      for (const hit of hits) shellDepth = Math.min(shellDepth,hit.distance);
    }
    candidates.sort((a, b) => a[0] - b[0]);
    let closest = Infinity,
      match = null;
    for (const [distance, mesh] of candidates) {
      if (distance > closest) break;
      hits.length = 0;
      mesh.raycast(ray, hits);
      let first = Infinity;
      const surface = mesh.material.uniforms.cut.value && mesh.geometry.attributes.surface;
      const unrenderedPatch = useSkin && mesh.userData.item.system === "Skin" && !mesh.visible;
      for (const hit of hits) {
        // The smooth shell may differ from the authoritative region meshes.
        // Admit only a surface at the shell, and never pick through opaque skin.
        if (unrenderedPatch
            ? Math.abs(hit.distance-shellDepth) > skinLimit
            : hit.distance > shellDepth+.0005) continue;
        if (hit.distance >= first || hit.distance > closest || !notClipped(hit.point)) continue;
        if (surface) {
          const {a,b,c}=hit.face;
          const bary=hit.barycoord;
          const value=bary ? surface.getX(a)*bary.x+surface.getX(b)*bary.y+surface.getX(c)*bary.z :
            Math.min(surface.getX(a),surface.getX(b),surface.getX(c));
          if (value>.995) continue;
        }
        first=hit.distance;
      }
      if (!Number.isFinite(first)) continue;
      const item=mesh.userData.item, alpha=mesh.material.uniforms.opacity.value;
      if (layers && alpha<1) layers.push({item, distance:first, alpha});
      else if(first<closest) { closest=first; match=item; }
    }
    if (!layers) return match;
    // Keep only surfaces in front of the first opaque triangle. Duplicate
    // triangles or overlapping pieces of one system do not multiply choices.
    if(match) layers.push({item:match,distance:closest,alpha:1});
    layers.sort((a,b)=>a.distance-b.distance);
    const seen=new Set();
    let remaining=1;
    for (let i=0;i<layers.length;) {
      const hit=layers[i];
      const skip=hit.distance>closest || remaining<0.04 || seen.has(hit.item.system);
      if(skip)layers.splice(i,1);
      else {seen.add(hit.item.system);i++}
      remaining*=1-hit.alpha;
    }
    return layers[0]?.item;
  }
  function hitOptions(x,y,touch) {
    const hits=[];
    const main=pick(x,y,hits);
    const stroke=nerves.pickStroke(renderer,camera,x,y,w,h,touch);
    if(stroke) {
      const duplicate=hits.findIndex(h=>h.item===stroke.item);
      if(duplicate>=0)hits.splice(duplicate,1);
      if (stroke.near && hits.length) hits.push(stroke);
      else hits.unshift(stroke);
    }
    // At finger scale a thin, opaque nerve can cover the exact contact.
    // Only offer adjacent tissue if it is itself frontmost at a nearby pixel.
    if(touch && main && /^(Nerves|Wnerves)$/.test(main.system) && hits.length===1) {
      for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]) {
        const adjacent=pick(x+dx,y+dy);
        if(adjacent && adjacent.system!==main.system) {
          hits.push({item:adjacent,near:true});
          break;
        }
      }
    }
    return hits;
  }
  // A one-pixel ID pass uses the same deformed vertices as the organ player.
  const organPickScene = new T.Scene();
  const organPickPixel = new Uint8Array(4);
  let organPickTarget, organPickCamera;
  const organPickMeshes = new Map();
  function clearOrganHit() {
    organPickScene.clear();
    for (const mesh of organPickMeshes.values()) mesh.material.dispose();
    organPickMeshes.clear();
  }
  let organPreview;
  function setOrganPreview(part) {
    if (organPreview) {
      scene.remove(organPreview);
      organPreview.material.dispose();
      organPreview=null;
    }
    if (part?.mesh) {
      const material=new T.ShaderMaterial({
        vertexShader:vertex,
        fragmentShader:`void main(){
          if(fract((gl_FragCoord.x+gl_FragCoord.y)/8.)<.67) discard;
          gl_FragColor=vec4(1.,.76,.29,.60);
        }`,
        uniforms:part.mesh.material.uniforms, side:T.FrontSide,
        depthFunc:T.GreaterDepth, depthWrite:false, transparent:true,
      });
      organPreview=new T.Mesh(part.mesh.geometry,material);
      organPreview.frustumCulled=false;
      organPreview.renderOrder=4;
      scene.add(organPreview);
    }
    invalidate();
  }
  function organHit(rows, x, y) {
    if (!renderer || renderer.getContext().isContextLost() ||
        !Number.isFinite(x) || !Number.isFinite(y) || x < 0 || y < 0 || x >= w || y >= h) return null;
    organPickTarget ??= new T.WebGLRenderTarget(1, 1);
    organPickCamera ??= camera.clone();
    for (const a of rows) {
      if (!a.mesh) continue;
      let proxy = organPickMeshes.get(a);
      if (!proxy) {
        const id = a.index + 1;
        const value = new T.Vector3((id & 255) / 255, ((id >> 8) & 255) / 255, (id >> 16) / 255);
        const material = new T.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: "uniform vec3 identity; void main(){gl_FragColor=vec4(identity,1.);}",
          uniforms: {...a.mesh.material.uniforms, identity: {value}},
          side: T.DoubleSide,
        });
        proxy = new T.Mesh(a.mesh.geometry, material);
        proxy.frustumCulled = false;
        organPickMeshes.set(a, proxy);
        organPickScene.add(proxy);
      }
      proxy.geometry = a.mesh.geometry;
      proxy.visible = a.mesh.visible;
    }
    organPickCamera.copy(camera);
    const view = camera.view?.enabled ? camera.view : null;
    organPickCamera.setViewOffset(w,h,x-.5+(view?.offsetX ?? 0),y-.5+(view?.offsetY ?? 0),1,1);
    const target = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(organPickTarget);
      renderer.render(organPickScene, organPickCamera);
      renderer.readRenderTargetPixels(organPickTarget, 0, 0, 1, 1, organPickPixel);
    } finally {
      renderer.setRenderTarget(target);
    }
    const [r,g,b] = organPickPixel;
    return items[(r | g << 8 | b << 16) - 1] ?? null;
  }
  let down = null,
    hoverTimer;
  canvas.onpointerdown = (e) => {
    clearTimeout(hoverTimer);
    down = e.isPrimary ? [e.clientX, e.clientY] : null;
  };
  canvas.onpointerup = (e) => {
    if (
      down &&
      e.button === 0 &&
      Math.hypot(e.clientX - down[0], e.clientY - down[1]) < (e.pointerType === "touch" ? 9 : 4) &&
      !motion
    )
    {
      const {offsetX:x,offsetY:y} = e;
      if (document.body.dataset.lesson === "cycle") callbacks.click(null, null, x, y);
      else {
        const hits=hitOptions(x,y,e.pointerType==="touch");
        callbacks.click(hits[0]?.item,hits);
      }
    }
    down = null;
  };
  canvas.onpointercancel = () => {
    down = null;
  };
  canvas.onpointerleave = () => {
    clearTimeout(hoverTimer);
    el("hover").style.display = "none";
  };
  canvas.onpointermove = (e) => {
    if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 9) down = null;
    clearTimeout(hoverTimer);
    const tip = el("hover");
    tip.style.display = "none";
    if (e.buttons || motion || e.pointerType === "touch" || document.body.dataset.lesson === "cycle") return;
    hoverTimer = setTimeout(() => {
      const a = nerves.pickStroke(renderer,camera,e.offsetX,e.offsetY,w,h,false)?.item || pick(e.offsetX, e.offsetY);
      if (a) {
        tip.textContent = [a.side, a.name].filter(Boolean).join(" · ");
        tip.style.display = "block";
        tip.style.left = Math.min(w - tip.offsetWidth - 5, e.offsetX + 14) + "px";
        tip.style.top = Math.max(0, e.offsetY - 38) + "px";
      }
    }, 95);
  };
  resize();
  return {
    scene,
    materialMap,
    originals,
    quality() {
      originals.update(shown);
      detailFor(focus);
      reportDetail();
      resize(true);
    },
    slice(coords) {
      plane = !!coords;
      section.fromArray(coords || [0, 0, 0, 0]);
      updateSkin();
    },
    photo() {
      invalidate();
      draw();
      const out = document.createElement("canvas");
      const scale = Math.min(1, 900 / Math.max(canvas.width, canvas.height));
      out.width = Math.max(1, Math.round(canvas.width * scale));
      out.height = Math.max(1, Math.round(canvas.height * scale));
      const ctx = out.getContext("2d");
      ctx.fillStyle = "#161f29";
      ctx.fillRect(0, 0, out.width, out.height);
      ctx.drawImage(canvas, 0, 0, out.width, out.height);
      return out;
    },
    nerves,
    organHit,
    clearOrganHit,
    setOrganPreview,
    get skinRegions() { return splitSkin; },
    setSkinRegions,
    project,
    invalidate,
    oblique(turn, elevation) {
      fitted = false;
      const delta = camera.position.clone().sub(controls.target);
      delta.applyAxisAngle(new V(0, 1, 0), turn);
      delta.y += 4 * elevation;
      camera.position.copy(controls.target).add(delta.normalize().multiplyScalar(4));
      controls.update();
      camera.updateMatrixWorld();
      invalidate();
    },
    load,
    resize,
    fit,
    fitScreen,
    angle,
    zoom,
    display,
    draw,
    poseAt,
    cameraView: (coords, height, i) => cameraView(new V(...coords), height, i),
    size: () => [w, h],
    save: () => [camera.position.toArray(), controls.target.toArray(), camera.zoom],
    restore: ([pos, target, z]) => {
      stopFocus();
      fitted = false;
      camera.position.fromArray(pos);
      controls.target.fromArray(target);
      camera.zoom = z;
      camera.updateProjectionMatrix();
      syncCycleOffset();
      controls.update();
      invalidate();
    },
  };
}

