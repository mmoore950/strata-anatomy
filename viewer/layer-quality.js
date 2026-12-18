import { meshBytes } from "./mobile.js";
import { transformGeometry } from "./geometry-codec.js";

// Keep one network/decode task in flight. Swaps happen only once an entire layer
// has been decoded successfully. Picking and transparent overlays use the same swap.
export function layerQuality({ items, packs, swap, decode, merged, refresh, notify }) {
  const installed = new Map(),
    failed = new Set(),
    rows = new Map();
  for (const a of items) {
    if (!rows.has(a.system)) rows.set(a.system, []);
    rows.get(a.system).push(a);
  }
  const available = !!packs;
  const enabled = () =>
    available &&
    document.body.classList.contains("full-mesh") &&
    !document.body.classList.contains("low-data");
  let visible = new Set(),
    pending,
    delay;
  const needed = (k) => enabled() && visible.has(k);
  function status() {
    const waiting = enabled() && [...visible].some((k) => !installed.has(k) && !failed.has(k));
    const state = !enabled()
      ? "standard"
      : !visible.size
        ? "idle"
        : waiting
          ? "loading"
          : failed.size
            ? "partial"
            : "ready";
    document.body.dataset.resolution = state;
    document.body.dataset.fullLayers = [...installed.keys()].join(" ");
    const node = document.getElementById("resolution-status");
    if (node) {
      const mb = [...visible].reduce((n, k) => n + packs[k][1], 0) / 1e6;
      node.textContent = !visible.size
        ? "Applies to Explore and Muscle demo. Pose and Activities have a separate movement model."
        : !enabled()
          ? "Original surfaces for the visible layers add up to " +
            mb.toFixed(1) +
            " MB. Uses more memory. Replaces low data mode."
          : state === "ready"
            ? "All visible layers use original geometry."
            : state === "partial"
              ? "Some originals are unavailable. The lighter models remain usable. Reconnect or toggle to retry."
              : "Loading original geometry · " + installed.size + " of " + visible.size + " layers";
    }
    return state;
  }
  const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
  async function upgrade(k, signal) {
    const [id, length] = packs[k];
    const response = await fetch("/assets/hd/" + id + ".bin", { signal });
    if (!response.ok || response.status === 204) throw Error("No original model");
    const bytes = await response.arrayBuffer();
    if (length !== bytes.byteLength) throw Error("Incomplete original");
    if (globalThis.crypto?.subtle) {
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      if (!hash.slice(0, 9).every((v, i) => v === parseInt(id.slice(2 * i, 2 * i + 2), 16)))
        throw Error("Original does not match release");
    }
    if (signal.aborted) return;
    const original = rows.get(k);
    let offset = 0;
    const layout = original.map((a) => {
      const n = a.detail?.[1] ?? a.n,
        count = a.detail?.[2] ?? a.count,
        off = offset;
      offset = (offset + n * 8 + count * (n > 65535 ? 4 : 2) + 3) & ~3;
      return { n, count, off };
    });
    const raw = await meshBytes(new Response(bytes));
    if (signal.aborted) return;
    if (raw.byteLength !== offset) throw Error("Original layout mismatch");
    const buf = transformGeometry(new Uint8Array(raw), layout).buffer;
    const prepared = [];
    let started = performance.now();
    for (let i = 0; i < original.length; i++) {
      if (signal.aborted) return;
      const a = original[i],
        { off, n, count } = layout[i];
      const geo = decode(a, buf, off, n, count);
      geo.userData = {};
      prepared.push({ a, geo, n, count });
      if (performance.now() - started > 10) {
        await nextFrame();
        started = performance.now();
      }
    }
    if (signal.aborted || !needed(k)) return;
    // First unwind any temporary focus upgrade, then retain only the compact originals.
    installed.set(k, { prepared });
    refresh();
    for (const entry of prepared) {
      entry.base = entry.a.mesh.geometry;
      swap(entry.a, entry.geo);
    }
    if (k !== "Tendons" && (original.length > 75 || k === "Skeleton")) {
      installed.get(k).remove = merged.add(prepared.map(({ a, n, count }) => ({ ...a, n, count })));
    }
    refresh();
  }
  async function run() {
    if (pending || !enabled()) return;
    const k = [...visible].find(
      (k) => !installed.has(k) && !failed.has(k) && rows.get(k).every((a) => a.mesh),
    );
    if (!k) {
      status();
      return;
    }
    const controller = new AbortController();
    pending = { k, controller };
    try {
      await upgrade(k, controller.signal);
    } catch (e) {
      if (!controller.signal.aborted && needed(k)) {
        failed.add(k);
        notify("Using the lighter model. Original geometry unavailable.");
      }
    } finally {
      pending = null;
      if (status() === "ready" && visible.size) notify("Full detail · All visible layers ready");
      if (enabled() && visible.size) delay = setTimeout(run, 65);
    }
  }
  function update(list) {
    visible = new Set(list.map((a) => a.system).filter((k) => packs?.[k]));
    clearTimeout(delay);
    if (pending && !needed(pending.k)) pending.controller.abort();
    for (const k of failed) if (!needed(k)) failed.delete(k);
    for (const [k, entry] of installed)
      if (!needed(k)) {
        entry.remove?.();
        for (const { a, geo, base } of entry.prepared) {
          swap(a, base);
          geo.dispose();
        }
        installed.delete(k);
      }
    status();
    if (enabled() && !pending) delay = setTimeout(run, 240);
  }
  window.addEventListener("online", () => {
    if (failed.size) {
      failed.clear();
      status();
      run();
    }
  });
  return { available, enabled, update, status, has: (k) => installed.has(k) };
}
