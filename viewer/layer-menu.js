import { library, systems, referenceBody } from "./systems.js";
const $ = (id) => document.getElementById(id);

export function layerMenu({ state, toggle, browse }) {
  const sheet = $("system-sheet"),
    more = $("more-layers"),
    core = $("core-layers"),
    filters = $("nerve-panel");
  function switches(container, keys) {
    container.replaceChildren(
      ...keys.map((k) => {
        const button = document.createElement("button"),
          name = document.createElement("span"),
          dot = document.createElement("i"),
          track = document.createElement("span");
        const [, color] = library[k];
        const label = library[k][0].replace(/^Female · /, "");
        button.type = "button";
        button.dataset.quickLayer = k;
        button.setAttribute("role", "switch");
        button.setAttribute("aria-label", label);
        dot.style.background = color;
        name.textContent = label;
        if (k === "Nerves") {
          const desc = document.createElement("small");
          desc.textContent =
            k === "Nerves"
              ? "At anatomical depth"
              : "Upper spinal cord and cranial nerves";
          name.append(desc);
        }
        track.className = "track";
        button.append(dot, name, track);
        return button;
      }),
    );
  }
  function sync() {
    const { levels } = state();
    for (const button of sheet.querySelectorAll("[data-quick-layer]")) {
      const k = button.dataset.quickLayer;
      button.setAttribute("aria-checked", String(!!levels[k]));
      button.title = (levels[k] ? "Hide " : "Show ") + library[k][0];
    }
  }
  function open(filtersOpen = false) {
    const { body, mode } = state();
    const local = mode === "demo",
      studio = mode === "studio";
    const primary = body === "female"
        ? ["Female"]
        : ["Muscles", "Skeleton", "Nerves"];
    const keys = studio ? [] : local ? primary.slice(0, 2) : primary;
    $("system-hint").textContent = studio
      ? "The gold nerve overlay traces selected routes through visible tissues. Settings here apply until you exit Movement."
      : local
        ? "Show layers in this demo. Choose Full body for more context."
        : body === "female"
            ? "The pelvic study is a separate model."
            : "Combine layers here. Browse individual parts or adjust opacity in the full list.";
    $("open-brain").hidden=!!mode||body!=="body";
    switches(core, keys);
    switches(
      more,
      mode
        ? []
        : systems.filter((k) => referenceBody(k) === body && !keys.includes(k)),
    );
    $("gold-controls").hidden = body !== "body" && !studio;
    $("system-browse").textContent = mode
      ? "Open systems in Explore"
      : "Find parts, systems and models";
    filters.hidden = !filtersOpen;
    $("nerve-options").setAttribute("aria-expanded", String(filtersOpen));
    sync();
    sheet.classList.toggle("paths-only",filtersOpen && !mode);
    $("systems-title").textContent = studio ? "Gold nerve overlay" : filtersOpen && !mode ? "Nerve overlay & taps" : "Body systems";

    $("nerve-close").textContent = filtersOpen && !mode ? "Back to Systems" : "Done";
    sheet.showModal();
    sheet.querySelector(".popup-scroll").scrollTop = 0;
    if (filtersOpen) showFilters();
  }
  function showFilters() {
    $("nerve-options").scrollIntoView({ block: "start" });
  }
  $("open-systems").onclick = () => open();
  $("nerve-close").onclick = () => sheet.close();
  $("nerve-options").onclick = () => {
    filters.hidden = !filters.hidden;
    $("nerve-options").setAttribute("aria-expanded", String(!filters.hidden));
    if (!filters.hidden) showFilters();
  };
  sheet.onclick = (e) => {
    const b = e.target.closest("[data-quick-layer]");
    if (!b) return;
    const k = b.dataset.quickLayer;
    const prev = state().levels[k];
    toggle(k);
    sync();
    if (prev !== state().levels[k]) sheet.querySelector(".layer-warning")?.remove();
  };
  $("system-browse").onclick = () => {
    sheet.close();
    browse();
  };
  for (const d of [sheet, $("pick-part")]) {
    // A tap opens the chooser on pointerup. Its synthetic click can land
    // on the new backdrop or on a choice. Require a fresh press inside.
    let pressed = false;
    d.addEventListener(
      "pointerdown",
      () => {
        pressed = true;
      },
      true,
    );
    d.addEventListener(
      "click",
      (e) => {
        if (e.detail && !pressed) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
        pressed = false;
      },
      true,
    );
    d.addEventListener("close", () => {
      pressed = false;
    });
    d.addEventListener("click", (e) => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    });
  }
  return open;
}

export function choosePart(hits, tool, select) {
  const dialog = $("pick-part"),
    list = $("pick-items");
  $("pick-title").textContent =
    tool === "hide"
      ? "Hide which part?"
      : tool === "isolate"
        ? "Isolate which part?"
        : "Select a part";
  $("pick-cancel").onclick = () => dialog.close();
  list.replaceChildren(
    ...hits.map(({ item, path, near }) => {
      const b = document.createElement("button"),
        dot = document.createElement("i"),
        text = document.createElement("span"),
        detail = document.createElement("small");
      dot.style.background = path ? "#ffcc58" : library[item.system][1];
      text.textContent = item.name;
      detail.textContent = [
        item.side,
        library[item.system][0],
        path ? "Gold path" : "",
        near ? "Nearby" : "",
      ]
        .filter(Boolean)
        .join(" · ");
      text.append(detail);
      b.append(dot, text);
      b.onclick = () => {
        dialog.close();
        select(item);
      };
      return b;
    }),
  );
  dialog.showModal();
  list.scrollTop = 0;
  dialog.onkeydown = (e) => {
    if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault();
    const buttons = [...list.children],
      i = buttons.indexOf(document.activeElement);
    buttons[
      (i < 0
        ? e.key === "ArrowDown"
          ? 0
          : buttons.length - 1
        : i + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) %
        buttons.length
    ].focus();
  };
}
