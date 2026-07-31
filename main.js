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

  function onScroll() {
    var scrolled = window.scrollY > 24;
    if (scrolled !== lastScrolled) {
      header.classList.toggle('scrolled', scrolled);
      lastScrolled = scrolled;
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

  /* ---------- HERO SAHNESİ: organik formlar + altın sarmal ---------- */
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

    var mossMat = new THREE.MeshStandardMaterial({ color: 0x2e4b38, roughness: 0.55, metalness: 0.08 });
    var creamMat = new THREE.MeshStandardMaterial({ color: 0xe9dfc8, roughness: 0.7, metalness: 0.02 });
    var goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a15c, roughness: 0.35, metalness: 0.55 });
    var peachMat = new THREE.MeshStandardMaterial({ color: 0xdca47c, roughness: 0.6, metalness: 0.05 });

    // Organik "damla/yaprak" formları: hafif ezilmiş küreler (düşük segment)
    var blobDefs = [
      { mat: mossMat,  pos: [-6.5,  2.2, -3], s: 1.9, squash: [1, 1.35, 0.8] },
      { mat: peachMat, pos: [ 6.8, -2.6, -4], s: 1.5, squash: [1.2, 0.9, 1] },
      { mat: creamMat, pos: [ 5.8,  3.0, -6], s: 1.2, squash: [0.85, 1.3, 1] },
      { mat: mossMat,  pos: [-5.2, -3.4, -5], s: 1.1, squash: [1.3, 0.8, 1.1] }
    ];
    var blobs = blobDefs.map(function (def) {
      var geo = new THREE.SphereGeometry(def.s, isMobile ? 14 : 22, isMobile ? 12 : 18);
      var mesh = new THREE.Mesh(geo, def.mat);
      mesh.position.set(def.pos[0], def.pos[1], def.pos[2]);
      mesh.scale.set(def.squash[0], def.squash[1], def.squash[2]);
      mesh.userData.baseY = def.pos[1];
      mesh.userData.phase = Math.random() * Math.PI * 2;
      group.add(mesh);
      return mesh;
    });

    // Altın sarmal: DNA/filiz hissi veren küçük küre helezonu
    var helix = new THREE.Group();
    var count = isMobile ? 24 : 40;
    var sphereGeo = new THREE.SphereGeometry(0.13, 10, 8);
    for (var i = 0; i < count; i++) {
      var t = i / count;
      var angle = t * Math.PI * 5;
      var bead = new THREE.Mesh(sphereGeo, i % 4 === 0 ? peachMat : goldMat);
      bead.position.set(Math.cos(angle) * 1.6, (t - 0.5) * 8.5, Math.sin(angle) * 1.6);
      helix.add(bead);
    }
    // Metnin üzerine binmemesi için sağ kenara ve arka plana yerleştirilir
    helix.position.set(isMobile ? 3.2 : 5.6, 0, isMobile ? -5 : -3);
    helix.rotation.z = 0.28;
    group.add(helix);

    // Halka: doğallık/denge hissi (torus — r128 uyumlu)
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.04, 8, isMobile ? 48 : 80),
      goldMat
    );
    ring.position.set(-3.2, 0.4, -3.5);
    ring.rotation.set(1.1, 0.4, 0);
    group.add(ring);

    // Mouse parallax (yumuşatılmış)
    var targetX = 0, targetY = 0, curX = 0, curY = 0;
    if (!isMobile) {
      window.addEventListener('mousemove', function (e) {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    window.addEventListener('resize', function () {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
    }, { passive: true });

    var runner = createRunner(function (time) {
      var t = time * 0.001;

      blobs.forEach(function (blob, idx) {
        blob.position.y = blob.userData.baseY + Math.sin(t * 0.5 + blob.userData.phase) * 0.45;
        blob.rotation.y = t * 0.12 * (idx % 2 === 0 ? 1 : -1);
        blob.rotation.x = Math.sin(t * 0.2 + idx) * 0.15;
      });

      helix.rotation.y = t * 0.25;
      ring.rotation.z = t * 0.1;

      // Parallax yumuşatma
      curX += (targetX - curX) * 0.04;
      curY += (targetY - curY) * 0.04;
      group.rotation.y = curX * 0.12;
      group.rotation.x = curY * 0.06;

      renderer.render(scene, camera);
    }, container);

    renderer.domElement.classList.add('ready');
    runner.start();
  }

  /* ---------- VİTRİN: ÜRÜN VİTRİNİ ----------
     Dönüş tekniği: her ürün, ön ve arka fotoğrafı iki yüzü olan gerçek bir
     3B düzlem. Düzlem Y ekseninde sürekli döner; yüz değişimi tam 90°'de,
     yani düzlem profilden görünmezken olur → geçiş matematiksel olarak
     görünmez, hayalet/çift görüntü imkânsız.
     Dönüş hızı 0° ve 180° civarında yavaşlar (etiket okunur), 90°'den hızlı
     geçer. Fotoğraflar hiçbir zaman esnetilmez veya yeniden örneklenmez, bu
     yüzden görüntü kaynak kadar keskin kalır.
     Beyaz stüdyo fonu bir kez flood fill ile kesilir. Canvas okunamazsa
     (ör. file:// üzerinde tainted) ürün multiply harmanıyla gösterilir. */
  function initVitrinShowcase() {
    var wrap = document.getElementById('vitrinCanvasWrap');
    var deck = document.getElementById('vitrinDeck');
    var glow = document.getElementById('vitrinGlow');
    var captionEl = document.getElementById('vitrinCaption');
    var nameEl = document.getElementById('vitrinProductName');
    var dotsEl = document.getElementById('vitrinDots');
    if (!wrap || !deck) return;

    /* frames: ürünün açı kareleri, dönüş sırasına göre (ön → yan → arka).
       Düzlem her yarım turda bir sonraki kareye geçer; kare değişimi gizli
       yüzde yapıldığı için görünmez. */
    var products = [
      {
        name: 'Kalsiyum · Magnezyum · Çinko · D Vitamini',
        tint: '46, 75, 56',
        frames: ['images/urun1_1.png', 'images/urun1_2.png',
                 'images/urun1_3.png', 'images/urun1_4.png']
      },
      {
        name: 'Glukozamin Kondroitin MSM',
        tint: '150, 110, 66',
        frames: ['images/urun2_1.png', 'images/urun2_2.png',
                 'images/urun2_3.png', 'images/urun2_4.png']
      },
      {
        name: 'Akgünlük (Boswellia Serrata)',
        tint: '104, 88, 62',
        frames: ['images/urun3_1.png', 'images/urun3_2.png', 'images/urun3_3.png']
      }
    ];

    /* Slot yerleşimi: 0 = önde, 1/2 = arkada sağ/sol.
       x kartın kendi genişliğine göre yüzde → responsive kalır. */
    var LAYOUT = [
      { x:   0, z:    0, ry:   0, s: 1,    op: 1,    blur: 0,   bright: 1    },
      { x:  68, z: -250, ry: -28, s: 0.76, op: 0.58, blur: 1.5, bright: 0.85 },
      { x: -68, z: -250, ry:  28, s: 0.76, op: 0.58, blur: 1.5, bright: 0.85 }
    ];

    var DWELL = 1300;   // yüz kameraya dönükken bekleme (hafif salınımla)
    var TURN  = 760;    // yarım turun süresi
    var SWING = 9;      // bekleme sırasındaki salınım genliği (derece)

    var MAX_EDGE = 1400;  // matlama öncesi en uzun kenar sınırı
    var HI = 250;         // bu parlaklığın üstü tam fon
    var LO = 228;         // bu parlaklığın altı tam ürün (arası yumuşak kenar)

    function easeInOutCubic(p) {
      return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    }

    function loadImage(src) {
      return new Promise(function (resolve, reject) {
        var img = new Image();
        img.onload = function () { resolve(img); };
        img.onerror = function () { reject(new Error('Görsel yüklenemedi: ' + src)); };
        img.src = src;
      });
    }

    /* Fonu keser + ürünü alpha sınır kutusuna kırpar (tutarlı çerçeveleme).
       Dönen: { ok: true, canvas } | { ok: false } */
    function matte(img) {
      var k = Math.min(1, MAX_EDGE / Math.max(img.width, img.height));
      var w = Math.max(2, Math.round(img.width * k));
      var h = Math.max(2, Math.round(img.height * k));
      var cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      var ctx = cv.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);

      var data;
      try { data = ctx.getImageData(0, 0, w, h); }
      catch (e) { return { ok: false }; }
      var p = data.data;

      // Fotoğraf zaten şeffafsa kesme adımını atla
      var hasAlpha = false;
      for (var s = 0; s < w; s += 8) {
        if (p[s * 4 + 3] < 250 || p[((h - 1) * w + s) * 4 + 3] < 250) { hasAlpha = true; break; }
      }

      if (!hasAlpha) {
        var seen = new Uint8Array(w * h);
        var stack = [];
        for (var x = 0; x < w; x++) { stack.push(x, (h - 1) * w + x); }
        for (var y = 0; y < h; y++) { stack.push(y * w, y * w + w - 1); }

        while (stack.length) {
          var i = stack.pop();
          if (seen[i]) continue;
          seen[i] = 1;
          var o = i * 4;
          var lum = Math.min(p[o], p[o + 1], p[o + 2]);
          if (lum < LO) continue;   // ürün sınırına geldik: yayılmayı durdur
          // LO..HI arası kenar pikseli → parlaklıkla orantılı kısmi şeffaflık
          p[o + 3] = lum >= HI ? 0 : Math.round(255 * (HI - lum) / (HI - LO));
          var cx = i % w, cy = (i / w) | 0;
          if (cx > 0) stack.push(i - 1);
          if (cx < w - 1) stack.push(i + 1);
          if (cy > 0) stack.push(i - w);
          if (cy < h - 1) stack.push(i + w);
        }
        ctx.putImageData(data, 0, 0);
      }

      var x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (var by = 0; by < h; by++) {
        for (var bx = 0; bx < w; bx++) {
          if (p[(by * w + bx) * 4 + 3] > 24) {
            if (bx < x0) x0 = bx;
            if (bx > x1) x1 = bx;
            if (by < y0) y0 = by;
            if (by > y1) y1 = by;
          }
        }
      }
      if (x1 <= x0 || y1 <= y0) return { ok: true, canvas: cv };

      var cw = x1 - x0 + 1, chh = y1 - y0 + 1;
      var out = document.createElement('canvas');
      out.width = cw; out.height = chh;
      out.getContext('2d').drawImage(cv, x0, y0, cw, chh, 0, 0, cw, chh);
      return { ok: true, canvas: out };
    }

    function canvasUrl(canvas) {
      return new Promise(function (resolve) {
        if (canvas.toBlob) {
          canvas.toBlob(function (blob) {
            resolve(blob ? URL.createObjectURL(blob) : canvas.toDataURL('image/png'));
          }, 'image/png');
        } else {
          resolve(canvas.toDataURL('image/png'));
        }
      });
    }

    function prepareFace(src) {
      return loadImage(src).then(function (img) {
        var m = matte(img);
        if (!m.ok) return { src: src, raw: true, ratio: img.width / img.height };
        return canvasUrl(m.canvas).then(function (url) {
          return { src: url, raw: false, ratio: m.canvas.width / m.canvas.height };
        });
      });
    }

    function prepare(p) {
      return Promise.all(p.frames.map(prepareFace));
    }

    Promise.all(products.map(prepare)).then(function (shots) {
      var index = 0;

      function faceEl(cls, shot, alt) {
        var face = document.createElement('div');
        face.className = 'vp-face ' + cls;
        var img = document.createElement('img');
        img.src = shot.src;
        img.alt = alt;
        img.decoding = 'async';
        img.draggable = false;
        face.appendChild(img);
        return face;
      }

      var cards = shots.map(function (frames, i) {
        var card = document.createElement('figure');
        card.className = 'vp-card' + (frames[0].raw ? ' is-raw' : '');
        // Kart oranı ilk kareden; diğer kareler object-fit ile içine oturur
        card.style.setProperty('--ratio', frames[0].ratio.toFixed(4));

        var shotEl = document.createElement('div');
        shotEl.className = 'vp-shot';

        var pool = document.createElement('div');
        pool.className = 'vp-pool';

        /* İki yüz dönüşümlü kullanılır: biri kameraya bakarken diğeri
           gizlidir ve gizliyken bir sonraki açı karesi ona yüklenir.
           Böylece 2 değil, ürünün tüm kareleri sırayla dönüşe girer. */
        var turn = document.createElement('div');
        turn.className = 'vp-turn';
        var faceA = faceEl('is-a', frames[0], products[i].name);
        var faceB = faceEl('is-b', frames[1 % frames.length], '');
        turn.appendChild(faceA);
        turn.appendChild(faceB);

        // Profilden görünürken beliren kenar parlaması — düzlem sıfır
        // genişliğe inerken ürünün kenarı ışık alıyormuş gibi durur
        var edge = document.createElement('div');
        edge.className = 'vp-edge';

        shotEl.appendChild(pool);
        shotEl.appendChild(turn);
        shotEl.appendChild(edge);
        card.appendChild(shotEl);
        deck.appendChild(card);

        card._frames = frames;
        card._imgA = faceA.querySelector('img');
        card._imgB = faceB.querySelector('img');
        card._step = 0;   // kaçıncı yarım turdayız
        return card;
      });

      var dots = [];
      if (dotsEl) {
        dotsEl.innerHTML = '';
        products.forEach(function (p, i) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'vp-dot';
          b.setAttribute('aria-label', p.name);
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
        if (glow) glow.style.setProperty('--tint', products[index].tint);
        dots.forEach(function (d, i) {
          d.classList.toggle('active', i === index);
          d.setAttribute('aria-current', i === index ? 'true' : 'false');
        });
      }

      var nameTimer = null;
      function setName(instant) {
        if (!captionEl || !nameEl) return;
        clearTimeout(nameTimer);
        if (instant) { nameEl.textContent = products[index].name; return; }
        captionEl.classList.add('switching');
        nameTimer = setTimeout(function () {
          nameEl.textContent = products[index].name;
          captionEl.classList.remove('switching');
        }, 300);   /* CSS .vitrin-product-name geçişiyle eşleşir */
      }

      /* ---- Dönüş zaman çizelgesi ----
         'dwell' : yüz kameraya dönük, hafif salınım
         'turn'  : yarım tur (yüz değişimi 90°'de, görünmez)
         İki yarım tur tamamlanınca (ön yüze dönüldüğünde) sıradaki ürüne geçilir. */
      var spin = { base: 0, phase: 'dwell', t0: 0, halves: 0 };
      var raf = null;

      function setSpin(card, deg) {
        card.style.setProperty('--spin', deg.toFixed(2) + 'deg');
        var rad = deg * Math.PI / 180;
        // Düzlem profile yaklaşırken zemin gölgesi daralır
        card.style.setProperty('--flat', (0.55 + 0.45 * Math.abs(Math.cos(rad))).toFixed(3));
        // Kenar parlaması yalnızca tam profil anında belirir (dar tepe)
        card.style.setProperty('--edge', Math.pow(Math.abs(Math.sin(rad)), 8).toFixed(3));
      }

      /* Yarım tur bitti: az önce gizlenen yüze bir sonraki açı karesini yükle.
         Yüz gizliyken değiştiği için kare geçişi hiçbir zaman görünmez. */
      function loadNextFrame(card) {
        var f = card._frames;
        if (f.length < 3) return;                 // 2 kare zaten dönüşümlü
        card._step++;
        var hidden = (card._step % 2 === 0) ? card._imgB : card._imgA;
        var nextIdx = (card._step + 1) % f.length;
        hidden.src = f[nextIdx].src;
      }

      function resetSpin(now) {
        cards.forEach(function (c) {
          c.style.setProperty('--spin', '0deg');
          c.style.setProperty('--flat', '1');
          c.style.setProperty('--edge', '0');
          // Kareleri başa sar
          c._step = 0;
          c._imgA.src = c._frames[0].src;
          c._imgB.src = c._frames[1 % c._frames.length].src;
        });
        spin = { base: 0, phase: 'dwell', t0: now || performance.now(), halves: 0 };
      }

      function frame(now) {
        raf = requestAnimationFrame(frame);
        var card = cards[index];
        if (!spin.t0) spin.t0 = now;
        var e = now - spin.t0;

        if (spin.phase === 'dwell') {
          setSpin(card, spin.base + Math.sin(e / 700) * SWING);
          if (e >= DWELL) { spin.phase = 'turn'; spin.t0 = now; }
        } else {
          var p = Math.min(1, e / TURN);
          setSpin(card, spin.base + 180 * easeInOutCubic(p));
          if (p >= 1) {
            spin.base = (spin.base + 180) % 360;
            spin.phase = 'dwell';
            spin.t0 = now;
            spin.halves++;
            loadNextFrame(card);
            // Ürünün tüm kareleri gösterildiğinde sıradaki ürüne geç
            if (spin.halves % card._frames.length === 0) next();
          }
        }
      }

      function run() {
        if (raf || prefersReducedMotion) return;
        spin.t0 = 0;                 // ilk karede tazelenir (duraklamadan sonra sıçramasın)
        raf = requestAnimationFrame(frame);
      }
      function halt() {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
      }

      /* ---- Ürün değiştirme ---- */
      function next() { go(index + 1); }
      function go(i, byUser) {
        var n = ((i % cards.length) + cards.length) % cards.length;
        if (n === index) return;
        index = n;
        resetSpin();
        place();
        setName();
        if (byUser) { halt(); sync(); }
      }

      /* ---- Yalnızca görünürken ve sekme öndeyken çalış ---- */
      var onScreen = false, tabVisible = !document.hidden;
      function sync() {
        if (onScreen && tabVisible) run(); else halt();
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
          if (e.pointerType !== 'mouse') return;
          var r = wrap.getBoundingClientRect();
          tiltY = ((e.clientX - r.left) / r.width - 0.5) * 2 * TILT;
          tiltX = -((e.clientY - r.top) / r.height - 0.5) * 2 * (TILT * 0.6);
          queueTilt();
        }, { passive: true });
        wrap.addEventListener('pointerleave', function () {
          tiltX = 0; tiltY = 0; queueTilt();
        });
      }

      /* ---- Fare ile sürükleyerek ürün değiştirme ----
         Dokunmatik swipe'ın masaüstü karşılığı. cursor: grab ancak bu
         kod varken dürüst bir vaat olur — olmayan bir etkileşimi vaat
         eden imleç hiç imleçten kötüdür. */
      var dragX = null;
      wrap.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse') return;
        dragX = e.clientX;
        wrap.classList.add('is-dragging');
      });
      wrap.addEventListener('pointerup', function (e) {
        if (dragX === null) return;
        var dx = e.clientX - dragX;
        dragX = null;
        wrap.classList.remove('is-dragging');
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), true);
      });
      wrap.addEventListener('pointercancel', function () {
        dragX = null;
        wrap.classList.remove('is-dragging');
      });

      /* ---- Dokunmatik: yatay kaydırarak ürün değiştirme ---- */
      var swipeX = null;
      wrap.addEventListener('touchstart', function (e) {
        swipeX = e.touches[0].clientX;
      }, { passive: true });
      wrap.addEventListener('touchend', function (e) {
        if (swipeX === null) return;
        var dx = e.changedTouches[0].clientX - swipeX;
        swipeX = null;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), true);
      }, { passive: true });

      /* ---- Görünür hale getir ---- */
      resetSpin();
      place();
      setName(true);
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
