import { loadData } from "./data.js";
import { splitCalendar } from "./calendar.js";
import { calendarCard } from "./cards.js";
import { el, fmtDate } from "./ui.js";
import { ready, t, lang, showLoadError } from "./shell.js";

await ready();
const { data, failed } = await loadData();
const root = document.getElementById("calendar");
showLoadError(failed, root);

// Month headers like the ATP tournament calendar.
function byMonth(items, isPast) {
  const groups = new Map();
  for (const i of items) {
    const key = fmtDate(i.date, lang(), { month: "long", year: "numeric" });
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(i);
  }
  return [...groups].map(([month, list]) => el("section", { class: "month" },
    el("h3", { class: "month-h" }, month),
    el("div", { class: "cards" }, list.map((i) => calendarCard(i, isPast)))));
}

function render() {
  const { upcoming, past } = splitCalendar(data);
  root.replaceChildren(
    el("h2", { class: "sub-h" }, t("calendar.upcoming")),
    ...(upcoming.length ? byMonth(upcoming, false) : [el("p", { class: "empty" }, t("calendar.empty"))]),
    el("details", { class: "past" },
      el("summary", {}, t("calendar.past")),
      ...(past.length ? byMonth(past, true) : [el("p", { class: "empty" }, t("calendar.past_empty"))])));
}

document.addEventListener("langchange", render);
render();
