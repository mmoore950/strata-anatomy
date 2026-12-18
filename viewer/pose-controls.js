// Signed values use the model's anatomical sides. Turn is stored as degrees from the palm-forward pose.
export const regions = {
  leg: "Hip, knee & foot",
  arm: "Shoulder & elbow",
  hand: "Forearm & hand",
  core: "Trunk",
  head: "Head & neck",
};
export const controls = [
  ["hip", "Hip flexion and extension", -20, 110, "leg", "Extend", "Flex"],
  ["knee", "Bend knee", 0, 140, "leg"],
  ["spread", "Hip adduction and abduction", -15, 46, "leg", "Adduct", "Abduct"],
  ["hipRoll", "Hip rotation", -40, 48, "leg", "Inward", "Outward"],
  ["ankle", "Ankle bend", -22, 48, "leg", "Foot up", "Point"],
  ["footRoll", "Foot tilt", -28, 18, "leg", "Invert", "Evert"],
  ["arm", "Shoulder flexion and extension", -40, 125, "arm", "Extend", "Flex"],
  ["raise", "Arm sideways", -12, 110, "arm", "Adduct", "Abduct"],
  ["external", "Arm rotation", -65, 85, "arm", "Inward", "Outward"],
  ["elbow", "Bend elbow", 0, 145, "arm"],
  ["turn", "Forearm", -85, 85, "hand", "Pronate", "Supinate"],
  ["wrist", "Wrist bend", -65, 70, "hand", "Extend", "Flex"],
  ["deviation", "Wrist tilt", -30, 20, "hand", "Ulnar", "Radial"],
  ["grasp", "Close hand", 0, 100, "hand"],
  ["bend", "Trunk flexion and extension", -20, 55, "core", "Extend", "Flex"],
  ["lean", "Side bend", -32, 32, "core", "Left", "Right"],
  ["twist", "Trunk rotation", -48, 48, "core", "Right", "Left"],
  ["nod", "Neck bend", -35, 42, "head", "Extend", "Flex"],
  ["tilt", "Side bend", -38, 38, "head", "Left", "Right"],
  ["look", "Head turn", -70, 70, "head", "Right", "Left"],
];
export const rule = Object.fromEntries(controls.map((row) => [row[0], row]));
export const planes = {
  Bend: {
    knee: "hip",
    ankle: "knee",
    elbow: "arm",
    wrist: "elbow",
    head: "nod",
    neck: "bend",
  },
  Side: {
    knee: "spread",
    ankle: "footRoll",
    elbow: "raise",
    wrist: "deviation",
    head: "tilt",
    neck: "lean",
  },
  Rotate: {
    knee: "hipRoll",
    elbow: "external",
    wrist: "turn",
    head: "look",
    neck: "twist",
  },
};
export function jointText(k, x) {
  const n = Math.round(x),
    row = rule[k];
  if (k === "grasp") return n + "%";
  if (!row[5]) return n + "°";
  return n === 0 ? "Neutral" : row[n < 0 ? 5 : 6] + " " + Math.abs(n) + "°";
}
export const planeTips = {
  Bend: "Drag a knee forward or back to flex or extend the hip. Drag the background to orbit.",
  Side: "Drag elbows or knees inward or outward. Drag the chest ring to bend the trunk sideways.",
  Rotate: "Drag a ring sideways to twist. Use the wrist ring to turn the palm.",
};
