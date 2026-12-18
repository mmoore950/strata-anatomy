import { library, systems, belongs } from "./systems.js";
import { makeLookup } from "./lookup.js";
import { anatomyDetails } from "./attachments.js";
import { study } from "./study.js";
import { boneNote, references, referenceGroups } from "./notes.js";
const $ = (id) => document.getElementById(id);

// This path uses the catalog alone and does not create a renderer or load geometry.
export function setupReader(items, groups, esc, select) {
  const dialog = $("reader"),
    q = $("keyword"),
    topic = $("topic"),
    list = $("reader-list");
  const done = document.createElement("button");
  done.id = "reader-results-action";
  done.type = "button";
  done.textContent = "Show results";
  done.hidden = true;
  q.insertAdjacentElement("afterend",done);
  q.setAttribute("enterkeyhint","search");
  const viewport = window.visualViewport;
  function resizeReader() {
    const constrained = dialog.open && viewport &&
      document.activeElement === q && window.innerHeight - viewport.height > 80;
    dialog.toggleAttribute("data-keyboard",Boolean(constrained));
    if (constrained) {
      dialog.style.setProperty("--reader-top",viewport.offsetTop+"px");
      dialog.style.setProperty("--reader-height",viewport.height+"px");
    }
  }
  viewport?.addEventListener("resize",resizeReader);
  viewport?.addEventListener("scroll",resizeReader);
  function showResults() {
    q.blur();
    const target = list.firstElementChild ?? topic;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:"nearest"});
  }
  done.onclick = showResults;
  dialog.addEventListener("focusin",event=>{
    if (event.target === q) done.hidden=false;
    resizeReader();
  });
  q.addEventListener("blur",()=>resizeReader());
  let order;
  // Reader-local records never enter the atlas or a saved 3D selection.
  const entries = items.concat(references.map(([name, group, action], i) => ({
    name, group, action, index: items.length + i, id: "reader-" + i,
    text: (name + " " + group).toLowerCase(), system: "Muscles",
    kind: "Muscle", region: "Text only", textOnly: true,
  })));
  const lookup = makeLookup(entries, [], []);
  let results = [],
    count = 0,
    last,
    top = 0,
    direct = false;
  topic.add(new Option("All systems", ""));
  for (const k of systems) topic.add(new Option(library[k][0], k));
  function more() {
    const start = count,
      rows = results.slice(start, start + 30);
    list.insertAdjacentHTML(
      "beforeend",
      rows
        .map(
          (a) =>
            `<button data-index="${a.index}"><b>${esc(a.name)}</b><small>${esc(
              [a.side, library[a.system][0], a.region].filter(Boolean).join(" · "),
            )}</small></button>`,
        )
        .join(""),
    );
    count += rows.length;
    $("reader-more").hidden = count >= results.length;
    if (start) list.children[start]?.focus({preventScroll:true});
    if (start) list.children[start]?.scrollIntoView({block:"nearest"});
  }
  function search() {
    const found = q.value.trim() ? lookup(q.value) : null;
    if (!found) order ??= entries.slice().sort((a, b) => a.name.localeCompare(b.name));
    results = (found ? found.ids.map((k) => entries[Number(k.slice(5))]) : order).filter(
      (a) => !topic.value || belongs(a, topic.value),
    );
    list.replaceChildren();
    count = 0;
    $("reader-summary").textContent = results.length
      ? (found?.suggested ? "Similar spellings · " : "") +
        results.length +
        " " +
        (results.length === 1 ? "structure" : "structures")
      : "No matches. Try another name or change the system.";
    more();
  }
  function show(button) {
    const a = entries[Number(button.dataset.index)];
    last = button;
    top = dialog.scrollTop;
    const details = a.kind === "Muscle" && (anatomyDetails(a.name) || anatomyDetails(a.whole));
    const note = a.action || study(a) || (a.kind === "Bone" && boneNote(a.name));
    const row = (key, text) => (text ? `<h3>${esc(key)}</h3><p>${esc(text)}</p>` : "");
    $("reader-content").innerHTML = `<h2>${esc(a.name)}</h2><p>${esc(
      [a.side, a.latin, a.region, library[a.system][0]].filter(Boolean).join(" · "),
    )}</p>${row(
      a.kind === "Muscle" && a.action ? "Action" : note ? "Function and context" : "System overview",
      note || library[a.system][2],
    )}${
      details ? (!anatomyDetails(a.name) ? row("Whole muscle attachments and nerve supply", a.whole) : "") + ["Origin", "Insertion", "Innervation"].map((key, i) => row(key, details[i + 1])).join("") : ""
    }${row(a.group, groups[a.group] || referenceGroups[a.group])}${a.approx ? "<p>This surface division is approximate.</p>" : ""}`;
    $("reader-search").hidden = true;
    $("reader-details").hidden = false;
    if (a.textOnly) $("reader-content").insertAdjacentHTML("beforeend", "<p>This muscle has no separate 3D surface in this model.</p>");
    $("reader-open").hidden = !!a.textOnly || !document.body.dataset.loaded;
    $("reader-open").onclick = a.textOnly ? null : () => {
      dialog.close();
      select(a);
    };
    dialog.scrollTop = 0;
    const heading=$("reader-content").querySelector("h2");
    heading.tabIndex=-1;
    heading.focus({preventScroll:true});
  }
  function back() {
    $("reader-search").hidden = false;
    $("reader-details").hidden = true;
    last?.focus({ preventScroll: true });
    dialog.scrollTop = top;
  }
  function open(only = false) {
    direct = only;
    $("help").close();
    done.hidden = !q.value;
    $("reader-details").hidden = true;
    $("reader-search").hidden = false;
    $("exit-reader").textContent = only ? "Try 3D" : "Close";
    search();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  // WKWebView can return focus to the document after touch or keyboard
  // dismissal. Only intercept Escape while the reader is the open dialog.
  function readerEscape(event) {
    if (!dialog.open || event.isComposing || event.defaultPrevented ||
        !(event.key === "Escape" || event.key === "Esc" ||
          event.code === "Escape" || event.keyCode === 27)) return;
    const detail = !$("reader-details").hidden;
    // A release without a delivered keydown can still take a detail back.
    // A release after a normal keydown finds results and does nothing.
    if (event.type === "keyup" && !detail) return;
    if (!detail && !direct) return;
    event.preventDefault();
    if (event.repeat) return;
    if (detail) back();
    else if (q.value && event.target === q) { q.value = ""; search(); }
  }
  document.addEventListener("keydown", readerEscape, true);
  document.addEventListener("keyup", readerEscape, true);
  dialog.addEventListener("close", () => {
    // A direct text-only launch has no initialized scene behind it.
    if (direct && !dialog.open && dialog.isConnected) dialog.showModal();
  });
  dialog.oncancel = (e) => {
    if (!$("reader-details").hidden) {
      e.preventDefault();
      back();
    } else if (direct) e.preventDefault();
  };
  $("reader-back").onclick = back;
  $("exit-reader").onclick = () => {
    if (!direct) return dialog.close();
    const url = new URL(location.href);
    url.searchParams.delete("mode");
    location.assign(url);
  };
  $("reader-more").onclick = more;
  $("read-text").onclick = $("fallback-study").onclick = () => open();
  list.onclick = (e) => {
    const b = e.target.closest("button");
    if (b) show(b);
  };
  q.oninput = topic.onchange = search;
  q.onkeydown = (e) => {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      showResults();
    }
  };
  return open;
}
