// Videos and Instagram posts for the home page, from the Medya tab of the club's sheet.
// Pure functions: no DOM, so they run in the browser and under `node --test`.
import { parseDate } from "./ranking.js";

// Only files the club puts in assets/media/ and https Instagram post links are trusted:
// a sheet cell never becomes an arbitrary src.
const VIDEO = /^assets\/media\/[\w.-]+\.(mp4|webm)$/i;
const IMAGE = /^assets\/media\/[\w.-]+\.(jpe?g|png|webp)$/i;
const INSTAGRAM = /^https:\/\/www\.instagram\.com\/(?:[\w.]+\/)?(p|reel)\/([\w-]+)\/?(?:\?[\w=&%-]*)?$/;

function toItem(row) {
  if (row.tur === "video" && VIDEO.test(row.link)) {
    return { kind: "video", src: row.link, poster: IMAGE.test(row.poster ?? "") ? row.poster : null, row };
  }
  const m = row.tur === "instagram" && row.link.match(INSTAGRAM);
  if (m) {
    const base = `https://www.instagram.com/${m[1]}/${m[2]}/`;
    return { kind: "instagram", permalink: base, embed: `${base}embed/`, row };
  }
  return null;
}

// Newest first; a row without a readable date goes last.
export function mediaItems(rows) {
  const items = [];
  for (const row of rows) {
    const item = toItem({ ...row, link: row.link ?? "" });
    if (!item) {
      console.warn("Medya satırı atlandı:", row);
      continue;
    }
    items.push({ ...item, time: parseDate(row.tarih)?.getTime() ?? -Infinity });
  }
  return items.sort((a, b) => (a.time === b.time ? 0 : b.time > a.time ? 1 : -1));
}
