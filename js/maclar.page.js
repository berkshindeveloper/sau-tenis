import { loadData } from "./data.js";
import { buildMatches, matchDays, dayGroups, defaultDay, featuredMatch, tournamentRules } from "./matches.js";
import { parseDate } from "./ranking.js";
import { el, field, flagClass, fmtDate } from "./ui.js";
import { ready, t, lang, roundLabel, showLoadError } from "./shell.js";

await ready();
const { data, failed } = await loadData();
const list = document.getElementById("matches");
const cardBox = document.getElementById("match-card");
const rulesBox = document.getElementById("rules");
const nav = document.getElementById("daynav");
const prev = document.getElementById("prev-day");
const next = document.getElementById("next-day");
const dayLabel = document.getElementById("day-label");
showLoadError(failed, list);

const all = buildMatches(data);
const days = matchDays(all);
const params = new URLSearchParams(location.search);
const linked = all.find((m) => m.id === params.get("m"));
let day = linked?.day ?? (days.includes(params.get("d")) ? params.get("d") : defaultDay(days));
let selected = linked;
const collapsed = new Set();

// Score-site rows: sets won in bold, then the games of each set; the winner is bold, the loser muted.
function playerRow(p, side, m) {
  const flag = flagClass(p.ulke);
  return el("div", { class: `m-row${m.winner === side ? " win" : m.winner ? " lose" : ""}` },
    el("span", { class: "m-name" }, flag && el("span", { class: flag, "aria-hidden": "true" }), p.ad),
    m.sets && el("b", { class: "m-sets" }, m.sets[side - 1]),
    m.games.map((g) => el("span", { class: g[side - 1] > g[2 - side] ? "m-g won" : "m-g" }, g[side - 1])));
}

function matchRow(m) {
  const cols = ["1fr", m.sets && "30px", m.games.length && `repeat(${m.games.length}, 26px)`].filter(Boolean).join(" ");
  const row = el("button", { type: "button", class: "mrow", "aria-current": m === selected ? "true" : null },
    el("div", { class: "m-meta" },
      m.time ? el("b", { class: "m-time" }, m.time) : null,
      el("span", {}, roundLabel(m.round, "match_rounds")),
      el("b", { class: m.status }, t(`matches.${m.status}`))),
    el("div", { class: "m-rows", style: `--cols:${cols}` }, playerRow(m.p1, 1, m), playerRow(m.p2, 2, m)));
  row.addEventListener("click", () => {
    selected = m;
    render();
    if (matchMedia("(max-width: 900px)").matches) cardBox.scrollIntoView({ block: "nearest" });
  });
  return row;
}

function tournamentGroup(g) {
  const L = lang();
  const open = !collapsed.has(g.tournament.id);
  const head = el("button", { type: "button", class: "tg-head", "aria-expanded": String(open) },
    el("span", {}, el("strong", {}, field(g.tournament, "ad", L)), el("small", {}, t(g.tournament.cinsiyet === "K" ? "common.women" : "common.men"))),
    el("span", { class: "tg-count" }, g.matches.length),
    el("span", { class: "tg-chev", "aria-hidden": "true" }, "⌃"));
  head.addEventListener("click", () => {
    if (open) collapsed.add(g.tournament.id); else collapsed.delete(g.tournament.id);
    render();
  });
  return el("section", { class: "tgroup" }, head, open ? g.matches.map(matchRow) : null);
}

function matchCard(m) {
  const L = lang();
  const format = tournamentRules(data, m.tournament.id).formats.find((f) => f.tur === m.round);
  const player = (p, side) => {
    const flag = flagClass(p.ulke);
    return el("div", { class: `mc-player${m.winner === side ? " win" : m.winner ? " lose" : ""}` },
      el("a", { class: "mc-name", href: `oyuncu.html?id=${encodeURIComponent(p.id)}` }, flag && el("span", { class: flag, "aria-hidden": "true" }), p.ad),
      m.sets && el("b", { class: "mc-sets" }, m.sets[side - 1]));
  };
  const info = [
    [t("matches.date"), fmtDate(m.date, L)],
    m.time && [t("matches.time"), m.time],
    [t("matches.round"), roundLabel(m.round, "match_rounds")],
    m.court && [t("matches.court"), m.court],
    format && [t("matches.format"), field(format, "kural", L)],
  ].filter(Boolean);
  return el("div", { class: "mcard" },
    el("div", { class: "mc-head" }, el("span", {}, field(m.tournament, "ad", L)), el("span", {}, t(`matches.${m.status}`))),
    player(m.p1, 1), player(m.p2, 2),
    m.games.length ? el("table", { class: "mc-table" },
      el("thead", {}, el("tr", {}, el("th", {}), m.games.map((_, i) => el("th", {}, `${t("matches.set")} ${i + 1}`)))),
      el("tbody", {}, [[m.p1, 1], [m.p2, 2]].map(([p, side]) => el("tr", {},
        el("td", {}, p.ad), m.games.map((g) => el("td", { class: g[side - 1] > g[2 - side] ? "won" : null }, g[side - 1])))))) : null,
    m.status === "walkover" ? el("p", { class: "mc-note" }, t("matches.walkover_note")) : null,
    el("dl", { class: "mc-info" }, info.flatMap(([k, v]) => [el("dt", {}, k), el("dd", {}, v)])));
}

function rulesView(tournament) {
  const { formats, rules } = tournamentRules(data, tournament.id);
  if (!formats.length && !rules.length) return [];
  const L = lang();
  return [
    el("h2", { class: "sub-h" }, `${t("matches.rules_title")} · ${field(tournament, "ad", L)}`),
    el("div", { class: "rules-grid" },
      formats.length ? el("div", { class: "panel" },
        el("h3", {}, t("matches.format_title")),
        el("table", { class: "fmt-table" },
          el("thead", {}, el("tr", {}, el("th", {}, t("matches.col_round")), el("th", {}, t("matches.col_format")))),
          el("tbody", {}, formats.map((r) => el("tr", {},
            el("td", {}, roundLabel(r.tur, "match_rounds")), el("td", {}, field(r, "kural", L))))))) : null,
      rules.length ? el("div", { class: "panel" },
        el("h3", {}, t("matches.rules_list")),
        el("ul", { class: "rule-list" }, rules.map((r) => el("li", {}, field(r, "kural", L))))) : null),
  ];
}

function render() {
  if (!days.length) {
    nav.hidden = true;
    list.replaceChildren(el("p", { class: "empty" }, t("matches.empty")));
    cardBox.replaceChildren();
    rulesBox.replaceChildren();
    return;
  }
  const groups = dayGroups(all, day);
  const dayMatches = groups.flatMap((g) => g.matches);
  if (!dayMatches.includes(selected)) selected = featuredMatch(dayMatches);

  const i = days.indexOf(day);
  prev.disabled = i <= 0;
  next.disabled = i >= days.length - 1;
  dayLabel.textContent = fmtDate(parseDate(day), lang(), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  history.replaceState(null, "", `?d=${day}&m=${encodeURIComponent(selected.id)}`);

  list.replaceChildren(...groups.map(tournamentGroup));
  cardBox.replaceChildren(matchCard(selected));
  rulesBox.replaceChildren(...rulesView(selected.tournament));
}

const go = (step) => { day = days[days.indexOf(day) + step]; selected = undefined; render(); };
prev.addEventListener("click", () => go(-1));
next.addEventListener("click", () => go(1));
document.addEventListener("langchange", render);
render();
