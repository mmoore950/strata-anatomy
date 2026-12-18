import { cycles } from "./lessons.js";
const reference = "https://openstax.org/books/anatomy-and-physiology-2e/pages/";
const gut =
  "https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works";
const lessons = [
  [
    [
      "Inhale",
      "The diaphragm contracts and descends. The ribs lift. Air enters as alveolar pressure falls below atmospheric pressure.",
      "External intercostals help expand the thorax. Lung tissue follows the expanding chest through pleural coupling. The pressure difference driving airflow approaches zero at the end of inspiration.",
    ],
    [
      "Exhale",
      "Muscles relax. Elastic recoil raises alveolar pressure, driving air out.",
      "Quiet expiration is largely passive. Oxygen diffuses from alveoli into capillary blood and carbon dioxide moves the other way according to partial pressure gradients. Gas exchange continues throughout the breath.",
    ],
  ],
  [
    [
      "Filling",
      "The mitral and tricuspid valves open. Blood passes from atria to relaxed ventricles.",
      "Ventricular pressure falls below atrial pressure. Aortic and pulmonary valves are closed. Much of resting ventricular filling is passive.",
    ],
    [
      "Atrial contraction",
      "The atria contract to finish filling the ventricles.",
      "The two inlet valves are still open. The atrial contribution varies with heart rate and filling conditions.",
    ],
    [
      "Pressure rises",
      "Ventricular contraction closes both inlet valves. All four valves are closed.",
      "During isovolumetric contraction, pressure rises without a change in ventricular blood volume. The outlet valves remain closed until ventricular pressure exceeds arterial pressure.",
    ],
    [
      "Ejection",
      "The right ventricle pumps toward the lungs. The left pumps toward the body.",
      "Pulmonary and aortic valves open under forward pressure. The tricuspid and mitral valves stay closed. The atria are already filling from the veins.",
    ],
    [
      "Relaxation",
      "The outlet valves close. Pressure falls with all four valves closed.",
      "During isovolumetric relaxation the ventricles relax without filling. When ventricular pressure falls below atrial pressure, the next filling phase begins.",
    ],
  ],
  [
    [
      "Mouth",
      "The tongue pushes the prepared bolus toward the pharynx.",
      "Chewing and saliva bring the food together. Oral propulsion begins under voluntary control.",
    ],
    [
      "Pharynx",
      "The airway is protected as the bolus enters the esophagus.",
      "The soft palate seals the nasal passage. The larynx elevates, the vocal folds close and the upper esophageal sphincter relaxes.",
    ],
    [
      "Esophagus",
      "A wave of contraction follows the bolus toward the stomach.",
      "Smooth muscle relaxes ahead of the bolus. The lower esophageal sphincter relaxes so the bolus can enter the stomach.",
    ],
  ],
  [
    [
      "Mouth",
      "Chewing breaks up food and saliva starts starch digestion.",
      "The tongue mixes food with saliva. Salivary amylase acts on starch before swallowing.",
    ],
    [
      "Swallow",
      "The pharynx directs food into the esophagus. The airway closes briefly.",
      "Laryngeal elevation and closure of the vocal folds protect the airway. The upper esophageal sphincter relaxes.",
    ],
    [
      "Peristalsis",
      "Muscle contracts behind the bolus, propelling it toward the stomach.",
      "Coordinated contraction and relaxation progress down the esophagus. Sphincter relaxation allows entry into the stomach.",
    ],
    [
      "Stomach",
      "Muscular waves mix food with acid and enzymes, forming chyme.",
      "Acid helps activate pepsin for protein digestion. The pylorus meters small portions of chyme into the duodenum.",
    ],
    [
      "Bile and enzymes",
      "Bile from the liver and enzymes from the pancreas enter the duodenum.",
      "The liver makes bile and the gallbladder stores and concentrates it. Pancreatic bicarbonate helps neutralize acidic chyme.",
    ],
    [
      "Small intestine",
      "Villi provide surface for most nutrient absorption.",
      "Sugars and amino acids enter capillaries draining toward the liver. Most long-chain dietary fats enter intestinal lymph in chylomicrons.",
    ],
    [
      "Colon",
      "Water and electrolytes are absorbed as contents move toward the rectum.",
      "Colonic bacteria ferment some undigested carbohydrates. Propulsive contractions advance stool. Water absorption also occurs upstream.",
    ],
    [
      "Elimination",
      "The rectum fills. Coordinated muscle action allows stool to leave through the anus.",
      "Distension triggers a defecation reflex. Relaxation of the external anal sphincter and pelvic floor contributes to voluntary control.",
    ],
  ],
];
const checks = [
  [
    "Which muscle moves down during inspiration?",
    "Diaphragm",
    "Abdominal wall",
    "Contraction flattens the diaphragm and increases thoracic volume.",
  ],
  [
    "Which valves open for ejection?",
    "Mitral and tricuspid",
    "Aortic and pulmonary",
    "Pressure in the ventricles exceeds pressure in the arteries.",
  ],
  [
    "What propels the bolus through the esophagus?",
    "Peristalsis",
    "Gravity alone",
    "Contraction behind the bolus propels it forward.",
  ],
  [
    "Where are most nutrients absorbed?",
    "Colon",
    "Small intestine",
    "Villi give the small intestine a large absorptive surface.",
  ],
];
const svg = (body, label) =>
  '<svg viewBox="0 0 180 124" role="img" aria-label="' +
  label +
  '" fill="none" stroke-width="3" stroke-linecap="round">' +
  body +
  "</svg>";
const path = (d, c, w = 3) =>
  '<path d="' + d + '" stroke="' + c + '" stroke-width="' + w + '"/>';
const label = (x, y, str) =>
  '<text x="' +
  x +
  '" y="' +
  y +
  '" text-anchor="middle" fill="#f3f8ff" font-size="13">' +
  str +
  "</text>";
const blue = "#70d7ff",
  pink = "#ff968d",
  gold = "#ffdc88",
  mint = "#60e0c2";
const cues = [
  ["Diaphragm descends · lungs expand", "Diaphragm rises · lungs recoil"],
  [
    "Inlet valves open",
    "Both atria contract",
    "Ventricles build pressure · valves closed",
    "Ventricles eject · outlet valves open",
    "Ventricles relax · valves closed",
  ],
  [
    "Tongue propels the bolus",
    "Soft palate lifts · airway protected",
    "Esophagus contracts behind the bolus",
  ],
  [
    "Tongue and teeth mix food",
    "Bolus enters the pharynx",
    "Contraction moves down the esophagus",
    "Stomach mixes its contents",
    "Secretions enter the duodenum",
    "Nutrients cross the intestinal wall",
    "Colon absorbs water and electrolytes",
    "Contents move out of the rectum",
  ],
];
const atria = /^(Right|Left) atrium$/;
const ventricles = /^(Right|Left) ventricle$/;
const inletValve = /leaflet of (mitral|tricuspid) valve$/;
const outletValve = /leaflet of (aortic|pulmonary) valve$/;
function diagram(i, j) {
  if (i === 1) {
    const inlet = j < 2,
      outlet = j === 3;
    return svg(
      [49, 131]
        .map((x, l) => {
          const co = l ? pink : blue,
            sign = l ? 1 : -1;
          return (
            '<g transform="translate(' +
            x +
            ' 0)">' +
            label(0, 13, l ? "Left" : "Right") +
            '<rect data-chamber="atrium" x="-25" y="22" width="50" height="29" rx="13" stroke="' +
            co +
            '" fill="' +
            co +
            (j === 1 ? "aa" : "36") +
            '"/>' +
            '<path data-chamber="ventricle" d="M-25 64 Q-30 82 0 105 Q30 86 25 64 Z" fill="' +
            co +
            (j === 2 || outlet ? "aa" : "36") +
            '" stroke="' +
            co +
            '"/>' +
            label(0, 41, l ? "LA" : "RA") +
            label(0, 86, l ? "LV" : "RV") +
            path(inlet ? "M-21 56L-10 63M21 56L10 63" : "M-21 57H21", gold) +
            (inlet
              ? path("M0 46V68m-4-5 4 5 4-5", mint) +
                '<circle data-flow="inlet" r="4" fill="' +
                mint +
                '" stroke="#132230"/>'
              : "") +
            '<g transform="scale(' +
            sign +
            ' 1)">' +
            path("M23 79Q38 78 38 58V20", co) +
            path(outlet ? "M32 55l2-8m10 8-2-8" : "M32 55H44", gold) +
            (outlet
              ? path("M38 69V18m-5 6 5-6 5 6", mint) +
                '<circle data-flow="outlet" r="4" fill="' +
                mint +
                '" stroke="#132230"/>'
              : "") +
            "</g>" +
            label(0, 121, l ? "To body" : "To lungs") +
            "</g>"
          );
        })
        .join(""),
      "Schematic. Right side to lungs, left side to body. " +
        (inlet ? "Inlets open" : outlet ? "Outlets open" : "Valves closed"),
    );
  }
  if (i === 0)
    return svg(
      path("M90 8V43L64 62M90 43L116 62", "#cee6ef", 9) +
        '<g id="breath-shape" stroke="' +
        blue +
        '" fill="#28546e"><path d="M80 41Q48 12 32 89Q60 86 80 80Z"/><path d="M100 41Q132 12 148 89Q120 86 100 80Z"/></g>' +
        path(
          j
            ? "M21 29L21 55l-5-6m5 6 5-6M159 29V55l-5-6m5 6 5-6"
            : "M21 55V29l-5 6m5-6 5 6M159 55V29l-5 6m5-6 5 6",
          mint,
        ) +
        path(j ? "M90 35V8l-5 6m5-6 5 6" : "M90 8V35l-5-6m5 6 5-6", gold) +
        '<circle data-flow="breath" cx="90" r="4.5" fill="' +
        gold +
        '" stroke="#132230"/><path id="dome" stroke="' +
        pink +
        '" stroke-width="5"/>' +
        label(90, 120, j ? "Air out" : "Air in"),
      j ? "Ribs lower as air exits" : "Ribs lift as air enters",
    );
  const lines = [
    "M40 13H75",
    "M75 13Q85 14 85 26",
    "M85 26V47",
    "M85 47C120 20 137 69 99 63L85 56",
    "M85 56Q72 70 92 75",
    "M92 75H114Q130 82 109 86H74Q53 94 93 94H119",
    "M119 94V76Q120 70 109 70H59V103H88",
    "M88 103V119",
  ];
  return svg(
    (i === 2 ? lines.slice(0,4) : lines)
      .map((l, n) => path(l, n === j ? gold : "#8f6464", n === j ? 9 : 6))
      .join("") +
      (i === 2
        ? label(31, 35, "Mouth") + label(128, 28, "Pharynx") +
          label(59, 82, "Esophagus") + path("M45 26L56 17M101 27L90 21M72 71L84 42", "#d0d9e4", 1.3) +
          label(90, 114, "Swallow path (schematic)")
        : "") +
      (i === 2 ? "" : path("M34 41L63 41 70 52 48 55Z", j === 4 ? mint : "#906850", 7) +
      path("M47 50L81 65M136 64L94 69", j === 4 ? mint : "#786555", 4)) +
      (j === 5
        ? path("M66 83H28l8-5m-8 5 8 5M130 83H168l-8-5m8 5-8 5", mint)
        : "") +
      (j === 3 ? path("M106 44q14 4 2 11l2-5m-2 5 6 1", mint) : "") +
      '<path id="route" d="' +
      lines[j] +
      '"/><circle id="bolus" r="7" fill="' +
      mint +
      '" stroke="#0f2032" stroke-width="1.5"/>',
    lessons[i][j][0] + " highlighted on the digestive pathway",
  );
}
export function organMenu(picker = false) {
  return `<section class="organ-menu" aria-label="Organ animations"><h3>Organ animations</h3><div class="study-grid">${cycles
    .map(
      ([name], i) =>
        `<button data-study="cycle:${i}" aria-label="Open ${name} animation"><b>${name}</b></button>`,
    )
    .join(
      "",
    )}</div>${picker ? "<p>Watch a lesson, then return to your parts.</p>" : ""}</section>`;
}
// The region guide is separate from esophageal shape change.
const regions = [
  /^Tongue$|sublingual gland/i,
  /^(Oropharynx|Laryngopharynx|Soft palate)$/,
  /^Esophagus$/,
  /stomach/i,
  /^(Duodenum|Pancreas|Gallbladder|Liver)$/,
  /^(Jejunum|Ileum)$/,
  /colon|cecum/i,
  /^Rectum$/,
];
export function startLesson({ bar, c, i, atlas, origin, note }) {
  const stages = lessons[i],
    n = stages.length,
    [title, duration] = cycles[i],
    $ = (id) => bar.querySelector("#" + id) || document.getElementById(id);
  const reduced = () =>
    document.body.classList.contains("calm") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches;
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", title + " lesson");
  bar.innerHTML =
    '<div class="cycle-head"><strong>' +
    title +
    '</strong><button id="cycle-front">Reset to front</button><button data-study="stop">Back to ' + origin + '</button></div>' +
    '<div class="cycle-card" tabindex="0" role="region" aria-label="Stage explanation"><div id="diagram"></div><div><small><span id="cycle-status" role="status"></span> · ' +
    (i === 3 ? "time compressed" : "slowed demo") +
    '</small><b id="cycle-name" aria-live="off"></b><span id="cycle-cue"></span><p id="why"></p></div></div>' +
    '<button id="cycle-retry" hidden>Model unavailable · Retry</button><div class="cycle-controls"><button id="previous-phase" aria-label="Previous stage">‹</button><button data-study="pause" id="cycle-play"></button><button id="next-phase" aria-label="Next stage">›</button><input type="range" aria-label="' +
    title +
    ' timeline" min="0" max="1000" id="cycle-time"><select aria-label="Lesson pace" id="pace"><option value=".25">¼×</option><option value=".5">½×</option><option value="1" selected>1×</option></select></div>' +
    '<button id="explain" aria-controls="explanation" aria-expanded="false"><span class="cycle-grip" aria-hidden="true"></span><span id="cycle-part-title">Swipe up for details and parts</span></button><div id="cycle-picked" hidden><span id="cycle-picked-name"></span><button id="cycle-clear">Clear selection</button></div><span id="cycle-pick-report" class="cycle-sr" role="status"></span>' +
    '<dialog id="explanation" aria-labelledby="cycle-sheet-title"><button id="close-lesson" aria-label="Collapse lesson details"><span class="cycle-grip" aria-hidden="true"></span>Back to animation</button><div id="cycle-sheet-scroll"><h2 id="cycle-sheet-title">' +
    title +
    '</h2><div class="cycle-sheet-phase"><b id="cycle-sheet-phase"></b><button id="cycle-sheet-play"></button></div><section id="cycle-selection" aria-live="polite" hidden><h3 id="cycle-part-name"></h3><p id="cycle-part-note"></p><button id="cycle-isolate" aria-pressed="false">Isolate selected part</button></section><label class="cycle-picker">Find anatomy <input id="cycle-parts" type="search" autocomplete="off" placeholder="Name or side"></label><div id="cycle-search-results"></div><div id="big-diagram"></div><p>Illustrative timing. Valve states, flow and internal processes are shown schematically.</p><p>' +
    (i === 1
      ? "Blue shows the right heart and coral the left. A is atrium, V is ventricle. Gold lines show valve positions. Mint arrows and dots trace schematic flow. Teal marks the active chambers or valves. Gold stripes mark a selected part."
      : "The diagram is a simplified guide. Unconnected surfaces and omitted structures reflect atlas coverage. " +
        (i === 0
          ? "Gold shows airflow, green shows rib motion and coral marks the diaphragm."
          : "The moving dot traces the route on the diagram. The teal glow marks the region on the model. Only the esophageal wave changes its shape. Stages overlap in life.")) +
    '</p><button id="restart-cycle">↺ Replay lesson</button><ol>' +
    stages
      .map(
        ([name, why, more], j) =>
          '<li><button data-phase="' +
          j +
          '">' +
          name +
          "</button><p>" +
          more +
          "</p></li>",
      )
      .join("") +
    "</ol><h3>Key point</h3><p>" +
    checks[i][3] + '</p><a href="' +
    (i > 1 ? gut : reference + cycles[i][3]) +
    '" target="_blank" rel="noopener noreferrer">Read the source ↗</a></div></dialog>';
  const range = $("cycle-time"),
    play = $("cycle-play"),
    detail = $("explanation");
  document.body.append(detail);
  let step = -1,
    speed = 1,
    t = 0,
    then = 0,
    route,
    length,
    flow,
    chambers,
    ready = false,
    autoplay = true,
    observer,
    picked, isolated = false;
  const nameOf = (a) => [a.side && !a.name.toLowerCase().includes(a.side.toLowerCase()) ? a.side : "", a.name].filter(Boolean).join(" ");
  const parts = $("cycle-parts");
  const rows = [...c.rows].sort((a,b) => nameOf(a).localeCompare(nameOf(b)));
  const results = $("cycle-search-results");
  function showMatches(limit = 8) {
    const query=parts.value.trim().toLowerCase();
    const terms = query.split(/\s+/);
    const hits = rows.filter(a=>{
      const name = nameOf(a).toLowerCase();
      const words = /\blobe\b/.test(name) ? name.replace(/\bsuperior\b/g,"superior upper").replace(/\binferior\b/g,"inferior lower") : name;
      return terms.every(term=>words.includes(term));
    });
    hits.sort((a,b)=>Number(nameOf(b).toLowerCase()===query)-Number(nameOf(a).toLowerCase()===query));
    results.replaceChildren();
    for (const a of hits.slice(0,limit)) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = nameOf(a);
      button.setAttribute("aria-pressed",String(a===picked));
      button.onclick = () => {
        c.pick(a);
        closeDetails(false);

        ($("cycle-picked").hidden ? $("explain") : $("cycle-clear")).focus({preventScroll:true});
      };
      results.append(button);
    }
    const summary = document.createElement("small");
    summary.textContent = hits.length > 12 ? hits.length + " matches. Type more to narrow." :
      hits.length ? hits.length + " matches" : "No matches. Try another name or side.";
    results.append(summary);
    if (hits.length > limit) {
      const more=document.createElement("button");
      more.textContent="More matching parts";
      more.onclick=()=>{showMatches(limit+8);results.children[limit]?.focus();};
      results.append(more);
    }
  }
  parts.oninput = () => showMatches();
  function description(a) {
    if (/lobe of .*lung/i.test(a.name)) return "This lobe expands during inhalation and recoils during quiet exhalation.";
    if (/laryngopharynx/i.test(a.name)) return "The lower part of the pharynx leads to the esophagus behind the entrance to the larynx.";
    if (/oropharynx/i.test(a.name)) return "The portion of the pharynx behind the mouth receives the bolus from the tongue.";
    if (/bronch|trachea/i.test(a.name)) return "This airway conducts air between the upper airway and the lung tissue.";
    if (/leaflet/i.test(a.name)) return "This leaflet opens or closes as the pressure difference across its valve changes.";
    if (/atrium/i.test(a.name)) return "This upper chamber receives blood and sends it into its ventricle.";
    if (/ventricle/i.test(a.name)) return "This lower chamber ejects blood when its pressure exceeds that of its outflow artery.";
    return "This structure is shown in its anatomical context in the lesson.";
  }
  c.pick = (a) => {
    if (!ready || (a && !c.rows.includes(a))) return;
    if (a === picked) a = undefined;
    picked = a;
    isolated = false;
    updateIsolation();
    atlas.setOrganPreview(a);
    $("cycle-picked").hidden = !a;
    $("cycle-picked-name").textContent = a ? "Selected · " + nameOf(a) : "";
    if (detail.open) showMatches();

    $("cycle-pick-report").textContent = a ? nameOf(a) + " selected" : "Selection cleared";
    $("cycle-selection").hidden = !a;
    $("cycle-part-name").textContent = a ? nameOf(a) : "";
    $("cycle-part-note").textContent = a ? note(a) || description(a) : "";
    render();
  };
  function updateIsolation() {
    $("cycle-isolate").setAttribute("aria-pressed",String(isolated));
    $("cycle-isolate").textContent=isolated ? "Show all parts" : "Isolate selected part";
    for (const a of c.rows) if (a.mesh) a.mesh.visible=!isolated || a===picked;
    atlas.invalidate();
  }
  $("cycle-isolate").onclick=()=>{
    isolated=!isolated;
    updateIsolation();
    closeDetails(false);
    $("explain").focus({preventScroll:true});
  };
  $("cycle-clear").onclick = () => { c.pick(); $("explain").focus({preventScroll:true}); };
  function render() {
    const j = Math.min(n - 1, Math.floor(t * n)),
      local = t * n - j;
    const drawing = $("big-diagram").firstElementChild ? $("big-diagram") : $("diagram");
    if (step !== j) {
      step = j;
      $("cycle-name").textContent = j + 1 + "/" + n + " · " + stages[j][0];
      $("why").textContent = stages[j][1];
      drawing.innerHTML = diagram(i, j);
      route = $("route");
      length = route?.getTotalLength();
      $("cycle-cue").textContent = cues[i][j];
      flow = [...drawing.querySelectorAll("[data-flow]")];
      chambers = [...drawing.querySelectorAll("[data-chamber]")];
      range.setAttribute(
        "aria-valuetext",
        stages[j][0] + ", stage " + (j + 1) + " of " + n,
      );
      $("previous-phase").disabled = j === 0;
      $("next-phase").disabled = j === n - 1;
      sync();
    }
    const breath = (1 - Math.cos(t * 2 * Math.PI)) / 2;
    if (!i) {
      $("dome").setAttribute(
        "d",
        "M31 103 Q90 " + (55 + 42 * breath) + " 149 103",
      );
      $("breath-shape").setAttribute(
        "transform",
        "translate(90,36) scale(" +
          (1 + 0.08 * breath) +
          "," +
          (1 + 0.12 * breath) +
          ") translate(-90,-36)",
      );
    }
    if (route) {
      const p = route.getPointAtLength(length * local);
      $("bolus").setAttribute("cx", p.x);
      $("bolus").setAttribute("cy", p.y);
    }
    const ease = (x) => 0.5 - 0.5 * Math.cos(Math.PI * x);
    const atrialPulse = j === 1 ? ease(local) : j === 2 ? 1 - ease(local) : 0;
    const ventricularPulse =
      j === 3 ? ease(local) : j === 4 ? 1 : j === 0 ? 1 - ease(local) : 0;
    for (const dot of flow) {
      switch (dot.dataset.flow) {
        case "inlet":
          dot.setAttribute("cx", "0");
          dot.setAttribute("cy", 46 + 23 * local);
          break;
        case "outlet":
          dot.setAttribute("cx", "38");
          dot.setAttribute("cy", 69 - 51 * local);
          break;
        case "breath":
          dot.setAttribute("cy", j ? 35 - 27 * local : 8 + 27 * local);
          break;
      }
    }
    for (const chamber of chambers) {
      if (chamber.dataset.chamber === "atrium") {
        chamber.setAttribute("y", 22 + 4 * atrialPulse);
        chamber.setAttribute("height", 29 - 8 * atrialPulse);
      } else {
        chamber.setAttribute(
          "transform",
          "translate(0 64) scale(" +
            (1 - 0.12 * ventricularPulse) +
            ") translate(0 -64)",
        );
      }
    }
    for (const a of c.rows) {
      const u = a.mesh?.material.uniforms.organ.value;
      if (!u) continue;
      const highlight = a.mesh.material.uniforms.highlighted;
      if (i === 0) {
        const diaphragm = a.name === "Diaphragm",
          lung = /lobe of .*lung/i.test(a.name);
        u.set(diaphragm ? 2 : lung ? 1 : 0, breath, 0, 0);
        highlight.value = diaphragm ? 0.26 + 0.34 * breath
          : /^(Trachea|.*main bronchus)$/i.test(a.name) ? 0.16 : 0;
      }
      if (i === 1) {
        u.set(3, atrialPulse, ventricularPulse, 0);
        const active =
          j === 0
            ? inletValve.test(a.name)
            : j === 1
              ? atria.test(a.name)
              : j === 2
                ? ventricles.test(a.name)
                : j === 3
                  ? ventricles.test(a.name) || outletValve.test(a.name)
                  : outletValve.test(a.name);
        highlight.value = active
          ? 0.5 + 0.3 * Math.sin(Math.PI * local) ** 2
          : 0;
      }
      if (i > 1) {
        if (a.name === "Esophagus")
          u.set(j === 2 ? 4 : 0, local, a.min[1], a.max[1]);
        a.mesh.material.uniforms.highlighted.value = regions[j].test(a.name)
          ? 0.52 + 0.44 * Math.sin(Math.PI * local) ** 2
          : 0;
      }
      a.mesh.material.uniforms.organPick.value = Number(a === picked);
    }
    range.value = Math.round(t * 1000);
    atlas.invalidate();
  }
  function sync() {
    const command = c.playing ? "Pause" : "Play";
    play.innerHTML = svg(
      c.playing
        ? path("M68 30V94M112 30V94", "#10202a", 22)
        : '<path d="M59 14L139 62 59 110Z" fill="#10202a"/>',
      "",
    );
    play.firstChild.setAttribute("aria-hidden", "true");
    play.setAttribute(
      "aria-label",
      command + " " + title + " · " + stages[Math.max(0, step)][0],
    );
    play.title = command + " " + title;
    $("cycle-sheet-phase").textContent = stages[Math.max(0, step)][0] + (c.playing ? " / Playing" : " / Paused");
    $("cycle-sheet-play").textContent = command;
    $("cycle-sheet-play").setAttribute("aria-label", command + " " + title);
    const state = ready ? (c.playing ? "Playing" : "Paused") : "Loading";
    if ($("cycle-status").textContent !== state)
      $("cycle-status").textContent = state;
  }
  function tick(now) {
    if (!c.playing) return;
    if (document.hidden) return toggle(false);
    t =
      (t + (Math.min(0.1, (now - (then || now)) / 1000) * speed) / duration) %
      1;
    then = now;
    render();
    c.raf = requestAnimationFrame(tick);
  }
  function toggle(on) {
    cancelAnimationFrame(c.raf);
    then = 0;
    c.playing = ready && on;
    sync();
    if (on) c.raf = requestAnimationFrame(tick);
  }
  function seek(v) {
    toggle(false);
    bar.querySelector(".cycle-card").scrollTop = 0;
    t = Math.max(0, Math.min(1, v));
    render();
  }
  const pending = document.getElementById("layer-status"),
    retry = $("cycle-retry");
  const controls = bar.querySelector(".cycle-controls");
  const waiting = () => {
    if (ready) return;
    if (c.rows.length && c.rows.every((a) => a.mesh)) {
      ready = true;
      observer.disconnect();
      controls.inert = false;
      $("explain").disabled = false;
      retry.hidden = true;
      controls.hidden = false;
      bar.removeAttribute("aria-busy");
      render();
      toggle(autoplay && !reduced() && !document.hidden);
      if (
        document.activeElement === document.body ||
        document.activeElement === retry
      )
        play.focus({ preventScroll: true });
      return;
    }
    const failed =
      !pending.hidden && pending.textContent.includes("unavailable");
    retry.hidden = !failed;
    controls.hidden = failed;
    bar.setAttribute("aria-busy", String(!failed));
    $("cycle-status").textContent = failed
      ? "Model unavailable"
      : "Loading model…";
  };
  c.start = () => {
    controls.inert = true;
    $("explain").disabled = true;
    observer = new MutationObserver(waiting);
    observer.observe(pending, {
      childList: true,
      attributes: true,
      attributeFilter: ["hidden"],
    });
    render();
    waiting();
    if (ready) play.focus({ preventScroll: true });
    else bar.querySelector("[data-study=stop]").focus({ preventScroll: true });
  };
  retry.onclick = () => pending.click();
  c.pause = () => {
    autoplay = false;
    toggle(false);
  };
  c.dispose = () => {
    observer?.disconnect();
    for (const a of c.rows) {
      if (!a.mesh) continue;
      a.mesh.visible = true;
      a.mesh.material.uniforms.highlighted.value = 0;
      a.mesh.material.uniforms.organPick.value = 0;
      a.mesh.material.uniforms.organ.value.set(0, 0, 0, 0);
    }
    clearTimeout(settle);
    detail.remove();
    atlas.setOrganPreview(null);
    atlas.clearOrganHit();
  };
  play.onclick = $("cycle-sheet-play").onclick = () => toggle(!c.playing);
  range.onpointerdown = () => toggle(false);
  range.onkeydown = (e) => {
    if (
      [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
      ].includes(e.key)
    )
      toggle(false);
  };
  range.oninput = () => seek(+range.value / 1000);
  $("previous-phase").onclick = () => seek((step - 1) / n);
  $("next-phase").onclick = () => seek((step + 1) / n);
  $("pace").onchange = (e) => (speed = Number(e.target.value));
  let settle;
  function openDetails(dragging = false) {
    if (!ready) return;
    clearTimeout(settle);
    if (!detail.open) {
      $("big-diagram").append($("diagram").firstElementChild);
      if(dragging) detail.style.setProperty("--sheet-pull","100vh");
      detail.show();
      $("explain").setAttribute("aria-expanded", "true");
      $("cycle-sheet-scroll").scrollTop = 0;
      showMatches();
    }
    detail.toggleAttribute("data-dragging",dragging);
    if (!dragging) detail.style.removeProperty("--sheet-pull");
  }
  function closeDetails(animate = true) {
    if (!detail.open) return;
    clearTimeout(settle);
    detail.removeAttribute("data-dragging");
    if (!animate || reduced()) detail.close();
    else {
      detail.style.setProperty("--sheet-pull", detail.offsetHeight + "px");
      settle = setTimeout(()=>detail.close(),200);
    }
  }
  detail.addEventListener("close", () => {
    if (bar.hidden || !detail.isConnected) return;
    detail.style.removeProperty("--sheet-pull");
    if ($("big-diagram").firstElementChild) $("diagram").append($("big-diagram").firstElementChild);
    $("explain").setAttribute("aria-expanded", "false");
    if (detail.contains(document.activeElement)) $("explain").focus({preventScroll:true});
  });
  $("explain").onclick = () => { openDetails(); $("close-lesson").focus({preventScroll:true}); };
  $("close-lesson").onclick = () => { closeDetails(); $("explain").focus({preventScroll:true}); };
  detail.onkeydown = e => { if(e.key==="Escape"){e.stopPropagation();closeDetails(false);$("explain").focus();} };
  for (const [handle, opening] of [[$("explain"),true],[$("close-lesson"),false]]) {
    let start, height, offset, sampled, sampledAt, velocity, moved = false, suppress = false;
    handle.onpointerdown = event => {
      if (!event.isPrimary || event.button) return;
      start = sampled = event.clientY;
      const transform = detail.open ? getComputedStyle(detail).transform : "none";
      offset = transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m42;
      sampledAt = event.timeStamp; velocity = 0;
      moved = suppress = false;
      handle.setPointerCapture(event.pointerId);
    };
    handle.onpointermove = event => {
      if (start == null) return;
      const delta = event.clientY-start;
      velocity=(event.clientY-sampled)/Math.max(1,event.timeStamp-sampledAt);
      sampled=event.clientY; sampledAt=event.timeStamp;
      if (!moved && Math.abs(delta)<4) return;
      if (!moved) { openDetails(true); height=detail.offsetHeight; moved=true; }
      const travel = (opening ? height : offset) + delta;
      const excess = travel < 0 ? travel : Math.max(0, travel-height);
      const bounded = Math.min(height, Math.max(0, travel)) + 18*excess/(72+Math.abs(excess));
      detail.style.setProperty("--sheet-pull",bounded+"px");
    };
    const finish = event => {
      if (start == null) return;
      const delta=event.clientY-start;
      start=null;
      if (!moved) return;
      suppress=true;
      detail.removeAttribute("data-dragging");
      const travel=delta+(event.timeStamp-sampledAt<85 ? Math.max(-40,Math.min(40,velocity*85)) : 0);
      if (opening ? event.type!=="pointercancel" && travel<-32 : event.type==="pointercancel" || travel<32) openDetails();
      else closeDetails();
    };
    handle.onpointerup = handle.onpointercancel = handle.onlostpointercapture = finish;
    handle.addEventListener("click",e=>{
      if(suppress && e.detail){e.stopImmediatePropagation();suppress=false;}
    },true);
  }
  $("cycle-front").onclick = () => atlas.fitScreen(!reduced(), true);
  $("restart-cycle").onclick = () => {
    detail.close();
    seek(0);
    toggle(true);
  };
  for (const b of detail.querySelectorAll("[data-phase]"))
    b.onclick = () => {
      detail.close();
      seek(Number(b.dataset.phase) / n);
    };
}
