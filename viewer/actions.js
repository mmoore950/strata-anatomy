import { clamp, rest, plant, sides, signOf, rad } from "./kinematics.js";
import { locomotion, sole } from "./gait.js";
export { terrain } from "./gait.js";

export const activities = [
  // id, title, family, cycle seconds, explanation, suggested focus
  [
    "walk",
    "Walking",
    "Locomotion",
    1.07,
    "Follow the contact, support and swing of each foot. The arms counterbalance the opposite legs.",
  ],
  [
    "jog",
    "Jogging",
    "Locomotion",
    0.73,
    "Easy jogging. Follow the foot settling close to the hips, then watch the heel fold up after push-off.",
  ],
  [
    "run",
    "Running",
    "Locomotion",
    0.70,
    "Compare the longer flight and higher heel recovery with jogging. The calf helps drive push-off.",
  ],
  [
    "sprint",
    "Sprinting",
    "Locomotion",
    0.45,
    "Watch the thigh trail behind at toe-off. The knee folds and the heel rises under the hip before the foot sweeps down. The hamstrings slow knee extension before landing.",
  ],
  [
    "hill",
    "Walking uphill",
    "Locomotion",
    1.23,
    "Follow the heel settling onto the incline, the shin advancing and the heel rising as the calf pushes off.",
  ],
  [
    "decline",
    "Walking downhill",
    "Locomotion",
    1.16,
    "On a continuous decline, watch the supporting knee bend as the quadriceps control lowering. The calf contributes less push than on level ground.",
  ],
  [
    "up",
    "Up stairs",
    "Locomotion",
    1.53,
    "The lead leg accepts weight on a higher step. The hip and knee then straighten to raise the body.",
  ],
  [
    "down",
    "Down stairs",
    "Locomotion",
    1.36,
    "The support knee bends under load. The quadriceps help brake the descent as the opposite foot reaches down.",
  ],
  [
    "stand",
    "Standing",
    "Balance",
    4.52,
    "Small ankle and trunk corrections keep the body upright. Subtle weight shifts and shoulder movement are shown for visibility.",
  ],
  [
    "lean",
    "Leaning sideways",
    "Balance",
    4,
    "The trunk shifts toward one hip. Muscles on opposite sides alternate between pulling and controlling the return.",
  ],
  [
    "squat",
    "Squatting",
    "Balance",
    2.88,
    "The hips descend just below the knees. Watch the heels stay down and the knees track toward the toes. The extensors brake the descent and drive the rise.",
  ],
  [
    "bend",
    "Bending over",
    "Balance",
    3.12,
    "The hips hinge while the knees stay slightly flexed. The back muscles resist rounding.",
  ],
  [
    "twist",
    "Turning the trunk",
    "Balance",
    4,
    "Rotating the chest over the pelvis pairs an external oblique on one side with an internal oblique on the other.",
  ],
  [
    "heels",
    "Heel raise",
    "Balance",
    2.9,
    "The calf lifts the heel, then controls the return toward the floor.",
    "feet",
  ],
  [
    "reach",
    "Reaching forward",
    "Arms",
    2.77,
    "Both shoulders flex as the hands reach out. The elbows straighten near the end of the reach.",
    "arms",
  ],
  [
    "curl",
    "Bending the elbows",
    "Arms",
    2.5,
    "The forearms lift toward the shoulders and lower under control. The upper arms stay near the ribs.",
    "arms",
  ],
  [
    "raise",
    "Arms out to the sides",
    "Arms",
    3.12,
    "Raise the arms sideways to shoulder height. Compare the middle deltoid here with the front deltoid in a forward reach.",
    "arms",
  ],
  [
    "nod",
    "Nodding",
    "Head & neck",
    2.5,
    "The chin lowers as the neck flexes. The muscles behind the neck guide the head upright.",
    "head",
  ],
  [
    "look",
    "Looking around",
    "Head & neck",
    4.52,
    "The head turns from side to side. The sternocleidomastoid and posterior neck muscles work across opposite sides.",
    "head",
  ],
];
export const byId = Object.fromEntries(activities.map((a) => [a[0], a]));
const legacy = {
  wave: "raise",
  grab: "curl",
  type: "reach",
  frontlift: "reach",
  row: "curl",
  pressdown: "reach",
};
export function resolveAction(id) {
  return typeof id === "string" && Object.hasOwn(legacy, id) ? legacy[id] : id;
}
const PI = Math.PI,
  tau = 2 * PI,
  cycle = (t) => t - Math.floor(t);
// Effort values are authored cues for comparing phases. They are not percentages of MVC.
// Smooth alternating excursions. Different outbound and return durations,
// with velocity trailing off toward each reversal. The slider remains cyclic.
function excursion(t, peak = 0.5) {
  const f = t < peak ? t / peak : (1 - t) / (1 - peak);
  return f * f * f * (10 + f * (-15 + 6 * f));
}
export function sample(id, time) {
  id = resolveAction(id);
  const p = rest(),
    efforts = [],
    t = cycle(time),
    peak =
      id === "squat"
        ? 0.505
        : id === "bend"
          ? 0.53
          : id === "nod"
            ? 0.415
            : id === "heels"
              ? 0.445
              : 0.452,
    turn = t * tau,
    sin = Math.sin(turn) * (1 + 0.12 * Math.cos(turn) ** 2),
    lift = excursion(t, peak),
    rising = t < peak;
  if (byId[id][2] !== "Locomotion") {
    // Let the arms hang with thumbs forward instead of palms facing the viewer.
    for (const side of sides) {
      const a = p[side];
      a.arm = -3;
      a.raise = -5;
      a.turn = 79;
      a.elbow = 8;
      a.wrist = -5;
      a.fingers = [0.18, 0.25, 0.32, 0.38];
      a.thumb = 0.28;
      // The shoulder and elbow counterbalance a trunk movement with
      // different delays. Leave intentional reaching and curls to their rig.
      const sway = Math.sin(turn-.31)*signOf(side);
      a.arm += .95*sway;
      a.elbow += .8*Math.sin(turn-.6);
      a.wrist += .7*Math.sin(turn-.8);
    }
  }
  let phase = "",
    ground = null;
  const add = (label, pattern, value, role, side = "", kind = "Active") =>
    efforts.push({ label, pattern, value: clamp(value), role, side, kind });
  const hip = /Gluteus maximus/i,
    back =
      /^(Iliocostalis (thoracis|lumborum)|Longissimus thoracis|Spinalis thoracis)$/i;
  const slow = rising ? "Lengthening" : "Shortening",
    up = rising ? "Shortening" : "Lengthening";
  if (byId[id][2] === "Locomotion") {
    ({ phase, ground } = locomotion(id, p, t, add));
  } else if (id === "squat" || id === "bend") {
    const squat = id === "squat";
    phase =
      lift < 0.05
        ? "Upright"
        : lift > 0.95
          ? "Bottom"
          : rising
            ? "Lowering"
            : "Returning upright";
    p.bend = (squat ? 37 : 63) * Math.sin(1.5 * lift);
    p.nod = -p.bend * (squat ? 0.82 : 0.42);
    p.y = -(squat ? 0.018 : 0.012) - (squat ? 0.493 : 0.032) * lift;
    p.z = -(squat ? 0.214 : 0.132) * Math.sin(1.46 * lift);
    for (const side of sides) {
      const a = p[side],
        s = signOf(side);
      plant(
        p,
        side,
        s * (squat ? 0.185 : 0.093),
        0.071,
        -0.036,
        0,
        s * rad * (squat ? 17 : 4),
        // A wide stance places each hip medial to its ankle. Aim the thigh
        // farther out so the flexed knee tracks along the toe direction.
        s * rad * (squat ? 23 : 4),
      );
      if (squat) {
        const gather = excursion(t, 0.47);
        a.arm = -3 + 94 * gather;
        a.elbow = 9 + 58 * excursion(t, 0.49);
        a.external = -35 * gather;
        a.turn = 82 + 24 * gather;
        a.raise = -5 - 3 * gather;
        a.wrist = -5 - 4 * gather;
        a.fingers = a.fingers.map((f) => f + 0.1 * gather);
      } else {
        a.arm = p.bend - 5 - 5 * Math.sin(turn) * lift;
        a.elbow = 9 - 5 * lift;
        a.turn = 80 + 12 * lift;
        a.raise = -5 + 4 * lift;
      }
    }
    if (squat) {
      add(
        "Rectus femoris",
        /^Rectus femoris$/i,
        0.06 + 0.31 * lift,
        "Assists the vasti at the knee while also crossing the flexing hip.",
        "",
        "Support",
      );
      add(
        "Soleus",
        /^Soleus$/i,
        0.12 + 0.46 * lift,
        "Resists forward shin motion while the heel stays down.",
        "",
        slow,
      );
      add(
        "Gluteus medius",
        /^Gluteus medius$/i,
        0.14 + 0.32 * lift,
        "Helps align each thigh over its foot.",
        "",
        "Stabilizing",
      );
      add(
        "Adductor magnus",
        /^Adductor magnus$/i,
        0.07 + 0.51 * lift,
        "The posterior fibers assist hip extension from deep flexion.",
        "",
        slow,
      );
      add(
        "Front deltoid",
        /Clavicular part of deltoid/i,
        0.06 + 0.34 * lift,
        "Holds the arms out for balance.",
      );
      add(
        "Brachialis",
        /^Brachialis$/i,
        0.05 + 0.17 * lift,
        "Helps maintain a soft bend in the elbows.",
        "",
        "Support",
      );
    }
    add(
      "Gluteus maximus",
      hip,
      0.1 + 0.75 * lift,
      "Controls hip flexion and then extends the hip.",
      "",
      slow,
    );
    add(
      "Vasti · quadriceps",
      /Vastus /i,
      0.08 + (squat ? 0.84 : 0.21) * lift,
      "Resist knee flexion and straighten the knees on the return.",
      "",
      slow,
    );
    add(
      "Erector spinae",
      back,
      0.12 + (squat ? 0.42 : 0.67) * lift,
      "Helps maintain the shape of the spine against gravity.",
      "",
      "Stabilizing",
    );
    add(
      "Hamstrings",
      /Semitendinosus|Semimembranosus|Long head of biceps femoris/i,
      0.08 + (squat ? 0.29 : 0.68) * lift,
      "Assist hip extension and stabilize the legs.",
      "",
      squat ? "Support" : slow,
    );
  } else if (id === "stand" || id === "heels") {
    const heel = id === "heels",
      angle = heel ? 24 * lift : 1.4 * sin;
    phase = heel ? (rising ? "Rising" : "Lowering") : "Quiet balance";
    const rocker = sole(heel ? angle : 0);
    p.y = rocker.height - 0.078 - 0.003;
    p.z = heel
      ? rocker.dz + 0.047 * lift
      : 0.01 * sin + 0.003 * Math.sin(turn * 2 + 0.3);
    p.x = heel ? 0.003 * Math.sin(turn) : 0.009 * Math.sin(turn + 0.9);
    p.lean = -p.x * 42;
    p.nod = heel ? -0.6 * lift : -0.7 * sin;
    p.twist = heel ? 0.42 * Math.sin(turn) : 1.2 * Math.sin(turn - 0.46);
    p.bend = heel ? 1.6 * lift : angle * 0.5;
    for (const s of sides)
      plant(
        p,
        s,
        signOf(s) * 0.075,
        rocker.height,
        -0.036 + rocker.dz,
        rocker.pitch,
      );
    if (!heel)
      add(
        "Tibialis anterior",
        /^Tibialis anterior$/i,
        0.09 - 0.054 * sin,
        "Helps check backward sway.",
        "",
        "Stabilizing",
      );
    add(
      "Soleus",
      /^Soleus$/i,
      heel ? 0.21 + 0.65 * lift : 0.12 + 0.08 * sin,
      "Controls forward sway at the ankle and contributes to lifting the heel.",
      "",
      heel ? up : "Stabilizing",
    );
    add(
      "Gastrocnemius",
      /gastrocnemius/i,
      heel ? 0.15 + 0.69 * lift : 0.08 + 0.045 * sin,
      "Assists plantar flexion with the knee extended.",
      "",
      heel ? up : "Stabilizing",
    );
    add(
      "Erector spinae",
      back,
      0.14 + 0.05 * sin,
      "Helps keep the trunk upright.",
      "",
      "Stabilizing",
    );
  } else if (["lean", "twist", "look", "nod"].includes(id)) {
    const head = id === "look",
      s = sin > 0 ? "Left" : "Right";
    p.y = -0.007;
    phase =
      id === "nod"
        ? rising
          ? "Chin down"
          : "Return"
        : Math.abs(sin) < 0.08
          ? "Center"
          : s + " side";
    if (id === "nod") {
      p.nod = 21 * lift;
      p.bend = 1.6 * excursion(t, 0.48);
      add(
        "Deep neck flexors",
        /Longus capitis|Longus colli|Rectus anterior capitis/i,
        0.1 + 0.59 * lift,
        "Guide the head and neck into flexion.",
        "",
        up,
      );
      add(
        "Splenius",
        /Splenius/i,
        0.16 + 0.35 * lift - 0.115 * sin,
        "Controls lowering and helps raise the head.",
        "",
        slow,
      );
    } else {
      if (head) {
        p.look = 52 * sin;
        p.tilt = 2.3 * sin;
        p.nod = 2.6 * sin * sin;
        p.twist = 2 * Math.sin(turn - 0.27);
      } else if (id === "lean") {
        p.lean = -19 * sin;
        // The pelvis counterbalances the rib cage. Hands settle after the torso.
        p.x = -0.036 * Math.sin(turn + 0.14);
        p.tilt = 4 * Math.sin(turn - 0.16);
        p.bend = 1.7 * sin * sin;
        // Gravity keeps the lower arm near vertical as the trunk tips.
        for (const side of sides) {
          const relative = signOf(side) * Math.sin(turn - 0.14);
          const half = 0.5 * (relative + Math.hypot(relative, 0.27));
          p[side].raise = -5 + 13 * half - 2 * relative;
          p[side].elbow = 8 + 5 * (half - relative);
          p[side].wrist = -5 - 4 * signOf(side) * Math.sin(turn - 0.28);
          p[side].turn = 79 + 6 * relative;
        }
      } else {
        p.twist = 32 * sin;
        p.yaw = 6 * Math.sin(turn - 0.23);
        p.look = 7 * Math.sin(turn + 0.42);
        p.x = 0.011 * sin;
        for (const side of sides) {
          const rot = signOf(side) * Math.cos(turn - 0.3);
          p[side].arm = -3 - 8 * rot;
          p[side].elbow = 16 + 5 * rot;
          p[side].raise = 1.5 + 2 * rot;
        }
      }
      for (const side of sides) {
        const v = signOf(side) * sin;
        // Keep both rows alive across midline and blend effort into the return.
        const same =
          0.075 +
          0.58 * Math.max(0, v) +
          0.09 * Math.max(0, -v * Math.cos(turn));
        const opposite =
          0.075 +
          0.58 * Math.max(0, -v) +
          0.09 * Math.max(0, v * Math.cos(turn));
        if (head) {
          add(
            "Sternocleidomastoid",
            /Sternocleidomastoid/i,
            opposite,
            "Turns the face away from its own side.",
            side,
          );
          add(
            "Splenius capitis",
            /Splenius capitis/i,
            same * 0.93,
            "Turns the head toward its own side.",
            side,
          );
        } else if (id === "lean") {
          add(
            "Quadratus lumborum",
            /Quadratus lumborum/i,
            same * 0.63,
            "Draws the lower ribs toward the pelvis.",
            side,
          );
          add(
            "Obliques",
            /abdominal oblique/i,
            same * 0.57,
            "Assist bending toward the same side.",
            side,
          );
          add(
            "Spinal extensors",
            back,
            0.08 + opposite * 0.84,
            "Brake the opposite bend and help restore upright posture.",
            side,
            sin * Math.cos(turn) < 0 ? "Returning" : "Control",
          );
        } else {
          add(
            "External oblique",
            /External abdominal oblique/i,
            opposite,
            "Turns the trunk toward the opposite side.",
            side,
          );
          add(
            "Internal oblique",
            /Internal abdominal oblique/i,
            same,
            "Turns the chest toward the same side.",
            side,
          );
        }
      }
      if (id === "twist")
        add(
          "Multifidus",
          /Multifidus/i,
          0.25 + 0.12 * Math.abs(sin),
          "Stabilizes the vertebrae during rotation.",
          "",
          "Stabilizing",
        );
    }
  } else {
    p.y = -0.007;
    const lateral = id === "raise",
      reach = id === "reach";
    phase = rising ? "Lifting" : "Controlled return";
    for (const side of sides) {
      const a = p[side];
      const trail = excursion(t, peak + 0.046);
      const lead = excursion(t, peak - .022);
      a.thumb = 0.23 - 0.12 * trail;
      a.fingers = a.fingers.map((f, k) => {
        const close = excursion(t, peak + 0.028 + 0.012 * k);
        return id === "curl" ? f + 0.11 * close : f * (1 - (0.66 - 0.08 * k) * close);
      });
      if (lateral) {
        a.raise = -5 + 83 * lead;
        a.elbow = 8 + 3 * trail;
        a.arm = -3 + 7 * lift;
        a.external = 14 * lift;
        a.turn = 79 + 17 * trail;
        a.wrist = -5 + 4 * trail;
      } else if (reach) {
        a.arm = -3 + 89 * lead;
        a.elbow = 8 + 15 * Math.sin(lift * PI) - 2 * trail;
        a.raise = -5 - 5 * lift;
        a.external = -9 * lift;
        a.turn = 79 + 42 * trail;
        a.wrist = -5 + 3 * trail - 6 * Math.sin(turn) * Math.sin(lift * PI);
      } else {
        a.elbow = 8 + 115 * lift;
        a.arm = -3 + 12 * trail;
        a.raise = -5 + 3 * lift;
        a.turn = 68 - 57 * Math.sin(lead * 1.54);
        a.wrist = -5 + 7 * trail;
      }
    }
    if (lateral || reach) {
      add(
        lateral ? "Middle deltoid" : "Front deltoid",
        lateral ? /Acromial part of deltoid/i : /Clavicular part of deltoid/i,
        0.08 + 0.65 * lift,
        "Raises the arm and controls lowering.",
        "",
        up,
      );
      add(
        "Supraspinatus",
        /Supraspinatus/i,
        0.12 + (lateral ? 0.46 : 0.17) * lift,
        "Helps lift and center the humeral head.",
      );
      add(
        "Other cuff muscles",
        /Infraspinatus|Teres minor|Subscapularis/i,
        0.17 + 0.16 * lift,
        "Center the upper arm at the shoulder.",
        "",
        "Stabilizing",
      );
      add(
        "Serratus anterior",
        /^Serratus anterior$/i,
        0.09 + 0.46 * lift,
        "Helps rotate the shoulder blade upward. Scapular motion is simplified.",
      );
      add(
        "Trapezius",
        /^(Ascending|Descending) part of trapezius$/i,
        0.08 + 0.36 * lift,
        "Upper and lower fibers assist upward rotation.",
      );
      if (reach) {
        add(
          "Upper pectoralis major",
          /Clavicular head of pectoralis major/i,
          0.06 + 0.33 * lift,
          "Assists forward shoulder flexion.",
        );
        add(
          "Triceps",
          /triceps brachii/i,
          0.07 + 0.38 * lift,
          "Straightens and steadies the elbow as the reach finishes.",
        );
        add(
          "Brachialis",
          /^Brachialis$/i,
          0.06 + 0.21 * Math.sin(PI * lift),
          "Bends the elbow as the hand comes in.",
        );
      }
    } else {
      add(
        "Biceps brachii",
        /biceps brachii/i,
        0.1 + 0.78 * Math.sin(1.86 * lift),
        "Raises the forearm and controls its descent.",
        "",
        up,
      );
      add(
        "Brachialis",
        /^Brachialis$/i,
        0.09 + 0.64 * lift,
        "Bends the elbow regardless of palm position.",
        "",
        up,
      );
      add(
        "Brachioradialis",
        /Brachioradialis/i,
        0.12 + 0.36 * lift,
        "Assists elbow flexion.",
        "",
        up,
      );
    }
  }
  if (!ground && !p.Right.planted) {
    if (id === "reach" || id === "raise" || id === "curl") {
      p.z = (id === "reach" ? -0.016 : -0.006) * lift;
      p.bend = (id === "reach" ? -1.8 : -0.7) * lift;
      p.nod = -p.bend;
    }
    p.y = -0.011;
    for (const side of sides)
      plant(
        p,
        side,
        signOf(side) * 0.081,
        0.071,
        -0.036,
        0,
        signOf(side) * 3 * rad,
      );
  }
  return { p, efforts, phase, ground };
}
// The shader indexes a single-channel texture by catalog position. Resolve each
// pattern once and reuse its indices across frames and left/right comparisons.
export function effortMap(items) {
  const targets = new Map();
  return (bytes, efforts) => {
    for (const row of efforts) {
      const key = row.pattern.toString() + row.side;
      if (!targets.has(key))
        targets.set(
          key,
          items.flatMap((a, index) =>
            a.kind === "Muscle" &&
            (!row.side || row.side === a.side) &&
            row.pattern.test(a.name)
              ? [index]
              : [],
          ),
        );
      const value = Math.round(row.value * 255);
      for (const i of targets.get(key)) bytes[i] = Math.max(bytes[i], value);
    }
  };
}
