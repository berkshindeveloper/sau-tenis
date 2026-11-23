import { test } from "node:test";
import assert from "node:assert/strict";
import { buildMatches, matchDays, dayGroups, defaultDay, featuredMatch, tournamentRules } from "../js/matches.js";

const players = [
  { id: "a", ad: "Ali", cinsiyet: "E" },
  { id: "b", ad: "Berk", cinsiyet: "E" },
  { id: "c", ad: "Can", cinsiyet: "E" },
];
const tournaments = [
  { id: "t1", ad_tr: "Güz", tarih: "03.11.2026", cinsiyet: "E" },
  { id: "t2", ad_tr: "Güz Kadın", tarih: "03.11.2026", cinsiyet: "K" },
];
const m = (extra) => ({ turnuva_id: "t1", tur: "Final", sira: "1", tarih: "04.11.2026", kort: "2",
  oyuncu1_id: "a", oyuncu2_id: "b", kazanan: "1", setler: "", oyunlar: "", durum: "", ...extra });
const data = (matches, rules = []) => ({ players, tournaments, matches, rules });
const one = (extra) => buildMatches(data([m(extra)]))[0];
const quiet = (fn) => {
  const warn = console.warn;
  console.warn = () => {};
  try { return fn(); } finally { console.warn = warn; }
};

test("skor kazanan başa yazılır, oyuncu1/oyuncu2 sırasına çevrilir", () => {
  const x = one({ kazanan: "2", setler: "2-0", oyunlar: "6-3 6-4" });
  assert.deepEqual(x.sets, [0, 2]);
  assert.deepEqual(x.games, [[3, 6], [4, 6]]);
  assert.equal(x.winner, 2);
  assert.equal(x.status, "done");
  assert.equal(x.p1.ad, "Ali");
  assert.equal(x.p2.ad, "Berk");
});

test("set sayısı boşsa oyunlardan çıkarılır; kazananın kaybettiği set doğru sayılır", () => {
  assert.deepEqual(one({ oyunlar: "4-6 6-3 10-7" }).sets, [2, 1]);
});

test("skor yoksa sets ve games boş kalır (yalnızca kazanan görünür)", () => {
  const x = one({});
  assert.equal(x.sets, null);
  assert.deepEqual(x.games, []);
});

test("okunamayan oyun skoru atılır, set sonucu korunur", () => {
  const x = one({ setler: "1-0", oyunlar: "dört-iki" });
  assert.deepEqual(x.sets, [1, 0]);
  assert.deepEqual(x.games, []);
});

test("W/O: kazanan var, skor yok, durum walkover", () => {
  const x = one({ durum: "W/O", setler: "1-0", oyunlar: "4-0" });
  assert.equal(x.status, "walkover");
  assert.equal(x.winner, 1);
  assert.equal(x.sets, null);
  assert.deepEqual(x.games, []);
});

test("kazananı boş maç planlanmış sayılır", () => {
  const x = one({ kazanan: "" });
  assert.equal(x.status, "scheduled");
  assert.equal(x.winner, 0);
});

test("maça turnuva satırı, kararlı id ve ISO gün eklenir", () => {
  const x = one({});
  assert.equal(x.tournament.id, "t1");
  assert.equal(x.id, "t1~a~b");
  assert.equal(x.day, "2026-11-04");
});

test("saat varsa taşınır, yoksa boş", () => {
  assert.equal(one({ saat: " 11:00 " }).time, "11:00");
  assert.equal(one({}).time, "");
});

test("hatalı satırlar atlanır: bilinmeyen oyuncu/turnuva, aynı oyuncu, kötü kazanan, W/O ama kazanan yok, boş tur, okunamayan tarih", () => {
  const bad = [
    m({ oyuncu2_id: "yok" }),
    m({ turnuva_id: "yok" }),
    m({ oyuncu2_id: "a" }),
    m({ kazanan: "3" }),
    m({ kazanan: "", durum: "W/O" }),
    m({ tur: "" }),
    m({ tarih: "dün" }),
  ];
  assert.equal(quiet(() => buildMatches(data([...bad, m()]))).length, 1);
});

test("matchDays: sıralı, benzersiz günler", () => {
  const list = buildMatches(data([
    m({ tarih: "04.11.2026" }), m({ tarih: "03.11.2026", oyuncu2_id: "c" }), m({ tarih: "04.11.2026", oyuncu1_id: "b", oyuncu2_id: "c" }),
  ]));
  assert.deepEqual(matchDays(list), ["2026-11-03", "2026-11-04"]);
});

test("dayGroups: turnuvalar tablodaki ilk görünme sırasıyla, grup içi oynanış sırasına göre", () => {
  const list = buildMatches(data([
    m({ turnuva_id: "t1", sira: "2", oyuncu1_id: "a", oyuncu2_id: "b" }),
    m({ turnuva_id: "t2", sira: "1", oyuncu1_id: "a", oyuncu2_id: "b" }),
    m({ turnuva_id: "t1", sira: "1", oyuncu1_id: "a", oyuncu2_id: "c" }),
    m({ turnuva_id: "t1", sira: "9", tarih: "05.11.2026", oyuncu1_id: "b", oyuncu2_id: "c" }),
  ]));
  const groups = quiet(() => dayGroups(list, "2026-11-04"));
  assert.deepEqual(groups.map((g) => g.tournament.id), ["t1", "t2"]);
  assert.deepEqual(groups[0].matches.map((x) => x.order), [1, 2]);
  assert.equal(groups[1].matches.length, 1);
});

test("defaultDay: bugünden önceki en son gün, yoksa ilk gün, hiç gün yoksa boş", () => {
  const days = ["2026-11-03", "2026-11-04"];
  assert.equal(defaultDay(days, new Date(2026, 10, 10)), "2026-11-04");
  assert.equal(defaultDay(days, new Date(2026, 10, 3)), "2026-11-03");
  assert.equal(defaultDay(days, new Date(2026, 9, 1)), "2026-11-03");
  assert.equal(defaultDay([], new Date(2026, 10, 10)), "");
});

test("featuredMatch: en ileri tur; eşitse listedeki ilk; boşsa undefined", () => {
  const list = buildMatches(data([
    m({ tur: "Son 16", oyuncu1_id: "a", oyuncu2_id: "c" }),
    m({ tur: "Yarı final", oyuncu1_id: "b", oyuncu2_id: "c" }),
    m({ tur: "Yarı final", oyuncu1_id: "a", oyuncu2_id: "b" }),
  ]));
  assert.equal(featuredMatch(list).id, "t1~b~c");
  assert.equal(featuredMatch([]), undefined);
});

test("tournamentRules: genel (turnuva_id boş) ve turnuvaya özel satırlar; tur doluysa format", () => {
  const rules = [
    { turnuva_id: "", tur: "", kural_tr: "Genel kural" },
    { turnuva_id: "t1", tur: "Final", kural_tr: "3 set" },
    { turnuva_id: "t1", tur: "", kural_tr: "Tek eleme" },
    { turnuva_id: "t2", tur: "Final", kural_tr: "Başka turnuva" },
  ];
  const r = tournamentRules(data([], rules), "t1");
  assert.deepEqual(r.formats.map((x) => x.kural_tr), ["3 set"]);
  assert.deepEqual(r.rules.map((x) => x.kural_tr), ["Genel kural", "Tek eleme"]);
});
