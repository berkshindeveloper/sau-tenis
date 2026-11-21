# SAÜ Tenis Sitesi — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** SAÜ Tenis Kulübü için iki dilli, koyu ATP tarzı statik bir site. Verisini Google E-Tablo'dan okur ve sıralamayı kendisi hesaplar.

**Architecture:** Derleme adımı olmayan düz HTML/CSS ve ES module JS kullanılır. Saf mantık (`js/ranking.js`, `js/ui.js`) DOM'a dokunmaz ve `node --test` ile test edilir. Sayfa dosyaları (`js/*.page.js`) veriyi `js/data.js` ile yükler, mantığı çağırır ve DOM'u kurar. Veri kaynağı Google E-Tablo'nun yayınlanmış CSV'leridir. URL'ler boşsa yerel `data/*.csv` örnek dosyaları okunur.

**Tech Stack:** HTML, CSS, vanilla JS (ES modules), PapaParse 5 (cdnjs), flag-icons 7 (jsdelivr), Google Fonts (Barlow Condensed, Inter), Node `node --test`, Python `http.server` (yerel), GitHub Pages.

**Spec:** `saü_tenis_website/docs/2026-11-21-site-design.md`

## Global Constraints
- Proje kökü: `C:\Users\berkc\OneDrive\Desktop\Claude setup\saü_tenis_website\`. Tüm yollar bu köke göreli.
- Derleme adımı ve npm bağımlılığı yok. `package.json` sadece `{"type":"module","scripts":{"test":"node --test tests/"}}` içerir.
- Dış kaynaklar sadece cdnjs (PapaParse), jsdelivr (flag-icons) ve Google Fonts'tan gelir.
- Renkler: zemin `#0B0F14`, kart `#121821`, yazı `#F4F6F8`, ikincil `#8B95A3`, çizgi `rgba(255,255,255,.07)`, çizgi-2 `rgba(255,255,255,.16)`, neon `#B6FB0A` (sadece vurgu), düşüş `#ff6b6b`.
- Yazı tipleri: başlık, sıra ve puanlarda Barlow Condensed 600/700/800; metinde Inter 400/500/600.
- Başlangıç stili: `mockup/yonler.html` içindeki `.t1` değişkenleri ve bileşen stilleri.
- ATP'nin logosu, adı ve "Creato Display" fontu kullanılmaz. Sadece düzen alınır.
- Dil: varsayılan `tr`, ikinci dil `en`. Tablodaki çift dilli alanlarda `_en` boşsa `_tr` gösterilir.
- Puan formülü: `Math.round(turnuva.puan * oran / 100)`. Varsayılan oranlar: Şampiyon 100, Finalist 65, Yarı final 40, Çeyrek final 20, Son 16 10, Son 32 5, Son 64 2.5, Çekildi 0.
- Çekildi (W/O, ATP kuralı): 0 puan, sıralamada en altta 0 ile görünür, `played`'e eklenmez. 3.lük maçı puanı etkilemez.
- Sıralama ölçütleri: puan (azalan), sonra şampiyonluk sayısı (azalan), sonra ad (`localeCompare(…, "tr")`). Sıra numaraları ardışıktır, eşitlikte ortak sıra verilmez.
- Tablodan gelen metin her zaman `textContent` ile basılır. Tablodan gelen link sadece `http:`/`https:` ise kullanılır.
- Bayrak sınıfı sadece `/^[a-z]{2}$/` kalıbına uyan kod için eklenir (`fi fi-xx`).
- Mobil 390 px genişlikte yatay kaydırma olmamalı.
- *Claude'un kararı:* Turnuvaların `durum` sütunu sadece bilgi amaçlı. Sonuç satırı varsa puan sayılır. Takvimde yaklaşan/geçmiş ayrımı tarihe göre yapılır.

## Review Focus
1. **Türkçe yerel ayarlı CSV:** Tablo TR ayarında olduğu için tarih `14.12.2026`, sayı `2,5` ya da `2.000` gelebilir. Doğru okunmalı. → Görev 1, `parseDate`/`toNumber` testleri.
2. **Tekrarlanan ya da tutarsız sonuç satırı:** Aynı oyuncu aynı turnuvada iki kez girilirse bir kez sayılır, en yüksek tur geçerli olur. Kadın oyuncu erkek turnuvasına girilmişse satır atlanır. → Görev 1 testleri.
3. **Tablodaki HTML veya `javascript:` linki:** Metin olarak görünür, link düşürülür. → Görev 2, `safeUrl` testleri + Görev 4 tarayıcı kontrolü.
4. **Boş durumlar:** Yeni dönemde sonuç yoksa, `?id=` bilinmiyorsa ya da CSV yüklenemezse boş sayfa yerine mesaj çıkar. → Görev 4–6 tarayıcı kontrolleri.
5. **Dağınık başlık ve satırlar:** `"Ad "`, `"ULKE"` gibi başlıklar ya da Sheets'in sondaki boş satırları kırpılır ve atlanır. → Görev 2, `normalizeRows` testi.

---

### Görev 1: Puan ve sıralama mantığı

**Files:**
- Create: `package.json`, `.gitignore`, `js/ranking.js`
- Test: `tests/ranking.test.js`

**Interfaces:**
- Consumes: yok.
- Produces (hepsi `js/ranking.js` export'u). `Data` = `{ players, tournaments, results, ratios, events }`. Her biri CSV'den gelen, değerleri string olan satır nesnelerinin dizisidir. Sütun adları spec'teki E-Tablo yapısıyla aynıdır.
  - `parseDate(s: string) -> Date | null`: `YYYY-MM-DD` ve `DD.MM.YYYY` kabul eder, gerisi `null`.
  - `toNumber(s: string) -> number`: `"2,5"→2.5`, `"2.000"→2000`, `"2000"→2000`, `"1.234,5"→1234.5`, boş ya da geçersizse `NaN`.
  - `pointsFor(level: number, ratio: number) -> number`
  - `standings(data, season: string, gender: "E"|"K", opts?: { excludeTournamentId?: string }) -> Row[]`, `Row = { player, points: number, played: number, titles: number, rank: number }`
  - `rankingWithMovement(data, season, gender) -> (Row & { change: number | null })[]`
  - `playerHistory(data, playerId: string) -> { tournament, round: string, points: number }[]` (tarihe göre yeniden eskiye)
  - `seasons(data) -> string[]` (en yeni önce; sıra, o dönemdeki en geç turnuva tarihine göre)
  - `currentSeason(data) -> string | null` (sonucu olan en son tarihli turnuvanın dönemi; yoksa `seasons(data)[0] ?? null`)

- [ ] **Step 1: Projeyi başlat.** Kökte `git init` çalıştır. `package.json`'u Global Constraints'teki içerikle oluştur. `.gitignore`: `.playwright-mcp/`, `ham/`, `logo bgsiz.png`, `www.atptour.com_*.png`, `design`.

- [ ] **Step 2: Failing testleri yaz** (`tests/ranking.test.js`, `node:test` + `node:assert/strict`). Fixture: 2000 puanlık `t1` (2026-Güz, E, tarih `02.11.2026`), 1000 puanlık `t2` (2026-Güz, E, tarih `2026-12-14`), K turnuvası `k1`, varsayılan oranlar.
```js
test("parseDate TR ve ISO", () => {
  assert.equal(parseDate("02.11.2026").toISOString().slice(0,10), "2026-11-02");
  assert.equal(parseDate("2026-12-14").getMonth(), 11);
  assert.equal(parseDate("yarın"), null);
});
test("toNumber TR biçimleri", () => {
  assert.equal(toNumber("2,5"), 2.5); assert.equal(toNumber("2.000"), 2000);
  assert.equal(toNumber("1.234,5"), 1234.5); assert.ok(Number.isNaN(toNumber("")));
});
test("2000'lik turnuva puanları", () => {
  // t1: elijah Şampiyon, yunaz Finalist, deniz Çeyrek final, zaidan Son 32
  const r = standings(data, "2026-Güz", "E", { excludeTournamentId: "t2" });
  assert.deepEqual(r.map(x => [x.player.id, x.points]),
    [["elijah",2000],["yunaz",1300],["deniz",400],["zaidan",100]]);
  assert.equal(r[0].titles, 1); assert.equal(r[0].rank, 1);
});
test("bilinmeyen oyuncu/turnuva/tur ve yanlış cinsiyet atlanır", () => { /* hayalet, t9, "Kupa", K oyuncusu t1'de → standings uzunluğu değişmez */ });
test("aynı turnuvada tekrar eden satır bir kez, en yüksek tur", () => { /* yunaz t1'de hem Finalist hem Son 16 → 1300, played 1 */ });
test("eşit puanda şampiyonluk sonra ad", () => { /* iki oyuncu 1300'de; şampiyonluğu olan önde; ikisi de yoksa alfabetik */ });
test("hareket: son turnuva hariç önceki sıraya göre", () => {
  // t2: deniz Şampiyon (+1000) → deniz 1400 ile 2. (önceki 3.) → change 1; yunaz 2.→3. → -1; elijah 0
  const r = rankingWithMovement(data, "2026-Güz", "E");
  assert.equal(r.find(x => x.player.id === "deniz").change, 1);
  assert.equal(r.find(x => x.player.id === "yunaz").change, -1);
  assert.equal(r.find(x => x.player.id === "elijah").change, 0);
});
test("Çekildi 0 puan, en altta, played 0", () => { /* gokay t1 Çekildi → points 0, played 0, son sırada; iki 0 puanlı ada göre */ });
test("dönemin ilk turnuvasında change null", () => { /* sadece t1 varken hepsi null */ });
test("yeni giren oyuncunun change'i null", () => { /* sadece t2'de oynayan */ });
test("seasons tarih sırasına göre", () => { /* 2027-Bahar (Mart 2027), 2026-Yaz (Temmuz 2026), 2026-Güz → ["2027-Bahar","2026-Güz","2026-Yaz"] */ });
test("playerHistory yeniden eskiye", () => { /* deniz → [t2 Şampiyon 1000, t1 Çeyrek final 400] */ });
```

- [ ] **Step 3: Testlerin kırıldığını gör.** Run: `npm test`. Expected: FAIL (`Cannot find module ../js/ranking.js`).

- [ ] **Step 4: `js/ranking.js`'i yaz.** Interfaces'teki imzalarla. Oranlar `ratios` satırlarından `Map(tur → toNumber(oran))` olarak kurulur. Geçersiz satırlar `console.warn` ile atlanır. `rankingWithMovement`: dönem+cinsiyetteki sonucu olan turnuvalardan en geç tarihlisini bulur, onu hariç tutup `standings`'i tekrar çalıştırır. `change = öncekiSıra - şimdikiSıra`. Önceki listede yoksa ya da sonuçlu tek turnuva varsa `null`.

- [ ] **Step 5: Testleri geçir.** Run: `npm test`. Expected: tüm testler PASS.

- [ ] **Step 6: Commit.** `git add -A && git commit -m "feat: puan ve sıralama mantığı"`

---

### Görev 2: Veri yükleme, yardımcılar, örnek veri

**Files:**
- Create: `js/config.js`, `js/data.js`, `js/ui.js`, `data/oyuncular.csv`, `data/turnuvalar.csv`, `data/sonuclar.csv`, `data/etkinlikler.csv`, `data/puanlar.csv`
- Test: `tests/ui.test.js`, `tests/data.test.js`

**Interfaces:**
- Consumes: Görev 1'deki `Data` biçimi.
- Produces:
  - `js/config.js`: `export const SHEETS = { players: "", tournaments: "", results: "", ratios: "", events: "" }`. Boş URL'de `data/<dosya>.csv` kullanılır (players→oyuncular, tournaments→turnuvalar, results→sonuclar, ratios→puanlar, events→etkinlikler). Ayrıca `export const CONTACT = { instagram: "", whatsapp: "" }` (whatsapp: ülke kodlu numara, sadece rakam).
  - `js/data.js`: `normalizeRows(rows: object[]) -> object[]` (anahtarlar `trim().toLowerCase()`, değerler `trim()`, tüm değerleri boş satırlar atılır). `loadData() -> Promise<{ data: Data, failed: string[] }>`: global `Papa` ile `download: true, header: true, skipEmptyLines: true`. Yüklenemeyen koleksiyon `[]` olur ve adı `failed`'a eklenir.
  - `js/ui.js` (DOM'suz ve test edilebilir olanlar): `safeUrl(s) -> string | null`, `flagClass(code) -> string | null` (`"TR"→"fi fi-tr"`), `fmtPoints(n, lang) -> string` (`tr`: `2.000`, `en`: `2,000`), `field(row, base, lang) -> string` (`row[base+"_"+lang] || row[base+"_tr"] || ""`), `el(tag, attrs?, ...children) -> HTMLElement` (metin çocukları `textContent` ile eklenir, `innerHTML` kullanılmaz).

- [ ] **Step 1: Failing testleri yaz.**
```js
// tests/ui.test.js
assert.equal(safeUrl("javascript:alert(1)"), null);
assert.equal(safeUrl("https://forms.gle/x"), "https://forms.gle/x");
assert.equal(safeUrl(""), null);
assert.equal(flagClass("TR"), "fi fi-tr"); assert.equal(flagClass("x\" onload"), null); assert.equal(flagClass(""), null);
assert.equal(fmtPoints(2000, "tr"), "2.000"); assert.equal(fmtPoints(2000, "en"), "2,000");
assert.equal(field({ baslik_tr: "Kış", baslik_en: "" }, "baslik", "en"), "Kış");
// tests/data.test.js
assert.deepEqual(normalizeRows([{ "Ad ": " Elijah ", ULKE: "GB" }, { "Ad ": "", ULKE: "" }]), [{ ad: "Elijah", ulke: "GB" }]);
```

- [ ] **Step 2: Kırıldığını gör.** Run: `npm test`. Expected: FAIL (modül yok).

- [ ] **Step 3: `js/config.js`, `js/data.js`, `js/ui.js`'i yaz.** `el` tarayıcıda kullanılır. Node testinde import edilebilmesi için `document`'a sadece çağrıldığında dokunmalı.

- [ ] **Step 4: Örnek CSV'leri yaz.** Başlıklar spec'teki E-Tablo sütunlarıyla birebir aynı.
  - `oyuncular.csv`, `turnuvalar.csv`, `sonuclar.csv`: **gerçek Kasım 2026 verisi** (spec'teki "Kasım 2026 turnuvasının gerçek sonuçları" bölümü): 17 erkek, 5 kadın, `ulke` boş. Turnuvalar `kasim26-e` ve `kasim26-k`, 2000 puan, `02.11.2026`, 2026-Güz, Bitti. Ek olarak örnek bir yaklaşan 1000'lik (`14.12.2026`), README'de "örnek" diye işaretli.
  - `puanlar.csv`: varsayılan oranlar, ondalık `2,5` biçiminde (TR ayarını taklit eder).
  - `etkinlikler.csv`: iki örnek; biri `link` sütununda `javascript:alert(1)` içerir (Review Focus 3 için, yayından önce silinir).

- [ ] **Step 5: Testleri geçir.** Run: `npm test`. Expected: PASS.

- [ ] **Step 6: Commit.** `git commit -am`, yeni dosyalar `git add` ile: `"feat: veri yükleme, yardımcılar ve örnek veri"`

---

### Görev 3: Ortak görünüm, dil ve varlıklar

**Files:**
- Create: `css/site.css`, `js/i18n.js`, `i18n/tr.json`, `i18n/en.json`, `assets/logo.png`, `assets/favicon.png`, `assets/apple-touch-icon.png`, `_shell.html` (sadece kopyalanacak header/footer kalıbı)
- Source: `../ppi-sakarya/static/js/i18n.js`, `mockup/yonler.html`, `logo bgsiz.png`

**Interfaces:**
- Produces:
  - `window.I18n` → `{ t(key), apply(root?), setLang(lang), lang, ready: Promise }`. Her dil değişiminde `document`'a `langchange` olayı gönderir.
  - CSS sınıfları (sayfalar bunları kullanır): `.nav`, `.hero`, `.sec`, `.h`, `.tabs`/`.tabs .on`, `.sel`, `.rank-table` (+ `tr.top`, `tr.small`, `.rk`, `.mv.up`/`.mv.dn`, `.pl`, `.pts`, `.cnt`), `.cards`/`.card`/`.badge`, `.empty` (boş durum ve hata mesajı), `.btn`/`.btn-neon`, `.footer`.
  - Ortak header (logo → `index.html`; menü: Sıralama, Takvim, Kulüp → `index.html#kulup`, Kortlar → `index.html#kortlar`; `TR | EN` düğmeleri `data-set-lang`) ve footer (Instagram, WhatsApp, © yıl). Aktif menü öğesi `aria-current="page"` ile işaretlenir.

- [ ] **Step 1: Logoyu hazırla.** Python+PIL ile `logo bgsiz.png`'i bbox `(358,662,2894,2544)` ile kırp. Çıktılar: 640 px genişlikte `assets/logo.png`; 64×64 `favicon.png` ve 180×180 `apple-touch-icon.png` (sadece top ve raket kısmı, `#0B0F14` zemin üstünde).
- [ ] **Step 2: `js/i18n.js`.** PPI dosyasını kopyala. Değişiklikler: `SUPPORTED = ["tr","en"]`, varsayılan `"tr"`, `STORAGE_KEY = "sautenis-lang"`, fetch `` `i18n/${next}.json` `` (göreli).
- [ ] **Step 3: `css/site.css`.** Mockup'taki `.t1` değişkenlerini `:root`'a taşı. Bileşenler mockup'tan alınır; tablo sınıfı `table` yerine `.rank-table`. Mobil: 600 px altında menü yatay kaydırılabilir tek satır olur (hamburger yok), tabloda `Turnuva` sütunu gizlenir. `prefers-reduced-motion` desteklenir.
- [ ] **Step 4: `i18n/tr.json` ve `en.json`.** Header, footer ve tüm sayfa metinleri. Kort ve kulüp metinleri yer tutucu: `"[Kort sayısı]"` gibi köşeli parantezle, sonradan kolay bulunsun diye.
- [ ] **Step 5: `_shell.html`.** Her sayfanın `<head>` (fontlar, flag-icons, PapaParse `https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.4.1/papaparse.min.js`, favicon, `site.css`, `i18n.js`), header ve footer kalıbı. Sayfalar bunu kopyalar.
- [ ] **Step 6: Commit.** `"feat: ortak görünüm, dil sistemi ve logo"`

---

### Görev 4: Sıralama sayfası

**Files:** Create: `siralama.html`, `js/siralama.page.js`

**Interfaces:**
- Consumes: `loadData`, `rankingWithMovement`, `seasons`, `currentSeason`, `el`, `flagClass`, `fmtPoints`, `I18n`.
- Produces: URL durumu `siralama.html?g=E|K&d=<dönem>` (paylaşılabilir). Oyuncu linki `oyuncu.html?id=<id>`.

- [ ] **Step 1: Sayfayı kur.** Başlık "SIRALAMA", sağda dönem `<select>` (varsayılan `currentSeason`). Altında Erkekler/Kadınlar sekmeleri (`role="tablist"`, klavye ile değişir). Tablo: Sıra | ↑↓ | Oyuncu (bayrak + ad, link) | Puan | Turnuva. İlk 3'te `.top`, 11. satırdan itibaren `.small`. `change > 0` → `▲n` `.up`, `< 0` → `▼n` `.dn`, `0`/`null` → boş. `langchange` olunca yeniden çizilir.
- [ ] **Step 2: Boş ve hata durumları.** O dönem ve cinsiyette satır yoksa `.empty` içinde "Bu dönemde henüz sonuç yok". `failed` doluysa üstte "Veriler şu an yüklenemedi, biraz sonra tekrar deneyin" mesajı.
- [ ] **Step 3: Tarayıcıda doğrula.** `python -m http.server 8765` → Playwright ile `siralama.html` 1440 px ve 390 px. Beklenen: Elijah 2.000 ile 1. ve neon; Yaşar ve Gökay en altta 0; `?g=K`'da Melisa 1.; `?d=2030-Bahar` boş durum mesajını gösterir; EN'de başlıklar İngilizce ve puan `2,000`; 390 px'de yatay kaydırma yok (`document.documentElement.scrollWidth <= 390`); konsolda hata yok.
- [ ] **Step 4: Commit.** `"feat: sıralama sayfası"`

---

### Görev 5: Oyuncu profili

**Files:** Create: `oyuncu.html`, `js/oyuncu.page.js`

**Interfaces:** Consumes: `loadData`, `playerHistory`, `rankingWithMovement`, `currentSeason`, `field`, `el`, `flagClass`, `fmtPoints`.

- [ ] **Step 1: Sayfayı kur.** ATP oyuncu sayfası düzeni. Üstte büyük ad (Barlow 800), bayrak, bu dönemki sıra (`#n`, neon) ve puan, en iyi derece (geçmişteki en yüksek tur). Altında geçmiş tablosu: Tarih | Turnuva (seviye rozetiyle) | Tur | Puan. Sayfa başlığı oyuncu adı olur.
- [ ] **Step 2: Boş durumlar.** `id` yoksa ya da bilinmiyorsa "Oyuncu bulunamadı" + sıralamaya dönüş linki. Bu dönem sonucu yoksa sıra yerine "Bu dönem sıralamada yok".
- [ ] **Step 3: Tarayıcıda doğrula.** `oyuncu.html?id=elijah` geçmişi gösterir; `?id=yok` mesaj gösterir; 390 px'de taşma yok.
- [ ] **Step 4: Commit.** `"feat: oyuncu profili"`

---

### Görev 6: Takvim

**Files:** Create: `takvim.html`, `js/takvim.page.js`

**Interfaces:** Consumes: `loadData`, `parseDate`, `field`, `safeUrl`, `el`.

- [ ] **Step 1: Sayfayı kur.** Turnuvalar ve etkinlikler tek listede birleşir. "Yaklaşan" listesinde tarih ≥ bugün, eskiden yeniye, ATP takvimi gibi ay başlıklarıyla gruplanır (`Intl.DateTimeFormat(lang, {month:"long", year:"numeric"})`). "Geçmiş" listesinde yeniden eskiye, varsayılan kapalı (`<details>`). Turnuva satırında seviye rozeti (`.badge`, ör. 2000), cinsiyet etiketi, tarih ve yer bulunur. Geçmiş turnuvada "Sonuçlar" → `siralama.html?d=<dönem>&g=<cinsiyet>`. `kayit_linki`/`link` sadece `safeUrl` geçerse buton olur. Tarihi okunamayan satır atlanır ve uyarı yazılır.
- [ ] **Step 2: Tarayıcıda doğrula.** Örnek veride 14 Aralık turnuvası "Yaklaşan"da ve 1000 rozetli. `javascript:` linkli etkinlikte buton yok. Etkinlik başlığına `<b>x</b>` yazılırsa ekranda aynen metin olarak görünür. 390 px'de taşma yok.
- [ ] **Step 3: Commit.** `"feat: takvim sayfası"`

---

### Görev 7: Ana sayfa

**Files:** Create: `index.html`, `js/home.page.js`

**Interfaces:** Consumes: `loadData`, `rankingWithMovement`, `currentSeason`, `parseDate`, `field`, `safeUrl`, `el`, `flagClass`, `fmtPoints`, `CONTACT`.

- [ ] **Step 1: Kapak.** `<video class="hero-video" autoplay muted loop playsinline poster="assets/hero.jpg">` + `<source src="assets/hero.mp4">`. Dosya yoksa ya da `prefers-reduced-motion` açıksa video gizlenir ve mockup'taki kort çizgisi SVG deseni görünür. Üstünde logo ve "Sakarya Üniversitesi Tenis Kulübü".
- [ ] **Step 2: Bölümler,** sırasıyla: `#kulup` (hakkında metni + "Bize katıl" WhatsApp butonu → `https://wa.me/<CONTACT.whatsapp>`, numara boşsa buton gizli), `#kortlar` (bilgi kartları: kort sayısı, zemin, saatler, başvuru; Google Maps iframe yer tutucusu `loading="lazy"`; galeri ızgarası, fotoğraflar gelene kadar gizli), Yaklaşan (en yakın 3, Görev 6'daki kart görünümüyle), Sıralama önizlemesi (E ve K ilk 5 yan yana; mobilde alt alta; "Tüm sıralama →" linki).
- [ ] **Step 3: Tarayıcıda doğrula.** 1440 ve 390 px tam sayfa ekran görüntüsü. Menüdeki "Kortlar" `#kortlar`'a kayar. TR/EN geçişi tüm metinleri değiştirir. Konsolda hata yok. Ekran görüntüleri onaylı mockup'la karşılaştırılır (renkler ve tablo görünümü aynı olmalı).
- [ ] **Step 4: Commit.** `"feat: ana sayfa"`

---

### Görev 8: Güncelleme rehberi ve yayın

**Files:** Create: `README.md`, `docs/GUNCELLEME.md`

- [ ] **Step 1: `docs/GUNCELLEME.md`** (Türkçe, kod bilmeyen yönetim üyesi için). İçerik:
  1. E-Tablo kurulumu: `data/*.csv` dosyalarını aynı adlı sekmeler olarak içe aktar, `sonuclar.tur`/`oyuncu_id`/`turnuva_id` için Veri doğrulama açılır listeleri kur.
  2. Her sekmeyi Dosya → Paylaş → Web'de yayınla → sekme → CSV olarak yayınla, URL'leri `js/config.js`'e yapıştır.
  3. Yeni oyuncu, turnuva, sonuç ve etkinlik nasıl eklenir (örnek satırlarla). Turnuvanın `puan` değeri Berkcan'ın belirlediği seviyedir.
  4. Değişiklik siteye ~5 dakikada yansır.
  5. Sık hatalar: ad yerine `id` yazılmalı, tarih biçimi.
- [ ] **Step 2: `README.md`.** Yerelde çalıştırma (`python -m http.server 8765`), test (`npm test`), dosya haritası, örnek veri uyarısı. GitHub Pages yayını: kulüp hesabında repo → push → Settings → Pages → `main` / root. Kapak videosu için ffmpeg komutu: `ffmpeg -ss <başlangıç> -t 12 -i ham.mp4 -an -vf "scale=-2:720" -c:v libx264 -crf 28 -preset slow -movflags +faststart assets/hero.mp4` ve poster `ffmpeg -i assets/hero.mp4 -frames:v 1 assets/hero.jpg`.
- [ ] **Step 3: Son kontrol.** `npm test` PASS. Dört sayfa 390 ve 1440 px'de TR ve EN dillerinde gezilir, konsolda hata yok. `etkinlikler.csv`'deki `javascript:` test satırı silinir.
- [ ] **Step 4: Commit.** `"docs: güncelleme rehberi ve README"`. Push ve Pages yayını, kulüp GitHub hesabı açıldığında Berkcan ile birlikte yapılır.

---

## Kapsam dışı (bu planda yok)
- Gerçek içeriğin yerleştirilmesi: sonuçlar, kort bilgileri, metinler, fotoğraflar, drone videosu. Berkcan gönderdikçe ayrı küçük adımlarla yapılır.
- Alan adı bağlama ve tanıtım videosu.
