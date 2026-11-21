import { parseDate } from "./ranking.js";

// Tournaments and events in one list, split at the start of `today`.
export function splitCalendar(data, today = new Date()) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const items = [
    ...data.tournaments.map((row) => ({ kind: "tournament", row })),
    ...data.events.map((row) => ({ kind: "event", row })),
  ].map((i) => ({ ...i, date: parseDate(i.row.tarih) }))
    .filter((i) => {
      if (!i.date) console.warn("Tarihi okunamayan satır atlandı:", i.row);
      return i.date;
    });
  return {
    upcoming: items.filter((i) => i.date.getTime() >= start).sort((a, b) => a.date - b.date),
    past: items.filter((i) => i.date.getTime() < start).sort((a, b) => b.date - a.date),
  };
}
