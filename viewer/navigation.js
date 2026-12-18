import {speedMenu} from "./drag.js";
import { termsFor } from "./systems.js";
import "./navigation.css";
import { resolveMotion, motions } from "./motion.js";

const node = (id) => document.getElementById(id);
export function setupNavigation() {
  const more = node("more-tools"),
    tools = node("extra-tools");
  tools.append(speedMenu());
  const anchor=document.querySelector("header nav");
  function align(){
    const rect=anchor.firstElementChild.getBoundingClientRect(),last=anchor.lastElementChild.getBoundingClientRect();
    if(!rect.width)return;
    const css=document.documentElement.style;
    css.setProperty("--tab-type",getComputedStyle(anchor.firstElementChild).fontSize);
    css.setProperty("--tabs-x",rect.left+"px");
    css.setProperty("--tabs-y",rect.top+"px");
    css.setProperty("--tabs-w",(last.right-rect.left)+"px");
    css.setProperty("--tabs-cols",[...anchor.children].map(el=>el.getBoundingClientRect().width+"px").join(" "));
  }
  new ResizeObserver(align).observe(anchor);
  new MutationObserver(align).observe(document.body,{attributes:true,attributeFilter:["class"]});
  window.addEventListener("resize",align);align();
  const buttons = [...document.querySelectorAll("header nav button")];
  const movement = node("movement"),
    menu = node("movement-menu");
  // Native modal dialogs make the page header inert. Mount a matching
  // switcher inside the active dialog, with no duplicate command IDs.
  function reflect(){
    const current=!menu.hidden||document.body.hasAttribute("data-studio-loading")?2:document.body.dataset.lesson?3:
      document.body.dataset.studio||document.body.dataset.motion?2:0;
    buttons.forEach((b,i)=>{
      if(i===current)b.setAttribute("aria-current","page");
      else b.removeAttribute("aria-current");
      b.classList.toggle("active",i===current);
      if(i===0)b.setAttribute("aria-pressed",String(i===current));
    });
  }
  const state=new MutationObserver(reflect);
  state.observe(document.body,{attributes:true,attributeFilter:["data-studio","data-studio-loading","data-motion","data-lesson"]});
  state.observe(menu,{attributes:true,attributeFilter:["hidden"]});
  state.observe(buttons[0],{attributes:true,attributeFilter:["class"]});
  reflect();
  const hide = () => {
    menu.hidden = true;
    movement.setAttribute("aria-expanded", "false");
  };
  const sync = () => {
    const selected = menu.querySelector(".active");
    reflect();
    movement.setAttribute(
      "aria-label",
      selected
        ? "Movement · " + selected.querySelector("b").textContent
        : "Movement",
    );
    for (const b of menu.children)
      b.setAttribute("aria-pressed", String(b === selected));
  };
  new MutationObserver(sync).observe(menu, {
    subtree: true,
    attributes: true,
    attributeFilter: ["class"],
  });
  sync();
  movement.onclick = () => {
    if (!menu.hidden) return hide();
    menu.hidden = false;
    movement.setAttribute("aria-expanded", "true");
    (menu.querySelector(".active") || menu.firstElementChild).focus({
      preventScroll: true,
    });
  };
  menu.addEventListener("click", (e) => {
    if (e.target.closest("button")) {
      hide();
      movement.focus({ preventScroll: true });
    }
  });
  for (const type of ["focusin", "pointerdown"])
    document.addEventListener(type, (e) => {
      // Keep Movement current until the next tab actually opens, even on a long press.
      if (!menu.hidden && !e.target.closest("header nav,#movement-menu")) hide();
    });
  document.querySelector("header nav").addEventListener("click",e=>{
    if(e.target.closest("button:not(#movement)")&&!menu.hidden)hide();
  });
  document.addEventListener(
    "keydown",
    (e) => {
      if (menu.hidden || e.key !== "Escape") return;
      e.stopPropagation();
      e.preventDefault();
      hide();
      movement.focus();
    },
    true,
  );
  const opened = () => more.getAttribute("aria-expanded") === "true";
  const close = (restore = false) => {
    if (!opened()) return;
    more.setAttribute("aria-expanded", "false");
    if (restore) more.focus({ preventScroll: true });
  };
  more.onclick = () => more.setAttribute("aria-expanded", String(!opened()));
  tools.addEventListener("click", (e) => {
    if (e.target.closest("button")) close(true);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".commands")) close();
  });
  document.addEventListener("focusin", (e) => {
    if (!e.target.closest(".commands")) close();
  });
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && opened()) {
        e.preventDefault();
        e.stopPropagation();
        close(true);
        return;
      }
      const index = buttons.indexOf(e.target);
      if (index < 0 || e.altKey || e.metaKey || e.ctrlKey) return;
      const next = {
        ArrowRight: index + 1,
        ArrowLeft: index - 1,
        Home: 0,
        End: buttons.length - 1,
      }[e.key];
      if (next != null) {
        e.preventDefault();
        buttons[(next + buttons.length) % buttons.length].focus();
      }
    },
    true,
  );
  matchMedia("(max-width:599px)").addEventListener("change", () => close());

}

// Keep the current selection and camera intact until the visitor chooses a demo.
const starters = [
  "Biceps brachii",
  "Rectus femoris",
  "Deltoid",
  "Gluteus maximus",
  "Tibialis anterior",
  "Gastrocnemius",
  "Rectus abdominis",
  "Sternocleidomastoid",
  "Temporalis",
];
export function chooseMuscle(items, current, lastSide, peers, select) {
  const dialog = node("demo-picker"),
    field = node("find-demo"),
    list = node("demo-results");
  const side = current?.side || lastSide || "Right";
  const names = new Set();
  const muscles = items.filter(
    (a) => a.kind === "Muscle" && a.system === "Muscles",
  );
  const name = (a) => a.whole || a.name;
  const examples = muscles
    .filter(
      (a) =>
        starters.includes(name(a)) &&
        a.side === side &&
        !names.has(name(a)) &&
        names.add(name(a)),
    )
    .sort(
      (a, b) =>
        Number(b.region === current?.region) -
          Number(a.region === current?.region) ||
        starters.indexOf(name(a)) - starters.indexOf(name(b)),
    );
  node("demo-hint").textContent =
    (current ? current.name + " isn’t a muscle. " : "") +
    "Choose a muscle to see its movement or activation.";
  const draw = () => {
    const query = field.value.trim().toLowerCase();
    const terms = query.split(/\s+/);
    const preferred = {
      quad: /^vastus |^rectus femoris/i,
      quads: /^vastus |^rectus femoris/i,
      abs: /^rectus abdominis/i,
      glutes: /^gluteus /i,
      hamstrings: /^(biceps femoris|semitendinosus|semimembranosus)/i,
    };
    const rank = (a) =>
      terms.some(
        (t) => Object.hasOwn(preferred, t) && preferred[t].test(name(a)),
      )
        ? 2
        : Number(name(a).toLowerCase().startsWith(query));
    const rows = query
      ? muscles
          .filter((a) => terms.every((t) => termsFor(a).includes(t)))
          .sort(
            (a, b) =>
              rank(b) - rank(a) ||
              Number(b.side === side) - Number(a.side === side),
          )
      : examples;
    const shown = rows.slice(0, 30);
    node("demo-count").textContent = !query
      ? "Try a demo"
      : !rows.length
        ? "No matches. Try another name or area."
        : rows.length > shown.length
          ? "First 30 matches · type more to narrow the list"
          : rows.length + " match" + (rows.length === 1 ? "" : "es");
    list.replaceChildren(
      ...shown.map((a) => {
        const btn = document.createElement("button"),
          title = document.createElement("b"),
          hint = document.createElement("span");
        const move = resolveMotion(query ? [a] : peers(a));
        title.textContent = query ? a.name : name(a);
        hint.textContent = [
          a.side,
          move >= 0 && move != null ? motions[move][0] : "Activation study",
        ]
          .filter(Boolean)
          .join(" · ");
        btn.append(title, hint);
        btn.onclick = () => {
          dialog.dataset.switching="true";dialog.close();
          select(a, !query);
        };
        return btn;
      }),
    );
    list.scrollTop = 0;
  };
  field.value = "";
  field.oninput = draw;
  field.onkeydown = (e) => {
    if (e.key === "ArrowDown" && !e.isComposing) {
      e.preventDefault();
      list.firstElementChild?.focus();
    }
  };
  node("cancel-demo").onclick = () => dialog.close();
  dialog.onclose = () => {
    if (dialog.open) return;
    field.oninput = field.onkeydown = null;
    list.replaceChildren();
  };
  draw();
  dialog.showModal();
  dialog.scrollTop = 0;
  if (!matchMedia("(pointer:coarse)").matches) field.focus();
}

export function mountSwitch(dialog,current){
  const head=dialog.querySelector(current===3?".study-head":".im-head");
  const row=document.createElement("nav");
  row.className="primary-switch";
  row.setAttribute("aria-label","Anatomy modes");
  const targets=[document.querySelector("header nav [data-act=explore]"),node("open-imaging"),node("movement"),node("open-studies")];
  targets.forEach((target,i)=>{
    const b=document.createElement("button");
    b.type="button";
    b.textContent=i===3?"Study":target.textContent;
    if(i===current)b.setAttribute("aria-current","page");
    b.onclick=()=>{
      if(i===current)return;
      dialog.dataset.switching="true";dialog.close();
      if(node("studies").open)node("studies").close();
      targets[i].focus({preventScroll:true});
      targets[i].click();
    };
    row.append(b);
  });
  row.onkeydown=e=>{
    const i=[...row.children].indexOf(e.target);
    const next={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key];
    if(next!=null){e.preventDefault();row.children[next].focus();}
  };
  const close=head.querySelector(current===3?"[data-study=close]":"#im-close");
  close.textContent="×";close.setAttribute("aria-label",current===3?"Close Study":"Close Imaging and return");
  if(current===1){
    const bar=document.createElement("div");bar.className="image-nav";bar.append(row,close);head.prepend(bar);
  }else head.prepend(row);
  if(!dialog.dataset.dismissReady){
    dialog.dataset.dismissReady="true";
    const outside=e=>{
      const r=dialog.getBoundingClientRect();
      return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
    };
    let start;
    dialog.addEventListener("pointerdown",e=>{start=outside(e)?[e.clientX,e.clientY]:null});
    dialog.addEventListener("pointercancel",()=>start=null);
    dialog.addEventListener("click",e=>{
      if(start&&outside(e)&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<9)
        dialog.querySelector(current===3?"[data-study=close]":"#im-close").click();
      start=null
    });
  }
}
