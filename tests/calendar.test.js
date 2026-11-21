import { test } from "node:test";
import assert from "node:assert/strict";
import { splitCalendar } from "../js/calendar.js";

const data = {
  tournaments: [
    { id: "eski", tarih: "02.11.2026" },
    { id: "yeni", tarih: "14.12.2026" },
    { id: "bozuk", tarih: "yakında" },
  ],
  events: [
    { baslik_tr: "Bugün", tarih: "21.11.2026" },
    { baslik_tr: "Ekim", tarih: "2026-10-01" },
  ],
};
const today = new Date(2026, 10, 21, 15, 30);
const label = (i) => i.row.id ?? i.row.baslik_tr;

test("yaklaşan bugünü içerir, eskiden yeniye", () => {
  const { upcoming } = splitCalendar(data, today);
  assert.deepEqual(upcoming.map(label), ["Bugün", "yeni"]);
  assert.equal(upcoming[1].kind, "tournament");
  assert.equal(upcoming[0].kind, "event");
});

test("geçmiş yeniden eskiye, okunamayan tarih atlanır", () => {
  const { past } = splitCalendar(data, today);
  assert.deepEqual(past.map(label), ["eski", "Ekim"]);
  assert.ok(past[0].date instanceof Date);
});
