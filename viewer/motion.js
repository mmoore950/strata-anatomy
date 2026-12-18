// Coordinates in meters in the converted Z-Anatomy model. Angles are illustrative.
const joints = {
  elbow: [0.224, 1.103, -0.033, 0.056, 1.085, 0.92],
  knee: [0.079, 0.439, -0.028, 0.08, 0.49, 1.27],
  shoulder: [0.166, 1.381, -0.03, 0.072, 1.08, 1.12],
  hip: [0.085, 0.858, -0.021, 0.112, 0.55, 1.51],
  wrist: [0.263, 0.855, 0.006, 0.027, 0.825, 0.56],
  ankle: [0.075, 0.078, -0.036, 0.042, 0.197, 0.66],
};
export const motions = [
  [
    "Elbow flexion",
    "elbow",
    102,
    -1,
    false,
    /biceps brachii|^Brachialis$|Brachioradialis|Superficial head of pronator teres/i,
    "Biceps brachii, brachialis and brachioradialis draw the forearm toward the arm. The humeral head of pronator teres can assist weakly.",
  ],
  [
    "Elbow extension",
    "elbow",
    102,
    -1,
    true,
    /triceps brachii|Anconeus/i,
    "Triceps brachii and anconeus straighten the elbow.",
  ],
  [
    "Shoulder abduction",
    "shoulder",
    75,
    0,
    false,
    /Acromial part of deltoid|Supraspinatus/i,
    "Supraspinatus and the middle deltoid raise the arm away from the trunk. The shoulder blade turns upward as the arm rises.",
  ],
  [
    "Shoulder flexion",
    "shoulder",
    75,
    -1,
    false,
    /Clavicular part of deltoid|Coracobrachialis|Clavicular head of pectoralis major|biceps brachii/i,
    "The anterior deltoid and clavicular pectoralis major lift the arm forward. Coracobrachialis assists, as can biceps brachii.",
  ],
  [
    "Shoulder extension",
    "shoulder",
    35,
    1,
    false,
    /Scapular spinal part of deltoid|^Teres major$|Latissimus dorsi|Long head of triceps brachii/i,
    "The posterior deltoid and teres major help take the upper arm backward.",
  ],
  [
    "Wrist flexion",
    "wrist",
    48,
    -1,
    false,
    /flexor carpi|Palmaris longus|flexor digitorum superficialis|^Flexor digitorum profundus$/i,
    "The wrist flexors bring the palm toward the forearm.",
  ],
  [
    "Wrist extension",
    "wrist",
    48,
    1,
    false,
    /extensor carpi|^Extensor (digitorum|indicis|digiti minimi)$/i,
    "The wrist extensors bring the back of the hand toward the forearm.",
  ],
  [
    "Hip flexion",
    "hip",
    60,
    -1,
    false,
    /Psoas major|Iliacus|Rectus femoris|Sartorius|Tensor fasciae|Pectineus|Adductor (brevis|longus|magnus)/i,
    "Iliopsoas lifts the thigh. Rectus femoris, sartorius and other muscles assist. Only the adductor portion of adductor magnus assists flexion.",
  ],
  [
    "Hip extension",
    "hip",
    22,
    1,
    false,
    /Gluteus maximus|Semimembranosus|Semitendinosus|Long head of biceps femoris|Adductor magnus/i,
    "Gluteus maximus and the two-joint hamstrings draw the thigh back. The hamstring portion of adductor magnus also assists.",
  ],
  [
    "Hip abduction",
    "hip",
    36,
    0,
    false,
    /Gluteus medius|Gluteus minimus|Tensor fasciae|Sartorius/i,
    "Gluteus medius, gluteus minimus and tensor fasciae latae move the thigh outward.",
  ],
  [
    "Knee flexion",
    "knee",
    95,
    1,
    false,
    /biceps femoris|Semitendinosus|Semimembranosus|Gracilis|Sartorius|Popliteus|Gastrocnemius|Plantaris/i,
    "Hamstrings bend the knee. Gastrocnemius, sartorius and gracilis can assist. Popliteus helps unlock the extended knee.",
  ],
  [
    "Knee extension",
    "knee",
    95,
    1,
    true,
    /rectus femoris|vastus/i,
    "Quadriceps draw the patella upward and straighten the leg through the patellar ligament.",
  ],
  [
    "Ankle plantar flexion",
    "ankle",
    34,
    1,
    false,
    /Gastrocnemius|^Soleus$|Plantaris|Tibialis posterior|^Flexor (hallucis|digitorum) longus$|Fibularis (longus|brevis)/i,
    "Gastrocnemius and soleus pull on the heel through the calcaneal tendon to point the foot.",
  ],
  [
    "Ankle dorsiflexion",
    "ankle",
    18,
    -1,
    false,
    /Tibialis anterior|Extensor hallucis longus|Extensor digitorum longus|Fibularis tertius/i,
    "The anterior leg muscles bring the top of the foot toward the shin.",
  ],
];
Object.assign(joints, {
  foot: [0.076, 0.054, -0.037, 0.032, 0.118, 0.48],
  hyoid: [0, 1.499, 0.026, 0.025, 1.486, 0.237],
  thumb: [0.289, 0.839, 0.03, 0.03, 0.79, 0.266],
  forearm: [0.239, 1.078, -0.033, 0.106, 0.915, 0.64],
  neck: [0, 1.435, -0.023, 0.069, 1.47, 0.66],
  trunk: [0, 0.98, -0.04, 0.18, 1.245, 1.27],
  jaw: [0, 1.565, 0.008, 0.025, 1.56, 0.31],
  scapula: [0.13, 1.36, -0.045, 0.09, 1.3, 0.79],
  fingers: [0.27, 0.774, 0.035, 0.024, 0.78, 0.34],
  toes: [0.091, 0.028, 0.078, 0.016, 0.07, 0.32],
  breath: [0, 1.09, 0, 0.12, 1.18, 0.58],
});
motions.push(
  [
    "Shoulder adduction",
    "shoulder",
    65,
    0,
    true,
    /pectoralis major|Latissimus dorsi|^Teres (major|minor)$|Coracobrachialis|Short head of biceps brachii|Long head of triceps brachii/i,
    "The upper arm moves toward the ribs. Pectoralis major and latissimus dorsi adduct the shoulder. Coracobrachialis assists from the front of the arm.",
  ],
  [
    "Hip adduction",
    "hip",
    31,
    0,
    true,
    /^Adductor (brevis|magnus|longus|minimus)$|Gracilis|Pectineus|Quadratus femoris/i,
    "The medial thigh draws the leg back toward the midline.",
  ],
  [
    "Shoulder external rotation",
    "shoulder",
    42,
    "out",
    false,
    /Infraspinatus|^Teres minor$|Scapular spinal part of deltoid/i,
    "The humerus rolls outward in the socket. Infraspinatus and teres minor pull from the posterior scapula.",
  ],
  [
    "Shoulder internal rotation",
    "shoulder",
    38,
    "in",
    false,
    /Subscapularis|pectoralis major|Latissimus dorsi|^Teres major$|Clavicular part of deltoid/i,
    "The humerus rotates toward the trunk. Subscapularis acts from the front surface of the scapula.",
  ],
  [
    "Hip external rotation",
    "hip",
    28,
    "out",
    false,
    /Piriformis|^Quadratus femoris$|gemellus|Obturator|Gluteus maximus|Sartorius/i,
    "The thigh turns outward at the hip and carries the kneecap with it.",
  ],
  [
    "Hip internal rotation",
    "hip",
    22,
    "in",
    false,
    /Gluteus minimus|Tensor fasciae|Gluteus medius|Pectineus/i,
    "Anterior fibers of gluteus medius, gluteus minimus and tensor fasciae latae help turn the thigh inward. Pectineus may assist.",
  ],
  [
    "Wrist radial deviation",
    "wrist",
    15,
    "radial",
    false,
    /carpi radialis/i,
    "The radial wrist flexor and extensors combine to move the hand toward the thumb.",
  ],
  [
    "Wrist ulnar deviation",
    "wrist",
    22,
    "ulnar",
    false,
    /carpi ulnaris/i,
    "The ulnar wrist flexor and extensor pull the hand toward the little finger.",
  ],
  [
    "Neck flexion",
    "neck",
    22,
    1,
    false,
    /Sternocleidomastoid|Longus (capitis|colli)|Rectus anterior capitis|Scalenus anterior/i,
    "The deep neck flexors bring the head forward with the lower cervical spine.",
  ],
  [
    "Neck extension",
    "neck",
    20,
    -1,
    false,
    /Splenius|Spinalis (capitis|colli)|Longissimus (capitis|colli)|Rectus posterior|Obliquus superior|Iliocostalis colli|Multifidus colli|Interspinales colli/i,
    "The posterior neck muscles lift the chin. The separate cervical joints are represented by a single rotation.",
  ],
  [
    "Neck side bend",
    "neck",
    16,
    "bend",
    false,
    /Scalenus|Sternocleidomastoid|Rectus lateralis capitis|Levator scapulae|Splenius|Obliquus superior|Longissimus (capitis|colli)|Iliocostalis colli|Multifidus colli/i,
    "The active side shortens as the ear approaches that shoulder.",
  ],
  [
    "Head rotation",
    "neck",
    35,
    "out",
    false,
    /Obliquus inferior capitis|Splenius|Rectus posterior major|Longissimus capitis|Sternocleidomastoid|Multifidus colli|Semispinalis colli/i,
    "The face turns toward the active splenius and away from the active sternocleidomastoid. The highlighted muscles work across the two sides.",
  ],
  [
    "Trunk flexion",
    "trunk",
    20,
    1,
    false,
    /Rectus abdominis|abdominal oblique/i,
    "The rib cage approaches the pelvis. The spine is represented by a blended bend.",
  ],
  [
    "Trunk extension",
    "trunk",
    14,
    -1,
    false,
    /Iliocostalis (thoracis|lumborum)|Longissimus thoracis|Spinalis thoracis|Multifidus (thoracis|lumborum)|Interspinales (thoracis|lumborum)|Rotatores/i,
    "The posterior spinal columns extend the trunk over the pelvis.",
  ],
  [
    "Trunk side bend",
    "trunk",
    15,
    "bend",
    false,
    /Quadratus lumborum|intertransversarii|abdominal oblique|Iliocostalis (thoracis|lumborum)|Longissimus thoracis|Multifidus (thoracis|lumborum)/i,
    "The lower ribs approach the iliac crest on the active side.",
  ],
  [
    "Jaw closure",
    "jaw",
    16,
    1,
    true,
    /masseter|Temporalis$|Medial pterygoid/i,
    "The lower jaw rises toward the upper teeth. The condyles move back toward their resting position.",
  ],
  [
    "Jaw opening",
    "jaw",
    16,
    1,
    false,
    /Anterior belly of digastric|Inferior head of lateral pterygoid|Mylohyoid|Geniohyoid|Platysma/i,
    "With a stable hyoid, the floor of the mouth helps lower the jaw. The jaw rotates and slides slightly forward.",
  ],
  [
    "Scapular elevation",
    "scapula",
    0,
    "up",
    false,
    /Descending part of trapezius|Levator scapulae/i,
    "The upper trapezius and levator scapulae lift the shoulder girdle toward the ear.",
  ],
  [
    "Scapular depression",
    "scapula",
    0,
    "up",
    true,
    /Ascending part of trapezius|Pectoralis minor|Subclavius/i,
    "The raised shoulder girdle moves down. Lower trapezius pulls on the scapular spine.",
  ],
  [
    "Scapular retraction",
    "scapula",
    0,
    "back",
    false,
    /Transverse part of trapezius|Rhomboid/i,
    "The medial edge of the shoulder blade moves toward the spine.",
  ],
  [
    "Scapular protraction",
    "scapula",
    0,
    "forward",
    false,
    /Serratus anterior|Pectoralis minor/i,
    "The shoulder blade slides forward around the ribs during a reach.",
  ],
  [
    "Finger flexion",
    "fingers",
    42,
    -1,
    false,
    /flexor digitorum superficialis|^Flexor digitorum profundus$|lumbrical of hand|interosseous of hand|Palmar interossei|Flexor digiti minimi of hand/i,
    "Digits 2–5 bend at their knuckles. This demonstration omits the smaller finger joints.",
  ],
  [
    "Finger extension",
    "fingers",
    42,
    -1,
    true,
    /^Extensor digitorum$|Extensor indicis|Extensor digiti minimi/i,
    "The extensor tendons straighten the fingers at the knuckles.",
  ],
  [
    "Toe flexion",
    "toes",
    19,
    1,
    false,
    /^Flexor (hallucis|digitorum) (brevis|longus)$|of flexor hallucis brevis|Flexor digiti minimi of foot|Lumbrical muscles of foot|interosseous of foot|Quadratus plantae|Abductor hallucis|Abductor digiti minimi of foot/i,
    "The toes bend toward the sole at their bases. The smaller toe joints are held fixed.",
  ],
  [
    "Toe extension",
    "toes",
    23,
    -1,
    false,
    /^Extensor (hallucis|digitorum) (brevis|longus)$/i,
    "The toes rise from the forefoot at the metatarsophalangeal joints.",
  ],
  [
    "Inspiration",
    "breath",
    0,
    "down",
    false,
    /^Diaphragm$|^External intercostal|^Levatores (longi|breves) costarum|Scalenus|Sternocleidomastoid|Pectoralis minor/i,
    "The diaphragm descends and ribs rise. Scalenes can lift the upper ribs. Sternocleidomastoid and pectoralis minor may assist deeper inspiration when their other attachments are stable.",
  ],
);
motions.push(
  [
    "Forearm pronation",
    "forearm",
    165,
    "pronate",
    false,
    /pronator (teres|quadratus)/i,
    "The radius crosses the ulna and turns the palm down with the elbow bent. The axis runs from the radial head toward the distal ulna.",
  ],
  [
    "Forearm supination",
    "forearm",
    165,
    "pronate",
    true,
    /^Supinator$|biceps brachii/i,
    "The radius uncrosses as the palm turns up with the elbow bent. The supinator and biceps brachii help rotate the radius.",
  ],
);
motions.push(
  [
    "Foot inversion",
    "foot",
    22,
    "invert",
    false,
    /^Tibialis (anterior|posterior)$/i,
    "The sole tilts inward. The anterior and posterior tibial muscles pull from different sides of the ankle. This view combines movement at several foot joints.",
  ],
  [
    "Foot eversion",
    "foot",
    14,
    "evert",
    false,
    /^Fibularis (longus|brevis|tertius)$|^Extensor digitorum longus$/i,
    "The fibularis muscles tilt the sole outward. This is a combined view of the hindfoot and midfoot.",
  ],
  [
    "Forced expiration",
    "breath",
    0,
    "down",
    true,
    /^(Internal intercostal|Innermost intercostal|Transversus thoracis|Transversus abdominis|Rectus abdominis|External abdominal oblique|Internal abdominal oblique)/i,
    "Abdominal muscles compress the abdomen and help push the diaphragm up. Interosseous internal intercostal fibers help depress ribs. The animation simplifies pressure changes and rib motion.",
  ],
  [
    "Hyoid elevation",
    "hyoid",
    0,
    "lift",
    false,
    /digastric|Mylohyoid|Geniohyoid|Stylohyoid/i,
    "With the jaw steady, the suprahyoid muscles lift the hyoid. This illustrates one component of swallowing.",
  ],
  [
    "Hyoid depression",
    "hyoid",
    0,
    "lift",
    true,
    /Omohyoid|Sternohyoid|Thyrohyoid/i,
    "The strap muscles help draw the hyoid back down. Thyrohyoid can also raise the larynx when the hyoid stays fixed.",
  ],
  [
    "Thumb flexion",
    "thumb",
    28,
    "across",
    false,
    /flexor pollicis (longus|brevis)|Opponens pollicis/i,
    "The thumb moves across the palm. This shows the movement as one arc and omits the separate bends of the thumb joints and the rotation involved in opposition.",
  ],
  [
    "Thumb extension",
    "thumb",
    28,
    "across",
    true,
    /Extensor pollicis (longus|brevis)|Abductor pollicis longus/i,
    "The thumb returns from across the palm. This simplified arc combines the movements of the thumb joints.",
  ],
  [
    "Thumb abduction",
    "thumb",
    21,
    "away",
    false,
    /Abductor pollicis (longus|brevis)/i,
    "The thumb lifts away from the palm at its base. The two abductors pull in different planes. This view emphasizes palmar abduction.",
  ],
  [
    "Thumb adduction",
    "thumb",
    21,
    "away",
    true,
    /adductor pollicis/i,
    "Adductor pollicis draws the thumb back toward the plane of the palm.",
  ],
  [
    "Trunk rotation",
    "trunk",
    28,
    "out",
    false,
    /abdominal oblique|Semispinalis thoracis|Multifidus (thoracis|lumborum)|Rotatores/i,
    "The internal oblique turns the torso toward its own side. The opposite external oblique assists, while deep spinal muscles guide segmental motion.",
  ],
  [
    "Scapular upward rotation",
    "scapula",
    24,
    0,
    false,
    /Descending part of trapezius|Ascending part of trapezius|Serratus anterior/i,
    "Upper and lower trapezius work with serratus anterior to turn the shoulder socket upward during a reach.",
  ],
  [
    "Scapular downward rotation",
    "scapula",
    24,
    0,
    true,
    /Levator scapulae|Rhomboid|Pectoralis minor/i,
    "The socket turns down as the shoulder blade returns from upward rotation. Rhomboids and levator scapulae can draw it in this direction.",
  ],
  [
    "Jaw protrusion",
    "jaw",
    0,
    "protrude",
    false,
    /Inferior head of lateral pterygoid|Medial pterygoid|Superficial part of masseter/i,
    "Both lateral pterygoids help slide the jaw forward. The model includes a small downward glide.",
  ],
  [
    "Jaw retraction",
    "jaw",
    0,
    "protrude",
    true,
    /^Temporalis$|Deep part of masseter/i,
    "Posterior temporalis fibers and deep masseter help draw the protruded mandible backward.",
  ],
  [
    "Shoulder extension from flexion",
    "shoulder",
    75,
    -1,
    true,
    /Sternocostal head of pectoralis major|Abdominal part of pectoralis major|Latissimus dorsi|^Teres major$|Long head of triceps brachii|Scapular spinal part of deltoid/i,
    "Lower pectoralis major fibers can pull a forward-raised arm back toward the body. Their contribution depends on the starting position.",
  ],
);
const choices = {
  "Anterior arm": 0,
  "Elbow flexors": 0,
  Deltoid: 2,
  Quadriceps: 11,
  "Hip adductors": 15,
  Hamstrings: 10,
  "Posterior thigh": 10,
  "Pes anserinus": 10,
  "Gluteal region": 8,
  "Rotator cuff": 16,
  "Shoulder adductors": 14,
  "Pectoralis major": 14,
  "Scapular stabilizers": 33,
  "Deep hip rotators": 18,
  "Abdominal wall": 26,
  Scalenes: 24,
  "Suboccipital muscles": 23,
  Mastication: 29,
  "Breathing and ribs": 39,
  "Deep posterior leg": 12,
  "Superficial calf": 12,
  "Triceps surae": 12,
  "Long finger flexors": 35,
  "Intrinsic finger muscles": 35,
  "Anterior leg": 13,
  "Forearm rotation": 40,
  "Biceps femoris": 10,
  "Lateral leg": 43,
  "Erector spinae": 27,
  "Transversospinal muscles": 27,
  "Segmental spinal muscles": 27,
  "Suprahyoid muscles": 45,
  "Intrinsic toe muscles": 37,
};
const actionCache = new Map();
function forMuscle(name) {
  if (!actionCache.has(name))
    actionCache.set(
      name,
      motions.flatMap((m, i) => (m[5].test(name) ? [i] : [])),
    );
  return actionCache.get(name);
}
export function actionIndexes(list) {
  const result = new Set();
  for (const a of list)
    if (a.kind === "Muscle") for (const i of forMuscle(a.name)) result.add(i);
  return [...result].sort((a, b) => a - b);
}
export function configureGroups(items, groups) {
  groups["Shoulder adductors"] =
    "These muscles bring the upper arm toward the trunk. Coracobrachialis helps both adduct the shoulder and raise the arm forward.";
  for (const a of items)
    if (
      a.kind === "Muscle" &&
      forMuscle(a.name).includes(14) &&
      a.group !== "Shoulder adductors" &&
      !a.extra.includes("Shoulder adductors")
    )
      a.extra.push("Shoulder adductors");
}
export function resolveMotion(list, group = "") {
  const muscles = list.filter((a) => a.kind === "Muscle");
  if (!muscles.length) return null;
  const valid = (i) => applicable.includes(i);
  const whole =
    muscles.length > 1 && muscles.every((a) => a.whole === muscles[0].whole)
      ? muscles[0].whole
      : "";
  const preferred = choices[group || whole];
  const applicable = actionIndexes(muscles);
  if (valid(preferred)) return preferred;
  if (applicable.length <= 1) return applicable[0] ?? -1;
  const name = muscles[0].name;
  if (!group) {
    for (const [pattern, idx] of [
      [/biceps brachii/i, 0],
      [/triceps brachii/i, 1],
      [/gastrocnemius|plantaris/i, 12],
      [/pectoralis major/i, 14],
      [/Teres minor/i, 16],
      [/Pectineus|Adductor (magnus|longus|brevis)/i, 15],
      [/^Flexor digitorum profundus$|flexor digitorum superficialis/i, 35],
      [/^Extensor (digitorum|indicis|digiti minimi)$/i, 36],
      [/Abductor pollicis longus/i, 49],
      [/Gluteus medius|Tensor fasciae/i, 9],
      [/Quadratus femoris/i, 18],
      [/Serratus anterior/i, 34],
      [/^Fibularis (longus|brevis)/i, 43],
      [/^Tibialis posterior/i, 42],
      [/Rectus femoris/i, 11],
      [/Latissimus|Teres major/i, 14],
      [/Gracilis/i, 15],
      [/Sartorius/i, 7],
      [/^Flexor (digitorum|hallucis) longus/i, 37],
      [/pronator teres/i, 40],
      [/Levator scapulae/i, 31],
      [/Piriformis|Obturator|gemellus/i, 18],
    ])
      if (pattern.test(name) && valid(idx)) return idx;
  }
  return applicable[0] ?? -1;
}
// A cycle is one demonstration and a controlled return. These are teaching
// tempos, not prescribed exercise cadences. Faster excursions take less time
// than the relaxed return. Keep scrubbing in anatomical displacement space.
const timing={
 elbow:[2.45,.445],shoulder:[3.1,.46],wrist:[2.1,.44],hip:[3.35,.47],
 knee:[2.8,.46],ankle:[2.28,.43],neck:[2.94,.46],trunk:[3.58,.49],
 jaw:[1.9,.43],scapula:[2.85,.46],fingers:[1.86,.405],toes:[1.98,.44],
 breath:[4.85,.398],forearm:[2.7,.47],foot:[2.4,.46],hyoid:[2.04,.325],
 thumb:[2.06,.43],study:[3,.5],
};
export function motionProgress(pose,u) {
 const t=u-Math.floor(u),peak=pose.peak;
 const x=t<=peak?t/peak:(1-t)/(1-peak);
 // Zero speed and acceleration at both reversals, including looping
 // after scrubbing. The thorax settles longer at the end of expiration.
 const eased = pose.joint==="breath" && t>peak ? x-.16*x*(1-x) : x;
 return eased**3*(10+eased*(6*eased-15));
}
export function motionPhase(pose,amount){
 if(amount<=0)return 0;
 if(amount>=1)return pose.peak;
 let lo=0,hi=pose.peak;
 for(let j=0;j<22;j++){
  const t=.5*(lo+hi);
  if(motionProgress(pose,t)<amount)lo=t;
  else hi=t;
 }
 return (lo+hi)*.5;
}
export function applyShift(out,p,t){
 out.fromArray(p.shift).multiplyScalar(t);
 if(p.joint==="jaw" && p.degrees){
   // Rotation predominates early. The condyle then translates anteriorly.
   out.z+=.006*t*t;out.y-=.0025*t*t;
 }
}
export function makePose(index, side, items, targets = [], group = "") {
  const chosen = targets.filter((a) => a.kind === "Muscle");
  if (index === -1) {
    const names = new Set(chosen.map((a) => a.name));
    const list = items.filter(
      (a) =>
        a.kind === "Muscle" &&
        names.has(a.name) &&
        (!a.side || a.side === side),
    );
    return {
      name: "Activation study",
      joint: "study",duration: timing.study[0],peak:timing.study[1],
      note: "The color pulse identifies the chosen tissue. This study does not simulate a joint action.",
      list,
      active: list,
      weight: () => 0,
      axis: [1, 0, 0],
      pivot: [0, 0, 0],
      span: 1,
      radians: 0,
      degrees: 0,
      reverse: false,
      shift: [0, 0, 0],
      orient: 0,
    };
  }
  const [name, joint, degrees, direction, reverse, pattern, note] =
    motions[index];
  const [x, y, z, span, cy, height] = joints[joint];
  const sign = side === "Right" ? -1 : 1,
    upper = [
      "thumb",
      "forearm",
      "wrist",
      "elbow",
      "shoulder",
      "fingers",
      "scapula",
    ].includes(joint);
  const axial = ["hyoid", "neck", "trunk", "jaw", "breath"].includes(joint);
  const pivot = [sign * x, y, z];
  let axis =
    typeof direction === "number"
      ? direction
        ? [direction, 0, 0]
        : [0, 0, sign]
      : [1, 0, 0];
  if (direction === "invert" || direction === "across" || direction === "evert")
    axis = [0, 0, direction === "evert" ? sign : -sign];
  if (direction === "away") axis = [-1, 0, 0];
  if (direction === "pronate")
    axis = [0.028, -sign, 0.185 * sign].map(
      (v) => v / Math.hypot(0.028, 1, 0.185),
    );
  if (direction === "out" || direction === "in")
    axis = [0, sign * (direction === "out" ? 1 : -1), 0];
  if (direction === "bend" || direction === "ulnar" || direction === "radial")
    axis = [0, 0, sign * (direction === "radial" ? 1 : -1)];
  if(direction==="bend")axis=[0,0,-sign];
  if((joint==="shoulder"||joint==="hip")&&["in","out"].includes(direction)){
    // Align the axis to the rest-space long bone instead of world up.
    const distal=joints[joint==="shoulder"?"elbow":"knee"];
    const v=[sign*(x-distal[0]),y-distal[1],z-distal[2]],len=Math.hypot(...v);
    axis=v.map(k=>k/len*axis[1]);
  }
  const shift = {
    protrude: [0, -.002, 0.008],
    lift: [0, 0.011, 0.004],
    up: [0, 0.035, 0],
    back: [-sign * 0.026, 0, -0.013],
    forward: [sign * 0.021, 0, 0.029],
    down: [0, -0.024, 0],
  }[direction] || [0, 0, 0];
  const carrying=joint==="shoulder"&&(direction===0||direction===-1);
  if(carrying){shift[1]=.014;shift[2]=direction===-1?.017:.002;}
  const twist = direction === "out" && axial;
  const contra = (a) =>
    /Sternocleidomastoid|Multifidus|Semispinalis|External abdominal oblique|Rotatores/i.test(
      a.name,
    );
  const leader = twist && chosen.find((a) => pattern.test(a.name));
  const opposite = !!leader && contra(leader);
  if (opposite) axis[1] *= -1;
  const region = upper ? "Upper limb" : "Lower limb";
  const relevant = (a) => {
    if (!["Skeleton", "Muscles"].includes(a.system)) return false;
    if (a.name === "Palmar aponeurosis" && ["thumb", "fingers"].includes(joint))
      return false;
    if (a.name === "Plantar aponeurosis" && joint === "toes") return false;
    if (a.name === "Iliotibial tract" && joint === "knee") return false;
    if (
      a.kind === "Muscle" &&
      pattern.test(a.name) &&
      (axial || a.side === side)
    )
      return true;
    if (joint === "hyoid")
      return (
        a.name === "Mandible" ||
        a.name === "Hyoid bone" ||
        a.name === "Thyroid cartilage" ||
        a.group === "Infrahyoid muscles" ||
        a.group === "Suprahyoid muscles"
      );
    if (joint === "jaw")
      return (
        a.min[1] > 1.46 &&
        (a.system === "Skeleton" ||
          a.group === "Mastication" ||
          a.group === "Suprahyoid muscles")
      );
    if (joint === "neck") return a.max[1] > 1.4 && a.min[1] > 1.19;
    if (joint === "trunk")
      return (
        (a.min[1] > 0.76 || a.name === "Hip bone") && a.region !== "Upper limb"
      );
    if (joint === "breath")
      return (
        a.group === "Breathing and ribs" ||
        /rib|sternum|Vertebra T|Xiphoid/.test(a.name)
      );
    if (a.side !== side) return false;
    if (joint === "scapula")
      return (
        a.group === "Scapular stabilizers" ||
        a.name === "Scapula" ||
        a.name === "Clavicle" ||
        /rib|Vertebra T/.test(a.name) ||
        (a.region === "Upper limb" && a.min[1] > 1.04)
      );
    return (
      a.region === region ||
      pattern.test(a.name) ||
      (!upper && a.name === "Hip bone")
    );
  };
  const list = items.filter(relevant);
  const active = list.filter(
    (a) =>
      a.kind === "Muscle" &&
      pattern.test(a.name) &&
      (twist
        ? (a.side === side) === (contra(a) === opposite)
        : direction !== "bend" || a.side === side),
  );
  function weight(a) {
    if(carrying){
      if(a.name==="Scapula")return .25;
      if(a.name==="Clavicle")return .085;
    }
    if (joint === "thumb") {
      if (/first finger|First metacarpal/.test(a.name)) return 1;
      if (/pollicis/.test(a.name)) return -9;
      return 0;
    }
    if (joint === "hyoid") {
      if (a.name === "Hyoid bone") return 1;
      if (a.group === "Suprahyoid muscles") return -10;
      if (a.group === "Infrahyoid muscles" && a.name !== "Sternothyroid")
        return -2;
      return 0;
    }
    if (joint === "foot") {
      if (a.kind === "Bone")
        return +(!/Tibia|Fibula|Talus/.test(a.name) && a.max[1] < 0.1);
      return -1;
    }
    if (joint === "forearm") {
      if (a.name === "Ulna") return 0;
      if (a.name === "Radius" || a.max[1] < 0.86) return 1;
      if (a.kind === "Bone" || a.min[1] > 1.08) return 0;
      return -8;
    }
    if (joint === "jaw") {
      if (a.kind === "Bone" || a.kind === "Tooth")
        return +(a.name === "Mandible" || a.name.startsWith("Lower "));
      return a.kind === "Muscle" ? -1 : 0;
    }
    if (joint === "scapula") {
      if (/rib|Vertebra T/.test(a.name)) return 0;
      if (a.name === "Clavicle" || a.group === "Scapular stabilizers")
        return -3;
      return 1;
    }
    if (
      joint === "breath" &&
      a.group !== "Breathing and ribs" &&
      a.kind === "Muscle"
    )
      return 0;
    if (joint === "breath")
      return a.name === "Diaphragm" ? -5 : /Vertebra/.test(a.name) ? 0 : -6;
    if (axial)
      return a.kind === "Bone" || a.kind === "Tooth" || a.kind === "Cartilage"
        ? Math.min(
            1,
            Math.max(0, ((a.max[1] + a.min[1]) * 0.5 - y + span) / (2 * span)),
          )
        : -2;
    if (
      joint === "fingers" &&
      (/pollicis|thumb|first finger/i.test(a.name) || a.max[1] < 0.66)
    )
      return 0;
    if (joint === "toes")
      return a.kind === "Bone" ? +/phalanx/.test(a.name) : -4;
    if (a.kind === "Bone") {
      if (/Hip bone|Clavicle|Scapula/.test(a.name)) return 0;
      if (joint === "knee" && a.name === "Patella") return 0.46;
      if (joint === "ankle" && /Talus|Calcaneus/.test(a.name)) return 1;
      if (joint === "fingers") return +/phalanx/.test(a.name);
      return +((a.min[1] + a.max[1]) * 0.5 < y);
    }
    if (joint === "shoulder" && /pectoralis major|Latissimus/.test(a.name))
      return -7;
    if (a.max[1] < y - span) return 1;
    if (a.min[1] > y + span) return 0;
    return -1;
  }
  const center = [sign * x, cy, z];
  let orient = 0;
  if (typeof direction === "number" && direction) {
    orient = sign < 0 ? 2 : 3;
    center[2] +=
      {
        elbow: 0.139,
        knee: -0.153,
        shoulder: direction < 0 ? 0.24 : -0.18,
        wrist: direction > 0 ? -0.02 : 0.09,
        hip: direction < 0 ? 0.31 : -0.11,
        ankle: 0.03,
        trunk: 0.04,
        neck: 0.035,
        jaw: 0.031,
      }[joint] || 0;
  }
  if (direction === 0 && joint !== "scapula")
    center[0] += sign * (upper ? 0.285 : 0.25);
  if (joint === "scapula") {
    orient = 1;
    center[0] = sign * 0.11;
  }
  if (joint === "toes") {
    orient = sign < 0 ? 2 : 3;
    center[2] = 0.027;
  }
  if (joint === "breath") center[0] = 0;
  if (joint==="jaw") orient=2;
  if (joint==="wrist" && typeof direction==="number")orient=sign<0?2:3;
  if (joint==="fingers") orient=sign<0?2:3;
  if (joint === "thumb") center[0] = sign * 0.28;
  if (joint === "hyoid") {
    orient = sign < 0 ? 2 : 3;
    center[2] = 0.028;
  }
  // A bent elbow makes long-axis rotation legible and separates it from
  // moving the upper arm forward. Pronation is applied before elbow flexion.
  const folded=joint==="forearm"?-1:joint==="shoulder"&&["out","in"].includes(direction)?1:0;
  if(folded>0){center[0]=sign*.205;center[1]=1.235;}
  if(folded<0){
    center[0]=sign*.25;center[1]=1.144;center[2]=.17;
    orient=sign<0?2:3;
  }
  return {
    name,carrying,sign,folded,
    duration:index===44?3.64:timing[joint][0],
    peak:reverse?1-timing[joint][1]:timing[joint][1],
    twist,
    opposite,
    joint,
    degrees,
    note,
    reverse,
    pivot,
    axis,
    span,
    list,
    active,
    weight,
    radians: (degrees * Math.PI) / 180,
    center,
    height,
    orient,
    shift,
  };
}
