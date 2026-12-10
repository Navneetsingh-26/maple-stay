/* ===== Maple & Stay — language engine (English / Français) =====
   Load order on every page: data.js → i18n.js → fr.js → fr-data.js → common.js → page.js

   How it works
   • The page is written in English. When the language is French:
       - fr.js (the dictionary "FR": English text → French text) is applied to all
         static text on the page (translateDOM) and to text built by JavaScript (t()).
       - fr-data.js swaps hotel / destination / review content for French versions.
   • The EN | FR button in the header saves the choice and reloads the page.
   • You can also force a language with ?lang=fr or ?lang=en in the address.
*/
const LANG = (() => {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "fr" || q === "en") localStorage.setItem("ms_lang", q);
  const saved = localStorage.getItem("ms_lang");
  if (saved === "fr" || saved === "en") return saved;
  return (navigator.language || "").toLowerCase().startsWith("fr") ? "fr" : "en"; // first visit: browser language
})();
const LOCALE = LANG === "fr" ? "fr-CA" : "en-CA";
document.documentElement.lang = LANG;

// English names of destinations (kept before the data may be switched to French) — used in owner emails
const EN_DEST = Object.fromEntries(DESTINATIONS.map((d) => [d.id, { name: d.name, prov: d.prov }]));

const I18N_SEEN = [];    // every piece of static text looked at (used by the coverage check)
const I18N_MISSING = []; // static text that has no French yet (French mode only)
const _norm = (s) => s.replace(/\s+/g, " ").trim();

/* t("English text", {vars}, lang?) → text in the current language. {name} style placeholders are filled from vars. */
function t(key, vars, lang = LANG) {
  let s = key;
  if (lang === "fr" && typeof FR !== "undefined" && FR[key] !== undefined) s = FR[key];
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] ?? m)) : s;
}
/* plural(2, "{n} night", "{n} nights") → "2 nights" / "2 nuits" */
const plural = (n, one, many, lang) => t(n === 1 ? one : many, { n }, lang);

/* Translate all static text (text nodes + placeholder / aria-label / title / alt attributes) under root */
function translateDOM(root = document.body) {
  const french = LANG === "fr" && typeof FR !== "undefined";
  const look = (text) => {
    const n = _norm(text);
    if (!n || !/[A-Za-zÀ-ÿ]{2}/.test(n)) return null;
    I18N_SEEN.push(n);
    if (!french) return null;
    if (FR[n] !== undefined) return FR[n];
    I18N_MISSING.push(n);
    return null;
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA"].includes(n.parentNode.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const raw = node.nodeValue, fr = look(raw);
    if (fr !== null) node.nodeValue = raw.match(/^\s*/)[0] + fr + raw.match(/\s*$/)[0];
  });
  $$attr(root).forEach(({ el, attr }) => {
    const fr = look(el.getAttribute(attr));
    if (fr !== null) el.setAttribute(attr, fr);
  });
  if (root === document.body) {
    const ti = look(document.title); if (ti !== null) document.title = ti;
    const md = document.querySelector('meta[name="description"]');
    if (md) { const d = look(md.content); if (d !== null) md.content = d; }
  }
}
function $$attr(root) {
  const out = [];
  root.querySelectorAll("[placeholder],[aria-label],[title],[alt]").forEach((el) =>
    ["placeholder", "aria-label", "title", "alt"].forEach((attr) => { if (el.hasAttribute(attr) && el.getAttribute(attr).trim()) out.push({ el, attr }); }));
  return out;
}

/* Switch language: remember the choice and reload the page */
function switchLanguage() {
  localStorage.setItem("ms_lang", LANG === "fr" ? "en" : "fr");
  const u = new URL(location.href);
  u.searchParams.delete("lang");
  location.href = u.toString();
}
