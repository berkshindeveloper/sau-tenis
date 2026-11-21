import { loadData } from "./data.js";
import { rankingWithMovement, currentSeason } from "./ranking.js";
import { splitCalendar } from "./calendar.js";
import { calendarCard } from "./cards.js";
import { CONTACT } from "./config.js";
import { el, flagClass, fmtPoints, safeUrl } from "./ui.js";
import { ready, t, lang, whatsappUrl, showLoadError } from "./shell.js";

await ready();
const { data, failed } = await loadData();
const upcomingBox = document.getElementById("upcoming");
const rankingBox = document.getElementById("ranking-preview");
showLoadError(failed, upcomingBox);

function contactButtons() {
  const wa = whatsappUrl();
  const ig = safeUrl(CONTACT.instagram);
  document.getElementById("club-actions").replaceChildren(...[
    wa && el("a", { class: "btn btn-neon", href: wa, target: "_blank", rel: "noopener" }, t("home.join")),
    ig && el("a", { class: "btn", href: ig, target: "_blank", rel: "noopener" }, t("common.instagram")),
  ].filter(Boolean));
}

function top5(gender) {
  const L = lang();
  const season = currentSeason(data);
  const rows = rankingWithMovement(data, season, gender).slice(0, 5);
  return el("div", { class: "preview" },
    el("h3", { class: "sub-h" }, t(gender === "K" ? "common.women" : "common.men")),
    rows.length
      ? el("table", { class: "rank-table" }, el("tbody", {}, rows.map((r) => el("tr", { class: r.rank <= 3 ? "top" : null },
        el("td", { class: "rk" }, r.rank),
        el("td", { class: "pl" }, el("a", { href: `oyuncu.html?id=${encodeURIComponent(r.player.id)}` },
          flagClass(r.player.ulke) && el("span", { class: flagClass(r.player.ulke), "aria-hidden": "true" }), r.player.ad)),
        el("td", { class: "r pts" }, fmtPoints(r.points, L))))))
      : el("p", { class: "empty" }, t("ranking.empty")),
    el("a", { class: "more", href: `siralama.html?g=${gender}` }, t("home.all_ranking")));
}

function render() {
  contactButtons();
  const next = splitCalendar(data).upcoming.slice(0, 3);
  upcomingBox.replaceChildren(next.length
    ? el("div", { class: "cards" }, next.map((i) => calendarCard(i, false)))
    : el("p", { class: "empty" }, t("home.upcoming_empty")));
  rankingBox.replaceChildren(top5("E"), top5("K"));
}

document.addEventListener("langchange", render);
render();
