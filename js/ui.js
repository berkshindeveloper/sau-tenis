// Small helpers shared by the pages. Sheet content is always inserted as text, never as HTML.

export function safeUrl(s) {
  const t = String(s ?? "").trim();
  return /^https?:\/\//i.test(t) ? t : null;
}

// A WhatsApp group invite or wa.me link as is; a phone number becomes a wa.me link.
export function whatsappLink(value) {
  const url = safeUrl(value);
  if (url) return /^https:\/\/(chat\.whatsapp\.com|wa\.me)\//i.test(url) ? url : null;
  const v = String(value ?? "").trim();
  return /^\+?[\d\s()-]{7,}$/.test(v) ? `https://wa.me/${v.replace(/\D/g, "")}` : null;
}

export function flagClass(code) {
  const c = String(code ?? "").trim().toLowerCase();
  return /^[a-z]{2}$/.test(c) ? `fi fi-${c}` : null;
}

export const fmtPoints = (n, lang) => n.toLocaleString(lang === "en" ? "en-US" : "tr-TR");

export const field = (row, base, lang) => row[`${base}_${lang}`] || row[`${base}_tr`] || "";

// el("a", { class: "pl", href }, "text", childNode) — strings become text nodes.
export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k === "class") node.className = v;
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

const locale = (lang) => (lang === "en" ? "en-GB" : "tr-TR");
export const fmtDate = (date, lang, opts = { day: "numeric", month: "short", year: "numeric" }) =>
  date ? date.toLocaleDateString(locale(lang), opts) : "";
