import {applyShift} from "./motion.js";
import * as T from "three";
import { bind } from "./binding.js";
// The system contains cortical surfaces and tract subdivisions as well as nerve paths.
// Leave the entire set available in the normal system view.
export const restingPathOpacity = 65;
export function pathMember(a) {
  return (
    a.system === "Nerves" &&
    !/nucleus/i.test(a.name) &&
    /nerve|plexus|chorda tympani|cauda equina|gangli|sympathetic trunk|optic chiasm|white matter of spinal cord/i.test(
      a.name,
    )
  );
}
export const zones = {
  all: "All paths",
  head: "Head & neck",
  trunk: "Trunk",
  arms: "Arms & hands",
  legs: "Legs & feet",
};
export function zone(a) {
  if (a.region === "Head & neck") return "head";
  if (a.region === "Upper limb") return "arms";
  if (a.region === "Lower limb") return "legs";
  return "trunk";
}
function motionWeight(a, pose) {
  const j = pose.joint;
  if (j === "study" || j === "breath" || j === "hyoid") return 0;
  if (j === "neck" || j === "trunk")
    return j === "trunk" && a.region === "Upper limb" ? 1 : -2;
  if (j === "jaw")
    return /mental nerve|inferior alveolar nerve|mylohyoid/i.test(a.name)
      ? -1
      : 0;
  if (j === "scapula") return -3;
  if (j === "shoulder") return a.max[1] < 1.235 ? 1 : -7;
  if (j === "forearm") return -8;
  if (j === "thumb") return -11;
  if (j === "toes") return -4;
  return -1;
}
export function nerveOverlay(scene, items, invalidate, source) {
  const candidates = items.filter(pathMember);
  let probe = null,
    initialized = false,
    mesh,
    options = { on: false, zone: "all", opacity: restingPathOpacity },
    current = null,
    paths = [],
    bones = null,
    amount = 0;
  const slices = new Map();
  let lastPaths = null;
  const table = new Float32Array(2048 * 4),
    config = new T.DataTexture(table, 2048, 1, T.RGBAFormat, T.FloatType);
  const uniforms = {
    config: { value: config },
    skinned: { value: false },
    bones: { value: Array.from({ length: 51 }, () => new T.Matrix4()) },
    pivot: { value: new T.Vector3() },
    axis: { value: new T.Vector3(1, 0, 0) },
    shift: { value: new T.Vector3() },
    angle: { value: 0 },folded:{value:0},
    span: { value: 1 },
    thickness: { value: 0 },
    opacity: { value: 0.9 },
  };
  function build() {
    // Reuse the same meshes that are already available offline. One draw for all paths.
    const n = candidates.reduce(
      (a, r) => a + r.mesh.geometry.attributes.position.count,
      0,
    );
    const num = candidates.reduce((a, r) => a + r.mesh.geometry.index.count, 0);
    const positions = new Float32Array(n * 3),
      normals = new Float32Array(n * 3),
      links = new Uint16Array(n * 4),
      indices = new Uint32Array(num);
    let start = 0,
      c = 0;
    for (const a of candidates) {
      const g = a.mesh.geometry,
        p = g.attributes.position;
      positions.set(p.array, 3 * start);
      normals.set(g.attributes.normal.array, 3 * start);
      for (let i = 0; i < p.count; i++) {
        const k = (i + start) * 4;
        const [b, d, w] = bind(a, i, p.getX(i), p.getY(i), p.getZ(i));
        links[k] = b;
        links[k + 1] = d;
        links[k + 2] = w;
        links[k + 3] = a.index;
      }
      const begin = c;
      for (const v of g.index.array) indices[c++] = start + v;
      slices.set(a.mesh, indices.subarray(begin, c));
      start += p.count;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.BufferAttribute(positions, 3));
    geo.setAttribute("normal", new T.BufferAttribute(normals, 3));
    geo.setAttribute("link", new T.BufferAttribute(links, 4));
    geo.setIndex(
      new T.BufferAttribute(new Uint32Array(num), 1).setUsage(
        T.DynamicDrawUsage,
      ),
    );
    const vertexShader = `
   attribute vec4 link;
   uniform sampler2D config;
   uniform bool skinned;
   uniform mat4 bones[51];
   uniform vec3 pivot,axis,shift;
   uniform float angle,span,thickness,folded;
   varying vec3 norm;
   varying float chosen;
   ${source.slice(source.indexOf("void bendElbow("), source.indexOf("void main()"))}
   void main(){
    vec4 row=texelFetch(config,ivec2(int(link.w),0),0);
    if(row.x<.5){gl_Position=vec4(3.,3.,3.,1.);return;}
    chosen=row.y;
    vec3 pos=position;
    vec3 n=normal;
    if(skinned){
      float alpha=link.z/255.;
      mat4 m=bones[int(link.x)]*(1.-alpha)+bones[int(link.y)]*alpha;
      pos=(m*vec4(pos,1.)).xyz;
      n=mat3(m)*normal;
    }else{
      float rigid=row.z;
      ${source.slice(source.indexOf("float w=rigid"), source.indexOf("float belly="))}
      if(rigid==-11.)w=smoothstep(.282,.316,abs(pos.x))*(1.-smoothstep(.844,.865,pos.y));
      if(rigid==-7.)w=max(w,1.-smoothstep(1.23,1.34,pos.y));
      float elbowWeight=rigid<0. ? 1.-smoothstep(1.045,1.156,pos.y):0.;
      if(folded>0.)bendElbow(pos,n,elbowWeight);
      pos=turn(pos-pivot,angle*w)+pivot+shift*w;
      n=turn(n,angle*w);
      if(folded<0.)bendElbow(pos,n,elbowWeight);
    }
    norm=normalMatrix*n;
    vec4 view=modelViewMatrix*vec4(pos,1.);
    view.xy+=norm.xy*thickness*(row.w+chosen*.65);
    gl_Position=projectionMatrix*view;
   }`;
    const fragmentShader = `
   varying vec3 norm;
   varying float chosen;
   uniform float opacity;
   void main(){
     vec3 n=normalize(norm);
     float shape=.68+.32*max(0.,dot(n,normalize(vec3(-.48,.66,.7))));
     vec3 color=mix(vec3(1.,.8,.21),vec3(.25,1.,.91),chosen);
     gl_FragColor=vec4(color*shape+vec3(.17,.11,.05),opacity);
   }`;
    const mat = new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: true,
      side: T.FrontSide,
    });
    mesh = new T.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = 100;
    // Depth is still resolved among the paths, even through opaque skin.
    mesh.onBeforeRender = (renderer) => renderer.clearDepth();
    scene.add(mesh);
  }
  // Pick the enlarged on-screen strokes. Restrict the ID pass to the tap area,
  // and keep the ID independent of the highlight that widens selected paths.
  function pickStroke(renderer, camera, x, y, w, h, touch) {
    if (!mesh?.visible || !paths.length || bones || current?.pose) return null;
    if (!probe) {
      const vs = mesh.material.vertexShader
        .replace("varying float chosen;", "varying float chosen, pathId;")
        .replace("chosen=row.y;", "chosen=row.y; pathId=link.w+1.;");
      const fs = `varying float pathId;
      void main(){float id=floor(pathId+.5);gl_FragColor=vec4(mod(id,256.)/255.,floor(id/256.)/255.,0.,1.);}`;
      const layer = new T.Scene();
      const idMesh = new T.Mesh(
        mesh.geometry,
        new T.ShaderMaterial({
          uniforms,
          vertexShader: vs,
          fragmentShader: fs,
        }),
      );
      idMesh.frustumCulled = false;
      layer.add(idMesh);
      probe = {
        layer,
        camera: camera.clone(),
        target: new T.WebGLRenderTarget(7, 7),
        pixels: new Uint8Array(7 * 7 * 4),
      };
    }
    const { layer, target, pixels } = probe;
    const old = renderer.getRenderTarget();
    const view = probe.camera.copy(camera);
    view.setViewOffset(w, h, x - 3.5, y - 3.5, 7, 7);
    try {
      renderer.setRenderTarget(target);
      renderer.render(layer, view);
      renderer.readRenderTargetPixels(target, 0, 0, 7, 7, pixels);
    } finally {
      renderer.setRenderTarget(old);
    }
    let best = touch ? 4.01 : 0.01,
      found = null;
    for (let i = 0; i < 49; i++) {
      const id = pixels[4 * i] + 256 * pixels[4 * i + 1] - 1;
      if (id < 0) continue;
      const d = ((i % 7) - 3) ** 2 + (Math.floor(i / 7) - 3) ** 2;
      if (d < best) {
        best = d;
        found = items[id];
      }
    }
    return found ? {item:found, path:true, near:best>0} : null;
  }
  function phase(t) {
    amount = t;
    const p = current?.pose;
    if (!p || !mesh?.visible) return;
    uniforms.folded.value=p.folded||0;uniforms.angle.value = t * p.radians;
    applyShift(uniforms.shift.value,p,t);
  }
  function sync() {
    if (!initialized) return;
    if (options.on && !mesh) build();
    paths = [];
    if (!mesh) return;
    mesh.visible = options.on;
    if (!options.on) {
      document.body.dataset.paths = "0";
      invalidate();
      return;
    }
    const { pose, selected = [], hidden = [], side, full } = current || {};
    const omit = new Set(hidden),
      pick = new Set(selected);
    const j = pose?.joint;
    const local = pose && !full;
    const region = [
      "elbow",
      "shoulder",
      "wrist",
      "thumb",
      "fingers",
      "forearm",
      "scapula",
    ].includes(j)
      ? "arms"
      : ["knee", "hip", "ankle", "foot", "toes"].includes(j)
        ? "legs"
        : null;
    table.fill(0);
    for (const a of candidates) {
      const z = zone(a);
      if (
        local &&
        region === "arms" &&
        /thoracic nerve|pectoral nerve|thoracodorsal|dorsal scapular/i.test(
          a.name,
        )
      )
        continue;
      if (options.side && a.side && options.side !== a.side) continue;
      if (omit.has(a.index) || (options.zone !== "all" && options.zone !== z))
        continue;
      const follows = !region || (z === region && (!a.side || a.side === side));
      if (
        local &&
        (!follows ||
          (!region &&
            ["jaw", "neck", "hyoid"].includes(j) &&
            z !== "head" &&
            z !== "trunk"))
      )
        continue;
      const i = 4 * a.index;
      table[i] = 1;
      table[i + 1] = +pick.has(a.index);
      table[i + 2] = pose && follows ? motionWeight(a, pose) : 0;
      table[i + 3] = z === "head" ? 0.39 : z === "trunk" ? 0.54 : 0.8;
      paths.push(a.mesh);
    }
    // Only submit triangles in the active region. Reuse the index buffer while
    // changing opacity, moving the model, or changing the highlighted item.
    if (
      !lastPaths ||
      lastPaths.length !== paths.length ||
      paths.some((m, i) => m !== lastPaths[i])
    ) {
      const g = mesh.geometry,
        index = g.index;
      let end = 0;
      for (const m of paths) {
        const slice = slices.get(m);
        index.array.set(slice, end);
        end += slice.length;
      }
      g.setDrawRange(0, end);
      if (end) {
        index.clearUpdateRanges();
        index.addUpdateRange(0, end);
        index.needsUpdate = true;
      }
      lastPaths = paths;
    }
    config.needsUpdate = true;
    uniforms.opacity.value = options.opacity / 100;
    uniforms.skinned.value = !!bones;
    if (bones) uniforms.bones.value = bones;
    if (pose) {
      uniforms.axis.value.fromArray(pose.axis);
      uniforms.pivot.value.fromArray(pose.pivot);
      uniforms.span.value = pose.span;
      phase(amount);
    } else {
      uniforms.angle.value = 0;
      uniforms.shift.value.set(0, 0, 0);
    }
    document.body.dataset.paths = String(paths.length);
    invalidate();
  }
  return {
    pickStroke,
    ready() {
      initialized = true;
      sync();
    },
    configure(o, state) {
      options = o;
      current = state;
      bones = null;
      sync();
    },
    rig(o, matrices, hidden) {
      options = o;
      bones = matrices;
      current = { hidden };
      sync();
    },
    phase,
    beforeDraw(zoom, h) {
      if (mesh?.visible)
        uniforms.thickness.value = Math.min(0.0038, 1.64 / (zoom * h));
    },
    pickable() {
      return paths;
    },
  };
}
