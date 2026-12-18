import { systems, referenceBody, level } from "./systems.js";
import { byId, resolveAction } from "./actions.js";
import { zones, zone, pathMember } from "./nerves.js";
import { motions } from "./motion.js";

const ok = (condition) => {
  if (!condition)
    throw Error("This link is incomplete or from an incompatible atlas.");
};
const num = (x, min, max) => Number.isFinite(x) && x >= min && x <= max;
const round = (n) => Math.round(n * 1e5) / 1e5;
export function makeViews(api) {
  const { items, atlas, lab } = api;
  // Bind compact, ordered IDs to this specific structure and layer catalog.
  let hash = 2166136261;
  for (const str of [...systems, ...items.map((a) => a.id)])
    for (const ch of str + "|")
      hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  const edition = (hash >>> 0).toString(36);
  function capture(cut) {
    if (lab.mode === "pose")
      throw Error(
        "Pin this pose for comparison. Saved views support Explore, Muscle demo and Activities.",
      );
    const act = lab.capture();
    if (act) return { v: edition, action: act.id, t: round(act.time) };
    const { data: s, overlay: o, camera: c } = api.snapshot();
    const origin = s.context;
    return {
      ...(s.iso.length && origin ? {r: [
        systems.map(k => origin.levels[k] || 0), origin.hidden,
        [origin.overlay.on, origin.overlay.zone, origin.overlay.side, origin.overlay.opacity],
      ]} : {}),
      v: edition,
      l: systems.map((k) => s.levels[k] || 0),
      h: s.hidden,
      i: s.iso,
      p: s.selected,
      g: s.group || "",
      n: [o.on, o.zone, o.side, o.opacity],
      c: [...c[0], ...c[1], c[2]].map(round),
      m: api.motion(),
      cut: cut || null,
    };
  }
  // Build 8 has two retired layers and 69 contiguous retired catalog rows.
  // Translate on read, preserving the original saved record for older clients.
  function migrate(x) {
    if (!["19q1e82","10vuffc"].includes(x?.v)) return x;
    if(x.action)return {...x,v:edition};
    ok(Array.isArray(x.l) && x.l.length===(x.v==="10vuffc"?27:29));
    const l=x.l.slice(0,systems.length);
    if(!x.l.slice(systems.length).some(Boolean))return {...x,v:edition,l,...(x.r?{r:[x.r[0].slice(0,systems.length),x.r[1],x.r[2]]}:{})};
    ok(!l.some(Boolean));
    l[systems.indexOf("Female")]=100;
    return {v:edition,l,p:[],h:[],i:[],n:[false,"all","",50],c:[0,.8,3,0,.8,0,1],g:"",retiredLayers:true};
  }
  function check(x) {
    x = migrate(x);
    ok(x && x.v === edition);
    if (x.action) {
      ok(
        typeof x.action === "string" &&
          Object.hasOwn(byId, resolveAction(x.action)) &&
          num(x.t, 0, 1),
      );
      return { ...x, action: resolveAction(x.action) };
    }
    const { l, h, i, p, n, c, g, m, cut } = x;
    ok(
      Array.isArray(l) &&
        l.length === systems.length &&
        l.every((v) => num(v, 0, 100)) &&
        l.some(Boolean),
    );
    const levels = Object.fromEntries(systems.map((k, j) => [k, l[j]]));
    const body = referenceBody(systems.find((k) => levels[k]));
    ok(
      !systems.some((k) => levels[k] && referenceBody(k) !== body) &&
        !(levels.Hepatic && levels.Digestive),
    );
    for (const a of [h, i, p])
      ok(
        Array.isArray(a) &&
          a.length <= items.length &&
          new Set(a).size === a.length &&
          a.every(
            (j) =>
              Number.isInteger(j) &&
              items[j] &&
              referenceBody(items[j].system) === body,
          ),
      );
    ok(
      Array.isArray(n) &&
        n.length === 4 &&
        typeof n[0] === "boolean" &&
        typeof n[1] === "string" &&
        Object.hasOwn(zones, n[1]) &&
        ["", "Left", "Right"].includes(n[2]) &&
        num(n[3], 0, 100),
    );
    if (x.r !== undefined) {
      ok(i.length && Array.isArray(x.r) && x.r.length === 3);
      const [prior, hidden, overlay] = x.r;
      check({ v: edition, l: prior, h: hidden, n: overlay, c, i: [], p: [], g: "" });
      ok(referenceBody(systems.find((k,j) => prior[j])) === body);
    }
    const hidden = new Set(h),
      iso = new Set(i);
    ok(
      typeof g === "string" &&
        (!g || items.some((a) => a.group === g || a.extra?.includes(g))),
    );
    ok(
      p.every(
        (j) =>
          !hidden.has(j) &&
          (((!iso.size || iso.has(j)) && level(items[j], levels)) ||
            (n[0] && pathMember(items[j]) && (n[1] === "all" || zone(items[j]) === n[1]) &&
              (!n[2] || !items[j].side || n[2] === items[j].side))),
      ),
    );
    ok(!i.length || i.some((j) => !hidden.has(j) && level(items[j], levels)));
    ok(
      Array.isArray(c) &&
        c.length === 7 &&
        c.every((v) => num(v, -400, 400)) &&
        num(c[6], 0.35, 340) &&
        num(Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]), 0.1, 25),
    );
    if (m)
      ok(
        Number.isInteger(m.move) &&
          m.move >= -1 &&
          m.move < motions.length &&
          ["Right", "Left"].includes(m.side) &&
          num(m.progress, 0, 1) &&
          typeof m.wholeBody === "boolean",
      );
    if (cut)
      ok(
        Array.isArray(cut) &&
          cut.length === 3 &&
          [0, 1, 2].includes(cut[0]) &&
          num(cut[1], 0, 100) &&
          [1, -1].includes(cut[2]),
      );
    return x;
  }
  function restore(x) {
    x = check(x);
    const { l, h, i, p, n, c, m, g } = x;
    api.restore(
      {
        levels: Object.fromEntries(systems.map((k, j) => [k, l[j]])),
        ...(x.r ? { context: {
          levels: Object.fromEntries(systems.map((k,j) => [k, x.r[0][j]])),
          hidden: x.r[1].slice(),
          overlay: { on:x.r[2][0], zone:x.r[2][1], side:x.r[2][2], opacity:x.r[2][3] },
        }} : {}),
        hidden: h.slice(),
        iso: i.slice(),
        selected: p.slice(),
        group: g,
      },
      [c.slice(0, 3), c.slice(3, 6), c[6]],
      { on: n[0], zone: n[1], side: n[2], opacity: n[3] },
    );
    if (m) api.playMotion(m);
  }
  return { capture, check, restore };
}
export function shareUrl(type, value) {
  const u = new URL(location.href);
  u.search = "";
  u.hash = type + "=" + btoa(encodeURIComponent(JSON.stringify(value)));
  if (u.href.length > 24000)
    throw Error(
      "This selection is too large for a link. Save the view locally.",
    );
  return u.href;
}
export function parseLink() {
  const m = location.hash.match(/^#(view|set)=([\s\S]*)$/);
  if (!m) return;
  if (m[2].length > 24000) throw Error("Link is too long");
  return [m[1], JSON.parse(decodeURIComponent(atob(m[2])))];
}
