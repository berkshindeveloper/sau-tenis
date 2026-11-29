import { loadData } from "./data.js";
import { rankingWithMovement, seasons, currentSeason } from "./ranking.js";
import { el, flagClass, fmtPoints } from "./ui.js";
import { ready, t, lang, showLoadError } from "./shell.js";

await ready();
const { data, failed } = await loadData();
const panel = document.getElementById("ranking");
const select = document.getElementById("season");
const tabs = [...document.querySelectorAll('[role="tab"]')];
showLoadError(failed, panel);

const params = new URLSearchParams(location.search);
let gender = params.get("g") === "K" ? "K" : "E";
let season = params.get("d") || currentSeason(data) || "";

function movement(change) {
  if (!change) return el("td", { class: "mv" });
  const up = change > 0;
  return el("td", { class: `mv ${up ? "up" : "dn"}` }, `${up ? "▲" : "▼"}${Math.abs(change)}`);
}

function playerCell(p) {
  const flag = flagClass(p.ulke);
  return el("td", { class: "pl" }, el("a", { href: `oyuncu.html?id=${encodeURIComponent(p.id)}` },
    flag && el("span", { class: flag, "aria-hidden": "true" }), p.ad));
}

function render() {
  const options = seasons(data);
  if (season && !options.includes(season)) options.unshift(season);
  select.replaceChildren(...options.map((s) => el("option", { value: s, selected: s === season }, s)));
  tabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.g === gender)));
  history.replaceState(null, "", `?g=${gender}&d=${encodeURIComponent(season)}`);

  const rows = rankingWithMovement(data, season, gender);
  if (!rows.length) {
    panel.replaceChildren(el("p", { class: "empty" }, t("ranking.empty")));
    return;
  }
  const L = lang();
  const ranked = new Set(rows.map((r) => r.player.id));
  const unranked = data.players
    .filter((p) => p.cinsiyet === gender && String(p.aktif ?? "").toUpperCase() !== "H" && !ranked.has(p.id))
    .sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
  panel.replaceChildren(el("table", { class: "rank-table" },
    el("thead", {}, el("tr", {},
      el("th", {}, t("ranking.col_rank")), el("th", {}, el("span", { class: "sr" }, "±")),
      el("th", {}, t("ranking.col_player")), el("th", { class: "r" }, t("ranking.col_points")),
      el("th", { class: "r cnt" }, t("ranking.col_played")))),
    el("tbody", {}, rows.map((r) => el("tr", { class: r.rank <= 3 ? "top" : r.rank > 10 ? "small" : null },
      el("td", { class: "rk" }, r.rank), movement(r.change), playerCell(r.player),
      el("td", { class: "r pts" }, fmtPoints(r.points, L)), el("td", { class: "r cnt" }, r.played))),
      unranked.length > 0 && el("tr", { class: "small" }, el("td", { colspan: 5, class: "muted" }, t("ranking.unranked"))),
      unranked.map((p) => el("tr", { class: "small" },
        el("td", { class: "rk" }, "–"), el("td", { class: "mv" }), playerCell(p),
        el("td", { class: "r pts" }, "–"), el("td", { class: "r cnt" }, 0))))));
}

select.addEventListener("change", () => { season = select.value; render(); });
tabs.forEach((b, i) => {
  b.addEventListener("click", () => { gender = b.dataset.g; render(); });
  b.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    next.focus(); next.click();
  });
});
document.addEventListener("langchange", render);
render();
