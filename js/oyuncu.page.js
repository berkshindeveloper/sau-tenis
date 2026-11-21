import { loadData } from "./data.js";
import { playerHistory, rankingWithMovement, currentSeason, bestRound, parseDate, toNumber } from "./ranking.js";
import { el, field, flagClass, fmtPoints, fmtDate } from "./ui.js";
import { ready, t, lang, roundLabel, showLoadError } from "./shell.js";

await ready();
const { data, failed } = await loadData();
const root = document.getElementById("player");
showLoadError(failed, root);
const id = new URLSearchParams(location.search).get("id");
const player = data.players.find((p) => p.id === id);

const stat = (label, value, hl) => el("div", { class: hl ? "stat hl" : "stat" }, el("b", {}, value), el("span", {}, label));

function render() {
  const L = lang();
  const back = el("a", { class: "back", href: "siralama.html" }, t("player.back"));
  if (!player) {
    document.title = t("player.page_title");
    root.replaceChildren(el("p", { class: "empty" }, t("player.not_found")), back);
    return;
  }
  document.title = `${player.ad} · SAÜ Tenis`;
  const season = currentSeason(data);
  const row = rankingWithMovement(data, season, player.cinsiyet).find((r) => r.player.id === player.id);
  const history = playerHistory(data, player.id);
  const best = bestRound(history);
  const flag = flagClass(player.ulke);

  const stats = row
    ? [stat(t("player.rank"), `#${row.rank}`, true), stat(t("player.points"), fmtPoints(row.points, L))]
    : [stat(t("player.rank"), "—")];
  if (best) stats.push(stat(t("player.best"), roundLabel(best)));

  root.replaceChildren(
    el("div", { class: "profile" },
      el("div", {},
        el("div", { class: "season" }, row ? season : t("player.not_ranked")),
        el("h1", {}, flag && el("span", { class: flag, "aria-hidden": "true" }), player.ad)),
      el("div", { class: "stats" }, stats)),
    el("div", { class: "sec" },
      el("div", { class: "h" }, el("h2", {}, t("player.history"))),
      history.length
        ? el("table", { class: "rank-table" },
          el("thead", {}, el("tr", {},
            el("th", {}, t("player.col_date")), el("th", {}, t("player.col_tournament")),
            el("th", {}, t("player.col_round")), el("th", { class: "r" }, t("player.col_points")))),
          el("tbody", {}, history.map((h) => el("tr", { class: "small" },
            el("td", { class: "muted" }, fmtDate(parseDate(h.tournament.tarih), L)),
            el("td", { class: "pl" }, field(h.tournament, "ad", L), " ",
              el("span", { class: "badge" }, fmtPoints(toNumber(h.tournament.puan), L))),
            el("td", {}, roundLabel(h.round)),
            el("td", { class: "r pts" }, fmtPoints(h.points, L))))))
        : el("p", { class: "empty" }, t("player.no_history")),
      back));
}

document.addEventListener("langchange", render);
render();
