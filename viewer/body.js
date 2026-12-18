import * as T from "three";
import { effortMap } from "./actions.js";
import { normalAt, direction, textileVertex, textileFragment } from "./surfaces.js";
import { matrices, points, rest, sides, clamp, baseOf } from "./kinematics.js";
import { readAsset, meshBytes, packed } from "./mobile.js";
import { transformGeometry } from "./geometry-codec.js";

const vertex = `
${textileVertex}
attribute vec3 flow;
attribute vec4 bind;
attribute vec3 info;
uniform mat4 bones[51];
uniform sampler2D energy;
uniform float shell,mass,fat,garment,covered;
varying float coveredSkin;
varying vec3 sideNormal;
varying vec3 n;
varying vec4 feature;
varying vec3 loc;
void main(){
 vec3 p=position;
 // Keep the garment mask in bind space so it follows both moving thighs.
 coveredSkin = covered * float(bind.x < 2. || bind.x == 3. || bind.x == 4. || (bind.x >= 24. && bind.x <= 26.) || bind.x == 46.);

 vec2 surfaceInfo=info.yz/255.;
 mapSurface(position,normal,normalize(flow));
 float a=abs(p.x);
 float e=texelFetch(energy,ivec2(int(info.x),0),0).r;
 vec3 shape=normalize(normal);
 float soft=(1.-smoothstep(1.42,1.58,p.y))*(1.-smoothstep(.15,.23,a)*(1.-smoothstep(.78,.94,p.y)));
 if(mass==0. && shell<.5){
   if(bind.w>.5)p+=shape*(bind.w*(1.-surfaceInfo.x)*.0018*e*soft);
 }else{
 float arm=step(.174,a)*smoothstep(.865,.968,p.y)*(1.-smoothstep(1.37,1.48,p.y));
 float trunk=smoothstep(.72,.92,p.y)*(1.-smoothstep(1.29,1.49,p.y))*(1.-arm);
 float limb=(1.-smoothstep(.15,.19,a))*smoothstep(.055,.24,p.y)*(1.-smoothstep(.81,.94,p.y));
 float fullness=arm*.013+limb*.016+trunk*.019;
 float bulge=bind.w*(1.-surfaceInfo.x)*(.005*mass+.0018*e)*soft;
 if(shell>.5){
   float belly=trunk*smoothstep(.015,.094,p.z)*(1.-smoothstep(1.08,1.25,p.y));
   float extra=fat*(.012*arm+.024*limb+.033*trunk+.036*belly+.005*smoothstep(1.4,1.57,p.y));
   p+=shape*(fullness*mass+extra+.001);
   if(garment>.5) {
     p+=shape*.004;
     // Smooth the centre front into a fabric panel without inflating the seat.
     float centre = (1.-smoothstep(.041,.092,a))*smoothstep(.708,.756,p.y)*(1.-smoothstep(.85,.94,p.y));
     float front = smoothstep(-.012,.040,p.z);
     p.z=mix(p.z,.086 - .003*smoothstep(.0,.08,a) + .012*mass + .035*fat,centre*front);
   }
 }else if(bind.w>.5){
   p+=shape*bulge;
   float cx=sign(p.x)*(arm*(.17+max(0.,1.38-p.y)*.201)+limb*.081);
   vec2 delta=vec2(p.x-cx,p.z+.019);
   p.xz+=delta*mass*soft*(.073*trunk+.097*limb+.105*arm);
 }
 }
 mat4 m=bones[int(bind.x)]*(1.-bind.z)+bones[int(bind.y)]*bind.z;
 n=normalMatrix*(mat3(m)*normal);
 sideNormal=normalMatrix*mat3(bones[1])*vec3(sign(position.x),.18,0.);
 loc=position;
 feature=vec4(e,surfaceInfo,bind.w);
 gl_Position=projectionMatrix*(modelViewMatrix*(m*vec4(p,1.)));
}`;
const fragment = `
varying vec3 n,loc;
varying float coveredSkin;
varying vec4 feature;
uniform float shell,opacity,garment;
uniform vec2 shoulderLift;
varying vec3 sideNormal;
${textileFragment}
uniform vec3 tone;
void main(){
 vec3 nn=normalize(n)*(gl_FrontFacing?1.:-1.);
 float type=feature.w<.5?3.:1.;
 vec3 color=type==3.?vec3(.955,.881,.745):vec3(.765,.247,.201);
 float activeAmount=smoothstep(.035,.87,feature.x)*.96;
 if(shell>.5){
   color=tone;type=6.;activeAmount=0.;
   float lift=loc.x<0. ? shoulderLift.x : shoulderLift.y;
   if(lift>0. && garment<.5){
     float lateral=smoothstep(.106,.146,abs(loc.x))*(1.-smoothstep(.216,.24,abs(loc.x)));
     float axilla=smoothstep(1.12,1.22,loc.y)*(1.-smoothstep(1.31,1.40,loc.y));
     float depth=1.-smoothstep(.047,.089,abs(loc.z+.018));
     float amount=lateral*axilla*depth*.89*smoothstep(20.,55.,lift);
     nn=normalize(mix(nn,normalize(sideNormal),amount));
   }
   if(garment>.5){
     if(loc.y<.61 || loc.y>1.012) discard;
     float hem=1.-smoothstep(.618,.632,loc.y);
     float band=smoothstep(.990,.999,loc.y);
     color=mix(vec3(.075,.125,.17),vec3(.12,.24,.28),max(hem,band));
   }else if(coveredSkin>.5 && loc.y>.616 && loc.y<1.006){
     discard;
   }
 }
 vec3 lit=surfaceLight(nn,color,type,feature.y,feature.z*.53,activeAmount);
 if(garment>.5) {
   // Skin normals and anatomical texture do not describe the fabric spanning the front.
   float panel=(1.-smoothstep(.040,.085,abs(loc.x)))*smoothstep(.695,.75,loc.y)
     *(1.-smoothstep(.847,.923,loc.y))*smoothstep(-.018,.029,loc.z);
   lit=mix(lit,vec3(.055,.098,.139)*(.9+.1*smoothstep(.74,.86,loc.y)),panel);
 }
 gl_FragColor=vec4(lit,opacity);
}`;
// Keep the long-lived playback callback outside the parser scope. Otherwise
// a shared closure environment can keep the entire decoded source alive.
function setDetailLevels(g, fast) {
  const full = g.index;
  g.userData.detail = low => g.setIndex(low ? fast : full);
}
function parse(buf, items) {
  const axes = items.map(direction);
  // Add the shoulder girdle without invalidating the packed 47-link assets.
  const girdle = items.map(a=>{
    const blade=a.side==="Right"?47:48;
    if(a.name==="Scapula")return blade;
    if(a.name==="Clavicle")return blade+2;
    if(/^(Infraspinatus|Supraspinatus|Teres minor|Teres major|Subscapularis|Rhomboid major|Rhomboid minor)$/.test(a.name))return -blade;
    return 0;
  });
  const src = new DataView(buf);
  let off = 0;
  // Index copies allow the decoded interleaved source buffer to be freed.
  const indexArray = (n,offset,count) => {
    const input=new Uint32Array(buf,offset,count);
    return n<=65535 ? new Uint16Array(input) : input.slice();
  };
  const shapes = Array.from({ length: 3 }, () => {
    const n = src.getUint32(off, true),
      count = src.getUint32(off + 4, true);
    off += 8;
    const pos = new Float32Array(3 * n),
      bind = new Float32Array(4 * n),
      info = new Uint16Array(3 * n);
    const normals = new Float32Array(n * 3),
      flow = new Int8Array(n * 3);
    for (let i = 0; i < n; i++, off += 16) {
      const axis = axes[src.getUint16(off + 6, true)];
      flow[i * 3] = Math.round(axis.x * 127);
      flow[i * 3 + 1] = Math.round(axis.y * 127);
      flow[i * 3 + 2] = Math.round(axis.z * 127);
      normalAt(normals, i * 3, src.getUint8(off + 14), src.getUint8(off + 15));
      for (let k = 0; k < 3; k++) pos[3 * i + k] = src.getInt16(off + 2 * k, true) / 16000;
      info[3 * i] = src.getUint16(off + 6, true);
      info[3 * i + 1] = src.getUint8(off + 12);
      info[3 * i + 2] = src.getUint8(off + 13);
      bind[4 * i] = src.getUint8(off + 8);
      bind[4 * i + 1] = src.getUint8(off + 9);
      bind[4 * i + 2] = src.getUint8(off + 10) / 255;
      bind[4 * i + 3] = src.getUint8(off + 11);
      const shift=girdle[info[3*i]];
      if(shift>0)bind[4*i]=bind[4*i+1]=shift;
      if(shift<0){
        const x=Math.abs(pos[3*i]);
        bind[4*i]=x<.08?1:-shift;
        bind[4*i+1]=x<.08?-shift:(pos[3*i]<0?6:28);
        bind[4*i+2]=x<.08?T.MathUtils.smoothstep(x,.015,.08):T.MathUtils.smoothstep(x,.134,.18);
      }
    }
    const idx = indexArray(n,off,count);
    off += count * 4;
    const g = new T.BufferGeometry();
    g.setIndex(new T.BufferAttribute(idx, 1));
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("bind", new T.BufferAttribute(bind, 4));
    g.setAttribute("info", new T.BufferAttribute(info, 3));
    g.setAttribute("normal", new T.BufferAttribute(normals, 3));
    g.setAttribute("flow", new T.BufferAttribute(flow, 3, true));
    return g;
  });
  if (off < buf.byteLength)
    for (const g of shapes) {
      const count = src.getUint32(off, true);
      const idx = indexArray(g.attributes.position.count, off + 4, count);
      setDetailLevels(g, new T.BufferAttribute(idx, 1));
      off += 4 + 4 * count;
    }
  return shapes;
}
function box(size, color) {
  return new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color }));
}
function groundModel() {
  const group = new T.Group(), ground = new T.Group();
  const steps = [
    [[0.68, 0.012, 0.298], 0x415466, 0, 0],
    [[0.68, 0.006, 0.012], 0x70988f, 0.007, 0.141],
    [[0.68, 0.14, 0.008], 0x273442, -0.071, null],
  ].map(([size, color, y, z]) => {
    const mesh = new T.InstancedMesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({color}), 10);
    mesh.frustumCulled = false;
    ground.add(mesh);
    return {mesh, y, z};
  });
  let rise, stride;
  const plane = new T.Group();
  const floor = box([0.78, 0.012, 2.9], 0x30404e);
  floor.position.y = -0.008;
  const grid = new T.GridHelper(3, 24, 0x4f6974, 0x435662);
  grid.scale.x = 0.26;
  plane.add(floor, grid);
  group.add(ground, plane);
  // The orthographic stage is a contact guide. Reserve the rear half of
  // depth for it so the uphill end never masks the legs from either end.
  // Preserve depth between steps and keep all screen positions unchanged.
  const behindBody = shader => {
    const project = "#include <project_vertex>";
    shader.vertexShader = shader.vertexShader.replace(project,
      project + "\n gl_Position.z = 0.5 * (gl_Position.z + gl_Position.w);");
  };
  group.traverse(obj => {
    if (obj.material) obj.material.onBeforeCompile = behindBody;
  });
  return {
    group,
    update(g, t, skin, p) {
      // Skin extends about 11 mm below the dissected sole, more on toe-off.
      group.position.y = skin ? -(g ? 0.015 : 0.011 + 0.009 * Math.max(0, p.Right.planted?.pitch || 0)) : 0;
      plane.visible = !g?.stairs;
      ground.visible = !!g?.stairs;
      if (g?.stairs) {
        if (rise !== g.rise || stride !== g.stride) {
          rise = g.rise;
          stride = g.stride;
          const transform = new T.Matrix4();
          for (const {mesh, y, z} of steps) {
            const offset = z ?? -Math.sign(rise) * 0.146;
            for (let i = -4; i <= 5; i++)
              mesh.setMatrixAt(i + 4, transform.makeTranslation(0, i * rise + y, i * stride * 0.5 + offset));
            mesh.instanceMatrix.needsUpdate = true;
          }
        }
        const d = g.duty - ((2 * t) % 1);
        ground.position.set(0, d * rise - 0.006, d * stride * 0.5 + (skin && rise>0 ? .062 : .029));
      } else {
        plane.rotation.x = g ? -Math.atan2(g.rise, g.stride * 0.5) : 0;
        plane.position.y = 0.002;
        // Whole grid intervals per stride keep the moving floor seamless.
        const distance = g ? Math.hypot(g.stride, 2 * g.rise) : 0;
        const intervals = Math.round(distance / 0.125);
        const spacing = intervals ? distance / intervals : 0.125;
        grid.scale.z = spacing / 0.125;
        grid.position.z = -((t * intervals) % 1) * spacing;
      }
    },
  };
}
// Reuse the registered BodyParts3D FJ2810 surface already installed in body.bin.
export async function loadSkinSurface() {
  const response = await readAsset("body.bin");
  if (!response.ok) throw Error("Missing registered skin surface");
  const raw = await meshBytes(response);
  const buf = packed || window.strataPacked ? transformGeometry(new Uint8Array(raw), null).buffer : raw;
  const view = new DataView(buf);
  let offset = 0;
  for (let i=0; i<2; i++) {
    offset += 8 + 16*view.getUint32(offset,true) + 4*view.getUint32(offset+4,true);
  }
  const n = view.getUint32(offset,true), count = view.getUint32(offset+4,true);
  offset += 8;
  const points = new Float32Array(n*3);
  const normals = new Int16Array(n*3);
  for (let i=0; i<n; i++, offset+=16) {
    for (let axis=0; axis<3; axis++) points[3*i+axis] = view.getInt16(offset+2*axis,true)/16000;
    normalAt(normals,3*i,view.getUint8(offset+14),view.getUint8(offset+15),32767);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position",new T.BufferAttribute(points,3));
  geo.setAttribute("normal",new T.BufferAttribute(normals,3,true));
  geo.setAttribute("surface",new T.BufferAttribute(new Uint8Array(n*2),2,true));
  const index = new Uint32Array(buf,offset,count);
  geo.setIndex(new T.BufferAttribute(n<=65535 ? new Uint16Array(index) : index.slice(),1));
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}
export async function makeBody(atlas, items) {
  const response = await readAsset("body.bin");
  if (!response.ok) throw Error("Missing body mesh");
  const raw = await meshBytes(response);
  const shapes = parse(
    packed || window.strataPacked ? transformGeometry(new Uint8Array(raw), null).buffer : raw,
    items,
  );
  atlas.scene.userData.playback = (low) => shapes.forEach((g) => g.userData.detail?.(low));
  const bones = matrices(rest()),
    root = new T.Group();
  const bytes = new Uint8Array(2048),
    energy = new T.DataTexture(bytes, bytes.length, 1, T.RedFormat);
  energy.needsUpdate = true;
  const meshes = shapes.map((geometry, i) => {
    const uniforms = {
      ...atlas.materialMap,
      bones: { value: bones },
      energy: { value: energy },
      mass: { value: 0 },
      fat: { value: 0 },
      tone: { value: new T.Vector3() },
      shell: { value: +(i === 2) },
      garment: {value:0},
      covered: {value:0},
      shoulderLift: {value:new T.Vector2()},
      opacity: { value: 1 },
    };
    const material = new T.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: fragment,
      side: i === 2 ? T.FrontSide : T.DoubleSide,
    });
    const mesh = new T.Mesh(geometry, material);
    mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  });
  const shellGeometry = shapes[2];
  const shortsGeometry = new T.BufferGeometry();
  for (const [name,attribute] of Object.entries(shellGeometry.attributes)) shortsGeometry.setAttribute(name,attribute);
  const shortsIndex = [];
  const shellIndex = shellGeometry.index.array;
  const position = shellGeometry.attributes.position;
  const binding = shellGeometry.attributes.bind;
  // Blend forearm roll continuously across the packed rigid-to-twist seam.
  // Leave the elbow bend and the distal wrist weights intact.
  for (const side of sides) {
    const forearm = baseOf(side) + 4;
    const roll = baseOf(side) + 20;
    for (let i = 0; i < binding.count; i++) {
      if (binding.getX(i) !== forearm) continue;
      const end = binding.getY(i);
      const y = position.getY(i);
      if ((end === forearm || end === roll) && y > .91 && y < 1.04) {
        binding.setY(i, roll);
        binding.setZ(i, 1 - T.MathUtils.smoothstep(y, .91, 1.04));
      }
    }
  }
  const garmentBones = new Set([0, 1]);
  for (const side of sides) {
    const hip = baseOf(side);
    garmentBones.add(hip).add(hip + 1).add(hip + 21);
  }
  // An arm can lie inside the shorts' coordinate bounds in the resting mesh.
  // Restrict garment triangles to the pelvis, trunk and leg skin bindings.
  const garmentVertex = i => {
    const blend = binding.getZ(i);
    return (blend === 1 || garmentBones.has(binding.getX(i))) &&
      (blend === 0 || garmentBones.has(binding.getY(i)));
  };
  for (let i=0; i<shellIndex.length; i+=3) {
    const a=shellIndex[i], b=shellIndex[i+1], c=shellIndex[i+2];
    if (!garmentVertex(a) || !garmentVertex(b) || !garmentVertex(c)) continue;
    const y = [position.getY(a),position.getY(b),position.getY(c)];
    if (Math.min(...y)<=1.012 && Math.max(...y)>=.61) shortsIndex.push(a,b,c);
  }
  shortsGeometry.setIndex(shortsIndex);
  const shellMaterial=meshes[2].material;
  const shorts = new T.Mesh(shortsGeometry,new T.ShaderMaterial({
    uniforms:{...shellMaterial.uniforms,garment:{value:1},opacity:{value:1}},
    vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide
  }));
  shorts.frustumCulled=false;
  root.add(shorts);
  const stage = groundModel();
  root.add(stage.group);
  root.visible = false;
  atlas.scene.add(root);
  const applyCues = effortMap(items);
  let hadEffort = false,
    previousTone = "";
  function update(data, id, t, options) {
    matrices(data.p, bones);
    if (hadEffort) bytes.fill(0);
    applyCues(bytes, data.efforts);
    if (hadEffort || data.efforts.length) energy.needsUpdate = true;
    hadEffort = data.efforts.length > 0;
    const opacity = options.skin / 100;
    meshes.forEach((m, i) => {
      m.visible = i === 2 ? opacity > 0 : opacity < 1 && (i === 0 || !options.skeleton);
      const mat = m.material,
        u = mat.uniforms;
      if (i === 2) {
        const transparent = opacity < 1;
        const side = id === "pose" ? T.DoubleSide : T.FrontSide;
        if (mat.side !== side) {
          mat.side = side;
          mat.needsUpdate = true;
        }
        if (mat.transparent !== transparent) {
          mat.transparent = transparent;
          mat.depthWrite = !transparent;
          mat.needsUpdate = true;
        }
        u.opacity.value = opacity;
        const color = options.tone;
        if (previousTone !== color)
          u.tone.value.set(...[1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16) / 255));
      }
      if (i === 2) u.shoulderLift.value.set(
        id === "pose" ? Math.hypot(data.p.Right.arm,data.p.Right.raise) : 0,
        id === "pose" ? Math.hypot(data.p.Left.arm,data.p.Left.raise) : 0,
      );
      u.mass.value = options.mass / 100;
      u.fat.value = options.fat / 100;
    });
    shorts.visible = options.skin > 0 && options.shorts !== false;
    shellMaterial.uniforms.covered.value = Number(shorts.visible);
    stage.group.visible = id !== "pose";
    previousTone = options.tone;
    if (stage.group.visible) stage.update(data.ground, t, opacity > 0, data.p);
    atlas.invalidate();
  }
  return { root, bones, update, points: (side) => points(bones, side) };
}

