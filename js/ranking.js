// Points and rankings, computed from the rows of the club's Google Sheet.
// Pure functions: no DOM, so they run in the browser and under `node --test`.

export const CHAMPION = "Şampiyon";
export const WITHDRAWN = "Çekildi";

const ISO_DATE = /^(\d{4})-(\d{1,2})-(\d{1,2})$/;
const TR_DATE = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/;
export const MONTH_ONLY = /^(\d{1,2})[./](\d{4})$/;

// Sheets in Turkish locale exports dates as 02.11.2026; ISO is accepted too.
// "03.2027" (day not known yet) reads as the 1st of that month.
export function parseDate(s) {
  const t = String(s ?? "").trim();
  let m, y, mo, d;
  if ((m = t.match(ISO_DATE))) [, y, mo, d] = m;
  else if ((m = t.match(TR_DATE))) [, d, mo, y] = m;
  else if ((m = t.match(MONTH_ONLY))) [, mo, y, d] = [...m, 1];
  else return null;
  const date = new Date(+y, +mo - 1, +d);
  return date.getMonth() === +mo - 1 && date.getDate() === +d ? date : null;
}

// Cells arrive as displayed: Turkish "2,5" / "2.000", English "2,000.00", sometimes "%65".
// Pure 3-digit grouping is thousands; otherwise the last separator is the decimal point.
export function toNumber(s) {
  let t = String(s ?? "").replace(/[\s%]/g, "");
  if (!t) return NaN;
  if (/^\d{1,3}([.,]\d{3})+$/.test(t)) return Number(t.replace(/[.,]/g, ""));
  t = t.lastIndexOf(",") > t.lastIndexOf(".") ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
  return Number(t);
}

export const pointsFor = (level, ratio) => Math.round((level * ratio) / 100);

const time = (t) => parseDate(t.tarih)?.getTime() ?? -Infinity;

// Valid result rows joined with their player and tournament; one entry per
// player per tournament (the highest round wins if a row was entered twice).
function entries(data) {
  const players = new Map(data.players.map((p) => [p.id, p]));
  const tournaments = new Map(data.tournaments.map((t) => [t.id, t]));
  const ratios = new Map();
  for (const r of data.ratios) {
    const n = toNumber(r.oran);
    if (r.tur && !Number.isNaN(n)) ratios.set(r.tur, n);
  }
  const best = new Map();
  for (const row of data.results) {
    const player = players.get(row.oyuncu_id);
    const tournament = tournaments.get(row.turnuva_id);
    const ratio = ratios.get(row.tur);
    const level = toNumber(tournament?.puan);
    if (!player || !tournament || ratio === undefined || Number.isNaN(level)
        || player.cinsiyet !== tournament.cinsiyet) {
      console.warn("Sonuç satırı atlandı:", row);
      continue;
    }
    const key = `${tournament.id}\u0000${player.id}`;
    if ((best.get(key)?.ratio ?? -1) >= ratio) continue;
    best.set(key, { player, tournament, round: row.tur, ratio, points: pointsFor(level, ratio) });
  }
  return [...best.values()];
}

export function standings(data, season, gender, { excludeTournamentId } = {}) {
  const byPlayer = new Map();
  for (const e of entries(data)) {
    const t = e.tournament;
    if (t.donem !== season || t.cinsiyet !== gender || t.id === excludeTournamentId) continue;
    const row = byPlayer.get(e.player.id) ?? { player: e.player, points: 0, played: 0, titles: 0, rank: 0 };
    row.points += e.points;
    if (e.round !== WITHDRAWN) row.played += 1;
    if (e.round === CHAMPION) row.titles += 1;
    byPlayer.set(e.player.id, row);
  }
  const rows = [...byPlayer.values()].sort((a, b) =>
    b.points - a.points || b.titles - a.titles || a.player.ad.localeCompare(b.player.ad, "tr"));
  rows.forEach((r, i) => { r.rank = i + 1; });
  return rows;
}

export function rankingWithMovement(data, season, gender) {
  const current = standings(data, season, gender);
  const played = [...new Set(entries(data)
    .map((e) => e.tournament)
    .filter((t) => t.donem === season && t.cinsiyet === gender))];
  if (played.length < 2) return current.map((r) => ({ ...r, change: null }));
  const latest = played.reduce((a, b) => (time(b) > time(a) ? b : a));
  const before = new Map(standings(data, season, gender, { excludeTournamentId: latest.id })
    .map((r) => [r.player.id, r.rank]));
  return current.map((r) => ({
    ...r,
    change: before.has(r.player.id) ? before.get(r.player.id) - r.rank : null,
  }));
}

export function playerHistory(data, playerId) {
  return entries(data)
    .filter((e) => e.player.id === playerId)
    .sort((a, b) => time(b.tournament) - time(a.tournament))
    .map(({ tournament, round, points }) => ({ tournament, round, points }));
}

export function seasons(data) {
  const latest = new Map();
  for (const t of data.tournaments) {
    if (!t.donem) continue;
    latest.set(t.donem, Math.max(latest.get(t.donem) ?? -Infinity, time(t)));
  }
  return [...latest.keys()].sort((a, b) => latest.get(b) - latest.get(a) || b.localeCompare(a, "tr"));
}

export function currentSeason(data) {
  const played = entries(data).map((e) => e.tournament);
  if (played.length) return played.reduce((a, b) => (time(b) > time(a) ? b : a)).donem;
  return seasons(data)[0] ?? null;
}

const ROUND_ORDER = [CHAMPION, "Finalist", "Yarı final", "Çeyrek final", "Son 16", "Son 32", "Son 64", WITHDRAWN];

// Best round reached in a playerHistory() list; unknown round names rank last.
export function bestRound(history) {
  const rank = (r) => (ROUND_ORDER.includes(r) ? ROUND_ORDER.indexOf(r) : ROUND_ORDER.length);
  return history.reduce((best, h) => (best === null || rank(h.round) < rank(best) ? h.round : best), null);
}
