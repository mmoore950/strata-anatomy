import { centers } from "./sections.js";

// Inclusive limits in the original 2 mm section volumes (left, anterior,
// superior). Adjacent joints overlap deliberately. A crop is spatial, not
// a tissue segmentation. Use the right limb and mirror across the midline.
const windows = {
  man: [
    [0, 347, 0, 155, 0, 879],
    [123, 224, 12, 139, 746, 879],
    [128, 219, 29, 121, 705, 770],
    [88, 259, 7, 147, 568, 720],
    [89, 258, 10, 146, 493, 604],
    [78, 269, 2, 138, 377, 505],
    [35, 100, 14, 126, 540, 717],
    [29, 92, 20, 125, 510, 584],
    [15, 87, 18, 130, 426, 552],
    [2, 73, 29, 139, 335, 458],
    [76, 173, 5, 134, 214, 454],
    [93, 173, 18, 111, 178, 273],
    [92, 168, 14, 104, 32, 230],
    [93, 164, 19, 154, 0, 69],
  ],
};
export function boundsFor(key, index) {
  const ranges = windows[key];
  if (index < 14) return ranges[index];
  const [a, b, ...rest] = ranges[index - 8];
  return [347 - b, 347 - a, ...rest];
}
export function regionAt(key, point, current) {
  const contains = (i) => {
    const box = boundsFor(key, i);
    return point.every((v, k) => v >= box[k * 2] && v <= box[k * 2 + 1]);
  };
  if (current && contains(current)) return current;
  let best = 0,
    distance = Infinity;
  centers[key].forEach((p, i) => {
    if (!i || !contains(i)) return;
    const d = p.reduce((acc, v, k) => acc + (v - point[k]) ** 2, 0);
    if (d < distance) {
      best = i;
      distance = d;
    }
  });
  return best;
}
export function sectionWindow(source, key, index) {
  const [x, r, y, a, z, s] = boundsFor(key, index);
  return {
    offset: [x, y, z],
    size: [r - x + 1, a - y + 1, s - z + 1],
    pitch: source.pitch,
    points: source.points,
    at: (u, v, w) => source.at(u + x, v + y, w + z),
    color: (u, v, w) => source.color(u + x, v + y, w + z),
  };
}
