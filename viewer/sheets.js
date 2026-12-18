import "./sheets.css";

const id = (name) => document.getElementById(name);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const handle = "#handle,#lab-handle";

// Only take a vertical drag at the appropriate edge of the native scroller.
// All changes to the sheet and stage share one position, including re-grabs.
export function setupSheets(atlas) {
  const { body } = document;
  const portrait = matchMedia("(max-width:760px) and (orientation:portrait)");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const stage = id("stage");
  id("right").insertAdjacentHTML(
    "afterbegin",
    '<button id="handle" aria-label="Expand or collapse anatomy details" aria-controls="inspector" aria-expanded="false"><span></span></button>',
  );
  const open = () => body.classList.contains("expanded");
  const mode = () =>
    body.dataset.studio ||
    (body.matches(".detail")
      ? body.matches(".moving")
        ? "motion"
        : "explore"
      : "");
  const enabled = () => portrait.matches && !!mode();
  let track,
    drag,
    frame = 0,
    blockClick = false;

  function announce(flag) {
    for (const button of document.querySelectorAll(handle))
      button.setAttribute("aria-expanded", String(flag));
  }
  function start() {
    if (track) return;
    const style = getComputedStyle(body);
    const height = id("view").getBoundingClientRect().height;
    const gap = parseFloat(style.getPropertyValue("--player-gap")) || 0;
    const max =
      stage.parentNode.getBoundingClientRect().height *
      parseFloat(style.getPropertyValue("--travel"));
    const pos = open() ? max : 0;
    track = {
      pos,
      max,
      height,
      gap,
      origin: open() ? pos + gap : 0,
      target: open(),
      limit: Math.min(45, max * 0.23),
    };
    body.style.setProperty("--view-origin", height + "px");
    paint(pos);
    body.classList.add("sheet-active");
  }
  function paint(pos) {
    track.pos = pos;
    const { height, origin, gap, max } = track;
    const inset = gap * clamp(pos / max, 0, 1);
    body.style.setProperty("--lift", pos + "px");
    stage.style.setProperty(
      "--view-ratio",
      (height + origin - pos - inset) / height,
    );
    stage.style.setProperty("--chrome", clamp((1 - pos / max) * 2, 0, 1));
  }
  function finish(flag) {
    cancelAnimationFrame(frame);
    frame = 0;
    drag = null;
    body.classList.toggle("expanded", flag);
    announce(flag);
    if (!track) return;
    track = null;
    body.classList.remove("sheet-active");
    body.style.removeProperty("--lift");
    body.style.removeProperty("--view-origin");
    for (const key of ["--view-ratio", "--chrome"])
      stage.style.removeProperty(key);
    // Commit the projection and overlays before making the toolbar visible.
    atlas.resize("sheet");
    atlas.draw();
    if (!flag && mode() === "explore" && !reduce.matches && !body.matches(".calm")) {
      for (const el of stage.querySelectorAll("#dock,#wire,#tag,#labels"))
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 135, easing: "ease-out" });
    }
  }
  function settle(flag, speed = 0) {
    cancelAnimationFrame(frame);
    if (
      !enabled() ||
      reduce.matches ||
      body.matches(".calm") ||
      (!track && flag === open())
    ) {
      finish(flag);
      return;
    }
    start();
    track.target = flag;
    announce(flag);
    const { pos, max } = track,
      end = flag ? max : 0;
    const delta = end - pos;
    // Cubic Hermite ease out, bounded initial slope and zero terminal velocity.
    // Keep the settling interval short after a fast flick. Re-grabbing
    // still samples the current lift and its inverse resistance.
    const duration = Math.min(310, 155 + Math.abs(delta) * 0.59) /
      (1 + Math.min(.3, Math.abs(speed) * .14));
    const slope = clamp((speed * duration) / delta || 0, 0.35, 2.95);
    const time = performance.now();
    function step(now) {
      const t = clamp((now - time) / duration, 0, 1);
      if (t === 1 || Math.abs(delta) < 0.25) return finish(flag);
      paint(pos + delta * t * (t * (3 - 2 * t) + slope * (1 - t) ** 2));
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }
  function release(cancelled, now) {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.active) {
      if (track) settle(track.target);
      return;
    }
    const velocity = d.speed * clamp(1 - (now - d.time) / 100, 0, 1);
    const { pos, max } = track;
    const flag = cancelled
      ? d.initial
      : pos + clamp(velocity * 150, -max * 0.67, max * 0.67) >= max / 2;
    settle(flag, cancelled ? 0 : velocity);
  }
  function begin(event, point, pointer = null) {
    blockClick = false;
    if (
      !enabled() ||
      drag ||
      !point ||
      event.target.closest(
        "input,select,textarea,a,summary,label,[contenteditable]",
      )
    )
      return;
    const scroll = event.target.closest("#lab-scroll,#inspector");
    const grip = event.target.closest(handle);
    if (track) cancelAnimationFrame(frame);
    const { clientX: x, clientY: y } = point;
    drag = {
      pointer,
      x,
      y,
      initial: track?.target ?? open(),
      scroll: grip ? null : scroll,
      time: event.timeStamp,
      speed: 0,
    };
  }
  function move(e, p) {
    if (!drag || !p) return;
    const d = drag;
    const dy = d.y - p.clientY;
    if (!d.active) {
      const dx = Math.abs(d.x - p.clientX);
      if (Math.max(dx, Math.abs(dy)) < 3) return;
      const s = d.scroll;
      const native =
        !track &&
        s &&
        ((s.scrollTop > 1 &&
          (dy < 0 || s.scrollTop + s.clientHeight < s.scrollHeight - 1)) ||
          (dy > 0 &&
            open() &&
            s.scrollTop + s.clientHeight < s.scrollHeight - 1));
      if (dx > Math.abs(dy) || native || (d.pointer === null && !e.cancelable))
        return release(true, e.timeStamp);
      start();
      d.active = true;
      const { pos, max, limit } = track;
      const extra = pos - clamp(pos, 0, max);
      d.origin = pos - extra + (2 * extra) / (1 - Math.abs(extra) / limit);
      blockClick = true;
    }
    if (e.cancelable) e.preventDefault();
    const { max, limit, pos } = track;
    const raw = d.origin + dy;
    const bounded = clamp(raw, 0, max);
    const over = raw - bounded;
    const next = bounded + (limit * over) / (2 * limit + Math.abs(over));
    const dt = Math.max(1, e.timeStamp - d.time);
    const weight = dt > 90 ? 1 : 1 - Math.exp(-dt / 32);
    d.speed += (clamp((next - pos) / dt, -3, 3) - d.speed) * weight;
    d.time = e.timeStamp;
    paint(next);
  }
  for (const panel of [id("right"), id("lab")]) {
    // The grip owns its touch stream. Pointer events arrive even before
    // Chrome's scroll threshold. Ignore the matching legacy touch events.
    panel.addEventListener("pointerdown", (e) => {
      const grip = e.target.closest(handle);
      if (!grip || !e.isPrimary || e.button !== 0) return;
      begin(e, e, e.pointerId);
      if (drag?.pointer === e.pointerId && e.isTrusted)
        grip.setPointerCapture(e.pointerId);
    });
    panel.addEventListener("pointermove", (e) => {
      if (drag?.pointer === e.pointerId) move(e, e);
    });
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
      panel.addEventListener(type, (e) => {
        if (drag?.pointer !== e.pointerId) return;
        // A browser can suppress click on the first tap after a flick.
        // Complete finger taps here and consume the compatibility click.
        if (type === "pointerup" && e.pointerType === "touch" && !drag.active) {
          blockClick = true;
          const next = !drag.initial;
          drag = null;
          settle(next);
        } else release(type !== "pointerup", e.timeStamp);
      });

    // The rest of the panel retains native scrolling and touch controls.
    panel.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length > 1) release(true, e.timeStamp);
        else if (!drag) begin(e, e.touches[0]);
      },
      { passive: true },
    );
    panel.addEventListener(
      "touchmove",
      (e) => {
        if (drag?.pointer === null) move(e, e.touches[0]);
      },
      { passive: false },
    );
    panel.addEventListener(
      "touchend",
      (e) => {
        if (blockClick && e.cancelable && e.target.closest(handle)) e.preventDefault();
        if (drag?.pointer !== null) return;
        if (drag.active && e.cancelable) e.preventDefault();
        release(false, e.timeStamp);
      },
      { passive: false },
    );
    panel.addEventListener("touchcancel", (e) => release(true, e.timeStamp));
    panel.addEventListener("keydown", (e) => {
      if (
        !e.target.closest(handle) ||
        !["ArrowDown", "ArrowUp"].includes(e.key)
      )
        return;
      e.preventDefault();
      settle(e.key === "ArrowUp");
    });
    panel.addEventListener("click", (e) => {
      if (!e.target.closest(handle)) return;
      if (!blockClick || !e.detail) settle(!(track?.target ?? open()));
      blockClick = false;
    });
  }
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest("nav button.active, [data-pick-muscle]")) return;
      const action = e.target.closest("[data-act]")?.dataset.act;
      if (!action) return;
      if (["motion", "pose", "actions", "explore"].includes(action)) {
        if (track || open()) finish(false);
      } else if (
        !body.dataset.studio &&
        enabled() &&
        ["Group", "Overview"].includes(action)
      ) {
        id("inspector").scrollTop = 0;
        if (!open() || track) settle(true);
      }
    },
    true,
  );
  function reset() {
    if (track || drag || open()) finish(enabled() && (track?.target ?? open()));
  }
  window.addEventListener(
    "touchstart",
    (e) => {
      if (drag && e.touches.length > 1) release(true, e.timeStamp);
    },
    { passive: true },
  );
  window.addEventListener("resize", reset);
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", reset);
  portrait.addEventListener("change", reset);
  reduce.addEventListener("change", reset);
  let previous = mode();
  new MutationObserver(() => {
    const current = mode();
    if (current !== previous) {
      previous = current;
      finish(false);
    } else if (track && body.matches(".calm") && !drag) finish(track.target);
  }).observe(body, {
    attributes: true,
    attributeFilter: ["data-studio", "class"],
  });
}

