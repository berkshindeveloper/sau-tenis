import { SHEETS } from "./config.js";

const LOCAL = {
  players: "data/oyuncular.csv",
  tournaments: "data/turnuvalar.csv",
  results: "data/sonuclar.csv",
  ratios: "data/puanlar.csv",
  events: "data/etkinlikler.csv",
  matches: "data/maclar.csv",
  rules: "data/kurallar.csv",
  board: "data/yonetim.csv",
  media: "data/medya.csv",
};

// Sheets headers and cells often carry stray spaces or capitals, and exports end in blank rows.
export function normalizeRows(rows) {
  return rows
    .map((row) => {
      const out = {};
      for (const [k, v] of Object.entries(row)) {
        const key = k.trim().toLowerCase();
        // E/K compare exactly elsewhere; a typed "k" must not drop a whole ranking.
        if (key) out[key] = key === "cinsiyet" ? String(v ?? "").trim().toUpperCase() : String(v ?? "").trim();
      }
      return out;
    })
    .filter((row) => Object.values(row).some(Boolean));
}

function fetchCsv(url) {
  return new Promise((resolve, reject) => {
    window.Papa.parse(url, {
      download: true,
      header: true,
      skipEmptyLines: true,
      complete: (res) => resolve(normalizeRows(res.data)),
      error: reject,
    });
  });
}

// A tab that fails to load becomes [] so the rest of the page still renders.
export async function loadData() {
  const data = {};
  const failed = [];
  await Promise.all(Object.keys(LOCAL).map(async (name) => {
    try {
      data[name] = await fetchCsv(SHEETS[name] || LOCAL[name]);
    } catch (err) {
      console.warn(`Veri yüklenemedi: ${name}`, err);
      data[name] = [];
      failed.push(name);
    }
  }));
  return { data, failed };
}
