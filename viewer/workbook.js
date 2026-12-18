import { discovery, buildIndex, collections } from "./discovery.js";
import { referenceBody, library } from "./systems.js";
const right = (names) => names.split("|").map((n) => n + ".r");
export const lessons = [
  [
    "Arm arteries",
    "Follow the axillary and brachial arteries, then compare the radial and ulnar branches.",
    right("Axillary artery|Brachial artery|Radial artery|Ulnar artery"),
    "NBK537145",
  ],
  [
    "Sciatic nerve",
    "Trace the sciatic nerve and its two main divisions.",
    right("Sciatic nerve|Tibial nerve|Common fibular nerve"),
    "NBK482431",
  ],
  [
    "Deep venous return",
    "Follow the path from behind the knee toward the pelvis.",
    right("Popliteal vein|Femoral vein|External iliac vein"),
    "NBK541078",
  ],
  [
    "Cerebral landmarks",
    "Locate the central sulcus between adjacent gyri, then explore deeper structures.",
    right("Precentral gyrus|Central sulcus|Postcentral gyrus|Thalamus|Caudate nucleus|Putamen|Hippocampus"),
  ],
  [
    "Eye layers",
    "Remove one piece per step to examine the next.",
    right("Sclera|Cornea|Iris|Lens|Vitreous body|Retina"),
    null,
    true,
  ],
  [
    "Biceps dissection",
    "Remove the heads of biceps to reveal brachialis, then explore the underlying bones.",
    right("Long head of biceps brachii|Short head of biceps brachii|Brachialis muscle|Humerus|Radius|Ulna"),
    null,
    true,
  ],
  [
    "Knee dissection",
    "Peel away bone to inspect the cruciate ligaments and menisci.",
    right(
      "Patella|Femur|Anterior cruciate ligament|Posterior cruciate ligament|Lateral meniscus|Medial meniscus|Tibia",
    ),
    null,
    true,
  ],
  [
    "Female reproductive anatomy",
    "Follow the selected parts in the separate pelvic model.",
    [
      "HRA-right-ovary",
      "HRA-fimbriae",
      "HRA-ampulla",
      "HRA-isthmus",
      "HRA-fundus",
      "HRA-body",
      "HRA-cervix",
      "HRA-vagina",
    ],
  ],
];
const $ = (id) => document.getElementById(id);
const label = (a) => [a.side, a.name].filter(Boolean).join(" ");
export const shuffled = (arr) => {
  const result = arr.slice();
  for (let j = result.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1));
    [result[k], result[j]] = [result[j], result[k]];
  }
  return result;
};
export function workbook(api, btn, finish, share) {
  const { items, esc } = api,
    lookup = new Map(items.map((a) => [a.id, a]));
  const valid = (ids) => {
    if (
      !Array.isArray(ids) ||
      ids.length < 2 ||
      ids.length > 24 ||
      !ids.every((id) => lookup.has(id)) ||
      new Set(ids).size !== ids.length
    )
      return false;
    const rows = ids.map((id) => lookup.get(id)),
      layers = new Set(rows.map((a) => a.system));
    return (
      new Set(rows.map((a) => referenceBody(a.system))).size === 1 &&
      !(layers.has("Hepatic") && layers.has("Digestive"))
    );
  };
  let shelf = [], unavailable = [],
    temporary = false,
    chosen = new Set();
  try {
    const entries = JSON.parse(localStorage.getItem("strata-sets-1") || "[]");
    unavailable = entries.filter(v=>v && Array.isArray(v.ids) && !valid(v.ids) && typeof v.name==="string");
    shelf = entries.filter((v) => v && valid(v.ids) && typeof v.name === "string").slice(0, 60);
  } catch {
    temporary = true;
  }
  function save() {
    try {
      localStorage.setItem("strata-sets-1", JSON.stringify([...shelf,...unavailable]));
    } catch {
      temporary = true;
    }
  }
  function index() {
    return (
      "<h3>Guided 3D tours</h3><p>Follow the highlighted part. Use Next to advance or Exit to return to your previous view.</p>" +
      lessons
        .map(
          ([name, text, , ref], i) =>
            btn("route:" + i, name, text) +
            (ref
              ? `<a target="_blank" rel="noopener noreferrer" href="https://www.ncbi.nlm.nih.gov/books/${ref}/">Anatomy reference ↗</a>`
              : ""),
        )
        .join("")
    );
  }
  // Keep a draft while browsing other Study pages. Only Save writes it to disk.
  let catalog, discoveryUI;
  const titles = { body: "Main body", female: "Female reproductive anatomy" };
  const bodyOf = (a) => referenceBody(a.system);
  const title = (a) => esc(label(a));
  let draftName = "",
    update,
    limit;
  function reason(a) {
    if(a.unverified && !chosen.has(a.id))return "3D identification under review. View this part in Explore.";
    if (chosen.has(a.id) || !chosen.size) return "";
    if (chosen.size >= 24) return "24 parts selected. Remove one before adding another.";
    const current = bodyOf(lookup.get(chosen.values().next().value));
    if (current !== bodyOf(a))
      return "This part belongs to " + titles[bodyOf(a)] + ". Clear your selection to switch models.";
    if (a.system === "Hepatic" || a.system === "Digestive") {
      const other = a.system === "Hepatic" ? "Digestive" : "Hepatic";
      if ([...chosen].some((id) => lookup.get(id).system === other))
        return "Liver segments and the digestive system use different liver models. Remove the other layer first.";
    }
    return "";
  }
  function builder(el, ids, name = "", resume) {
    if (ids) {
      chosen = new Set(ids);
      draftName = name;
    }
    limit = resume?.limit || 8;
    catalog ??= buildIndex(items);
    $("set-actions")?.remove();
    el.classList.remove("reviewing","individual");
    el.innerHTML = `<button id="back-topics">‹ Continue choosing</button><div class="set-heading"><h2>Build a lesson</h2>${shelf.length ? btn("showsets", "Saved (" + shelf.length + ")") : ""}</div>
      <div id="selected-parts"></div><div id="group-context"></div>
      <div class="part-search"><input type="search" id="set-filter" aria-label="Find a part" placeholder="Search parts or topics" maxlength="80"></div>
      <div id="discover-nav" role="group" aria-label="Find parts by"></div>
      <div id="discover-content"></div>
      <div class="part-search discovery-filter"><h3 id="discover-all"></h3><label class="part-system"><span id="system-label">All systems</span><select id="set-system" aria-label="Filter by body system"><option value="">All systems</option>${Object.entries(
        library,
      )
        .map(([key, [text]]) => `<option value="${key}">${esc(text)}</option>`)
        .join("")}</select></label></div><div id="set-results"></div>
      <div id="set-extra"><h3>Keep this set</h3>
      <label>Set name (optional)<input id="set-name" placeholder="Name automatically" maxlength="48"></label>
      <div class="study-grid">${btn("keep", "Save set")}${btn("together", "View together")}</div>
      ${import.meta.env.MODE === "ios" || location.protocol === "file:" ? "" : btn("sendset", "Create set link", "Only the selected parts are shared.")}</div>
      <div id="set-shelf"><h3>Saved on this device</h3>${unavailable.length ? "<p>Sets containing unavailable parts are kept on this device but cannot be opened here.</p>" : ""}${shelf.map((s, j) => `<div class="study-row">${btn("reopen:" + j, esc(s.name), s.ids.length + " parts · Open set")}${btn("erase:" + j, "Delete")}</div>`).join("") || "<p>No saved sets yet.</p>"}</div>`;
    $("studies").insertAdjacentHTML(
      "beforeend",
      `<div id="set-actions"><div id="set-status" role="status"></div><div class="study-grid"><button id="review-parts">Review</button>${btn("walk", "Start lesson")}</div></div>`,
    );
    const filter = $("set-filter"),
      system = $("set-system"),
      nameField = $("set-name");
    function review(open) {
      el.classList.toggle("reviewing",open);
      $("review-parts").hidden=open || !chosen.size;
      el.parentElement.scrollTop=0;
      (open?$("back-topics"):el.querySelector('[data-discover="back"]')||filter).focus({preventScroll:true});
    }
    $("back-topics").onclick=()=>review(false);
    $("review-parts").onclick=()=>review(true);
    discoveryUI = discovery(el, api, catalog, {
      resume,
      getSelection: () => chosen,
      add(extra) {
        const ids = [...chosen, ...extra];
        if ([...extra].some(id => lookup.get(id)?.unverified) || (ids.length > 1 && !valid(ids))) return 0;
        chosen = new Set(ids);
        return ids.length;
      },
      reason,
      refresh(message) {
        limit = 8;
        update(message);
      },
    });
    nameField.value = draftName;
    nameField.oninput = () => (draftName = nameField.value);
    function results() {
      const found = discoveryUI.draw();
      const box = $("set-results");
      box.innerHTML =
        found
          .slice(0, limit)
          .map(({ a }) => {
            const selected = chosen.has(a.id),
              why = reason(a);
            return `<button type="button" class="part-row" aria-pressed="${selected}" data-study="choose:${a.index}" ${why ? 'aria-disabled="true"' : ""}><span><b>${title(a)}</b><small>${esc(library[a.system][0])}${why ? " · " + esc(why) : ""}</small></span><span class="part-mark" aria-hidden="true">${selected ? "✓" : why ? "–" : "+"}</span></button>`;
          })
          .join("") || '<p role="status">No matching parts. Try a shorter name or choose All systems.</p>';
      if (found.length > limit)
        box.insertAdjacentHTML(
          "beforeend",
          btn("moreparts", "Show more parts", "Showing " + limit + " of " + found.length),
        );
    }
    update = (message = "") => {
      const size = chosen.size,
        ready = size >= 2;
      $("selected-parts").innerHTML = size
        ? `<div class="set-heading"><strong>${titles[bodyOf(lookup.get(chosen.values().next().value))]} · ${size} selected</strong>${btn("clearparts", "Clear all")}</div><div id="chosen-set">${[
            ...chosen,
          ]
            .map((id) => {
              const a = lookup.get(id);
              return `<button data-study="choose:${a.index}" aria-label="Remove ${title(a)}">${title(a)} <span aria-hidden="true">×</span></button>`;
            })
            .join("")}</div>`
        : "";
      $("set-extra").hidden = !ready;
      $("set-status").textContent =
        message ||
        (ready
          ? size + ([...chosen].some(id=>lookup.get(id)?.unverified) ? " parts · Lesson only" : " parts · Lesson in order")
          : size
            ? "Choose one more part to start"
            : "Pick a body area or activity to start");
      const actions=$("set-actions");
      const pending=[...chosen].filter(id=>lookup.get(id)?.unverified);
      actions.querySelector('[data-study="walk"]').disabled=!ready;
      if(!size)el.classList.remove("reviewing");
      $("review-parts").textContent="Review ("+size+")";
      $("review-parts").hidden=!size || el.classList.contains("reviewing");
      if(pending.length){
        const note=document.createElement("p");
        note.id="set-excluded";
        note.textContent="Labels under review: "+pending.map(id=>label(lookup.get(id))).join(", ")+". These 3D labels are under review.";
        $("selected-parts").append(note);
      }
      results();
    };
    filter.oninput = () => {
      $("set-results").scrollTop = 0;
      discoveryUI.search();
    };
    system.onchange = () => {
      $("set-results").scrollTop = 0;
      discoveryUI.system();
    };
    filter.onkeydown = (e) => {
      if (e.key !== "Enter" || e.isComposing) return;
      e.preventDefault();
      $("set-results").querySelector('.part-row:not([aria-disabled]):not([aria-pressed="true"])')?.click();
    };
    update(temporary ? "Storage unavailable. Saves last for this session." : "");
    if(chosen.size && !resume)review(true);
    if (resume) {
      const scroller = el.parentElement;
      scroller.scrollTop = resume.scroll;
      const watch = el.querySelector("#group-context button");
      watch?.focus({ preventScroll: true });
      // Keep the return target visible even after rotating into landscape.
      if (watch) $("group-context").scrollIntoView({ block: "nearest" });
    }
  }
  function edit(key, i, b, el) {
    const ids = [...chosen],
      status = $("set-status");
    const warning = (msg) => {
      if (status) status.textContent = msg;
    };
    switch (key) {
      case "showsets":
        el.classList.add("reviewing");
        $("review-parts").hidden=true;
        $("set-shelf").querySelector("button")?.focus();
        return;
      case "moreparts": {
        const count = limit;
        limit += 12;
        update();
        $("set-results").querySelectorAll(".part-row")[count]?.focus();
        return;
      }
      case "clearparts":
        if (ids.length > 1 && !b.dataset.confirm) {
          b.dataset.confirm = "yes";
          b.textContent = "Confirm clear";
          return;
        }
        chosen.clear();
        discoveryUI.reset();
        draftName = $("set-name").value = "";
        update();
        discoveryUI.top();
        el.classList.remove("individual");
        $("discover-nav").querySelector("button").focus({ preventScroll: true });
        return;
      case "sample":
        chosen = new Set(collections[i].ids);
        discoveryUI.top();
        update();
        $("chosen-set").querySelector("button").focus({ preventScroll: true });
        return;
      case "choose": {
        const a = items[i],
          why = reason(a);
        if (why) return warning(why);
        const inList = b.closest("#set-results"),
          scroll = $("set-results").scrollTop,
          chipScroll = $("chosen-set")?.scrollTop || 0;
        if (chosen.has(a.id)) chosen.delete(a.id);
        else chosen.add(a.id);
        update();
        $("set-results").scrollTop = scroll;
        if ($("chosen-set")) $("chosen-set").scrollTop = chipScroll;
        const target = inList
          ? $("set-results").querySelector('[data-study="choose:' + i + '"]')
          : $("chosen-set")?.children[Math.min(ids.indexOf(a.id), chosen.size - 1)] ||
            $("discover-nav").querySelector("button");
        if (document.activeElement !== $("set-filter")) target?.focus({ preventScroll: true });
        return;
      }
      case "erase":
        if (!b.dataset.confirm) {
          b.dataset.confirm = "yes";
          b.textContent = "Confirm deletion";
          return;
        }
        shelf.splice(i, 1);
        save();
        builder(el);
        if(shelf.length)review(true);
        warning(temporary ? "Removed for this session." : "Saved set deleted.");
        $("set-shelf").querySelector("button")?.focus();
        return;
      case "reopen":
        builder(el, shelf[i].ids, shelf[i].name);
        el.parentElement.scrollTop = 0;
        $("set-status").textContent = "Opened " + shelf[i].name + " · " + chosen.size + " parts";
        return;
    }
    if (!valid(ids)) return warning("Choose at least two different parts.");
    if (key === "sendset") return share(ids);
    if (key === "keep") {
      if (shelf.length >= 60) return warning("Delete a set before saving another.");
      const name = draftName.trim() || label(lookup.get(ids[0])) + " and " + (ids.length - 1) + " more";
      shelf.unshift({ name, ids });
      save();
      builder(el, ids, name);
      warning(temporary ? "Saved for this session." : "Set saved on this device.");
      return;
    }
    return ids;
  }
  function start(bar, ids, mode, peel = false, keyboard = false) {
    const all = ids.map((id) => lookup.get(id)),
      test = false,
      order = test ? shuffled(all) : all;
    let step = 0,
      score = 0;
    // Context is display-only. Keep lesson steps and old saved IDs unchanged.
    const face = ["Frontal bone","Mandible"].every(id=>ids.includes(id)) &&
      ["Nasal bone","Zygomatic bone","Maxilla"].every(name=>ids.some(id=>id.startsWith(name+".")));
    const skull = face ? items.filter(a=>a.system==="Skeleton" && a.region==="Head & neck" &&
      (/^(Frontal bone|Parietal bone|Occipital bone|Temporal bone|Sphenoid bone|Ethmoid bone|Nasal bone|Maxilla|Zygomatic bone|Mandible|Palatine bone|Lacrimal bone|Vomer|Inferior nasal concha bone)(\.[lr])?$/.test(a.id)||a.kind==="Tooth")) : [];
    if (mode === "together") {
      api.study([...new Set([...all,...skull])]);
      return;
    }
    const previous = api.snapshot(),
      review = [];
    document.body.dataset.lesson = "tour";
    bar.hidden = false;
    function display(fromKeyboard) {
      const target = order[step];
      bar.innerHTML = `<span id="step-number">${step + 1} / ${all.length}</span><div id="step-text" role="status"></div>${btn("stop", "Exit")}`;
      const text = $("step-text");
      const next = () => {
        const advance = document.createElement("button");
        if (step === all.length - 1) bar.querySelector("[data-study=stop]").hidden = true;
        advance.textContent = step + 1 === all.length ? "Finish" : "Next";
        advance.onclick = (event) => {
          if (++step < all.length) display(event.detail === 0);
          else {
            bar.querySelector("[data-study=stop]").click();
            if (mode === "route") api.notify("Tour complete");
            else
              finish(
                test ? score + " / " + all.length + " correct" : "Lesson complete",
                test ? review : all.map(title),
              );
          }
        };
        text.after(advance);
      };
      {
        text.dataset.part = "";
        text.textContent = label(target);
        next();
        if (step) {
          const prev = document.createElement("button");
          prev.textContent = "Back";
          prev.onclick = () => {
            step--;
            display();
          };
          text.before(prev);
        }
      }
      // The camera needs the final bar dimensions, including wrapped labels.
      const visible=peel ? all.slice(step) : all;
      api.study(skull.includes(target)?skull:face?visible.filter(a=>!skull.includes(a)):visible,[target]);
    }
    display(keyboard);
    return previous;
  }
  return { index, builder, valid, edit, start, capturePicker: () => ({ ...discoveryUI.capture(), limit }) };
}
