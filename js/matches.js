// Match lists and tournament rules, computed from the Maclar and Kurallar tabs of the club's sheet.
// Pure functions: no DOM, so they run in the browser and under `node --test`.
import { parseDate } from "./ranking.js";

// Latest round first; also the order used to pick the match to feature.
export const MATCH_ROUNDS = ["Final", "Üçüncülük maçı", "Yarı final", "Çeyrek final", "Son 16", "Son 32", "Son 64", "Ön tur"];
const roundRank = (r) => (MATCH_ROUNDS.includes(r) ? MATCH_ROUNDS.indexOf(r) : MATCH_ROUNDS.length);

const pair = (s) => {
  const m = String(s ?? "").trim().match(/^(\d+)-(\d+)$/);
  return m ? [+m[1], +m[2]] : null;
};

// "6-3 6-4" -> [[6,3],[6,4]]; one unreadable token drops the whole cell.
function parseGames(text) {
  const sets = String(text ?? "").split(/\s+/).filter(Boolean).map(pair);
  return sets.length && sets.every(Boolean) ? sets : [];
}

const isoDay = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Every valid match, with its tournament row, an id and its day (ISO). Scores in the sheet are
// written winner first ("6-3 6-4"); here they are turned around to player1/player2.
// The id is turnuva+oyuncu1+oyuncu2: unique in a knockout, where a pair meets once.
export function buildMatches(data) {
  const players = new Map(data.players.map((p) => [p.id, p]));
  const tournaments = new Map(data.tournaments.map((t) => [t.id, t]));
  const out = [];
  for (const row of data.matches) {
    const tournament = tournaments.get(row.turnuva_id);
    const p1 = players.get(row.oyuncu1_id);
    const p2 = players.get(row.oyuncu2_id);
    const date = parseDate(row.tarih);
    const winner = Number(row.kazanan ?? "");
    const walkover = String(row.durum ?? "").toLowerCase() === "w/o";
    if (!tournament || !row.tur || !date || !p1 || !p2 || p1 === p2 || ![0, 1, 2].includes(winner) || (walkover && !winner)) {
      console.warn("Maç satırı atlandı:", row);
      continue;
    }
    let sets = null;
    let games = [];
    if (winner && !walkover) {
      const orient = ([w, l]) => (winner === 1 ? [w, l] : [l, w]);
      const parsed = parseGames(row.oyunlar);
      const sheetSets = pair(row.setler);
      games = parsed.map(orient);
      if (sheetSets) sets = orient(sheetSets);
      else if (parsed.length) sets = orient([parsed.filter(([w, l]) => w > l).length, parsed.filter(([w, l]) => l > w).length]);
    }
    out.push({
      id: `${tournament.id}~${p1.id}~${p2.id}`,
      tournament,
      round: row.tur,
      order: Number(row.sira) || 0,
      day: isoDay(date),
      date,
      court: row.kort ?? "",
      time: String(row.saat ?? "").trim(),
      p1, p2, winner, sets, games,
      status: !winner ? "scheduled" : walkover ? "walkover" : "done",
    });
  }
  return out;
}

export const matchDays = (matches) => [...new Set(matches.map((m) => m.day))].sort();

// One group per tournament, in the order they first appear in the sheet; matches in order of play.
export function dayGroups(matches, day) {
  const groups = new Map();
  for (const m of matches.filter((x) => x.day === day)) {
    if (!groups.has(m.tournament)) groups.set(m.tournament, []);
    groups.get(m.tournament).push(m);
  }
  return [...groups].map(([tournament, list]) => ({ tournament, matches: list.sort((a, b) => a.order - b.order) }));
}

// The latest day up to today; before the first match day, the first one.
export function defaultDay(days, today = new Date()) {
  const now = isoDay(today);
  const past = days.filter((d) => d <= now);
  return past.length ? past[past.length - 1] : days[0] ?? "";
}

// The match worth showing first: the furthest round.
export const featuredMatch = (list) =>
  list.reduce((best, m) => (!best || roundRank(m.round) < roundRank(best.round) ? m : best), undefined);

// A blank turnuva_id means the row applies to every tournament; a filled `tur` makes it a round format.
export function tournamentRules(data, tournamentId) {
  const mine = data.rules.filter((r) => !r.turnuva_id || r.turnuva_id === tournamentId);
  return { formats: mine.filter((r) => r.tur), rules: mine.filter((r) => !r.tur) };
}
