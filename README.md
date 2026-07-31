# Esra Akıncı — Ersağ Tanıtım Sitesi

Tek sayfalık, mobil öncelikli lead-generation / dijital kartvizit sitesi.
Statik HTML + CSS + vanilla JS + Three.js (r128, CDN üzerinden lazy-load).

## Dosyalar

| Dosya | İçerik |
|---|---|
| `index.html` | Tüm sayfa içeriği ve bölümler |
| `styles.css` | Tasarım sistemi (krem / yosun yeşili / altın paleti, Fraunces + Figtree) |
| `main.js` | Scroll animasyonları, mobil menü, form, ürün vitrini, lazy-load hero 3D |

## Yayına almadan önce doldurulması GEREKEN alanlar

Tüm yer tutucular `{{TODO: ...}}` formatındadır — `index.html` içinde `TODO` araması yapın:

1. **WhatsApp numarası** — 4 yerde `https://wa.me/{{TODO:90XXXXXXXXXX}}` geçiyor
   (hero, vitrin, iletişim kanalı, yüzen buton). Format: ülke kodu + numara,
   başında `+` veya `0` OLMADAN. Örn: `https://wa.me/905321234567`
2. **Telefon numarası** — iletişim bölümündeki `tel:` linki ve görünen metin.
3. **Instagram** — profil linki ve kullanıcı adı (yoksa o kanal bloğunu silin).
4. **Portre fotoğrafı** — "Hakkımda" bölümündeki `.photo-placeholder` div'ini
   gerçek `<img>` ile değiştirin. Önerilen: 4:5 oran, min. 800×1000 px, WebP,
   `width`/`height` attribute'ları mutlaka ekli (CLS için).
5. **Kişisel hikaye** — "Hakkımda" bölümündeki alıntı metni Esra Akıncı'nın
   kendi ağzından gerçek hikayesiyle değiştirin. Uydurma detay yazmayın.
6. **İstatistikler** — `{{TODO: X}} yıl` deneyim ve `{{TODO: X}}+ kişi` ekip
   büyüklüğü gerçek rakamlarla doldurulacak.
7. **Sosyal kanıt** — "Yakında" kartını, izinli gerçek ekip üyesi görüşleriyle
   değiştirin (ya da bölümü olduğu gibi bırakın/silin).

## Ürün görselleri (`images/` klasörü)

Vitrindeki 3 ürün, kullanıcının kendi çektiği fotoğraflardır. Kod her ürünün
**tüm açı karelerini** dönüş sırasına göre (ön → yan → arka) kullanır:

| Ürün | Kareler |
|---|---|
| Kalsiyum · Magnezyum · Çinko · D Vit. | `urun1_1` → `_2` → `_3` → `_4` |
| Glukozamin Kondroitin MSM | `urun2_1` → `_2` → `_3` → `_4` |
| Akgünlük (Boswellia Serrata) | `urun3_1` → `_2` → `_3` |

Kare sayısı ürüne göre değişebilir; kod diziyi olduğu gibi döner ve başa sarar.

Yüklenirken her fotoğrafa tek seferlik bir hazırlık uygulanır:

1. Beyaz stüdyo fonu kenardan flood fill ile kesilir. Kenar pikselleri
   parlaklıkla orantılı kısmi şeffaflık alır → tırtıklı olmayan temiz kesim.
2. Ürün, alpha sınır kutusuna kırpılır → ürünler vitrinde tutarlı çerçevelenir.
3. Sonuç bir blob URL olarak `<img>`e verilir; **kaynak çözünürlük korunur.**

Yeni ürün eklemek için `main.js` içindeki `products` dizisine `{ name, tint,
frames }` ekleyin (`tint`, ürünün ardındaki ışık halesinin `r, g, b` değeri;
`frames`, dönüş sırasına dizilmiş fotoğraf yolları).

Notlar:

- `ürün*` adlı orijinal dosyalar silinebilir; site yalnızca ASCII adlı
  kopyaları kullanır.
- Daha akıcı bir dönüş istenirse çözüm daha fazla kare çekmek: eşit açı
  aralıklarıyla (ör. 45°'de bir, 8 kare) çekilen bir set dönüşü belirgin
  şekilde yumuşatır. Kod kare sayısından bağımsız çalışır.
- Fotoğraf zaten şeffaf PNG ise fon kesme adımı atlanır.
- Tarayıcı canvas'ı okuyamazsa (ör. siteyi `file://` ile açarsanız görseller
  canvas'ı "tainted" yapar), ürün `mix-blend-mode: multiply` ile gösterilir —
  fon yine erir, yalnızca yansıma ve gölge devre dışı kalır. **Bu yüzden
  siteyi test ederken bir HTTP sunucusu kullanın**, dosyayı çift tıklamayın.

## Bilinçli olarak eklenmeyenler

- **Form backend'i yok — ve gerekmiyor.** İletişim formu alanları okunabilir
  bir mesaja çevirip ziyaretçinin kendi WhatsApp'ında hazır açar; ziyaretçi
  "gönder"e basınca mesaj doğrudan Esra'nın telefonuna düşer. Ayrıntı için
  aşağıdaki "İletişim formu nasıl çalışıyor" bölümüne bakın.
- **Ersağ logosu/marka görselleri yok.** Resmi marka varlıklarını Ersağ'dan
  temin edip ekleyin; site şu an marka karışıklığını önlemek için yalnızca
  metin kullanıyor ve footer'da bağımsız iş ortaklığı notu içeriyor.
- **Kazanç rakamı / gelir vaadi yok.** Reklam platformu politikaları (Meta,
  Google) gereği eklemeyin.

## Yasal notlar (silmeyin)

- Gıda takviyesi feragat metni hem vitrin bölümünde hem footer'da yer alıyor.
- Footer'daki "bağımsız iş ortağı" şeffaflık notu marka karışıklığını önler.

## Tasarım sistemi kuralları (bozmayın)

### Altın üç tonda — zemine ve puntoya göre seçilir

WCAG: normal metin 4.5:1, büyük metin (24px+ veya 18.66px+ kalın) 3:1.

| Token | Değer | Nerede | Ölçülen |
|---|---|---|---|
| `--gold` | `#A87B2F` | dekoratif + BÜYÜK başlık | krem 3.31 |
| `--gold-ink` | `#845E1F` | açık zeminde KÜÇÜK metin | krem 5.09 / krem-soft 4.74 |
| `--gold-lift` | `#D6B274` | koyu zeminde KÜÇÜK metin | moss 4.81 / moss-deep 6.21 |
| `--gold-soft` | `#C9A15C` | dekoratif çizgi/dolgu | metin için kullanmayın |

Koyu zeminli bölümler (`#ersag`, `#surec`) `.section-head.light` kullanır ve
altın metinler orada otomatik `--gold-lift`'e döner. Yeni koyu bölüm eklerken
bu sınıfı da ekleyin, yoksa altın metin zeminde kaybolur.

### Metin soluklaştırması: `opacity` YASAK

Metni soluklaştırmak için `opacity` kullanmayın, **gerçek renk yazın**.
`opacity` kontrastı `getComputedStyle`'dan gizler: `.footer-legal` bildirilen
6,65 kontrastıyla denetimden geçiyordu ama ekranda **4,16** idi (eşik 4,5).
Renk doğrudan yazılınca kontrast statik olarak ölçülebilir kalır.

Denetim betiği artık `opacity`'yi ata zincirinde çarpıp kompozit ediyor.

### Gölge (elevation) ölçeği

Nötr gölge **tek renk**: `--shadow-rgb: 29, 46, 34`. Eskiden iki neredeyse
aynı yeşil vardı (`29,46,34` ve `34,57,43` — %2 parlaklık farkı, ayırt
edilemez), birleştirildi.

| Token | Kullanım |
|---|---|
| `--shadow-hairline` | header'ın kaydırma çizgisi |
| `--shadow-sm` | vitrin açıklama kutusu |
| `--shadow-md` | stat kartı, kanal hover |
| `--shadow-lg` | stat kartı hover |
| `--shadow-xl` | iletişim formu, fallback şişe |
| `--shadow-cta` / `-hover` | birincil buton (yeşil ışıma) |
| `--shadow-gold` / `-hover` | iletişim formundaki altın buton |
| `--shadow-wa` / `-hover` | WhatsApp (marka yeşili) |

Elle `box-shadow` yazmayın — 11 dağınık değer bu 4 basamak + 3 markalı çifte
indirildi. Negatif spread bilinçli: gölge dar tutulup "kaldırma" hissi verir.

### Yarıçap ölçeği

`--r-xs: 4px` / `--r-sm: 12px` / `--r-md: 18px` / `--r-lg: clamp(24px,4vw,48px)`
/ `--r-pill: 999px`. `--radius`, `--r-md`'nin takma adıdır (geriye dönük uyum).

**Muaf:** illüstrasyon geometrisi UI yarıçapı değildir — `.fallback-bottle`'ın
şişe köşeleri, `.vitrin-list li::before`'un damla şekli ve `border-radius: 50%`
daireler bilinçli olarak ölçek dışıdır, "düzeltmeyin".

### z-index ölçeği

Ara değer uydurmayın, `:root`'taki tokenlardan seçin:
`--z-base: 1` → `--z-raised: 10` → `--z-float: 20` → `--z-overlay: 30` →
`--z-header: 40` → `--z-grain: 50`.

Sıra bilinçli: **header mobil menünün üstünde** kalır ki menü açıkken kapatma
düğmesi tıklanabilsin.

### Dokunma hedefleri

Tıklanabilir her şey en az 44×44px. Kısa nav etiketleri `min-width`/`min-height`
ile, vitrin noktaları görünmez `::before` ile (nokta 8px kalır, hedef 24×44px)
büyütüldü. Yeni tıklanabilir eleman eklerken bunu koruyun.

### Animasyon

- Mikro-etkileşim (hover, focus, basma): **150–300 ms**. Daha uzunu gecikmeli
  hissettirir.
- Giriş/reveal: 550 ms, kademe gecikmeleri 70 ms.
- Yalnızca `transform` ve `opacity` animasyonlayın — `width`/`height`/`top`
  layout tetikler. (Tek istisna: vitrin noktasının hap genişlemesi, minik eleman.)
- Hover'da layout kaydıran `scale` yok; basma geri bildirimi `:active` ile
  90 ms'lik kısa bir sıkışma.
- `prefers-reduced-motion` bloğu hem `animation-duration` hem
  **`transition-duration`**'ı ezer. Eskiden yalnızca ilki vardı; tüm hover
  transformları, vitrinin 1s kart geçişi ve imleç eğimi tam süreyle oynamaya
  devam ediyordu. Blok içinde ayrıca `.vitrin-caption.switching
  .vitrin-product-name { opacity: 1 }` var — geçiş anlık olunca `main.js`'in
  300ms'lik metin değiştirme zamanlayıcısı adı boş bırakırdı.
- **Okuma ilerlemesi çubuğu** `.site-header::after`'dır; `main.js` mevcut
  passive scroll dinleyicisine katlanıp `--scroll-progress` (0..1) yazar,
  `scaleX` ile sürülür. Ayrı dinleyici açmayın. Bunun bilinçli olarak
  reduced-motion karşılığı yoktur: otonom hareket değil, kullanıcının kendi
  kaydırmasının konum göstergesidir.
- **Bölüm başlığı perde açılışı** `clip-path` ile, `.reveal` altyapısındaki
  `.visible` sınıfına bağlı. `html.js` kancasına bağlıdır — script yüklenmezse
  başlık hiç kırpılmaz. `clip-path` paint-bound'dur, katı anlamda
  compositor-only değildir; 6 küçük başlıkta tek seferlik olduğu için kabul
  edildi.
- **Adım bağlantı çizgisi** artık kartın içinden geçmez, yalnızca ızgara
  boşluğunu doldurur (`left: 100%`, genişlik = `.steps` gap'i). Kart hover'da
  5px kalkarken çizgi ters ötelenir. ≤960px'te tamamen gizlenir.
- **Vitrin `cursor: grab`** ancak `main.js`'teki `pointerdown/up` sürükleme
  kodu durduğu sürece dürüsttür. O kodu silerseniz imleci de silin — olmayan
  bir etkileşimi vaat eden imleç hiç imleçten kötüdür.

## İletişim formu nasıl çalışıyor

Sunucu, veritabanı veya üçüncü parti servis **yok**. Form gönderildiğinde
`main.js` alanları şu şekilde bir mesaja çevirir:

```
Merhaba, siteden yazıyorum.

Ad: Selim Akıncı
Telefon: 0532 111 22 33
Mesaj: Ürünler hakkında bilgi almak istiyorum.
```

ve `https://wa.me/<numara>?text=<kodlanmış mesaj>` adresini yeni sekmede açar.
Ziyaretçinin WhatsApp'ı mesaj hazır şekilde açılır; "gönder"e bastığında mesaj
Esra'nın telefonuna düşer.

**Neden bu yol:**

- Hiçbir veri saklanmaz → KVKK yükü yok, veritabanı yok, aylık ücret yok.
- Mesaj ziyaretçinin **gerçek numarasından** gelir → üzerine doğrudan cevap
  yazılabilir. E-posta formundan gelen bir bildirimde bu yok.
- Site zaten WhatsApp odaklı (4 ayrı WhatsApp CTA'sı var); form da aynı kanala
  akıyor.

**Karşılığı (bilerek kabul edildi):**

- Ziyaretçinin WhatsApp'ı olmalı.
- Son adımda "gönder"e basmalı. Orada vazgeçerse **hiçbir kayıt kalmaz.**
  Bu yüzden buton metni "WhatsApp'tan Gönder" — ne olacağı önceden söyleniyor.
- Kaçan talepleri de yakalamak isterseniz ikinci kanal olarak Formspree /
  Getform / Netlify Forms eklenebilir (submit handler'a bir `fetch` yeterli).
  O zaman KVKK aydınlatma metni de gerekir.

**Numara tek yerden yönetilir.** `main.js` numarayı sayfadaki mevcut `wa.me`
linklerinden okur (`document.querySelector('a[href*="wa.me/"]')`). Yani
`index.html`'deki 4 placeholder'ı doldurmak formu da otomatik çalıştırır —
kodda ikinci bir numara kopyası yoktur.

Numara henüz placeholder ise form açıkça "WhatsApp numarası henüz
tanımlanmadı" der ve bozuk bir link açmaz.

## Teknik notlar

- **Hero 3D:** Three.js sayfa yüklendikten sonra idle'da çekilir; hero sahnesi
  LCP'yi bloklamaz, viewport dışında ve sekme gizliyken durur.
  `prefers-reduced-motion` veya WebGL yoksa CSS fallback gösterilir.
- **Ürün vitrini WebGL kullanmaz.** Fotoğraflar bilerek dokuya çevrilip 3B
  geometriye giydirilmez: bir fotoğrafı silindire sarmak dokuyu birkaç kez
  yeniden örneklediği için görüntüyü bulanıklaştırır ve hayalet ikinci bir
  görüntü bırakır (projenin ilk sürümündeki sorun buydu).
- **Silindir neden denendi ve neden geri alındı:** Silindir açılımı ölçüldü.
  Her hedef sütun için en yakın açıdaki kare seçilerek ilk sürümdeki 2 kare
  yerine 4 kare kullanıldığında ön yarıda esneme sonsuzdan 1,41×'e iniyor
  (en kötü sapma 90° → 45°). **Ama arka yarı düzelmiyor:** eldeki kareler
  yalnızca 0–180°'yi kapsıyor, şişenin diğer yarısı hiç fotoğraflanmadı.
  θ≈270° bölgesi hem 0°'ye hem 180°'ye 90° uzakta kalıyor ve smear oluyor.
  Denendi, görüntü bozuldu, geri alındı.
  Gerçek bir silindir için tek yol ürünün her yönünden fotoğraf çekmek
  (ör. 45°'de bir, 8 kare → en kötü sapma 22,5°, esneme 1,08×).
- **Dönüş tekniği:** Her ürün, iki yüzü olan gerçek bir 3B düzlemdir
  (`transform-style: preserve-3d` + `backface-visibility: hidden`). Düzlem Y
  ekseninde döner; yüz değişimi tam 90°'de, yani düzlem profilden görünmezken
  gerçekleşir → geçiş matematiksel olarak görünmezdir, hayalet/çift görüntü
  oluşamaz. Dönüş hızı 0° ve 180° civarında yavaşlar (etiket okunacak kadar
  durur), 90°'den hızlı geçer.
  İki yüz **dönüşümlü** kullanılır: bir yüz kameraya bakarken diğeri gizlidir
  ve gizliyken ona bir sonraki açı karesi yüklenir. Böylece düzlem yalnızca
  iki değil, ürünün bütün karelerini sırayla gösterir. Fotoğraf hiçbir zaman
  esnetilmediği için görüntü kaynak kadar keskin kalır.
- **Neden prizma/kutu değil:** Dört yüzü olan bir kutuda 45°'de iki yüz aynı
  anda görünür ve bir köşede birleşir — iki ürün fotoğrafı yan yana, katlanmış
  karton gibi. Ayrıca şişe silindir olduğu için fiziksel olarak da yanlış:
  silindir her açıdan aynı genişlikte görünür. Bu yüzden tek düzlem + kenar
  parlaması tercih edildi.
- **Kenar parlaması (`.vp-edge`):** Düzlem tam profildeyken genişliği sıfıra
  iner. O anı kapatmak için ince dikey bir ışık şeridi belirir; ürünün kenarı
  ışık alıyormuş gibi durur. Yalnızca 90°/270° civarında görünür
  (`sin(açı)^8` ile dar bir tepe).
- **Dikkat:** `.vp-card` üzerine `filter` veya `opacity` **eklemeyin.** Her
  ikisi de `preserve-3d`'yi düzleştirir (flattening) ve çevirmeyi bozar.
  Sönükleştirme/bulanıklık bu yüzden yaprak `<img>`lere uygulanıyor.
- **Vitrin davranışı:** Bölüm görünüme yaklaşınca hazırlanır. Otomatik geçiş
  yalnızca vitrin ekrandayken, sekme öndeyken ve imleç üstünde değilken çalışır.
  `prefers-reduced-motion` açıksa otomatik geçiş ve paralaks tamamen kapanır —
  ürünler yalnızca noktalara tıklanarak değişir. Dokunmatikte yatay kaydırma
  ürün değiştirir.
- **Yayınlama:** Statik dosyalar — Netlify, Vercel, GitHub Pages veya herhangi
  bir hosting'e olduğu gibi yüklenebilir. Build adımı yok.
- **Reklam ölçümü:** Meta Pixel / Google Tag eklerken script'i `defer` ile ve
  tercihen `load` event'inden sonra yükleyin (Core Web Vitals'ı korumak için).
