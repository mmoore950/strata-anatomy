import { termsFor } from "./systems.js";
import { collections } from "./discovery.js";
import MiniSearch from "minisearch";

// Keep literal and substring matches authoritative, including the atlas aliases.
// Build the spelling index on demand so an ordinary lookup costs no extra memory.
export function makeLookup(items, groupNames, references) {
  let index;
  const lower = (s) => s.toLowerCase();
  const docs = () => [
    ...items.map((a) => ({
      id: "find-" + a.index,
      name: a.name,
      terms: termsFor(a),
    })),
    ...groupNames.map((name, i) => ({ id: "group-" + i, name })),
    ...references.map(([name, g], i) => ({
      id: "article-" + i,
      name,
      terms: g,
    })),
  ];
  function suggestions(q) {
    if (q.length < 4 || q.length > 100 || !/[a-z]{4}/i.test(q)) return [];
    if (!index) {
      index = new MiniSearch({ fields: ["name", "terms"] });
      index.addAll(docs());
    }
    const side = q.match(/\b(left|right)\b/)?.[1];
    return index
      .search(q, {
        combineWith: "AND",
        boost: { name: 3 },
        fuzzy: (word) =>
          word === "right" || word === "left" || word.length < 4 ? false : word.length >= 6 ? 2 : 1,
        filter: (hit) =>
          !side || (hit.id.startsWith("find-") && items[Number(hit.id.slice(5))].side?.toLowerCase() === side),
      })
      .slice(0, 12)
      .map((hit) => hit.id);
  }
  return (raw) => {
    const q = lower(raw.trim()),
      tokens = q.split(/\s+/);
    if (!q) return { ids: [], suggested: false };
    const includes = (text) => tokens.every((t) => text.includes(t));
    // Short anatomical abbreviations must match whole words (ACL is also inside "supraclavicular").
    const short = tokens.filter((t) => ["acl", "pcl", "mcl", "lcl", "scm", "atfl", "cfl"].includes(t));
    const groups = groupNames.flatMap((g, i) => (lower(g).includes(q) ? ["group-" + i] : []));
    const found = items
      .filter((a) => includes(termsFor(a)) && (!short.length || short.every((t) => termsFor(a).split(/\s+/).includes(t))))
      .sort(
        (a, b) =>
          Number(lower(b.name).startsWith(q)) - Number(lower(a.name).startsWith(q)) ||
          a.name.length - b.name.length ||
          a.name.localeCompare(b.name),
      );
    const articles = references.flatMap(([name, g], i) =>
      includes(lower(name + " " + g)) ? ["article-" + i] : [],
    );
    const ids = [...groups, ...found.map((a) => "find-" + a.index), ...articles];
    if (ids.length) return { ids, suggested: false };
    // An activity is an exact topic match, not a spelling correction.
    // Only consult the small Study directory when literal atlas search is empty.
    const phrase = q.replace(/^(?:what helps me |how to |my )/, "").replace(/^(?:left|right) /, "");
    const activity = collections.find(
      (g) =>
        g.activity &&
        (lower(g.name) === phrase || (phrase.length >= 3 && (" " + g.aliases + " ").includes(" " + phrase + " "))),
    );
    if (activity) {
      const side = q.match(/^(?:my )?(left|right) /)?.[1];
      const keys = new Set(
        activity.ids.flatMap((id) => {
          const opposite = id.replace(/\.([rl])$/, (_, s) => (s === "l" ? ".r" : ".l"));
          return side ? [side === "left" ? opposite : id] : [id, opposite];
        }),
      );
      const matches = items.filter((a) => keys.has(a.id)).map((a) => "find-" + a.index);
      if (matches.length) return { ids: matches, suggested: false };
    }
    const alternatives = suggestions(q);
    return { ids: alternatives, suggested: alternatives.length > 0 };
  };
}
