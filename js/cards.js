// Calendar card shared by the calendar page and the home page.
import { el, field, fmtDate, fmtPoints, safeUrl } from "./ui.js";
import { toNumber, MONTH_ONLY } from "./ranking.js";
import { t, lang } from "./shell.js";

export function calendarCard({ kind, row, date }, isPast) {
  const L = lang();
  const when = MONTH_ONLY.test(String(row.tarih ?? "").trim())
    ? fmtDate(date, L, { month: "long", year: "numeric" })
    : fmtDate(date, L, { weekday: "short", day: "numeric", month: "long" }) + (row.saat ? ` · ${row.saat}` : "");
  if (kind === "tournament") {
    const level = toNumber(row.puan);
    const signup = !isPast && safeUrl(row.kayit_linki);
    return el("article", { class: "card" },
      el("div", { class: "d" }, when),
      el("h3", {}, field(row, "ad", L)),
      el("div", { class: "row" },
        !Number.isNaN(level) && el("span", { class: "badge" }, fmtPoints(level, L)),
        el("span", { class: "tag" }, t(row.cinsiyet === "K" ? "common.women" : "common.men")),
        isPast && el("a", { class: "btn", href: `siralama.html?g=${row.cinsiyet === "K" ? "K" : "E"}&d=${encodeURIComponent(row.donem ?? "")}` }, t("calendar.results")),
        signup && el("a", { class: "btn btn-neon", href: signup, target: "_blank", rel: "noopener" }, t("calendar.register"))));
  }
  const link = safeUrl(row.link);
  const desc = field(row, "aciklama", L);
  return el("article", { class: "card" },
    el("div", { class: "d" }, when),
    el("h3", {}, field(row, "baslik", L)),
    (desc || row.yer) && el("p", {}, [desc, row.yer].filter(Boolean).join(" · ")),
    el("div", { class: "row" },
      el("span", { class: "tag" }, t("calendar.event")),
      link && el("a", { class: "btn", href: link, target: "_blank", rel: "noopener" }, t("calendar.details"))));
}
