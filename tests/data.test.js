import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeRows } from "../js/data.js";

test("normalizeRows başlık ve değerleri kırpar, boş satırları atar", () => {
  assert.deepEqual(
    normalizeRows([{ "Ad ": " Elijah ", ULKE: "GB" }, { "Ad ": "", ULKE: " " }]),
    [{ ad: "Elijah", ulke: "GB" }],
  );
});

test("normalizeRows boş başlıklı sütunu atar", () => {
  assert.deepEqual(normalizeRows([{ id: "a", "": "x" }]), [{ id: "a" }]);
});

test("normalizeRows cinsiyeti büyük harfe çevirir", () => {
  assert.deepEqual(normalizeRows([{ id: "a", cinsiyet: " k " }]), [{ id: "a", cinsiyet: "K" }]);
});
