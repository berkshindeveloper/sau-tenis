# SAÜ Tenis Kulübü Web Sitesi — Tasarım Dokümanı

## Amaç ve neden
Sakarya Üniversitesi Tenis Kulübü'nün (Berkcan yönetim üyesi) ilk web sitesi. Dört işi var:
1. Kulübü tanıtmak (kimiz, nasıl katılınır, Instagram/WhatsApp).
2. SAÜ tenis kortlarını tanıtmak.
3. Kulübe özel, otomatik hesaplanan oyuncu puan sıralaması.
4. Yaklaşan turnuvaları ve etkinlikleri göstermek.

Başarı: Yönetimden kod bilmeyen biri bir Google E-Tablo'ya satır ekleyerek sonuç ve etkinlik girer, site birkaç dakika içinde günceller. Berkcan mezun olunca kulüp siteyi yazılımcı olmadan sürdürebilir.

## Hedefler
- İki dil: Türkçe (varsayılan) ve İngilizce, TR/EN düğmesi.
- Erkekler ve kadınlar için ayrı sıralama.
- Puan turnuvada ulaşılan tura göre verilir (ATP usulü), her dönem sıfırlanır, geçmiş dönemler arşivde seçilebilir.
- Oyuncu profil sayfası: bu dönemki puan, katıldığı turnuvalar, en iyi derece. *(Claude'un önerisi)*
- Takvim: yaklaşan turnuvalar ve etkinlikler (geçmiş olanlar ayrı listede).
- Kortlar: ana sayfada bir bölüm, ayrı sekme yok. İçeriği konum (harita), kort sayısı, zemin, saatler, drone videosu ve fotoğraflar, kullanım ve başvuru bilgisi.
- Mobilde iyi görünmesi şart; kullanıcıların çoğu Instagram bio linkinden telefonla gelecek.

## Hedef olmayanlar
- Tanıtım videosu (site bittikten sonra ayrı bir proje olarak yapılacak).
- Oyuncu hesabı, giriş veya oyuncuların sonuç girmesi.
- Kort rezervasyonu ya da doluluk takvimi.
- Maç başına puan veya Elo.
- Veritabanı, sunucu, yönetim paneli.

## Anti-hedefler (çalışsa bile başarısızlık sayılacak durumlar)
- Güncellemek için kod veya GitHub bilgisi gerekmesi.
- Aylık ücret çıkması.
- Tablodaki tek bir hatalı satır yüzünden sitenin boş görünmesi. Hatalı satır atlanır, sayfanın geri kalanı çalışır.

## Yaklaşımlar
| | Yaklaşım | Artı | Eksi |
|---|---|---|---|
| **A (seçildi)** | Statik site + Google E-Tablo'nun "Web'de yayınla" CSV çıktısı | Bedava, kodsuz güncellenir, devri kolay, site "uyumaz" | Tabloda hata kontrolü sınırlı (açılır listelerle azaltılır) |
| B | Site + şifreli admin paneli + Supabase | Form ile doğrulamalı giriş | 3–4 kat kod, giriş güvenliği, mezuniyetten sonra bakım riski |
| C | Google Sites / Wix | En hızlı kurulum | Sıralamayı hesaplayamaz, iki dil zayıf, amatör görünür |

Berkcan A'yı seçti. Veri tabloda kaldığı için ileride B'ye geçiş mümkün.

## Berkcan'ın kararları
- Puanları sadece yönetim girer.
- **ATP usulü puan.** Her turnuvanın bir seviyesi var, yani şampiyonun alacağı puan (ör. 2000 / 1000 / 500 / 250). Berkcan her turnuvayı takvime girerken seviyesini söyleyecek. **Kasım 2026 turnuvası 2000 puanlık**, Grand Slam seviyesinde (okulun düzenlediği turnuva). Diğer turlar şampiyon puanının ATP Grand Slam oranlarıyla hesaplanır: Şampiyon %100, Finalist %65, Yarı final %40, Çeyrek final %20, Son 16 %10, Son 32 %5, Son 64 %2.5. Örnek: 2000'lik turnuvada çeyrek finalist 400 puan alır. Oranlar tablodaki `Puanlar` sekmesinden değiştirilebilir.
  - *Claude'un varsayımı:* Aynı etkinlikteki kadınlar turnuvası da 2000 puanlık sayılır, çünkü ayrı listede olduğu için erkekleri etkilemez. Ön eleme maçında (play-in) elenen oyuncu, kuradaki yerine göre "Son 32" alır.
  - **Çekilme (W/O), ATP kuralı:** Hiç maça çıkmadan çekilen oyuncu 0 puan alır; `tur` değeri `Çekildi`, oranı 0'dır. Hükmen galip gelen oyuncu o turu kazanmış sayılır. *Berkcan'ın kararı:* 0 puanlı oyuncular sıralamada en altta 0 puanla görünür. *Claude'un kararı:* `Çekildi` satırı "Turnuva" sayısına eklenmez.
  - **3.lük maçı puanı etkilemez** (Berkcan'ın kararı, ATP gibi). İki yarı finalist de `Yarı final` alır.
  - **Tur adı kuradaki büyüklüğe göre verilir.** 5 kişilik kadın kurasında yarı finalden önceki tur `Çeyrek final` sayılır.
- Ayrı E/K listeleri, dönemlik sıfırlama.
- TR + EN.
- Siteyi yönetimden birkaç kişi günceller.
- Kortlar bölümü sadece tanıtım.
- Elde olanlar: kulüp logosu, Instagram ve WhatsApp grubu. Fotoğraflar yolda. Alan adı henüz yok, önce bedava adresle yayına çıkılacak.
- **Görsel yön: "Gece maçı"** (mockup'tan seçildi). Sitenin tüm tasarımı ATP sitesi referans alınarak yapılacak; detay kararları Claude'a bırakıldı.
- **Tanıtım videosu ayrı bir proje.** Site bittikten sonra, Berkcan'ın paylaşacağı videolarla yapılacak. Bu planın kapsamında değil.

## Teknik yapı (Claude'un kararları, düzeltilebilir)
- **Kod:** Düz HTML/CSS/JS, derleme adımı yok. PPI sitesiyle aynı yaklaşım, Berkcan'ın bildiği bir yapı.
- **Yayın:** GitHub Pages (GitHub hesabı zaten var). Alan adı alınınca bağlanır.
- **Dil:** `ppi-sakarya/static/js/i18n.js` kopyalanır. Değişiklikler: `SUPPORTED = ["tr","en"]`, varsayılan `"tr"`, fetch yolu göreli (`i18n/${next}.json`), çünkü GitHub Pages alt yolda çalışıyor. Sabit metinler `i18n/tr.json` ve `i18n/en.json` dosyalarında. Tablodaki içerik iki sütunla gelir (`baslik_tr` / `baslik_en`); EN boşsa TR gösterilir.
- **Veri:** Her sekme "Dosya → Paylaş → Web'de yayınla → CSV" ile yayınlanır. URL'ler tek bir `js/config.js` dosyasında durur. CSV, PapaParse (cdnjs) ile okunur; tırnaklı ve virgüllü alanlar için elle parser yazılmaz.
- **Sıralama hesabı** (`js/ranking.js`, saf fonksiyon): seçili dönem ve cinsiyet için Sonuçlar satırları Puanlar tablosuyla eşleştirilir ve oyuncu başına toplanır. Sıralama: toplam puan, sonra şampiyonluk sayısı, sonra ada göre. Bilinmeyen oyuncu, turnuva veya tur değeri olan satır atlanır ve konsola uyarı yazılır.
- **Video:** Kapak videosu ffmpeg ile 10–15 sn'lik döngüye kırpılır. mp4 (H.264), 720p, sessiz, ~3–5 MB, ilk kare poster görseli olarak eklenir. Tarayıcı "veri tasarrufu" ya da "hareketi azalt" ayarındaysa sadece poster gösterilir. Uzun drone videoları siteye yüklenmez, YouTube/Instagram'a yüklenip gömülür. Sebep: GitHub Pages'in boyut sınırı var ve büyük video mobilde siteyi yavaşlatır.
- **Test:** `ranking.js` için `node --test` ile küçük bir test dosyası. Kasım 2026 turnuvasının gerçek verisiyle beklenen sıralama doğrulanır.

## E-Tablo yapısı (yönetimin dolduracağı)
| Sekme | Sütunlar |
|---|---|
| Oyuncular | `id` (örn. `elijah`), `ad`, `cinsiyet` (E/K), `ulke` (ISO kodu: TR, ID, GB…), `aktif` (E/H) |
| Turnuvalar | `id`, `ad_tr`, `ad_en`, `tarih`, `donem` (örn. `2026-Güz`), `cinsiyet` (E/K), `puan` (şampiyon puanı: 2000/1000/500/250), `durum` (Planlandı/Bitti), `kayit_linki` |
| Sonuclar | `turnuva_id`, `oyuncu_id`, `tur` (açılır liste: Şampiyon/Finalist/Yarı final/Çeyrek final/Son 16/Son 32/Son 64) |
| Etkinlikler | `tarih`, `saat`, `baslik_tr`, `baslik_en`, `aciklama_tr`, `aciklama_en`, `yer`, `link` |
| Puanlar | `tur`, `oran` (%). Oyuncunun puanı = turnuva `puan` × `oran` / 100, yuvarlanır. `Çekildi` = 0 |

### Kasım 2026 turnuvasının gerçek sonuçları (2000 puan, 2026-Güz)
Kaynak: Berkcan'ın kura ekran görüntüleri, 2026-11-21.
- **Erkekler:** Elijah Şampiyon (2000) · Murat Finalist (1300) · Emre, Nurasyl Yarı final (800) · Deniz, Doğan, İbrahim, Yunaz Çeyrek final (400) · Yiğit, Zaidan, Baburbek, Axel, Aryo, Muhammed Fatih, Furkan Son 16 (200) · Yaşar, Gökay Çekildi (0). Toplam 17 oyuncu.
- **Kadınlar:** Melisa Şampiyon (2000) · Ebrar Finalist (1300) · Syefira, Zeynep Yarı final (800) · Rafina Çeyrek final (400).
- Oyuncuların ülkeleri hâlâ eksik, bayrak sütunu boş kalır.

Takvimde turnuvanın seviyesi rozet olarak görünür (ör. "2000"), ATP'deki gibi.

Hatayı azaltmak için `oyuncu_id`, `turnuva_id` ve `tur` sütunlarında açılır liste (Veri doğrulama) kullanılır. Berkcan için kısa bir "nasıl güncellenir" rehberi hazırlanır. İlk veri Kasım 2026 turnuvasıdır (17 erkek, 5 kadın; artifact: https://claude.ai/artifact/UXDRgKwpcqEXZCBwanF36M).

## Sayfalar
- `index.html` (tek uzun sayfa, bölümler menüden kaydırılarak gezilir):
  - **Kapak:** kortların drone görüntüsünden kısa, sessiz, döngüde oynayan arka plan videosu. Üstünde logo ve slogan.
  - **Kulüp hakkında.**
  - **Kortlarımız** (ayrı sayfa yok, Berkcan'ın isteği): harita embed, kort sayısı/zemin/saatler, nasıl kullanılır ve kime başvurulur, fotoğraf ve video galerisi.
  - **Yaklaşan** en yakın 3 etkinlik/turnuva.
  - **Sıralama** önizlemesi: E ve K ilk 5.
  - Instagram/WhatsApp butonları.
- `siralama.html`: E/K sekmeleri, dönem seçici, tablo (sıra, oyuncu, puan, turnuva sayısı). İsimler profile bağlanır.
- `oyuncu.html?id=…`: profil sayfası.
- `maclar.html` (11-23'te eklendi): Sofascore'un günlük tenis sayfası düzeni, koyu temada. Gün gezgini (‹ ›), günün maçları turnuvaya göre gruplu; satırda tur + durum, iki oyuncu (bayrak), kazanılan set sayısı ve set başına oyun skoru. Sağda seçili maçın kartı (`?d=YYYY-MM-DD&m=…` ile paylaşılabilir), altında seçili turnuvanın format tablosu ve kuralları. Veri: E-Tablo `Maclar` ve `Kurallar` sekmeleri.
- `takvim.html`: yaklaşan ve geçmiş turnuvalar ile etkinlikler.
- Ortak header (TR/EN, menü) ve footer (iletişim, sosyal medya).

## Sahiplik (Claude'un kararı, devir için)
- E-Tablo ve GitHub reposu Berkcan'ın kişisel hesabında değil, kulübe ait ortak bir Gmail hesabında açılır (örn. `sautenis@gmail.com`). Yönetim değişince yeni ekibe sadece şifre devredilir.

## Berkcan'dan beklenenler
Bunlar gelmeden de site örnek veri ve yer tutucularla yapılabilir. Geldikçe yerine konur. Sadece 8 ve 9 numaralı maddeler yayına çıkmadan önce şart.

**İçerik**
1. ~~Kasım 2026 turnuvasının kesin sonuçları~~ (geldi, yukarıda).
2. Oyuncuların ülkeleri (bayraklar için).
3. Kort bilgileri: kort sayısı, zemin, açık saatler, kimler kullanabilir, kime başvurulur, Google Maps konumu.
4. "Kulüp hakkında" metni: birkaç cümle, kuruluş, ne yapıyorsunuz, nasıl katılınır.
5. Instagram linki ve WhatsApp için iletişim yolu. *Claude'un önerisi:* Grup davet linki siteye konmaz, çünkü herkese açık olur ve spam çeker. Onun yerine bir yöneticinin numarasıyla "WhatsApp'tan yaz" butonu konur.
6. Bilinen yaklaşan turnuva ve etkinlikler (tarih, yer, seviye).
7. Drone videoları ve fotoğraflar (ham dosyalar).

**Hesaplar ve izinler**
8. Kulübe ait ortak Gmail hesabı ve onunla açılmış GitHub hesabı. GitHub kullanıcı adı ücretsiz site adresini belirler (ör. `sautenis.github.io`).
9. Oyuncuların adları herkese açık sitede yayınlanacak. Kulüp grubunda bir duyuru yapılması ve isteyenin listeden çıkarılabilmesi önerilir (KVKK).

## Görsel yön
- **Logo:** `saü_tenis_website/logo bgsiz.png` (3200×3200). Beyaz el yazısı "SAÜ TENİS", raket şeklinde; top ve iz çizgileri neon yeşil (~#B5FF0F, piksel değeri koddan alınacak). Şeffaf arka planlı ve beyaz olduğu için **sadece koyu zeminde** kullanılır. Kenar boşlukları kırpılır, web için WebP/PNG olarak küçültülür ve favicon üretilir.
- **Onaylanmış mockup:** `saü_tenis_website/mockup/yonler.html`, sol taraf ("1 · Gece maçı"). Bu dosyadaki `.t1` değişkenleri ve bileşen stilleri sitenin başlangıç noktasıdır, buradan taşınır.
- **Renkler:** zemin `#0B0F14`, kart `#121821`, yazı `#F4F6F8`, ikincil yazı `#8B95A3`, ince çizgiler `rgba(255,255,255,.07)`. Neon `#B6FB0A` logodan ölçüldü ve sadece vurgu için kullanılır: seçili sekme çizgisi, ilk 3 sıra numarası, ▲ yükseliş, tarih etiketi, turnuva seviye rozeti. Düşüş ▼ `#ff6b6b`.
- **Yazı tipi:** başlıklar, sıra numaraları ve puanlarda Barlow Condensed (600–800, BÜYÜK HARF), metinde Inter. İkisi de Google Fonts'tan.
- **ATP referansı** (`saü_tenis_website/www.atptour.com_en_rankings_singles.png`, `saü_tenis_website/design`): tüm site ATP'nin düzen mantığıyla tasarlanır.
  - Sıralama: üstte sekmeler (Erkekler | Kadınlar), filtre satırı (dönem seçici), sütunlar (Sıra, ↑↓, bayrak + oyuncu, puan, turnuva sayısı). İlk 10 satır büyük ve ferah, 11. satırdan itibaren sıkışık.
  - Takvim: ATP turnuva takvimi gibi ay başlıklarıyla gruplanmış liste. Her satırda seviye rozeti (2000/1000/500/250), tarih ve yer.
  - Oyuncu profili: ATP oyuncu sayfası gibi üstte büyük ad, bayrak, sıra ve puan; altında turnuva geçmişi tablosu (turnuva, tur, puan).
  - **Alınmayacaklar:** ATP logosu, "Creato Display" yazı tipi, marka adı ve renkleri. Sadece düzen ve his alınır.
- **Bayraklar** (Berkcan'ın kararı): oyuncu adının yanında ülke bayrağı gösterilir. Emoji bayrak kullanılmaz, çünkü Windows'ta harf olarak görünür. Bunun yerine `flag-icons` CSS paketi (jsdelivr) ile SVG bayrak kullanılır. `ulke` boşsa bayrak gösterilmez.
- **↑↓ değişimi:** Seçili dönemde sıralama, en son biten turnuva hariç tutularak bir kez daha hesaplanır; iki sıra arasındaki fark gösterilir. Dönemin ilk turnuvasında ok gösterilmez.
- Kapakta drone videosu karartılmış halde oynar, üstünde logo bulunur. Video gelene kadar mockup'taki kort çizgisi deseni kullanılır.

## Builder'a bırakılanlar
- Yazı tipi seçimi, boşluklar ve bileşen detayları (Görsel yön kurallarına uyarak).
- Yeni dönemin hangi tarihte başladığı (`donem` sütunu elle girildiği için kodun bilmesi gerekmiyor).
- Fotoğraflar gelene kadar yer tutucu görseller.

## Uygulama
- Uygulama planı: `saü_tenis_website/docs/superpowers/plans/2026-11-21-sau-tenis-site.md`. Yürütme Native: Claude bu oturumda yazar, sonunda tüm kodu tek bir inceleyici kontrol eder (Berkcan seçimi Claude'a bıraktı).
- Plan modundan çıkınca bu dokümanı `saü_tenis_website/docs/2026-11-21-site-design.md`'ye kopyala ve uygulama planına şu değişiklikleri işle:
  - Görev 1: tur listesine `Çekildi` (oran 0) ekle. Testler: `Çekildi` 0 puan alır, listede en altta görünür, `played`'e eklenmez. 0 puanlılar kendi aralarında ada göre sıralanır.
  - Görev 2: `sonuclar.csv`, `oyuncular.csv`, `turnuvalar.csv` örnek veri yerine yukarıdaki gerçek Kasım 2026 sonuçlarıyla yazılır (ülke boş). Sadece yaklaşan turnuva ve etkinlik örnek kalır.
  - Görev 4 doğrulaması: Elijah 2.000 ile 1., Yaşar ve Gökay en altta 0; kadınlarda Melisa 1.

## Doğrulama
1. `node --test` ile `ranking.js` testleri geçmeli. Örnek: 2000'lik turnuvada şampiyon 2000, finalist 1300, çeyrek finalist 400 almalı. Bilinmeyen oyuncu satırı atlanmalı.
2. Yerelde `python -m http.server` ile açılmalı. Gerçek yayınlanmış test tablosuyla 4 sayfa (ana sayfa, sıralama, oyuncu, takvim) TR ve EN dillerinde kontrol edilmeli; Playwright ile mobil (390 px) ve masaüstü ekran görüntüsü alınmalı.
3. Tabloya bilerek hatalı satır (bilinmeyen oyuncu) eklenince sayfa çalışmaya devam etmeli.
4. Tabloda bir sonuç değiştirilince birkaç dakika içinde siteye yansımalı. Google'ın yayınlanmış CSV önbelleği yaklaşık 5 dakika.
5. GitHub Pages'e yayınlandıktan sonra canlı URL telefonda açılmalı.
