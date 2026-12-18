import { gunzipSync } from "three/examples/jsm/libs/fflate.module.js";
const version = document.querySelector('meta[name="strata-version"]')?.content;
const $ = (id) => document.getElementById(id);
export const phoneBuild = import.meta.env.MODE === "ios" || Boolean(version);
export const packed = !!document.querySelector('meta[name="strata-packing"]');
export async function meshBytes(response) {
  if (!packed) return response.arrayBuffer();
  // Input was verified against the release digest before reaching this point.
  // Native inflate avoids a long main-thread task on slower CPUs.
  if (typeof DecompressionStream==="function" && response.body?.pipeThrough) {
    const stream=response.body.pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).arrayBuffer();
  }
  const bytes = gunzipSync(new Uint8Array(await response.arrayBuffer()));
  return bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
    ? bytes.buffer
    : bytes.slice().buffer;
}
const client = !!document.querySelector('meta[name="strata-client"]');
const checksums = JSON.parse(document.querySelector('meta[name="strata-checksums"]')?.content || "{}");
async function verified(response, digest) {
  if (!response?.ok) throw Error("Missing anatomy data");
  if (!digest || !globalThis.crypto?.subtle) return response;
  const bytes = await response.arrayBuffer();
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  if (!hash.every((byte, i) => byte === parseInt(digest.slice(i * 2, i * 2 + 2), 16)))
    throw Error("Model version mismatch");
  return new Response(bytes);
}
// Overlap local I/O with catalog parsing. Only retain the three guaranteed startup layers.
const opening = new Map();
export function prefetchBase(){
  for(const file of ["Muscles.bin","Skeleton.bin","Veins.bin"]){
    const job = fetch("/"+file).then(r=>r.ok ? r : null,()=>null);
    opening.set(file,job);
  }
}
export async function readAsset(file) {
  if(opening.has(file)){
    const pending=opening.get(file);
    opening.delete(file);
    const loaded=await pending;
    if(loaded)return loaded;
  }
  if (window.strataData) return window.strataData(file);
  const digest = checksums["/" + file];
  const url = client && digest ? "/assets/data/" + digest + "/" + file : "/" + file;
  if (!version) return fetch(url);
  let cache;
  if (!client || navigator.serviceWorker?.controller) {
    try {
      cache = await caches.open(version);
    } catch {}
  }
  let damaged = false;
  if (cache) {
    const hit = await cache.match(url).catch(() => null);
    if (hit) {
      try {
        return await verified(hit, digest);
      } catch {
        damaged = true;
        await cache.delete(url).catch(() => {});
        delete document.body.dataset.offline;
        status("Repairing offline data…");
      }
    }
  }
  try {
    const data = await verified(
      // The page may have preloaded the same corrupt response before deletion.
      // Use a separate network request for repair, then replace the canonical key.
      await fetch(damaged ? url + "?repair=" + version : url, {
        cache: damaged ? "reload" : client ? "default" : "no-cache",
      }),
      digest,
    );
    if (cache) await cache.put(url, data.clone()).catch(() => {});
    if (damaged && document.body.dataset.loaded) await checkSaved().catch(() => {});
    return data;
  } catch (error) {
    if (damaged) status("Reconnect and reload to repair the offline copy.");
    throw error;
  }
}
function status(text) {
  const el = $("saved-state");
  if (el) el.textContent = text;
}
async function checkSaved() {
  if (!navigator.serviceWorker?.controller || replaced) return false;
  const box = await caches.open(version);
  const keys = new Set((await box.keys()).map((req) => new URL(req.url).pathname.split("/").pop()));
  if (
    !keys.has("") ||
    keys.size < Number(document.querySelector('meta[name="strata-files"]')?.content) ||
    Object.keys(checksums).some((k) => !keys.has(k.slice(1)))
  )
    return false;
  if (replaced) return false;
  status("Ready offline");
  document.body.dataset.offline = "ready";
  $("save-atlas").hidden = true;
  return true;
}
let replaced = false,
  saving = false;
export async function prepareOffline(requested = false) {
  if (!version) return;
  if (saving || replaced) return;
  const button = $("save-atlas");
  if (
    (client || document.body.classList.contains("low-data")) &&
    !requested &&
    !navigator.serviceWorker?.controller
  ) {
    status("Online · Save a copy to use the atlas without a connection.");
    button.hidden = false;
    return;
  }
  saving = true;
  button.hidden = true;
  let timer, listener;
  try {
    if (!("serviceWorker" in navigator)) throw Error("No service worker");
    status("Saving Strata for offline use…");
    let installed;
    const activated = new Promise((resolve) => {
      installed = resolve;
    });
    listener = (e) => {
      if (e.data?.repairFailed === version) installed();
      if (e.data?.strataVersion === version) {
        installed();
        checkSaved().catch(() => {});
      }
      if (e.data?.strataVersion && e.data.strataVersion !== version) {
        replaced = true;
        installed();
        delete document.body.dataset.offline;
        status("Update saved. Reopen Strata to use it.");
        const notice = $("notice");
        notice.hidden = false;
        notice.textContent = "Update saved. Reopen Strata to use it.";
        setTimeout(() => {
          notice.hidden = true;
        }, 6500);
      }
    };
    navigator.serviceWorker.addEventListener("message", listener);
    // An active worker can already serve this release while WebKit is still
    // waiting for a network update check to finish.
    const saved = await checkSaved();
    const registration =
      !navigator.serviceWorker.controller || navigator.onLine
        ? navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
        : Promise.resolve();
    if (saved) {
      registration.catch(() => {});
      return;
    }
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(Error("Timed out")), 60000);
    });
    await Promise.race([registration, timeout]);
    await Promise.race([navigator.serviceWorker.ready, activated, timeout]);
    if (replaced) return;
    const cache = await caches.open(version);
    // WebKit can serve the new HTML while ready still refers to the old worker.
    if (!(await cache.match("/"))) {
      navigator.serviceWorker.controller?.postMessage({
        repairRelease: version,
      });
      await Promise.race([activated, timeout]);
    }
    if (replaced) return;
    if (!navigator.serviceWorker.controller) await Promise.race([activated, timeout]);
    if (!(await checkSaved()) && !replaced) {
      navigator.serviceWorker.controller?.postMessage({
        repairRelease: version,
      });
      await Promise.race([activated, timeout]);
      if (!(await checkSaved())) throw Error("Incomplete offline copy");
    }
  } catch {
    if (!replaced) {
      status("Online only · Check your connection and available storage, then retry.");
      button.hidden = false;
      if (listener) navigator.serviceWorker.removeEventListener("message", listener);
    }
  } finally {
    saving = false;
    clearTimeout(timer);
  }
}
function installWebControls() {
  $("help")
    .querySelector(".guide-start")
    .insertAdjacentHTML(
      "afterend",
      '<h3>Offline access</h3><p id="saved-state" role="status">Loading anatomy…</p><details><summary>Install on iPhone and use HD</summary><p>In Safari, choose Share → Add to Home Screen. Open the new icon while connected and check this guide for “Ready offline”.</p><p>After saving the compact atlas, select structures while online to cache up to 64 additional HD surfaces on this device. Updates or storage limits can clear them.</p></details>',
    );
  $("saved-state").insertAdjacentHTML(
    "afterend",
    `<button id="save-atlas" hidden>Save offline · ${document.querySelector('meta[name="strata-mb"]').content} MB</button>`,
  );
  $("save-atlas").onclick = () => prepareOffline(true);
}
export function setupPhone() {
  if (!phoneBuild) return;
  if (version) installWebControls();
  $("left").insertAdjacentHTML(
    "beforebegin",
    '<button id="shade" data-act="menu" aria-label="Close anatomy menu"></button>',
  );
  $("left").insertAdjacentHTML("afterbegin", '<button id="done" data-act="menu">Done</button>');

}
