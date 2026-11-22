// Runs on every page: waits for the language file, fills the footer links and year.
import { CONTACT } from "./config.js";
import { el, safeUrl } from "./ui.js";

export const t = (key) => window.I18n.t(key);
export const lang = () => window.I18n.lang;
export const roundLabel = (round, group = "rounds") => {
  const label = t(`${group}.${round}`);
  return label === `${group}.${round}` ? round : label;
};

export function whatsappUrl() {
  const n = String(CONTACT.whatsapp).replace(/\D/g, "");
  return n ? `https://wa.me/${n}` : null;
}

function footer() {
  document.querySelectorAll("[data-year]").forEach((n) => { n.textContent = new Date().getFullYear(); });
  const box = document.querySelector(".footer .social");
  if (!box) return;
  const ig = safeUrl(CONTACT.instagram);
  const wa = whatsappUrl();
  box.replaceChildren(...[
    ig && el("a", { class: "btn", href: ig, target: "_blank", rel: "noopener", "data-i18n": "common.instagram" }, t("common.instagram")),
    wa && el("a", { class: "btn", href: wa, target: "_blank", rel: "noopener", "data-i18n": "common.whatsapp" }, t("common.whatsapp")),
  ].filter(Boolean));
}

// Shows the "couldn't load" notice above `target` when any sheet tab failed.
export function showLoadError(failed, target) {
  if (failed.length) target.before(el("p", { class: "alert", role: "alert", "data-i18n": "common.error" }, t("common.error")));
}

export async function ready() {
  await window.I18n.ready;
  footer();
}
