# Esra Akıncı | Ersağ tanıtım sitesi

Derleme adımı olmayan statik site. Yerelde: `py -m http.server 4321` (dosyaya çift tıklayarak açılırsa 3B sahne yüklenmez).

| Dosya | İçerik |
|---|---|
| `index.html` | Tüm içerik |
| `styles.css` | Görünüm. Renkler: ekip fularının yeşili (`#366b65`), lacivert (`#13235b`), beyaz |
| `scene.js` | Kaydırmaya bağlı 3B sahne (three.js 0.170, jsDelivr CDN) |
| `catalog.js` | Sayfaları elle çevrilen 3B katalog |
| `perfume.js` | "Aileye katıl" düğmesindeki ve penceresindeki 3B Lilyum parfümü (yedek görsel: `images/3b/lilyum.webp`) |
| `sahne.js`, `images/sahne/` | Ürünlerimiz sayfasındaki gerçekçi ürün sahneleri |
| `urunler.html`, `urunler.css`, `urunler.js`, `pencere.js` | Ürünlerimiz sayfası: dört kategori, ürüne dokununca açılan 3B animasyonlu pencereler |
| `medals.js` | Kariyer çizelgesindeki 3B madalyalar (`data-medal`: filiz, bronz, gumus, buro, altin) |
| `main.js` | Menü, fotoğraf şeridi, WhatsApp formu |
| `images/3b/` | 3B modellerden alınmış sabit görseller (yedek görünüm) |
| `tools/prep_logo.py` | Ersağ logosunu vektöre (SVG) çevirir, Çiğli logosunu hazırlar |
| `tools/prep_foto.py` | Ekip ve portre fotoğraflarını üretir |
| `kaynak-urun-fotolari/` | Ürünlerin ham fotoğrafları (etiket ölçüleri ve içerik değerleri buradan) |

## 3B sahne
- Şişe, kapak ve kapsüller kodla kurulur; etiket `drawLabel()` içinde canvas'a çizilir. Etiket metni ve değerler `PRODUCTS` dizisindedir.
- Hareketler `keys()` içindeki anahtar karelerdir: `[bölüm, x, y, z, dönüş, yatıklık, ölçek]`. Bölüm numarası `index.html`'deki `data-ch` sırasıdır; sırayı değiştirirseniz kareleri de değiştirin.
- Sahne ekrandan çıkınca döngü durur. WebGL yoksa, CDN'e erişilemezse veya "hareketi azalt" açıksa `images/3b/` görselleriyle sade görünüm açılır.
- Etiket değişirse sabit görseller yenilenmeli: sayfayı `#still` ile açıp konsolda `stillOf(0..2)` çalıştırın, dönen webp'yi kaydedin.

## 3B katalog
- Sayfalar Ersağ'ın resmi kataloğundan canlı gelir (`dosya.ersag.com.tr`), sitede kopyası yoktur. Ersağ'ın sunucusu yavaş olduğu için araya önbellekli ücretsiz CDN wsrv.nl girer; o çalışmazsa doğrudan kaynak denenir.
- **Yeni sayı çıkınca:** ersag.com.tr > Kataloglar > Türkiye adresini alıp `catalog.js` başındaki `EDITION` (adres ve sayfa sayısı), `index.html`'deki `#katalog` metni ve bağlantısı ile kaydırıcının `max` değerini (sayfa / 2) güncelleyin.
- CSS/JS değiştirince `index.html`'deki `?v=` sayısını artırın, yoksa ziyaretçiler eski sürümü görebilir.

## Notlar
- "Aileye katıl" düğmesi `.invite` penceresini açar; kayıt bağlantısı `index.html`'de iki yerdedir. Penceredeki adımlar Ersağ kayıt sayfasının Aralık 2026 haline göre yazıldı, sayfa değişirse güncelleyin.
- Telefon numarası `index.html`'deki `wa.me` ve `tel:` bağlantılarındadır; form numarayı oradan okur.
- Glukozamin ürününün miktarları fotoğrafta okunamadığı için yazılmadı.
- Instagram adresi bilinmediği için bağlantı yok.
- "İlaç değildir" uyarısını ve alt bilgideki bağımsız iş ortağı metnini silmeyin.

## Ürünlerimiz sayfası

- Animasyonlar Blender 5.3 ile önceden render edilir (`tools/urun3b`): ürün başına 142 kare, 30 kare/sn sessiz video. `images/urun/<ad>-l.mp4` bilgisayar, `-s.mp4` telefon içindir, `<ad>.webp` video açılmazsa ya da hareket kapalıysa görünen sabit karedir. Videonun zemini bölümün rengiyle aynıdır; `urunler.css`'te bölüm rengi değişirse `video.py` yeniden çalıştırılmalıdır.
- Gövdeler ve etiketler Ersağ'ın resmi sitesindeki ürün fotoğraflarından çıkarılır: önce `prep.py` (etiketi 4 kat büyütüp netleştirir, amblemi vektör logodan yeniden basar), sonra `blender -b -P sahne.py -- <ad> all 1400 48 <klasör>`, en son `video.py`. Üstteki sıranın küçük görsellerini `mini.py` üretir. `prep.py` fotoğrafları `../er/i_<kod>.png`, amblemi `amb.png` (siyah logo, beyaz zemin, 1651 px) olarak bekler.
- Sıralama 25 Aralık 2026'da Trendyol'daki satış sırası ve aynı ürünün ilanlarındaki toplam yorum sayısıyla yapıldı. Ersağ'ın resmi satış listesi değildir.
- Videolar değişirse `urunler.js` ve `urunler.html` içindeki `?v=` sayısını artırın.
- Metinlerde hastalık, tedavi ya da iyileştirme iddiası kullanmayın; takviye edici gıdadaki uyarı yazısını kaldırmayın.

## Ürün sahneleri (`images/sahne`)

- Sahneler Higgsfield ile (Seedream 5.5) Ersağ'ın resmî ürün fotoğrafları referans verilerek üretildi. Etiketler resmî fotoğrafla tek tek karşılaştırıldı; yeni görsel eklerken de karşılaştırın.
- `krem` ve `lilyum` videoları aynı fotoğraflardan Magi 2 ile üretildi, sonra kesintisiz dönecek biçimde yeniden zamanlandı. `-l.mp4` bilgisayar, `-s.mp4` telefon içindir; sessizdir.
- Dosya, klasör ve sınıf adlarında `reklam`, `banner`, `ad` gibi sözcükler kullanmayın: reklam engelleyiciler bu adları görünce görseli gizliyor.
- `urunler.html` elle değiştirilmez: ürün, metin ve kategoriler `tools/urun3b/sayfa.py` içindedir. Site klasöründe `py tools/urun3b/sayfa.py` çalıştırınca sayfa yeniden yazılır (menü ve alt bilgi `index.html`den alınır).
- Her ürünün kendi bağlantısı vardır: `urunler.html#cleanball` doğrudan o ürünün penceresini açar.
- Her sahnenin filmi `images/sahne/<ad>-l.mp4` (960x1280) ve `-s.mp4` (540x720) dosyalarındadır: 6 saniye, 30 kare/sn, sonu başına bağlanır. `sahne.js` yalnızca ekrandaki kartları oynatır (telefonda en çok 4, bilgisayarda 8), uzaklaşan filmi bellekten bırakır.
- Filmler `tools/sahne` ile yapılır, kredi harcamaz. Önce `py hazirla.py`, sonra `oge.py` (Blender: ürünün çevresindeki 3B yaprak, damla, baloncuk, arı, kar...), en son `film.py` (fotoğrafı canlandırır: ateş, buhar, su, perde, ışık; 3B ögelerle birleştirir). Hepsini sırayla `bash cek.sh` yapar. `film.py` için Pillow ve scipy kurulu bir Python gerekir.
- Hangi üründe ne olacağı `plan.py` içindedir, fotoğraftaki hareketler `film.py` başındaki `F` listesindedir. Ürün kesimleri `maske/` klasöründedir; yeni ürün için `mas.py` üretir. `kes.py` ikili sahneleri böler, `yazi.py` etikette bozuk çıkan küçük yazıları düzeltir.
