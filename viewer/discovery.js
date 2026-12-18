import {organMenu} from "./organ-lessons.js";
import { termsFor } from "./systems.js";
import { library } from "./systems.js";

// Catalog IDs, not translated labels or array positions. Paired structures default
// to one side so a new quiz isn't full of near-identical left/right choices.
const plans = [
  ["knee", "Knee bones", "knee", "Femur.r|Patella.r|Tibia.r", "kneecap knee cap thigh bone shin bone"],
  ["arm", "Arm bones", "arm", "Humerus.r|Radius.r|Ulna.r", "forearm elbow upper arm"],
  [
    "deltoid",
    "Deltoid",
    "shoulder",
    "Clavicular part of deltoid muscle.r|Acromial part of deltoid muscle.r|Scapular spinal part of deltoid muscle.r",
    "shoulder cap delts",
  ],
  [
    "shoulder",
    "Shoulder bones",
    "shoulder",
    "Clavicle.r|Scapula.r|Humerus.r",
    "collarbone shoulder blade collar bone",
  ],
  [
    "cuff",
    "Rotator cuff",
    "shoulder",
    "Supraspinatus muscle.r|Infraspinatus muscle.r|Teres minor muscle.r|Subscapularis muscle.r",
    "rotate shoulder",
  ],
  [
    "wrist",
    "Wrist bones",
    "hand arm",
    "Scaphoid bone.r|Lunate bone.r|Triquetrum bone.r|Pisiform bone.r|Trapezium bone.r|Trapezoid bone.r|Capitate bone.r|Hamate bone.r",
    "carpals",
  ],
  [
    "index",
    "Index finger",
    "hand",
    "Second metacarpal bone.r|Proximal phalanx of second finger of hand.r|Middle phalanx of second finger of hand.r|Distal phalanx of second finger of hand.r",
    "pointer finger knuckle",
  ],
  ["nerves", "Hand nerves", "hand arm", "Median nerve.r|Ulnar nerve.r|Radial nerve.r", "fingers nerves wrist"],
  [
    "stability",
    "Knee support",
    "knee",
    "Anterior cruciate ligament.r|Posterior cruciate ligament.r|Medial meniscus.r|Lateral meniscus.r",
    "acl pcl meniscus menisci",
  ],
  [
    "quads",
    "Front thigh",
    "leg knee",
    "Rectus femoris muscle.r|Vastus lateralis muscle.r|Vastus intermedius muscle.r|Vastus medialis muscle.r",
    "quads quadriceps",
  ],
  [
    "hamstrings",
    "Back of thigh",
    "leg knee hip",
    "Long head of biceps femoris.r|Short head of biceps femoris.r|Semitendinosus muscle.r|Semimembranosus muscle.r",
    "hamstrings",
  ],
  ["pelvis", "Hip & pelvis", "hip", "Sacrum|Hip bone.r|Femur.r|Coccyx", "tailbone"],
  [
    "glutes",
    "Buttocks",
    "hip",
    "Gluteus maximus muscle.r|Gluteus medius muscle.r|Gluteus minimus muscle.r",
    "glutes gluteal butt",
  ],
  ["foot", "Ankle & heel", "foot leg", "Tibia.r|Fibula.r|Talus.r|Calcaneus.r", "heel bone ankle bones"],
  [
    "toes",
    "Big toe",
    "foot",
    "First metatarsal bone.r|Proximal phalanx of first finger of foot.r|Distal phalanx of first finger of foot.r",
    "toes",
  ],
  [
    "spine",
    "Lower spine",
    "back",
    "Vertebra L1|Vertebra L2|Vertebra L3|Vertebra L4|Vertebra L5|Sacrum",
    "lumbar back vertebrae",
  ],
  [
    "upper",
    "Upper back",
    "back shoulder",
    "Descending part of trapezius muscle.r|Rhomboid major muscle.r|Rhomboid minor muscle.r|Latissimus dorsi muscle.r",
    "lats traps",
  ],
  [
    "ribs",
    "Rib cage",
    "chest",
    "Manubrium of sternum|Body of sternum|Xiphoid process|First rib.r|Fifth rib.r|Tenth rib.r",
    "sternum breastbone ribcage",
  ],
  [
    "chest",
    "Chest muscles",
    "chest",
    "Clavicular head of pectoralis major muscle.r|Sternocostal head of pectoralis major muscle.r|Pectoralis minor muscle.r",
    "pecs chest",
  ],
  [
    "neck",
    "Neck bones",
    "neck",
    "Atlas (C1)|Axis (C2)|Vertebra C3|Vertebra C4|Vertebra C5|Vertebra C6|Vertebra C7",
    "cervical spine",
  ],
  ["brain", "Brain landmarks", "head", "Precentral gyrus.r|Postcentral gyrus.r|Thalamus.r|Hippocampus.r", "brain"],
  [
    "face",
    "Face & skull",
    "head",
    "Frontal bone|Nasal bone.r|Zygomatic bone.r|Maxilla.r|Mandible",
    "jaw face cheeks nose",
  ],
  [
    "organs",
    "Major organs",
    "organs",
    "Superior lobe of right lung|Right ventricle|Liver|Stomach|Kidney.r|Spleen",
    "internal organs belly guts lungs kidneys heart",
  ],
  [
    "heart",
    "Heart chambers",
    "organs chest",
    "Right atrium|Right ventricle|Left atrium|Left ventricle",
    "heart chambers",
  ],
  [
    "kidneys",
    "Urinary system",
    "organs",
    "Kidney.r|Renal pelvis.r|Ureter.r|Urinary bladder|Urethra",
    "kidneys urine bladder",
  ],
  [
    "pelvic",
    "Female reproductive anatomy",
    "organs hip",
    "HRA-right-ovary|HRA-fundus|HRA-body|HRA-cervix|HRA-vagina",
    "uterus ovaries reproductive",
  ],
  [
    "walk",
    "Walking",
    "leg foot",
    "Gluteus medius muscle.r|Rectus femoris muscle.r|Soleus muscle.r|Tibialis anterior muscle.r",
    "walk gait stride",
    1,
  ],
  [
    "stairs",
    "Climbing stairs",
    "knee leg hip",
    "Gluteus maximus muscle.r|Vastus lateralis muscle.r|Vastus medialis muscle.r|Soleus muscle.r",
    "climb steps up stairs stair climbing upstairs step",
    1,
  ],
  [
    "grip",
    "Gripping a cup",
    "hand arm",
    "Flexor digitorum profundus.r|Humero-ulnar head of flexor digitorum superficialis.r|Opponens pollicis muscle.r",
    "grip squeeze fist hold grabbing grasp",
    1,
  ],
  [
    "breathe",
    "Breathing",
    "organs chest",
    "Diaphragm|Trachea|Right main bronchus|Superior lobe of right lung|Middle lobe of right lung|Inferior lobe of right lung",
    "breathe breath air lungs windpipe inhale",
    1,
  ],
  [
    "reach",
    "Raising an arm",
    "shoulder arm",
    "Supraspinatus muscle.r|Acromial part of deltoid muscle.r|Serratus anterior muscle.r|Descending part of trapezius muscle.r",
    "reach overhead lift arm raise",
    1,
  ],
  [
    "bend",
    "Bending the elbow",
    "arm",
    "Long head of biceps brachii.r|Short head of biceps brachii.r|Brachialis muscle.r|Brachioradialis muscle.r",
    "curl biceps forearm bend elbow",
    1,
  ],
  [
    "run",
    "Running",
    "leg hip",
    "Psoas major.r|Gluteus maximus muscle.r|Rectus femoris muscle.r|Semitendinosus muscle.r|Soleus muscle.r",
    "running sprint jog jogging run",
    1,
  ],
  [
    "squat",
    "Squatting",
    "knee hip leg",
    "Gluteus maximus muscle.r|Vastus lateralis muscle.r|Vastus intermedius muscle.r|Vastus medialis muscle.r|Soleus muscle.r",
    "sitting standing squat",
    1,
  ],
  [
    "tiptoe",
    "Standing on tiptoe",
    "foot leg",
    "Medial head of gastrocnemius.r|Lateral head of gastrocnemius.r|Soleus muscle.r",
    "calves calf heel raise tiptoes",
    1,
  ],
  [
    "hipflex",
    "Lifting the knee",
    "hip knee",
    "Psoas major.r|Iliacus muscle.r|Rectus femoris muscle.r",
    "hip flexor hip flexion marching",
    1,
  ],
  [
    "turn",
    "Turning the head",
    "neck",
    "Sternocleidomastoid muscle.r|Splenius capitis muscle.l|Obliquus inferior capitis muscle.l",
    "look neck turn rotate head",
    1,
  ],
  [
    "core",
    "Bending the trunk",
    "back",
    "Rectus abdominis muscle.r|Internal abdominal oblique muscle.r|External abdominal oblique muscle.r",
    "abs core bending crunch stomach muscles",
    1,
  ],
  [
    "chew",
    "Chewing",
    "head",
    "Mandible|Superficial part of masseter.r|Temporalis muscle.r|Medial pterygoid muscle.r",
    "bite jaw chew mouth",
    1,
  ],
  [
    "food",
    "Digesting food",
    "organs",
    "Oesophagus|Stomach|Duodenum|Jejunum|Ileum|Cecum|Ascending colon|Transverse colon|Descending colon|Sigmoid colon|Rectum",
    "digestion food pipe esophagus gut intestine bowels eat",
    1,
  ],
  ["vision", "Seeing", "head", "Cornea.r|Iris.r|Lens.r|Vitreous body.r|Retina.r", "vision see eye", 1],
  [
    "hearing",
    "Hearing",
    "head",
    "Tympanic membrane.r|Malleus.r|Incus.r|Stapes.r|Cochlea.r",
    "sound ear eardrum hear",
    1,
  ],
];
// The ID selector is also used by the data audit. Missing models are never
// silently replaced by a different catalog match.
export const collections = plans.map(([id, name, areas, ids, aliases, activity]) => ({
  id,
  name,
  areas: areas.split(" "),
  ids: ids.split("|"),
  aliases,
  activity: !!activity,
}));

const activityCues = {
  walk: ["walk", "Compare hip support, lifting the foot and pushing off."],
  stairs: ["up", "Hip and knee muscles lift you onto the step. The calf helps push off."],
  grip: ["", "Finger flexors curl around the cup while the thumb moves across the palm."],
  breathe: ["", "Follow air into the lungs and find the diaphragm below them."],
  reach: ["raise", "See which muscles raise the arm and rotate the shoulder blade."],
  bend: ["curl", "Compare muscles that pull the forearm toward the upper arm."],
  run: ["run", "Trace hip drive, knee bend and the push from the calf."],
  squat: ["squat", "Compare the muscles that control lowering and lift you back up."],
  tiptoe: ["heels", "Find the calf muscles that lift the heel."],
  hipflex: ["", "See which muscles bring the thigh toward the trunk."],
  turn: ["look", "Find muscles on opposite sides of the neck that turn the head together."],
  core: ["", "Compare front and side abdominal muscles that bend the trunk."],
  chew: ["", "Find the jaw and muscles that close it."],
  food: ["", "Follow the route from the food pipe to the rectum."],
  vision: ["", "Trace the light path through the eye toward the retina."],
  hearing: ["", "Follow sound from the eardrum to the inner ear."],
};
const areas = {
  head: "Head",
  neck: "Neck",
  shoulder: "Shoulder",
  chest: "Chest",
  arm: "Arm",
  back: "Back",
  hand: "Hand",
  organs: "Organs",
  hip: "Hip",
  leg: "Leg",
  knee: "Knee",
  foot: "Foot",
};
const systemGroups = [
  ["Movement", "Skeleton Muscles Joints Ligaments Cartilage Tendons Fascia"],
  [
    "Organs & circulation",
    "Heart Arteries Veins Respiratory Digestive Urinary Endocrine Lymphatic Hepatic Membranes Male",
  ],
  ["Brain, senses & skin", "Neural Nerves Senses Skin"],
  ["Female reproductive anatomy", "Female"],
];
const synonyms = {
  kneecap: "patella",
  shinbone: "tibia",
  thighbone: "femur",
  collarbone: "clavicle",
  tailbone: "coccyx",
  jawbone: "mandible",
  windpipe: "trachea",
  abs: "rectus abdominis",
  biceps: "biceps brachii",
  pecs: "pectoralis",
  lats: "latissimus",
  knees: "knee",
  hands: "hand",
  feet: "foot",
  acl: "anterior cruciate ligament",
  pcl: "posterior cruciate ligament",
  delts: "deltoid",
  esophagus: "oesophagus",
  "shoulder blade": "scapula",
  "knee cap": "patella",
  "breast bone": "sternum",
  "upper arm bone": "humerus",
  "funny bone": "ulnar nerve",
  "thigh bone": "femur",
  "shin bone": "tibia",
  "collar bone": "clavicle",
  butt: "gluteus",
  kneecaps: "patella",
  brain: "brain",
  lungs: "lung",
  kidneys: "kidney",
  stair: "stairs",
  staircase: "stairs",
};
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const vocabulary = [
  ...new Set([
    ...Object.keys(synonyms),
    ...Object.keys(areas),
    ...collections.flatMap((g) => normalize(g.name + " " + g.aliases).split(" ")),
  ]),
].filter((k) => k.length >= 5);
function closeWord(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) return closeWord(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  );
}
export function buildIndex(items) {
  const known = new Set(items.map((a) => a.id));
  const groups = collections.filter((g) => g.ids.every((id) => known.has(id))).map((g) => ({ ...g }));
  const alias = new Map(),
    region = new Map(),
    tokens = new Set(vocabulary);
  for (const a of items) {
    const y = (a.max[1] + a.min[1]) / 2,
      r = a.region,
      n = a.name.toLowerCase(),
      set = new Set();
    if (r === "Upper limb") set.add(y < 0.87 ? "hand" : y >= 1.3 ? "shoulder" : "arm");
    if (r === "Lower limb") set.add(y < 0.125 ? "foot" : y > 0.79 ? "hip" : y > 0.39 && y < 0.49 ? "knee" : "leg");
    if (r === "Head & neck") set.add(y > 1.509 ? "head" : "neck");
    if (r === "Thorax") set.add("chest");
    if (r === "Thorax & back") set.add(/rib|stern|pectora|costal/.test(n) ? "chest" : "back");
    if (r === "Vertebral canal" || /vertebra|spinal|spine/.test(n)) set.add("back");
    if (/pelvis/i.test(r) || r === "Trunk & pelvis") set.add("hip");
    if (r === "Abdomen") set.add(/spinal|vertebra|spinous|lumbar/.test(n) ? "back" : "trunk");
    if (/^(Heart|Digestive|Respiratory|Hepatic|Male|Urinary|Endocrine|Female)$/.test(a.system))
      set.add("organs");
    if (/deltoid|rotator cuff|scapular stabilizers/i.test(a.group) || /shoulder|scapul|clavicul/.test(n))
      set.add("shoulder");
    if (/knee|patell|menisc/.test(n)) set.add("knee");
    region.set(a.id, set);
    for (const t of normalize(a.name).split(" ")) if (t.length >= 5) tokens.add(t);
  }
  const variants = (g, left) =>
    g.ids.map((id) => {
      if (!left) return id;
      const opposite = id.replace(/\.([lr])$/, (_, s) => (s === "r" ? ".l" : ".r"));
      return known.has(opposite) ? opposite : id;
    });
  for (const g of groups) {
    g.search = normalize(g.name + " " + g.aliases + " " + g.areas.join(" "));
    for (const id of new Set([...variants(g, false), ...variants(g, true)])) {
      const set = region.get(id);
      if (!g.activity || !set.size) g.areas.forEach((k) => set.add(k));
      alias.set(id, (alias.get(id) || "") + " " + g.search);
    }
  }
  const indexed = items.map((a) => ({
    a,
    name: normalize(a.name),
    tokens: normalize([a.name, a.side, a.group, a.whole, termsFor(a), ...region.get(a.id)].join(" ")),
    related: alias.get(a.id) || "",
  }));
  function find(query, system, area, side) {
    const raw = normalize(query)
      .replace(/^(?:what (?:helps me|helps you|muscles help me|muscles) |how (?:do i|to) |i want to study )/, "")
      .replace(/^(?:my|the) /, "");
    const needle = raw.replace(/^(right|left) /, "");
    const term = synonyms[needle] || needle;
    const useSide = raw.match(/^(right|left) /)?.[1] || side;
    const matching = (t) => {
      const terms = t.split(" "),
        list = [];
      for (const { a, name, tokens, related } of indexed) {
        if (
          (system && a.system !== system) ||
          (area && !region.get(a.id).has(area)) ||
          (useSide && a.side && a.side.toLowerCase() !== useSide)
        )
          continue;
        const rank = !t
          ? related
            ? 1
            : 5
          : name === t
            ? 0
            : name.startsWith(t)
              ? 1
              : name.includes(t)
                ? 2
                : terms.every((x) => related.split(" ").includes(x))
                  ? 3
                  : terms.every((x) => tokens.includes(x))
                    ? 4
                    : terms.every((x) => related.includes(x))
                      ? 5
                      : -1;
        if (rank >= 0) list.push({ a, rank });
      }
      list.sort((a, b) => a.rank - b.rank);
      return list;
    };
    let rows = matching(term),
      corrected = "";
    if (!rows.length && term.length >= 4) {
      const fixes = [...tokens].filter((k) => closeWord(term, k));
      if (fixes.length === 1) {
        corrected = fixes[0];
        rows = matching(synonyms[corrected] || corrected);
      }
    }
    const words = (corrected || needle).split(" ");
    const suggestions =
      needle.length >= 3
        ? groups
            .filter((g) =>
              words.every((k) => g.search.includes(k) || (k.length > 3 && g.search.includes(k.replace(/s$/, "")))),
            )
            .slice(0, 4)
        : [];
    return { rows, corrected, suggestions };
  }
  return { find, groups, region, variants };
}

// The labeled buttons mirror the regions of the touchable diagram, so the map
// also works with a keyboard, screen reader or larger type.
function map(back) {
  const left = ["head", "shoulder", "arm", "hand", "hip", "knee"];
  const right = back
    ? ["neck", "back", "chest", "organs", "leg", "foot"]
    : ["neck", "chest", "back", "organs", "leg", "foot"];
  const zones = [
    ["head", 50, 18, 28, 32],
    ["neck", 50, 38, 22, 12],
    ["shoulder", 24, 51, 26, 22],
    ["shoulder", 76, 51, 26, 22],
    [back ? "back" : "chest", 50, 64, 30, 29],
    [back ? "back" : "organs", 50, 95, 32, 31],
    ["arm", 24, 88, 16, 57],
    ["arm", 76, 88, 16, 57],
    ["hand", 13, 128, 20, 35],
    ["hand", 87, 128, 20, 35],
    ["hip", 50, 123, 37, 24],
    ["leg", 50, 158, 47, 46],
    ["knee", 50, 192, 47, 26],
    ["leg", 50, 224, 40, 42],
    ["foot", 50, 259, 40, 30],
  ];
  const marker = {
    head: [47, 18],
    shoulder: [31, 52],
    arm: [23, 91],
    hand: [14, 133],
    hip: [35, 126],
    knee: [39, 192],
    neck: [54, 39],
    chest: [60, 65],
    back: [59, 84],
    organs: [57, 104],
    leg: [62, 156],
    foot: [66, 261],
  };
  const row = (keys) =>
    keys.map((k) => '<button data-discover="area:' + k + '">' + areas[k] + "</button>").join("");
  const lines = (keys, right) =>
    keys
      .map((k, i) => {
        const [x, y] = marker[k],
          edge = right ? 108 : -8,
          from = right ? 93 : 7;
        return (
          '<path d="M' +
          edge +
          " " +
          (23 + i * 46) +
          "H" +
          from +
          "L" +
          x +
          " " +
          y +
          '" stroke="#71b6b5" stroke-width=".9" fill="none"/><circle cx="' +
          x +
          '" cy="' +
          y +
          '" r="2.7" fill="#7afae1" stroke="#13474c"/>'
        );
      })
      .join("");
  const limb =
    "M42 36 Q41 42 31 45 Q21 47 20 58 L18 82 Q17 87 15 94 L9 119 Q5 123 5 134 L7 140 Q9 144 11 142 L13 132 L16 128 L17 119 L26 97 L29 82 L34 67 Q37 84 34 104 Q29 114 29 133 Q27 152 34 181 L33 195 Q28 208 34 232 L36 251 L30 262 Q28 269 36 268 L44 264 L43 250 Q46 234 46 220 L45 194 L49 148 L50 133";
  const details = back
    ? "M50 41V113 M31 57L44 77 47 55 M69 57L56 77 53 55 M33 123 Q41 139 50 130 Q59 139 67 123"
    : "M34 53Q43 52 50 57 Q57 52 66 53 M35 70Q45 76 50 69 Q55 76 65 70 M50 61V106 M34 109L50 126L66 109";
  return (
    '<div class="area-map"><div>' +
    row(left) +
    '</div><svg aria-hidden="true" viewBox="0 0 100 276" fill="#42656f"><path d="M42 36Q29 13 44 6 Q50 3 56 6 Q71 13 58 36Z"/><path d="' +
    limb +
    'L50 30L42 30Z"/><path transform="translate(100,0) scale(-1,1)" d="' +
    limb +
    'L50 30L42 30Z"/><path d="' +
    details +
    ' M39 144L40 180M61 144L60 180 M37 199L40 235 M63 199L60 235" stroke="#90b8bb" stroke-width="1.4" fill="none"/>' +
    lines(left, false) +
    lines(right, true) +
    zones
      .map(
        ([k, x, y, w, h]) =>
          '<rect data-hit="area:' +
          k +
          '" x="' +
          (x - w / 2) +
          '" y="' +
          (y - h / 2) +
          '" width="' +
          w +
          '" height="' +
          h +
          '" fill="transparent"/>',
      )
      .join("") +
    "</svg><div>" +
    row(right) +
    '</div></div><button data-discover="flip">' +
    (back ? "Show front" : "Show back") +
    "</button>"
  );
}

export function discovery(el, api, index, { getSelection, reason, add, refresh, resume }) {
  const { esc } = api,
    filter = el.querySelector("#set-filter"),
    system = el.querySelector("#set-system"),
    content = el.querySelector("#discover-content"),
    nav = el.querySelector("#discover-nav"),
    explore = api.studySelection?.() || [];
  const button = (action, html, extra = "") =>
    '<button type="button" data-discover="' + action + '" ' + extra + ">" + html + "</button>";
  const tabLabels = { map: "Body map", activities: "Activities", systems: "Systems" };
  const countBySystem = new Map();
  for (const a of api.items) countBySystem.set(a.system, (countBySystem.get(a.system) || 0) + 1);
  let { tab = "map", area = "", side = "both", back = false } = resume || {};
  if (resume) {
    filter.value = resume.query;
    system.value = resume.layer;
  }
  const related = explore.length
    ? index.groups.filter((g) =>
        g.ids.some((id) => explore.some((a) => a.id === id || a.id === id.replace(/\.r$/, ".l"))),
      )
    : [];
  // Track explicit additions so removing one group preserves shared bones.
  const addedGroups = new Map(resume?.groups);
  function groupIds(g) {
    const selectedSide =
      filter.value
        .trim()
        .match(/^(left|right)\b/i)?.[1]
        ?.toLowerCase() || (filter.value.trim() && g.id==="face" ? "both" : side);
    const left = index.variants(g, true),
      right = index.variants(g, false);
    return selectedSide === "both" ? [...new Set([...right, ...left])] : selectedSide === "left" ? left : right;
  }
  function card(g) {
    const ids = groupIds(g),
      chosen = getSelection(),
      missing = ids.filter((id) => !chosen.has(id)).length;
    const paired = ids.some((id) => /\.[lr]$/.test(id)),
      description = paired
        ? (ids.some((id) => id.endsWith(".l")) && ids.some((id) => id.endsWith(".r"))
            ? "Both sides"
            : ids.some((id) => id.endsWith(".l"))
              ? "Left"
              : "Right") + " · "
        : "";
    const count = description + ids.length + " parts";
    return button(
      "group:" + g.id,
      "<span><b>" +
        esc(g.name) +
        "</b><small>" +
        (missing ? count : "Remove · " + count) +
        '</small></span><span class="part-mark" aria-hidden="true">' +
        (missing ? "+" : "−") +
        "</span>",
      'aria-label="' +
        (missing ? "Add " : "Remove ") +
        esc(g.name) +
        ", " +
        count +
        '" ' +
        ('aria-pressed="' + !missing + '"'),
    );
  }
  const cards = (groups) => '<div class="discovery-cards">' + groups.map(card).join("") + "</div>";
  const regions = (rows) => {
    const list = Object.entries(areas)
      .map(([key, label]) => [key, label, rows.filter(({ a }) => index.region.get(a.id).has(key)).length])
      .filter(([, , n]) => n);
    return list.length > 1 && rows.length > 12
      ? '<div class="discovery-facets">' +
          list.map(([key, label, n]) => button("area:" + key, label + " · " + n)).join("") +
          "</div>"
      : "";
  };
  function render(result) {
    const { rows, suggestions, corrected } = result;
    const search = !!filter.value.trim(),
      layer = system.value;
    nav.innerHTML = Object.entries(tabLabels)
      .map(([k, v]) => button("tab:" + k, v, 'aria-pressed="' + (!search && k === tab) + '"'))
      .join("");
    const focused=!!(area||layer)&&!search;
    el.classList.toggle("topic",focused);
    el.classList.toggle("listParts",!!(search||layer));
    let html = "";
    if (search) {
      html =
        button("clear", "Clear search") +
        (corrected && rows.length ? "<strong>Matches for “" + esc(corrected) + "”</strong>" : "");
      if (!layer && suggestions.length) html += "<h3>Suggested groups</h3>" + cards(suggestions);
    } else if (area || layer) {
      const label = area ? areas[area]+(layer ? " · "+library[layer][0] : "") : library[layer][0];
      const subset = index.groups.filter((g) => area && g.areas.includes(area) && !layer);
      html =
        '<div class="topic-title">' + button("back","‹ " + (area && layer ? (tab==="systems"?library[layer][0]:areas[area]) : tabLabels[tab])) +
        '<h2>'+esc(label)+'</h2></div>';
      if (area==="organs" && !layer) html += organMenu(true);
      if (subset.length) html += '<p>Choose a topic to start your lesson.</p>'+cards(subset);
      if (!area && layer) html += regions(rows);
      if(area && !layer){
        html+=button("individual",el.classList.contains("individual")?"Back to topics":"Choose individual parts",'aria-expanded="'+el.classList.contains("individual")+'"');
      }
    } else if (tab === "map") {
      html = map(back);
      if (explore.length)
        html += button(
          "explore",
          "<b>+ Add from Explore</b><small>" +
            esc(explore.length === 1 ? explore[0].name : explore.length + " selected parts") +
            "</small>",
        );
      if (related.length) html += "<h3>Related to your Explore selection</h3>" + cards(related.slice(0, 3));
    } else if (tab === "activities") {
      html =
        "<h3>Study an activity</h3>" +

        '<div class="discovery-tip">Choose an activity to study the parts involved.</div>' +
        cards(index.groups.filter((g) => g.activity));
    } else {
      html = systemGroups
        .map(
          ([name, keys]) =>
            "<h3>" +
            name +
            '</h3><div class="discovery-cards">' +
            keys
              .split(" ")
              .map((k) =>
                button(
                  "system:" + k,
                  "<span><b>" +
                    esc(library[k][0]) +
                    "</b><small>" +
                    countBySystem.get(k) +
                    ' parts</small></span><span class="part-mark" aria-hidden="true">›</span>',
                ),
              )
              .join("") +
            "</div>",
        )
        .join("");
    }
    content.innerHTML = html;
    const empty = !area && !layer && !search;
    el.querySelector("#discover-all").textContent = empty
      ? "All parts · " + rows.length
      : rows.length + " matching " + (rows.length === 1 ? "part" : "parts");
    el.classList.toggle("searching", search);
    const selected = getSelection();
    for(const [key,ids] of addedGroups) if(!ids.some(id=>selected.has(id))) addedGroups.delete(key);
    const activity = selected.size
      ? index.groups.find((g) => {
          if (!g.activity) return false;
          const ids = index.variants(g, false),
            opposite = index.variants(g, true);
          return [ids, opposite, [...new Set([...ids, ...opposite])]].some(
            (list) => list.length === selected.size && list.every((id) => selected.has(id)),
          );
        })
      : null;
    const context = el.querySelector("#group-context");
    if (activity) {
      const [id, info] = activityCues[activity.id];
      context.innerHTML =
        "<div><b>" +
        esc(activity.name) +
        "</b> · " +
        esc(info) +
        "<small>Lessons show one part at a time.</small></div>" +
        (id ? '<button data-study="watchpart:' + id + '">Watch movement</button>' : "");
    } else context.replaceChildren();
    if (explore.length && !getSelection().size && tab === "map" && empty) {
      const node = content.querySelector('[data-discover="explore"]');
      content.prepend(node);
    }
  }
  const areaScroller = el.parentElement;
  function top() {
    areaScroller.scrollTop = 0;
  }
  function focusNew(target) {
    target?.focus({ preventScroll: true });
    if (!document.body.classList.contains("calm") && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      content.getAnimations?.().forEach((a) => a.cancel());
      content.animate?.(
        [
          { opacity: 0.64, transform: "translateY(18px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 185, easing: "cubic-bezier(.2,.7,.25,1)" },
      );
    }
  }
  function browse() {
    area = "";
    side = "both";
    system.value = "";
    filter.value = "";
  }
  function selectParts(ids, name) {
    const chosen = getSelection(),
      extra = ids.filter((id) => !chosen.has(id));
    if (!extra.length) return "Already selected. Use × to remove a part.";
    if (extra.length + chosen.size > 24)
      return "This group would exceed 24 parts. Remove a part or clear the selection first.";
    for (const id of extra) {
      const problem = reason(api.items.find((a) => a.id === id));
      if (problem) return problem;
    }
    const count = add(extra);
    if (!count) return "These parts cannot be studied together. Clear your selection first.";
    return count === 1 ? "Choose one more part to start" : name + " · " + count + " selected";
  }
  el.onclick = (e) => {
    const tile = e.target.closest("[data-discover],[data-hit]");
    if (!tile) return;
    const [key, k] = (tile.dataset.discover || tile.dataset.hit).split(":");
    let message = "",
      selector = "",
      added = false;
    if(["area","tab","back","system","clear"].includes(key))el.classList.remove("individual");
    switch (key) {
      case "tab":
        browse();
        tab = k;
        selector = "tab:" + k;
        break;
      case "flip":
        back = !back;
        selector = "flip";
        break;
      case "area":
        area = k;
        side="both";
        selector = "back";
        break;
      case "system":
      case "layer":
        system.value = k;
        selector = "back";
        break;
      case "back":
        if (area && system.value) {
          if (tab === "systems") area = "";
          else system.value = "";
        } else browse();
        break;
      case "individual":
        tile.setAttribute("aria-expanded",el.classList.toggle("individual"));
        if(el.classList.contains("individual")){
          tile.textContent="Back to topics";
          tile.scrollIntoView({block:"start"});
          el.querySelector("#set-results button")?.focus({preventScroll:true});
        }else{tile.textContent="Choose individual parts";top();}
        return;
      case "side":
        side = k;
        selector = "side:" + k;
        break;
      case "clear":
        browse();
        break;
      case "group": {
        const g = index.groups.find((g) => g.id === k);
        const ids=groupIds(g), selected=getSelection();
        if(ids.every(id=>selected.has(id))){
          addedGroups.delete(g.id);
          const shared = new Set([...addedGroups.values()].flat());
          for(const id of ids) if(!shared.has(id)) selected.delete(id);
          message=g.name+" removed · "+selected.size+" selected";
        }else {
          message=selectParts(ids,g.name);
          if(ids.every(id=>getSelection().has(id))) addedGroups.set(g.id,ids);
        }
        selector="group:"+k;
        break;
      }
      case "explore":
        added = true;
        message = selectParts(
          explore.map((a) => a.id),
          "From Explore",
        );
        break;
      case "review":
        top();
        el.querySelector("#chosen-set button")?.focus({ preventScroll: true });
        return;
      case "save":
        el.querySelector("#set-name").scrollIntoView({ block: "center" });
        el.querySelector("#set-name").focus({ preventScroll: true });
        return;
      default:
        return;
    }
    const y=tile.getBoundingClientRect().top;
    refresh(message);
    if(key==="group"){
      const target=el.querySelector('[data-discover="'+selector+'"]');
      if(target){
        if(el.querySelector("#group-context button"))top();
        else areaScroller.scrollTop+=target.getBoundingClientRect().top-y;
        target.focus({preventScroll:true});
      }
      return;
    }
    if (key !== "side") {
      top();
    }
    const newTarget = added
      ? document.querySelector("#review-parts")
      : el.querySelector('[data-discover="' + (selector || "tab:" + tab) + '"]');
    focusNew(newTarget);
  };
  return {
    capture() {
      return { tab, area, side, back, groups:[...addedGroups], query: filter.value, layer: system.value, scroll: areaScroller.scrollTop };
    },
    draw() {
      el.querySelector("#system-label").textContent = system.selectedOptions[0].textContent;
      const result = index.find(
        filter.value,
        system.value,
        area,
        area && !filter.value.trim() && side !== "both" ? side : "",
      );
      render(result);
      return result.rows;
    },
    search() {
      area = "";
      side = "both";
      refresh();
    },
    system() {
      area = "";
      side = "both";
      tab = system.value ? "systems" : "map";
      refresh();
    },
    reset() {
      addedGroups.clear();
      browse();
      tab = "map";
    },
    top,
  };
}

