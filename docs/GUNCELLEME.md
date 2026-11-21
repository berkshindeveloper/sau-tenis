# Site nasıl güncellenir?

Sitedeki sıralama, turnuvalar ve etkinlikler tek bir Google E-Tablo'dan okunur. Kod bilmeye gerek yok: tabloya satır ekle, birkaç dakika sonra site güncellenir.

## 1. Tabloyu bir kez kurmak (ilk sefer)

1. Kulübün ortak Gmail hesabıyla Google E-Tablo'da yeni bir tablo aç. **Dosya → Ayarlar → Yerel ayar: Türkiye** seç (tarih ve sayı biçimleri buna göre okunur).
2. Beş sekme oluştur: `Oyuncular`, `Turnuvalar`, `Sonuclar`, `Etkinlikler`, `Puanlar`. (Adlar, 4. adımdaki açılır listelerin bu sekmeleri bulabilmesi için önemli.)
3. Her sekmeye `data/` klasöründeki aynı adlı CSV dosyasını içe aktar: **Dosya → İçe aktar → Yükle → "Mevcut sayfayı değiştir"**. Dosyaları GitHub'daki repodan alabilirsin (repo → `data` → dosya → **Download raw file**).
   - İçe aktardıktan sonra adında **"(örnek)"** geçen satırları sil: bunlar sadece görünümü göstermek için konmuş sahte turnuva ve etkinliklerdir.
   - İlk satırdaki başlıkları değiştirme; site sütunları bu adlarla bulur.
4. Yanlış yazımı önlemek için `Sonuclar` sekmesinde açılır listeler kur (**Veri → Veri doğrulama**):
   - `turnuva_id` sütunu → "Aralıktaki açılır liste" → `Turnuvalar!A2:A`
   - `oyuncu_id` sütunu → `Oyuncular!A2:A`
   - `tur` sütunu → `Puanlar!A2:A`
   - `Oyuncular` ve `Turnuvalar` sekmelerindeki `cinsiyet` sütunu → "Açılır liste" → `E`, `K`
5. Her sekmeyi yayınla: **Dosya → Paylaş → Web'de yayınla → sekmeyi seç → "Virgülle ayrılmış değerler (.csv)" → Yayınla**. Çıkan 5 linki kopyala.
6. Linkleri `js/config.js` dosyasındaki `SHEETS` bölümüne yapıştır (bunu bir kez yazılımcı yapar):
   `players` = Oyuncular, `tournaments` = Turnuvalar, `results` = Sonuclar, `events` = Etkinlikler, `ratios` = Puanlar.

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

- `puan`: turnuvanın seviyesi, yani şampiyonun alacağı puan (2000 / 1000 / 500 / 250). Seviyeyi yönetim belirler.
- `donem`: puanlar dönem dönem ayrı tutulur (`2026-Güz`, `2027-Bahar`). Aynı dönemin turnuvalarına aynı yazımı ver.
- `tarih`: `15.03.2027` biçiminde.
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

### Etkinlik (antrenman, buluşma vb.)
`Etkinlikler` sekmesine satır ekle: `tarih`, `saat`, `baslik_tr`, `baslik_en`, `aciklama_tr`, `aciklama_en`, `yer`, `link`. İngilizce sütunlar boşsa İngilizce sayfada Türkçesi görünür.

## 3. Bilmekte fayda var
- Değişiklik siteye **yaklaşık 5 dakikada** yansır (Google'ın önbelleği).
- Tanınmayan bir satır (yanlış `id`, bilinmeyen tur adı, okunamayan tarih) site çökmeden **atlanır**. Bir sonuç görünmüyorsa önce `id` ve tur yazımını kontrol et.
- Satır silmek yerine düzeltmek daha güvenlidir. Bir oyuncuyu listeden çıkarmak için onun `Sonuclar` satırlarını sil.
- Oyuncu adları herkese açık yayınlanır. Listede görünmek istemeyen olursa satırlarını sil.
