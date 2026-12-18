import { quizzes } from "./lessons.js";
const cases = [
  [
    "Tingling in the thumb, index and middle fingers accompanies compression in the carpal tunnel. Which nerve passes through this canal?",
    "Median nerve",
    "Ulnar nerve",
    "Radial nerve",
    "The median nerve runs under the flexor retinaculum with the long finger and thumb flexor tendons. Its sensory territory includes those three palmar digits.",
    "https://www.orthoinfo.org/bodypart/hand-wrist/carpal-tunnel-syndrome/",
    "AAOS · Carpal tunnel",
  ],
  [
    "A student feels tingling in the little finger and adjacent half of the ring finger after prolonged elbow flexion. Which nerve runs behind the medial epicondyle?",
    "Ulnar nerve",
    "Median nerve",
    "Axillary nerve",
    "The ulnar nerve passes behind the medial epicondyle at the elbow. It supplies sensation to the little finger and the ulnar side of the ring finger.",
    "https://www.orthoinfo.org/bodypart/elbow/ulnar-nerve-entrapment-at-the-elbow/",
    "AAOS · Cubital tunnel",
  ],
  [
    "After a midshaft humeral injury, wrist extension is weak. Which nerve travels along the posterior humerus and supplies wrist extensors?",
    "Radial nerve",
    "Median nerve",
    "Musculocutaneous nerve",
    "The radial nerve follows the radial groove. A lesion here can interrupt the motor supply to forearm extensors, resulting in wrist drop.",
    "https://www.ncbi.nlm.nih.gov/sites/books/NBK532993/",
    "StatPearls · Wrist drop",
  ],
  [
    "Pressure at the fibular neck is followed by weak ankle dorsiflexion and eversion. Which nerve runs close to the surface there?",
    "Common fibular nerve",
    "Tibial nerve",
    "Femoral nerve",
    "The common fibular nerve curves around the fibular neck. Its deep branch supplies dorsiflexors and its superficial branch supplies the main evertors.",
    "https://www.ncbi.nlm.nih.gov/sites/books/NBK532968/",
    "StatPearls · Common fibular nerve",
  ],
];
const cards = new Map(),
  groups = quizzes.map(([title, rows], t) => [
    title,
    rows.map((row, i) => {
      const id = "q-" + t + "-" + i;
      cards.set(id, row);
      return id;
    }),
  ]);
const clinical = cases.map((row, i) => {
  const id = "case-" + i;
  cards.set(id, row);
  return id;
});
const key = "strata-review-v1",
  day = 86400000,
  intervals = [1, 3, 7, 14, 30];
let history = {},
  temporary = false;
try {
  const saved = JSON.parse(localStorage.getItem(key) || "{}");
  for (const [id, v] of Object.entries(saved))
    if (
      (cards.has(id) || /^image-(0|3|4|5|6|8|11|12|17|20|21)$/.test(id)) &&
      Number.isFinite(v?.due) &&
      Number.isInteger(v.level) &&
      v.level >= -1 &&
      v.level < intervals.length
    )
      history[id] = v;
} catch {
  temporary = true;
}
const due = () =>
  Object.keys(history)
    .filter((id) => history[id].due <= Date.now())
    .sort((a, b) => history[a].due - history[b].due);
export function schedule(id, ok) {
  const level = ok
    ? Math.min(intervals.length - 1, (history[id]?.level ?? -1) + 1)
    : -1;
  const delay = ok ? intervals[level] * day : 600000;
  history[id] = { level, due: Date.now() + delay };
  try {
    localStorage.setItem(key, JSON.stringify(history));
    temporary = false;
  } catch {
    temporary = true;
  }
  return temporary
    ? "Session only. Storage unavailable."
    : "Review in " +
        (ok ? intervals[level] + " day" + (level ? "s" : "") : "10 minutes") +
        ".";
}
export function dueReviewCount() {
  return due().length;
}
export function studyCards(el, shuffle, imaging) {
  function home() {
    const ids = due(),
      questions = ids.filter((id) => cards.has(id)),
      images = ids.filter((id) => id.startsWith("image-"));
    const count = Object.keys(history).length;
    const next = Object.values(history)
      .map((v) => v.due)
      .filter((t) => t > Date.now())
      .sort((a, b) => a - b)[0];
    el.innerHTML = `<h3>Spaced review</h3><p>${count} attempted · ${ids.length} due. ${temporary ? "Session only." : "Saved on this device."} Missed cards return in 10 minutes. Correct answers return in 1, 3, 7, 14 and then 30 days.</p>${next ? "<p>Next review · " + new Date(next).toLocaleString() + "</p>" : ""}<div id="due-list"></div><h3>Exam collections</h3><p>Practice one topic or mix them. Each answer updates your review dates.</p><div id="decks" class="study-grid"></div><p>Clinical cases are fictional anatomy exercises. Each includes an explanation and source. They cannot diagnose a condition.</p>`;
    const add = (where, text, click) => {
      const b = document.createElement("button");
      b.textContent = text;
      b.onclick = click;
      el.querySelector(where).append(b);
    };
    if (questions.length)
      add("#due-list", "Review " + questions.length + " due cards", () =>
        play(questions, "Due review"),
      );
    if (images.length)
      add("#due-list", "Review images · " + images.length + " due", () =>
        imaging(+images[0].slice(6), home),
      );
    for (const [title, ids] of [
      ["Clinical cases", clinical],
      ...groups,
      ["Mixed exam", [...cards.keys()]],
    ])
      add("#decks", title + " · " + ids.length, () =>
        play(shuffle(ids), title),
      );
    add("#decks", "MRI identification", () => imaging(0, home));
  }
  function play(ids, title) {
    let index = 0,
      score = 0;
    function render() {
      const id = ids[index],
        q = cards.get(id);
      el.innerHTML =
        '<button id="decks-home">← Collections</button><h3>' + title + "</h3>";
      el.querySelector("button").onclick = home;
      if (!q) {
        el.insertAdjacentHTML(
          "beforeend",
          "<h2>" +
            score +
            " / " +
            ids.length +
            " correct</h2><p>Review dates updated. Open Collections to see your schedule.</p>",
        );
        el.firstElementChild.focus();
        return;
      }
      el.insertAdjacentHTML(
        "beforeend",
        `<p>Question ${index + 1} of ${ids.length}</p><h2 tabindex="-1">${q[0]}</h2><div id="answers"></div><div id="reason" role="status"></div>`,
      );
      el.querySelector("h2").focus();
      const answers = el.querySelector("#answers");
      for (const k of shuffle([1, 2, 3])) {
        const b = document.createElement("button");
        b.className = "quiz-choice";
        b.textContent = q[k];
        answers.append(b);
        b.onclick = () => {
          if (b.disabled) return;
          for (const a of answers.children) {
            a.disabled = true;
            if (a.textContent === q[1]) a.classList.add("right-answer");
          }
          if (k !== 1) b.classList.add("wrong-answer");
          else score++;
          const feedback = el.querySelector("#reason");
          feedback.innerHTML = `<p>${k === 1 ? "Correct." : "You chose " + q[k] + ". Correct answer ·"} <b>${q[1]}</b>. ${q[4]} ${q[5] ? '<a target="_blank" rel="noopener noreferrer" href="' + q[5] + '">' + q[6] + " ↗</a>" : ""}</p><p>${schedule(id, k === 1)}</p>`;
          const next = document.createElement("button");
          next.className = "accent";
          next.textContent =
            index + 1 === ids.length ? "See results" : "Next question";
          el.append(next);
          next.onclick = () => {
            index++;
            render();
          };
          next.focus({ preventScroll: true });
          feedback.scrollIntoView({ block: "nearest" });
        };
      }
    }
    render();
  }
  home();
}
