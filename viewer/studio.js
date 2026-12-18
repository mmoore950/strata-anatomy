import { makeBody } from "./body.js";
import { rest, rad, clamp, sides, driveLeg, swingState, matrices, stepSwing } from "./kinematics.js";
import { activities, byId, sample, resolveAction } from "./actions.js";
import { Vector3 } from "three";
import "./studio.css";
const $ = (id) => document.getElementById(id);
import { controls, regions, planes, rule, jointText, planeTips } from "./pose-controls.js";
const presets = ["#f5d3b4", "#dba57e", "#b97653", "#945738", "#6e402c", "#472a23", "#bcc7d8"];
const opt = (v, text, state) => `<option value="${v}" ${state ? "selected" : ""}>${text}</option>`;
function slider(key, name, value, min = 0, max = 100, unit = "°") {
  return `<label class="joint-range"><span>${name}</span><output id="out-${key}">${Math.round(value)}${unit}</output><input type="range" id="set-${key}" min="${min}" max="${max}" value="${value}" aria-label="${name}"></label>`;
}
const button = (k, text, on = false) =>
  `<button data-studio="${k}" class="${on ? "active" : ""}">${text}</button>`;
const rates = [.25,.5,.75,1,1.5,2];
function initialRate(id) {
  try {
    const chosen=Number(localStorage.getItem("strata-rate-"+id));
    if(rates.includes(chosen))return chosen;
  } catch {}
  return id==="sprint" ? .25 : id==="jog" ? .5 : 1;
}
const groups = [...new Set(activities.map((a) => a[2]))];
export function studio(atlas, items, requestDraw, notify, syncNerves, nerves) {
  let savedPaths;
  let model,
    loading,
    mode = "",
    lastAction = "walk",
    id = "walk",
    side = "Right",
    both = false,
    plane = "Bend",
    area = "leg",
    activeKey = "hip",
    tab = "details",
    pose = rest(),
    physics = swingState(),
    time = 0,
    last = 0,
    playing = true,
    speed = 1,
    dirty = false,
    focused = false,
    held = "",
    drag = null,
    oldCamera,
    relax,
    token = 0,
    latest,
    meters = [];
  const opts = { shorts: true, skin: 0, tone: presets[1], mass: 0, fat: 0, skeleton: false };
  const main = document.querySelector("main");
  main.insertAdjacentHTML(
    "beforeend",
    '<aside class="panel" id="routine"></aside><aside class="panel" id="lab"></aside>',
  );
  $("stage").insertAdjacentHTML(
    "beforeend",
    '<div id="grips"></div><div id="transport" class="glass"></div>',
  );
  const grips = $("grips"),
    panel = $("lab");
  function schedule() {
    dirty = true;
    requestDraw();
  }
  const loadingMessage = "Loading movement model…";
  async function open(which, activity = lastAction) {
    const ticket = ++token;
    if (!model) {
      document.body.dataset.studioLoading = which;
      notify(loadingMessage, 0);
      try {
        model = await (loading ??= makeBody(atlas, items));
      } catch (err) {
        loading = null;
        if (ticket !== token) return;
        notify(
          import.meta.env.MODE === "ios"
            ? "Could not open the on-device body. Tap the mode again to retry."
            : "Could not load the body model. Reconnect and retry.",
        );
        console.error(err);
        return;
      } finally {
        if(ticket===token) delete document.body.dataset.studioLoading;
      }
      if (ticket !== token) return;
      $("notice").hidden = true;
    }
    if (!mode) { oldCamera = atlas.save(); savedPaths = {...nerves}; }
    drag = null;
    relax = null;
    held = "";
    mode = which;
    tab = "details";
    model.root.visible = true;
    atlas.display([], [], {}, false, { focus: [] });
    document.body.dataset.studio = mode;
    const resetControl = document.getElementById("mode-reset");
    resetControl.title = mode==="pose" ? "Reset pose" : "Restart activity";
    resetControl.setAttribute("aria-label",resetControl.title);
    document.body.classList.remove("menu", "expanded");
    document
      .querySelectorAll("nav [data-act], #movement-menu button")
      .forEach((b) => b.classList.toggle("active", b.dataset.act === mode));
    const key = resolveAction(activity);
    setActivity(which === "pose" ? "pose" : Object.hasOwn(byId, key) ? key : lastAction);
    syncNerves();
  }
  function close() {
    ++token;
    delete document.body.dataset.studioLoading;
    if ($("notice").textContent === loadingMessage) $("notice").hidden = true;
    if (!mode) return;
    mode = "";
    drag = null;
    held = "";
    playing = false;
    model.root.visible = false;
    delete document.body.dataset.studio;
    delete document.body.dataset.activity;
    document
      .querySelectorAll("nav [data-act], #movement-menu button")
      .forEach((b) => b.classList.toggle("active", b.dataset.act === "explore"));
    grips.replaceChildren();
    panel.replaceChildren();
    $("routine").replaceChildren();
    $("transport").replaceChildren();
    atlas.resize();
    atlas.restore(oldCamera);
    Object.assign(nerves,savedPaths);
    syncNerves();
  }
  function setActivity(key) {
    id = key;
    speed = initialRate(key);
    time = 0;
    last = 0;
    focused = false;
    meters = [];
    tab = "details";
    playing = id !== "pose" && !reduced();
    if (id !== "pose") lastAction = id;
    document.body.dataset.activity = id;
    drawUI();
    schedule();
    atlas.resize();
    fit();
  }
  const reduced = () => document.body.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fit(forceFront = false) {
    if (!mode) return;
    const [w, h] = atlas.size();
    const action = byId[id];
    const full = mode === "actions" && action[2] === "Locomotion";
    const face = id === "look" || id === "nod";
    const front =
      (mode === "pose" && (plane !== "Bend" || both)) ||
      ["stand", "lean", "twist", "look", "raise"].includes(id);
    const orientation = front ? 0 : side === "Right" ? 2 : 3;
    let center = [0, 0.85, id === "bend" || id === "reach" || id === "squat" ? 0.18 : 0],
      size = id === "down" || id === "up" ? 2.21 : 2.06,
      view = orientation;
    if (focused && action?.[5]) {
      const [x, y, z, s, v] = {
        head: [0, 1.51, 0, 0.57, id === "look" ? 0 : 2],
        arms:
          id === "raise"
            ? [side === "Right" ? -0.415 : 0.415, 1.17, 0, 1.26, 0]
            : [0, 1.25, 0.15, 1.17, orientation],
        feet: [0, 0.174, 0.043, 0.5, 2],
      }[action[5]];
      center = [x, y, z];
      size = s;
      view = v;
    }
    if (forceFront) view = 0;
    if (!focused && (id === "down" || id === "up")) center[1] -= 0.043;
    // Keep the tucked heel clear of Study and leave space for the transport
    // in compact landscape. Manual camera changes still override this fit.
    const shortTrack = full && !focused && h < 320;
    const margin = shortTrack ? 1.22 : h < 520 ? 1.16 : 1.04;
    const height = Math.max(
      size * Math.max(margin, ((focused ? 1 : full ? 0.85 : 0.71) * h) / w),
      full && id === "sprint" && w < 450 ? (1.94 * h) / w : 0,
      !focused && id === "raise" ? (1.88 * h) / w : 0,
    );
    center[1] -= height * (shortTrack ? 0.075 : h < 520 ? 0.05 : 0.023);
    // Leave the lowermost pose grip clear of the player, even on compact phones.
    if (mode === "pose" && h < 420) {
      const frame = Math.max(height, 1.75 * h / Math.max(100, h - 96));
      center[1] = .85 - frame * 28 / h;
      atlas.cameraView(center, frame, view);
    } else atlas.cameraView(center, height, view);
    if (!forceFront && mode === "pose" && plane === "Rotate") atlas.oblique(side === "Right" ? -1.1 : 1.1, 0.26);
    if (!forceFront && !focused && !front && !face) atlas.oblique(side === "Right" ? 0.32 : -0.32, 0.045);
    if (mode === "pose") {
      // A new grip can receive input before the next WebGL frame.
      matrices({...pose,manual:true}, model.bones);
      refreshHandles();
    }
  }
  function drawUI() {
    const free = mode === "pose";

    $("routine").innerHTML = free
      ? `<div class="lab-title">Pose guide</div><p>Pick a side or use Both to move matching limbs together. Choose a direction below the model, then drag a ring.</p>
      <div class="guide">${Object.entries(planes[plane])
        .map(([joint, key]) => `<div><b>${joint}</b><span>${rule[key][1]}</span></div>`)
        .join("")}</div>
      <p>Pose is manual. Open Activities for playback. Use sliders for exact angles and Return to rest for an easy standing pose.</p>`
      : '<div class="lab-title">Action library</div>' +
        groups
          .map(
            (g) =>
              `<h5>${g}</h5>${activities
                .filter((a) => a[2] === g)
                .map((a) => button("do-" + a[0], a[1], id === a[0]))
                .join("")}`,
          )
          .join("");
    panel.innerHTML = `<button id="lab-handle" aria-label="Expand or collapse controls" aria-controls="lab-scroll" aria-expanded="${document.body.classList.contains("expanded")}"><span></span></button><div class="lab-top">${
      free
        ? `<div class="choose-side">${[...sides, "Both"]
            .map((s) => button(s, s, s === (both ? "Both" : side)))
            .join("")}</div>`
        : `<select id="action-list" aria-label="Action">${groups
            .map(
              (g) =>
                `<optgroup label="${g}">${activities
                  .filter((a) => a[2] === g)
                  .map((a) => opt(a[0], a[1], a[0] === id))
                  .join("")}</optgroup>`,
            )
            .join("")}</select>`
    }${button("appearance", "Layers", tab === "appearance")}</div><div class="lab-scroll" id="lab-scroll" tabindex="0" role="region" aria-label="Movement details"></div>`;
    const layers=panel.querySelector('[data-studio=appearance]');
    layers.setAttribute('aria-expanded',String(tab==="appearance"));
    layers.setAttribute('aria-controls','lab-scroll');
    layers.setAttribute('aria-label', 'Layers · '+(opts.skin?'Skin':opts.skeleton?'Bone':'Muscle'));
    renderTab();
    $("transport").innerHTML = free
      ? Object.keys(planes)
          .map((k) => button(k, k === "Side" ? "Sideways" : k, k === plane))
          .join("") + button("relaxPose", "Rest")
      : `<button id="go" aria-label="Pause" data-studio="go"></button><input id="timeline" type="range" aria-label="Action phase" min="0" max="1000" value="${time * 1000}"><select aria-label="Playback speed, 1× is real time" id="rate">${rates.map(n => opt(n,n+"×",speed===n)).join("")}</select>` +
        (byId[id][5] ? button("detail", focused ? "Full body" : "Close-up") : "");
    playbackIcon();
    grips.replaceChildren();
    if (free) {
      const restButton = $('transport').querySelector('[data-studio="relaxPose"]');
      restButton.setAttribute("aria-label","Return to rest");
      restButton.title = "Return to a relaxed standing pose";
      for (const who of both ? sides : [side])
        for (const [joint, key] of Object.entries(planes[plane])) {
          const central = joint === "head" || joint === "neck";
          if (central && both && who === "Left") continue;
          const title = (central ? "" : who + " ") + rule[key][1];
          grips.insertAdjacentHTML(
            "beforeend",
            `<button class="handle" data-grip="${joint}" data-who="${who}" aria-label="${title}" title="${title}"></button>`,
          );
        }
    }
    grips.hidden = tab === "appearance";
    refreshHandles();
  }
  function playbackIcon() {
    const el = $("go");
    if (!el) return;
    el.innerHTML = playing
      ? '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 3v18l15-9z"/></svg>';
    el.ariaLabel = (playing ? "Pause " : "Play ")+byId[id][1];
  }
  function val(k, who = side) {
    if (k === "turn") return 85 - pose[who].turn;
    return k === "grasp" ? pose[who].thumb * 100 : (pose[who][k] ?? pose[k]);
  }
  function poseFields() {
    const opts = Object.entries(regions)
      .map(([k, title]) => opt(k, title, k === area))
      .join("");
    return `<div class="pose-pick"><select id="pose-area" aria-label="Body region">${opts}</select></div>
    <p class="drag-tip">${planeTips[plane]}</p>
    ${controls
      .filter((row) => row[4] === area)
      .sort(([a], [b]) => Number(b === activeKey) - Number(a === activeKey))
      .map(
        ([k, n, lo, hi, group, neg, pos]) =>
          `<div class="pose-field" data-joint="${k}"><label for="set-${k}">${n}</label><output id="out-${k}"></output>
    <input type="range" aria-label="${n}" id="set-${k}" min="${k === "spread" && both ? -3 : lo}" max="${hi}" value="${val(k)}">
    ${neg ? `<div class="stops">${button("min-" + k, neg)}${button("zero-" + k, "Neutral")}${button("max-" + k, pos)}</div>` : ""}
    ${k === "spread" && both ? "<small>Choose one side for more inward movement. Both limits inward movement to 3°.</small>" : ""}
    ${k === "turn" ? "<small>Start with a bent elbow to see palm up and palm down.</small>" + button("bendElbow", "Bend elbow 90°") : ""}</div>`,
      )
      .join(
        "",
      )}${!opts.skeleton && area === "arm" ? "<p>Combined lift limited to "+(opts.skin?65:45)+"° on this surface, sideways lift to 20°. Choose Bone for wider movement.</p>" : ""}<p>Ranges are illustrative. The body can pass through itself or the floor. Joints hold the angles you set.</p>`;
  }
  function showField(k) {
    activeKey = k;
    area = rule[k][4];
    renderTab();
    $("lab-scroll").scrollTop = 0;
  }
  function renderTab() {
    const el = $("lab-scroll");
    meters = [];
    if (tab === "appearance") {
      const tones=["Light peach","Sand","Tan","Chestnut","Brown","Deep brown","Slate"];
      el.innerHTML = `<div class="surface-modes" role="group" aria-label="Surface">${button("muscles","Muscle") }${button("bones","Bone")}${button("skin","Skin")}</div>
        <button id="shorts-view" data-studio="shorts" aria-pressed="${opts.shorts}">${opts.shorts ? "Hide shorts to view anatomy" : "Show shorts"}</button>
        <div class="layer-tools">${button("paths","Nerve overlay")}${button("defaults","Reset surface")}</div>
        <div id="volume-tools">${slider("mass","Muscle volume",opts.mass,0,100,"")}</div>
        <div id="skin-tools">${slider("skin","Skin opacity",opts.skin,1,100,"%")}
        <h5>Skin tone</h5><div class="tones">${presets.map((t,i)=>`<button aria-label="${tones[i]} skin tone" data-studio="tone-${t}" style="background:${t}"></button>`).join("")}<input aria-label="Custom skin tone" type="color" id="tone" value="${opts.tone}"></div>
        ${slider("fat","Fat layer",opts.fat,0,100,"")}</div>
        <p id="layer-help"></p>`;
      syncAppearance();
    } else if (mode === "pose") {
      el.innerHTML = poseFields();
      read();
    } else {
      const initial = sample(id, time);
      el.innerHTML = `<div id="phase"></div><p>${byId[id][4]}${
        byId[id][2] === "Locomotion" ? `</p><p>${Math.round(120 / byId[id][3])} steps/min at 1×` : ""
      }${
        opts.skeleton || opts.skin === 100 ? "</p><p>Choose Layers → Muscle for teal highlights." : ""
      }</p><div class="effort-title">Illustrative muscle effort</div><small>Relative cues for selected muscles. No measured EMG.</small><div id="muscle-live">${initial.efforts
        .map(
          (_, i) =>
            `<div class="meter" id="meter-${i}"><div><b></b><span></span></div><div class="bar"><i></i></div><small></small></div>`,
        )
        .join(
          "",
        )}</div><p>Compare each bar across the cycle. Teal highlights use the same cues. These qualitative estimates are not EMG measurements. A muscle can resist a load as it lengthens or hold a joint steady.</p>`;
      meters = initial.efforts.map((row, i) => {
        const m = $("meter-" + i);
        m.querySelector("b").textContent = row.side
          ? row.side + " " + row.label.charAt(0).toLowerCase() + row.label.slice(1)
          : row.label;
        return {
          level: m.querySelector("span"),
          role: m.querySelector("small"),
          bar: m.querySelector("i"),
        };
      });
      read(initial);
    }
  }
  function read(data) {
    if(mode==="actions" && data && $("timeline")){
      const label=byId[id][1]+" · "+data.phase+" · "+Math.round(time*100)+"%";
      if($("timeline").getAttribute("aria-valuetext")!==label)$("timeline").setAttribute("aria-valuetext",label);
    }
    if (tab !== "details" || !mode) return;
    if (mode === "pose") {
      for (const field of $("lab-scroll").querySelectorAll(".pose-field")) {
        const k = field.dataset.joint;
        const value = Math.round(val(k));
        const input = $("set-" + k);
        if (k==="arm" || k==="raise") {
          const other=k==="arm"?"raise":"arm",cap=opts.skin?65:opts.skeleton?132:45;
          const limit=Math.floor(Math.min(...(both?sides:[side]).map(w=>Math.sqrt(Math.max(0,cap*cap-pose[w][other]**2))))+1e-6);
          input.max=Math.min(rule[k][3],limit,k==="raise"&&!opts.skeleton?20:Infinity);
          input.min=Math.max(rule[k][2],-limit);
        }
        if (value !== +input.value) input.value = value;
        const text = both && Math.round(val(k, "Left")) !== value ? "Mixed" : jointText(k, value);
        if (input.getAttribute("aria-valuetext") !== text) {
          input.setAttribute("aria-valuetext", text);
          $("out-" + k).textContent = text;
        }
      }
      return;
    }
    const phase = $("phase");
    if (phase.textContent !== data.phase) phase.textContent = data.phase;
    data.efforts.forEach((row, i) => {
      const { level, role, bar } = meters[i];
      const lvl =
        row.value < 0.16 ? "Minimal" : row.value < 0.36 ? "Low" : row.value < 0.64 ? "Moderate" : "High";
      const text = row.kind + " · " + row.role;
      if (level.textContent !== lvl) level.textContent = lvl;
      if (role.textContent !== text) role.textContent = text;
      bar.style.transform = "scaleX(" + row.value.toFixed(3) + ")";
    });
  }
  function refreshHandles() {
    if (mode !== "pose" || tab === "appearance" || !model) return;
    const pts = { [side]: model.points(side) };
    if (both) pts.Left = model.points("Left");
    for (const el of grips.children) {
      const [x, y] = atlas.project(pts[el.dataset.who][el.dataset.grip]);
      el.style.transform = "translate(" + Math.round(x - 22) + "px," + Math.round(y - 22) + "px)";
    }
  }
  function tick(t) {
    if (!mode) return;
    const dt = last ? clamp((t - last) * 0.001, 0, mode === "pose" ? 0.06 : 0.2) : 0.016;
    last = t;
    if (mode === "actions" && playing) {
      time = (time + (dt * speed) / byId[id][3]) % 1;
      dirty = true;
    }
    if (!dirty) return;
    let live = false;
    if (mode === "pose") {
      if (relax) {
        const progress = clamp((t-relax.since)/360);
        const ease = progress*progress*(3-2*progress);
        interpolatePose(pose,relax.from,relax.target,ease);
        live = progress < 1;
        if (!live) {
          relax = null;
          syncSwing();
        }
      } else live = false;
    }
    latest = mode === "pose" ? { p: { ...pose, manual:true }, efforts: [] } : sample(id, time);
    model.update(latest, id, time, opts);
    if (mode === "actions") $("timeline").value = time * 1000;
    read(latest);
    dirty = live;
    if (live || (mode === "actions" && playing)) {
      requestDraw();
      return true;
    }
  }
  function syncSwing() {
    for (const who of sides) {
      const {hip,knee} = pose[who];
      Object.assign(physics[who],{angle:knee-hip,previous:hip,omega:0,velocity:0});
    }
  }
  function interpolatePose(out,from,target,t) {
    for (const k of Object.keys(target)) {
      if (typeof target[k] === "number") out[k] = from[k] + (target[k]-from[k])*t;
      else interpolatePose(out[k],from[k],target[k],t);
    }
  }
  function restPose() {
    const target = rest();
    for (const who of sides) Object.assign(target[who], {
      elbow:8, turn:82, fingers:[.19,.23,.26,.29], thumb:.12
    });
    if (reduced()) {
      pose = target;
      syncSwing();
    } else relax = {from:structuredClone(pose),target,since:performance.now()};
    schedule();
  }
  function setJoint(key, value) {
    if (relax) syncSwing();
    relax = null;
    const [, , lo, hi] = rule[key];
    const affected = both ? sides : [side];
    if (key === "arm" || key === "raise") {
      const other = key === "arm" ? "raise" : "arm";
      const ceiling = opts.skin ? 65 : opts.skeleton ? 132 : 45;
      const max = Math.min(...affected.map(who=>Math.sqrt(Math.max(0,ceiling**2-pose[who][other]**2))));
      value = clamp(value,Math.max(lo,-max),Math.min(hi,max,key==="raise"&&!opts.skeleton?20:Infinity));
    } else value = clamp(value,lo,hi);
    if (key === "spread" && both) value = Math.max(value,-3);
    for (const who of affected) {
      const limb = pose[who];
      if (key === "grasp") {
        limb.thumb = value / 100;
        // The ulnar digits close first, followed by the index finger.
        const grip=value/100;
        for(let i=0;i<4;i++)limb.fingers[i]=grip+(i-1.5)*.27*grip*(1-grip);
      } else if (key === "hip" || key === "knee") driveLeg(pose, physics, who, key, value);
      else if (key === "turn") limb.turn = 85 - value;
      else if (key in limb) limb[key] = value;
      else pose[key] = value;
    }
    schedule();
  }
  // Keep fast joint drags from starting a browser fling that eats the next tap.
  grips.addEventListener(
    "touchstart",
    (e) => {
      if (e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  grips.onpointerdown = (e) => {
    let el = e.target.closest("[data-grip]");
    if (!el || drag) return;
    // Resolve overlapping touch targets by the distance to each ring center.
    let best = Infinity;
    for (const candidate of grips.children) {
      const rect = candidate.getBoundingClientRect();
      const d = (rect.x + rect.width / 2 - e.clientX) ** 2 + (rect.y + rect.height / 2 - e.clientY) ** 2;
      if (d < best) {
        best = d;
        el = candidate;
      }
    }
    e.preventDefault();
    el.setPointerCapture(e.pointerId);
    const joint = el.dataset.grip,
      key = planes[plane][joint],
      who = el.dataset.who;
    showField(key);
    held = (both ? "Both" : side) + "-" + key;
    const pts = model.points(who),
      origin =
        pts[
          {
            knee: "hip",
            ankle: "knee",
            elbow: "shoulder",
            wrist: "elbow",
            head: "neck",
            neck: "hip",
          }[joint]
        ];
    const [x, y] = atlas.project(origin);
    const [zx] = atlas.project(origin.clone().add(new Vector3(0, 0, 0.25)));
    const [startX, startY] = atlas.project(pts[joint]);
    drag = {
      pointer: e.pointerId,
      key,
      el,
      x,
      y,
      startX,
      startY,
      dir: zx >= x ? 1 : -1,
      edge: Math.abs(zx - x) < 16,
      who,
      from: val(key, who),
      lastAngle:Math.atan2((startX-x)*(zx>=x?1:-1),startY-y),
      degrees:0,
      cross: Math.sign(atlas.project(origin.clone().add(new Vector3(0.25, 0, 0)))[0] - x) || 1,
      cx: e.clientX,
      cy: e.clientY,
    };
    el.classList.add("pressed");
  };
  grips.onpointermove = (e) => {
    if (!drag || drag.pointer !== e.pointerId) return;
    const { key, x, y, startX, startY, dir, edge, from, cx, cy } = drag;
    const dx = e.clientX - cx,
      dy = e.clientY - cy;
    let change;
    if (plane !== "Bend") {
      const s = drag.who === "Right" ? -1 : 1;
      const dir =
        key === "lean" || key === "tilt"
          ? -drag.cross
          : key === "look" || key === "twist"
            ? drag.cross
            : key === "turn"
              ? -s
              : s * drag.cross;
      change = dx * dir * (key === "turn" ? 1.5 : key === "external" ? 1.1 : 0.64);
      if (key === "raise" || key === "spread") change -= dy * 0.45;
    } else if (edge) change = (-dy + dx * 0.45) * 0.82;
    else {
      const angle = Math.atan2((startX - x + dx) * dir, startY - y + dy);
      const delta = angle - drag.lastAngle;
      drag.lastAngle = angle;
      drag.degrees += Math.atan2(Math.sin(delta),Math.cos(delta))/rad;
      change = drag.degrees;
      if (key === "knee" || key === "nod" || key === "bend") change *= -1;
      if (key === "hip" || key === "arm") {
        const blend = clamp(1 - Math.abs(dx) / 20);
        change = change * (1 - blend) - dy * 0.8 * blend;
      }
    }
    setJoint(key, from + change);
  };
  function release(e) {
    if ((!drag && !held) || (drag && e.pointerId !== drag.pointer)) return;
    if (drag) {
      drag.el.classList.remove("pressed");
      if (mode === "pose") read();
    }
    drag = null;
    held = "";
    if (mode === "pose") schedule();
  }
  grips.onlostpointercapture = release;
  grips.onkeydown = (e) => {
    const el = e.target.closest("[data-grip]");
    if (!el) return;
    const k = planes[plane][el.dataset.grip];
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      showField(k);
      $("set-" + k).focus();
    }
    if (["ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      showField(k);
      setJoint(k, val(k) + (["ArrowUp", "ArrowRight"].includes(e.key) ? 5 : -5));
    }
  };
  panel.onpointerdown = (e) => {
    if (e.target.id === "set-knee") held = (both ? "Both" : side) + "-knee";
  };
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  main.addEventListener("input", (e) => {
    if (!mode) return;
    const field = e.target,
      k = field.id.replace(/^set-/, "");
    if (k === "timeline") {
      playing = false;
      time = +field.value / 1000;
      playbackIcon();
      schedule();
    } else if (k === "rate" && rates.includes(+field.value)) {
      speed = +field.value;
      try { localStorage.setItem("strata-rate-"+id,String(speed)); } catch {}
    }
    else if (k === "tone") {
      opts.tone = field.value;
      opts.skin = opts.skin || 100;
      syncAppearance();
      schedule();
    } else if (field.id.startsWith("set-")) {
      if (k in opts) {
        opts[k] = +field.value;
        if (k === "fat" && opts.fat && !opts.skin) opts.skin = 100;
        if (k==="skin" && !opts.skin) {opts.skin=1;}
        syncAppearance();
        schedule();
      } else setJoint(k, +field.value);
    }
  });
  function syncAppearance() {
    if (mode === "pose" && !opts.skeleton) for (const who of sides) {
      const limb = pose[who];
      limb.raise=Math.min(20,limb.raise);
      const elevation = Math.hypot(limb.arm,limb.raise);
      const limit=opts.skin?65:45; if (elevation > limit) {
        limb.arm *= limit/elevation;
        limb.raise *= limit/elevation;
      }
    }
    const skin=Boolean(opts.skin),surface=skin?"Skin":opts.skeleton?"Bone":"Muscle";
    panel.querySelector("[data-studio=appearance]").setAttribute("aria-label","Layers · "+surface);
    $("volume-tools").hidden=skin||opts.skeleton;
    $("skin-tools").hidden=!skin;
    $("layer-help").textContent=skin?"Reduce opacity to see the muscles. Fat changes the surface shape only.":opts.skeleton?"Choose Muscle to see effort highlights.":"Volume changes the shape only. Tap Layers again to return.";
    $("shorts-view").hidden = !skin;
    $("shorts-view").setAttribute("aria-pressed",String(opts.shorts));
    $("shorts-view").textContent = opts.shorts ? "Hide shorts to view anatomy" : "Show shorts";
    $("tone").value=opts.tone;
    for (const key of ["skin", "mass", "fat"]) {
      $("set-" + key).value = opts[key];
      $("out-" + key).textContent = opts[key] + (key === "skin" ? "%" : "");
    }
    panel
      .querySelectorAll(".tones button")
      .forEach(b=>b.setAttribute("aria-pressed",String(b.classList.toggle("picked", b.dataset.studio === "tone-" + opts.tone))));
    panel
      .querySelectorAll(".surface-modes button")
      .forEach((b) =>
        b.setAttribute("aria-pressed",String(b.classList.toggle(
          "active",
          b.dataset.studio === (opts.skin ? "skin" : opts.skeleton ? "bones" : "muscles"),
        ))),
      );
  }
  main.addEventListener("change", (e) => {
    if (mode === "pose" && e.target.id === "pose-area") {
      const region = e.target.value;
      const prefer = Object.values(planes[plane]).find((k) => rule[k][4] === region);
      showField(prefer || controls.find((row) => row[4] === region)[0]);
      $("pose-area").focus();
    }
    if (mode && e.target.id === "action-list") {setActivity(e.target.value);$("action-list").focus({preventScroll:true});}
  });
  function command(key) {
    if (!mode) return;
    if (key.startsWith("do-")) return setActivity(key.slice(3));
    if (key === "go") {
      playing = !playing;
      last = 0;
      playbackIcon();
    }
    if (key === "detail") {
      focused = !focused;
      drawUI();
      document.querySelector("[data-studio=detail]")?.focus({preventScroll:true});
      fit();
    }
    if(key==="paths")return $("open-systems").click();
    if (key === "appearance") {
      tab = tab === "appearance" ? "details" : "appearance";
      drawUI();
      panel.querySelector("[data-studio=appearance]").focus({preventScroll:true});
    }
    if (key === "bendElbow") setJoint("elbow", 90);
    if (/^(min|max|zero)-/.test(key)) {
      const [edge, k] = key.split("-");
      setJoint(k, edge === "min" ? rule[k][2] : edge === "max" ? rule[k][3] : 0);
      read();
    }
    if (planes[key]) {
      plane = key;
      tab = "details";
      activeKey = plane === "Bend" ? "hip" : plane === "Side" ? "raise" : "turn";
      area = rule[activeKey][4];
      drawUI();
      fit();
    }
    if (key === "relaxPose") restPose();
    if (key === "resetPose") {
      relax = null;
      pose = rest();
      physics = swingState();
      plane = "Bend";
      area = "leg";
      activeKey = "hip";
      tab = "details";
      drawUI();
      fit();
    }
    if (sides.includes(key) || key === "Both") {
      both = key === "Both";
      side = both ? "Right" : key;
      drawUI();
      fit();
    }
    if (key === "shorts") {
      opts.shorts = !opts.shorts;
      syncAppearance();
    }
    if (key.startsWith("tone-") || ["bones", "muscles", "skin", "defaults"].includes(key)) {
      if (key.startsWith("tone-")) {
        opts.tone = key.slice(5);
        opts.skin = opts.skin || 100;
      } else if (key === "defaults")
        Object.assign(opts, {
          shorts:true,
          skin: 0,
          mass: 0,
          fat: 0,
          tone: presets[1],
          skeleton: false,
        });
      else {
        opts.skin = key === "skin" ? 100 : 0;
        opts.skeleton = key === "bones";
      }
      syncAppearance();
    }
    schedule();
  }
  main.addEventListener("click", (e) => {
    const b = e.target.closest("[data-studio]");
    if (b && b !== document.body && b.dataset.studio) command(b.dataset.studio);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && mode === "actions" && playing) command("go");
  });
  // Sheet travel changes the stage, but must preserve a manually orbited view.
  new ResizeObserver(() => {
    if (mode) fit();
  }).observe(main);
  return {
    open,
    suspend() {
      if (mode === "actions" && playing) command("go");
      if (mode === "pose" && (drag || held)) release({ pointerId: drag?.pointer });
      last = 0;
    },
    capture() {
      return mode === "actions" ? { id, time } : null;
    },
    restoreActivity(key, at) {
      key = resolveAction(key);
      if (mode !== "actions" || !Object.hasOwn(byId, key)) return;
      setActivity(key);
      if (Number.isFinite(at)) {
        time = clamp(at);
        playing = false;
        playbackIcon();
        tick(performance.now());
      }
    },
    close,
    fit,
    front: () => fit(true),
    tick,
    refreshHandles,
    command,
    get bones() {
      return model?.bones;
    },
    get mode() {
      return mode;
    },
  };
}

