import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseDate, toNumber, pointsFor, standings, rankingWithMovement,
  playerHistory, seasons, currentSeason, bestRound,
} from "../js/ranking.js";

const RATIOS = [
  ["Şampiyon", "100"], ["Finalist", "65"], ["Yarı final", "40"], ["Çeyrek final", "20"],
  ["Son 16", "10"], ["Son 32", "5"], ["Son 64", "2,5"], ["Çekildi", "0"],
].map(([tur, oran]) => ({ tur, oran }));

const P = (id, ad, cinsiyet = "E") => ({ id, ad, cinsiyet, ulke: "", aktif: "E" });
const T = (id, puan, tarih, donem = "2026-Güz", cinsiyet = "E") =>
  ({ id, ad_tr: id, ad_en: "", tarih, donem, cinsiyet, puan, durum: "Bitti", kayit_linki: "" });
const R = (turnuva_id, oyuncu_id, tur) => ({ turnuva_id, oyuncu_id, tur });

function mk(extraResults = [], extraTournaments = []) {
  return {
    players: [P("elijah", "Elijah"), P("yunaz", "Yunaz"), P("deniz", "Deniz"), P("zaidan", "Zaidan"),
      P("gokay", "Gökay"), P("yasar", "Yaşar"), P("newbie", "Newbie"), P("melisa", "Melisa", "K")],
    tournaments: [T("t1", "2000", "02.11.2026"), T("t2", "1000", "2026-12-14"),
      T("k1", "2000", "02.11.2026", "2026-Güz", "K"), ...extraTournaments],
    results: [R("t1", "elijah", "Şampiyon"), R("t1", "yunaz", "Finalist"),
      R("t1", "deniz", "Çeyrek final"), R("t1", "zaidan", "Son 32"), ...extraResults],
    ratios: RATIOS,
    events: [],
  };
}
const ids = (rows) => rows.map((r) => r.player.id);

test("parseDate TR ve ISO", () => {
  assert.equal(parseDate("02.11.2026").getFullYear(), 2026);
  assert.equal(parseDate("02.11.2026").getMonth(), 10);
  assert.equal(parseDate("02.11.2026").getDate(), 2);
  assert.equal(parseDate("2026-12-14").getMonth(), 11);
  assert.equal(parseDate("yarın"), null);
  assert.equal(parseDate(""), null);
  assert.equal(parseDate("31.02.2026"), null);
});

test("toNumber TR biçimleri", () => {
  assert.equal(toNumber("2,5"), 2.5);
  assert.equal(toNumber("2.000"), 2000);
  assert.equal(toNumber("2000"), 2000);
  assert.equal(toNumber("1.234,5"), 1234.5);
  assert.equal(toNumber(" 40 "), 40);
  assert.ok(Number.isNaN(toNumber("")));
  assert.ok(Number.isNaN(toNumber("abc")));
});

test("pointsFor yuvarlar", () => {
  assert.equal(pointsFor(2000, 65), 1300);
  assert.equal(pointsFor(250, 2.5), 6);
});

test("2000'lik turnuva puanları", () => {
  const r = standings(mk(), "2026-Güz", "E", { excludeTournamentId: "t2" });
  assert.deepEqual(r.map((x) => [x.player.id, x.points]),
    [["elijah", 2000], ["yunaz", 1300], ["deniz", 400], ["zaidan", 100]]);
  assert.equal(r[0].titles, 1);
  assert.equal(r[0].rank, 1);
  assert.equal(r[3].rank, 4);
  assert.equal(r[0].played, 1);
});

test("bilinmeyen oyuncu/turnuva/tur ve yanlış cinsiyet atlanır", () => {
  const data = mk([R("t1", "hayalet", "Son 16"), R("t9", "elijah", "Şampiyon"),
    R("t1", "newbie", "Kupa"), R("t1", "melisa", "Son 16")]);
  const r = standings(data, "2026-Güz", "E", { excludeTournamentId: "t2" });
  assert.deepEqual(ids(r), ["elijah", "yunaz", "deniz", "zaidan"]);
});

test("aynı turnuvada tekrar eden satır bir kez, en yüksek tur", () => {
  const r = standings(mk([R("t1", "yunaz", "Son 16")]), "2026-Güz", "E", { excludeTournamentId: "t2" });
  const y = r.find((x) => x.player.id === "yunaz");
  assert.equal(y.points, 1300);
  assert.equal(y.played, 1);
});

test("eşit puanda şampiyonluk sonra ad", () => {
  // newbie: 1000'lik şampiyon + ... ; yunaz 1300 ile eşitlemek için newbie t3 (1300 puanlık) finalist değil şampiyon
  const data = mk([R("t3", "newbie", "Şampiyon"), R("t4", "zaidan", "Finalist")],
    [T("t3", "1300", "03.11.2026"), T("t4", "1846", "04.11.2026")]);
  const r = standings(data, "2026-Güz", "E", { excludeTournamentId: "t2" });
  // newbie 1300 (1 şampiyonluk), yunaz 1300 (0), zaidan 100+1200=1300 (0) → newbie, yunaz, zaidan
  assert.deepEqual(ids(r).slice(1, 4), ["newbie", "yunaz", "zaidan"]);
});

test("Çekildi 0 puan, en altta, played 0", () => {
  const data = mk([R("t1", "yasar", "Çekildi"), R("t1", "gokay", "Çekildi")]);
  const r = standings(data, "2026-Güz", "E", { excludeTournamentId: "t2" });
  assert.deepEqual(ids(r), ["elijah", "yunaz", "deniz", "zaidan", "gokay", "yasar"]);
  const g = r.find((x) => x.player.id === "gokay");
  assert.equal(g.points, 0);
  assert.equal(g.played, 0);
});

test("hareket: son turnuva hariç önceki sıraya göre", () => {
  // t2: deniz Şampiyon (+1000) → 1400 ile 2. (önceki 3.); yunaz 2.→3.; elijah sabit
  const r = rankingWithMovement(mk([R("t2", "deniz", "Şampiyon")]), "2026-Güz", "E");
  const ch = (id) => r.find((x) => x.player.id === id).change;
  assert.equal(ch("deniz"), 1);
  assert.equal(ch("yunaz"), -1);
  assert.equal(ch("elijah"), 0);
});

test("dönemin ilk turnuvasında change null", () => {
  const r = rankingWithMovement(mk(), "2026-Güz", "E");
  assert.ok(r.length > 0);
  assert.ok(r.every((x) => x.change === null));
});

test("yeni giren oyuncunun change'i null", () => {
  const r = rankingWithMovement(mk([R("t2", "newbie", "Finalist")]), "2026-Güz", "E");
  assert.equal(r.find((x) => x.player.id === "newbie").change, null);
});

test("seasons tarih sırasına göre", () => {
  const data = mk([], [T("b27", "250", "10.03.2027", "2027-Bahar"), T("y26", "250", "10.07.2026", "2026-Yaz")]);
  assert.deepEqual(seasons(data), ["2027-Bahar", "2026-Güz", "2026-Yaz"]);
});

test("currentSeason sonucu olan en son turnuvanın dönemi", () => {
  const data = mk([], [T("b27", "250", "10.03.2027", "2027-Bahar")]);
  assert.equal(currentSeason(data), "2026-Güz");
  assert.equal(currentSeason({ ...mk(), results: [] }), "2026-Güz");
  assert.equal(currentSeason({ players: [], tournaments: [], results: [], ratios: [], events: [] }), null);
});

test("playerHistory yeniden eskiye", () => {
  const h = playerHistory(mk([R("t2", "deniz", "Şampiyon")]), "deniz");
  assert.deepEqual(h.map((x) => [x.tournament.id, x.round, x.points]),
    [["t2", "Şampiyon", 1000], ["t1", "Çeyrek final", 400]]);
});

test("bestRound tur sırasına göre en iyi derece", () => {
  assert.equal(bestRound([{ round: "Son 16" }, { round: "Yarı final" }, { round: "Çekildi" }]), "Yarı final");
  assert.equal(bestRound([{ round: "Çekildi" }]), "Çekildi");
  assert.equal(bestRound([]), null);
});

test("toNumber İngilizce yerel ayar ve yüzde işareti", () => {
  assert.equal(toNumber("2,000.00"), 2000);
  assert.equal(toNumber("2.000,00"), 2000);
  assert.equal(toNumber("2,000"), 2000);
  assert.equal(toNumber("1.5"), 1.5);
  assert.equal(toNumber("%65"), 65);
  assert.equal(toNumber("65%"), 65);
  assert.equal(toNumber("%2,5"), 2.5);
});

test("parseDate sadece ay girişini (03.2027) ayın 1'i olarak okur", () => {
  const d = parseDate("03.2027");
  assert.deepEqual([d.getFullYear(), d.getMonth(), d.getDate()], [2027, 2, 1]);
  assert.equal(parseDate("13.2027"), null);
});
