import {bindPick,rim} from "./tissue-pick.js";
import {rotation} from "./drag.js";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// Radii and lengths are exaggerated so adjacent layers remain visible on a phone.
const models = [
  [
    "Muscular Artery",
    "20-1-structure-and-function-of-blood-vessels",
    [
      [
        "Tunica externa",
        "Connective tissue supports the vessel and anchors it to surrounding tissues.",
        0xd7b185,
      ],
      ["Tunica media", "Smooth muscle changes the diameter of the lumen.", 0xe06358],
      ["Tunica intima", "The inner coat includes the endothelium that faces the blood.", 0xffb49e],
    ],
  ],
  [
    "Skeletal Muscle",
    "10-2-skeletal-muscle",
    [
      ["Epimysium", "The outer connective tissue surrounds the whole muscle.", 0xd7cbc0],
      ["Perimysium", "Each sleeve surrounds a bundle of muscle fibers called a fascicle.", 0xefba91],
      ["Endomysium", "A delicate connective tissue layer surrounds each muscle fiber.", 0xffd8b4],
      [
        "Muscle fiber",
        "Each fiber is a muscle cell. Bundles of myofibrils inside it produce contraction.",
        0xd95648,
      ],
    ],
  ],
  [
    "Peripheral Nerve",
    "13-4-the-peripheral-nervous-system",
    [
      ["Epineurium", "The outer connective tissue binds fascicles into a nerve.", 0xb99678],
      ["Perineurium", "This sheath encloses one fascicle of nerve fibers.", 0xffdea0],
      [
        "Endoneurium",
        "Fine connective tissue surrounds individual nerve fibers within a fascicle.",
        0xe5b267,
      ],
      ["Nerve fiber", "The gold core represents an axon. The pale sleeve represents myelin in this example of a myelinated fiber.", 0xffe36c],
    ],
  ],
  [
    "Compact Bone",
    "6-3-bone-structure",
    [
      [
        "Concentric lamellae",
        "Rings of mineralized bone matrix surround a central canal. Alternating colors separate the rings.",
        0xe2c69a,
      ],
      [
        "Central canal",
        "The channel at the center of an osteon carries blood vessels and nerves. The colored tubes represent its contents.",
        0xdc5d54,
      ],
    ],
  ],
];
let renderer;
export function micro(el) {
  el.innerHTML = `<h3>Tissue Models</h3><div class="cutaways" role="group" aria-label="Tissue model">${models
    .map(([title], i) => `<button data-cut="${i}">${title}</button>`)
    .join(
      "",
    )}</div><p>Tap a layer to identify it. Tap again to clear. Drag to turn or pinch to zoom.</p><div class="micro-layout"><div id="tissue" aria-label="Interactive cutaway"><strong id="selection-name" role="status"></strong></div><div><div id="tissue-layers" ></div><button id="rebuild">Show all layers</button></div></div><p id="layer-fact"></p><button id="orient">Reset angle and zoom</button><p>Schematic cutaways. Colors, spacing and proportions are illustrative. <a target="_blank" rel="noopener noreferrer">OpenStax reference ↗</a></p>`;
  const $ = (q) => el.querySelector(q);
  const width = 460,
    height = 280;
  renderer ??= new T.WebGLRenderer({ antialias: true });
  const canvas = renderer.domElement;
  renderer.setSize(width * 2, height * 2, false);
  $("#tissue").prepend(canvas);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, width / height, 0.1, 100);
  const controls = new OrbitControls(camera, canvas);rotation(controls);
  controls.enablePan = false;
  controls.minDistance = 2;
  controls.maxDistance = 13;
  scene.background = new T.Color("#101722");
  const key = new T.DirectionalLight(0xffffff, 1.85);
  key.position.set(5, 7, 4);
  scene.add(key, new T.HemisphereLight(0xfff6ec, 0x8f97ac, 1.55));
  const root = new T.Group();
  root.rotation.z = -1.40;
  scene.add(root);
  let groups = [],
    selected = -1,
    parts;
  const outline=rim(renderer,scene,camera);
  const render=()=>outline.draw(groups,selected);
  const choose=i=>highlight(i===selected?-1:i);
  const unbind=bindPick(canvas,camera,()=>groups.filter(g=>g.visible).flatMap(g=>g.children),choose);
  const reset=()=>{camera.position.set(2.82,1.08,3.76);controls.update();render()};
  controls.addEventListener("change", render);
  function clear() {
    root.traverse((o) => {
      if (o.isMesh || o.isLine) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    root.clear();
    groups = [];
  }
  function tube(k, x, z, r, inner, base, end, color = parts[k][2]) {
    const profile = [
      [inner, base],
      [r, base],
      [r, end],
      [inner, end],
      [inner, base],
    ].map((p) => new T.Vector2(...p));
    const geom = new T.LatheGeometry(profile, r > 0.2 ? 80 : 24);
    const mesh = new T.Mesh(geom, new T.MeshStandardMaterial({ color, roughness:.68, side: T.DoubleSide }));
    mesh.position.set(x, 0, z);
    mesh.userData.layer=k;
    groups[k].add(mesh);
  }
  function highlight(k) {
    selected=k;
    const count=groups.filter(g=>g.visible).length;
    for(const [i,g] of groups.entries()){
      const active=i===k;
      for(const mesh of g.children){
        mesh.material.emissive.setHex(active?0x14100c:0);
        mesh.material.color.copy(mesh.userData.base??=mesh.material.color.clone()).multiplyScalar(active||k<0?1:.77);
      }
      const [b,toggle]=$("#tissue-layers").children[i].children;
      b.textContent=(active?"✓ ":"")+parts[i][0];
      b.setAttribute("aria-pressed",String(active));
      b.style.setProperty("--tissue-color","#"+parts[i][2].toString(16).padStart(6,"0"));
      b.disabled=!g.visible;
      toggle.textContent=g.visible?"Hide":"Show";
      toggle.disabled=g.visible&&count===1;
      toggle.setAttribute("aria-label",toggle.textContent+" "+parts[i][0]);
    }
    $("#selection-name").textContent=k<0?"Tap a visible layer": "Selected · "+parts[k][0]+(count===1?" · Last visible layer":"");
    $("#layer-fact").textContent=parts[k]?.[1]??"";
    $("#rebuild").disabled=count===groups.length;
    render();
  }
  function load() {
    clear();
    const type = current;el.querySelectorAll("[data-cut]").forEach(b=>b.setAttribute("aria-pressed",String(+b.dataset.cut===type)));
    parts = models[type][2];
    $("a").href = "https://openstax.org/books/anatomy-and-physiology-2e/pages/" + models[type][1];
    $("#tissue-layers").replaceChildren();
    for (const [i, [name]] of parts.entries()) {
      const group = new T.Group();
      groups.push(group);
      root.add(group);
      const b = document.createElement("button");
      b.textContent = name;
      b.onclick = () => choose(i);
      const row=document.createElement("div"),toggle=document.createElement("button");
      toggle.onclick=()=>{
        if(group.visible&&groups.filter(g=>g.visible).length===1)return;
        group.visible=!group.visible;
        highlight(group.visible?i:selected===i?groups.findIndex(g=>g.visible):selected);
        if(toggle.disabled)b.focus({preventScroll:true});
      };
      row.append(b,toggle);
      $("#tissue-layers").append(row);
    }
    if (type === 0) {
      tube(0, 0, 0, 0.94, 0.76, -1.75, 0.25);
      tube(1, 0, 0, 0.76, 0.5, -1.75, 1.02);
      tube(2, 0, 0, 0.5, 0.445, -1.75, 1.75);
    } else if (type === 3) {
      for (let i = 0; i < 6; i++)
        tube(
          0,
          0,
          0,
          0.94 - 0.11 * i,
          0.83 - 0.11 * i,
          -1.6,
          -0.10 + i * 0.26,
          i % 2 ? 0xc99360 : 0xf0d2a9,
        );
      tube(1, 0.12, 0, 0.12, 0.065, -1.6, 1.73);
      tube(1, -0.115, 0.06, 0.11, 0.058, -1.6, 1.69, 0x5b91c3);
      tube(1, -0.09, -0.14, 0.06, 0, -1.6, 1.68, 0xffd766);
    } else {
      tube(0, 0, 0, 0.97, 0.9, -1.75, 0.08);
      const ring = (j, r) => [
        j ? r * Math.cos((j * Math.PI) / 3) : 0,
        j ? r * Math.sin((j * Math.PI) / 3) : 0,
      ];
      for (let j = 0; j < 7; j++) {
        const [x, z] = ring(j, 0.59),
          end = j ? 0.49 : 1.10;
        tube(1, x, z, 0.286, 0.255, -1.75, end);
        for (let n = 0; n < 7; n++) {
          const [a, b] = ring(n, 0.16);
          tube(2, x + a, z + b, 0.078, 0.061, -1.75, end + 0.24);
          const tip=end + 0.43 + (n ? 0 : 0.19);
          if(type===2){
            tube(3,x+a,z+b,.06,.035,-1.75,tip-.06,0xffe6a2);
            tube(3,x+a,z+b,.035,0,-1.75,tip,0xe8a431);
          }else tube(3,x+a,z+b,.06,0,-1.75,tip);
        }
      }
    }
    selected=-1;reset();
    highlight(-1);
  }
  // A sticky canvas can hide the focused row from native scrollIntoView.
  function reveal(row){
    const scroller=el.closest("#study-scroll");
    if(!scroller || !row)return;
    const frame=scroller.getBoundingClientRect(),r=row.getBoundingClientRect();
    const preview=$("#tissue").getBoundingClientRect();
    const start=Math.max(frame.top,r.left<preview.right-1?preview.bottom:frame.top)+5;
    if(r.top<start)scroller.scrollTop-=start-r.top;
    else if(r.bottom>frame.bottom-4)scroller.scrollTop+=r.bottom-frame.bottom+4;
  }
  $("#tissue-layers").onfocusin=e=>reveal(e.target.closest("#tissue-layers>div"));
  let current=0;el.querySelectorAll("[data-cut]").forEach(b=>b.onclick=()=>{current=+b.dataset.cut;load()});
  $("#rebuild").onclick=()=>{
    groups.forEach(g=>g.visible=true);
    highlight(selected);
    const row=$("#tissue-layers").children[Math.max(0,selected)];
    row.firstChild.focus({preventScroll:true});
    const scroll=el.closest("#study-scroll"),box=scroll.getBoundingClientRect();
    const menu=$(".cutaways").getBoundingClientRect();
    if(menu.top<box.top && menu.bottom>box.top)scroll.scrollTop+=$(".micro-layout").getBoundingClientRect().top-box.top;
    reveal(row);
  };
  $("#orient").onclick=reset;
  canvas.tabIndex=0;
  canvas.setAttribute("aria-label","Cutaway. Arrow keys rotate. Plus and minus zoom.");
  canvas.onkeydown=e=>{
    if(e.key==="Escape"&&selected>=0){e.preventDefault();e.stopPropagation();highlight(-1);return}
    const dir={ArrowUp:[0,-.16],ArrowDown:[0,.16],ArrowLeft:[-.16,0],ArrowRight:[.16,0],"+":[0,0,.86],"=":[0,0,.86],"-":[0,0,1.15]}[e.key];
    if(!dir)return;
    e.preventDefault();e.stopPropagation();
    const orbit=new T.Spherical().setFromVector3(camera.position);
    orbit.theta+=dir[0];orbit.phi+=dir[1];orbit.radius*=dir[2]||1;
    camera.position.setFromSpherical(orbit.makeSafe());controls.update();
  };
  load();
  return () => {
    unbind();outline.dispose();controls.dispose();
    clear();
    canvas.onkeydown=null;canvas.remove();
    renderer.renderLists.dispose();
  };
}
