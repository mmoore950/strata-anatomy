import neuroMap from "./neuro-map.json";
export const neuroGroup = a => neuroMap[a.id];
// Keys also name the geometry files. Combined views share items and never duplicate a mesh.
export const library = {
  Muscles: [
    "Muscles",
    "#f4897c",
    "Muscles develop tension to move joints or hold a posture. Select a muscle to see its actions and attachments.",
  ],
  Skeleton: [
    "Skeleton",
    "#e8d3a5",
    "Bones bear loads, protect organs and provide attachment sites. This view also includes teeth and selected cartilages.",
  ],
  Nerves: [
    "Nervous system",
    "#f3c34e",
    "The brain and spinal cord integrate signals. Peripheral nerves carry sensory information and motor commands.",
  ],
  Arteries: [
    "Arteries",
    "#ff5359",
    "Arteries carry blood away from the heart. Pulmonary arteries take oxygen-poor blood to the lungs.",
  ],
  Veins: [
    "Veins",
    "#639ffb",
    "Veins return blood toward the heart. Pulmonary veins carry oxygenated blood from the lungs.",
  ],
  Heart: [
    "Heart",
    "#ed786e",
    "The right heart pumps to the lungs and the left heart pumps to the body. Hide the chamber walls to study the valves.",
  ],
  Respiratory: [
    "Respiratory",
    "#fbadac",
    "Air passes through the upper airway, trachea and branching bronchi. Gas exchange occurs in microscopic alveoli beyond the modeled branches.",
  ],
  Digestive: [
    "Digestive",
    "#edab77",
    "Follow food from the mouth through the esophagus, stomach and intestines. The liver and pancreas contribute digestive secretions.",
  ],
  Lymphatic: [
    "Lymph nodes, spleen & thymus",
    "#98d787",
    "Lymph returns tissue fluid to the venous circulation. Here you can study node groups, the spleen and the thymus. The connecting lymph vessels are not modeled.",
  ],
  Endocrine: [
    "Endocrine",
    "#e1a4fc",
    "Hormones travel through blood to cells with matching receptors. Some organs also serve other systems. The entire pancreas is shown because its endocrine islets are microscopic.",
  ],
  Urinary: [
    "Urinary",
    "#eac080",
    "Kidneys filter blood and adjust water, electrolytes and pH. Follow urine through the ureters to the bladder and out through the urethra.",
  ],
  Male: [
    "Male reproductive",
    "#d99fb6",
    "The testes produce sperm and testosterone. Ducts transport sperm, and accessory glands add secretions to semen.",
  ],
  Female: [
    "Female reproductive anatomy",
    "#f2a2b7",
    "Partial reproductive model from the Human Reference Atlas. Explore the ovaries, uterine tubes, uterus, vagina, ligaments and vessels. The bladder is urinary context. This study uses a separate coordinate system.",
  ],
  Tendons: [
    "Tendons",
    "#e6d3ac",
    "Tendons convey muscle tension to attachments. A tendinous portion groups all areas labeled as tendon on one muscle mesh. It may include several slips or broad sheets.",
  ],
  Ligaments: [
    "Ligaments",
    "#f9d493",
    "Ligaments guide movement and restrain excessive displacement. This view also includes interosseous membranes and retinacula.",
  ],
  Cartilage: [
    "Cartilage & discs",
    "#9bdcdf",
    "Cartilage supports flexible structures and distributes loads. Menisci and discs contain fibrocartilage. Disc cores are included for context.",
  ],
  Joints: [
    "Capsules & bursae",
    "#83d5cb",
    "Capsules enclose synovial joints. Fluid-filled bursae and tendon sheaths reduce friction between moving tissues.",
  ],
  Fascia: [
    "Fascia",
    "#c1c9ec",
    "Fascia surrounds and separates tissues. Fascial sheets and intermuscular septa can transmit tension and form compartments.",
  ],
  Membranes: [
    "Serous membranes (linings)",
    "#d9bb91",
    "Pleura lines the chest and covers the lungs. In the abdomen, folds of peritoneum include the omenta, mesocolon and mesoappendix. This atlas shows selected linings.",
  ],
  Neural: [
    "Brain & spinal cord",
    "#c9a6f0",
    "Brain, spinal cord and roots with translucent coverings. Find deep structures and CSF spaces in Parts or use Separate in Brain Atlas.",
  ],
  Senses: [
    "Eyes & ears",
    "#77cbe8",
    "The retina converts light into neural signals. The inner ear detects sound and motion. Hide outer surfaces to explore deeper structures.",
  ],
  Skin: [
    "Integumentary",
    "#dea17b",
    "The skin protects against water loss and injury and contributes to sensation and temperature regulation. These patches mark surface anatomy, not separate histological layers.",
  ],
  Hepatic: [
    "Liver segments",
    "#df926a",
    "These eight functional liver territories follow branches of the portal blood supply and biliary drainage. Boundaries are illustrative.",
  ],
};
export const referenceBody = k => k==="Female"?"female":"body";
export const systems = Object.keys(library);
export const families = {
 "Musculoskeletal System":["Muscles","Skeleton","Tendons","Ligaments","Cartilage","Joints","Fascia"],
 "Organ Systems":["Digestive","Hepatic","Respiratory","Urinary","Endocrine","Male"],
 "Cardiovascular & Lymphatic":["Heart","Arteries","Veins","Lymphatic"],
 "Nervous System":["Neural","Nerves","Senses"],
 "Integument & Linings":["Skin","Membranes"]
};
export const views = {
  man: ["Male body", ["Skeleton","Muscles","Veins"]],
  limbSupport: ["Muscles + tendons + bones", ["Muscles","Tendons","Skeleton"]],
  organs: [
    "Organs",
    ["Heart", "Respiratory", "Digestive", "Urinary", "Lymphatic", "Endocrine"],
  ],
  connective: [
    "Connective",
    ["Tendons", "Ligaments", "Fascia", "Cartilage", "Joints"],
  ],
  circulation: ["Circulation", ["Heart", "Arteries", "Veins"]],
  urogenital: ["Urogenital", ["Male", "Urinary"]],
  brain: ["Brain", ["Nerves","Neural"]],
  neuro: ["Nerves with coverings", ["Nerves", "Neural"]],
};
export const belongs = (a, sys) => a.system === sys || a.also?.includes(sys);
export const level = (a, levels) =>
  levels[a.system] ||
  a.also?.reduce((v, k) => Math.max(v, levels[k] || 0), 0) ||
  0;
export function tint(a) {
  if (neuroGroup(a)==="Brain") return /White matter|Corpus callosum/.test(a.name)?"#eee1cf":"#d9ab99";
  if (neuroGroup(a)==="Spinal cord") return "#efe0cb";
  if (a.shade) return a.shade;
  const k = a.name;
  if (a.system === "Heart")
    return a.kind === "Valve leaflet"
      ? "#f2dfbb"
      : a.kind === "Papillary muscle"
        ? "#c36750"
        : k.startsWith("Right")
          ? "#ad606d"
          : "#d56455";
  if (a.system === "Respiratory")
    return a.kind === "Lung lobe"
      ? k.startsWith("Superior")
        ? "#e7928c"
        : k.startsWith("Middle")
          ? "#eda9a0"
          : "#d37579"
      : "#c0dee1";
  if (a.system === "Lymphatic")
    return k === "Spleen"
      ? "#a6607a"
      : k.includes("thymus")
        ? "#d99192"
        : "#92cc76";
  if (a.system === "Digestive")
    return k === "Liver"
      ? "#ac5544"
      : /Gallbladder|Bile/.test(k)
        ? "#90af54"
        : /ancrea/.test(k)
          ? "#ecba64"
          : /colon|Cecum|Rectum/.test(k)
            ? "#c67e65"
            : "#efa98a";
  if (a.system === "Urinary") return k === "Kidney" ? "#b85643" : "#f1ce89";
  if (a.system === "Female")
    return /arteries/.test(k)
      ? "#fe5753"
      : /veins/.test(k)
        ? "#549aef"
        : /Ovary/.test(k)
          ? "#f7cb9a"
          : /ligament|Meso/.test(k)
            ? "#bda9e3"
            : /bladder/.test(k)
              ? "#d39762"
              : "#ed9097";
  if (a.system === "Skin")
    return a.kind === "Hair"
      ? "#58392a"
      : a.kind === "Nail unit"
        ? "#edbaa3"
        : "#cb926e";
  if (a.system === "Senses")
    return /Iris|Retina/.test(k)
      ? "#5eaca2"
      : /Sclera|Cornea/.test(k)
        ? "#dce5eb"
        : "#e7c198";
  if (a.system === "Neural" && a.kind === "CSF space") return "#70c8ed";
  return library[a.system]?.[1] || "#e3d8cf";
}
const tags = {
    "Anterior cruciate ligament": "acl",
    "Posterior cruciate ligament": "pcl",
    "Fibular collateral ligament": "lcl lateral collateral knee",
    "Anterior talofibular ligament": "atfl ankle",
    "Calcaneofibular ligament": "cfl ankle",
    "Adrenal gland": "suprarenal",
    "Anterior pituitary": "adenohypophysis hypophysis",
    "Posterior pituitary": "neurohypophysis hypophysis",
    Esophagus: "oesophagus",
    "Vas deferens": "ductus deferens",
    "Seminal vesicle": "seminal gland",
    Testis: "testes testicle",
    Ovary: "ovaries",
    Cecum: "caecum",
    "Tympanic membrane": "eardrum",
    Spleen: "splenic",
    "Amygdaloid body": "amygdala",
    "Urinary bladder": "bladder",
    "Calcaneal tendon": "achilles heel",
  };
export function words(a) {
  const n = a.name;
  return [
    tags[n],
    library[a.system][0],
    ...(a.also || []),
    a.parentId ? "tendon" : "",
    /tibial collateral/i.test(n) ? "mcl medial collateral knee" : "",
    /meniscus/i.test(n) ? "knee menisci" : /cruciate/i.test(n) ? "knee" : "",
    /uterine tube/i.test(n) ? "fallopian tube" : "",
    /Ileum|Duodenum|Jejunum/.test(n) ? "small intestine bowel" : "",
    /colon|Cecum|Rectum/.test(n) ? "large intestine bowel" : "",
    /Kidney/.test(n) ? "renal" : "",
    a.system === "Male" || a.system === "Urinary" ? "urogenital" : "",
    a.system === "Skin" ? "skin" : "",
    a.system === "Heart" ? "cardiac" : "",
    a.system === "Neural" ? "central nervous brain deep structures coverings CSF" : "",
    a.system === "Senses" ? (a.kind.startsWith("Ear") ? "ear" : "eye") : "",
  ].join(" ");
}

// Related structures stay on the same anatomical side. Midline structures can be shared.
export function comparison(a) {
  if (a.relation && !/^(Fasciae|Bursae|Tendon sheaths) of/.test(a.relation)) {
    const relation = a.relation;
    return [
      relation,
      (b) =>
        b.relation === relation && (!a.side || !b.side || b.side === a.side),
    ];
  }
  if (a.system === "Heart")
    return [
      "Heart valves",
      (b) => b.system === "Heart" && b.kind === "Valve leaflet",
    ];
  if (a.system === "Respiratory")
    return [
      "Bronchial tree",
      (b) =>
        b.system === "Respiratory" &&
        b.kind === "Airway" &&
        /trachea|bronchus/i.test(b.name),
    ];
  if (a.system === "Female")
    return [
      "Uterus and adnexa",
      (b) =>
        b.system === "Female" &&
        !/ligament|Meso|bladder|arteries|veins|Vagina/i.test(b.name),
    ];
  if (a.system === "Neural")
    return ["CSF spaces", (b) => b.kind === "CSF space"];
  if (a.system === "Urinary")
    return [
      "Kidneys and vessels",
      (b) =>
        (b.system === "Urinary" && b.name === "Kidney") ||
        /^(Left |Right )?renal (artery|vein)$/i.test(b.name),
    ];
  if (a.system === "Senses")
    return [
      a.kind === "Ear structure" ? "Ear" : "Eye and tear ducts",
      (b) =>
        b.system === "Senses" &&
        b.side === a.side &&
        (b.kind === "Ear structure") === (a.kind === "Ear structure"),
    ];
  if (a.system === "Digestive")
    return [
      "Digestive tract",
      (b) =>
        b.system === "Digestive" &&
        /Esophagus|Stomach|colon|Ileum|Jejunum|Duodenum|Cecum|Rectum|appendix/.test(
          b.name,
        ),
    ];
  if (a.system === "Lymphatic")
    return ["Lymphoid organs", (b) => b.kind === "Lymphoid organ"];
  return null;
}

  const aliases = {
    Buccinator: "bucinator",
    "Pubo-analis": "puboanalis puboanal levator ani",
    "Fibularis longus": "peroneus longus",
    "Fibularis brevis": "peroneus brevis",
    "Biceps brachii": "bicep",
    Sternocleidomastoid: "scm",
    Clavicle: "collarbone",
    Scapula: "shoulder blade",
    Patella: "kneecap",
    Femur: "thigh bone",
    Tibia: "shin bone",
    Calcaneus: "heel bone",
    "Calcaneal tendon": "achilles",
    "Posterior thigh": "hamstring",
    "Superficial calf": "calf",
    "Gluteal region": "glutes",
    Quadriceps: "quads",
    "Pectoralis major": "pecs chest",
    "Abdominal wall": "abs core",
    "Scapular stabilizers": "traps",
  };

export function termsFor(a) {
  return a.text ??= [
      a.name,
      a.whole,
      a.wholeLatin,
      a.latin,
      a.side,
      a.system,
      a.region,
      words(a),
      a.relation,
      a.kind,
      a.group,
      ...(a.extra || []),
      aliases[a.group],
      aliases[a.name],
      aliases[a.whole],
    ]
      .join(" ")
      .toLowerCase();
}
