import { test } from "node:test";
import assert from "node:assert/strict";
import { mediaItems } from "../js/media.js";

const row = (extra) => ({ tarih: "26.10.2026", tur: "video", link: "assets/media/a.mp4", poster: "assets/media/a.jpg",
  baslik_tr: "Başlık", baslik_en: "Title", aciklama_tr: "", aciklama_en: "", ...extra });
const quiet = (fn) => {
  const warn = console.warn;
  console.warn = () => {};
  try { return fn(); } finally { console.warn = warn; }
};

test("video: yerel dosya yolu ve poster kabul edilir", () => {
  const [v] = mediaItems([row()]);
  assert.equal(v.kind, "video");
  assert.equal(v.src, "assets/media/a.mp4");
  assert.equal(v.poster, "assets/media/a.jpg");
  assert.equal(v.row.baslik_tr, "Başlık");
});

test("video: posteri yoksa ya da geçersizse poster null", () => {
  assert.equal(mediaItems([row({ poster: "" })])[0].poster, null);
  assert.equal(mediaItems([row({ poster: "https://evil.example/x.jpg" })])[0].poster, null);
});

test("instagram: gönderi linkinden kısa kod ve gömme adresi çıkar", () => {
  const [p] = mediaItems([row({ tur: "instagram", link: "https://www.instagram.com/p/De6cOunRAF0/", poster: "" })]);
  assert.equal(p.kind, "instagram");
  assert.equal(p.permalink, "https://www.instagram.com/p/De6cOunRAF0/");
  assert.equal(p.embed, "https://www.instagram.com/p/De6cOunRAF0/embed/");
});

test("instagram: ?img_index, hesap öneki ve reel kabul edilir", () => {
  const embeds = mediaItems([
    row({ tur: "instagram", link: "https://www.instagram.com/p/DezMjOlDEXk/?img_index=1" }),
    row({ tur: "instagram", link: "https://www.instagram.com/sauteniskulubu/p/AbC_d-1/" }),
    row({ tur: "instagram", link: "https://www.instagram.com/reel/XyZ123/" }),
  ]).map((m) => m.embed).sort();
  assert.deepEqual(embeds, [
    "https://www.instagram.com/p/AbC_d-1/embed/",
    "https://www.instagram.com/p/DezMjOlDEXk/embed/",
    "https://www.instagram.com/reel/XyZ123/embed/",
  ]);
});

test("güvensiz ya da bozuk satırlar atlanır", () => {
  const bad = [
    row({ link: "javascript:alert(1)" }),
    row({ link: "https://evil.example/a.mp4" }),
    row({ link: "assets/media/../../x.mp4" }),
    row({ link: "assets/media/a.exe" }),
    row({ tur: "instagram", link: "https://instagram.com.evil.example/p/abc/" }),
    row({ tur: "instagram", link: "https://www.instagram.com/p/abc/embed/?x=<script>" }),
    row({ tur: "instagram", link: "http://www.instagram.com/p/abc/" }),
    row({ tur: "gif" }),
    row({ link: "" }),
  ];
  assert.equal(quiet(() => mediaItems([...bad, row()])).length, 1);
});

test("en yeni tarih önce, tarihsiz satır sonda", () => {
  const items = mediaItems([
    row({ tarih: "22.10.2026", baslik_tr: "eski" }),
    row({ tarih: "", baslik_tr: "tarihsiz" }),
    row({ tarih: "26.10.2026", baslik_tr: "yeni" }),
  ]);
  assert.deepEqual(items.map((m) => m.row.baslik_tr), ["yeni", "eski", "tarihsiz"]);
});
