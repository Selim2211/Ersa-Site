/* Ürün filmleri: images/sahne/<ad>-l.mp4 (büyük), -s.mp4 (kart ve telefon). Sessiz, 6 saniyelik kesintisiz döngü.
   Takılmasın diye yalnızca ekrandakiler oynar (telefonda en çok 4, bilgisayarda 8; ortaya yakın olan önce),
   uzaklaşan film bellekten bırakılır. Film açılmazsa, veri tasarrufu ya da hareket azaltma açıksa fotoğraf kalır. */
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 900px)').matches;
  var net = navigator.connection || {};
  if (calm || net.saveData || !('IntersectionObserver' in window)) return;
  var EN = small ? 4 : 8, durdu = false, dugmeler = [], bekle = 0;
  var hepsi = [].map.call(document.querySelectorAll('[data-sahne]'), function (box) { return { box: box, win: box.closest('dialog'), v: null, yakin: false, gorunur: false }; });

  function kur(o) {
    if (o.v) return;
    var v = document.createElement('video'), ad = o.box.dataset.sahne, en = o.box.clientWidth * Math.min(devicePixelRatio || 1, 2);
    v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.tabIndex = -1;
    ['muted', 'playsinline', 'loop'].forEach(function (a) { v.setAttribute(a, ''); }); v.setAttribute('aria-hidden', 'true');
    v.addEventListener('playing', function () { o.box.classList.add('oynuyor'); });
    v.addEventListener('error', function () { o.box.classList.remove('oynuyor'); o.bozuk = true; });
    v.src = 'images/sahne/' + ad + (en > (/^(krem|lilyum)$/.test(ad) ? 800 : 640) ? '-l' : '-s') + '.mp4?v=15';
    o.v = v; o.box.appendChild(v);
  }
  function birak(o) {
    if (!o.v) return;
    o.box.classList.remove('oynuyor'); o.v.pause(); o.v.removeAttribute('src'); o.v.load(); o.v.remove(); o.v = null;
  }
  function sec() {
    bekle = 0;
    var win = document.querySelector('dialog[open]'), orta = innerHeight / 2;
    var L = durdu || document.hidden ? [] : hepsi.filter(function (o) { return o.gorunur && !o.bozuk && (win ? o.win === win : !o.win); });
    L.forEach(function (o) { var r = o.box.getBoundingClientRect(); o.uzak = Math.abs((r.top + r.bottom) / 2 - orta); });
    L.sort(function (a, b) { return a.uzak - b.uzak; }); L = L.slice(0, EN);
    hepsi.forEach(function (o) {
      if (o.v && !o.v.paused && L.indexOf(o) < 0) o.v.pause();
    });
    /* filmler sırayla açılır: aynı anda dört film kurmak telefonda kaydırmayı duraksatır */
    L.some(function (o) { if (o.v && !o.v.paused) return false; kur(o); o.v.play().catch(function () {}); iste(110); return true; });
  }
  function iste(ms) { clearTimeout(bekle); bekle = setTimeout(sec, ms || 0); }

  var gor = new IntersectionObserver(function (es) { es.forEach(function (e) { bul(e.target).gorunur = e.isIntersecting; }); iste(140); }, { threshold: .2 });
  var uzak = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) birak(bul(e.target)); }); }, { rootMargin: small ? '70% 0px' : '120% 0px' });
  function bul(el) { return hepsi.filter(function (o) { return o.box === el; })[0]; }
  hepsi.forEach(function (o) { gor.observe(o.box); uzak.observe(o.box); });
  document.addEventListener('visibilitychange', function () { iste(); });
  document.querySelectorAll('dialog').forEach(function (d) { new MutationObserver(function () { iste(60); }).observe(d, { attributes: true, attributeFilter: ['open'] }); });

  /* Klavyeyle gelen için: bütün filmleri tek düğmeyle durdur (yalnızca odaklanınca görünür) */
  function dugme(yer) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sahne-dur'; b.textContent = 'Animasyonları durdur'; dugmeler.push(b); yer.appendChild(b);
    b.addEventListener('click', function () { durdu = !durdu; dugmeler.forEach(function (x) { x.textContent = durdu ? 'Animasyonları oynat' : 'Animasyonları durdur'; }); sec(); });
  }
  hepsi.forEach(function (o) { if (!o.box.closest('a')) dugme(o.box); });
})();
