import {speedMenu} from "./drag.js";
import {mountSwitch} from "./navigation.js";
import {startLesson,organMenu} from "./organ-lessons.js";
import "./lessons-mobile.css";
import { setupFluidUI, revealPage, movePill } from "./fluid.js";
import { byId } from "./actions.js";
import { cycles, exercises, injuries } from "./lessons.js";
import { makeViews, shareUrl, parseLink } from "./views.js";
import { openImaging } from "./mri.js";
import { micro } from "./micro.js";
import { markup } from "./markup.js";
import { workbook, lessons, shuffled } from "./workbook.js";
const $ = (k) => document.getElementById(k);
import { textOptions, saveTextSize } from "./text-size.js";
const storage = "strata-study-1";
const native = import.meta.env.MODE === "ios";
const clamp = (v) => Math.min(1, Math.max(0, v));
const choices = (list, selected) =>
  list
    .map(
      (name, i) =>
        `<option value="${i}" ${i === selected ? "selected" : ""}>${name}</option>`,
    )
    .join("");
const btn = (act, text, sub = "", cls = "") =>
  `<button class="${cls}" data-study="${act}"><b>${text}</b>${sub ? `<small>${sub}</small>` : ""}</button>`;
const source = (url, title) =>
  `<a rel="noopener noreferrer" target="_blank" href="${url}">${title} ↗</a>`;
function exerciseAt(i) {
  return i === 6 ? "curl" : i === 7 ? "reach" : exercises[i];
}
const titles = exercises.map((k) => byId[k][1]);
const tabs = ["Learn", "Tools", "Saved"];
export function studyHub(api) {
  const { atlas, items, esc, lab, notify } = api;
  const book = workbook(api, btn, finishSet, (ids) =>
    share(
      makeLink("set", ids),
      "Anyone with site access can open this selection and open a lesson. The name stays private.",
    ),
  );
  const views = makeViews(api),
    dialog = $("studies"),
    bar = $("study-bar"),
    open = $("open-studies");
  let data = { saved: [], scores: [], plans: [] },
    tab = 0,
    returnPicker,
    link = "",
    pin,
    tour,
    cut = null,
    cycle = null,
    regionView = null,
    injury = null,
    persistent = true;
  try {
    const d = JSON.parse(localStorage.getItem(storage));
    if (d) {
      data.plans = d.plans ?? [];
      data.scores = Array.isArray(d.scores) ? d.scores : [];
      data.saved = d.saved
        .filter((r) => r && typeof r.name === "string" && r.x)
        .slice(0, 30);
    }
  } catch {
    persistent = false;
  }
  const persist = () => {
    try {
      localStorage.setItem(storage, JSON.stringify(data));
      persistent = true;
    } catch {
      persistent = false;
    }
  };
  // Only store validated view parameters, never a screenshot or a text field.
  const recoveryKey = "strata-ios-last-view";
  let remember = false,
    recent;
  if (native) {
    try {
      const value = localStorage.getItem(recoveryKey);
      if (value) {
        recent = views.check(JSON.parse(value));
        remember = true;
      }
    } catch {
      /* An outdated view must never block startup. */
    }
  }
  function checkpoint() {
    if (lab.mode === "pose" || cycle || tour) return false;
    const x = views.check(views.capture(cut));
    localStorage.setItem(recoveryKey, JSON.stringify(x));
    recent = x;
    return true;
  }
  function suspend() {
    cycle?.pause();
    if (remember) {
      try {
        checkpoint();
      } catch {
        /* Keep the last successful snapshot. */
      }
    }
  }
  function error(e) {
    const node = $("study-error");
    if (dialog.open && node) {
      node.textContent = e.message || "That could not be opened.";
      node.scrollIntoView({ block: "nearest" });
    } else notify(e.message || "This link cannot be opened.");
  }
  let disposeDetail, origin;
  function returnToTab() {
    const source = origin;
    origin = null;
    show();
    if (source?.tab !== tab) return;
    const scroll = $("study-scroll");
    scroll.scrollTop = source.top;
    const button = scroll.querySelector('[data-study="' + source.action + '"]');
    button?.focus({ preventScroll: true });
    button?.scrollIntoView({ block: "nearest" });
  }
  function releaseDetail() {
    $("set-actions")?.remove();
    disposeDetail?.();
    disposeDetail = null;
  }
  function finishSet(result, rows) {
    injury = null;
    show(0);
    const area = detail();
    area.innerHTML = `<h2 tabindex="-1">${result}</h2><p>Your previous view has been restored.</p>
      <div class="study-grid">${btn("walk", "Review lesson")}</div>
      ${btn("sets", "Edit or save these parts")}<h3>Parts reviewed</h3>
      <ol class="part-review">${rows.map((row) => "<li>" + row + "</li>").join("")}</ol>`;
    area.querySelector("h2").focus({ preventScroll: true });
  }
  function show(page = tab) {
    const previous = tab,
      returning =
        !!$("work") ||
        !!dialog.querySelector('[data-study="back"],[data-study="return"]'),
      direction = page < tab || (returning && page === tab) ? -1 : 1,
      moving = dialog.open && (page !== tab || returning);
    releaseDetail();
    tab = page;
    if (!dialog.open) {
      $("help").close();
      dialog.showModal();
    }
    dialog.innerHTML = `<div class="study-head"><h2>Study tools</h2>${btn("close", "Close")}</div><div class="study-tabs">${tabs
      .map((v, i) => btn("tab:" + i, v, "", i === tab ? "chosen" : ""))
      .join(
        "",
      )}</div><div class="study-window"><div id="study-scroll"><div id="study-error" role="status">${
      persistent ? "" : "Storage unavailable. Changes last for this session."
    }</div>${tab === 0 ? learn() : tab === 1 ? tools() : saved()}</div></div>`;
    mountSwitch(dialog,3);
    const active = dialog.querySelector(".study-tabs .chosen");
    active.setAttribute("aria-current", "page");
      active.focus({
        preventScroll: true,
      });
    if (tab === 1) {
      atlas.originals.status();
      $("text-size").after(speedMenu());
      $("text-size").onchange = e => {
        if (!saveTextSize(e.target.value)) {
          persistent=false;
          $("study-error").textContent="Storage unavailable. Changes last for this session.";
        }
        e.target.scrollIntoView({block:"nearest"});
      };
    }
    if (moving) {
      movePill(
        active,
        dialog.querySelector('[data-study="tab:' + previous + '"]'),
      );
      revealPage(direction);
    }
  }
  document.addEventListener("strata-full-mri",()=>imaging("brain"));
  function imaging(initial = "4", review = null, done) {
    openImaging(
      {
        items,
        open(parts) {
          stop();
          dialog.close();
          api.explore();
          api.study(parts, parts.length === 1 ? parts : []);
        },
      },
      initial,
      review,
      done,
    );
  }
  function learn() {
    if (injury != null) {
      const [name, key, text, path] = injuries[injury];
      return `${btn("back", "← Lessons")}<h2>${name}</h2><p>${text}</p>${btn(
        "locate:" + injury,
        "Locate " + key,
        "Highlight normal right-side anatomy",
        "accent",
      )}<p>Normal anatomy shown. No tear is simulated. For education only.</p>${source(
        "https://medlineplus.gov/" + path,
        "MedlinePlus",
      )}`;
    }
    return `${btn(
      "sets",
      "Build a lesson",
      "Pick a body area or activity for a guided 3D lesson",
      "study-start",
    )}${organMenu()}${btn("routes", "Guided 3D tours", "Follow a pathway, one part at a time", "study-tours")}<div class="study-grid">${btn(
      "mri",
      "Brain Atlas",
      "Explore in 3D, view MRI or compare",
    )}${btn("micro", "Tissue models", "Explore four 3D cutaways")}${btn(
      "injuries",
      "Injury anatomy",
      "Locate affected parts",
    )}</div><details id="exercise-links"><summary>Movement examples</summary><p>Pause or drag the timeline to study muscle activity. Effort bars are illustrative. Select Explore to return.</p><div class="study-grid">${titles
      .map((v, i) => btn("ex:" + i, v))
      .join(
        "",
      )}</div></details><details><summary>How each cycle works</summary>${cycles
      .map(
        ([name, , desc, path]) =>
          `<p><b>${name}</b> ${desc} ${source(
            "https://openstax.org/books/anatomy-and-physiology-2e/pages/" +
              path,
            "OpenStax",
          )}</p>`,
      )
      .join("")}</details>`;
  }
  function topics(key) {
    return `<h2>Injury anatomy</h2><div class="study-grid">${injuries
      .map(([name], i) => btn("injury:" + i, name))
      .join("")}</div>`;
  }
  function tools() {
    return `${organMenu()}${
      atlas.originals.available
        ? btn(
            "full",
            "Full model detail · " + (atlas.originals.enabled() ? "On" : "Off"),
            "Load every part of each visible layer at its original resolution.",
            atlas.originals.enabled() ? "chosen" : "",
          ) + '<p id="resolution-status" role="status"></p>'
        : ""
    }<h3>Anatomy models</h3><div class="study-grid body-regions">${btn("man","Main atlas","Male body · all systems")}${btn("pelvis","Female reproductive anatomy","Partial model · uterus, tubes and ovaries. Bladder for context.")}</div><h3>Explore anatomy</h3><div class="study-grid">${btn(
      "markup",
      "Mark up & export",
      "Draw, label, import or save a PNG",
    )}${btn("sets", "Build a lesson", "Pick a body area or activity for a guided 3D lesson")}${btn(
      "slice",
      "Cut the 3D model",
      "Drag to cut. Flip swaps the visible side. Done removes the cut.",
    )}${btn(
      "reader",
      "Study without 3D",
      "Read notes and muscle attachments",
    )}</div><h3>Compare two views</h3><p>${pin ? "Your first image is ready. Compare it with the current view below." : "Capture the first view, change the model, then return to Study → Tools to compare."}</p>${btn(
      "pin",
      pin ? "Replace first image" : "Capture first view",
      pin ? esc(pin.title) : "",
    )}${
      pin
        ? btn("compare", "Compare with current frame", "", "accent") +
          btn("unpin", "Clear comparison")
        : ""
    }<h3>Data and display</h3>${btn(
      "low",
      (native ? "Lower graphics resolution · " : "Low data · ") +
        (document.body.classList.contains("low-data") ? "On" : "Off"),
      native
        ? "Reduce graphics work while keeping the same offline models."
        : "Skip optional HD transfers and reduce render resolution.",
    )}${textOptions()}${btn(
      "reduce",
      "Reduced motion · " +
        (document.body.classList.contains("calm") ? "On" : "Off"),
      "Turn off menu animations and start demonstrations paused.",
    )}`;
  }
  function saved() {
    return (
      (native
        ? (recent
            ? btn(
                "resume",
                "Resume last view",
                "Reopen your last on-device snapshot.",
                "accent",
              )
            : "") +
          btn(
            "remember",
            "Remember last view · " + (remember ? "On" : "Off"),
            "Keep Explore, Muscle demo or Activities on this device when leaving the app. Turning this off clears the snapshot.",
          )
        : "") +
      btn(
        "sets",
        "Saved lessons",
        "Open a set of parts or build a new one",
      ) +
      (native
        ? "<h3>Save a view on this device</h3>"
        : "<h3>Save or share this view</h3>") +
      '<p>Save the camera, layers, selection or motion. For a manual pose, use Compare two views in Tools.</p><label>View name (optional)<input id="view-title" maxlength="54" placeholder="Use current view title" aria-label="View name"></label><div class="study-grid">' +
      btn("save", "Save on device") +
      (native ? "" : btn("share", "Create view link")) +
      "</div><h3>Saved views · " +
      data.saved.length +
      "</h3>" +
      data.saved
        .map(
          (r, i) =>
            `<div class="study-row">${btn("restore:" + i, esc(r.name))}${native ? "" : btn("link:" + i, "Link")}${btn("delete:" + i, "Delete")}</div>`,
        )
        .join("") +
      (native
        ? "<p>Sharing links requires the web edition.</p>"
        : "<p>Links contain the view only. Anyone with the link and site access can open it.</p>")
    );
  }
  function share(text, message) {
    const fromSet = !!$("set-actions");
    releaseDetail();
    link = text;
    const area = $("study-scroll");
    area.innerHTML = `${btn("return", "← Back")}<h2>Ready to share</h2><p>${esc(message)}</p><textarea readonly id="link-text" aria-label="Share content"></textarea>${btn(
      "copy",
      "Copy",
      "",
      "accent",
    )}<p id="study-error" role="status"></p>`;
    $("link-text").value = text;
    if (fromSet) area.querySelector("button").dataset.study = "sets";
    area.querySelector("button").focus({ preventScroll: true });
    area.scrollTop = 0;
    revealPage();
  }
  async function action(key, at) {
    stop();
    dialog.close();
    api.explore();
    await lab.open("actions", key);
    if (Number.isFinite(at)) lab.restoreActivity(key, at);
  }
  function stop() {
    tour = null;
    if(cycle||regionView){
      document.getElementById("open-studies").removeAttribute("aria-current");
      document.querySelector('nav [data-act="explore"]').setAttribute("aria-pressed","true");
    }
    regionView=null;
    if (cycle) {
      cycle.dispose?.();
      cancelAnimationFrame(cycle.raf);
      for (const a of cycle.rows)
        a.mesh?.material.uniforms.organ.value.set(0, 0, 0, 0);
      cycle = null;
      atlas.invalidate();
    }
    if (cut) {
      cut = null;
      atlas.slice(null);
    }
    bar.hidden = true;
    bar.removeAttribute("aria-label");bar.removeAttribute("role");
    delete document.body.dataset.lesson;
  }
  function section(params = [1, 50, 1]) {
    stop();
    dialog.close();
    api.explore();
    const rows = api.visible();
    if (!rows.length) return notify("Show a layer before cutting.");
    api.disableOverlay();
    cut = params.slice();
    document.body.dataset.lesson = "section";
    bar.hidden = false;
    bar.innerHTML = `<select id="plane" aria-label="Section plane">${choices(
      ["Sagittal", "Transverse", "Coronal"],
      cut[0],
    )}</select><input aria-label="Section depth" id="depth" type="range" min="0" max="100" value="${cut[1]}">${btn("flip", "Flip")}${btn("stop", "Done")}`;
    function apply() {
      const k = cut[0],
        v = [0, 0, 0, 0];
      let lo = Infinity,
        hi = -Infinity;
      for (const a of rows) {
        lo = Math.min(lo, a.min[k]);
        hi = Math.max(hi, a.max[k]);
      }
      v[k] = cut[2];
      v[3] = -cut[2] * (lo + ((hi - lo) * cut[1]) / 100);
      atlas.slice(v);
    }
    $("plane").onchange = (e) => {
      cut[0] = +e.target.value;
      apply();
    };
    $("depth").oninput = (e) => {
      cut[1] = +e.target.value;
      apply();
    };
    bar.querySelector("[data-study=flip]").onclick = () => {
      cut[2] *= -1;
      apply();
    };
    apply();
    api.render();
  }
  function markLesson(){
    $("notice").hidden=true;
    $("open-studies").setAttribute("aria-current","page");
    const explore=document.querySelector('nav [data-act="explore"]');
    explore.classList.remove("active");explore.setAttribute("aria-pressed","false");
  }
  function organ(i,picker,launcher){
    stop();dialog.close();api.explore();
    const previous=api.snapshot();
    const rows=items.filter(a=>a.source!=="OA3D" && (
      i===0 ? ((a.system==="Respiratory" && /lung|bronchus|trachea/i.test(a.name))||a.name==="Diaphragm")
      :i===1 ? a.system==="Heart" : (a.system==="Digestive" || a.name==="Laryngopharynx") &&
        (i===2?["Tongue","Oropharynx","Laryngopharynx","Soft palate","Esophagus","Stomach","Uvula"].includes(a.name):!/taenia|gingiva|uvula|appendix/i.test(a.name))));
    document.getElementById("open-studies").setAttribute("aria-current","page");
    document.body.dataset.lesson="cycle";
    cycle={rows,previous,picker,launcher,i,playing:false};
    bar.hidden=false;
    startLesson({bar,i,c:cycle,atlas,origin:picker ? "chosen parts" : tabs[launcher.tab],note:api.organNote});
    api.study(rows);atlas.angle(0);atlas.fitScreen();
    cycle.start();markLesson();
  }
  const joints=[
    ["Knee",["Femur","Tibia","Patella","Fibula"],1,[-.08,.44,-.02],.245],
    ["Shoulder",["Scapula","Humerus","Clavicle"],1,[-.145,1.387,-.06],.275],
    ["Heel",["Calcaneus","Tibia","Fibula","Talus"],2,[-.083,.145,.025],.34],
    ["Ankle",["Tibia","Fibula","Talus","Calcaneus","Navicular"],2,[-.083,.08,-.008],.158],
    ["Elbow",["Humerus","Ulna","Radius"],2,[-.225,1.115,-.02],.185],
  ];
  function bounds(){
    if(regionView)return regionView.box;
    if(!cycle)return null;
    const pad=cycle.rows.some(a=>a.name==="Diaphragm") ? .026 : .009;
    return cycle.rows.map(a=>({min:a.min.map(n=>n-pad),max:a.max.map(n=>n+pad)}));
  }
  function location(i){
    const target=items.find(a=>a.side==="Right"&&a.name===injuries[i][1]&&!a.source);
    if(!target)throw Error("Study unavailable");
    const [joint,names,angle,center,width]=joints[i];
    const context=items.filter(a=>a.side==="Right"&&(
      (a.system==="Skeleton" && (names.includes(a.name) || ((i===2||i===3)&&a.max[1]<.16))) ||
      (i===2 && a.system==="Muscles" && /^(Soleus|(?:Medial|Lateral) head of gastrocnemius)$/i.test(a.name))));
    stop();dialog.close();api.explore();
    regionView={previous:api.snapshot()};
    document.body.dataset.lesson="joint";
    const focus=()=>{
      const size=zoom&&i===4?.096:zoom?Math.min(.28,Math.max(.05,...target.max.map((v,i)=>v-target.min[i]))*1.3):width;
      const point=zoom&&i===4?[-.235,1.11,-.018]:zoom?target.min.map((v,i)=>(v+target.max[i])/2):center;
      regionView.box=[{min:point.map(v=>v-size/2),max:point.map(v=>v+size/2)}];
    };
    let zoom=false;focus();
    bar.hidden=false;
    bar.innerHTML='<div><b>Right '+joint.toLowerCase()+' · normal anatomy</b><small id="joint-view"></small><span>'+(i===2?"Achilles tendon":target.name)+'</span></div><button id="joint-focus">Close-up</button>'+btn("stop","Done");
    api.study([target,...context],[target],48);
    markLesson();atlas.angle(angle);atlas.fitScreen();
    $("joint-focus").onclick=()=>{zoom=!zoom;focus();$("joint-focus").textContent=zoom?"Whole joint":"Close-up";$("joint-focus").setAttribute("aria-pressed",String(zoom));atlas.fitScreen(true)};
  }
  function modelRoute(key){
    const previous=api.snapshot();
    stop();dialog.close();api.explore();
    const pelvis=key==="pelvis";
    document.body.dataset.lesson="region";
    const rows=items.filter(a=>a.system==="Female");
    api.solo(pelvis?"Female":"man",true);
    markLesson();
    document.body.dataset.lesson="region";
    regionView={previous,box:null,tool:key};
    bar.hidden=false;
    const title=pelvis?"Female reproductive anatomy":"Main atlas";
    bar.innerHTML='<div><b>'+title+'</b><span>'+(pelvis?"Partial model · bladder for context":"Male body")+'</span></div>'+btn("stop","Back to Tools");
    if(pelvis){
      const select=document.createElement("select");
      select.id="region-parts";select.setAttribute("aria-label","Highlight pelvic anatomy");
      select.add(new Option("Highlight a part…","-1"));
      for(const a of rows)select.add(new Option(a.id==="HRA-bladder"?"Urinary bladder · context":[a.side,a.name].filter(Boolean).join(" "),String(a.index)));
      select.onchange=()=>{api.pointOut(+select.value);markLesson()};
      bar.firstElementChild.append(select);
    }
    atlas.resize();atlas.angle(0);atlas.fitScreen();
  }
  async function restore(x) {
    x = views.check(x);
    stop();
    dialog.close();
    api.explore();
    if (x.action) return action(x.action, x.t);
    views.restore(x);
    if (x.retiredLayers) {
      if (!x.p.length) atlas.fitScreen(false,true);
      api.notify("The female overview is retired. Showing the separate reproductive model. Your original save is unchanged.");
    }
    if (x.cut) section(x.cut);
  }
  function fromHash() {
    try {
      const parsed = parseLink();
      if (!parsed) return;
      const [type, x] = parsed;
      if (type === "view") restore(x).catch(error);
      else if (type === "set" && book.valid(x)) {
        if (location.protocol !== "file:")
          history.replaceState(null, "", location.pathname + location.search);
        show(0);
        book.builder(detail(), x);
        $("set-status").textContent =
          "Shared set · Save a copy to keep these parts.";
      } else throw Error("Invalid study link.");
    } catch {
      notify("Could not read this study link. The atlas is still available.");
    }
  }
  const snapshot = () => ({ title: api.caption, img: atlas.photo() });
  function detail() {
    releaseDetail();
    const area = $("study-scroll");
    area.innerHTML =
      btn("return", "← " + tabs[tab]) +
      '<div id="study-error" role="status"></div><div id="work"></div>';
    area.scrollTop = 0;
    area.querySelector("button").focus({ preventScroll: true });
    revealPage();
    return $("work");
  }
  const missing = () => {
    throw Error("Use a hosted copy of Strata to share links.");
  };
  const makeLink = (type, x) =>
    import.meta.env.MODE === "ios" || location.protocol === "file:"
      ? missing()
      : shareUrl(type, x);
  async function handle(event) {
    const button = event.target.closest("button[data-study]");
    if (!button) return;
    const [key, arg] = button.dataset.study.split(":"),
      i = Number(arg);
    if (
      [
        "sets",
        "routes",
        "injuries",
        "mri",
        "micro",
        "markup",
        "compare",
        "injury",
      ].includes(key) &&
      !dialog.querySelector('[data-study="return"], [data-study="back"]') &&
      $("study-scroll")
    ) {
      origin = {
        tab,
        top: $("study-scroll").scrollTop,
        action: button.dataset.study,
      };
    }
    try {
      switch (key) {
        case "close":
          dialog.close();
          return;
        case "stop": {
          const tool = regionView?.tool;
          const lesson = cycle;
          const old = cycle?.previous || regionView?.previous || tour;
          stop();
          if (old) api.restore(old.data, old.camera, old.overlay,old);
          else api.render();
          if(tool){
            show(1);
            dialog.querySelector('[data-study="'+tool+'"]')?.focus();
            return;
          }
          if(lesson?.picker){
            show();
            book.builder(detail(),undefined,"",lesson.picker);
            const launcher=dialog.querySelector('[data-study="cycle:'+lesson.i+'"]');
            $("study-scroll").scrollTop = lesson.launcher.top;
            launcher?.focus({preventScroll:true});
            launcher?.scrollIntoView({block:"nearest"});
          } else if(lesson?.launcher){
            origin=lesson.launcher;
            returnToTab();
          }
          return;
        }
        case "injuries": {
          detail().innerHTML = topics(key);
          return;
        }
        case "micro":
          disposeDetail = micro(detail());
          return;
        case "mri":
          document.dispatchEvent(new CustomEvent("strata-brain"));
          return;
        case "markup":
          markup(detail(), atlas.photo());
          return;
        case "watchpart":
          if (Object.hasOwn(byId, arg)) {
            const picker = book.capturePicker();
            await action(arg);
            if (
              lab.mode === "actions" &&
              document.body.dataset.activity === arg
            ) {
              returnPicker = picker;
              open.dataset.returnPart = arg;
              open.textContent = "← Parts";
            }
          }
          return;
        case "sets":
          book.builder(detail());
          if (tab === 2) $("work").querySelector('[data-study="showsets"]')?.click();
          return;
        case "routes":
          detail().innerHTML = book.index();
          return;
        case "choose":
        case "clearparts":
        case "sample":
        case "moreparts":
        case "showsets":
        case "erase":
        case "reopen":
        case "sendset":
        case "keep":
        case "walk":
        case "together":
        case "route": {
          const ids =
            key === "route"
              ? lessons[i][2]
              : book.edit(key, i, button, $("work"));
          if (!ids) return;
          stop();
          dialog.close();
          api.explore();
          tour = book.start(
            bar,
            ids,
            key,
            key === "route" && lessons[i][4],
            event.detail === 0,
          );
          return;
        }
        case "tab":
          origin = null;

          injury = null;
          show(i);
          return;
        case "back":

          injury = null;
          tab = 0;
          returnToTab();
          return;
        case "return":
          returnToTab();
          return;
        case "injury":
          injury = i;
          show(0);
          return;
        case "locate":location(i);return;
        case "ex":
          await action(exerciseAt(i));
          return;
        case "cycle":
          organ(i,button.closest("#discover-content") ? book.capturePicker() : null, {
            tab, top:$("study-scroll").scrollTop, action:button.dataset.study,
          });
          return;
        case "man":case "pelvis":modelRoute(key);return;
        case "slice":
          section();
          return;
        case "reader":
          dialog.close();
          $("read-text").click();
          return;
        case "pin":
          pin = snapshot();
          dialog.close();
          notify(
            "First view captured. Change the model, then return to Study → Tools.",
          );
          return;
        case "unpin":
          pin = null;
          show(1);
          return;
        case "compare": {
          const second = snapshot();
          const frames = [pin, second];
          $("study-scroll").innerHTML =
            `${btn("return", "← Tools")}<div class="comparison">${frames
              .map(
                (f, i) =>
                  `<figure><figcaption><b>${i ? "Current view" : "First view"}</b><br>${esc(f.title)}</figcaption></figure>`,
              )
              .join(
                "",
              )}</div><p>Captured frames · Zoom and orientation can differ. Images stay in this tab.</p>`;
          dialog.querySelectorAll("figure").forEach((el, j) => {
            const canvas = frames[j].img;
            canvas.setAttribute("role", "img");
            canvas.setAttribute("aria-label", "Anatomy frame " + (j + 1));
            el.prepend(canvas);
          });
          $("study-scroll").scrollTop = 0;
          revealPage();
          return;
        }
        case "full":
        case "low":
        case "reduce": {
          const cls = {
            full: "full-mesh",
            low: "low-data",
            reduce: "calm",
          }[key];
          const on = document.body.classList.toggle(cls);
          const other =
            on &&
            (key === "full" ? "low-data" : key === "low" ? "full-mesh" : null);
          if (other) document.body.classList.remove(other);
          try {
            if (other) localStorage.setItem("strata-" + other, "0");
            localStorage.setItem("strata-" + cls, on ? "1" : "0");
          } catch {
            persistent = false;
          }
          if (key === "low" || key === "full") atlas.quality();
          show(1);
          dialog.querySelector('[data-study="' + key + '"]')?.focus();
          return;
        }
        case "resume":
          if (native && recent) await restore(recent);
          return;
        case "remember": {
          if (!native) return;
          if (remember) {
            localStorage.removeItem(recoveryKey);
            recent = null;
          } else if (!checkpoint()) {
            throw Error("Open Explore, Muscle demo or Activities first.");
          }
          remember = !remember;
          show(2);
          return;
        }
        case "save": {
          if (data.saved.length >= 30)
            throw Error("Delete a saved view before adding another.");
          const x = views.capture(cut);
          views.check(x);
          data.saved.unshift({
            name: $("view-title").value.trim() || api.caption,
            x,
          });
          persist();
          show(2);
          const savedRow = dialog.querySelector('[data-study="restore:0"]');
          savedRow.insertAdjacentHTML(
            "beforeend",
            persistent
              ? "<small>Saved on this device · Open view</small>"
              : "<small>Saved for this session · Open view</small>",
          );
          savedRow.focus();
          return;
        }
        case "restore":
          await restore(data.saved[i].x);
          return;
        case "share":
        case "link": {
          const x = key === "share" ? views.capture(cut) : data.saved[i].x;
          views.check(x);
          share(
            makeLink("view", x),
            "The recipient needs access to this site. The view name stays private.",
          );
          return;
        }
        case "delete": {
          if (button.dataset.confirm !== "yes") {
            button.dataset.confirm = "yes";
            button.textContent = "Confirm deletion";
            return;
          }
          data.saved.splice(i, 1);
          persist();
          show();
          return;
        }
        case "copy":
          try {
            await navigator.clipboard.writeText(link);
            button.textContent = "Copied";
          } catch {
            $("link-text").focus();
            $("link-text").select();
            throw Error("Select the text, then choose Copy.");
          }
          return;
      }
    } catch (e) {
      error(e);
    }
  }
  function start() {
    setupFluidUI(api);
    dialog.onclose = () => {
      if (!dialog.open) releaseDetail();
    };
    $("open-imaging").onclick = () => imaging();
    open.hidden = false;
    open.onclick = $("study-intro").onclick = () => {
      const resume =
        open.dataset.returnPart &&
        open.dataset.returnPart === document.body.dataset.activity;
      show();
      if (resume) {
        delete open.dataset.returnPart;
        open.textContent = "Study";
        book.builder(detail(), undefined, "", returnPicker);
        returnPicker = null;
      }
    };
    // WebKit can reset a scrolled dialog on input blur between press and release.
    dialog.onmousedown = (event) => {
      if (event.button || !document.activeElement?.matches("input, textarea"))
        return;
      const button = event.target.closest("button"),
        area = $("study-scroll");
      if (!button || !area?.scrollTop) return;
      const top = area.scrollTop;
      event.preventDefault();
      button.focus({ preventScroll: true });
      area.scrollTop = top;
    };
    dialog.onkeydown = (event) => {
      if (
        !event.target.closest(".study-tabs") ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const index = [...dialog.querySelectorAll(".study-tabs button")].indexOf(
        event.target,
      );
      const destinations = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      dialog
        .querySelector('[data-study="tab:' + destinations[event.key] + '"]')
        .click();
    };
    bar.onclick = dialog.onclick = handle;
    document.addEventListener(
      "keydown",
      (e) => {
        if (
          e.key === "Escape" &&
          (cycle || cut || tour || regionView) &&
          !document.querySelector("dialog[open]") &&
          !document.body.classList.contains("menu")
        ) {
          e.preventDefault();e.stopImmediatePropagation();
          bar.querySelector("button[data-study=stop]").click();
        }
      },
      true,
    );
    window.addEventListener("hashchange", fromHash);
    document.addEventListener(
      "click",
      (e) => {
        const key = e.target.closest("[data-act]")?.dataset.act;
        if((regionView || cycle || tour) && (e.target.closest("header nav [data-act=explore]") || ["explore","pose","motion","actions","uniso"].includes(key))){
          const saved=cycle?.previous || regionView?.previous || tour;
          stop();
          api.restore(saved.data,saved.camera,saved.overlay,saved);
          return;
        }
        if (
          (cycle || cut || tour || regionView) &&
          (e.target.closest("#nerve-toggle,[data-quick-layer]") ||
            (key &&
              /^(solo-|layer-|find-|group-|reset|explore|motion|play-|pose|actions|uniso|startGuide-)/.test(
                key,
              )))
        )
          stop();
      },
      true,
    );
    fromHash();
  }
  return { start, stop, suspend, bounds, pickOrgan: (part, x, y) => cycle?.pick(atlas.organHit(cycle.rows, x, y) ?? part) };
}
