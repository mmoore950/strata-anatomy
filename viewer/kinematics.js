import { Matrix4, Vector3, Euler, Quaternion } from "three";
export const rad = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const sides = ["Right", "Left"];
const V = Vector3;
export const signOf = (s) => (s === "Right" ? -1 : 1);
export const baseOf = (s) => (s === "Right" ? 3 : 25);
export function rest() {
  const side = () => ({
    hip: 0,
    knee: 0,
    ankle: 0,
    spread: 0,
    hipRoll: 0,
    footRoll: 0,
    deviation: 0,
    arm: 0,
    raise: 0,
    external: 0,
    elbow: 0,
    turn: 0,
    wrist: 0,
    fingers: [0, 0, 0, 0],
    thumb: 0,
  });
  return {
    Right: side(),
    Left: side(),
    bend: 0,
    lean: 0,
    twist: 0,
    nod: 0,
    tilt: 0,
    look: 0,
    y: 0,
    z: 0,
    x: 0,
  };
}
const v = (a, b, c) => new V(a, b, c);
export function joints(side) {
  const s = signOf(side);
  return {
    hip: v(s * 0.085, 0.858, -0.021),
    knee: v(s * 0.079, 0.439, -0.028),
    ankle: v(s * 0.075, 0.078, -0.036),
    shoulder: v(s * 0.166, 1.381, -0.03),
    elbow: v(s * 0.224, 1.103, -0.033),
    wrist: v(s * 0.263, 0.855, 0.006),
    neck: v(0, 1.45, -0.023),
    head: v(0, 1.625, 0),
  };
}
const refs = Object.fromEntries(sides.map((s) => [s, joints(s)]));
// Roll about each bone's own long axis so rotating a bent limb keeps the proximal joint fixed.
const torso = v(0, 0.89, -0.022);
// Pelvic yaw and obliquity rotate the hip sockets, independently of thorax
// orientation. IK and rendering must use exactly the same socket locations.
function pelvis(p, out) {
  return out
    .makeTranslation(p.x + torso.x, p.y + torso.y, p.z + torso.z)
    .multiply(
      rot.makeRotationFromEuler(
        euler.set(0, (p.yaw || 0) * rad, (p.bank || 0) * rad, "ZXY"),
      ),
    )
    .multiply(temp.makeTranslation(-torso.x, -torso.y, -torso.z));
}
const root = new Matrix4();
export function socket(p, side) {
  return refs[side].hip.clone().applyMatrix4(pelvis(p, root));
}
for (const side of sides) {
  const r = refs[side],
    s = signOf(side);
  r.thumb = [v(s * 0.287, 0.84, 0.032), v(s * 0.31, 0.811, 0.048)];
  r.digits = [0.298, 0.273, 0.252, 0.238].map((x, j) => [
    v(s * x, [0.77, 0.77, 0.775, 0.782][j], 0.04),
    v(
      s * [0.309, 0.281, 0.255, 0.235][j],
      [0.735, 0.733, 0.74, 0.753][j],
      0.054,
    ),
    v(
      s * [0.317, 0.284, 0.257, 0.231][j],
      [0.719, 0.71, 0.718, 0.734][j],
      [0.073, 0.08, 0.08, 0.07][j],
    ),
  ]);
  r.femur = r.hip.clone().sub(r.knee).normalize();
  r.humerus = r.shoulder.clone().sub(r.elbow).normalize();
  r.sternum = v(s * 0.016, 1.364, .045);
  r.forearm = v(0.028 * s, -1, 0.185).normalize();
  r.manualForearm = r.wrist.clone().sub(r.elbow).normalize();
}
const temp = new Matrix4(),
  rot = new Matrix4(),
  euler = new Euler();
export function matrices(
  p,
  bones = Array.from({ length: 51 }, () => new Matrix4()),
) {
  function joint(i, parent, c, rx = 0, ry = 0, rz = 0, order = "ZXY") {
    const { x, y, z } = c;
    bones[i]
      .copy(bones[parent])
      .multiply(temp.makeTranslation(x, y, z))
      .multiply(
        rot.makeRotationFromEuler(
          euler.set(rx * rad, ry * rad, rz * rad, order),
        ),
      )
      .multiply(temp.makeTranslation(-x, -y, -z));
  }
  function roll(index, c, axis, angle) {
    if (angle)
      bones[index]
        .multiply(temp.makeTranslation(c.x, c.y, c.z))
        .multiply(rot.makeRotationAxis(axis, angle * rad))
        .multiply(temp.makeTranslation(-c.x, -c.y, -c.z));
  }
  bones[0].makeTranslation(p.x, p.y, p.z);
  joint(1, 0, torso, p.bend, p.twist, p.lean);
  joint(2, 1, refs.Left.neck, p.nod, p.look, p.tilt);
  if (p.yaw || p.bank) pelvis(p, bones[0]);
  for (const side of sides) {
    const a = p[side],
      b = baseOf(side),
      s = signOf(side),
      r = refs[side];
    if (a.planted) {
      const { knee, ankle, pitch, yaw } = a.planted;
      const hip = r.hip.clone().applyMatrix4(bones[0]);
      // Align each link to its solved endpoints, keeping axial rotation in the toe plane.
      function align(index, source, end, start, target) {
        const heading = new Quaternion().setFromAxisAngle(new V(0, 1, 0), yaw);
        const dir = end
          .clone()
          .sub(source)
          .normalize()
          .applyQuaternion(heading);
        const q = new Quaternion()
          .setFromUnitVectors(dir, target.clone().sub(start).normalize())
          .multiply(heading);
        place(index, source, start, rot.makeRotationFromQuaternion(q));
        return q;
      }
      function place(index, source, start, m) {
        bones[index]
          .makeTranslation(start.x, start.y, start.z)
          .multiply(m)
          .multiply(temp.makeTranslation(-source.x, -source.y, -source.z));
      }
      const thigh = align(b, r.hip, r.knee, hip, knee);
      const shin = align(b + 1, r.knee, r.ankle, knee, ankle);
      place(
        b + 21,
        r.knee,
        knee,
        rot.makeRotationFromQuaternion(thigh.slerp(shin, 0.48)),
      );
      place(
        b + 2,
        r.ankle,
        ankle,
        rot.makeRotationFromEuler(euler.set(pitch, yaw, 0, "YXZ")),
      );
    } else {
      joint(b, 0, r.hip, -a.hip, 0, s * a.spread, p.manual ? "XYZ" : "ZXY");
      roll(b, r.hip, r.femur, s * a.hipRoll);
      joint(b + 1, b, r.knee, a.knee);
      joint(b + 2, b + 1, r.ankle, a.ankle, 0, s * a.footRoll);
      joint(b + 21, b, r.knee, a.knee * 0.48);
    }
    // The patella follows the femoral groove during flexion. A constant
    // radius around the simplified rig pivot leaves it suspended at depth.
    const flexion = clamp(a.knee / 125);
    // Continue tracking through deep recovery after the ordinary range ends.
    const deep = clamp((a.knee - 135) / 15);
    const track = .0018 * deep * deep * (3 - 2 * deep);
    bones[b + 21].multiply(
      temp.makeTranslation(0, -0.003 * flexion, -0.021 * flexion - track),
    );
    // Shoulder girdle follows elevation, with protraction during a reach.
    // Keep Pose's arm sliders in thorax space and carry the socket along
    // with the clavicle before orienting the upper arm.
    const blade = s < 0 ? 47 : 48, clavicle = blade + 2;
    const elevation = Math.hypot(a.arm, a.raise);
    const lift = elevation * elevation / (elevation + 45);
    const protract = a.arm * .094;
    joint(clavicle, 1, r.sternum, 0, -s * protract, s * lift * .115);
    joint(blade, clavicle, r.shoulder, 0, 0, s * lift * .24);
    joint(b + 3, 1, r.shoulder, -a.arm, 0, s * a.raise);
    const carried = r.shoulder.clone().applyMatrix4(bones[clavicle]);
    carried.sub(r.shoulder.clone().applyMatrix4(bones[1]));
    bones[b + 3].premultiply(temp.makeTranslation(carried.x,carried.y,carried.z));
    roll(b + 3, r.shoulder, r.humerus, s * a.external);
    joint(b + 4, b + 3, r.elbow, -a.elbow);
    const axis = p.manual ? r.manualForearm : r.forearm;
    const pivot = p.manual ? r.elbow : v(s * .239, 1.078, -.033);
    bones[b + 20]
      .copy(bones[b + 4])
      .multiply(temp.makeTranslation(pivot.x,pivot.y,pivot.z))
      .multiply(rot.makeRotationAxis(axis, s * a.turn * rad))
      .multiply(temp.makeTranslation(-pivot.x,-pivot.y,-pivot.z));
    joint(b + 5, b + 20, r.wrist, -a.wrist, 0, s * a.deviation);
    joint(b + 6, b + 5, r.thumb[0], -18 * a.thumb, 0, -s * 42 * a.thumb);
    joint(b + 7, b + 6, r.thumb[1], -21 * a.thumb, 0, -s * 12 * a.thumb);
    for (let j = 0; j < 4; j++) {
      const k = b + 8 + j * 3,
        t = a.fingers[j],
        d = r.digits[j];
      joint(k, b + 5, d[0], -58 * t);
      joint(k + 1, k, d[1], -58 * t);
      joint(k + 2, k + 1, d[2], -25 * t);
    }
  }
  return bones;
}
export function points(bones, side) {
  const r = refs[side],
    b = baseOf(side);
  return Object.fromEntries(
    Object.entries({
      hip: 0,
      knee: b,
      ankle: b + 1,
      shoulder: side === "Right" ? 49 : 50,
      elbow: b + 3,
      wrist: b + 20,
      neck: 1,
      head: 2,
    }).map(([k, i]) => [k, r[k].clone().applyMatrix4(bones[i])]),
  );
}
// A free shank is a damped physical pendulum. Its pivot follows the driven thigh.
// Angular limits are relative to the thigh, with a small restitution at each stop.
export function swingState() {
  return Object.fromEntries(
    sides.map((s) => [
      s,
      { omega: 0, angle: 0, previous: 0, velocity: 0, enabled: false },
    ]),
  );
}
export function driveLeg(p, state, side, key, value) {
  const leg = p[side],
    q = state[side];
  leg[key] = value;
  if (key === "knee" || !q.enabled) {
    q.angle = leg.knee - leg.hip;
    q.omega = 0;
  } else if (key === "hip") leg.knee = clamp(leg.hip + q.angle, 0, 140);
}
export function stepSwing(p, state, dt, held) {
  let moving = false;
  const steps = Math.max(1, Math.ceil(dt * 120)),
    h = dt / steps;
  for (const side of sides) {
    const leg = p[side],
      q = state[side],
      hip = leg.hip;
    const velocity = clamp(
      ((hip - q.previous) * rad) / Math.max(0.008, dt),
      -4,
      4,
    );
    const acceleration = clamp(
      (velocity - q.velocity) / Math.max(0.008, dt),
      -30,
      30,
    );
    q.velocity = velocity;
    q.previous = hip;
    if (!q.enabled || held === "Both-knee" || held === side + "-knee") {
      q.angle = leg.knee - hip;
      q.omega = 0;
      continue;
    }
    const alpha = hip * rad;
    const az =
      0.419 *
      (Math.cos(alpha) * acceleration - Math.sin(alpha) * velocity ** 2);
    const ay =
      0.419 *
      (Math.sin(alpha) * acceleration + Math.cos(alpha) * velocity ** 2);
    for (let i = 0; i < steps; i++) {
      const theta = q.angle * rad;
      q.omega +=
        ((az * Math.cos(theta) - (9.81 + ay) * Math.sin(theta)) / 0.29 -
          2.05 * q.omega) *
        h;
      q.angle += (q.omega * h) / rad;
      const flex = q.angle + hip;
      if (flex < 0 || flex > 140) {
        q.angle = clamp(flex, 0, 140) - hip;
        q.omega *= -0.08;
      }
    }
    leg.knee = clamp(hip + q.angle, 0, 140);
    if (
      hip <= 0 &&
      leg.knee === 0 &&
      !velocity &&
      !acceleration &&
      Math.abs(q.omega) < 0.04
    ) {
      q.angle = -hip;
      q.omega = 0;
      continue;
    }
    if (
      Math.abs(q.angle) > 0.04 ||
      Math.abs(q.omega) > 0.003 ||
      velocity ||
      acceleration
    )
      moving = true;
    else {
      leg.knee = hip;
      q.angle = q.omega = 0;
    }
  }
  return moving;
}
// Exact two-link solution in the plane defined by the hip, ankle and knee pole.
// The contact planner limits pelvis height so both legs can reach their targets.
export function plant(p, side, x, y, z, pitch = 0, yaw = 0, kneeHeading = yaw) {
  const r = refs[side],
    a = p[side],
    ankle = v(x, y, z);
  const hip = socket(p, side);
  const u = r.hip.distanceTo(r.knee),
    l = r.knee.distanceTo(r.ankle);
  const axis = ankle.clone().sub(hip),
    d = axis.length();
  axis.divideScalar(d);
  const pole = v(Math.sin(kneeHeading), 0, Math.cos(kneeHeading));
  pole.addScaledVector(axis, -pole.dot(axis)).normalize();
  const along = (u * u + d * d - l * l) / (2 * d);
  const knee = hip
    .clone()
    .addScaledVector(axis, along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, u * u - along * along)));
  a.planted = { knee, ankle, pitch, yaw };
  a.hip = Math.atan2(knee.z - hip.z, hip.y - knee.y) / rad;
  a.knee = Math.acos(clamp((d * d - u * u - l * l) / (2 * u * l), -1, 1)) / rad;
  a.ankle = a.hip - a.knee + pitch / rad;
}

