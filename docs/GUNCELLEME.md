# Site nasıl güncellenir?

Sitedeki sıralama, turnuvalar ve etkinlikler tek bir Google E-Tablo'dan okunur. Kod bilmeye gerek yok: tabloya satır ekle, birkaç dakika sonra site güncellenir.

## 1. Tabloyu bir kez kurmak (ilk sefer)

1. Kulübün ortak Gmail hesabıyla Google E-Tablo'da yeni bir tablo aç. **Dosya → Ayarlar → Yerel ayar: Türkiye** seç (tarih ve sayı biçimleri buna göre okunur).
2. Dokuz sekme oluştur: `Oyuncular`, `Turnuvalar`, `Sonuclar`, `Etkinlikler`, `Puanlar`, `Maclar`, `Kurallar`, `Yonetim`, `Medya`. (Adlar, 4. adımdaki açılır listelerin bu sekmeleri bulabilmesi için önemli.)
3. Her sekmeye `data/` klasöründeki aynı adlı CSV dosyasını içe aktar: **Dosya → İçe aktar → Yükle → "Mevcut sayfayı değiştir"**. Dosyaları GitHub'daki repodan alabilirsin (repo → `data` → dosya → **Download raw file**).
   - İçe aktardıktan sonra adında **"(örnek)"** geçen satırları sil: bunlar sadece görünümü göstermek için konmuş sahte turnuva ve etkinliklerdir.
   - İlk satırdaki başlıkları değiştirme; site sütunları bu adlarla bulur.
4. Yanlış yazımı önlemek için `Sonuclar` sekmesinde açılır listeler kur (**Veri → Veri doğrulama**):
   - `turnuva_id` sütunu → "Aralıktaki açılır liste" → `Turnuvalar!A2:A`
   - `oyuncu_id` sütunu → `Oyuncular!A2:A`
   - `tur` sütunu → `Puanlar!A2:A`
   - `Maclar` sekmesinde: `turnuva_id` → `Turnuvalar!A2:A`; `oyuncu1_id` ve `oyuncu2_id` → `Oyuncular!A2:A`; `tur` → "Açılır liste" → `Final`, `Üçüncülük maçı`, `Yarı final`, `Çeyrek final`, `Son 16`, `Son 32`, `Son 64`, `Ön tur`; `kazanan` → `1`, `2`
   - `Oyuncular` ve `Turnuvalar` sekmelerindeki `cinsiyet` sütunu → "Açılır liste" → `E`, `K`
5. Her sekmeyi yayınla: **Dosya → Paylaş → Web'de yayınla → sekmeyi seç → "Virgülle ayrılmış değerler (.csv)" → Yayınla**. Çıkan 9 linki kopyala.
6. Linkleri `js/config.js` dosyasındaki `SHEETS` bölümüne yapıştır (bunu bir kez yazılımcı yapar):
   `players` = Oyuncular, `tournaments` = Turnuvalar, `results` = Sonuclar, `events` = Etkinlikler, `ratios` = Puanlar, `matches` = Maclar, `rules` = Kurallar, `board` = Yonetim, `media` = Medya.

## 2. Günlük güncellemeler

### Yeni oyuncu
`Oyuncular` sekmesine bir satır ekle:

| id | ad | cinsiyet | ulke | aktif |
|---|---|---|---|---|
| ali-yilmaz | Ali Yılmaz | E | TR | E |

- `id`: küçük harf, Türkçe karakter ve boşluk yok, benzersiz (`ali-yilmaz`). Bir kez verilir, sonra değiştirilmez.
- `cinsiyet`: `E` ya da `K`.
- `ulke`: iki harfli ülke kodu (`TR`, `ID`, `KZ`, `GB`...). Boş bırakılırsa bayrak görünmez.

### Yeni turnuva (takvime eklemek)
`Turnuvalar` sekmesine bir satır ekle. Erkekler ve kadınlar için **ayrı satır** açılır:

| id | ad_tr | ad_en | tarih | donem | cinsiyet | puan | durum | kayit_linki |
|---|---|---|---|---|---|---|---|---|
| bahar27-e | Bahar Turnuvası | Spring Tournament | 15.03.2027 | 2027-Bahar | E | 1000 | Planlandı | https://forms.gle/... |

- `puan`: şampiyonun alacağı puan. Yönetim kararıyla her turnuva **1000** puandır; diğer turlar `Puanlar` sekmesindeki oranlarla hesaplanır.
- `donem`: puanlar dönem dönem ayrı tutulur (`2026-Güz`, `2027-Bahar`). Aynı dönemin turnuvalarına aynı yazımı ver.
- `tarih`: `15.03.2027` biçiminde. Gün henüz belli değilse sadece ay yazılabilir (`03.2027`); takvimde "Mart 2027" görünür.
- `kayit_linki` doluysa takvimde "Kayıt ol" düğmesi çıkar. Sadece `https://` ile başlayan linkler gösterilir.

### Turnuva sonuçları
Turnuva bitince her oyuncu için `Sonuclar` sekmesine **bir** satır ekle: oyuncunun elendiği tur.

| turnuva_id | oyuncu_id | tur |
|---|---|---|
| bahar27-e | ali-yilmaz | Çeyrek final |

- Şampiyon için `Şampiyon`, finalde kaybeden için `Finalist` yazılır.
- Maça hiç çıkmadan çekilen oyuncu: `Çekildi` (ATP kuralı, 0 puan).
- 3.lük maçı puanı etkilemez; iki yarı finalist de `Yarı final` alır.
- Küçük kuralarda tur adı kura büyüklüğüne göre verilir (ör. 5 kişilik kurada yarı finalden önceki tur `Çeyrek final`).
- Puanı site hesaplar: turnuva puanı × tur oranı ÷ 100. Oranlar `Puanlar` sekmesindedir: Şampiyon 100, Finalist 65, Yarı final 40, Çeyrek final 20, Son 16 10, Son 32 5, Son 64 2,5, Çekildi 0. `oran` sütununa düz sayı yaz (65), yüzde biçimi verme.

### Maçlar (Maçlar sayfası)
`Maclar` sekmesine her maç için **bir** satır ekle. Sayfa günü, turnuvayı ve turu bu satırlardan çıkarır (Sofascore gibi gün gün liste):

| turnuva_id | tur | sira | tarih | kort | oyuncu1_id | oyuncu2_id | kazanan | setler | oyunlar | durum | saat |
|---|---|---|---|---|---|---|---|---|---|---|---|
| bahar27-e | Final | 4 | 16.03.2027 | 2 | ali-yilmaz | veli-kaya | 1 | 2-0 | 6-3 6-4 | | |

- `sira`: o günkü oynanış sırası (1, 2, 3...). Gün içinde maçlar bu sıraya göre dizilir.
- `kazanan`: `1` oyuncu1 kazandı, `2` oyuncu2 kazandı. **Boş bırakılırsa maç "Planlandı" görünür** (kura çekilince önceden girebilirsin).
- `setler`: kazanılan set sayısı, **kazanan başa** yazılır (`2-0`, `2-1`, tek setlik maçta `1-0`). Boş bırakılırsa `oyunlar`dan hesaplanır.
- `oyunlar`: set başına oyun skoru, **kazanan başa** ve boşlukla ayrılmış (`6-3 6-4`; 10 sayılık tie-break `10-7` diye yazılır). Boş bırakılabilir, o zaman sadece set sayısı görünür.
- `saat`: isteğe bağlı (`11:00`). Genelde sadece günün ilk maçına yazılır, sonrakiler "ardından" oynanır.
- `durum`: normalde boş. Rakip hiç çıkmadıysa `W/O` yaz (skor gösterilmez, kazanan `kazanan` sütunundan gelir).
- Aynı turnuvada aynı iki oyuncu ikinci kez maç yapmaz: sayfadaki maç bağlantısı `turnuva_id` + iki oyuncudan oluşur.
- Okunamayan satır (bilinmeyen oyuncu, bozuk tarih, `kazanan` 1/2 dışında) atlanır; sayfa çalışmaya devam eder.

### Turnuva kuralları (Maçlar sayfasının altı)
`Kurallar` sekmesi: `turnuva_id`, `tur`, `kural_tr`, `kural_en`.
- `tur` **doluysa** satır "Maç formatı" tablosuna girer (örn. `Final` → "3 set üzerinden, her set 6 oyun"), aynı format maç kartında da görünür.
- `tur` **boşsa** satır "Kurallar" listesine girer.
- `turnuva_id` boşsa kural tüm turnuvalarda görünür; doluysa sadece o turnuvada.

### Yönetim kadrosu (ana sayfa)
`Yonetim` sekmesi: `ad`, `gorev_tr`, `gorev_en`, `donem`. Her satır bir kişi; sıra tablodaki sıradır (başkanı en üste yaz). Kartta adın baş harfleri otomatik çıkar. Yeni dönemde satırları ve `donem` değerini (`2027–2028`) güncellemen yeterli.

### Kulüpten kareler (ana sayfa: video ve Instagram gönderileri)
`Medya` sekmesi: `tarih`, `tur`, `link`, `poster`, `baslik_tr`, `baslik_en`, `aciklama_tr`, `aciklama_en`. En yeni tarih en başta görünür.
- `tur` = `instagram`: `link` alanına gönderinin adresini yapıştır (`https://www.instagram.com/p/...` ya da `/reel/...`; sonundaki `?img_index=1` gibi kısım olabilir). Gönderi sitede Instagram'ın kendi çerçevesiyle, çok fotoğraflıysa kaydırılarak açılır. Hesap herkese açık olmalı. `poster` boş kalır.
- `tur` = `video`: dosyayı önce küçült (aşağıdaki komut), `assets/media/` klasörüne koy, `link` alanına `assets/media/dosya.mp4`, `poster` alanına `assets/media/dosya.jpg` yaz. Sadece bu klasördeki dosyalar kabul edilir; başka adres yazılırsa satır atlanır.
- Yeni video dosyası siteye GitHub'a yüklenince girer, Sheet'ten değil. Kısa dikey videolar için 720 piksel genişlik yeterli:
```powershell
ffmpeg -i ham\video.mp4 -vf "scale=720:-2" -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 96k assets\media\video.mp4
ffmpeg -ss 1 -i assets\media\video.mp4 -frames:v 1 -q:v 4 assets\media\video.jpg
```
- Telefon videoları çoğunlukla HEVC kodlu gelir ve bazı tarayıcılarda oynamaz; yukarıdaki komut H.264'e çevirir.

### WhatsApp ve Instagram
Linkler `js/config.js` içindeki `CONTACT` bölümünde. WhatsApp grup linki sıfırlanırsa yeni linki oraya yapıştır. Grubun spam almaması için WhatsApp'ta grup ayarlarından "Yeni katılımcıları onayla" seçeneğini aç.

### Etkinlik (antrenman, buluşma vb.)
`Etkinlikler` sekmesine satır ekle: `tarih`, `saat`, `baslik_tr`, `baslik_en`, `aciklama_tr`, `aciklama_en`, `yer`, `link`. İngilizce sütunlar boşsa İngilizce sayfada Türkçesi görünür.

## 3. Bilmekte fayda var
- Değişiklik siteye **yaklaşık 5 dakikada** yansır (Google'ın önbelleği).
- Tanınmayan bir satır (yanlış `id`, bilinmeyen tur adı, okunamayan tarih) site çökmeden **atlanır**. Bir sonuç görünmüyorsa önce `id` ve tur yazımını kontrol et.
- Satır silmek yerine düzeltmek daha güvenlidir. Bir oyuncuyu listeden çıkarmak için onun `Sonuclar` satırlarını sil.
- Oyuncu adları herkese açık yayınlanır. Listede görünmek istemeyen olursa satırlarını sil.
