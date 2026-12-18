import { gunzipSync } from "three/examples/jsm/libs/fflate.module.js";
import { marks, encoded } from "./scan-interiors.js";

// Classification never depends on the current plane, scale or tap history.
// Only the active station is unpacked. Rows are sorted disjoint [lo,hi,id) runs.
const structures = {
  1: ["Spleen", "Spleen"],
  2: ["Right kidney", "Kidney", "Right"],
  3: ["Left kidney", "Kidney", "Left"],
  4: ["Gallbladder", "Gallbladder"],
  16: ["Urinary bladder", "Urinary bladder"],
  21: ["Spinal cord", "Spinal Cord"],
  5: ["Liver", "Liver"],
  6: ["Stomach", "Stomach"],
  19: ["Vertebral column", "Spine"],
  10: ["Left lung", "Lung", "Left"],
  11: ["Right lung", "Lung", "Right"],
  22: ["Heart", "Heart"],
  30: ["Left upper arm · humerus", "Humerus", "Left"],
  31: ["Right upper arm · humerus", "Humerus", "Right"],
  18: ["Sacrum", "Sacrum"],
  36: ["Left hip · femur", "Femur", "Left"],
  37: ["Right hip · femur", "Femur", "Right"],
  38: ["Left hip bone", "Hip bone", "Left"],
  39: ["Right hip bone", "Hip bone", "Right"],
};
const mapped = {};
for (const [key, list] of Object.entries(marks)) {
  mapped[key] = {};
  for (const [id, pt] of Object.entries(list)) {
    const [name, link, side] = structures[id];
    mapped[key][id] = [name, key, ...pt, link, side, Number(id)];
  }
}
export const additions = [
  ...Object.values(mapped).flatMap((row) =>
    Object.entries(row)
      .filter(
        ([id]) =>
          [1, 2, 3, 4, 6, 16, 18, 19, 21, 38, 39].includes(+id) ||
          (row[id][1] === "f3" && [30, 31].includes(+id)),
      )
      .map(([, g]) => g),
  ),
  ["Cerebellum", "brain", 35, 35, 16, "Brain"],
  ["Brainstem", "brain", 49, 51, 18, "Brain"],
  ["Cerebrum", "brain", 65, 60, 54, "Brain"],
];
export function attachRegions(key, v) {
  if (!encoded[key] || v.region) return;
  const bytes = gunzipSync(
    Uint8Array.from(atob(encoded[key]), (c) => c.charCodeAt(0)),
  );
  const [, h, d] = v.size,
    rows = new Uint32Array(h * d);
  // Count only encoded voxels, independent of screen size and zoom.
  const extent={};
  v.mappedArea=(id,axis,slice)=>extent[id]?.[axis][slice]||0;
  let i = 0;
  for (let n = 0; n < rows.length; n++) {
    rows[n] = i;
    const end=i+bytes[i]*3+1;
    for(let a=i+1;a<end;a+=3){
      const [xs,ys,zs]=extent[bytes[a+2]]??=v.size.map(n=>new Uint32Array(n));
      const lo=bytes[a],hi=bytes[a+1];
      ys[n%h]+=hi-lo;zs[Math.floor(n/h)]+=hi-lo;
      for(let x=lo;x<hi;x++)xs[x]++;
    }
    i=end;
  }
  if (i !== bytes.length) throw Error("Invalid MRI regions");
  // Query only supported interiors on the plane the student touched.
  // Report these as separate destinations. Never snap the original hit.
  v.inPlane = (pos, axis, limit = 72) => {
    const [px, py, pz] = pos,
      [dx, dy, dz] = v.pitch;
    const ry = axis === 1 ? 0 : Math.floor(limit / dy);
    const rz = axis === 2 ? 0 : Math.floor(limit / dz);
    const candidates = new Map();
    for (let z = Math.max(0, pz - rz); z <= Math.min(d - 1, pz + rz); z++) {
      const zz = ((z-pz)*dz)**2;
      for (let y = Math.max(0, py - ry); y <= Math.min(h - 1, py + ry); y++) {
        const row = rows[z * h + y];
        if (!bytes[row]) continue;
        const yz=zz+((y-py)*dy)**2;
        if (yz>limit*limit) continue;
        const end = row + 1 + bytes[row] * 3;
        for (let i = row + 1; i < end; i += 3) {
          const x = Math.min(bytes[i + 1] - 1, Math.max(px, bytes[i]));
          if (axis === 0 && x !== px) continue;
          const sq =
            ((x - px) * dx) ** 2 + yz;
          const id = bytes[i + 2];
          if (sq > 0 && sq <= limit * limit && !(candidates.get(id)?.sq <= sq))
            candidates.set(id, { sq, xyz: [x, y, z] });
        }
      }
    }
    return [...candidates].map(([id, { sq, xyz }]) => ({
      g: mapped[key][id],
      d: Math.sqrt(sq),
      xyz,
    }));
  };
  v.mapped=mapped[key];
  v.region = (x, y, z) => {
    const start = rows[z * h + y],
      end = start + 1 + bytes[start] * 3;
    for (let a = start + 1; a < end; a += 3) {
      if (x < bytes[a]) break;
      if (x < bytes[a + 1]) return bytes[a + 2];
    }
    return 0;
  };
}

export const privateVoxel = ([, y, z], mask) =>
  !!mask && y >= mask[0] && z >= mask[1];

function broad(key, [x, y, z], v) {
  const female = key.startsWith("f"),
    id = key.slice(-1);
  function area(name, link, side) {
    return [
      side ? side + " " + name : name,
      key,
      x,
      y,
      z,
      link,
      side,
      0,
      "region",
    ];
  }
  if (key === "brain") {
    const mid = Math.abs(x - 49);
    if (z >= 34 && mid >= 3 && y > 16) return area("Cerebrum", "Brain");
    if (z >= 6 && z <= 23 && y >= 22 && y <= 42 && mid >= 6)
      return area("Cerebellum", "Brain");
    if (
      z >= 6 &&
      z <= 24 &&
      mid <= 3 &&
      y >= (z < 12 ? 44 : 48) &&
      y <= (z < 12 ? 51 : 55)
    )
      return area("Brainstem", "Brain");
    return null;
  }
  if (id === "1") {
    const shrink = Math.max(0, z - 20) * 2.4 + Math.max(0, 13 - z) * 2;
    if (
      z >= 9 &&
      z <= 26 &&
      ((x - (female ? 91 : 96)) / ((female ? 54 : 42) - shrink)) ** 2 +
        ((y - 91) / (56 - shrink)) ** 2 <
        1
    )
      return area("Brain", "Brain");
  }
  const side = x < 96 ? "Right" : "Left",
    l = Math.min(x, 191 - x);
  if (id === "3") {
    if (
      z >= (female ? 82 : 78) &&
      z <= (female ? 119 : 137) &&
      l >= 65 &&
      y > 9 &&
      y < 36
    )
      return area(z >= (female ? 98 : 99) ? "Upper neck" : "Lower neck");
    if (
      l < 43 &&
      z >= (female ? 48 : 49) &&
      z <= (female ? 76 : 83) &&
      y >= 12 &&
      y <= 38
    )
      return area("shoulder", null, side);
  }
  if (
    id === "4" &&
    z >= (female ? 131 : 107) &&
    z <= 170 &&
    y > 14 &&
    y <= 35 &&
    (x < (female ? 26 : 28) || x > (female ? 155 : 165))
  )
    return area("upper arm", "Humerus", side);
  // A region describes location, never the identity of a loop of bowel,
  // vessel or other structure. Insets stay inside the central trunk on
  // each survey independently. Require a connected signal patch below.
  if (id === "4" && x >= (female ? 68 : 74) && x <= (female ? 110 : 119) &&
      y >= (female ? 28 : 32) && y <= (female ? 38 : 46)) {
    if (z >= (female ? 37 : 23) && z <= (female ? 77 : 57))
      return area("Central abdomen");


  }
  if (id === "5") {
    const divider = female ? 81 : 95;
    if (
      z >= 15 &&
      z < (female ? 90 : 79) &&
      Math.abs(x - divider) > 13 &&
      x > (female ? 13 : 10) &&
      x < (female ? 152 : 181) &&
      y >= 13 &&
      y <= 48
    )
      return area("thigh", "Femur", x < divider ? "Right" : "Left");
  }
  if (id === "6" || id === "7") {
    // Legs occupy separate columns in each station. Women's scans are off center.
    const divider = female ? (id === "6" ? 76 : 83) : 96;
    if (
      Math.abs(x - divider) < 5 ||
      x < (female ? 15 : 10) ||
      x > (female ? 139 : 178)
    )
      return null;
    const leg = x < divider ? "Right" : "Left";
    if (id === "6") {
      const joint = female ? 134 : 62;
      if (y < 8 || y > (female ? 25 : 33)) return null;
      if (Math.abs(z - joint) <= 16) return area("knee", "Tibia", leg);
      if (z < joint - 19 && z > 6) return area("lower leg", "Tibia", leg);
      if (z > joint + 22) return area("thigh", "Femur", leg);
    } else {
      const joint = female ? 60 : 80;
      if (y < 6 || y > 42) return null;
      if (z < joint - 9 && z > 8)
        return area("foot", "Third metatarsal bone", leg);
      if (z >= joint - 7 && z < joint + 10 && y <= 22)
        return area("ankle", "Talus", leg);
      if (z > joint + 13 && y <= 26) return area("lower leg", "Tibia", leg);
    }
  }
  return null;
}

export function guideAt(key, pos, volume, mask, points) {
  if (privateVoxel(pos, mask)) return null;
  const [x, y, z] = pos;
  const exact = points.find((g) => g[2] === x && g[3] === y && g[4] === z);
  if (exact) return exact;
  const id = volume.region?.(x, y, z);
  if (id) {
    const region = mapped[key][id];
    if (key === "f3" && (id === 30 || id === 31) && z >= 60) {
      const g = region.slice();
      g[0] = g[6] + " shoulder · proximal humerus";
      return g;
    }
    return region;
  }
  const val = volume.color(x, y, z) & 255;
  if (!val) return null;
  // Outside organ interiors only report a region on contiguous signal.
  if (
    !x ||
    !y ||
    !z ||
    x >= volume.size[0] - 1 ||
    y >= volume.size[1] - 1 ||
    z >= volume.size[2] - 1
  )
    return null;
  const c = volume.color;
  const region = broad(key, pos, volume);
  const filled = !!c(x - 1,y,z) + !!c(x + 1,y,z) + !!c(x,y - 1,z) + !!c(x,y + 1,z);
  if (filled < 4 && !(filled === 3 && region && /neck|upper arm|thigh/i.test(region[0]) &&
      c(x,y,z - 1) && c(x,y,z + 1) && !privateVoxel([x,y+1,z+1],mask))) return null;
  if (region) {
    if (region[0] === "Central abdomen" &&
        (!(c(x,y,z-1)&255) || !(c(x,y,z+1)&255) || val < 14)) return null;
    return region;
  }
  // Use tiny local windows for hand/forearm guides where scans are incomplete.
  return (
    points.find(
      (g) =>
        /hand|forearm|^Pelvis$|Chest · torso/.test(g[0]) &&
        pos.reduce(
          (s, p, i) => s + ((p - g[2 + i]) * volume.pitch[i]) ** 2,
          0,
        ) <= 25,
    ) || null
  );
}

export function nearby(pos, volume, points, axis) {
  const center =
    { f4: 90, f5: 81, f6: 76, f7: 83 }[points[0]?.[1]] ?? volume.size[0] / 2;
  const names = new Set();
  const sameSide = ({ g }) => !g[6] || (g[6] === "Left") === pos[0] >= center;
  // Look just beyond the slice when a distant in-plane option would hide
  // a closer supported interior. Off-plane targets have no marker here.
  const here=(axis!=null && volume.inPlane?.(pos,axis).filter(sameSide)) || [];
  here.sort((a,b)=>a.d-b.d);
  const limit=Math.min(72,here[1]?.d ?? 72);
  const off=volume.inPlane?.(pos,-1,limit) || [];
  for(const p of off){
    if (!sameSide(p) || p.xyz[axis]===pos[axis]) continue;
    const index=here.findIndex(a=>a.g===p.g);
    // Prefer the same-slice marker for ties within one slice interval.
    if(index>=0 && here[index].d<=p.d+volume.pitch[axis])continue;
    if(index>=0)here.splice(index,1);
    here.push({g:p.g,d:p.d,jump:p.xyz});
  }
  if(here.length)return here.sort((a,b)=>a.d-b.d).slice(0,2);
  return points
    .map((g) => ({
      g,
      d: Math.hypot(...pos.map((n, i) => (n - g[i + 2]) * volume.pitch[i])),
    }))
    .filter(({ g, d }) => d <= 90 && d > 0 && sameSide({ g }))
    .sort((a, b) => a.d - b.d)
    .filter(({ g }) => !names.has(g[0]) && names.add(g[0]))
    .slice(0, 2)
    .map(a=>a.g[axis+2]===pos[axis]?{...a,xyz:a.g.slice(2,5)}:a);
}

