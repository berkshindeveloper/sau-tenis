# SAÜ Tenis Kulübü web sitesi

Sakarya Üniversitesi Tenis Kulübü'nün sitesi: kulüp ve kort tanıtımı, ATP usulü oyuncu sıralaması, turnuva ve etkinlik takvimi. Türkçe ve İngilizce.

Düz HTML/CSS/JS kullanılıyor, derleme adımı yok. Veriler Google E-Tablo'dan okunuyor. Yönetimin nasıl güncelleyeceği: [docs/GUNCELLEME.md](docs/GUNCELLEME.md). Tasarım kararları: [docs/2026-11-21-site-design.md](docs/2026-11-21-site-design.md).

## Yerelde çalıştırma

```powershell
cd "C:\Users\berkc\OneDrive\Desktop\Claude setup\saü_tenis_website"
python -m http.server 8766
```
Tarayıcıda `http://localhost:8766` adresini aç. Sayfayı dosyaya çift tıklayarak açma; veri okuma için sunucu gerekir.

Testler (Node 20+):
```powershell
npm test
```

## Dosya haritası

| Dosya | Ne işe yarar |
|---|---|
| `index.html`, `siralama.html`, `maclar.html`, `oyuncu.html`, `takvim.html` | Sayfalar |
| `_shell.html` | Ortak `<head>`, menü ve footer kalıbı (yeni sayfa açarken kopyala) |
| `css/site.css` | Tüm stiller ("Gece maçı" teması) |
| `i18n/tr.json`, `i18n/en.json` | Sayfa metinleri. Kort bilgileri ve kulüp metni burada (`home.*`) |
| `js/config.js` | E-Tablo CSV linkleri, Instagram ve WhatsApp |
| `js/ranking.js` | Puan ve sıralama hesabı (testli) |
| `js/matches.js` | Maç listesi, gün/turnuva gruplama ve turnuva kuralları (testli) |
| `js/media.js` | Ana sayfadaki video ve Instagram gönderileri; sadece güvenli linkleri kabul eder (testli) |
| `assets/media/` | Siteye gömülen videolar ve kapak görselleri (küçültülmüş mp4) |
| `js/calendar.js`, `js/cards.js` | Takvim ayrımı ve kart görünümü |
| `js/data.js`, `js/ui.js`, `js/shell.js`, `js/i18n.js` | Veri okuma, yardımcılar, ortak sayfa kodu, dil değiştirme |
| `js/*.page.js` | Her sayfanın kodu |
| `data/*.csv` | `config.js` linkleri boşken okunan veri; E-Tablo'ya içe aktarılacak şablon |
| `mockup/yonler.html` | Onaylanan tasarım mockup'ı |

**Veri durumu:** `data/` içindeki her şey gerçek: Kasım 2026 turnuvası (sonuçlar, maçlar, kurallar), Mart ve Mayıs 2027 turnuvaları (gün belli değil), 26 Ekim tenis kursu, 2026–2027 yönetim kadrosu.

## Yayınlama (GitHub Pages)

Site şimdilik Berkcan'ın kendi GitHub hesabında yayınlanıyor (adres: `https://<kullanıcı>.github.io/sau-tenis/`).
1. github.com → **New repository** → ad `sau-tenis`, **Public**, README eklemeden oluştur.
2. Bu klasörden: `git remote add origin https://github.com/<kullanıcı>/sau-tenis.git` ve `git push -u origin main` (ilk seferde GitHub giriş penceresi açılır).
3. Repo → **Settings → Pages → Source: Deploy from a branch → `main` / `(root)`** → Save. Bir iki dakika sonra site yayında olur.
4. Yönetim değişince repo **Settings → Transfer ownership** ile kulübün hesabına aktarılabilir (adres değişir).

## Kapak videosu

Drone videosu gelince 12 saniyelik sessiz bir döngü ve kapak görseli üret:
```powershell
ffmpeg -ss 00:00:05 -t 12 -i ham\drone.mp4 -an -vf "scale=-2:720" -c:v libx264 -crf 28 -preset slow -movflags +faststart assets\hero.mp4
ffmpeg -i assets\hero.mp4 -frames:v 1 assets\hero.jpg
```
Sonra `index.html`'deki yorum satırına alınmış `<video>` etiketini aç. Ham videolar `ham/` klasörüne konur, git'e girmez.

## Sırada ne var
Kort bilgileri, kulüp metni, oyuncu ülkeleri, Instagram/WhatsApp, kesin harita konumu, fotoğraflar ve drone videosu geldikçe yerine konacak. Ayrıca yayından önce oyunculara duyuru yapılmalı (KVKK).
