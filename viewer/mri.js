import {mountSwitch} from "./navigation.js";
import {detail,imagePlane,surface,shadePlane} from "./scan-display.js";
import {
  guideAt,
  privateVoxel,
  attachRegions,
  additions,
  nearby,
} from "./imaging-landmarks.js";
import { sectionWindow, regionAt } from "./imaging-regions.js";
import { bodyOverview, masks } from "./imaging-overview.js";
import "./imaging.css";
import { shuffled } from "./workbook.js";
import {
  stations,
  areas,
  centers,
  guides,
  femaleGuides,
  label,
  volume,
} from "./sections.js";
import { schedule } from "./review.js";
export const planes = [
  ["Axial", 0, 1, 2, "RLAP"],
  ["Coronal", 0, 2, 1, "RLSI"],
  ["Sagittal", 1, 2, 0, "APSI"],
];
const clamp = (v, n) => Math.max(0, Math.min(n - 1, Math.round(v)));
const stationKeys = Object.keys(stations);
const options = (arr) =>
  arr.map((text, i) => `<option value="${i}">${text}</option>`).join("");
const link = (url, text) =>
  `<a href="${url}" target="_blank" rel="noopener noreferrer">${text} ↗</a>`;
const credit = `Courtesy of the U.S. National Library of Medicine. These adapted historical images do not reflect the most current or accurate data available from NLM. No endorsement. ${link("https://www.nlm.nih.gov/research/visible/visible_human.html", "Visible Human Project")}`;
import {loadRegions,lookup} from "./reference.js";
const brainCredit = `MNI152 2009a symmetric T1 average · 2 mm. Regional estimates from the matching McGill lobe atlas and tissue probability maps. Copyright (C) 1993–2004 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University. ${link("https://nist.mni.mcgill.ca/icbm-152-nonlinear-atlases-2009/", "McGill template")}`;
// The source adapters mask anterior head and upper-neck voxels at these
// exact integer boundaries. Normal dark signal and exterior air stay black.

export function raster(
  canvas,
  data,
  pos,
  zoom,
  [name, u, v, k, edges],
  mask,
  tag,
  highlight,
  feedback,
  suggestions = [],
  tracking = null,
) {
  const { size: n, pitch: p, color } = data,
    flip = k === 0;
  const scale = Math.min(350 / (n[u] * p[u]), 350 / (n[v] * p[v])) * zoom;
  const w = Math.ceil(Math.min(350, n[u] * p[u] * scale) - 1e-9),
    h = Math.ceil(Math.min(350, n[v] * p[v] * scale) - 1e-9);
  const spanX = w / (p[u] * scale),
    spanY = h / (p[v] * scale);
  const start = (a, span) =>
    Math.max(0, Math.min(n[a] - span, pos[a] + 0.5 - span / 2));
  const x0 = start(u, spanX),
    y0 = start(v, spanY);
  // Resolve exact voxel boundaries consistently, including reversed axes.
  // Picking below reads these same discrete pixels rather than rounding twice.
  const sample = (start, px, a) =>
    Math.min(n[a] - 1, Math.floor(start + (px + 0.5) / (p[a] * scale) + 1e-9));
  const cx = (pos[u] + 0.5 - x0) / spanX,
    cy = 1 - (pos[v] + 0.5 - y0) / spanY;
  const leftPx = Math.floor((350 - w) / 2),
    topPx = Math.floor((350 - h) / 2);
  const X = (flip ? 1 - cx : cx) * w + leftPx,
    Y = cy * h + topPx;
  const density=canvas.closest(".expanded-plane") && devicePixelRatio>1 ? 2 : 1;
  if(canvas.width!==350*density) canvas.width=canvas.height=350*density;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(density,0,0,density,0,0);
  // Keep one raster per visible plane. Crosshair movement within a slice
  // should never resample the same image or retain a previous volume.
  const signature = [k, pos[k], x0, y0, w, h, zoom].join();
  let cached = canvas.paint;
  if (!cached || cached.volume !== data || cached.signature !== signature) {
    const img = data.grey && !mask ? null :
      cached?.img?.width === w && cached.img.height === h
        ? cached.img
        : ctx.createImageData(w, h);
    const words = img && new Uint32Array(img.data.buffer);
    const xyz = pos.slice();
    const axes = [k, x0, y0, w, h, zoom].join();
    const reuse = cached?.volume === data && cached.axes === axes;
    const columns = reuse ? cached.columns : new Uint16Array(w);
    const rows = reuse ? cached.rows : new Uint16Array(h);
    if (!reuse) {
      for (let x = 0; x < w; x++)
        columns[x] = sample(x0, flip ? w - 1 - x : x, u);
      for (let y = 0; y < h; y++) rows[y] = sample(y0, h - 1 - y, v);
    }
    let marked = 0,
      maskWidth = 0,
      maskHeight = 0;
    // Collapse duplicate source rows and columns on magnified reformats.
    if(img) for (let y = 0; y < h; y++) {
      const start = y * w;
      if (!mask && y && rows[y] === rows[y - 1]) {
        words.copyWithin(start, start - w, start);
        continue;
      }
      xyz[v] = rows[y];
      let rgba;
      for (let x = 0; x < w; x++) {
        xyz[u] = columns[x];
        if (mask && xyz[1] >= mask[0] && xyz[2] >= mask[1]) {
          rgba = (x + y) % 16 < 2 ? 0xff725540 : 0xff402b1c;
          marked++;
          maskWidth = Math.max(maskWidth, x + 1);
          maskHeight = y + 1;
        } else if (data.grey) rgba = 0;
        else if (!x || columns[x] !== columns[x - 1]) {
          const c = color(xyz[0], xyz[1], xyz[2]);
          rgba = 0xff000000 | ((c & 255) << 16) | (c & 65280) | (c >>> 16);
        }
        words[start + x] = rgba;
      }
    }
    cached = canvas.paint = {
      signature,
      plane:data.grey ? imagePlane(data,pos,u,v,k,cached?.plane):null,
      overlay:img?surface(w,h,img):null,
      axes,
      volume: data,
      img,
      columns,
      rows,
      marked,
      maskWidth,
      maskHeight,
    };
  }
  const { img, marked, maskWidth, maskHeight, rows, columns } = cached;
  if (w < 350 || h < 350) {
    ctx.fillStyle = "#080c12";
    ctx.fillRect(0, 0, 350, 350);
  }
  if(cached.plane){
    ctx.save();
    ctx.beginPath();ctx.rect(leftPx,topPx,w,h);ctx.clip();
    ctx.fillStyle="black";ctx.fillRect(leftPx,topPx,w,h);
    ctx.imageSmoothingEnabled=true;
    const width=n[u]*p[u]*scale,height=n[v]*p[v]*scale;
    ctx.drawImage(cached.plane,
      leftPx+(flip?w-width+x0*p[u]*scale:-x0*p[u]*scale),
      topPx+h-height+y0*p[v]*scale,width,height);
    ctx.restore();
  }
  if(cached.overlay){
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(cached.overlay,leftPx,topPx);
  }
  let shaded=0,anchor=null;
  const coverage=tracking?data.mappedArea(tracking.id,k,pos[k]):0;
  canvas.dataset.extent=String(coverage);
  if(highlight){
    cached.paths??=new Map();
    if(!cached.paths.has(highlight)){
      if(cached.paths.size>=3)cached.paths.clear();
      cached.paths.set(highlight,shadePlane(data,pos,highlight,columns,rows,u,v,k,mask));
    }
    const overlay=cached.paths.get(highlight);
    if(overlay){
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(overlay,leftPx,topPx);
      shaded=highlight;
      if(tracking && !tag){
        // Select a point firmly inside support. A geometric centroid can
        // fall in a hole, outside an organ or between two islands.
        const {px,py}=overlay.support;
        anchor=[leftPx+px+.5,topPx+py+.5];
        tag="≈ "+tracking.name+(coverage<10?" (edge)":"");
      }
    }
  }
  canvas.dataset.organ=shaded?String(shaded):"";
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#61f0d9c0";
  ctx.beginPath();
  ctx.moveTo(0, Y);
  ctx.lineTo(X - 7, Y);
  ctx.moveTo(X + 7, Y);
  ctx.lineTo(350, Y);
  ctx.moveTo(X, 0);
  ctx.lineTo(X, Y - 7);
  ctx.moveTo(X, Y + 7);
  ctx.lineTo(X, 350);
  ctx.stroke();
  ctx.font = "bold 21px system-ui";
  ctx.textAlign = "center";
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#080c12";
  ctx.fillStyle = "#fff";
  [
    [14, 181],
    [336, 181],
    [175, 22],
    [175, 343],
  ].forEach(([x, y], i) => {
    ctx.strokeText(edges[i], x, y);
    ctx.fillText(edges[i], x, y);
  });
  canvas.closest("figure")?.classList.toggle("masked", !!marked);
  // Masks start at the anterior/superior edge in these display axes.
  // Keep the explanation on the image even when its legend has scrolled away.
  if (marked && maskWidth > 96 && maskHeight > 42) {
    const title = maskWidth >= 155 ? "Privacy mask" : "Masked";
    ctx.font = "bold 20px Arial, sans-serif";
    const center = (350 - w + maskWidth) / 2;
    const baseline = (350 - h) / 2 + maskHeight / 2 + 6;
    ctx.strokeStyle = "#192739";
    ctx.fillStyle = "#c0d3eb";
    ctx.strokeText(title, center, baseline);
    ctx.fillText(title, center, baseline);
  }
  // Small blue waypoints belong to the separate nearby buttons. A guide
  // from another plane is never projected onto this image.
  suggestions.forEach(({xyz,marker}) => {
    if (!xyz || xyz[k] !== pos[k]) return;
    const x = columns.indexOf(xyz[u]), y = rows.indexOf(xyz[v]);
    if (x < 0 || y < 0) return;
    const a = leftPx + x, b = topPx + y;
    const angle = Math.atan2(b-Y,a-X);
    const nx = Math.min(322,Math.max(28,a+21*Math.cos(angle))),
          ny = Math.min(314,Math.max(36,b+21*Math.sin(angle)));
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#92cdff";
    ctx.fillStyle = "#102445";
    ctx.beginPath(); ctx.moveTo(a,b); ctx.lineTo(nx,ny); ctx.stroke();
    ctx.beginPath(); ctx.arc(nx,ny,10,0,2*Math.PI);ctx.fill();ctx.stroke();
    ctx.font = "bold 14px Arial, sans-serif";ctx.fillStyle = "#fff";
    ctx.fillText(String(marker),nx,ny+5);
  });
  const [tx,ty]=anchor||[X,Y];
  if(anchor) canvas.dataset.anchor=anchor.join(",");
  else delete canvas.dataset.anchor;
  // Anchor the label to the selected point, outside the crosshair center.
  if (!tag && feedback) {
    ctx.strokeStyle = "#05121b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(X, Y, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = "#61f0d9";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = "bold 16px Arial, sans-serif";
    const width = ctx.measureText(feedback).width + 20;
    const y = Y > 175 ? 42 : 286;
    ctx.fillStyle = "#101c29ed";
    ctx.beginPath();
    ctx.roundRect(175 - width / 2, y, width, 28, 7);
    ctx.fill();
    ctx.fillStyle = "#b9fff5";
    ctx.fillText(feedback, 175, y + 20);
  }
  if (tag) {
    const font = canvas.closest(".expanded-plane") ? 16 : 23;
    ctx.font = "600 " + font + "px Arial, sans-serif";
    const short = tag
      .replace("Abdomen · liver", "Liver")
      .replace("Pelvis · urinary bladder", "Urinary bladder")
      .replace("shoulder · proximal humerus", "humerus")
      .replace(/^Region · /,"Region: ")
      .split(" · ")[0];
    let t = short;
    while (t.length > 1 && ctx.measureText(t).width > 245) t = t.slice(0, -1);
    if (t !== short && tag.startsWith("Region · ") && ctx.measureText(tag.slice(9)).width <= 245) t = tag.replace(/^Region · /,"");
    else if (t !== short) t += "…";
    const tw = ctx.measureText(t).width + 20,
      th = font + 14;
    const left = Math.max(8, Math.min(342 - tw, tx - tw / 2)),
      top = ty > 175 ? 33 : 317 - th;
    ctx.strokeStyle = "#ffda79";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(left + tw / 2, top + th / 2);
    ctx.stroke();
    ctx.fillStyle = "#ffda79";
    ctx.beginPath();
    ctx.arc(tx, ty, anchor?3:6, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = "#141d28f2";
    ctx.beginPath();
    ctx.roundRect(left, top, tw, th, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#ffe7ad";
    ctx.textBaseline = "middle";
    ctx.fillText(t, left + tw / 2, top + th / 2);
    ctx.textBaseline = "alphabetic";
  }
  canvas.setAttribute(
    "aria-label",
    name +
      " section " +
      (pos[k] + 1) +
      " of " +
      n[k] +
      ", " +
      edges[0] +
      " on left, " +
      edges[2] +
      " at top" +
      (tag || feedback ? ", " + (tag || feedback) : "") +
      (marked ? ", striped area hidden for privacy" : ""),
  );
  canvas.classList.toggle("zoomed", zoom > 1 && !canvas.closest(".im-testing"));
  return (e, drag) => {
    if (drag) {
      const next = pos.slice();
      const factor = 350 / canvas.getBoundingClientRect().width / scale;
      next[u] = clamp(
        pos[u] + ((flip ? 1 : -1) * (e.clientX - drag.x) * factor) / p[u],
        n[u],
      );
      next[v] = clamp(pos[v] + ((e.clientY - drag.y) * factor) / p[v], n[v]);
      return next;
    }
    const rect = canvas.getBoundingClientRect(),
      x = Math.floor(((e.clientX - rect.left) * 350) / rect.width) - leftPx,
      y = Math.floor(((e.clientY - rect.top) * 350) / rect.height) - topPx;
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const next = pos.slice();
    next[u] = columns[x];
    next[v] = rows[y];
    return next;
  };
}
export function openImaging(api, initial = "4", review = null, onDone) {
  const origin=document.activeElement;

  const root = document.createElement("dialog");
  root.id = "imaging";
  root.setAttribute("aria-labelledby", "im-title");
  root.innerHTML = `<div class="im-head">
  <button id="im-back" hidden>‹ Back</button><h2 id="im-title">Imaging</h2>
  <button id="im-body" hidden>Back to whole body</button><button id="im-close" aria-label="Close Imaging and return" autofocus>Close</button>
</div>
<section id="survey" hidden></section>
<section id="im-tools" class="browser-panel" hidden>
  <label>Find anatomy<input id="im-search" type="search" placeholder="Search for a region or landmark" autocomplete="off"></label>
  <div id="im-results"></div>
  <div id="im-browse">
    <label><span id="im-caption">Region</span><select id="im-area"></select></label>
    <div id="im-points"></div>
  </div>
</section>
<section class="im-wrap">
  <div id="im-source-line">
    <select id="im-source" aria-label="Imaging mode">
      <option value="atlas">Brain Atlas</option><option value="whole">Whole-body MRI</option><option value="mr">Regional MRI · male</option><option value="fm">Regional MRI · female</option><option value="brain">Brain MRI · reference</option>
      <option value="man">3D model slices · male</option>
    </select>
    <button id="im-find"><svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>Find</button>
  </div>
  <div id="im-planes" role="group" aria-label="Linked slice views">
    ${planes.map(([n], i) => `<button data-plane="${i}">${n}</button>`).join("")}<button data-plane="3" aria-label="All 3 planes">All 3</button>
  </div>
  <div id="im-status" role="status"></div>
  <section id="im-images" hidden>
    <div id="im-region-row"><b id="im-region"></b><button hidden id="im-reference">Brain reference</button><button id="im-whole" hidden>Whole-body model</button><button id="im-expand">Enlarge</button></div>
    <div id="im-pair" hidden><div class="im-head"><b>Pinned vs current</b><button id="im-clear">Clear pin</button></div><div class="im-fields"></div><p>Move the slider or find a different region. Scales are independent.</p></div>
    <div class="mri-grid">${planes
      .map(
        (
          [n],
          i,
        ) => `<figure><figcaption><button class="enlarge" aria-label="Show ${n} only">${n} ↗</button></figcaption>
       <canvas width="350" height="350" role="img"></canvas>
       <div class="im-scrub"><input type="range" min="0" aria-label="${n} slice"><output aria-hidden="true"></output></div>
    </figure>`,
      )
      .join("")}</div>
  </section>
  <div id="im-context">
    <button hidden id="im-follow" title="Stop tracking this organ"></button>
    <div id="im-info"><strong id="im-hit" aria-live="polite" aria-atomic="true"></strong><button id="im-link" hidden>Open in 3D</button><span id="im-mm"></span></div>
    <p id="im-fact" hidden></p><div id="im-near" role="group" aria-label="Nearby guides, separate from your selection" hidden></div><div id="im-privacy" hidden>Stripes mark data hidden for privacy.<button id="im-safe">Lower neck</button></div>
    <div id="im-arms" hidden><span>Partial arms. No clear right-hand view in this MRI.</span><div class="im-fields"><button id="im-upper">Both upper arms</button></div></div>
    <p id="im-note"></p>
  </div>
  <section id="im-menu">
    <div class="im-actions"><button id="im-settings" aria-expanded="false" aria-controls="im-controls">Zoom & labels</button><button id="im-pin">Compare</button></div>
    <div id="im-controls" hidden>
      <label>Zoom<select id="im-zoom">${options(["1×", "1.5×", "2×", "3×", "4×", "5×", "6×", "8×"])}</select></label>
      <button id="im-label">Hide labels</button><button id="mri-reset">Reset view</button>
    </div>
    <div id="im-pick" hidden><p>Pin a plane to compare it with another slice.</p><div class="im-fields">${planes.map(([n], i) => `<button data-pin="${i}">${n}</button>`).join("")}</div></div>
    <p id="pin-info" role="status" hidden></p>
  </section>
  
  <footer>

 <details><summary>How to read and compare slices</summary><p>R and L are the subject’s right and left. A faces forward, P backward, S toward the head and I toward the feet. Axial looks up from the feet. Coronal faces the subject. Sagittal shows the front at left.</p><p>Choose a landmark to see its approximate location in the MRI. Tapping elsewhere moves the crosshair without guessing the tissue. Tap a slice or use its slider to position the other planes. Zoom centers on the crosshairs. Drag a magnified image to pan. Done returns to the prior scale. Compare pins the current plane. Move its slider or use Find to change regions. Back to scan keeps the pin until you clear it. The model uses regional windows with some overlap at the joints. The 3D links open separate atlas structures without image registration.</p>
 <p>Planes other than the original scan plane are reformatted. Each cadaver has six MRI stations with different fields of view. The scans and the atlas are independent. Changing subject resets the slice position. Gaps, overlap, face masking and incomplete arm and hand coverage limit comparisons. Native MRI images use the source grid for display. Reformats smooth intensity between samples. Slice gaps and partial coverage remain. Contours use the separate, coarser label grid. ≈ marks an approximate guide near the crosshair. Select an organ, then move the slider to follow its gold estimate. Tap another point to change the selection. The crosshair identifies only the point beneath it. Gold shading shows the selected model structure or an estimated inner MRI area. MRI shading comes from selected TotalSegmentator MRI predictions with edges excluded. It does not trace the complete organ. Small or separated patches can occur. Edge means fewer than ten mapped samples. Gaps within the estimate do not indicate disease. Region labels give general location only. Blue numbers show nearby labels on this slice. Other-slice buttons show the destination plane and slice. Distances are approximate. Tap a button to move there. A missing label does not mean anatomy is missing. Female MRI is independent of the focused reproductive model. Atlas sections sample the model every 2 mm. Fine structures can disappear and hollow surfaces can appear filled. Dark gray indicates unassigned tissue. </p></details>
 <p id="im-credit"></p><p>For anatomy study only. No diagnostic use.</p></footer></section>`;
  document.body.append(root);
  const q = (id) => root.querySelector("#" + id),
    figures = [...root.querySelectorAll("figure")],
    area = q("im-area"),
    search = q("im-search"),
    matches = q("im-results");
  const zooms = [1, 1.5, 2, 3, 4, 5, 6, 8];
  let data,
    key,
    pos,
    zoom,
    region = 0,
    guide,
    labels = true,
    part,
    pin,
    before,
    task,
    token = 0,
    frame;
  const model = () => !stations[key];
  const female = () => key.startsWith("f");
  const subject = () => (key === "brain" ? "" : female() ? "Female" : "Male");
  function related(g) {
    if (!g?.[5]) return [];
    const [, , , , , name, side] = g;
    if (female()) return [];
    if (name === "Brain")
      return api.items.filter(
        (a) =>
          a.region === "Head & neck" &&
          (a.system === "Neural" ||
            (a.system === "Nerves" &&
              /gyr(us|i)|sulc(us|i)|pole|cuneus|parietal lobule|temporal plane|telencephalon|commissure|corpus callosum|midbrain|^pons$|medulla oblongata|cerebell|hypothalamus|fornix/i.test(
                a.name,
              ))),
      );
    if (name === "Heart") return api.items.filter((a) => a.system === "Heart");
    if (name === "Lung")
      return api.items.filter((a) =>
        a.name.endsWith("lobe of " + side.toLowerCase() + " lung"),
      );
    if (name === "Spine")
      return api.items.filter((a) => /^Vertebra [LT][0-9]+$/.test(a.name));
    if (name === "Spinal Cord")
      return api.items.filter((a) => a.name.endsWith("of spinal cord"));
    const a = api.items.find(
      (a) =>
        !a.system.startsWith("W") &&
        a.name === name &&
        (!side || a.side === side),
    );
    return a ? [a] : [];
  }
  const field = (el, str) => {
    if (el.textContent !== str) el.textContent = str;
  };
  const header = q("im-title"),
    back = q("im-back"),
    whole = q("im-body"),
    wrap = root.querySelector(".im-wrap"),
    source = q("im-source"),
    selectPlanes = [...root.querySelectorAll("[data-plane]")];
  let priorZoom,
    view = 1,
    panel = "",
    sourceData,
    comparing = false;
  const regionName = () => (model() ? areas[region][0] : stations[key][0]);
  const describe = () =>
    model()
      ? (key === "woman" ? "Female" : "Male") + " model"
      : key === "brain"
        ? "MNI average"
        : subject() + " MRI";
  const caption = (i) =>
    describe() +
    " · " +
    regionName() +
    " · " +
    planes[i][0] +
    " " +
    (pos[planes[i][3]] + 1) +
    " · " +
    zoom +
    "×";
  let fromOverview = false, overviewLarge = false, overviewScroll = 0, focusReturn = null;
  const overview = bodyOverview(root, (id, y, spot) => {
    fromOverview = !!stations[id];
    setPanel("");
    clear();
    region = 0;
    showLabels(true);
    view = 1;
    activeAxis = 1;
    comparing = false;
    load(id, null, y, null, spot && { pos: spot, zoom: 1 });
  }, () => setOverviewSize(!overviewLarge));
  function toolbar() {
    back.hidden = !panel;
    const enlarged = panel === "focus" || overviewLarge;
    field(back, enlarged ? "Exit enlarged view" : "‹ Back");
    back.setAttribute("aria-label", enlarged ? "Exit enlarged view" : "Back to imaging");
    whole.hidden = !!panel || !!task || !fromOverview;
    field(
      header,
      panel === "survey"
        ? "Whole-body MRI"
        : panel === "find"
          ? "Find anatomy"
          : task
            ? "MRI quiz"
            : panel === "focus"
              ? planes[view][0]
              : "Imaging",
    );
    q("im-source-line").hidden = !!task || panel === "focus";
    q("im-menu").hidden = !!task || panel === "focus";
    root.classList.toggle("im-wide", panel === "focus");
    root.classList.toggle("im-testing", !!task);
    root.classList.toggle("im-many", view === 3);
    root.classList.toggle("im-comparing", comparing);
    for (const [i, b] of selectPlanes.entries())
      b.setAttribute("aria-pressed", String(view === i));
    figures.forEach((f, i) => {
      f.hidden = view !== 3 && view !== i;
      f.classList.toggle("expanded-plane", view !== 3);
      f.querySelector("figcaption").hidden = view !== 3;
    });
    q("im-expand").hidden = !!panel || view === 3 || comparing || !!task;
    q("im-reference").hidden =
      !!task || !!panel || !(isHead() || (key === "brain" && headReturn));
    field(q("im-reference"), isHead() ? "Brain reference" : "Back to head");
    q("im-arms").hidden = !!task || !!panel || !(key === "f4" || key === "f5");
    q("im-whole").hidden = !model() || !region || !!panel || !!task;
    q("im-pair").hidden = !comparing;
    field(
      q("im-pin"),
      comparing ? "Back to scan" : pin ? "View pin" : "Compare",
    );
    q("pin-info").hidden = !pin || comparing;
    if (pin) field(q("pin-info"), "Pinned · " + pin.title);
    field(
      q("im-region"),
      task
        ? "Identify the crosshair"
        : regionName() +
            (panel === "focus" ? " · " + zoom + "× · Drag to pan" : ""),
    );
    fit();
  }
  function fit() {
    if (!root.open || wrap.hidden) return;
    const width = root.clientWidth,
      height = root.clientHeight;
    root.style.scrollPaddingTop = (root.firstElementChild.offsetHeight + 6)+"px";
    const horizontal =
      (width >= 700 && width > height * 0.97) ||
      (width >= 500 && height <= 515);
    root.classList.toggle("im-side", horizontal);
    const grid = q("im-images");
    const available =
      height -
      root.firstElementChild.offsetHeight -
      parseFloat(getComputedStyle(wrap).paddingBottom);
    const before = horizontal
      ? 0
      : q("im-source-line").offsetHeight + q("im-planes").offsetHeight + 16;
    const remain = available - before - q("im-region-row").offsetHeight - 69;
    const maxWidth = grid.clientWidth || width - 22;
    const count = view === 3 ? (horizontal || maxWidth >= 600 ? 3 : 2) : 1;
    const preferred = panel === "focus" ? 720 : horizontal ? 610 : 480;
    const heightLimit =
      view === 3 && count === 2
        ? Math.max(128, (remain - 144) / 2)
        : view === 3
          ? remain - (height <= 360 ? 56 : 44)
          : remain;
    const side = Math.min(
      preferred,
      (maxWidth - 8 * (count - 1)) / count,
      Math.max(view === 3 ? 86 : 115, heightLimit),
    );
    const px = Math.floor(side) + "px";
    if (root.style.getPropertyValue("--im-side") !== px)
      root.style.setProperty("--im-side", px);
    root.style.setProperty("--im-cols", String(count));
    root.classList.toggle("im-two", count === 2);
  }
  const sizes = new ResizeObserver(fit);
  for (const node of [
    root,
    root.firstElementChild,
    q("im-region-row"),
    q("im-planes"),
    q("im-source-line"),
  ])
    sizes.observe(node);
  function setOverviewSize(on) {
    if (on) overviewScroll = root.scrollTop;
    overviewLarge = on;
    root.classList.toggle("survey-large", on);
    q("survey-enlarge").hidden = on;
    toolbar();
    if (on) back.focus({ preventScroll: true });
    else {
      root.scrollTop = overviewScroll;
      q("survey-enlarge").focus({ preventScroll: true });
    }
  }
  function leavePanel() {
    if (overviewLarge) setOverviewSize(false);
    else setPanel("");
  }
  function setPanel(next) {
    const previous = panel;
    if (previous === "survey") {
      overview.stop();
      if (overviewLarge) setOverviewSize(false);
    }
    if (previous === "find") clear();
    if (previous === "focus") {
      zoom = priorZoom;
      if (focusReturn !== null) view = focusReturn;
      draw();
    }
    if (next === "focus") {
      priorZoom = zoom;
      zoom = Math.max(1.5, zoom);
      draw();
    }
    panel = next;
    q("survey").hidden = panel !== "survey";
    q("im-tools").hidden = panel !== "find";
    wrap.hidden = !!panel && panel !== "focus";
    toolbar();
    root.scrollTop = 0;
    if (panel === "survey") overview.show(+(female() || key === "woman"));
    if (panel) back.focus({ preventScroll: true });
    else if (previous === "focus" && focusReturn === 3) {
      figures[viewBeforeFocus].querySelector(".enlarge").focus({ preventScroll: true });
    } else if (previous)
      q(
        previous === "find"
          ? "im-find"
          : previous === "survey"
            ? (fromOverview ? "im-body" : "im-source")
            : "im-expand",
      ).focus({ preventScroll: true });
    if (previous === "focus") focusReturn = null;
  }
  whole.onclick = () => setPanel("survey");
  q("im-find").onclick = () => setPanel("find");
  back.onclick = leavePanel;
  function settings(open) {
    q("im-controls").hidden = !open;
    q("im-settings").setAttribute("aria-expanded", String(open));
    q("im-pick").hidden = true;
  }
  q("im-settings").onclick = () => {
    settings(q("im-controls").hidden);
    if (!q("im-controls").hidden)
      q("im-controls").scrollIntoView({ block: "nearest" });
  };
  let viewBeforeFocus = 1;
  q("im-expand").onclick = () => { focusReturn = view; setPanel("focus"); };
  function changePlane(i) {
    if (!data) return;
    if (panel === "focus" && i === 3) {
      setPanel("");
      selectPlanes[i].focus({ preventScroll: true });
    }
    if (pin && pin.i !== i) comparing = false;
    view = i;
    if (i !== 3) activeAxis = planes[i][3];
    q("im-pick").hidden = true;
    toolbar();
    draw();
    root.scrollTop = 0;
  }
  selectPlanes.forEach((b, i) => (b.onclick = () => changePlane(i)));
  figures.forEach(
    (f, i) =>
      (f.querySelector(".enlarge").onclick = () => {
        focusReturn = view;
        viewBeforeFocus = i;
        changePlane(i);
        setPanel("focus");
      }),
  );
  root.oncancel = (e) => {
    if (panel) back.click();
    else if (task) q("im-end").click();
    else if (comparing) q("im-pin").click();
    else if (!q("im-controls").hidden || !q("im-pick").hidden) settings(false);
    else return;
    e.preventDefault();
  };
  function pair() {
    if (!comparing || !pin || task) return;
    const holder = q("im-pair").querySelector(".im-fields");
    if (holder.firstChild !== pin.box) {
      const live = document.createElement("div");
      live.append(document.createElement("b"), pin.canvas.cloneNode());
      holder.replaceChildren(pin.box, live);
    }
    const live = holder.lastElementChild;
    field(live.firstChild, "Current · " + caption(pin.i));
    const c = live.lastChild;
    c.getContext("2d").drawImage(figures[pin.i].querySelector("canvas"), 0, 0,c.width,c.height);
    c.setAttribute("aria-label", live.firstChild.textContent);
  }
  function pinPlane(i) {
    if (!data || task) return;
    if (!pin) {
      const c = figures[i].querySelector("canvas");
      const copy = c.cloneNode(),
        box = document.createElement("div"),
        name = document.createElement("b");
      copy.getContext("2d").drawImage(c, 0, 0);
      pin = { canvas: copy, i, box, title: caption(i) };
      field(name, "Pinned · " + pin.title);
      copy.setAttribute("aria-label", name.textContent);
      box.append(name, copy);
    }
    comparing = true;
    settings(false);
    changePlane(pin.i);
  }
  q("im-pin").onclick = () => {
    if (!data) return;
    if (comparing) {
      comparing = false;
      toolbar();
      root.scrollTop = 0;
      return;
    }
    if (pin || view !== 3) return pinPlane(pin?.i ?? view);
    const open = q("im-pick").hidden;
    settings(false);
    q("im-pick").hidden = !open;
    if (open) q("im-pick").scrollIntoView({ block: "nearest" });
  };
  for (const b of root.querySelectorAll("[data-pin]"))
    b.onclick = () => pinPlane(+b.dataset.pin);
  q("im-clear").onclick = () => {
    comparing = false;
    pin = null;
    q("im-pair").querySelector(".im-fields").replaceChildren();
    toolbar();
    q("im-pin").focus({ preventScroll: true });
    root.scrollTop = 0;
  };

  let headReturn = null;
  const isHead = () => key === "1" || key === "f1";
  q("im-reference").onclick = () => {
    if (isHead()) {
      headReturn = { key, pos: pos.slice(), zoom, view };
      load("brain");
    } else if (headReturn) {
      const previous = headReturn;
      view = previous.view;
      if (pin && view !== pin.i) comparing = false;
      load(previous.key, null, null, null, previous);
    }
    root.scrollTop = 0;
  };
  function arms() {
    view = 1;
    if (pin && pin.i !== 1) comparing = false;
    load("f4", null, 23);
    root.scrollTop = 0;
  }
  q("im-upper").onclick = arms;

  const allPoints = () => [
    ...(female() ? femaleGuides : guides),
    ...additions.filter(
      (g) => g[1] === "brain" || g[1].startsWith("f") === female(),
    ),
  ];
  let currentPoints = [];
  const facts = {
    Spleen: "The spleen lies beside the stomach, under the left ribs.",
    Kidney: "The kidneys lie against the back wall of the abdomen.",
    "Spinal cord": "The spinal cord runs in the vertebral canal.",
    Gallbladder: "The gallbladder stores and concentrates bile beneath the liver.",
    "Urinary bladder": "The bladder stores urine in the pelvis.",
    Liver: "The liver lies mainly under the right side of the diaphragm.",
    Lung: "The lungs flank the heart. R and L refer to the subject.",
    Heart: "The heart lies between the lungs, above the diaphragm.",
    Spine: "The vertebral column surrounds the spinal canal.",
    Sacrum: "The sacrum joins the spine to the pelvis.",
    "Hip bone": "The hip socket receives the head of the femur.",
    Stomach: "The stomach lies between the esophagus and small intestine.",
    Cerebellum: "The cerebellum helps coordinate movement and balance.",
    Brainstem: "The brainstem links the brain and spinal cord.",
    Cerebrum: "The cerebrum includes the two cerebral hemispheres.",
  };
  const landmarks = () => currentPoints;
  const targets = new Map();
  function linked(g) {
    if (!g?.[5]) return [];
    const id = JSON.stringify([female(), g[5], g[6]]);
    if (!targets.has(id)) targets.set(id, related(g));
    return targets.get(id);
  }
  const atPoint = () =>
    model() ? null : brainGuide() || guideAt(key, pos, data, masks[key], landmarks());
  function brainGuide(){
    if(key!=="brain"||!data||!pos)return null;
    const region=lookup(pos.map(v=>2*v));
    if(!region||!(data.color(...pos)&255))return null;
    return [region.text,key,...pos,"Brain",region.side,0,"region",region.code];
  }
  function choose(g) {
    setPanel("");
    zoom = 1;
    guide = g;
    pos = g.slice(2, 5);
    track();
    showLabels(true);
    draw();
  }
  let pressedGuide;
  const pickList = q("im-tools");
  pickList.addEventListener("pointerdown", e=>{
    const button=e.target.closest("#im-results button,#im-points button");
    pressedGuide = button && e.pointerType==="touch" ? {button, y:button.getBoundingClientRect().top, t:performance.now()} : null;
  },true);
  pickList.addEventListener("click",e=>{
    const hit=pressedGuide;
    pressedGuide=null;
    if(!hit || !e.detail || performance.now()-hit.t>900)return;
    const button=e.target.closest("#im-results button,#im-points button");
    if(button && (hit.button!==button || Math.abs(hit.y-button.getBoundingClientRect().top)>5)){
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  },true);
  function makePoints() {
    const box = q("im-points");
    box.replaceChildren();
    const points = landmarks();
    if (points.length) {
      const title = document.createElement("span");
      title.textContent = "Landmarks in this scan";
      box.append(title);
    }
    for (const g of points) {
      const b = document.createElement("button");
      field(b, g[0]);
      b.onclick = () => {
        choose(g);
      };
      b.guide = g;
      box.append(b);
    }
  }
  let activeAxis = 1, lastNear, tracking=null, loading;
  // Tracking is an explicit selection, separate from identification at
  // the crosshair. A scrub changes depth only. A tap chooses a new target.
  function track(){
    tracking=null;
    if(task||model()||!data.region||!guide||guide[8])return;
    const id=data.region(...pos);
    const target=data.mapped?.[id];
    if(id&&target&&target[5]===guide[5]&&(!guide[6]||target[6]===guide[6]))
      tracking={id,name:target[0]};
  }
  q("im-follow").onclick=()=>{
    tracking=null;draw();
    figures[view===3?2-activeAxis:view].querySelector("input").focus({preventScroll:true});
  };
  function destinations(axis) {
    // Repainting a zoom, label or panel change need not search the volume again.
    const id = key + ":" + axis + ":" + pos.join();
    if (lastNear?.id!==id) {
      const choices=nearby(pos,data,landmarks(),axis);
      let marker=0;
      for (const choice of choices) if(choice.xyz) choice.marker=++marker;
      lastNear={id,choices};
    }
    return lastNear.choices;
  }
  function draw(outside = false) {
    if (!data) return;
    cancelAnimationFrame(frame);
    q("im-images").hidden = false;
    if (!task && !model() && key !== "brain" && !isHead()) {
      const caption = (view === 3 ? "Linked planes" : planes[view][0]+" view") +
        " · " + (female() ? (key === "f5" ? "Short" : "Long")+" echo" : key === "5" ? "T1" : "T2") +
        (data.native?" · Partial coverage":" · Standard detail · Partial coverage");
      if(q("im-note").textContent!==caption) field(q("im-note"),caption);
    }
    root.dataset.resolution=data.native?"native":model()?"model":"standard";
    const masked = !outside && privateVoxel(pos, masks[key]);
    const shade = model() ? data.at(...pos) : data.region?.(...pos);
    const tracked = labels && !task && !outside ? tracking : null;
    const links = outside
      ? []
      : model()
        ? [data.points.get(data.at(...pos))?.a].filter(Boolean)
        : linked(guide);
    part = links[0];
    const text = outside
      ? "Outside image · tap inside the scan"
      : model()
        ? part
          ? label(part)
          : shade === 65535
            ? "Unlabeled model tissue"
            : "Tap a colored structure to identify it."
        : guide
          ? (guide[8] ? "Region · " : "Approx. · ") + guide[0]
          : masked
            ? "Hidden for privacy"
            : "No mapped label here. Try a nearby guide or Find.";
    const tag =
      labels && !task && !outside
        ? model()
          ? part && label(part)
          : guide
            ? (guide[8] ? "Region · " : "≈ ") + guide[0]
            : null
        : null;
    const signal =
      !outside &&
      !model() &&
      (!guide || (guide[8] && guide[0] === "Central abdomen")) &&
      !masked &&
      (data.color(...pos) & 255) > 0 &&
      pos.every((v,i)=>Math.min(v,data.size[i]-1-v)*data.pitch[i]>=10);
    const alternatives =
      !tracked && !task && labels && signal
        ? destinations(view === 3 ? activeAxis : planes[view][3])
        : [];
    const feedback =
      tag || task || !labels
        ? null
        : outside
          ? "Outside image"
          : masked
            ? "Privacy mask"
            : alternatives.length
              ? "No label · See nearby ↓"
              : model()
                ? shade === 65535
                  ? "Unlabeled tissue"
                  : "No model label"
                : "No mapped label";
    const next = q("im-near");
    if (!alternatives.length && next.childElementCount) { next.replaceChildren(); next.rendered=null; }
    next.hidden = !alternatives.length;
    if (alternatives.length && next.rendered!==alternatives) {
      next.rendered=alternatives;
      const title = document.createElement("span");
      title.textContent = alternatives.every(a=>a.xyz)
        ? "Nearby on this slice · tap to move"
        : alternatives.some(a=>a.xyz) ? "Nearby guides · tap to change location"
        : "Other slices · jump to a nearby guide";
      next.replaceChildren(
        title,
        ...alternatives.map(({ g, d, xyz, jump, marker }) => {
          const b = document.createElement("button");
          b.textContent = (xyz ? marker+" · " : "") + g[0] + " · " + Math.max(1, Math.round(d)) + " mm";
          const depth = view === 3 ? activeAxis : planes[view][3];
          if (!xyz) {
            const dst = jump || g.slice(2,5);
            b.textContent += " · " + planes[2-depth][0] + " " + (1+dst[depth]);
          }
          b.setAttribute("aria-label","Move to "+b.textContent+(xyz?", current slice":""));
          b.onclick = () => {
            const keyboard = document.activeElement===b;
            if (xyz || jump) {
              pos = (xyz || jump).slice();
              guide = atPoint();
              track();draw();
            } else choose(g);
            if (keyboard) {
              const result=q("im-hit");
              result.tabIndex=-1;
              result.focus({preventScroll:true});
            }
            root.scrollTop = 0;
          };
          return b;
        }),
      );
    }
    q("im-points").hidden = !!task || !q("im-points").childElementCount;
    for (const b of q("im-points").querySelectorAll("button"))
      if (
        b.getAttribute("aria-pressed") !== String(!outside && b.guide === guide)
      )
        b.setAttribute("aria-pressed", String(!outside && b.guide === guide));

    figures.forEach((f, i) => {
      const axis = planes[i][3],
        range = f.querySelector("input"),
        canvas = f.querySelector("canvas");

      if (f.hidden) {
        canvas.paint = null;
        canvas.onclick =
          canvas.onpointerdown =
          canvas.onpointermove =
          canvas.onlostpointercapture =
            null;
        delete canvas.dataset.organ;
      }
      const pick =
        !f.hidden &&
        raster(
          canvas,
          data,
          pos,
          zoom,
          planes[i],
          masks[key],
          tracked && shade!==tracked.id ? null : tag,
          tracked?.id || (tag && shade!==65535 ? shade : 0),
          tracked ? null : feedback,
          alternatives,
          tracked,
        );
      if (pick)
        canvas.onpointerdown = (e) => {
          if (!e.isPrimary || e.button !== 0 || task) return;
          // Touch implicitly captures even a tap at 1×. A previous pan
          // must not suppress the click that follows this new contact.
          canvas.onlostpointercapture = null;
          canvas.onpointermove = null;
          canvas.suppressClick = 0;
          if (zoom <= 1) return;
          const drag = { x: e.clientX, y: e.clientY, id: e.pointerId, token };
          canvas.setPointerCapture(e.pointerId);
          canvas.onpointermove = (move) => {
            if (
              move.pointerId !== drag.id ||
              drag.token !== token ||
              !canvas.hasPointerCapture(move.pointerId)
            )
              return;
            if (
              !drag.moved &&
              Math.hypot(move.clientX - drag.x, move.clientY - drag.y) < 4
            )
              return;
            drag.moved = true;
            activeAxis = axis;
            pos = pick(move, drag);
            guide = atPoint();
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => draw());
          };
          canvas.onlostpointercapture = (ev) => {
            if (ev.pointerId !== drag.id) return;
            canvas.onlostpointercapture = null;
            canvas.onpointermove = null;
            if (drag.moved) canvas.suppressClick = performance.now() + 400;
          };
        };
      if (pick)
        canvas.onclick = (e) => {
          if (canvas.suppressClick > performance.now()) return;
          const next = pick(e);
          if (!next && !task) {tracking=null;return draw(true)}
          if (next && !task) {
            activeAxis = axis;
            pos = next;
            guide = atPoint();track();
            draw();
          }
        };
      const offset = data.offset?.[axis] || 0;
      if (range.min !== String(offset)) range.min = offset;
      const end = offset + data.size[axis] - 1;
      if (+range.max !== end) range.max = end;
      if (+range.value !== pos[axis] + offset) range.value = pos[axis] + offset;
      range.disabled = !!task;
      const count = pos[axis] + 1 + " / " + data.size[axis];
      range.setAttribute(
        "aria-valuetext",
        count + " in " + (task ? "quiz" : regionName()),
      );
      const output = f.querySelector("output");
      if (output.value !== count) output.value = count;
    });
    const follow=q("im-follow");
    follow.hidden=!tracked;
    if(panel==="focus"&&!tracked)field(q("im-region"),regionName()+" · "+zoom+"× · Drag to pan");
    if(tracked){
      const visible=figures.some(f=>!f.hidden&&f.querySelector("canvas").dataset.organ===String(tracked.id));
      const panels=figures.filter(f=>!f.hidden).map(f=>f.querySelector("canvas"));
      const size=Math.max(...panels.map(c=>+c.dataset.extent));
      const state=visible?(size<10?"edge of estimate":"gold estimate"):size?"outside zoom":"outside mapped area";
      const detail=tracked.name+" · "+state;
      field(follow,detail+"   ×");
      if(panel==="focus")field(q("im-region"),detail+" · "+zoom+"×");
      follow.setAttribute("aria-label",detail+". Stop tracking");
    }
    q("im-privacy").hidden = !figures.some(
      (f) => !f.hidden && f.classList.contains("masked"),
    );
    q("im-safe").hidden =
      !(masks[key] && masks[key][1] > 0 && pos[2] >= masks[key][1]) || !!task;
    q("im-info").hidden = !!task;
    q("im-info").classList.toggle("labels-off", !labels);
    const message = !labels ? "Labels hidden" :
      !alternatives.length && text.startsWith("No mapped") ? "No mapped label here. Use Find to choose a guide." : text;
    // Describe the next step separately so assistive technology never reads
    // a neighboring landmark as the current label.
    if (alternatives.length) q("im-hit").setAttribute("aria-describedby","im-near");
    else q("im-hit").removeAttribute("aria-describedby");
    field(q("im-hit"),tracked && shade!==tracked.id ? "Crosshair · "+message:message);
    field(
      q("im-mm"),
      key === "brain"
        ? "MNI (mm) " +
            [49 - pos[0], pos[1] - 67, pos[2] - 36].map((v) => 2 * v).join(", ")
        : "",
    );
    const detail =
      !outside &&
      !task &&
      labels &&
      guide &&
      (guide[0]==="Central abdomen" ? "Abdominal region only. No individual organ is confirmed here." :

       facts[guide[0]] || facts[guide[5]]);
    field(q("im-fact"), detail || "");
    q("im-fact").hidden = !detail;
    const locate = !part && !model() && !task;
    q("im-link").hidden = (!part && !locate) || !labels;
    field(
      q("im-link"),
      part ? key === "brain"
            ? "3D brain atlas"
            : guide?.[8] && guide[5]
              ? "3D · " +
                ({
                  Tibia: "tibia",
                  Femur: "femur",
                  Humerus: "humerus",
                  Talus: "talus",
                  "Third metatarsal bone": "foot bone",
                  Brain: "brain",
                }[guide[5]] || "atlas")
              : "Open in 3D"
          : locate
            ? "Find a label"
            : "",
    );
    q("im-zoom").value = zooms.indexOf(zoom);
    q("im-link").onclick = () => {
      if (locate) return setPanel("find");
      if(key==="brain"&&guide?.[9]){
          document.dispatchEvent(new CustomEvent("strata-brain",{detail:{mni:pos.map(v=>2*v)}}));
          return;
        }
        if (links.length && !task) {
        root.close();
        onDone = null;
        api.open(links);
      }
    };
    pair();
  }

  function reset() {
    tracking=null;
    const pts = key === "brain" ? [] : landmarks();
    guide =
      pts.find((g) => g[0] === "Lower neck") ||
      pts.find((g) => g[0] === "Heart") ||
      pts.find((g) => g[0] === "Right knee" || g[0] === "Right ankle") ||
      pts[0] ||
      null;
    pos = model()
      ? centers[key][region].map((x, i) => x - data.offset[i])
      : guide
        ? guide.slice(2, 5)
        : stations[key][3].slice();
    zoom = 1;
  }
  async function load(id, point = null, depth, target = null, restore = null) {
    const seq = ++token;
    loading?.abort();loading=new AbortController();
    cancelAnimationFrame(frame);
    if (!task && id !== "brain") headReturn = null;
    if (key !== id) sourceData = null;
    for (const f of figures) {
      const c = f.querySelector("canvas");
      c.paint = null;
      c.onclick =
        c.onpointerdown =
        c.onpointermove =
        c.onlostpointercapture =
          null;
    }
    data = null;
    part = null;
    guide = null;
    tracking=null;
    if (id === "woman") id = "f4";
    key = id;
    if (!model()) region = 0;
    source.value = model() || key === "brain" ? key : female() ? "fm" : "mr";
    const available = stationKeys.filter(
      (k) => k === "brain" || k.startsWith("f") === female(),
    );
    area.innerHTML = model()
      ? options(areas.map((a) => a[0]))
      : available
          .map(
            (k) =>
              `<option value="${stationKeys.indexOf(k)}">${stations[k][0]}</option>`,
          )
          .join("");
    area.value = model() ? region : stationKeys.indexOf(key);
    field(q("im-caption"), model() ? "Model region" : "MRI region · partial coverage");
    search.placeholder = model()
      ? "Search regions and structures"
      : "Search regions and landmarks";
    q("im-credit").innerHTML = model()
      ? "Model-derived sections · see atlas guide for source credits."
      : key === "brain"
        ? brainCredit
        : credit;
    field(
      q("im-note"),
      task
        ? "Male MRI · Identify the anatomy at the crosshairs."
        : model()
          ? "Slices through the male 3D model, not MRI. Tap a colored structure."
          : key === "brain"
            ? "Separate MNI brain average · T1, 2 mm. No subject data or face."
            : isHead()
              ? "Privacy masking also hides part of the brain. Brain reference opens a separate average MRI."
              : female()
                ? `Female MRI · ${key === "f5" ? "short" : "long"} echo · ${key === "f1" ? "axial" : "coronal"}. Partial coverage.`
                : `Male MRI · ${key === "5" ? "T1" : "T2"} · ${key === "1" ? "axial" : "coronal"} scan. Gaps and cropping.`,
    );
    currentPoints = model()
      ? []
      : allPoints().filter((g) => String(g[1]) === key);
    makePoints();
    toolbar();
    q("im-privacy").hidden = true;
    q("im-arms").hidden = true;
    q("im-settings").disabled = true;
    q("im-pin").disabled = true;
    settings(false);
    q("im-follow").hidden=true;
    q("im-info").hidden = true;
    q("im-near").hidden = true;
    lastNear=null;
    q("im-fact").hidden = true;
    q("im-link").onclick = null;
    field(q("im-hit"), "");
    q("im-images").hidden = true;
    field(q("im-status"), "Opening slices…");
    try {
      const [next, native] = sourceData ? [sourceData,null] : await Promise.all([
        volume(id,api.items), detail(id,loading.signal).catch(()=>null), id==="brain"?loadRegions():null
      ]);
      if(native){
        const size=String(id).endsWith("1")?[256,256,next.size[2]]:[256,next.size[1],256];
        if(native.length===size[0]*size[1]*size[2]){next.native=native;next.nativeSize=size;}
      }
      if (seq !== token) return;
      sourceData = next;
      if (!model()) attachRegions(id, next);
      data = model() ? sectionWindow(next, key, region) : next;
      reset();
      if (restore) {
        pos = restore.pos;
        zoom = restore.zoom;
        guide = atPoint();
      } else if (target) {
        pos = target.map((x, i) => x - data.offset[i]);
        zoom = region ? 1.5 : 4;
      } else if (depth != null && !model()) {
        pos[1] = depth;
        guide = atPoint();
      } else if (point) {
        guide = point;
        pos = point.slice(2, 5);
        zoom = task ? 1.5 : 1;
      }
      q("im-arms").hidden =
        !!task || !!panel || !(key === "f4" || key === "f5");
      if(point || restore)track();
      q("im-settings").disabled = false;
      q("im-pin").disabled = false;
      field(q("im-status"), "");
      draw();
      fit();
      if (search.value) search.oninput();
    } catch (err) {
      if (seq !== token) return;
      field(q("im-status"), "Couldn’t load these slices. ");
      const retry = document.createElement("button");
      retry.textContent = "Retry";
      retry.onclick = () =>
          load(id, point, depth, target, restore);
      q("im-status").append(retry);
    }
  }
  figures.forEach((f, i) => {
    f.querySelector("input").oninput = (e) => {
      if (!data || task) return;
      pos = pos.slice();
      const axis = planes[i][3];
      activeAxis = axis;
      pos[axis] = clamp(
        +e.target.value - (data.offset?.[axis] || 0),
        data.size[axis],
      );
      guide = atPoint();
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => draw());
    };
  });
  function clear() {
    search.value = "";
    matches.replaceChildren();
    q("im-browse").hidden = false;
  }
  function showLabels(v) {
    labels = v;
    field(q("im-label"), v ? "Hide labels" : "Show labels");
  }
  search.oninput = () => {
    matches.replaceChildren();
    const query = search.value.trim().toLowerCase();
    q("im-browse").hidden = !!query && !!data;
    if (!query || !data) return;
    const entries = model()
      ? [
          ...areas.map((a, i) => [
            a[0],
            () => {
              region = i;
              load(key);
            },
          ]),
          ...[...data.points.values()].map((o) => [
            label(o.a),
            () => {
              region = regionAt(key, o.pos, region);
              load(key, null, undefined, o.pos);
            },
          ]),
        ]
      : [
          ...allPoints().map((g) => [
            g[0] +
              (allPoints().some((p) => p !== g && g[0] === p[0])
                ? " · " + stations[g[1]][0]
                : ""),
            () => load(String(g[1]), g),
          ]),
          ...(female()
            ? [
                ["Both upper arms · MRI", arms],
              ]
            : []),
          ...stationKeys
            .filter((k) => k === "brain" || k.startsWith("f") === female())
            .map((k) => [stations[k][0], () => load(k)]),
        ];
    const terms = query.split(/\s+/);
    const found = entries
      .filter(([name]) => terms.every((t) => name.toLowerCase().includes(t)))
      .sort(
        ([a], [b]) =>
          Number(b.toLowerCase() === query) - Number(a.toLowerCase() === query),
      );
    if (!found.length)
      field(
        matches,
        model()
          ? "No match in this atlas."
          : "No MRI guide here. Try model sections for more labels.",
      );
    for (const [name, go] of found.slice(0, 16)) {
      const b = document.createElement("button");
      field(b, name);
      b.onclick = () => {
        setPanel("");
        showLabels(true);
        go();
      };
      matches.append(b);
    }
  };

  q("im-label").onclick = () => {
    showLabels(!labels);
    draw();
  };
  q("im-safe").onclick = () => {
    const g = landmarks().find((g) => g[0] === "Lower neck");
    if (g) choose(g);
  };
  q("mri-reset").onclick = () => {
    if (!data) return;
    reset();
    draw();
  };
  q("im-zoom").onchange = (e) => {
    zoom = zooms[e.target.value];
    draw();
  };
  area.onchange = () => {
    const value = +area.value;
    setPanel("");
    if (model()) region = value;
    load(model() ? key : stationKeys[value]);
  };
  q("im-whole").onclick = () => {
    region = 0;
    load(key);
    root.scrollTop = 0;
  };
  source.onchange = () => {
    const requested = source.value;
    if(requested==="atlas"){
      source.value=panel==="survey"?"whole":model()||key==="brain"?key:female()?"fm":"mr";
      document.dispatchEvent(new CustomEvent("strata-brain"));return
    }
    if (requested === "whole") {
      source.value = model() || key === "brain" ? key : female() ? "fm" : "mr";
      setPanel("survey");
      return;
    }
    fromOverview = false;
    clear();
    if (requested === "man") {
      if (!model()) region = 0;
      load(requested);
    } else if (requested === "brain") load("brain");
    else {
      const station = model() || key === "brain" ? "4" : key.slice(-1);
      load((requested === "fm" ? "f" : "") + station);
    }
  };
  root.onclose = () => {
    loading?.abort();
    sizes.disconnect();
    overview.stop();
    token++;
    cancelAnimationFrame(frame);
    data = null;
    root.remove();
    if(!root.dataset.switching && (!document.querySelector("dialog[open]")||origin?.closest("dialog[open]"))) (origin?.matches("button,input,select")?origin:document.getElementById("open-imaging"))?.focus({preventScroll:true});
    onDone?.();
  };
  q("im-close").onclick = () => root.close();
  mountSwitch(root,1);
  root.showModal();
  load(initial);
}

