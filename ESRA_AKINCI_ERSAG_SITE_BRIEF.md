# PROJE BRIEF — Esra Akıncı | Ersağ Çiğli Büro Müdürü Tanıtım Sitesi

> Bu dosya Claude Code'a doğrudan verilmek üzere hazırlanmıştır. Amaç: reklamdan gelen
> ziyaretçiyi ilk 3 saniyede yakalayan, network marketing konusuna ilgi duyan kişiyi
> ikna eden, tek sayfa (one-page) dijital "tanıtım kartı" niteliğinde bir web sitesi.

---

## 1. PROJE ÖZETİ

- **Kişi:** Esra Akıncı
- **Unvan:** Ersağ — Çiğli Büro Müdürü
- **Şirket:** Ersağ Temizlik ve Kozmetik Ürünleri (Denizli merkezli, 2002/2006 kurulan,
  yerli sermayeli network marketing / doğrudan satış şirketi. Ürün kategorileri: gıda
  takviyeleri, kozmetik, temizlik ürünleri, saklama kapları, sabit yağlar. Fosfatsız
  temizlik ürünlerini Türkiye'de ilk üreten firma olma iddiası var, doğal/bitkisel
  içerik vurgusu güçlü bir marka kimliği.)
- **Sitenin amacı:** Bu bir e-ticaret sitesi DEĞİL. Bu bir **lead-generation / dijital
  kartvizit** sitesi. Reklamdan (Meta/Instagram/Google Ads) gelen, network marketing'e
  meraklı kişiyi karşılayıp, Esra Akıncı'nın güvenilirliğini, kariyerini ve Ersağ
  fırsatını 60 saniye içinde anlatıp WhatsApp/telefon/form üzerinden iletişime
  geçirmek.
- **Hedef kitle:** Ek gelir arayan, network marketing'i araştıran, genelde 25-55 yaş
  arası, mobilden giren kullanıcılar (reklam trafiğinin çoğu mobil olur — mobil-first
  tasarım ZORUNLU).
- **Ton:** Güven verici, sıcak, profesyonel ama samimi, abartılı "zengin ol" vaadi
  YOK — dürüst, sürdürülebilir gelir ve doğal ürün kalitesi vurgusu VAR.

---

## 2. CLAUDE CODE İÇİN ÇALIŞMA TALİMATI (ÖNEMLİ)

Claude Code bu projeye başlamadan önce **mutlaka** aşağıdaki skill dosyalarını
okumalı ve uygulamalıdır:

1. `/mnt/skills/public/frontend-design/SKILL.md` — Bu proje bir "template" gibi
   durmamalı. Skill'deki tipografi, renk paleti ve "sıradan default tasarımdan kaçın"
   prensiplerini birebir uygula. Generic Bootstrap/Tailwind-default görünümünden
   kesinlikle kaçın.
2. Kullanıcının kendi skill klasöründeki şu dosyalar da bu proje için doğrudan
   ilgilidir, **hepsini** oku ve harmanla:
   - `/mnt/skills/user/senior-frontend/SKILL.md`
   - `/mnt/skills/user/frontend-skills/SKILL.md` (3D web deneyimi — bu proje 3D
     istediği için kritik)
   - `/mnt/skills/user/ui-design/SKILL.md` (renk paleti, font eşleştirme, UX
     kuralları için)
   - `/mnt/skills/user/web-performance-optimiazsyon/SKILL.md` (3D nesneler +
     reklam trafiği = performans kritik, Core Web Vitals'ı bozmamalı)
   - `/mnt/skills/user/frontend-desing-2/SKILL.md`

   Not: `caveman-mode` skill'i bu proje için KAPALI kalsın (kod/commit dışında
   normal, açıklayıcı Türkçe/İngilizce iletişim kullanılsın).

3. Birden fazla skill çakışırsa: **frontend-design** (Anthropic resmi skill)
   estetik karar vericisi olsun, diğerleri (3D, performans, UI-design) onu
   tamamlayan teknik katman olarak kullanılsın.

**Teknoloji tercihi:** React + Tailwind (yalnızca temel utility class'lar) +
Three.js (r128 uyumlu, `CapsuleGeometry` KULLANMA, `CylinderGeometry`/
`SphereGeometry` kullan) veya vanilla HTML/CSS/JS + Three.js — Claude Code hangisi
performans açısından daha uygunsa ona karar verebilir, ama 3D sahne mutlaka
lazy-load edilmeli (ilk ekran/LCP'yi bloklamamalı).

---

## 3. MARKA VE İÇERİK BAĞLAMI (Claude Code prompt'a bunu da eklesin)

- Ersağ'ın marka kimliği: **doğa, bitkisel köken, güven, yerli üretim, aile
  şirketi sıcaklığı.** Renk paleti bu doğal/organik hisle uyumlu olmalı: yeşil
  tonları (doğa/sağlık), toprak tonları, sıcak nötrler, altın/bronz vurgular
  (kariyer basamağı hissi — Ersağ'da "Altın Öncü", "Platin Öncü" gibi kariyer
  seviyeleri var, bu hiyerarşi görsel dilde ipucu olarak kullanılabilir ama
  abartılmadan).
- **Kesinlikle KAÇINILACAK klişeler:** Sarı-yeşil "amway tarzı" bayat network
  marketing site şablonları, ünlem işaretli "SEN DE KAZAN!!!" tarzı agresif
  başlıklar, stok fotoğraf gülen insanlar + para simgeleri kolajı, ışıltılı
  altın parça efektleri.
- **Ulaşılacak his:** Butik bir sağlık/wellness markasının kurumsal sitesi gibi
  hissettirmeli — Aesop, Weleda, The Ordinary gibi doğal kozmetik/wellness
  markalarının editoryal, sakin, güven veren estetiğinden ilham alınabilir,
  ama network marketing'in "insan hikayesi" ve "fırsat" mesajını da taşımalı.
- Esra Akıncı'nın gerçek kişisel fotoğrafı/biyografisi bu brief'te YOK —
  Claude Code yer tutucu (placeholder) içerik/görsel alanları bırakmalı ve
  kullanıcıya "gerçek fotoğraf ve kişisel hikaye metnini ekleyin" notunu
  düşmeli. Uydurma biyografi detayı (evli/bekar, çocuk sayısı, spesifik
  kazanç rakamı vb.) YAZILMAMALI.
- Gerçek kazanç rakamı, "ayda X TL kazanın" gibi doğrulanamayan finansal vaat
  YAZILMAMALI — bu hem güven kaybettirir hem de reklam platformlarında
  (Meta/Google) hesabın askıya alınmasına yol açabilir. Bunun yerine "esnek
  çalışma", "kendi işinin patronu olma", "ek gelir potansiyeli" gibi ifadeler
  kullanılmalı.

---

## 4. SAYFA YAPISI (Tek Sayfa, Scroll-Driven)

### 4.1 Hero (İlk Ekran)
- Full-viewport hero. Arka planda **hafif hareket eden 3D nesne**: örneğin
  organik/soyut bir form (yaprak, damla, DNA-sarmalı benzeri organik eğri,
  ya da Ersağ ürün şişesi/kapsül siluetinin stilize 3D hali) — parallax veya
  mouse-follow ile yavaşça dönen/yüzen bir kompozisyon.
- Esra Akıncı adı + "Ersağ Çiğli Büro Müdürü" unvanı net, güçlü tipografi ile.
- Tek cümlelik değer önermesi (value proposition) — örn: "Doğal ürünlerle
  sağlığınıza, network marketing ile geleceğinize yatırım yapın."
- Birincil CTA butonu: "WhatsApp'tan Ulaşın" (belirgin, sticky/floating olarak
  scroll boyunca da erişilebilir olmalı — mobilde alt sabit buton).
- İkincil CTA: "Daha Fazla Bilgi Al" (aşağı scroll indirge).

### 4.2 Esra Akıncı Kimdir / Neden Ben
- Kısa, samimi birinci ağızdan hikaye alanı (placeholder metin + net TODO notu).
- Güven unsurları: "Ersağ Çiğli Büro Müdürü", deneyim yılı (placeholder),
  ekip büyüklüğü (placeholder) gibi rakamlarla desteklenmiş kartlar
  (sayılar placeholder — gerçek veriyle doldurulacak, uydurma sayı KOYMA,
  "[X yıl]" gibi net placeholder bırak).
- Fotoğraf alanı: profesyonel, sıcak, güven veren portre için yer tutucu.

### 4.3 Ersağ Nedir / Neden Ersağ
- Şirketin kısa, doğru ve doğrulanabilir tanıtımı (2002/2006 kuruluş,
  Denizli merkezli, yerli sermaye, gıda takviyesi + kozmetik + temizlik
  ürün kategorileri, doğal/bitkisel içerik vurgusu, fosfatsız üretim
  öncüsü olma iddiası — bunları "iddia edilmektedir" tonunda değil ama
  abartısız, şirketin kendi resmi anlatımına sadık şekilde ver).
- 3-4 ürün kategorisi kartı (Gıda Takviyeleri, Kozmetik, Temizlik, Arı
  Ürünleri gibi) — her biri küçük 3D ikon veya stilize illüstrasyonla.

### 4.4 Gıda Takviyeleri Vitrin Bölümü
- Kullanıcı özellikle "gıda takviyeleri" temasını vurguladığı için bu bölüm
  görsel olarak öne çıkmalı: 3D döner şişe/kapsül render'ı, doğal
  bitki/yaprak dokuları, "doğadan gelen güç" temalı kompozisyon.
- Yasal uyarı metni MUTLAKA eklenmeli (Ersağ'ın kendi sitesinde de var):
  "Bu ürünler ilaç değildir, hastalıkların önlenmesi veya tedavisi amacıyla
  kullanılmaz." gibi bir feragat notu, küçük ama okunabilir şekilde.

### 4.5 Network Marketing Fırsatı / Neden Bu İşe Başlamalısınız
- 3-4 maddelik sade fayda listesi: esneklik, düşük başlangıç maliyeti,
  ekip desteği, kişisel gelişim.
- Abartısız, gerçekçi ton. Kazanç rakamı vermeden "fırsat" anlatımı.

### 4.6 Nasıl Başlarım / Süreç (3 Adım)
- Basit, görsel 3 adımlı bir zaman çizelgesi/akış: 1) İletişime Geç
  2) Tanışma Görüşmesi 3) Ürünleri/Fırsatı Keşfet.

### 4.7 Sosyal Kanıt (Opsiyonel Placeholder)
- Eğer referans/yorum yoksa bu bölüm placeholder olarak "Yakında: Ekip
  Üyelerimizden Görüşler" şeklinde bırakılabilir ya da tamamen atlanabilir
  — Claude Code karar versin, uydurma müşteri yorumu YAZMASIN.

### 4.8 İletişim / Kapanış CTA
- Büyük, net iletişim bloğu: WhatsApp butonu, telefon, (varsa) Instagram/
  sosyal medya ikonları, basit iletişim formu (ad, telefon, mesaj).
- Form sadece frontend olsun (backend entegrasyonu bu aşamada kapsam dışı,
  ileride bir form servisi bağlanabilir notunu düş).
- Alt bilgi (footer): Ersağ ile bağımsız temsilcilik ilişkisinin şeffaf
  belirtilmesi iyi olur — örn. "Esra Akıncı, Ersağ'ın bağımsız iş
  ortağıdır." gibi bir şeffaflık notu (resmi marka karışıklığını önler).

---

## 5. TASARIM VE 3D YÖNERGELERİ

- **3D nesneler nerede kullanılsın:** Hero arka planı, ürün kategorisi
  ikonları, gıda takviyeleri vitrini. Aşırıya kaçma — 3D dekoratif olsun,
  performansı ve okunabilirliği asla feda etme.
- **Performans kuralı:** Mobil reklam trafiği geldiği için ilk yüklemede
  3D sahne ağır olmamalı. Three.js sahnesini `IntersectionObserver` ile
  görünür olduğunda başlat, düşük poligon sayısı kullan, gölgeleri
  minimumda tut, `requestAnimationFrame` throttle uygula.
- **Tipografi:** Bir serif (başlıklar için, editoryal/güven hissi) + bir
  sans-serif (gövde metni için okunabilirlik) eşleşmesi — jenerik
  Inter-only görünümden kaçın. `ui-design` skill'indeki font eşleştirme
  önerilerinden seç.
- **Renk paleti önerisi (başlangıç noktası, Claude Code detaylandırsın):**
  Koyu yosun yeşili / şeftali-toprak / krem-bej zemin / sıcak altın vurgu.
  Yüksek kontrast ve erişilebilirlik (WCAG AA) korunmalı.
- **Mikro-etkileşimler:** Scroll'da yumuşak fade/slide-in animasyonları,
  buton hover'larında ince 3D tilt veya glow — abartısız, "premium"
  hissi veren, "ucuz şablon" hissi vermeyen bir seviyede.
- **Responsive:** Mobil-first. Masaüstünde 3D sahne daha zengin
  olabilir, mobilde basitleştirilmiş/statik fallback düşünülmeli.

---

## 6. YASAL / ETİK NOTLAR (Claude Code'un dikkat etmesi gereken)

- Gerçek kazanç iddiası, "garanti gelir", "hızlı zengin ol" dili
  KULLANILMASIN.
- Gıda takviyeleri için sağlık iddiası ("hastalığı iyileştirir" vb.)
  KESİNLİKLE YAZILMASIN; feragat metni eklenmeli.
- Ersağ'ın resmi logosu/marka varlıkları kullanıcı tarafından temin
  edilmeli — Claude Code bunları uydurmasın, yer tutucu bırakmalı.
- Esra Akıncı'nın gerçek kişisel bilgileri (biyografi, fotoğraf,
  telefon/WhatsApp numarası) kullanıcı tarafından doldurulacak alanlar
  olarak açıkça işaretlenmeli (`{{TODO: ...}}` gibi bir placeholder
  formatı önerilir).

---

## 7. TESLİM EDİLECEKLER

1. Tek sayfa, tam responsive site (HTML/CSS/JS veya React — Claude Code
   kararını versin, proje karmaşıklığına göre basit statik HTML+Three.js
   muhtemelen bakım/hız açısından daha uygun olur).
2. Tüm placeholder alanlar net şekilde işaretlenmiş olmalı.
3. Kısa bir `README.md`: hangi alanların (fotoğraf, telefon, WhatsApp
   linki, gerçek biyografi metni) doldurulması gerektiğini listeleyen.

---

## 8. CLAUDE CODE'A DOĞRUDAN KOMUT ÖNERİSİ

Kullanıcı bu dosyayı Claude Code'a şu şekilde verebilir:

```
Bu klasördeki ESRA_AKINCI_ERSAG_SITE_BRIEF.md dosyasını oku ve buradaki
talimatlara göre siteyi oluştur. Başlamadan önce belirtilen tüm SKILL.md
dosyalarını (frontend-design + kullanıcı skill'leri) mutlaka incele ve
uygula. Tasarımda gerçek yaratıcılık sınırlarını zorla, şablon hissi
verme. 3D nesneleri performanstan ödün vermeden entegre et.
```
