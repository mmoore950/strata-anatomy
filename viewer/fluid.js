const node = (name) => document.getElementById(name);
const media = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
const ease = "cubic-bezier(.2,.82,.24,1)";
const running = new Map();
const quiet = () => media.matches || document.body.classList.contains("calm");

// Animate only the incoming UI, never the canvas, camera or playback clock.
// A new destination supersedes an unfinished entrance immediately.
function enter(el, x = 0, y = 0, duration = 220) {
  if (!el?.animate || quiet() || el.hidden) return;
  running.get(el)?.cancel();
  const anim = el.animate(
    [
      { translate: x + "px " + y + "px", opacity: 0.46 },
      { translate: "0 0", opacity: 1 },
    ],
    { duration, easing: ease },
  );
  running.set(el, anim);
  anim.onfinish = anim.oncancel = () => {
    if (running.get(el) === anim) running.delete(el);
  };
}

export function revealPage(direction = 1) {
  enter(node("study-scroll"), direction * 34, 0, 235);
}

// The active pill moves behind stationary tap targets. The Study buttons are
// recreated on navigation, so measure both tabs in the new layout.
export function movePill(active, previous) {
  if (!active || !previous || previous === active || quiet()) return;
  active.style.setProperty("--pill-travel", previous.offsetLeft - active.offsetLeft + "px");
  active.style.setProperty("--pill-width", previous.offsetWidth / (active.offsetWidth || 1));
  active.classList.add("glide");
}

export function setupFluidUI(api) {
  const { body } = document;
  const nav = document.querySelector("header nav");
  const left = node("left");
  const inspector = node("inspector");
  const lab = node("lab");
  const compact = matchMedia("(max-width:760px)");
  const labels = [...nav.querySelectorAll("button")];
  let mode = nav.querySelector(".active"),
    selection = body.dataset.selection;
  let browsing = "",
    appearance = false;
  let changed = false;
  api.studySelection = () => {
    if (!changed || body.dataset.studio || body.dataset.lesson || body.classList.contains("moving"))
      return [];
    const keys = new Set((body.dataset.selection || "").split("|"));
    return api.items.filter((part) => keys.has(part.id));
  };
  function stop() {
    if (quiet()) for (const a of running.values()) a.cancel();
  }
  media.addEventListener?.("change", stop);

  function drawMode(next) {
    const previous = mode;
    mode = next;
    for (const b of labels) {
      if (!b.hasAttribute("aria-haspopup")) b.setAttribute("aria-pressed", String(b === next));
      if (b !== next) b.classList.remove("glide");
    }
    if (!previous || previous === next) return;
    movePill(next, previous);
    const studio = !!body.dataset.studio;
    const direction = labels.indexOf(next) > labels.indexOf(previous) ? 1 : -1;
    const panel = studio ? lab : node("right");
    if (compact.matches) enter(studio ? node("lab-scroll") : inspector.querySelector("section"), 0, 12, 195);
    else {
      enter(panel, direction * 30, 0, 245);
      enter(studio ? node("routine") : left, -direction * 22, 0, 245);
    }
    enter(node(studio ? "transport" : "dock"), 0, 14, 205);
  }
  drawMode(mode);
  nav.setAttribute("aria-label", "Anatomy modes");
  node("mobile-menu").setAttribute("aria-controls", "left");
  node("mobile-menu").setAttribute("aria-expanded", String(body.classList.contains("menu")));
  const observe = new MutationObserver((records) => {
    const newMode = nav.querySelector(".active");
    const switching = newMode && newMode !== mode;
    const newSelection = body.dataset.selection;
    const changedSelection = newSelection !== selection;
    const menu = body.classList.contains("menu");
    const nextLook = !!lab.querySelector('[data-studio="appearance"].active');
    if (switching) drawMode(newMode);
    const study = node("open-studies");
    if (study.dataset.returnPart && study.dataset.returnPart !== body.dataset.activity) {
      delete study.dataset.returnPart;
      study.textContent = "Study";
    }
    if (changedSelection) {
      changed = true;
      selection = newSelection;
    }
    if (records.some((r) => r.target === body && r.attributeName === "class")) {
      stop();
      node("mobile-menu").setAttribute("aria-expanded", String(menu));
    }
    if (!switching && !body.dataset.studio && !body.dataset.lesson) {
      if (changedSelection && newSelection) {
        if (compact.matches) enter(inspector.querySelector(".identity, .now-playing"), 0, 5, 165);
        else enter(inspector, 18, 0);
      } else if (records.some((r) => r.target === inspector && r.removedNodes[0]?.nodeName === "SECTION")) {
        enter(
          inspector.querySelector("section"),
          inspector.querySelector('[data-act="Group"].chosen') ? 24 : -24,
        );
      }
    }
    if (
      !switching &&
      body.dataset.studio &&
      (nextLook !== appearance ||
        records.some((r) => r.attributeName === "data-activity" && r.oldValue !== body.dataset.activity))
    ) {
      enter(node("lab-scroll"), nextLook ? 26 : -26);
    }
    appearance = nextLook;
    if (records.some((r) => r.target === node("browse"))) {
      const head = node("browse").querySelector(".back")?.textContent || "";
      if (head !== browsing && (menu || matchMedia("(min-width:1041px)").matches))
        enter(node(head ? "browse" : "systems"), head ? 28 : -28);
      browsing = head;
    }
  });
  observe.observe(body, {
    attributes: true,
    attributeOldValue: true,
    attributeFilter: ["class", "data-selection", "data-studio", "data-activity"],
  });
  observe.observe(nav, { subtree: true, attributes: true, attributeFilter: ["class"] });
  for (const el of [inspector, lab, node("browse")]) observe.observe(el, { childList: true });
}
