/* Ürün sahnesi videoları: images/sahne/<ad>-l.mp4 (bilgisayar), -s.mp4 (telefon). Sessiz, kendi kendine döner.
   Yaklaşınca iner, yalnızca ekrandayken oynar. Video açılmazsa ya da hareket azaltma açıksa fotoğraf kalır. */
(function () {
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 900px)').matches;
  if (calm || !('IntersectionObserver' in window)) return;
  document.querySelectorAll('[data-sahne]').forEach(function (box) {
    var v = document.createElement('video'), b = document.createElement('button'), seen = false, stopped = false;
    v.muted = v.defaultMuted = v.loop = v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.tabIndex = -1;
    ['muted', 'playsinline'].forEach(function (a) { v.setAttribute(a, ''); }); v.setAttribute('aria-hidden', 'true');
    b.type = 'button'; b.className = 'sahne-dur'; b.textContent = 'Videoyu durdur';
    function load() { if (!v.src) v.src = 'images/sahne/' + box.dataset.sahne + (small ? '-s' : '-l') + '.mp4?v=11'; }
    function play() { if (!seen || stopped) return; load(); v.play().catch(function () {}); }
    v.addEventListener('playing', function () { box.classList.add('oynuyor'); });
    b.addEventListener('click', function () { stopped = !stopped; b.textContent = stopped ? 'Videoyu oynat' : 'Videoyu durdur'; if (stopped) v.pause(); else play(); });
    box.append(v, b);
    new IntersectionObserver(function (es, io) { if (es.some(function (e) { return e.isIntersecting; })) { load(); io.disconnect(); } }, { rootMargin: '80% 0px' }).observe(box);
    new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; if (seen) play(); else v.pause(); }, { threshold: .15 }).observe(box);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) play(); });
  });
})();
