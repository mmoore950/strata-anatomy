import { clamp, plant, rad, sides, signOf, socket } from "./kinematics.js";

const tau = 2 * Math.PI;
const smooth = (x) => ((x = clamp(x)), x * x * (3 - 2 * x));
const ramp = (x, a, b) => smooth((x - a) / (b - a));
const wrap = (x) => x - Math.floor(x);
// Periodic cubic interpolation for the vertical pelvis trajectory, twice per stride.
function curve(t, keys) {
  const x = wrap(t) * keys.length,
    i = Math.floor(x),
    f = x - i;
  const at = (j) => keys[(i + j + keys.length) % keys.length];
  const a = at(0),
    b = at(1);
  return (
    (a +
      (b - a) * smooth(f) +
      0.5 * f * (1 - f) * ((1 - f) * (b - at(-1)) - f * (at(2) - a))) /
    1000
  );
}
// Horizontal distances in metres, contact as a fraction of a full stride.
// Foot pitch is relative to the surface. Positive pitches lift the heel.
const profiles = {
  walk: {
    stride: 1.225,
    duty: 0.61,
    lead: 0.284,
    land: -12,
    toe: 34,
    roll: 0.477,
    arc: 0.044,
    arm: 19,
    lean: 3,
    y: [-39, -38, -34, -26, -12, -3, 0, -4, -16, -31],
  },
  jog: {
    stride: 1.93,
    duty: 0.357,
    lead: 0.186,
    land: -7,
    toe: 44,
    roll: 0.132,
    arc: 0.086,
    arm: 16,
    lean: 5,
    y: [-24,-33,-52,-68,-66,-52,-32,-19,-13,-15],
  },
  run: {
    stride: 2.47,
    duty: 0.30,
    lead: 0.182,
    land: -2,
    toe: 52,
    roll: 0.093,
    arc: 0.23,
    arm: 26,
    lean: 8,
    y: [-39,-45,-60,-72,-65,-45,-29,-20,-17,-25],
  },
  sprint: {
    stride: 4.1,
    duty: 0.2,
    lead: 0.195,
    land: 8,
    toe: 69,
    roll: 0.067,
    arc: 0.33,
    arm: 54,
    lean: 7,
    y: [-31, -42, -49, -44, -34, -24, -20, -19, -20, -24],
  },
  decline: {
    stride: 1.035, duty: .611, lead: .222, land: -11, toe: 32,
    roll: .348, arc: .039, arm: 16, lean: 3, rise: -.060,
    y: [-63,-67,-60,-46,-32,-23,-19,-22,-34,-48],
  },
  hill: {
    stride: 0.96,
    duty: 0.607,
    lead: 0.259,
    land: -7,
    toe: 33,
    roll: 0.39,
    arc: 0.03,
    arm: 18,
    lean: 9,
    rise: 0.077,
    y: [-38, -43, -51, -45, -27, -18, -9, -9, -16, -24],
  },
  up: {
    stride: 0.6,
    duty: 0.63,
    lead: 0.151,
    land: 5,
    toe: 46,
    roll: 0.43,
    arc: 0.052,
    arm: 15,
    lean: 11,
    rise: 0.143,
    y: [-20, -12, -12, -7, -4, 2, 7, 6, -4, -12],
  },
  down: {
    stride: 0.6,
    duty: 0.62,
    lead: 0.123,
    land: 22,
    toe: 26,
    roll: 0.474,
    arc: 0.012,
    arm: 12,
    lean: 5,
    rise: -0.143,
    y: [-62, -68, -83, -76, -59, -42, -32, -23, -21, -40],
  },
};
export const terrain = (id) =>
  profiles[id] && {
    ...profiles[id],
    stairs: id === "up" || id === "down",
    rise: profiles[id].rise || 0,
  };

// Roll on the heel and then the toe envelope measured from body.bin.
export function sole(angle) {
  const pitch = angle * rad,
    c = Math.cos(pitch),
    s = Math.sin(pitch);
  const depth = angle < 0 ? 0.066 : 0.068,
    pivot = angle < 0 ? -0.039 : 0.172;
  return {
    height: upper(
      upper(0.071 * c + 0.098 * s, depth * c + pivot * s),
      0.067 * c - 0.032 * s,
    ),
    dz: pivot * (1 - c) + depth * s,
    pitch,
  };
}
// Rounded contact envelopes avoid changing the supporting vertex in one frame.
function upper(a, b) {
  return (a + b + Math.hypot(a - b, 0.00145)) * 0.5;
}
function release(u, start, end, quadratic = false) {
  const f = clamp((u - start) / (end - start)),
    x = clamp((u - end) / 0.074);
  const follow = (0.074 / (end - start)) * x * (1 - x) ** 3;
  // A sprinter accelerates over the forefoot. Match the release velocity
  // on both sides of toe-off, without straightening the knee to its limit.
  return quadratic ? (f + follow) ** 2 : f * f * (2 - f) + follow;
}
function foot(id, g, u) {
  const { duty, stride, rise, lead, land, toe, roll, arc, stairs } = g;
  const down = id === "down",
    fast = duty < 0.5;
  const v = clamp((u - duty) / (1 - duty));
  const settle =
    land +
    (id === "sprint" ? 4 - land : -land) *
      ramp(u, 0, Math.min(down ? 0.122 : 0.115, duty * 0.35));
  // Let the supporting knee extend before the heel rolls up on a slope.
  const delay = id === "hill" ? 8 * ramp(u, 0.43, 0.555) * (1 - ramp(u, 0.555, 0.65)) : 0;
  const pitch =
    settle - delay +
    (id === "sprint"
      ? (toe - 4) * release(u, roll, duty, true)
      : toe * release(u, roll, duty)) +
    (fast ? 17 : down ? 7 : 9) * Math.sin(Math.PI * v) ** 2 * (1 - v) -
    (toe - land) * ramp(v, fast ? 0.34 : 0.08, down ? 0.66 : 0.91) -
    (id === "sprint" ? 19 * ramp(v,.54,.817) * (1-ramp(v,.817,.989)) : 0);
  const contact = sole(pitch);
  const travel =
    id === "up"
      ? ramp(v, 0.215, 1)
      : down
        ? ramp(v, 0, 0.575)
        : id === "hill" ? smooth(v) + .06*Math.sin(Math.PI*v)**2 : id === "walk"
          ? smooth(v) - 0.014 * Math.sin(Math.PI * v) ** 2
          : smooth(v);
  let z = lead + stride * (travel - u);
  let clearance = arc * Math.sin(Math.PI * v) ** 2;
  if (fast && u > duty) {
    // Recovery folds behind the pelvis, then the foot drives out and sweeps back.
    const spread = id === "jog" ? 0.036 : id === "run" ? 0.030 : 0.021;
    const back = lead - stride * duty + sole(toe).dz;
    const front = lead + sole(land).dz;
    const a = spread / (1 - duty),
      b = 1 - 1.5 * a;
    const tail = back - stride * spread * 0.5,
      tip = front + stride * spread * 0.75;
    // Parabolic turnaround at each end preserves ground velocity at contact.
    z =
      (v < a
        ? tail + stride * spread * 0.5 * (1 - v / a) ** 2
        : v > b
          ? tip - stride * spread * 0.75 * ((v - b) / (1 - b)) ** 2
          : tail + (tip - tail) * ramp(v, a + 0.045, b)) - contact.dz;
    // Extend the lower leg forward through late flight before sweeping down.
    // The endpoint slopes still match the ground velocity at touchdown.
    const reach =
      id === "jog"
        ? 0
        : (id === "sprint" ? 0.055 : 0.042) *
          ramp(v, 0.46, 0.8) *
          (1 - ramp(v, 0.8, 1));
    z += reach;
    clearance =
      arc * Math.sin(Math.PI * v) ** 2 * (1 + 0.33 * Math.cos(Math.PI * v)) +
      reach * 0.26 +
      (id === "sprint" ? 0.082 : id === "run" ? 0.044 : 0.024) *
        Math.sin(tau * v) ** 2;
  }
  // A lifted ankle clears the ground before maximal knee recovery, and
  // dorsiflexion carries the foot through terminal swing before it settles.
  if (fast) {
    const pulse = (x, w) => (x * x * Math.exp(1 - (x * x) / w / w)) / (w * w);
    clearance +=
      (id === "sprint" ? 0.058 : id === "run" ? 0.027 : 0.009) *
        pulse(v, 0.104) +
      (id === "sprint" ? 0.052 : id === "run" ? 0.039 : 0.022) *
        pulse(1 - v, 0.107);
  }
  if (id === "decline") clearance += .004 * ramp(v,0,.17)*(1-ramp(v,.17,.43));
  if (id === "walk")
    clearance += 0.061 * Math.sin(Math.PI * v) ** 2 * Math.cos(Math.PI * v);
  let y = 0;
  if (stairs) {
    // Clear the riser before advancing uphill or dropping to the lower tread.
    y =
      rise *
      (duty - 2 * u + 2 * (down ? ramp(v, 0.15, 1) : ramp(v, 0, 0.5)));
  }
  const slope = stairs ? 0 : Math.atan2(rise * 2, stride);
  const h = contact.height - (id==="decline" ? .00012 : 0) + clearance + (fast ? .0026 * ramp(pitch,32,61) : 0);
  z += contact.dz;
  return {
    z: z - h * Math.sin(slope),
    y: y + z * Math.tan(slope) + h * Math.cos(slope),
    pitch: contact.pitch - slope,
  };
}
// Shape recovery against side-on stride references. Each row is
// an authored 5%-stride guide in degrees, not a recording of an individual.
// Interpolate the swing targets first, then solve both legs against the floor.
const thigh = {
  jog: [20,19,15,8,0,-10,-19,-23,-22,-18,-9,4,17,28,36,40,39,34,28,23],
  run: [24,20,15,4,-9,-20,-24,-24,-21,-13,-1,12,24,36,46,51,48,41,33,27],
  sprint: [29,18,0,-14,-24,-31,-31,-25,-18,-8,4,17,33,51,68,74,70,57,45,36],
};
const recovery = {
  jog: [
    18, 30, 39, 42, 38, 31, 24, 19, 18, 25, 41, 59, 74, 82, 85, 79, 66, 50, 32,
    19,
  ],
  run: [
    20, 32, 41, 41, 33, 23, 20, 15, 20, 34, 55, 76, 92, 102, 104, 94, 78, 55,
    33, 19,
  ],
  sprint: [
    27, 36, 40, 35, 25, 31, 50, 73, 96, 120, 139, 149, 148, 137, 116, 90, 67, 48,
    32, 24,
  ],
};
function rawStride(id, g, t) {
  const fast = g.duty < 0.5,
    stairs = g.stairs;
  const p = {
    x:
      -(stairs ? 0.042 : fast ? 0.015 : 0.032) *
      Math.sin(tau * (t + (fast ? 0.105 : id === "down" ? 0.005 : -0.025))),
    y: 0,
    z: 0,
    yaw: (id==="jog"?3.8:fast ? 5 : stairs ? 1.5 : 3.6) * Math.cos(tau * (t + 0.015)),
    bank: -(id==="jog"?2.1:fast ? 1.7 : stairs ? 1.8 : 2.2) * Math.sin(tau * (t + 0.04)),
  };
  let y = curve(2 * t, g.y);
  const side = "Right",
    u = t,
    s = -1,
    v = clamp((u - g.duty) / (1 - g.duty));
  const hip = socket(p, side),
    q = foot(id, g, u);
  q.x =
    s *
    ((fast ? 0.043 : stairs ? 0.076 : 0.057) +
      (fast ? 0.019 : 0.012) * Math.sin(Math.PI * v) ** 2);
  // Fold the shank as soon as the hip reverses, then unfold it in
  // front. Interpolate the swing in joint space, keeping both stance
  // endpoints in tread coordinates so contact cannot jump.
  // Trail the hip through release. The shank folds while the thigh is still
  // behind the pelvis. Carry the heel under the seat before driving it down.
  if (fast && v > 0) {
    const angle = curve(u, thigh[id]) * 1000 * rad;
    const bend = curve(u, recovery[id]) * 1000 * rad;
    const target = hip.z + .419*Math.sin(angle) + .361*Math.sin(angle-bend);
    q.z += (target-q.z)*ramp(v,0,id === "sprint" ? .109 : .18)*(1-ramp(v,.8,1));
  }
  if (fast && v > 0) {
    // Keep the first part of recovery above the reachable ankle arc.
    const dz=q.z-hip.z, dx=q.x-hip.x;
    const min=y+hip.y-Math.sqrt(Math.max(.01,.766**2-dx*dx-dz*dz));
    q.y+=ramp(v,0,.045)*Math.max(0,min-q.y);
  }
  const offset = (q.z - hip.z) ** 2 + (q.x - hip.x) ** 2;
  if (id === "down") {
    // Carry the foot over the edge, then lower it without dipping the pelvis.
    q.y += 0.035 * ramp(v, 0.57, 0.79) * (1 - ramp(v, 0.79, 1));
  }
  if (fast && v > 0) {
    const flex = curve(u, recovery[id]) * 1000 * rad;
    const ideal =
      y +
      hip.y -
      Math.sqrt(
        Math.max(
          0.014,
          0.419 ** 2 + 0.361 ** 2 + 2 * 0.419 * 0.361 * Math.cos(flex) - offset,
        ),
      );
    const floor = sole(q.pitch / rad).height;
    const f = ramp(v, 0, id === "sprint" ? .103 : .165) * (1 - ramp(v, 0.92, 1));
    const clear = floor + 0.005 * Math.sin(Math.PI * v) ** 2;
    q.y += f * ((ideal + clear + Math.hypot(ideal - clear, 0.015)) * 0.5 - q.y);
  }

  return [p.x, y, p.yaw, p.bank, q.x, q.y, q.z, q.pitch];
}
// Circular low-pass filter once per action, not per animation frame. Filter
// forward motion in treadmill space so a planted foot keeps ground velocity.
const cache = new Map();
function stride(id, g) {
  if (cache.has(id)) return cache.get(id);
  const n = 240,
    raw = Array.from({ length: n }, (_, i) => rawStride(id, g, i / n));
  const tracks = raw[0].map((_, j) =>
    raw.map((r, i) => {
      const u = i / n;
      const fast = g.duty < 0.5;
      const sigma = j < 4 ? 4.6 : fast ? 6 : 3;
      let a = 0,
        w = 0;
      for (let k = -16; k <= 16; k++) {
        const v = Math.exp(-0.5 * (k / sigma) ** 2);
        w += v;
        a += v * raw[(i + k + n) % n][j];
      }
      const mix =
        j < 4 ? 1 : ramp(u, g.duty, g.duty + 0.09) * (1 - ramp(u, 0.95, 1));
      return 1000 * (r[j] + mix * (a / w - r[j]));
    }),
  );
  // Fit a continuous, reachable pelvis trajectory above the planted feet.
  // Reserve knee flexion before take-off and landing, not after the leg has
  // reached its limit. For a swinging foot the same bound lifts the ankle.
  const sigma = g.duty < 0.5 ? 6 : 5;
  const weights = Array.from({ length: 33 }, (_, k) =>
    Math.exp(-0.5 * ((k - 16) / sigma) ** 2),
  );
  const total = weights.reduce((a, b) => a + b);
  const filter = (vals) =>
    vals.map(
      (_, i) =>
        weights.reduce((v, w, k) => v + w * vals[(i + k + n - 16) % n], 0) /
        total,
    );
  // Terminal swing meets the next contact with the tread's velocity.
  // Ease into that tangent before landing rather than clamping at full reach.
  if (g.duty < 0.5 || id === "down") {
    const start = g.stairs ? 218 : id === "sprint" ? 207 : 205,
      d = n - start;
    for (const j of [5, 6, 7]) {
      const r = tracks[j],
        a = r[start],
        b = r[0],
        da = (r[start + 1] - r[start - 1]) * d * 0.5;
      const db =
        ((-1000 * d) / n) * (j === 6 ? g.stride : j === 5 ? 2 * g.rise : 0);
      for (let i = start + 1; i < n; i++) {
        const x = (i - start) / d;
        r[i] = a + (b - a) * smooth(x) + x * (1 - x) * ((1 - x) * da - x * db);
      }
    }
  }
  // Sweep down from the front earlier. A late outstretched ankle used to
  // pull the pelvis down before contact and bounce it back up on landing.
  if (id === "sprint") {
    for (let i = 0; i < n; i++) {
      const sweep = Math.sin(Math.PI * clamp((i / n - .853) / .147)) ** 2;
      tracks[6][i] -= 32 * sweep;
      tracks[5][i] += 7 * sweep;
    }
  }
  if (id==="run" || id==="decline") {
    // Unload the reaching foot before touchdown. Keep the landing tangent.
    for (let i=0;i<n;i++){
      const sweep=Math.sin(Math.PI*clamp((i/n-.835)/.165))**2;
      tracks[5][i]+=(id==="run"?16:25)*sweep;
      tracks[6][i]-=(id==="run"?17:9)*sweep;
    }
  }
  const limits = tracks[1].map((_, i) => {
    const hip = socket(
      {
        x: tracks[0][i] / 1000,
        y: 0,
        z: 0,
        yaw: tracks[2][i] / 1000,
        bank: tracks[3][i] / 1000,
      },
      "Right",
    );
    const dx = tracks[4][i] - hip.x * 1000,
      dz = tracks[6][i] - hip.z * 1000;
    return (
      tracks[5][i] +
      Math.sqrt(
        (g.duty < 0.5 || id === "down" ? 774.5 : 776.5) ** 2 -
          dx ** 2 -
          dz ** 2,
      ) -
      hip.y * 1000
    );
  });
  const minLimit = limits.map((v, i) => Math.min(v, limits[(i + n / 2) % n]));
  let y = tracks[1];
  const radius = id === "down" || id === "sprint" ? 2 : 6;
  // Project each neighbourhood onto the reachable envelope, with a smooth
  // approach to the most restrictive frame. Keep endpoints cyclic.
  for (let k = 0; k < 6; k++) {
    const error = y.map((v, i) => Math.max(0, v - minLimit[i]));
    const delta = filter(
      error.map((_, i) => {
        let a = 0;
        for (let j = -radius; j <= radius; j++) a = Math.max(a, error[(i + j + n) % n]);
        return a;
      }),
    );
    y = y.map((v, i) => v - delta[i]);
  }
  tracks[1] = y;
  // Clear the surface with a soft knee immediately after toe-off.
  // A tangential departure on a long stride can otherwise lock and rebound.
  if (g.duty < .5) {
    const air = tracks[5].map((height,i)=>{
      const t=i/n;
      if(t<=g.duty)return height;
      const hip=socket({x:tracks[0][i]/1000,y:y[i]/1000,z:0,yaw:tracks[2][i]/1000,bank:tracks[3][i]/1000},"Right");
      const reach=1000*hip.y-Math.sqrt(759**2-(tracks[4][i]-1000*hip.x)**2-(tracks[6][i]-1000*hip.z)**2);
      return height+ramp(t,g.duty,g.duty+.013)*(1-ramp(t,.959,1))*Math.max(0,reach-height);
    });
    const lifted=filter(air);
    tracks[5]=air.map((h,i)=>h+.72*(lifted[i]-h)*ramp(i/n,g.duty,g.duty+.018)*(1-ramp(i/n,.94,1)));
  }
  if (g.duty<.5) {
    // Continue the velocity of the rolling toe into the first swing samples.
    const a=Math.floor(g.duty*n),b=a+Math.round(n*(id==="sprint"?.035:.075)),d=b-a;
    for (const k of [5,6,7]){
      const q=tracks[k], start=q[a], end=q[b], m0=(q[a]-q[a-1])*d, m1=(q[b+1]-q[b-1])*d/2;
      for(let j=a+1;j<b;j++){
        const u=(j-a)/d;
        q[j]=start+(end-start)*smooth(u)+u*(1-u)*((1-u)*m0-u*m1);
      }
    }
  }
  cache.set(id, tracks);
  return tracks;
}
export function locomotion(id, p, t, add) {
  const g = terrain(id),
    { duty, arm, stairs } = g,
    fast = duty < 0.5,
    down = id === "down",
    up = id === "up",
    hill = id === "hill", decline = id === "decline";
  const effort = fast
    ? { jog: 0.48, run: 0.73, sprint: 1 }[id]
    : hill || up
      ? 0.75
      : down
        ? 0.55
        : 0.4;
  const phase = wrap(t * 2) * 0.5,
    stance = t < 0.5 ? "Right" : "Left";
  const label =
    phase >= duty
      ? "Flight"
      : stance +
        (phase < 0.085
          ? down
            ? " · Forefoot landing"
            : " · Weight transfer"
          : down
            ? phase < 0.32
              ? " · Supporting"
              : " · Braking descent"
            : decline ? phase < .30 ? " · Controlling load" : " · Lowering" : phase < g.roll
              ? up
                ? " · Stepping up"
                : " · Support"
              : " · Push-off");
  // Opposite arm reaches its apex as the thigh comes through, after
  // touchdown. Deltoid effort leads the turnaround by a quarter cycle.
  const drivePeak = fast ? armPhase(id) : .018;
  const swing = Math.cos(tau * (t - drivePeak));
  const tracks = stride(id, g);
  p.x = curve(t, tracks[0]);
  p.y = curve(t, tracks[1]);
  p.yaw = curve(t, tracks[2]);
  p.bank = curve(t, tracks[3]);
  p.bend = g.lean + (id==="jog"?0.9:fast ? 1.7 : 1) * Math.sin(tau * (2 * t - 0.06));
  p.nod = (down || decline ? 6 : up ? 2 : 1) - 0.84 * p.bend;
  p.twist = -(id === "jog" ? 4 : fast ? 7 : stairs ? 3.2 : 5) * swing;
  p.look = -0.82 * p.twist;
  p.lean = -(stairs ? 2.5 : fast ? 2 : 1.65) * Math.sin(tau * (t + 0.015));
  p.tilt = -0.76 * p.lean;
  const targets = [];
  for (const [j, side] of sides.entries()) {
    const u = wrap(t + j * 0.5),
      s = signOf(side),
      a = p[side];
    const q = {
      x: -s * curve(u, tracks[4]),
      y: curve(u, tracks[5]),
      z: curve(u, tracks[6]),
      pitch: curve(u, tracks[7]),
    };
    targets.push(q);
    const drive = s * swing;
    const jog = id === "jog",
      sprint = id === "sprint";
    const lag = Math.sin(tau * (u - drivePeak));
    // The upper arm leads, elbow opens on the backstroke, hand trails.
    a.arm =
      arm * drive -
      (sprint ? 13 : fast ? (jog ? 10 : 9) : 3) +
      (fast ? 3 : 1) * Math.sin(2 * tau * u);
    a.elbow = fast
      ? sprint ? 70 + 28 * drive + 9 * lag + 14 * drive ** 2
        : (jog ? 91 : 89) + (jog ? 10 : 17) * drive - (jog ? 4 : 7) * lag
      : (stairs ? 12 : 14) + 6 * drive - 4 * lag;
    a.raise = (fast ? 1 : decline ? 3.2 : -2.8) - (fast ? 2 : 1) * drive;
    a.external = fast ? -10 - 10 * drive : -3 - 2 * drive;
    a.turn = (sprint ? 79 : jog ? 75 : fast ? 82 : 86) + (fast ? 6 : 4) * lag;
    a.wrist = (sprint ? -4 : -2) + (sprint ? 8 : 3) * lag;
    a.deviation = 3 * Math.cos(tau * u);
    const grip = fast
      ? (sprint ? 0.46 : jog ? 0.65 : 0.59) + 0.04 * lag
      : 0.29 + 0.035 * lag;
    a.fingers = a.fingers.map((_, k) =>
      grip * (0.87 + 0.09 * k) + 0.035 * Math.sin(tau * u - k * 0.19));
    a.thumb = grip * 0.9 + 0.045 * Math.sin(tau * (u - 0.18));
    recruit(id, u, side, effort, g, add);
  }
  for (const [i, side] of sides.entries()) {
    const q = targets[i];
    plant(p, side, q.x, q.y, q.z, q.pitch);
    // Let the foot follow the shank in recovery instead of holding a fixed
    // ground-relative ankle angle. Fade out ahead of the next contact.
    const a = p[side],
      v = clamp((wrap(t + i * 0.5) - duty) / (1 - duty));
    const follow =
      ramp(v, down ? 0.19 : 0.02, down ? 0.46 : 0.29) *
      (1 - ramp(v, 0.64, fast ? 1 : 0.94));
    const correction =
      (softLimit(a.ankle, fast ? -3 : -10, 19) - a.ankle) *
      follow *
      (fast ? 1 : down ? 0.26 : up || hill ? 0.56 : 0.8);
    a.ankle += correction;
    a.planted.pitch += correction * rad;
  }
  add(
    "Spinal extensors",
    /^(Iliocostalis lumborum|Longissimus thoracis)$/i,
    0.13 + 0.24 * effort + 0.04 * Math.sin(2 * tau * t),
    "Support the trunk as the legs exchange load.",
    "",
    "Stabilizing",
  );
  return { phase: label, ground: g };
}

// Each cue is keyed to that leg's own landing. Circular distances keep late-swing
// preparation continuous across contact. These are qualitative teaching curves.
function softLimit(x, lo, hi) {
  return (lo + hi + Math.hypot(x - lo, 2) - Math.hypot(x - hi, 2)) * 0.5;
}
// Peak backswing of this arm coincides with the forward drive of this
// thigh. All side-specific effort pulses use this same local clock.
const armPhase = id => id === "sprint" ? .738 : id === "run" ? .80 : .84;
function recruit(id, u, side, e, g, add) {
  const down = id === "down",
    up = id === "up",
    hill = id === "hill", decline = id === "decline",
    fast = g.duty < 0.5;
  const pulse = (center, width) =>
    Math.exp(-(((wrap(u - center + 0.5) - 0.5) / width) ** 2));
  const load = pulse(
    fast ? g.duty * 0.32 : up ? 0.12 : 0.07,
    fast ? 0.09 : 0.12,
  );
  const brake = pulse(0.47, 0.125);
  const push = pulse(
    fast ? g.duty * 0.7 : up ? 0.56 : down ? 0.4 : hill ? 0.49 : 0.44,
    fast ? 0.096 : 0.12,
  );
  const landing = pulse(0.01, 0.078);
  const late = pulse(id === "sprint" ? 0.956 : 0.92, 0.104);
  const sweep = pulse(g.duty + (id === "sprint" ? 0.109 : 0.055), 0.108);
  const cue = (label, pattern, value, role, kind) =>
    add(label, pattern, 0.032 + value, role, side, kind);
  const loaded = u < g.duty;
  const braking = loaded && ((down && u > 0.29) || (decline && (u < .19 || u > .33)));
  const kneeRole = decline ? "Brake knee flexion to control lowering on the slope." : down
    ? "Control knee flexion as the opposite foot lowers."
    : up
      ? "Straighten the loaded knee to lift the body."
      : "Accept load and help straighten the knee in support.";
  const quadKind = braking
    ? "Braking"
    : loaded && u < 0.115
      ? "Load acceptance"
      : loaded
        ? "Support"
        : "Preparing";
  cue(
    "Vasti · quadriceps",
    /^Vastus /i,
    decline ? .79*load+.44*brake+.08*late : down ? 0.32 * load + 0.85 * brake : (0.34 + 0.54 * e) * load + 0.11 * late,
    kneeRole,
    quadKind,
  );
  cue(
    "Rectus femoris",
    /^Rectus femoris$/i,
    decline ? .43*load+.27*brake+.14*sweep : down
      ? 0.21 * load + 0.68 * pulse(0.51, 0.12)
      : fast ? (.22+.34*e)*pulse(g.duty*.5,.078)+(.18+.36*e)*pulse(g.duty+.21,.119)
      : (0.22 + 0.34 * e) * load + (0.12 + 0.24 * e) * sweep,
    braking
      ? "Helps brake knee flexion as weight lowers."
      : loaded
        ? "Assists knee extension under load."
        : "Assists hip flexion during swing.",
    braking ? "Braking" : loaded ? "Support" : "Swing",
  );
  cue(
    "Gluteus maximus",
    /^Gluteus maximus$/i,
    (down ? 0.29 : up || hill ? 0.82 : 0.26 + 0.6 * e) *
      pulse(up ? 0.14 : id === "sprint" ? 0.008 : fast ? 0.034 : 0.066, 0.133) +
      0.09 * late,
    "Extends the hip as the limb takes weight.",
    loaded ? "Support" : "Preparing",
  );
  cue(
    "Gluteus medius",
    /^Gluteus medius$/i,
    (0.31 + 0.33 * e) * pulse(g.duty * 0.32, g.duty * 0.44) + 0.13 * landing,
    "Limits pelvic drop during single-leg support.",
    "Stabilizing",
  );
  cue(
    "Hamstrings",
    /Semitendinosus|Semimembranosus|Long head of biceps femoris/i,
    (fast ? 0.25 + 0.54 * e : up ? 0.11 : 0.34) * late +
      (down ? 0.46 : up ? 0.42 : 0.16 * e) * sweep +
      (up ? 0.43 : 0.19) * load,
    u > 0.77
      ? "Slow knee extension before landing."
      : loaded
        ? "Assist hip extension and stabilize the knee."
        : id === "sprint" && u > 0.51
          ? "Prepare to brake the unfolding knee."
          : "Help fold the leg in recovery.",
    u > 0.77 ? "Braking" : "Active",
  );
  cue(
    "Biceps femoris · short head",
    /^Short head of biceps femoris$/i,
    (0.21 + 0.31 * e) * sweep,
    "Helps flex the knee as the foot leaves the surface. It does not cross the hip.",
  );
  cue(
    "Iliopsoas",
    /^(Iliacus|Psoas major)$/i,
    (up ? 0.74 : down ? 0.31 : 0.18 + 0.68 * e) * pulse(g.duty + (id === "sprint" ? 0.18 : 0.103), 0.139),
    id === "sprint"
      ? "Brings the trailing thigh forward as the knee folds."
      : "Draws the thigh forward for the next step.",
  );
  cue(
    "Soleus",
    /^Soleus$/i,
    (decline ? .31 : down ? 0.66 : up ? 0.62 : 0.41 + 0.45 * e) * push + 0.13 * load,
    down
      ? "Restrains forward shin motion over the foot."
      : "Checks shin advance, then assists push-off.",
    down ? "Control" : "Active",
  );
  cue(
    "Gastrocnemius",
    /head of gastrocnemius/i,
    (decline ? .25 : down ? 0.38 : 0.32 + 0.49 * e) * (fast ? pulse(g.duty * .84, .073) : push) +
      (down ? 0.66 : fast ? 0.22 : 0.07) * landing,
    down
      ? "Controls ankle yield on forefoot landing."
      : "Lifts the heel and assists knee flexion.",
  );
  cue(
    "Tibialis anterior",
    /^Tibialis anterior$/i,
    fast ? .42*pulse(g.duty+.085,.108)+.35*pulse(.94,.089) :
    (down || up ? 0.08 : 0.46) * landing +
      0.44 * pulse(fast ? 0.74 : 0.77, 0.143),
    "Clears the toes in swing and controls foot lowering.",
  );
  cue(
    "Fibularis longus",
    /^Fibularis longus$/i,
    (down ? 0.24 : 0.34) * push +
      (down ? 0.42 * pulse(0.15, 0.106) : 0.09 * landing),
    "Steadies the foot as load moves forward.",
    "Stabilizing",
  );
  const forward = pulse(fast ? armPhase(id)+.25 : 0.41, 0.18),
    back = pulse(fast ? armPhase(id)+.75 : 0.91, 0.18);
  cue(
    "Front deltoid",
    /Clavicular part of deltoid/i,
    (fast ? 0.57 * e : 0.16) * forward,
    "Helps swing this arm forward.",
  );
  cue(
    "Rear deltoid",
    /Scapular spinal part of deltoid/i,
    (fast ? 0.61 * e : 0.19) * back,
    "Draws this arm back as the opposite arm advances.",
  );
  if (fast)
    cue(
      "Biceps brachii",
      /biceps brachii/i,
      0.12 + e * 0.22 * pulse(armPhase(id)+.42,.20),
      "Helps maintain elbow flexion during arm drive.",
    );
}
