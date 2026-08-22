/* ============================================================
   Esra Akıncı — Ersağ Tanıtım Sitesi
   Etkileşim + lazy-load 3D (Three.js r128)
   Performans ilkeleri:
   - Three.js CDN'den ancak sayfa yüklendikten SONRA (idle) çekilir → LCP'yi bloklamaz
   - Sahneler IntersectionObserver ile görünürken çalışır, görünmezken durur
   - pixelRatio 2 ile sınırlı, gölge yok, düşük poligon
   - prefers-reduced-motion / WebGL yoksa CSS fallback'te kalınır
   ============================================================ */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isMobile = window.matchMedia('(max-width: 720px)').matches;

  /* JS çalışıyor işareti. Başlık perde açılışı gibi "JS başlangıç
     durumunu kurar" efektleri buna bağlı — script yüklenmezse başlık
     sonsuza dek kırpık kalmasın. */
  document.documentElement.classList.add('js');

  /* ---------- Yıl ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header scroll durumu ---------- */
  var header = document.querySelector('.site-header');
  var lastScrolled = false;
  var docEl = document.documentElement;
  var progressQueued = false;

  /* Okuma ilerlemesi → --scroll-progress (0..1), header'ın ::after'ını
     scaleX ile sürer. Ayrı dinleyici açılmaz, mevcut olana katlanır;
     yazma rAF ile throttle edilir. */
  function writeProgress() {
    progressQueued = false;
    var max = docEl.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    if (p < 0) p = 0;
    if (p > 1) p = 1;
    docEl.style.setProperty('--scroll-progress', p.toFixed(4));
  }

  /* Hero'ya özel ilerleme (0..1): sayfa geneli --scroll-progress hero sahnesi
     için fazla kaba kalıyor — hero yüksekliğine göre ayrı hesaplanır. Hero
     sahnesi bunu her karede okur; ayrı scroll dinleyicisi açılmaz. */
  var heroEl = document.querySelector('.hero');
  var heroProgress = 0;

  function onScroll() {
    var scrolled = window.scrollY > 24;
    if (scrolled !== lastScrolled) {
      header.classList.toggle('scrolled', scrolled);
      lastScrolled = scrolled;
    }
    if (heroEl) {
      var h = heroEl.offsetHeight || 1;
      var hp = window.scrollY / h;
      heroProgress = hp < 0 ? 0 : (hp > 1 ? 1 : hp);
    }
    if (!progressQueued) {
      progressQueued = true;
      requestAnimationFrame(writeProgress);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobil menü ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var mobileMenu = document.getElementById('mobileMenu');
  if (toggle && mobileMenu) {
    toggle.addEventListener('click', function () {
      var open = mobileMenu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
      mobileMenu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        mobileMenu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        mobileMenu.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
      });
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* ---------- İletişim formu → WhatsApp ----------
     Sunucu yok. Form, alanları okunabilir bir mesaja çevirip ziyaretçinin
     kendi WhatsApp'ında hazır olarak açar; ziyaretçi "gönder"e basınca
     mesaj doğrudan Esra'nın telefonuna düşer.

     Neden bu yol: hiçbir veri saklanmaz (KVKK yükü yok), aylık ücret yok,
     ve mesaj ziyaretçinin GERÇEK numarasından geldiği için üzerine
     doğrudan cevap yazılabilir.

     Karşılığı: ziyaretçinin WhatsApp'ı olmalı ve son adımda "gönder"e
     basmalı. O adımda vazgeçerse kayıt kalmaz — bu yüzden buton metni
     ne olacağını açıkça söylüyor. */
  var form = document.getElementById('contactForm');
  if (form) {
    /* Numara sayfadaki mevcut wa.me linklerinden okunur; böylece numara
       tek yerde (HTML'deki placeholder'lar) güncellenir, burada ikinci
       bir kopya tutulmaz. Placeholder doluyken eşleşmez → null döner. */
    var waNumber = (function () {
      var link = document.querySelector('a[href*="wa.me/"]');
      if (!link) return null;
      var m = link.getAttribute('href').match(/wa\.me\/(\d{10,15})/);
      return m ? m[1] : null;
    })();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('.form-status');
      var name = form.querySelector('#fName');
      var phone = form.querySelector('#fPhone');
      var msg = form.querySelector('#fMsg');

      if (!name.value.trim() || !phone.value.trim()) {
        status.textContent = 'Lütfen ad ve telefon alanlarını doldurun.';
        return;
      }

      if (!waNumber) {
        status.textContent =
          'WhatsApp numarası henüz tanımlanmadı. Lütfen sayfadaki WhatsApp butonunu kullanın.';
        return;
      }

      var lines = [
        'Merhaba, siteden yazıyorum.',
        '',
        'Ad: ' + name.value.trim(),
        'Telefon: ' + phone.value.trim()
      ];
      if (msg && msg.value.trim()) lines.push('Mesaj: ' + msg.value.trim());

      var url = 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(lines.join('\n'));

      status.textContent = 'WhatsApp açılıyor — göndermek için son adımda "gönder"e basın.';

      /* Form alanları BİLEREK temizlenmiyor: WhatsApp açılmazsa
         ziyaretçi yazdıklarını kaybetmesin. */
      var win = window.open(url, '_blank', 'noopener');
      if (!win) window.location.href = url;   // açılır pencere engellendiyse
    });
  }

  /* ============================================================
     SAHNELER — lazy load
     ============================================================ */
  var supportsWebGL = (function () {
    try {
      var canvas = document.createElement('canvas');
      return !!(window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch (e) { return false; }
  })();

  /* Hero sahnesi WebGL ister; hareket azaltma tercihinde de atlanır.
     Ürün vitrini WebGL kullanmaz ve kendi içinde hareketi azaltır —
     bu yüzden buradan erken çıkılmaz, yoksa vitrin hiç başlamaz. */
  var useHero3D = !prefersReducedMotion && supportsWebGL;

  var THREE_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var threePromise = null;

  function loadThree() {
    if (threePromise) return threePromise;
    threePromise = new Promise(function (resolve, reject) {
      var script = document.createElement('script');
      script.src = THREE_CDN;
      script.async = true;
      script.onload = function () { resolve(window.THREE); };
      script.onerror = reject;
      document.head.appendChild(script);
    });
    return threePromise;
  }

  /* Ortak: sahne çalıştırıcı — görünürlük + sekme durumuna göre durdur/başlat */
  function createRunner(renderFn, container) {
    var running = false;
    var rafId = null;

    function loop(t) {
      if (!running) return;
      renderFn(t);
      rafId = requestAnimationFrame(loop);
    }
    function start() {
      if (running) return;
      running = true;
      rafId = requestAnimationFrame(loop);
    }
    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    }

    // Görünür değilken render etme
    var visObserver = new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? start() : stop();
    }, { threshold: 0.05 });
    visObserver.observe(container);

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop();
      else {
        var rect = container.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight) start();
      }
    });

    return { start: start, stop: stop };
  }

  function makeRenderer(THREE, container) {
    var renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isMobile,
      powerPreference: 'low-power'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    window.addEventListener('resize', function () {
      renderer.setSize(container.clientWidth, container.clientHeight);
    }, { passive: true });

    return renderer;
  }

  /* ---------- HERO SAHNESİ: BÜYÜYEN AĞ ----------
     Fikir: merkezdeki tek düğümden dışa doğru büyüyen bir bağlantı ağı —
     "tek kişiden ekibe" hikâyesinin görsel karşılığı. Sahne girişte sıfırdan
     kurulur, ardından merkezden dışa nabız dalgaları yayılır.

     Teknik seçimler:
     - Düğümler tek bir THREE.Points; her düğüm ayrı mesh olsaydı 48 draw call
       ve düğüm başına ayrı materyal gerekirdi (nabız renk değiştiriyor).
       Points ile tek draw call, per-vertex boyut/renk serbest.
     - Bağlantılar tek LineSegments. Hem düğümler hem çizgiler aynı sürüklenme
       fonksiyonunu (DRIFT_GLSL) vertex shader'da uyguluyor — çizgi uçları
       düğümlerden asla kopmaz, CPU'da konum güncellenmez.
     - Zemin krem (açık) olduğu için additive blend kullanılmıyor: açık zeminde
       toplamalı harman beyaza doyurur. "Parlama" = daha koyu/doygun renk ve
       büyüyen nokta olarak ifade ediliyor. */

  /* Düğüm ve çizgi uçlarının ortak sürüklenme fonksiyonu. İki shader'da da
     birebir aynı olmak zorunda — bu yüzden tek yerde tutuluyor. */
  var DRIFT_GLSL = [
    'uniform float uDrift;',
    'vec3 drift(vec3 p, float phase, float time) {',
    '  return p + vec3(',
    '    sin(time * 0.9 + phase) * 0.34 * uDrift,',
    '    cos(time * 0.72 + phase * 1.7) * 0.26 * uDrift,',
    '    sin(time * 0.55 + phase * 0.6) * 0.30',
    '  );',
    '}'
  ].join('\n');

  /* Ağın ortak uniform'ları: düğümler ve çizgiler aynı nesneleri paylaşır,
     böylece nabız/scroll/fare tek yerde güncellenir. */
  function heroUniforms(THREE, pixelRatio) {
    return {
      uTime:      { value: 0 },
      uPixelRatio:{ value: pixelRatio },
      uReveal:    { value: -1 },              // kaçıncı halkaya kadar açıldı
      uPulse:     { value: -10 },             // nabız dalgasının yarıçapı
      uMouse:     { value: new THREE.Vector2(0, 0) },
      uMouseOn:   { value: 0 },               // fare parlaması açık mı (FPS koruması)
      uSpread:    { value: 1 },               // scroll ile dışa açılma
      uFade:      { value: 1 },               // scroll ile sönme
      /* Aşağıdakiler görünür alan ölçüsüne göre init'te ayarlanır — sabit
         sahne birimi kullanılsa telefonda salınım ve parlama devasa kalırdı. */
      uDrift:     { value: 1 },               // salınım genliği çarpanı
      uGlowR:     { value: 4.2 },             // fare parlama yarıçapı
      uWaveW:     { value: 1.9 }              // nabız dalgasının kalınlığı
    };
  }

  function initHeroScene(THREE) {
    var container = document.getElementById('heroCanvasWrap');
    if (!container) return;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 60);
    camera.position.set(0, 0, 14);

    var renderer = makeRenderer(THREE, container);

    // Işıklar — gölge yok, maliyet düşük
    scene.add(new THREE.AmbientLight(0xf5efe2, 0.75));
    var keyLight = new THREE.DirectionalLight(0xfff3dd, 0.9);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    var rimLight = new THREE.DirectionalLight(0xdca47c, 0.4);
    rimLight.position.set(-6, -4, 3);
    scene.add(rimLight);

    var group = new THREE.Group();
    scene.add(group);

    /* ----- Görünür alan ölçüsü -----
       Yerleşim sabit sahne birimiyle yazılırsa dikey ekranlarda sahnenin
       neredeyse tamamı kadraj dışında kalıyor (telefonda görünür yarı genişlik
       ~2.7 birim, masaüstünde ~10.2). Bu yüzden her şey z=0 düzleminde
       görünen yarı genişlik/yükseklik oranında konumlanır. */
    var halfH = Math.tan((camera.fov * Math.PI / 180) / 2) * camera.position.z;
    var halfW = halfH * (container.clientWidth / container.clientHeight);
    var unit = Math.min(halfW, halfH);       // ölçek referansı (küçük kenar)
    var reach = Math.max(halfW, halfH);      // nabız/parlama yarıçapı referansı

    /* Paylaşılan uniform'lar burada kurulur: hem yaprak damarları hem ağ
       düğüm/bağlantıları aynı nesneleri okur — nabız, giriş ve scroll tek
       yerden sürülür. Salınım, parlama ve dalga kalınlığı sabit sahne birimi
       yerine görünür alan ölçüsüne bağlanır. */
    var uniforms = heroUniforms(THREE, renderer.getPixelRatio());
    uniforms.uDrift.value = Math.max(0.45, unit / 5.8);
    uniforms.uGlowR.value = reach * 0.42;
    uniforms.uWaveW.value = reach * 0.19;

    /* Ortam yansıması: 16x128 bir canvas'tan krem→altın→yeşil dikey gradyan
       üretilip küp haritaya çevriliyor. Harici dosya yok, bir kez üretilir.
       Küreler bu olmadan düz plastik görünüyordu. */
    var envMap = (function () {
      var c = document.createElement('canvas');
      c.width = 16; c.height = 128;
      var ctx = c.getContext('2d');
      var g = ctx.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0.00, '#fdf8ec');
      g.addColorStop(0.42, '#e3c68a');
      g.addColorStop(0.72, '#9a7b3f');
      g.addColorStop(1.00, '#2b4133');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 16, 128);

      var tex = new THREE.CanvasTexture(c);
      tex.mapping = THREE.EquirectangularReflectionMapping;
      var rt = new THREE.WebGLCubeRenderTarget(64);
      rt.fromEquirectangularTexture(renderer, tex);
      tex.dispose();
      return rt.texture;
    })();

    /* ----- YAPRAKLAR -----
       Bir yaprağın damar yapısı zaten bir ağdır; bu yüzden hero'nun "büyüyen
       bağlantı ağı" fikriyle aynı dili konuşuyor. Damarlar sahnedeki nabız
       dalgasını da alır (dünya koordinatı üzerinden), böylece yapraklar ayrı
       bir dekor değil aynı organizmanın parçası gibi okunur.

       Yaprak yerel koordinatta taban (0,0) → uç (0, len) yönünde uzanır. */

    // Yaklaşık yarı genişlik: damarların kontura taşmaması için
    function leafHalfWidth(t, wid) {
      return wid * Math.pow(Math.sin(Math.PI * Math.min(Math.max(t, 0), 1)), 0.8);
    }

    function buildLeafGeometry(len, wid, tipBias, segments) {
      var s = new THREE.Shape();
      s.moveTo(0, 0);
      s.bezierCurveTo(wid * 0.58, len * 0.16, wid * 0.98, len * 0.56, tipBias * wid * 0.14, len);
      s.bezierCurveTo(-wid * 0.98, len * 0.56, -wid * 0.58, len * 0.16, 0, 0);

      var geo = new THREE.ShapeGeometry(s, segments);

      /* Düz bir düzlem cansız duruyor: orta damardan uzaklaştıkça yaprak
         hafifçe kıvrılır, uca doğru da aşağı sarkar. Bir kerelik CPU işi. */
      var pos = geo.attributes.position;
      for (var i = 0; i < pos.count; i++) {
        var vx = pos.getX(i), vy = pos.getY(i);
        var curl = -Math.pow(vx / wid, 2) * len * 0.16;
        var droop = -Math.pow(Math.max(vy, 0) / len, 2) * len * 0.10;
        pos.setZ(i, curl + droop);
      }
      geo.computeVertexNormals();
      return geo;
    }

    /* Damarlar: orta damar + ondan çıkan yan damar çiftleri. aSpan = tabandan
       uca 0..1; giriş animasyonu bu eksende açılır. */
    function buildVeinGeometry(len, wid, pairs, samples) {
      var verts = [], spans = [];
      function seg(x1, y1, x2, y2) {
        verts.push(x1, y1, 0, x2, y2, 0);
        spans.push(Math.min(y1 / len, 1), Math.min(y2 / len, 1));
      }

      // Orta damar
      var midN = samples * 2;
      for (var m = 0; m < midN; m++) {
        var t1 = m / midN, t2 = (m + 1) / midN;
        seg(0, t1 * len, 0, t2 * len);
      }

      // Yan damarlar — uca yaklaştıkça kısalır, açıları daralır
      for (var p = 0; p < pairs; p++) {
        var t = 0.12 + (p / (pairs - 1)) * 0.74;
        var reachW = leafHalfWidth(t, wid) * 0.82;
        var rise = len * (0.16 - t * 0.07);
        for (var side = -1; side <= 1; side += 2) {
          var px = 0, py = t * len;
          for (var k = 1; k <= samples; k++) {
            var u = k / samples;
            // Kuadratik: tabanda dik çıkar, uca doğru kontura paralel yatar
            var nx2 = side * reachW * u;
            var ny2 = t * len + rise * (2 * u - u * u);
            seg(px, py, nx2, ny2);
            px = nx2; py = ny2;
          }
        }
      }

      var g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3));
      g.setAttribute('aSpan', new THREE.BufferAttribute(new Float32Array(spans), 1));
      return g;
    }

    var veinMat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: [
        'attribute float aSpan;',
        'uniform float uReveal;',
        'uniform float uPulse;',
        'uniform float uWaveW;',
        'varying float vGlow;',
        'varying float vOpen;',
        'void main() {',
        // Nabız dünya koordinatında ölçülür — dalga yapraktan da geçsin
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  float d = length(wp.xy);',
        '  float wave = 1.0 - smoothstep(0.0, uWaveW * 1.4, abs(d - uPulse));',
        '  vGlow = clamp(wave, 0.0, 1.0);',
        // Giriş: tabandan uca doğru açılır, ağın halkalarıyla eşzamanlı
        '  float open = clamp((uReveal + 0.33) / 3.2, 0.0, 1.0);',
        '  vOpen = 1.0 - smoothstep(open - 0.06, open + 0.02, aSpan);',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'precision mediump float;',
        'uniform float uFade;',
        'varying float vGlow;',
        'varying float vOpen;',
        'void main() {',
        '  vec3 idle = vec3(0.702, 0.553, 0.325);',
        '  vec3 hot  = vec3(0.400, 0.290, 0.110);',
        '  vec3 col = mix(idle, hot, vGlow);',
        '  gl_FragColor = vec4(col, (0.30 + vGlow * 0.38) * vOpen * uFade);',
        '}'
      ].join('\n')
    });

    /* Yerleşim yöne duyarlı. halfH kamera sabit olduğu için her ekranda aynı
       (~5.8); değişen tek şey halfW. Bu yüzden boy/en halfH'e, yatay konum
       halfW'ye bağlanır. Yapraklar kadrajın kenarından içeri girer — dikey
       ekranda çapraz uzansalardı başlığın üstünden geçerlerdi. */
    var portrait = halfW < halfH;
    var leafDefs = [
      { color: 0x2e4b38, z: -5.5, opacity: 0.52, tipBias:  0.35,
        nx: portrait ? -0.99 : -0.86, ny: portrait ? -0.18 : 0.14,
        len: portrait ? 0.78 : 1.22, wid: portrait ? 0.30 : 0.46,
        tilt: portrait ? -0.16 : -0.55 },
      { color: 0xc08a5e, z: -6.5, opacity: 0.46, tipBias: -0.30,
        nx: portrait ? 1.00 : 0.88, ny: portrait ? 0.28 : -0.26,
        len: portrait ? 0.66 : 1.04, wid: portrait ? 0.26 : 0.39,
        tilt: portrait ? Math.PI + 0.12 : 2.69 }
    ];

    var leaves = leafDefs.map(function (def) {
      var len = def.len * halfH, wid = def.wid * halfH;

      var blade = new THREE.Mesh(
        buildLeafGeometry(len, wid, def.tipBias, isMobile ? 14 : 24),
        new THREE.MeshStandardMaterial({
          color: def.color, roughness: 0.45, metalness: 0.18,
          envMap: envMap, envMapIntensity: 0.9,
          transparent: true, opacity: 0, side: THREE.DoubleSide,
          depthWrite: false
        })
      );

      var veins = new THREE.LineSegments(
        buildVeinGeometry(len, wid, isMobile ? 7 : 9, isMobile ? 3 : 4),
        veinMat
      );

      /* Yaprak kendi pivotunda döner (taban noktası), böylece rüzgâr salınımı
         sapından sallanıyormuş gibi olur. */
      var leaf = new THREE.Group();
      leaf.add(blade);
      leaf.add(veins);
      leaf.position.set(def.nx * halfW, def.ny * halfH, def.z);
      leaf.rotation.z = def.tilt;
      leaf.userData = {
        base: leaf.position.clone(),
        tilt: def.tilt,
        opacity: def.opacity,
        phase: Math.random() * Math.PI * 2,
        blade: blade
      };
      group.add(leaf);
      return leaf;
    });

    /* ----- Düğüm yerleşimi -----
       Dört halka: merkez 1 (Esra), sonra 6 / 14 / 27. Açılar altın açı ile
       kaydırılıyor ki halkalar kusursuz simetrik görünmesin.
       Metin alanı (.hero-content, max 860px) için eliptik dışlama: içine düşen
       düğüm elipsin kenarına itilir, başlık okunur kalır. */
    var RINGS = [
      { r: 0.00, n: 1  },
      { r: 0.45, n: 6  },
      { r: 0.72, n: 14 },
      { r: 1.00, n: 27 }
    ];

    /* Dışlama elipsi gerçek metin kutusundan ölçülür — 860px'lik sabit bir
       varsayım telefonda metnin tamamını kaplamaz, masaüstünde ise gereğinden
       geniş kalırdı. */
    var contentEl = document.querySelector('.hero-content');
    var exFx = 0.62, exFy = 0.34;
    if (contentEl) {
      var cr = contentEl.getBoundingClientRect();
      exFx = Math.min(0.92, (cr.width  / container.clientWidth)  * 1.10);
      exFy = Math.min(0.92, (cr.height / container.clientHeight) * 1.10);
    }
    var EX_RX = exFx * halfW, EX_RY = exFy * halfH;
    var GOLDEN = Math.PI * (3 - Math.sqrt(5));

    var nodes = [];
    var seq = 0;
    RINGS.forEach(function (ring, ri) {
      for (var i = 0; i < ring.n; i++) {
        var a = (i / ring.n) * Math.PI * 2 + seq * GOLDEN;
        var rad = ring.r * (0.88 + Math.random() * 0.24);
        // Kadrajın biraz dışına taşar — ağ çerçevede bitmiyormuş hissi verir
        var x = Math.cos(a) * rad * halfW * 1.08;
        var y = Math.sin(a) * rad * halfH * 1.04;

        if (ri > 0) {
          // Elipsin içindeyse dışarı it
          var e = Math.sqrt((x * x) / (EX_RX * EX_RX) + (y * y) / (EX_RY * EX_RY));
          if (e < 1) {
            var k = (1 / Math.max(e, 0.12)) * (1.02 + Math.random() * 0.22);
            x *= k; y *= k;
          }
        }

        var d = Math.sqrt(x * x + y * y);
        nodes.push({
          x: x,
          y: y,
          // Kubbe: dıştaki düğümler derinde. d/reach ile ekran boyutundan bağımsız
          z: -2.5 - Math.pow(d / reach, 2) * 3.4 + (Math.random() - 0.5) * 1.4,
          ring: ri,
          phase: Math.random() * Math.PI * 2,
          size: ri === 0 ? 26 : (18 - ri * 2.2) * (0.8 + Math.random() * 0.5)
        });
        seq++;
      }
    });
    // Merkez düğüm başlığın arkasında kalır, dikkat çekmesin diye derinde
    nodes[0].z = -6;

    var nodeCount = nodes.length;
    var nPos = new Float32Array(nodeCount * 3);
    var nPhase = new Float32Array(nodeCount);
    var nRing = new Float32Array(nodeCount);
    var nSize = new Float32Array(nodeCount);
    nodes.forEach(function (nd, i) {
      nPos[i * 3] = nd.x; nPos[i * 3 + 1] = nd.y; nPos[i * 3 + 2] = nd.z;
      nPhase[i] = nd.phase;
      nRing[i] = nd.ring;
      nSize[i] = nd.size;
    });

    var nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nPos, 3));
    nodeGeo.setAttribute('aPhase', new THREE.BufferAttribute(nPhase, 1));
    nodeGeo.setAttribute('aRing', new THREE.BufferAttribute(nRing, 1));
    nodeGeo.setAttribute('aSize', new THREE.BufferAttribute(nSize, 1));

    var nodeMat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: [
        'attribute float aPhase;',
        'attribute float aRing;',
        'attribute float aSize;',
        'uniform float uTime;',
        'uniform float uPixelRatio;',
        'uniform float uReveal;',
        'uniform float uPulse;',
        'uniform vec2  uMouse;',
        'uniform float uMouseOn;',
        'uniform float uGlowR;',
        'uniform float uWaveW;',
        'uniform float uSpread;',
        'varying float vGlow;',
        'varying float vAlpha;',
        DRIFT_GLSL,
        // easeOutBack — düğümler hafif "zıplayarak" belirir
        'float pop(float x) {',
        '  float c1 = 1.70158; float c3 = c1 + 1.0;',
        '  float k = x - 1.0;',
        '  return 1.0 + c3 * k * k * k + c1 * k * k;',
        '}',
        'void main() {',
        '  vec3 p = drift(position, aPhase, uTime);',
        '  p.xy *= uSpread;',
        // Giriş: halka sırasına göre belirme
        '  float rev = clamp(uReveal - aRing, 0.0, 1.0);',
        '  float grow = rev <= 0.0 ? 0.0 : pop(rev);',
        // Nabız: merkezden yayılan dalga geçerken parla
        '  float d = length(position.xy);',
        '  float wave = 1.0 - smoothstep(0.0, uWaveW, abs(d - uPulse));',
        // Fare yakınlığı
        '  float md = distance(p.xy, uMouse);',
        '  float mouse = (1.0 - smoothstep(0.0, uGlowR, md)) * uMouseOn;',
        '  vGlow = clamp(wave * 0.85 + mouse, 0.0, 1.0);',
        '  vAlpha = grow;',
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0);',
        '  gl_PointSize = aSize * grow * (1.0 + vGlow * 0.85) * uPixelRatio * (9.0 / -mv.z);',
        '  gl_Position = projectionMatrix * mv;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'precision mediump float;',
        'uniform float uFade;',
        'varying float vGlow;',
        'varying float vAlpha;',
        'void main() {',
        '  float d = length(gl_PointCoord - vec2(0.5));',
        '  if (d > 0.5) discard;',
        '  float halo = smoothstep(0.5, 0.06, d);',
        '  float core = smoothstep(0.24, 0.0, d);',
        // Açık krem zemin: parlama = daha koyu ve doygun bronz/yeşil
        // NOT: "active" GLSL ES 3.00'da ayrılmış kelime — kullanılamaz.
        '  vec3 idle = vec3(0.796, 0.631, 0.361);',
        '  vec3 hot  = vec3(0.482, 0.318, 0.098);',
        '  vec3 col = mix(idle, hot, vGlow);',
        '  float a = (halo * 0.42 + core * 0.58) * (0.55 + vGlow * 0.45);',
        '  gl_FragColor = vec4(col, a * vAlpha * uFade);',
        '}'
      ].join('\n')
    });

    var points = new THREE.Points(nodeGeo, nodeMat);
    group.add(points);

    /* ----- Bağlantılar -----
       Yakın düğüm çiftleri birleştirilir, düğüm başına derece sınırlanır
       (yoksa dış halka spagettiye döner). Çizgiler dış halkanın indeksine
       göre sıralanır: setDrawRange ile ilerleyen giriş animasyonu bedava. */
    var MAX_DIST = reach * 0.5, MAX_DEG = 3;
    var degree = new Array(nodeCount).fill(0);
    var pairs = [];

    /* Merkez düğüm (Esra) her zaman ilk halkaya bağlanır — mesafe sınırından
       muaf. Dışlama elipsi ilk halkayı MAX_DIST'in ötesine ittiği için genel
       kural burada merkezi yalnız bırakırdı; oysa "merkezden büyüyen ağ"ın
       tamamı bu bağlantılara dayanıyor. */
    for (var h = 1; h < nodeCount; h++) {
      if (nodes[h].ring !== 1) continue;
      degree[0]++; degree[h]++;
      pairs.push({ a: 0, b: h, order: 0 });
    }

    for (var a = 0; a < nodeCount; a++) {
      for (var b = a + 1; b < nodeCount; b++) {
        if (Math.abs(nodes[a].ring - nodes[b].ring) > 1) continue;
        var dx = nodes[a].x - nodes[b].x;
        var dy = nodes[a].y - nodes[b].y;
        var dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > MAX_DIST) continue;
        if (degree[a] >= MAX_DEG || degree[b] >= MAX_DEG) continue;
        degree[a]++; degree[b]++;
        pairs.push({ a: a, b: b, order: Math.max(nodes[a].ring, nodes[b].ring) + dist * 0.1 });
      }
    }
    pairs.sort(function (p, q) { return p.order - q.order; });

    var lPos = new Float32Array(pairs.length * 6);
    var lPhase = new Float32Array(pairs.length * 2);
    var lRing = new Float32Array(pairs.length * 2);
    pairs.forEach(function (pr, i) {
      [pr.a, pr.b].forEach(function (idx, k) {
        var nd = nodes[idx];
        lPos[i * 6 + k * 3]     = nd.x;
        lPos[i * 6 + k * 3 + 1] = nd.y;
        lPos[i * 6 + k * 3 + 2] = nd.z;
        lPhase[i * 2 + k] = nd.phase;
        lRing[i * 2 + k]  = nd.ring;
      });
    });

    var lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3));
    lineGeo.setAttribute('aPhase', new THREE.BufferAttribute(lPhase, 1));
    lineGeo.setAttribute('aRing', new THREE.BufferAttribute(lRing, 1));
    lineGeo.setDrawRange(0, 0);

    var lineMat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: [
        'attribute float aPhase;',
        'attribute float aRing;',
        'uniform float uTime;',
        'uniform float uPulse;',
        'uniform float uWaveW;',
        'uniform float uSpread;',
        'varying float vGlow;',
        DRIFT_GLSL,
        'void main() {',
        '  vec3 p = drift(position, aPhase, uTime);',
        '  p.xy *= uSpread;',
        '  float d = length(position.xy);',
        '  float wave = 1.0 - smoothstep(0.0, uWaveW * 1.26, abs(d - uPulse));',
        // Düşük genlikli sürekli parıltı
        '  float shimmer = 0.5 + 0.5 * sin(uTime * 2.5 + aPhase * 3.1);',
        '  vGlow = clamp(wave * 0.9 + shimmer * 0.18, 0.0, 1.0);',
        '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);',
        '}'
      ].join('\n'),
      fragmentShader: [
        'precision mediump float;',
        'uniform float uFade;',
        'varying float vGlow;',
        'void main() {',
        '  vec3 idle = vec3(0.741, 0.596, 0.361);',
        '  vec3 hot  = vec3(0.310, 0.400, 0.310);',
        '  vec3 col = mix(idle, hot, vGlow);',
        '  gl_FragColor = vec4(col, (0.16 + vGlow * 0.30) * uFade);',
        '}'
      ].join('\n')
    });

    var lines = new THREE.LineSegments(lineGeo, lineMat);
    group.add(lines);

    /* ----- Fare ----- */
    var targetX = 0, targetY = 0, curX = 0, curY = 0;
    var ndcX = 0, ndcY = 0;
    if (!isMobile) {
      window.addEventListener('mousemove', function (e) {
        ndcX = (e.clientX / window.innerWidth) * 2 - 1;
        ndcY = -((e.clientY / window.innerHeight) * 2 - 1);
        targetX = ndcX;
        targetY = -ndcY;
      }, { passive: true });
    }

    /* Yerleşim açılıştaki en-boy oranına göre kuruldu. Pencere daralırsa (ör.
       telefonu dikey çevirmek) ağ kadraj dışına taşacaktı; sahneyi yeniden
       kurmak yerine grup eşit oranda küçültülür. */
    var baseHalfW = halfW;
    window.addEventListener('resize', function () {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      uniforms.uPixelRatio.value = renderer.getPixelRatio();

      var hw = Math.tan((camera.fov * Math.PI / 180) / 2) * 14 * camera.aspect;
      var k = Math.min(1, hw / baseHalfW);
      group.scale.set(k, k, 1);
    }, { passive: true });

    /* ----- FPS koruması -----
       Mobilde tam sürüm çalışıyor. Cihaz yetişemezse düğüm sayısı değil,
       yalnızca fare parlaması kapanır — sahne aynı görünür, yük düşer.
       Kapatmak için: ADAPTIVE = false */
    var ADAPTIVE = true;
    var fpsFrames = 0, fpsSince = 0, degraded = false;

    var PULSE_PERIOD = 4.0;
    var t0 = 0;
    var scrollSmooth = 0;

    var runner = createRunner(function (time) {
      var t = time * 0.001;
      if (!t0) { t0 = t; fpsSince = t; }
      var el = t - t0;

      uniforms.uTime.value = t;

      // Giriş: halka başına 0.45 sn gecikme
      uniforms.uReveal.value = (el - 0.15) / 0.45;

      // Çizgiler merkezden dışa doğru çizilir (çift sayıda vertex)
      var lineT = (el - 0.4) / 1.7;
      lineT = lineT < 0 ? 0 : (lineT > 1 ? 1 : lineT);
      lineGeo.setDrawRange(0, Math.floor(pairs.length * lineT) * 2);

      // Nabız — giriş bitince başlar
      if (el > 2.1) {
        var pt = ((el - 2.1) % PULSE_PERIOD) / PULSE_PERIOD;
        uniforms.uPulse.value = pt * reach * 1.25;
      }

      // Scroll: kamera dalışı + dışa açılma + sönme
      scrollSmooth += (heroProgress - scrollSmooth) * 0.08;
      camera.position.z = 14 - scrollSmooth * 5;
      uniforms.uSpread.value = 1 + scrollSmooth * 0.25;
      uniforms.uFade.value = Math.max(0, 1 - scrollSmooth * 0.85);
      group.rotation.z = scrollSmooth * 0.12;

      // Fare / mobilde yavaş otomatik salınım
      if (isMobile) {
        targetX = Math.sin(t * 0.15) * 0.55;
        targetY = Math.cos(t * 0.11) * 0.35;
        ndcX = Math.sin(t * 0.09) * 0.8;
        ndcY = Math.cos(t * 0.13) * 0.5;
      }
      curX += (targetX - curX) * 0.06;
      curY += (targetY - curY) * 0.06;
      group.rotation.y = curX * 0.28;
      group.rotation.x = curY * 0.14 + scrollSmooth * 0.35;
      camera.position.x = -curX * 0.9;
      camera.position.y = curY * 0.5;
      camera.lookAt(0, 0, -2);

      // İmleci z=0 düzlemine yansıt (kamera z'si scroll ile değişiyor)
      var halfH = Math.tan((camera.fov * Math.PI / 180) / 2) * camera.position.z;
      uniforms.uMouse.value.set(ndcX * halfH * camera.aspect, ndcY * halfH);
      uniforms.uMouseOn.value = degraded ? 0 : (el > 1.6 ? 1 : 0);

      /* Yapraklar: sapından sallanan rüzgâr salınımı + yavaş derinlik dönüşü.
         Ağdan farklı periyotlar — sahne tek ritme kilitlenmesin. */
      var leafOpen = Math.min(1, Math.max(0, (el - 0.1) / 1.2));
      leaves.forEach(function (leaf, idx) {
        var u = leaf.userData;
        var dir = idx % 2 === 0 ? 1 : -1;
        leaf.rotation.z = u.tilt + Math.sin(t * 0.7 + u.phase) * 0.05;
        leaf.rotation.y = Math.sin(t * 0.45 + u.phase) * 0.22 * dir;
        leaf.position.x = u.base.x * uniforms.uSpread.value;
        leaf.position.y = u.base.y * uniforms.uSpread.value +
                          Math.sin(t * 0.34 + u.phase) * unit * 0.05;
        u.blade.material.opacity = u.opacity * leafOpen * uniforms.uFade.value;
      });

      if (ADAPTIVE && !degraded) {
        fpsFrames++;
        if (t - fpsSince >= 2) {
          if (fpsFrames / (t - fpsSince) < 30) degraded = true;
          fpsFrames = 0; fpsSince = t;
        }
      }

      renderer.render(scene, camera);
    }, container);

    renderer.domElement.classList.add('ready');
    runner.start();
  }

  /* ---------- VİTRİN: ÜRÜN VİTRİNİ ----------
     Şişe bir DÖNME CİSMİ: her yatay kesiti bir daire. Bu yüzden ürün, dönen
     düz bir fotoğraf levhası değil, gerçek bir katı cisim olarak çizilir.

     tools/prep_urun.py fotoğraftan iki şey üretir:
       urunN-wrap.webp  → 360°'ye açılmış yüzey dokusu (silindirik unwrap)
       urunN.json       → satır başına yarıçap profili + kapak aralığı
     Burada, her kare için silüetin içi satır satır taranır; ekrandaki x
     konumu yüzey açısına (θ = asin(x/r)) çevrilir, dokudan o açının rengi
     okunur ve üstüne ışık hesabı bindirilir. Dönüş = dokunun açı kayması.

     Gölgelendirme yalnızca θ'ya bağlı olduğundan (dönüş açısına DEĞİL) tek
     seferlik LUT'a alınır; kare başına iş, doku okuması + üç çarpma kalır. */
  function initVitrinShowcase() {
    var wrap = document.getElementById('vitrinCanvasWrap');
    var deck = document.getElementById('vitrinDeck');
    var glow = document.getElementById('vitrinGlow');
    var captionEl = document.getElementById('vitrinCaption');
    var nameEl = document.getElementById('vitrinProductName');
    var dotsEl = document.getElementById('vitrinDots');
    if (!wrap || !deck) return;

    var SOURCES = ['images/urun/urun1.json', 'images/urun/urun2.json',
                   'images/urun/urun3.json'];

    /* Slot yerleşimi: 0 = önde, 1/2 = arkada sağ/sol. */
    var LAYOUT = [
      { x:   0, z:    0, ry:   0, s: 1,    op: 1,    blur: 0,   bright: 1    },
      { x:  68, z: -250, ry: -28, s: 0.76, op: 0.58, blur: 1.5, bright: 0.85 },
      { x: -68, z: -250, ry:  28, s: 0.76, op: 0.58, blur: 1.5, bright: 0.85 }
    ];

    var SPIN_MS = 26000;      // bir tam turun süresi
    var DRAG_DEG = 0.55;      // sürüklemede piksel başına dönüş
    var MAX_DPR = 1.5;        // render çözünürlüğü tavanı (kare süresi için)

    /* ---- θ tabloları: asin ve gölgelendirme, t = x/r üzerinden ---- */
    var LUT_N = 2048;
    var asinDeg = new Float32Array(LUT_N + 1);
    for (var i = 0; i <= LUT_N; i++) {
      asinDeg[i] = Math.asin(i / LUT_N * 2 - 1) * 180 / Math.PI;
    }

    function shadeLUT(lightDeg, metal) {
      /* mul: albedoyu çarpan (diffuse × fresnel), add: eklenen parlama.
         prep_urun.py'deki render() ile birebir aynı formül. */
      var mul = new Float32Array(LUT_N + 1);
      var add = new Float32Array(LUT_N + 1);
      var thL = lightDeg * Math.PI / 180;
      for (var k = 0; k <= LUT_N; k++) {
        var t = k / LUT_N * 2 - 1;
        var th = Math.asin(t);
        var c = Math.max(0, Math.cos(th - thL));
        var at = Math.abs(t);
        mul[k] = (0.62 + 0.38 * c) * (1 - 0.30 * at * at * at);
        var spec = metal ? 0.34 * Math.pow(c, 22)
                         : 0.13 * Math.pow(c, 60) + 0.07 * Math.pow(c, 8);
        var rim = t > 0 ? 0.10 * Math.min(1, Math.max(0, (at - 0.90) / 0.10)) : 0;
        add[k] = (spec + rim) * 255;
      }
      return { mul: mul, add: add };
    }

    function loadImage(src) {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { reject(new Error('Görsel yüklenemedi: ' + src)); };
        img.src = src;
      });
    }

    /* Dokuyu piksel dizisine çevirir. Tainted canvas'ta (file://) null döner
       → çağıran taraf still görsele düşer. */
    function readTexture(img, w, h) {
      var cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      var cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0, w, h);
      try { return cx.getImageData(0, 0, w, h).data; }
      catch (e) { return null; }
    }

    function loadProduct(url) {
      return fetch(url).then(function (r) { return r.json(); }).then(function (meta) {
        var base = url.replace(/\.json$/, '');
        return loadImage(base + '-wrap.webp').then(function (img) {
          var tex = readTexture(img, meta.texW, meta.texH);
          return {
            meta: meta,
            tex: tex,
            still: base + '-still.webp',
            radii: Float32Array.from(meta.radii),
            glass: shadeLUT(meta.light, false),
            metal: shadeLUT(meta.light, true)
          };
        });
      });
    }

    /* ---- Tek karelik çizim: silüetin içini satır satır doldurur ---- */
    function draw(p, ctx, W, H, angle) {
      var m = p.meta, tex = p.tex, radii = p.radii;
      var texW = m.texW, texH = m.texH;
      var img = ctx.createImageData(W, H);
      var out = img.data;
      var scale = H / texH;
      var cx = W / 2;
      var capTop = m.capY[0], capBot = m.capY[1];
      var ang = ((angle % 360) + 360) % 360;

      for (var yo = 0; yo < H; yo++) {
        var ty = (yo / scale) | 0;
        if (ty >= texH) ty = texH - 1;
        var r = radii[ty] * scale;
        if (r < 0.5) continue;
        var lut = (ty >= capTop && ty <= capBot) ? p.metal : p.glass;
        var mul = lut.mul, add = lut.add;
        var texRow = ty * texW * 4;
        var rowOut = yo * W * 4;
        var x0 = Math.max(0, Math.floor(cx - r));
        var x1 = Math.min(W - 1, Math.ceil(cx + r));

        for (var xo = x0; xo <= x1; xo++) {
          var dx = xo + 0.5 - cx;
          var t = dx / r;
          if (t < -1) t = -1; else if (t > 1) t = 1;
          var k = ((t + 1) * 0.5 * LUT_N) | 0;

          // θ (derece) + dönüş açısı → doku sütunu
          var u = (asinDeg[k] + ang) * (texW / 360);
          u = u % texW;
          if (u < 0) u += texW;
          var si = texRow + ((u | 0) << 2);

          var f = mul[k], a = add[k];
          var o = rowOut + (xo << 2);
          out[o]     = tex[si]     * f + a;
          out[o + 1] = tex[si + 1] * f + a;
          out[o + 2] = tex[si + 2] * f + a;
          // Kenarda kısmi kapsama → tırtıksız silüet
          var cov = r + 0.5 - (dx < 0 ? -dx : dx);
          out[o + 3] = cov >= 1 ? 255 : (cov <= 0 ? 0 : (cov * 255) | 0);
        }
      }
      ctx.putImageData(img, 0, 0);
    }

    Promise.all(SOURCES.map(loadProduct)).then(function (products) {
      var index = 0;
      var dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);

      var cards = products.map(function (p, i) {
        var card = document.createElement('figure');
        card.className = 'vp-card';
        card.style.setProperty('--ratio',
          (2 * p.meta.maxR / p.meta.texH).toFixed(4));

        var pool = document.createElement('div');
        pool.className = 'vp-pool';
        card.appendChild(pool);

        if (p.tex) {
          var cv = document.createElement('canvas');
          cv.className = 'vp-canvas';
          card.appendChild(cv);
          card._cv = cv;
          card._ctx = cv.getContext('2d');
        } else {
          // Doku okunamadı (tainted canvas): sabit görsele düş
          var im = document.createElement('img');
          im.className = 'vp-canvas';
          im.src = p.still;
          im.alt = p.meta.name;
          im.draggable = false;
          card.appendChild(im);
        }
        card._p = p;
        card.addEventListener('click', function () { go(i, true); });
        deck.appendChild(card);
        return card;
      });

      /* Canvas piksel boyutu: CSS boyutu × DPR (tavanlı).
         ÖNEMLİ: getBoundingClientRect DEĞİL offsetWidth/Height kullanılır —
         kartlar 3B dönüşümle ölçeklendiği için rect, geçiş sırasında
         animasyonun o anki ara değerini verir ve canvas yanlış boyutlanır. */
      function resize() {
        cards.forEach(function (card) {
          var cv = card._cv;
          if (!cv) return;
          var w = Math.max(2, Math.round(card.offsetWidth * dpr));
          var h = Math.max(2, Math.round(card.offsetHeight * dpr));
          if (cv.width !== w || cv.height !== h) {
            cv.width = w; cv.height = h;
            card._dirty = true;
          }
        });
      }

      function paint(card, angle) {
        if (!card._cv) return;
        draw(card._p, card._ctx, card._cv.width, card._cv.height, angle);
        card._dirty = false;
      }

      var dots = [];
      if (dotsEl) {
        dotsEl.innerHTML = '';
        products.forEach(function (p, i) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'vp-dot';
          b.setAttribute('aria-label', p.meta.name);
          b.addEventListener('click', function () { go(i, true); });
          dotsEl.appendChild(b);
          dots.push(b);
        });
      }

      function place() {
        cards.forEach(function (card, i) {
          var slot = (i - index + cards.length) % cards.length;
          var L = LAYOUT[Math.min(slot, LAYOUT.length - 1)];
          card.style.setProperty('--x', L.x + '%');
          card.style.setProperty('--z', L.z + 'px');
          card.style.setProperty('--ry', L.ry + 'deg');
          card.style.setProperty('--s', L.s);
          card.style.setProperty('--op', L.op);
          card.style.setProperty('--blur', L.blur + 'px');
          card.style.setProperty('--bright', L.bright);
          card.style.zIndex = String(10 - slot);
          card.classList.toggle('is-active', slot === 0);
        });
        if (glow) glow.style.setProperty('--tint', products[index].meta.tint);
        dots.forEach(function (d, i) {
          d.classList.toggle('active', i === index);
          d.setAttribute('aria-current', i === index ? 'true' : 'false');
        });
      }

      var nameTimer = null;
      function setName(instant) {
        if (!captionEl || !nameEl) return;
        clearTimeout(nameTimer);
        if (instant) { nameEl.textContent = products[index].meta.name; return; }
        captionEl.classList.add('switching');
        nameTimer = setTimeout(function () {
          nameEl.textContent = products[index].meta.name;
          captionEl.classList.remove('switching');
        }, 300);   /* CSS .vitrin-product-name geçişiyle eşleşir */
      }

      /* ---- Dönüş döngüsü ---- */
      var angle = 0, raf = null, last = 0, dragging = false, paused = false;

      function frame(now) {
        raf = requestAnimationFrame(frame);
        var dt = last ? Math.min(now - last, 64) : 0;
        last = now;
        if (!dragging && !paused && !prefersReducedMotion) {
          angle = (angle + dt * 360 / SPIN_MS) % 360;
        } else if (!cards[index]._dirty) {
          return;   // duruyor ve çizim güncel → boş kare
        }
        paint(cards[index], angle);
      }

      function run() {
        if (raf) return;
        last = 0;
        raf = requestAnimationFrame(frame);
      }
      function halt() {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
      }

      function go(i, byUser) {
        var n = ((i % cards.length) + cards.length) % cards.length;
        if (n === index) return;
        index = n;
        place();
        setName();
        resize();
        cards.forEach(function (c) { paint(c, c === cards[index] ? angle : 0); });
        if (byUser) sync();
      }

      /* ---- Yalnızca görünürken ve sekme öndeyken çalış ---- */
      var onScreen = false, tabVisible = !document.hidden;
      function sync() {
        /* Hareket azaltma tercihinde döngü hiç kurulmaz: ürün 0°'de duruyor,
           sürükleme zaten senkron çiziyor — boşa dönen rAF'a gerek yok. */
        if (onScreen && tabVisible && !prefersReducedMotion) run(); else halt();
      }

      var io = new IntersectionObserver(function (entries) {
        onScreen = entries[0].isIntersecting;
        sync();
      }, { threshold: 0.15 });
      io.observe(wrap);

      document.addEventListener('visibilitychange', function () {
        tabVisible = !document.hidden;
        sync();
      });

      /* Fare üstündeyken / klavye odağındayken dönüş durur:
         etiketi okumak isteyen kullanıcı ürünü kaçırmasın. */
      wrap.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'mouse') paused = true;
      });
      wrap.addEventListener('pointerleave', function () { paused = false; });
      wrap.addEventListener('focusin', function () { paused = true; });
      wrap.addEventListener('focusout', function () { paused = false; });

      /* ---- İmleç paralaksı: deste bütün olarak hafifçe eğilir ---- */
      var TILT = prefersReducedMotion ? 0 : 7;
      var tiltRaf = null, tiltY = 0, tiltX = 0;

      function flushTilt() {
        tiltRaf = null;
        deck.style.setProperty('--tilt-x', tiltX.toFixed(2) + 'deg');
        deck.style.setProperty('--tilt-y', tiltY.toFixed(2) + 'deg');
      }
      function queueTilt() { if (!tiltRaf) tiltRaf = requestAnimationFrame(flushTilt); }

      if (TILT) {
        wrap.addEventListener('pointermove', function (e) {
          if (e.pointerType !== 'mouse' || dragging) return;
          var r = wrap.getBoundingClientRect();
          tiltY = ((e.clientX - r.left) / r.width - 0.5) * 2 * TILT;
          tiltX = -((e.clientY - r.top) / r.height - 0.5) * 2 * (TILT * 0.6);
          queueTilt();
        }, { passive: true });
        wrap.addEventListener('pointerleave', function () {
          tiltX = 0; tiltY = 0; queueTilt();
        });
      }

      /* ---- Sürükleyerek elle çevirme ----
         cursor: grab'ın karşılığı: yatay sürükleme ürünü kendi ekseninde
         döndürür. Dokunmatikte de aynı; dikey kaydırma engellenmez
         (CSS touch-action: pan-y). */
      var dragFrom = 0, dragBase = 0, moved = 0;

      function dragStart(x) {
        dragging = true; moved = 0;
        dragFrom = x; dragBase = angle;
        wrap.classList.add('is-dragging');
      }
      function dragMove(x) {
        if (!dragging) return;
        var dx = x - dragFrom;
        if (Math.abs(dx) > moved) moved = Math.abs(dx);
        angle = dragBase + dx * DRAG_DEG;
        paint(cards[index], angle);
      }
      function dragEnd() {
        if (!dragging) return;
        dragging = false;
        wrap.classList.remove('is-dragging');
      }

      wrap.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse') return;
        dragStart(e.clientX);
      });
      window.addEventListener('pointermove', function (e) {
        if (dragging && e.pointerType === 'mouse') dragMove(e.clientX);
      }, { passive: true });
      window.addEventListener('pointerup', dragEnd);
      wrap.addEventListener('pointercancel', dragEnd);

      /* Dokunmatikte yön ayrımı: parmak dikeyde gidiyorsa bu bir sayfa
         kaydırmasıdır, ürünü çevirmeye kalkmayız. Yön ilk birkaç pikselde
         bir kez belirlenir, ortada değişmez — yoksa kaydırırken şişe titrer. */
      var touchY0 = 0, touchAxis = '';
      wrap.addEventListener('touchstart', function (e) {
        touchY0 = e.touches[0].clientY;
        touchAxis = '';
        dragStart(e.touches[0].clientX);
      }, { passive: true });
      wrap.addEventListener('touchmove', function (e) {
        var t = e.touches[0];
        if (!touchAxis) {
          var dx = Math.abs(t.clientX - dragFrom);
          var dy = Math.abs(t.clientY - touchY0);
          if (dx < 6 && dy < 6) return;          // henüz belirsiz
          touchAxis = dx > dy ? 'x' : 'y';
          if (touchAxis === 'y') { dragEnd(); return; }
        }
        if (touchAxis === 'x') dragMove(t.clientX);
      }, { passive: true });
      wrap.addEventListener('touchend', dragEnd, { passive: true });

      /* Yeniden boyutlandırmada canvas.width'e yazmak tuvali temizler —
         bu yüzden sadece aktif kart değil, hepsi yeniden çizilir. */
      window.addEventListener('resize', function () {
        resize();
        cards.forEach(function (c) { paint(c, c === cards[index] ? angle : 0); });
      }, { passive: true });

      /* ---- Görünür hale getir ---- */
      place();
      setName(true);
      resize();
      cards.forEach(function (c) { paint(c, 0); });
      if (captionEl) captionEl.hidden = false;
      wrap.classList.add('is-ready');
      sync();
    })
      .catch(function (err) {
        console.error('Ürün görselleri hazırlanamadı:', err);
      });
  }

  /* ---------- Yükleme stratejisi ----------
     Hero: sayfa 'load' + idle sonrası (LCP metni bloklamasın)
     Vitrin: bölüm viewport'a yaklaşınca */
  function whenIdle(fn) {
    if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 2500 });
    else setTimeout(fn, 350);
  }

  if (useHero3D) {
    window.addEventListener('load', function () {
      whenIdle(function () {
        loadThree().then(initHeroScene).catch(function () { /* fallback gradient kalır */ });
      });
    });
  }

  var vitrinWrap = document.getElementById('vitrinCanvasWrap');
  if (vitrinWrap) {
    var vitrinStarted = false;

    var startVitrin = function () {
      if (vitrinStarted) return;
      vitrinStarted = true;
      window.removeEventListener('scroll', vitrinScrollCheck);
      // Three.js gerekmez — vitrin CSS perspektifiyle çalışır
      initVitrinShowcase();
    };

    // Birincil tetikleyici: IntersectionObserver
    var vitrinObserver = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        vitrinObserver.disconnect();
        startVitrin();
      }
    }, { rootMargin: '400px 0px' });
    vitrinObserver.observe(vitrinWrap);

    // Yedek tetikleyici: IO'nun tetiklenmediği throttle edilmiş
    // ortamlar için scroll'da konum kontrolü
    var vitrinScrollCheck = function () {
      if (vitrinStarted) return;
      var rect = vitrinWrap.getBoundingClientRect();
      if (rect.top < window.innerHeight + 400) startVitrin();
    };
    window.addEventListener('scroll', vitrinScrollCheck, { passive: true });
    vitrinScrollCheck();
  }

})();
