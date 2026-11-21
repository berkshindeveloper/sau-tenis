import { test } from "node:test";
import assert from "node:assert/strict";
import { safeUrl, flagClass, fmtPoints, field } from "../js/ui.js";

test("safeUrl sadece http(s)", () => {
  assert.equal(safeUrl("javascript:alert(1)"), null);
  assert.equal(safeUrl(" JavaScript:alert(1)"), null);
  assert.equal(safeUrl("https://forms.gle/x"), "https://forms.gle/x");
  assert.equal(safeUrl("http://a.b/c?d=1"), "http://a.b/c?d=1");
  assert.equal(safeUrl(""), null);
  assert.equal(safeUrl("forms.gle/x"), null);
});

test("flagClass sadece iki harf", () => {
  assert.equal(flagClass("TR"), "fi fi-tr");
  assert.equal(flagClass(" id "), "fi fi-id");
  assert.equal(flagClass('x" onload'), null);
  assert.equal(flagClass(""), null);
  assert.equal(flagClass("TUR"), null);
});

test("fmtPoints dile göre binlik ayırıcı", () => {
  assert.equal(fmtPoints(2000, "tr"), "2.000");
  assert.equal(fmtPoints(2000, "en"), "2,000");
  assert.equal(fmtPoints(0, "tr"), "0");
});

test("field EN boşsa TR", () => {
  assert.equal(field({ baslik_tr: "Kış", baslik_en: "" }, "baslik", "en"), "Kış");
  assert.equal(field({ baslik_tr: "Kış", baslik_en: "Winter" }, "baslik", "en"), "Winter");
  assert.equal(field({}, "baslik", "tr"), "");
});
