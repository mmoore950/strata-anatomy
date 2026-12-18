const clamp = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const digits = ["second", "third", "fourth", "fifth"];
const handX = [0.297, 0.274, 0.251, 0.237],
  handY = [0.77, 0.77, 0.775, 0.782];
export function bind(a, v, x, y, z, armWeight) {
  const h = Math.abs(x),
    side = x < 0 ? 3 : 25,
    n = a.name,
    skin = a.system === "Skin";
  const rigid =
    a.kind === "Bone" || a.kind === "Tooth" || a.kind === "Cartilage";
  const one = (b) => [b, b, 0],
    mix = (i, j, t) =>
      t >= 1 ? one(j) : t <= 0 ? one(i) : [i, j, Math.round(255 * t)];
  const joint = (i, j, p, s) => mix(i, j, smooth(p + s, p - s, y));
  const arm = skin
    ? armWeight[v] > 0.0001
    : a.region === "Upper limb" && !/Scapula|Clavicle/.test(n);
  const leg = skin
    ? y < 0.94 && !arm
    : a.region === "Lower limb" && n !== "Hip bone";
  if (arm) {
    if (rigid) {
      if (n === "Humerus") return one(side + 3);
      if (n === "Ulna") return one(side + 4);
      if (n === "Radius") return one(side + 20);
      if (/first finger|First metacarpal/.test(n))
        return one(side + (/first finger/.test(n) ? 7 : 6));
      if (/phalanx/.test(n)) {
        const d = digits.findIndex((k) => n.includes(k));
        if (d !== -1)
          return one(
            side +
              8 +
              3 * d +
              (/Middle/.test(n) ? 1 : /Distal/.test(n) ? 2 : 0),
          );
      }
      return one(side + 5);
    }
    if (skin && y > 1.055 && (armWeight[v] < 0.99 || y > 1.164))
      return mix(1, side + 3, armWeight[v] * smooth(1.453, 1.328, y));
    if (y > 1.23)
      return mix(1, side + 3, smooth(0.112, 0.157, h) * smooth(1.45, 1.326, y));
    if (y > 1.01) return joint(side + 3, side + 4, 1.104, 0.064);
    if (y > 0.885) return mix(side + 4, side + 20, smooth(1.078, 0.89, y));
    const thumb =
      skin || a.system === "Nerves"
        ? h > 0.297 && y > 0.77 && z > 0.04
        : /pollicis/.test(n);
    if (thumb && y < 0.86)
      return y > 0.825
        ? mix(side + 5, side + 6, smooth(0.284, 0.312, h))
        : joint(side + 6, side + 7, 0.81, 0.012);
    if (y > 0.796) return joint(side + 20, side + 5, 0.856, 0.026);
    let d = 0,
      min = Infinity;
    for (let j = 0; j < 4; j++) {
      let dist = Math.abs(
        h -
          handX[j] -
          [0.018, 0.009, 0.005, -0.006][j] * clamp((handY[j] - y) / 0.046),
      );
      if (dist < min) {
        d = j;
        min = dist;
      }
    }
    let b = side + 8 + 3 * d;
    if (y > handY[d] - 0.018) return joint(side + 5, b, handY[d], 0.014);
    if (z < 0.062)
      return joint(b, b + 1, [0.735, 0.733, 0.74, 0.753][d], 0.008);
    return mix(b + 1, b + 2, smooth(0.063, 0.081, z));
  }
  if (leg) {
    if (rigid) {
      if (n === "Femur") return one(side);
      if (n === "Patella") return one(side + 21);
      if (/Tibia|Fibula/.test(n)) return one(side + 1);
      return one(side + 2);
    }
    if (n === "Psoas major" && y > 0.94)
      return mix(0, 1, smooth(0.89, 1.09, y));
    if (y > 0.63) return joint(0, side, 0.836, 0.102);
    if (y > 0.24) return joint(side, side + 1, 0.439, 0.065);
    return joint(side + 1, side + 2, 0.078, 0.041);
  }
  if (!skin && /pectoralis major|Latissimus dorsi/i.test(n))
    return mix(1, side + 3, smooth(0.112, 0.17, h) * smooth(1.22, 1.304, y));
  const height = rigid ? (a.min[1] + a.max[1]) / 2 : y;
  if (height > 1.29) return mix(1, 2, smooth(1.41, 1.512, height));
  return mix(0, 1, smooth(0.87, 1.11, height));
}
