// A same-scale montage of real coronal cuts. Each station has its own
// scanner origin. Never infer coordinates or fill voxels between stations.
import { volume, stations, guides, femaleGuides } from "./sections.js";

import {
  guideAt,
  attachRegions,
  additions,
  privateVoxel,
} from "./imaging-landmarks.js";
export const masks = { 1: [118, 0], 3: [31, 94], f1: [106, 0], f3: [22, 81] };
const surveys = [
  // id, reference y, inclusive superior-first rows, display x shift (mm).
  // RAS crops and overlap measurements in evidence/next20. Repositioned
  // lower limbs use fixed approximate translations, never a tissue warp.
  [
    ["1", 68, 0, 32, 0],
    ["3", 25, 50, 102, 0],
    ["4", 28, 0, 179, 0],
    ["5", 30, 4, 163, 0],
    ["6", 21, 27, 186, -20],
    ["7", 19, 5, 165, -20],
  ],
  [
    ["f1", 67, 0, 32, 0],
    ["f3", 20, 79, 126, -3],
    ["f4", 21, 4, 178, 22],
    ["f5", 22, 17, 181, 22],
    ["f6", 16, 10, 117, 35],
    ["f7", 20, 60, 171, 15],
  ],
];
const regions = ["Head", "Neck", "Torso", "Pelvis", "Legs", "Feet"];

// The canvas represents precisely [first,last] inclusive. CSS applies the
// entire station transform, so the displayed rect is also the inverse map.
function voxel(row, event) {
  const r = row.canvas.getBoundingClientRect(),
    [w, , d] = row.v.size;
  const x = Math.floor(((event.clientX - r.left) * w) / r.width);
  const z =
    row.first +
    Math.floor(((event.clientY - r.top) * row.canvas.height) / r.height);
  return x >= 0 && x < w && z >= row.first && z <= row.last
    ? [x, row.y, d - 1 - z]
    : null;
}

function render(row, selected = 0) {
  const { canvas, v, y, first, last, id } = row,
    [w, , d] = v.size;
  const mask = masks[id],
    ctx = canvas.getContext("2d");
  const im = (row.image ??= ctx.createImageData(w, canvas.height));
  const dest = (row.dest = new Map());
  let i = 0;
  for (let r = first; r <= last; r++) {
    const z = d - 1 - r;
    let prev = 0,
      length = 0;
    for (let x = 0; x < w; x++) {
      const value = v.color(x, y, z) & 255;
      const stripe = mask && y >= mask[0] && z >= mask[1];
      const part = !stripe && v.region ? v.region(x, y, z) : 0;
      // An accessible target is the centre of a wide, contiguous run on
      // this exact plane. Never use a centroid between disconnected lobes.
      length = part === prev ? length + 1 : 1;
      prev = part;
      if (part && length > (dest.get(part)?.length || 0))
        dest.set(part, { length, pos: [x - Math.floor(length / 2), y, z] });
      const light = (x + r) % 8 < 2 ? 58 : 28;
      const on = selected && selected === part;
      im.data[i++] = stripe ? light : on ? value * 0.48 + 124 : value;
      im.data[i++] = stripe ? light + 15 : on ? value * 0.48 + 91 : value;
      im.data[i++] = stripe ? light + 34 : on ? value * 0.48 + 23 : value;
      im.data[i++] = 255;
    }
  }
  ctx.putImageData(im, 0, 0);
}

export function bodyOverview(root, open, enlarge) {
  const el = root.querySelector("#survey");
  el.innerHTML = `<div class="im-tabs"><button id="im-male">Male</button><button id="im-female">Female</button></div>
    <div class="im-depth"><label for="im-depth">Back</label><input id="im-depth" aria-label="Coronal depth across scans" type="range" min="-32" max="32" step="2" value="0"><span>Front</span><button id="depth-center">Center</button></div>
    <select id="survey-organs" aria-label="Choose an organ or structure by name" disabled></select>
    <div class="survey-result"><span role="status" aria-atomic="true"></span><button hidden id="survey-open">Open slices</button></div>
    <button id="survey-enlarge">Enlarge whole-body MRI</button>
    <div class="im-stack"><div class="scan-film"></div><div class="scan-list"><div></div></div></div>
    <p class="survey-load" role="status"></p>
    <p class="survey-caption">Your left is the subject’s right. Six separate scans at one scale. The seams are approximate. Gaps, partial arms and overlaps remain. Depth is relative to each scan. Stripes mark privacy masks. Gold marks an estimated region, not its exact boundary.</p>
    <button id="overview-atlas">View slices of the 3D model</button>`;
  const q = (s) => el.querySelector(s),
    film = q(".scan-film"),
    list = q(".scan-list > div"),
    status = q(".survey-load"),
    result = q(".survey-result span"),
    next = q("#survey-open"),
    chooser = q("select"),
    depth = q("input"),
    subjects = [q("#im-male"), q("#im-female")];
  q("#survey-enlarge").onclick = enlarge;
  const point = document.createElement("i");
  point.setAttribute("aria-hidden", "true");
  const saved = [{ depth: 0 }, { depth: 0 }];
  let serial = 0,
    rows = [],
    frame,
    sex = 0,
    current,
    options = [];
  const layout = new ResizeObserver(() => {
    el.style.setProperty(
      "--scan-top",
      root.querySelector(".im-head").offsetHeight + "px",
    );
  });
  function reset() {
    if (current?.part) render(current.row);
    current = null;
    point.remove();
    next.hidden = true;
    next.textContent = "Open slices";
    chooser.value = "";
    result.textContent =
      "Tap the scan to identify tissue. Choose a region to open slices.";
  }
  film.onclick = (event) => {
    if (event.target === film) {
      saved[sex].selection = null;
      reset();
      result.textContent = "Outside the scan";
    }
  };
  function select(row, pos) {
    saved[sex].selection = null;
    reset();
    const { v, y, id, canvas } = row;
    const hidden = privateVoxel(pos, masks[id]);
    const g = guideAt(id, pos, v, masks[id], row.guides);
    const part = hidden ? 0 : v.region?.(...pos);
    const title = hidden
      ? "Privacy mask"
      : g
        ? (g[8] ? "Region · " : "Approx. · ") + g[0]
        : "No mapped label here";
    result.textContent = title + " · " + row.name + " slice " + (y + 1);
    if (hidden) return;
    const [x, , z] = pos;
    // Downsampling can place a touch in a small hole. Offer a separate,
    // explicit move only with signal on both sides and a single nearby label.
    // Never propagate an organ through a masked or empty interval.
    if (!g && !part) {
      const has = (dx, dz) =>
        x + dx >= 0 &&
        x + dx < canvas.width &&
        z + dz >= 0 &&
        z + dz < v.size[2] &&
        (v.color(x + dx, y, z + dz) & 255) > 0;
      const bracket = (has(-1, 0) && has(1, 0)) || (has(0, -1) && has(0, 1));
      if (bracket) {
        const targets = v.inPlane?.(pos, 1, 5)?.filter(({ xyz }) => {
          const line = v.size[2] - 1 - xyz[2];
          return (
            line >= row.first &&
            line <= row.last &&
            !privateVoxel(xyz, masks[id])
          );
        });
        if (targets?.length === 1) {
          const { g, xyz } = targets[0];
          current = { row, move: xyz };
          next.textContent = "Nearby · " + g[0];
          next.setAttribute(
            "aria-label",
            "Move to nearby " + g[0] + " on this slice",
          );
          next.hidden = false;
          return;
        }
      }
      if (!has(0, 0)) return;
    }
    current = { row, pos, part };
    saved[sex].selection = { id, pos: pos.slice() };
    if (part) render(row, part);
    point.style.left = ((x + 0.5) / canvas.width) * 100 + "%";
    point.style.top =
      ((v.size[2] - z - row.first - 0.5) / canvas.height) * 100 + "%";
    canvas.parentNode.append(point);
    next.hidden = false;
    next.setAttribute(
      "aria-label",
      "Open linked slices · " + title + " · " + row.name,
    );
  }
  function enter(row, spot = null) {
    saved[sex].selection = spot ? { id: row.id, pos: spot.slice() } : null;
    saved[sex].scroll = root.scrollTop;
    open(row.id, spot?.[1] ?? row.y, spot);
  }
  next.onclick = () => {
    if (!current) return;
    if (current.move) {
      const focus = document.activeElement === next;
      select(current.row, current.move);
      if (focus) next.focus({ preventScroll: true });
    } else enter(current.row, current.pos);
  };
  // Expose other slices as explicit jumps, never as matches at this depth.
  function menu() {
    const here = document.createElement("optgroup"),
      elsewhere = document.createElement("optgroup");
    here.label = "Select on this overview";
    elsewhere.label = "Open another slice";
    options = [];
    for (const row of rows) {
      if (!row.v?.mapped) continue;
      for (const [id, g] of Object.entries(row.v.mapped)) {
        const hit = row.dest.get(+id),
          pos = hit?.pos || g.slice(2, 5);
        if (row.v.region(...pos) !== +id || privateVoxel(pos, masks[row.id]))
          continue;
        const name =
          (guideAt(row.id, pos, row.v, masks[row.id], row.guides)?.[0] ||
            g[0]) +
          " · " +
          row.name;
        (hit ? here : elsewhere).append(
          new Option(name, String(options.length)),
        );
        options.push({ row, pos, hit });
      }
    }
    chooser.replaceChildren(
      new Option("Organs & structures…", ""),
      ...[here, elsewhere].filter((g) => g.childElementCount),
    );
    chooser.disabled = !options.length;
  }
  chooser.onchange = () => {
    const choice = options[chooser.value];
    if (!choice) return;
    if (choice.hit) select(choice.row, choice.pos);
    else enter(choice.row, choice.pos);
  };
  function plane(r) {
    r.y = Math.max(
      0,
      Math.min(
        r.v.size[1] - 1,
        Math.round(r.mid + Number(depth.value) / r.v.pitch[1]),
      ),
    );
    render(r);
    r.btn.setAttribute(
      "aria-label",
      "Open " + r.name + ", coronal slice " + (r.y + 1),
    );
  }
  function paint(restoring = false) {
    reset();
    const delta = Number(depth.value);
    if (!restoring) saved[sex] = { depth: delta };
    depth.setAttribute(
      "aria-valuetext",
      delta === 0
        ? "Reference cuts"
        : Math.abs(delta) + " mm toward the " + (delta > 0 ? "front" : "back"),
    );
    for (const row of rows) if (row.v) plane(row);
    menu();
  }
  depth.oninput = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => paint());
  };
  q("#depth-center").onclick = () => {
    cancelAnimationFrame(frame);
    depth.value = 0;
    paint();
  };
  q("#overview-atlas").onclick = () => open("man");
  function stop() {
    serial++;
    layout.disconnect();
    cancelAnimationFrame(frame);
    current = null;
    point.remove();
    options = [];
    rows = [];
    film.replaceChildren();
    list.replaceChildren();
  }
  async function show(index) {
    stop();
    const seq = serial;
    sex = index;
    q("#overview-atlas").hidden = Boolean(sex);
    const state = saved[sex];
    depth.value = state.depth;
    layout.observe(root.querySelector(".im-head"));
    subjects.forEach((b, i) =>
      b.setAttribute("aria-pressed", String(index === i)),
    );
    const points = [...(sex ? femaleGuides : guides), ...additions];
    let height = 0;
    rows = surveys[sex].map(([id, mid, first, last, shift], i) => {
      const btn = document.createElement("button"),
        canvas = document.createElement("canvas"),
        cell = document.createElement("div"),
        [, size, pitch] = stations[id],
        mm = pitch[2] * (last - first + 1),
        width = size[0] * pitch[0];
      const row = {
        btn,
        canvas,
        id,
        first,
        last,
        mid,
        mm,
        name: regions[i],
        top: height,
        guides: points.filter((g) => String(g[1]) === id),
      };
      height += mm;
      canvas.dataset.scan = id;
      canvas.width = size[0];
      canvas.height = last - first + 1;
      canvas.setAttribute("aria-hidden", "true");
      cell.style.width = (100 * width) / 560 + "%";
      cell.style.left = (100 * (280 + shift - width / 2)) / 560 + "%";
      cell.append(canvas);
      film.append(cell);
      btn.value = id;
      btn.disabled = true;
      btn.textContent = regions[i];
      btn.onclick = () => enter(row, current?.row === row ? current.pos : null);
      canvas.onclick = (event) => {
        if (!row.v) {
          reset();
          result.textContent = "Scan not loaded";
          return;
        }
        const spot = voxel(row, event);
        if (spot) select(row, spot);
      };
      list.append(btn);
      return row;
    });
    film.style.setProperty("--ratio", String(560 / height));
    for (const r of rows) {
      const cell = r.canvas.parentNode;
      cell.style.top = (100 * r.top) / height + "%";
      cell.style.height = (100 * r.mm) / height + "%";
    }
    list.style.gridTemplateRows = rows
      .map((r) => "minmax(44px," + r.mm + "fr)")
      .join(" ");
    paint(true);
    if (state.scroll) root.scrollTop = state.scroll;
    for (const [i, r] of rows.entries()) {
      status.textContent = "Loading scan " + (i + 1) + " of 6…";
      try {
        const v = await volume(r.id);
        if (seq !== serial) return;
        attachRegions(r.id, v);
        r.v = v;
        plane(r);
        r.btn.disabled = false;
        if (
          saved[sex] === state &&
          state.selection?.id === r.id &&
          !current &&
          depth.value == state.depth &&
          state.selection.pos[1] === r.y &&
          v.size[2] - 1 - state.selection.pos[2] >= r.first &&
          v.size[2] - 1 - state.selection.pos[2] <= r.last
        )
          select(r, state.selection.pos);
      } catch {
        if (seq !== serial) return;
        r.btn.textContent = r.name + " · Unavailable";
      }
    }
    menu();
    status.textContent = "";
    if (rows.some((r) => !r.v)) {
      const retry = document.createElement("button");
      retry.textContent = "Retry missing scans";
      retry.onclick = () => show(sex);
      status.append(retry);
    }
  }
  subjects.forEach(
    (b, i) =>
      (b.onclick = () => {
        if (i !== sex) show(i);
      }),
  );
  return { show, stop };
}
