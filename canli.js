/* Canlı ürün sahneleri: fotoğrafın üstüne temaya uygun hafif hareketler (yaprak, köpük, buhar, kelebek...) çizer.
   [data-canli="<ad>"] kutularında çalışır; hangi üründe ne olacağı aşağıdaki SAHNE listesindedir.
   Yalnızca ekranda görünen kutular çizilir. Cihaz zorlanırsa kendini hafifletir, hareket azaltma açıksa hiç başlamaz. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

  // Konumlar karenin oranıdır: x 0-1 soldan, y 0-1 üstten
  var SAHNE = {
    // kişisel bakım
    gunes: [['parilti', { bant: [0, .205, 1, .285], n: 9, boy: .035 }], ['toz', { renk: '#ffe9b0', n: 12 }], ['isik', {}]],
    macun: [['kopuk', { n: 7, renk: '#c9fff1' }], ['parilti', { nokta: [[.36, .15], [.93, .52], [.62, .78]] }]],
    sampuan: [['kopuk', { n: 8 }], ['parilti', { nokta: [[.72, .64], [.76, .77]], renk: '#ffe2a0' }]],
    kantaron: [['kelebek', { renk: ['#ffcf3f', '#f08a1c'], cx: .5, cy: .34 }], ['toz', { renk: '#ffdf7a', n: 16 }]],
    argan: [['yaprak', { tur: 'zeytin', n: 6 }], ['toz', { renk: '#ffd98a', n: 10 }], ['isik', {}]],
    papatya: [['yaprak', { tur: 'papatya', n: 10 }], ['isik', {}]],
    cserum: [['damla', { x: .93, y0: .53, y1: .69 }], ['toz', { renk: '#ffb14a', n: 16 }], ['parilti', { nokta: [[.12, .66], [.5, .47]], renk: '#fff0cf' }]],
    altin: [['toz', { renk: '#ffd45e', n: 30, boy: 1.4 }], ['parilti', { nokta: [[.8, .67], [.36, .3], [.66, .5]], renk: '#ffeeb0' }]],
    yuzjeli: [['kopuk', { n: 8, renk: '#d5f0ff' }], ['yaprak', { tur: 'mavi', n: 4 }]],
    ellosyonu: [['kelebek', { renk: ['#58c4ea', '#1d6fb8'], cx: .55, cy: .33 }], ['pamuk', { n: 8 }]],
    bebek: [['kopuk', { n: 11, buyuk: 1.35 }], ['kalp', { n: 3 }]],
    kolonya: [['yaprak', { tur: 'cicek', n: 6 }], ['toz', { renk: '#ffc36b', n: 14 }], ['isik', {}]],
    // parfüm
    krizantem: [['yaprak', { tur: 'pembe', n: 10 }]],
    frezya: [['yaprak', { tur: 'kirmizi', n: 9 }], ['sis', { n: 4, y: .52, guc: .16 }]],
    gardenya: [['yaprak', { tur: 'beyaz', n: 7 }], ['toz', { renk: '#ffcf80', n: 14 }]],
    amira: [['yaprak', { tur: 'acikpembe', n: 9 }], ['toz', { renk: '#ffe3a6', n: 12 }]],
    venus: [['yaprak', { tur: 'beyazpembe', n: 9 }], ['parilti', { nokta: [[.42, .38], [.6, .52]] }]],
    okyanus: [['sis', { n: 5, y: .56, guc: .2 }], ['serpinti', { x: .2, y: .76 }], ['serpinti', { x: .84, y: .72 }]],
    kuzey: [['kar', { n: 26 }], ['sis', { n: 5, y: .55, guc: .18 }], ['parilti', { nokta: [[.13, .7], [.08, .76]], renk: '#dff4ff' }]],
    poyraz: [['ruzgar', { n: 9 }], ['sis', { n: 6, y: .5, guc: .2, hiz: 2.2 }]],
    amir: [['sis', { n: 6, y: .6, guc: .24 }], ['toz', { renk: '#ffb46a', n: 14 }]],
    ayaz: [['yaprak', { tur: 'guz', n: 8 }], ['toz', { renk: '#ffbe73', n: 12 }]],
    valens: [['yaprak', { tur: 'mavi', n: 8 }], ['isik', {}]],
    // temizlik
    genel: [['yaprak', { tur: 'pembe', n: 7 }], ['parilti', { nokta: [[.3, .88], [.62, .9], [.86, .83]] }]],
    damla: [['damla', { x: .26, y0: .22, y1: .752, halka: .13 }], ['yaprak', { tur: 'bambu', n: 5, arka: 1 }]],
    banyo: [['damla', { x: .632, y0: .578, y1: .77, halka: .05 }], ['parilti', { nokta: [[.77, .44], [.7, .55], [.3, .83]] }], ['yaprak', { tur: 'orkide', n: 4 }]],
    sprey: [['puskurt', { x: .325, y: .27 }], ['yaprak', { tur: 'mor', n: 4, arka: 1 }]],
    elma: [['kopuk', { n: 10, renk: '#e4ffd0' }], ['parilti', { nokta: [[.84, .62], [.06, .62]] }]],
    yagcozucu: [['parilti', { nokta: [[.14, .605], [.24, .66], [.8, .52], [.68, .6]] }], ['kopuk', { n: 6 }]],
    jel: [['parilti', { nokta: [[.07, .53], [.27, .52], [.16, .64], [.8, .64]] }], ['kopuk', { n: 7, renk: '#d2f3ff' }]],
    kirec: [['buhar', { x: .16, y: .53 }], ['parilti', { nokta: [[.17, .555], [.05, .63]] }], ['kopuk', { n: 5, renk: '#e2ffd8' }]],
    renkliler: [['kopuk', { n: 11, renkli: 1 }], ['isik', {}]],
    tul: [['yaprak', { tur: 'lavanta', n: 9 }], ['isik', {}]],
    hali: [['kopuk', { n: 8, renk: '#fff3d6' }], ['pamuk', { n: 6 }]],
    kremyuzey: [['parilti', { nokta: [[.79, .555], [.66, .63], [.9, .65], [.25, .85]] }], ['kopuk', { n: 7, renk: '#eadcff' }]],
    // takviye
    kalsiyum: [['toz', { renk: '#fff0c4', n: 18 }], ['parilti', { nokta: [[.12, .5], [.72, .77]] }], ['isik', {}]],
    cvitamini: [['toz', { renk: '#ffb454', n: 16 }], ['yaprak', { tur: 'cicek', n: 5 }], ['isik', {}]],
    d3k2: [['toz', { renk: '#ffdc7d', n: 18, boy: 1.2 }], ['yaprak', { tur: 'zeytin', n: 5 }], ['isik', { guc: 1.5 }]],
    omega: [['kopuk', { n: 9, altin: 1 }], ['parilti', { nokta: [[.08, .56]] }]],
    magnezyum: [['parilti', { bant: [.05, .1, .95, .5], n: 7, boy: .05 }], ['toz', { renk: '#ffffff', n: 14 }]],
    kollajen: [['yaprak', { tur: 'cicek', n: 8 }], ['toz', { renk: '#ffc98a', n: 10 }]],
    propolis: [['ari', { cx: .3, cy: .42 }], ['toz', { renk: '#ffc94d', n: 14 }], ['buhar', { x: .92, y: .61, guc: .7 }]],
    kahve: [['buhar', { x: .2, y: .6, guc: 1.25 }], ['toz', { renk: '#ffcf8f', n: 8 }]],
    moringa: [['buhar', { x: .87, y: .62 }], ['yaprak', { tur: 'moringa', n: 7 }]]
  };
  var KALIP = Object.keys(SAHNE).sort(), KW = 240, KH = 320;   // images/sahne/maske.webp içindeki sıra (8 sütun)
  var TUR = {
    papatya: ['uzun', '#ffffff', '#e9e6d8'], pembe: ['uzun', '#f9b7d3', '#d9679c'], mor: ['tac', '#9d8bea', '#5a48b4'], lavanta: ['tac', '#c9b0f2', '#8a68c8'],
    kirmizi: ['tac', '#f0525a', '#a80f22'], beyaz: ['tac', '#ffffff', '#e6dcc6'], acikpembe: ['tac', '#ffe0e8', '#f2a5bb'], beyazpembe: ['tac', '#fff6f4', '#f5bccb'],
    mavi: ['tac', '#a9cbff', '#4f7fd6'], cicek: ['tac', '#ffffff', '#f6e2c0'], orkide: ['tac', '#f8c6ee', '#c763b4'],
    zeytin: ['yesil', '#a9bd7a', '#5d7a3a'], bambu: ['yesil', '#a8d46a', '#4f8f35'], moringa: ['oval', '#8fcf57', '#3d8a35'], guz: ['yesil', '#c7413a', '#6d1420'], igne: ['igne', '#b9dd9a', '#5f9a63']
  };
  var P2 = Math.PI * 2, R = function (a, b) { return a + Math.random() * (b - a); }, kis = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var tuval = function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h || w; return c; };

  /* ---- Küçük resimler bir kez çizilir, sonra yalnızca kopyalanır ---- */
  var onb = {};
  function resim(ad, ciz) { if (!onb[ad]) { var c = tuval(96); ciz(c.getContext('2d')); onb[ad] = c; } return onb[ad]; }
  // Uzak ve çok yakın parçalar için bulanık hâli: küçültüp büyütmek süzgeçten hem hızlı hem her tarayıcıda çalışır
  function bulanik(ad, c) {
    if (!onb[ad + '~']) { var k = tuval(14), b = tuval(96); k.getContext('2d').drawImage(c, 6, 6, 84, 84, 1, 1, 12, 12); var x = b.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(k, 0, 0, 96, 96); onb[ad + '~'] = b; }
    return onb[ad + '~'];
  }
  function tane(renk) {
    return resim('tane' + renk, function (x) { var g = x.createRadialGradient(48, 48, 0, 48, 48, 46); g.addColorStop(0, '#fff'); g.addColorStop(.16, renk); g.addColorStop(.42, renk + '55'); g.addColorStop(1, renk + '00'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); });
  }
  var duman = function () { return resim('duman', function (x) { var g = x.createRadialGradient(48, 48, 0, 48, 48, 47); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.45)'); g.addColorStop(.7, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); }); };
  function yaprakResmi(tur) {
    var t = TUR[tur];
    return resim('y' + tur, function (x) {
      var g = x.createLinearGradient(20, 10, 74, 88); g.addColorStop(0, t[1]); g.addColorStop(1, t[2]); x.fillStyle = g; x.beginPath();
      if (t[0] == 'tac') { x.moveTo(48, 88); x.bezierCurveTo(6, 66, 10, 14, 40, 10); x.quadraticCurveTo(48, 20, 56, 10); x.bezierCurveTo(88, 14, 90, 66, 48, 88); }
      else if (t[0] == 'uzun') { x.moveTo(48, 90); x.bezierCurveTo(28, 66, 26, 22, 44, 7); x.quadraticCurveTo(48, 12, 52, 7); x.bezierCurveTo(70, 22, 68, 66, 48, 90); }
      else if (t[0] == 'oval') x.ellipse(48, 48, 25, 36, 0, 0, P2);
      else if (t[0] == 'igne') { x.moveTo(48, 92); x.quadraticCurveTo(42, 48, 48, 4); x.quadraticCurveTo(54, 48, 48, 92); }
      else { x.moveTo(48, 92); x.bezierCurveTo(26, 66, 30, 26, 48, 4); x.bezierCurveTo(66, 26, 70, 66, 48, 92); }
      x.fill(); x.save(); x.clip();
      var i = x.createRadialGradient(36, 30, 2, 40, 40, 52); i.addColorStop(0, 'rgba(255,255,255,.5)'); i.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = i; x.fillRect(0, 0, 96, 96);
      x.strokeStyle = 'rgba(40,30,30,.13)'; x.lineWidth = 2; x.beginPath(); x.moveTo(48, 88); x.quadraticCurveTo(45, 48, 48, 14); x.stroke(); x.restore();
    });
  }
  function kopukResmi(renk) {
    return resim('k' + renk, function (x) {
      var g = x.createRadialGradient(48, 48, 14, 48, 48, 43); g.addColorStop(0, 'rgba(255,255,255,.03)'); g.addColorStop(.7, renk + '26'); g.addColorStop(.93, renk + 'aa'); g.addColorStop(1, 'rgba(255,255,255,.75)');
      x.fillStyle = g; x.beginPath(); x.arc(48, 48, 43, 0, P2); x.fill();
      var h = x.createLinearGradient(14, 14, 82, 82); h.addColorStop(0, 'rgba(150,215,255,.55)'); h.addColorStop(.5, 'rgba(255,255,255,0)'); h.addColorStop(1, 'rgba(255,170,220,.5)'); x.strokeStyle = h; x.lineWidth = 6; x.beginPath(); x.arc(48, 48, 37, 0, P2); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.92)'; x.beginPath(); x.ellipse(32, 29, 10, 6, -.7, 0, P2); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.arc(64, 67, 4, 0, P2); x.fill();
    });
  }
  function yildiz(renk) {
    return resim('p' + renk, function (x) {
      var g = x.createRadialGradient(48, 48, 0, 48, 48, 26); g.addColorStop(0, renk); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); x.fillStyle = '#fff'; x.beginPath();
      for (var i = 0; i < 8; i++) { var a = i * P2 / 8 - P2 / 4, r = i % 2 ? 4.5 : 46; x.lineTo(48 + Math.cos(a) * r, 48 + Math.sin(a) * r); } x.fill();
    });
  }
  var suDamlasi = function () { return resim('su', function (x) { var g = x.createLinearGradient(24, 20, 70, 88); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(.5, 'rgba(190,225,240,.55)'); g.addColorStop(1, 'rgba(255,255,255,.9)'); x.fillStyle = g; x.beginPath(); x.moveTo(48, 6); x.bezierCurveTo(56, 34, 74, 46, 74, 64); x.arc(48, 64, 26, 0, Math.PI); x.bezierCurveTo(22, 46, 40, 34, 48, 6); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(39, 62, 5, 9, .3, 0, P2); x.fill(); }); };
  var kalpResmi = function () { return resim('kalp', function (x) { var g = x.createLinearGradient(20, 14, 70, 84); g.addColorStop(0, '#ffc2d3'); g.addColorStop(1, '#f2799d'); x.fillStyle = g; x.beginPath(); x.moveTo(48, 84); x.bezierCurveTo(-6, 46, 22, 4, 48, 28); x.bezierCurveTo(74, 4, 102, 46, 48, 84); x.fill(); x.fillStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.ellipse(31, 33, 8, 5, -.7, 0, P2); x.fill(); }); };
  var karResmi = function () { return resim('kar', function (x) { x.strokeStyle = 'rgba(255,255,255,.92)'; x.lineWidth = 4; x.lineCap = 'round'; x.translate(48, 48); for (var i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -40); x.moveTo(0, -24); x.lineTo(10, -34); x.moveTo(0, -24); x.lineTo(-10, -34); x.stroke(); x.rotate(P2 / 6); } }); };
  function kanat(r) {
    return resim('kanat' + r[0], function (x) {   // sağ kanat, gövde solda
      var g = x.createRadialGradient(8, 48, 6, 30, 44, 74); g.addColorStop(0, '#fff'); g.addColorStop(.28, r[0]); g.addColorStop(.75, r[1]); g.addColorStop(1, '#1a1a2c'); x.fillStyle = g;
      x.beginPath(); x.moveTo(3, 50); x.bezierCurveTo(14, 8, 62, -6, 88, 12); x.bezierCurveTo(94, 34, 66, 52, 3, 50); x.fill();
      x.beginPath(); x.moveTo(3, 50); x.bezierCurveTo(44, 50, 72, 62, 62, 84); x.bezierCurveTo(44, 96, 16, 78, 3, 50); x.fill();
      x.fillStyle = 'rgba(255,255,255,.85)'; [[80, 18, 3], [74, 28, 2.4], [56, 80, 2.6]].forEach(function (b) { x.beginPath(); x.arc(b[0], b[1], b[2], 0, P2); x.fill(); });
    });
  }

  /* ---- Hareketler. kur: başlangıç; ciz(k, t, dt, on): on=0 ürünün arkası, on=1 önü ---- */
  function koy(k, c, x, y, b, a, d, sx) {   // merkezden, karenin eni cinsinden boyla çizer
    var g = k.x, w = k.w; if (a <= .004) return; if (c !== onb.duman) b *= k.iri;   // küçük karede parçalar oransal olarak irileşir
    g.globalAlpha = a > 1 ? 1 : a;
    if (d || sx != null) { var co = Math.cos(d || 0), si = Math.sin(d || 0), s = sx == null ? 1 : sx; g.setTransform(co * s, si * s, -si, co, x * w, y * k.h); g.drawImage(c, -b * w / 2, -b * w / 2, b * w, b * w); g.setTransform(1, 0, 0, 1, 0, 0); }
    else g.drawImage(c, x * w - b * w / 2, y * k.h - b * w / 2, b * w, b * w);
  }
  var sayi = function (n) { return Math.max(2, Math.round(n * bolluk)); }, bolluk = 1;

  var HAREKET = {
    yaprak: {
      kur: function (o) { o.p = []; for (var i = 0; i < sayi(o.n); i++) o.p.push(yeniYaprak(o, true, i)); },
      ciz: function (k, o, t, dt, on) {
        var c = yaprakResmi(o.tur), b = bulanik('y' + o.tur, c);
        o.p.forEach(function (p, i) {
          if (!on) { p.y += p.v * dt; p.x += (Math.sin(t * p.f + p.e) * .035 + .014) * dt * (p.z + .3); if (p.y > p.yer) { p.s += dt; if (p.s > 1.6) o.p[i] = p = yeniYaprak(o, false, i); } else p.d += p.vd * dt; }
          if ((p.z > .95 && !o.arka) != !!on) return;
          var a = kis((p.y + .06) * 9, 0, 1) * (p.s ? kis(1.6 - p.s, 0, 1) : 1), don = p.s ? .55 : Math.cos(t * p.t + p.e);
          koy(k, p.z > 1.3 || p.z < .62 ? b : c, p.x, Math.min(p.y, p.yer), .062 * p.z, a * (p.z > 1.3 ? .8 : .95), p.d, Math.abs(don) < .16 ? .16 : don);
        });
      }
    },
    kopuk: {
      kur: function (o) { o.p = []; for (var i = 0; i < sayi(o.n); i++) o.p.push(yeniKopuk(o, true)); },
      ciz: function (k, o, t, dt, on) {
        o.p.forEach(function (p, i) {
          if (!on) { p.y -= p.v * dt; p.x += Math.sin(t * p.f + p.e) * .03 * dt; if (p.pat != null) { p.pat += dt * 5; if (p.pat > 1) o.p[i] = p = yeniKopuk(o, false); } else if (p.y < p.tavan) p.pat = 0; }
          if (p.on != on) return;
          var s = 1 + Math.sin(t * 2.6 + p.e) * .035, a = kis((.93 - p.y) * 8, 0, 1) * .95;
          if (p.pat != null) { s += p.pat * .4; a *= 1 - p.pat; }
          koy(k, kopukResmi(p.r), p.x, p.y, p.b * s, a, Math.sin(t * .7 + p.e) * .3, 1 / s);
        });
      }
    },
    toz: {
      kur: function (o) { o.p = []; for (var i = 0; i < sayi(o.n); i++) o.p.push({ x: Math.random(), y: R(.04, .82), b: R(.012, .034) * (o.boy || 1), e: R(0, P2), f: R(.25, .7), h: R(.4, 1.1), on: i % 3 ? 0 : 1 }); },
      ciz: function (k, o, t, dt, on) {
        var c = tane(o.renk); k.x.globalCompositeOperation = 'lighter';
        o.p.forEach(function (p) {
          if (!on) { p.y -= .012 * p.h * dt; p.x += .008 * dt; if (p.y < -.03) { p.y = .84; p.x = Math.random(); } if (p.x > 1.03) p.x = -.03; }
          if (p.on == on) koy(k, c, p.x + Math.sin(t * p.f + p.e) * .035, p.y + Math.cos(t * p.f * .8 + p.e) * .02, p.b, (.32 + .5 * Math.sin(t * p.h * 1.7 + p.e)) * .95);
        });
        k.x.globalCompositeOperation = 'source-over';
      }
    },
    parilti: {
      kur: function (o) { var n = o.nokta ? o.nokta.length : sayi(o.n); o.p = []; for (var i = 0; i < n; i++) o.p.push({ s: R(0, 1), h: R(.26, .42), b: R(.75, 1.25), x: .5, y: .5, ilk: 1 }); },
      ciz: function (k, o, t, dt, on) {
        if (!on) return; var c = yildiz(o.renk || '#ffffff');
        o.p.forEach(function (p, i) {
          p.s += p.h * dt; if (p.s > 1 || p.ilk) { p.s = p.ilk ? p.s : -R(0, .5); p.ilk = 0; var n = o.nokta && o.nokta[i]; p.x = n ? n[0] + R(-.012, .012) : R(o.bant[0], o.bant[2]); p.y = n ? n[1] + R(-.008, .008) : R(o.bant[1], o.bant[3]); }
          if (p.s <= 0 || p.s > .5) return; var q = Math.sin(p.s * P2); koy(k, c, p.x, p.y, (o.boy || .105) * p.b * (.35 + .65 * q), q, p.s * 1.1);
        });
      }
    },
    buhar: {   // iki ince tel hâlinde kıvrılıp dağılır
      kur: function (o) { o.p = []; for (var i = 0; i < 26; i++) o.p.push({ s: (i >> 1) / 13 + (i % 2) * .03, tel: i % 2 ? 1 : -1 }); o.e = R(0, 9); },
      ciz: function (k, o, t, dt, on) {
        if (on) return; var c = duman(), g = o.guc || 1;
        o.p.forEach(function (p) {
          p.s += dt * .13; if (p.s > 1) p.s -= 1;
          var s = p.s, x = o.x + p.tel * (.012 + .03 * s) + Math.sin(s * 6.5 - t * .9 + p.tel + o.e) * .042 * s;
          koy(k, c, x, o.y + .01 - s * .36, .07 + s * .2, Math.pow(Math.sin(Math.PI * Math.pow(s, .5)), 1.3) * .2 * g, 0, .62);
        });
      }
    },
    sis: {
      kur: function (o) { o.p = []; for (var i = 0; i < o.n; i++) o.p.push({ x: i / o.n * 1.6 - .3, y: o.y + R(-.06, .08), b: R(.55, .95), e: R(0, P2), v: R(.016, .034) * (o.hiz || 1) }); },
      ciz: function (k, o, t, dt, on) {
        if (on) return; var c = duman();
        o.p.forEach(function (p) { p.x += p.v * dt; if (p.x > 1.4) p.x = -.4; koy(k, c, p.x, p.y + Math.sin(t * .3 + p.e) * .015, p.b, o.guc * (.75 + .25 * Math.sin(t * .5 + p.e)), 0, 1.35); });
      }
    },
    kar: {
      kur: function (o) { o.p = []; for (var i = 0; i < sayi(o.n); i++) o.p.push({ x: (i * .618 + R(0, .06)) % 1, y: (i + Math.random()) / sayi(o.n), z: R(.35, 1.4), e: R(0, P2), d: R(0, P2) }); },
      ciz: function (k, o, t, dt, on) {
        var c = karResmi(), b = tane('#e6f5ff');
        o.p.forEach(function (p) {
          if (!on) { p.y += .06 * p.z * dt; p.x += (.02 + Math.sin(t * .8 + p.e) * .025) * dt; p.d += .5 * dt; if (p.y > .84) { p.y = -.04; p.x = R(-.1, 1); } }
          if ((p.z > .9) == !!on) koy(k, p.z > 1.08 ? c : b, p.x, p.y, (p.z > 1.08 ? .03 : .03) * p.z, kis((.84 - p.y) * 10, 0, 1) * .88, p.z > 1.08 ? p.d : 0);
        });
      }
    },
    ruzgar: {
      kur: function (o) { o.p = []; for (var i = 0; i < sayi(o.n); i++) o.p.push({ x: R(-.2, 1.2), y: R(.1, .75), z: R(.5, 1.4), e: R(0, P2) }); },
      ciz: function (k, o, t, dt, on) {
        var c = yaprakResmi('igne'), es = .75 + .45 * Math.sin(t * .6);
        o.p.forEach(function (p) {
          if (!on) { p.x += .26 * p.z * es * dt; p.y += (.02 + Math.sin(t * 1.4 + p.e) * .05) * dt; if (p.x > 1.12) { p.x = -.12; p.y = R(.08, .66); } }
          if ((p.z > 1) == !!on) koy(k, c, p.x, p.y, .062 * p.z, .9, 1.35 + Math.sin(t * 1.4 + p.e) * .6);
        });
      }
    },
    pamuk: {
      kur: function (o) { o.p = []; for (var i = 0; i < sayi(o.n); i++) o.p.push({ x: Math.random(), y: R(.1, .8), b: R(.022, .05), e: R(0, P2), on: i % 2 }); },
      ciz: function (k, o, t, dt, on) {
        var c = duman();
        o.p.forEach(function (p) { if (!on) { p.y += .018 * dt; p.x += (.014 + Math.sin(t * .6 + p.e) * .03) * dt; if (p.y > .82 || p.x > 1.05) { p.y = R(-.05, .3); p.x = R(-.05, .8); } } if (p.on == on) { var a = kis((.82 - p.y) * 7, 0, 1); koy(k, c, p.x, p.y, p.b, a * .95); koy(k, c, p.x + .006, p.y - .003, p.b * .6, a * .9); } });
      }
    },
    kalp: {
      kur: function (o) { o.p = []; for (var i = 0; i < o.n; i++) o.p.push({ s: i / o.n, x: R(.15, .85), e: R(0, P2) }); },
      ciz: function (k, o, t, dt, on) { if (!on) return; o.p.forEach(function (p) { p.s += dt * .13; if (p.s > 1) { p.s = 0; p.x = R(.12, .88); } koy(k, kalpResmi(), p.x + Math.sin(t * 1.2 + p.e) * .02, .72 - p.s * .55, .045 * (.5 + .5 * kis(p.s * 6, 0, 1)), Math.sin(Math.PI * p.s) * .9, Math.sin(t + p.e) * .25); }); }
    },
    damla: {
      kur: function (o) { o.s = R(0, 1.4); },
      ciz: function (k, o, t, dt, on) {
        if (!on) return; o.s += dt; var bekle = 1.3, dus = Math.sqrt((o.y1 - o.y0) / .85), s = o.s, g = k.x;
        if (s < bekle) { var b = s / bekle; koy(k, suDamlasi(), o.x, o.y0 + .006 * b, .028 * b, .95); return; }
        s -= bekle; if (s < dus) { koy(k, suDamlasi(), o.x, o.y0 + .85 * s * s, .028, .95, 0, .86); return; }
        s -= dus; if (s > 1.5) { o.s = -R(0, .5); return; }
        var r = o.halka || .035; g.lineWidth = Math.max(1, k.w * .0045); g.strokeStyle = '#fff';
        for (var i = 0; i < 3; i++) { var q = s / 1.3 - i * .16; if (q <= 0 || q >= 1) continue; g.globalAlpha = (1 - q) * .75; g.beginPath(); g.ellipse(o.x * k.w, o.y1 * k.h, r * k.w * Math.sqrt(q), r * k.w * .27 * Math.sqrt(q), 0, 0, P2); g.stroke(); }
        if (s < .45) for (i = -1; i < 2; i += 2) koy(k, suDamlasi(), o.x + i * s * .07, o.y1 - (s * .19 - s * s * .42), .012, 1 - s * 2);
      }
    },
    serpinti: {
      kur: function (o) { o.p = []; o.s = R(0, 2); },
      ciz: function (k, o, t, dt, on) {
        if (!on) return; o.s -= dt; if (o.s < 0) { o.s = R(2.2, 3.6); for (var i = 0; i < 20; i++) o.p.push({ x: o.x + R(-.05, .05), y: o.y, vx: R(-.13, .13), vy: -R(.18, .5), b: R(.008, .022), s: 0 }); }
        o.p = o.p.filter(function (p) { p.s += dt; p.vy += .62 * dt; p.x += p.vx * dt; p.y += p.vy * dt; koy(k, tane('#d8efff'), p.x, p.y, p.b, 1.2 - p.s * .75); return p.s < 1.6 && p.y < .9; });
        if (o.s > 1.6) koy(k, duman(), o.x, o.y - .05, .4, (o.s - 1.6) * .11);
      }
    },
    puskurt: {
      kur: function (o) { o.p = []; o.s = .8; },
      ciz: function (k, o, t, dt, on) {
        if (!on) return; o.s -= dt; if (o.s < 0 && o.s > -.45) { for (var i = 0; i < 2; i++) o.p.push({ x: o.x, y: o.y, vx: -R(.3, .56), vy: R(-.13, .11), s: 0, b: R(.05, .11), t: i }); } if (o.s < -.45) o.s = R(2.6, 3.4);
        o.p = o.p.filter(function (p) { p.s += dt; var f = Math.pow(.18, dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt - .008 * dt; p.y += p.vy * dt + .008 * dt; var a = kis(1 - p.s / 2.2, 0, 1); koy(k, duman(), p.x, p.y, p.b * (.35 + p.s * 1.1), a * .3); if (p.t) koy(k, tane('#eafcff'), p.x, p.y + p.s * .02, .012, a * .9); return p.s < 2.2; });
      }
    },
    kelebek: {
      kur: function (o) { o.e = R(0, 40); },
      ciz: function (k, o, t, dt, on) {
        var u = (t + o.e) * .42, yol = function (v) { return [o.cx + Math.sin(v) * .36 + Math.sin(v * 2.3) * .05, o.cy + Math.sin(v * 1.7 + 1) * .13 + Math.sin(v * 6) * .012]; }, a = yol(u), b = yol(u + .05);
        if ((Math.cos(u) > 0) != !!on) return;   // bir gidişte ürünün önünden, dönüşte arkasından geçer
        var yon = Math.atan2((b[1] - a[1]) * 4 / 3, b[0] - a[0]), hiz = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.abs(Math.sin((t + o.e) * (9 + hiz * 80))) * .82 + .16, g = k.x, w = k.w, B = .11 * k.iri * w, w2 = kanat(o.renk);
        g.globalAlpha = 1; g.save(); g.translate(a[0] * w, a[1] * k.h); g.rotate(Math.cos(yon) * .35 + Math.sin(yon) * .25);
        g.save(); g.scale(c, 1); g.drawImage(w2, 0, -B / 2, B, B); g.restore(); g.save(); g.scale(-c, 1); g.drawImage(w2, 0, -B / 2, B, B); g.restore();
        g.fillStyle = '#2a2230'; g.beginPath(); g.ellipse(0, B * .03, B * .035, B * .24, 0, 0, P2); g.fill(); g.strokeStyle = '#2a2230'; g.lineWidth = Math.max(.7, B * .014);
        g.beginPath(); g.moveTo(0, -B * .18); g.quadraticCurveTo(-B * .04, -B * .34, -B * .13, -B * .4); g.moveTo(0, -B * .18); g.quadraticCurveTo(B * .04, -B * .34, B * .13, -B * .4); g.stroke(); g.restore();
      }
    },
    ari: {
      kur: function (o) { o.e = R(0, 30); },
      ciz: function (k, o, t, dt, on) {
        var u = (t + o.e) * .62, yol = function (v) { return [o.cx + Math.sin(v) * .25 + Math.sin(v * 3.1) * .035, o.cy + Math.cos(v * 1.3) * .14 + Math.sin(v * 9) * .008]; }, a = yol(u), b = yol(u + .06);
        if (!on) return;
        var g = k.x, w = k.w, B = .09 * k.iri * w, sag = b[0] > a[0] ? 1 : -1, c = Math.sin(t * 62);
        g.globalAlpha = 1; g.save(); g.translate(a[0] * w, a[1] * k.h); g.scale(sag, 1); g.rotate(-.12);
        g.fillStyle = 'rgba(235,245,255,.6)'; [[-.04, -.75], [.1, -.35]].forEach(function (q) { g.save(); g.translate(B * q[0], -B * .16); g.rotate(q[1] + c * .4); g.beginPath(); g.ellipse(0, -B * .2, B * .1, B * .24, 0, 0, P2); g.fill(); g.restore(); });
        var y = g.createLinearGradient(0, -B * .2, 0, B * .2); y.addColorStop(0, '#ffd75a'); y.addColorStop(1, '#d98a12'); g.fillStyle = y; g.beginPath(); g.ellipse(0, 0, B * .33, B * .2, 0, 0, P2); g.fill();
        g.save(); g.clip(); g.fillStyle = '#2b1c10'; [-.24, -.06, .12].forEach(function (q) { g.fillRect(B * q, -B * .25, B * .075, B * .5); }); g.restore();
        g.fillStyle = '#2b1c10'; g.beginPath(); g.arc(B * .33, -B * .01, B * .115, 0, P2); g.fill(); g.strokeStyle = '#2b1c10'; g.lineWidth = Math.max(.7, B * .02); g.beginPath(); g.moveTo(B * .37, -B * .1); g.quadraticCurveTo(B * .42, -B * .24, B * .5, -B * .25); g.stroke(); g.restore();
      }
    },
    isik: {   // pencereden süzülen, nefes alan ışık
      kur: function (o) { o.e = R(0, P2); },
      ciz: function (k, o, t, dt, on) {
        if (on) return; var g = k.x, w = k.w, h = k.h, s = Math.sin(t * .35 + o.e) * .07; g.globalCompositeOperation = 'lighter';
        for (var i = 0; i < 2; i++) { var x = w * (-.05 + i * .34 + s * (i ? -1 : 1)), l = g.createLinearGradient(x, 0, x + w * .3, -w * .12); l.addColorStop(0, 'rgba(255,240,205,0)'); l.addColorStop(.5, 'rgba(255,240,205,.8)'); l.addColorStop(1, 'rgba(255,240,205,0)'); g.fillStyle = l; g.globalAlpha = (.11 + .07 * Math.sin(t * .55 + o.e + i * 2)) * (o.guc || 1); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + w * .3, 0); g.lineTo(x + w * .72, h * .8); g.lineTo(x + w * .34, h * .8); g.fill(); }
        g.globalCompositeOperation = 'source-over';
      }
    }
  };
  function yeniYaprak(o, ilk, i) { var z = i % 5 == 4 ? R(1.35, 1.7) : i % 2 ? R(.98, 1.2) : R(.5, .9); return { x: ilk ? (i * .382 + R(0, .12)) % 1 : R(-.12, .95), y: ilk ? (i * .618 % 1) * .85 - .1 : R(-.22, -.06), z: z, v: R(.045, .075) * (z * .7 + .3), f: R(.7, 1.4), t: R(.9, 2), e: R(0, P2), d: R(0, P2), vd: R(-.9, .9), yer: z > 1.3 ? 1.1 : R(.74, .84), s: 0 }; }
  var sira = Math.random();
  function yeniKopuk(o, ilk) { var b = Math.pow(Math.random(), 1.7), r = o.altin ? '#ffc23d' : o.renkli ? ['#ff9ed0', '#9ad8ff', '#d3b0ff', '#ffe08a'][Math.random() * 4 | 0] : o.renk || '#ffffff'; sira = (sira + .382) % 1; return { x: .04 + sira * .92, y: ilk ? R(.15, .85) : R(.84, .93), b: (.028 + b * .082) * (o.buyuk || 1), v: R(.045, .09) * (1.25 - b * .5), f: R(.8, 1.8), e: R(0, P2), tavan: R(.04, .42), r: r, on: Math.random() < .42 ? 1 : 0, pat: null }; }

  /* ---- Ürünün üstünden ara ara geçen parlama ---- */
  var ara = tuval(KW, KH), arax = ara.getContext('2d'), maske = new Image(), kalip = {};   // ad -> 240x320 ürün kalıbı
  // Büyük dosya bir kez açılır, parçalara bölünür ve bırakılır (her karede büyük resmi okumak telefonu yorar)
  function bol() { createImageBitmap(maske).then(function (b) { var i = 0; (function f() { for (var n = 0; n < 6 && i < KALIP.length; n++, i++) { var c = tuval(KW, KH); c.getContext('2d').drawImage(b, i % 8 * KW, (i / 8 | 0) * KH, KW, KH, 0, 0, KW, KH); kalip[KALIP[i]] = c; } if (i < KALIP.length) setTimeout(f, 30); else b.close(); })(); }).catch(function () {}); }
  function parlama(k, t) {
    var s = ((t + k.kayma) % 7.5) / 1.5; if (s > 1 || !kalip[k.ad]) return; s = s * s * (3 - 2 * s); var x = -120 + s * (KW + 200);
    arax.globalCompositeOperation = 'source-over'; arax.clearRect(0, 0, KW, KH); var g = arax.createLinearGradient(x, 0, x + 74, 26); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); arax.fillStyle = g; arax.fillRect(0, 0, KW, KH);
    arax.globalCompositeOperation = 'destination-in'; arax.drawImage(kalip[k.ad], 0, 0); k.x.globalAlpha = 1; k.x.drawImage(ara, 0, 0, k.w, k.h);
  }

  /* ---- Sahneleri yürüt ---- */
  var acik = [], son = 0, yurur = false, yavas = 0, seyrek = 1, kare = 0, kaydi = -1e3, sira2 = 0;
  function boyutla(k) { var g = k.kutu.clientWidth, y = k.kutu.clientHeight, en = Math.max(g, y * .75), w = Math.round(kis(en * Math.min(devicePixelRatio || 1, 1.6) * k.keskin, 160, 760)); if (Math.abs(w - k.w) > 8) { k.w = k.c.width = w; k.h = k.c.height = Math.round(w * 4 / 3); } k.iri = en < 230 ? 1.6 : en < 420 ? 1.25 : 1.1; }
  function cizKart(k, simdi) {
    var g = k.x, t = simdi / 1000, dt = Math.min((simdi - k.son) / 1000, .06); k.son = simdi;
    if (!k.foto.complete || !k.foto.naturalWidth) return;   // fotoğraf gelmeden hareket başlamaz
    if (!k.w) boyutla(k);
    g.globalAlpha = 1; g.clearRect(0, 0, k.w, k.h);
    k.ef.forEach(function (e) { HAREKET[e[0]].ciz(k, e[1], t, dt, 0); });
    g.globalAlpha = 1; if (kalip[k.ad]) { g.globalCompositeOperation = 'destination-out'; g.drawImage(kalip[k.ad], 0, 0, k.w, k.h); g.globalCompositeOperation = 'source-over'; }
    parlama(k, t); k.ef.forEach(function (e) { HAREKET[e[0]].ciz(k, e[1], t, dt, 1); });
  }
  function adim(simdi) {
    if (!acik.length) { yurur = false; return; }
    requestAnimationFrame(adim); if (simdi - son < 12 || ++kare % seyrek) return;   // 120 Hz ekranda da en çok ~60-80 kare: pil yemesin
    var dt = simdi - son, kayiyor = simdi - kaydi < 140; son = simdi;
    // Cihaz yetişemiyorsa önce çözünürlük, sonra kare sayısı düşer
    if (!kayiyor && dt < 250) { yavas = yavas * .96 + (dt > 27 * seyrek ? .04 : 0); if (yavas > .55 && kare > 90) { yavas = 0; kare = 0; if (acik[0].keskin > .7) hepsi.forEach(function (k) { k.keskin = .65; if (k.w) boyutla(k); }); else seyrek = 2; } }
    var pen = acik.some(function (k) { return k.pen; }), L = pen ? acik.filter(function (k) { return k.pen; }) : acik;   // pencere açıkken arkadaki kartlar bekler
    // Kaydırırken karede tek kart çizilir: öncelik kaydırmanın akıcılığında
    if (kayiyor) cizKart(L[sira2++ % L.length], simdi); else L.forEach(function (k) { cizKart(k, simdi); });
  }
  function baslat() { if (!yurur && acik.length) { yurur = true; son = performance.now(); requestAnimationFrame(adim); } }

  if (innerWidth < 621) bolluk = .75;   // küçük karede daha az parça yeter
  var hepsi = [];
  document.querySelectorAll('[data-canli]').forEach(function (kutu, i) {
    var ad = kutu.dataset.canli, s = SAHNE[ad]; if (!s) return;
    var c = document.createElement('canvas'); c.width = c.height = 1; c.setAttribute('aria-hidden', 'true'); kutu.append(c);
    hepsi.push({ kutu: kutu, pen: kutu.closest('dialog'), foto: kutu.querySelector('img'), c: c, x: c.getContext('2d'), w: 0, h: 0, keskin: 1, kayma: i * 1.7, ad: ad, ef: s.map(function (e) { return [e[0], Object.assign({}, e[1])]; }), kuruldu: 0 });
  });
  if (!hepsi.length) return;
  var eski = [];   // ekrandan çıkan son 10 çizim alanı hazır bekler, daha eskisi belleği bırakır
  var goz = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var k = hepsi.find(function (q) { return q.kutu === e.target; }), i = acik.indexOf(k);
      if (e.isIntersecting && i < 0) {
        if (!maske.src) { maske.onload = bol; maske.src = 'images/sahne/maske.webp?v=14'; }
        if (!k.kuruldu) { k.ef.forEach(function (f) { HAREKET[f[0]].kur(f[1]); }); k.kuruldu = 1; }
        var j = eski.indexOf(k); if (j >= 0) eski.splice(j, 1); k.son = performance.now(); acik.push(k);   // çizim alanı ilk sırası gelince kurulur
        k.kutu.classList.add('canli');
      } else if (!e.isIntersecting && i >= 0) { acik.splice(i, 1); k.kutu.classList.remove('canli'); eski.push(k); while (eski.length > 10) { var b = eski.shift(); if (acik.indexOf(b) < 0) { b.w = 0; b.c.width = b.c.height = 1; } } }
    });
    baslat();
  }, { rootMargin: '4% 0px' });
  hepsi.forEach(function (k) { goz.observe(k.kutu); });
  addEventListener('scroll', function () { kaydi = performance.now(); }, { passive: true });
  addEventListener('resize', function () { acik.forEach(function (k) { if (k.w) boyutla(k); }); });
})();
