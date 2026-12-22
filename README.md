# Esra Akıncı | Ersağ tanıtım sitesi

Derleme adımı olmayan statik site. Yerelde: `py -m http.server 4321` (dosyaya çift tıklayarak açılırsa 3B sahne yüklenmez).

| Dosya | İçerik |
|---|---|
| `index.html` | Tüm içerik |
| `styles.css` | Görünüm. Renkler: ekip fularının yeşili (`#366b65`), lacivert (`#13235b`), beyaz |
| `scene.js` | Kaydırmaya bağlı 3B sahne (three.js 0.170, jsDelivr CDN) |
| `catalog.js` | Sayfaları elle çevrilen 3B katalog |
| `perfume.js` | "Aileye katıl" düğmesindeki ve penceresindeki 3B Lilyum parfümü (yedek görsel: `images/3b/lilyum.webp`) |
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
