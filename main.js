/* Menü, WhatsApp formu, fotoğraf şeridi. 3B sahne ayrı: scene.js */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  $('#year').textContent = new Date().getFullYear();

  var btn = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
  }
  btn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); btn.focus(); }
  });

  document.addEventListener('click', function (e) { if (!e.target.closest('.bar')) setMenu(false); });

  /* Aileye katıl: Ersağ'ın kayıt sayfasına gitmeden önce ne ile karşılaşılacağını anlatır.
     JS ya da <dialog> yoksa düğme doğrudan kayıt sayfasını açar. */
  var invite = $('.invite');
  $('.join').addEventListener('click', function (e) {
    if (!invite.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); setMenu(false); invite.showModal();
  });
  invite.addEventListener('click', function (e) {
    if (e.target === invite || e.target.closest('.invite-x, .invite-go')) invite.close();
  });

  /* Menüde bulunulan bölümü işaretle */
  var links = [].slice.call(menu.querySelectorAll('a[href^="#"]')), marks = links.map(function (a) { return $(a.getAttribute('href')); });
  function mark() {
    var at = -1;
    marks.forEach(function (el, i) { if (el.getBoundingClientRect().top < innerHeight * .45) at = i; });
    links.forEach(function (a, i) { if (i === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  var queued = false;
  addEventListener('scroll', function () {
    if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; mark(); }); }
  }, { passive: true });
  mark();

  /* Ekip şeridi: durmadan akar (fare üstündeyken de), sürüklenip fırlatılabilir, klavye odağında durur.
     Hareket azaltma açıksa sıradan yana kaydırmalı liste olarak kalır. */
  (function () {
    var strip = $('.strip'), row = $('.strip-row');
    if (!strip || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var set = [].slice.call(row.children);
    for (var n = 0; n < 2; n++) set.forEach(function (im) {
      var c = im.cloneNode(); c.alt = ''; c.setAttribute('aria-hidden', 'true'); row.appendChild(c);
    });
    strip.classList.add('auto');

    var CRUISE = 46;                    // px/sn
    var x = 0, vel = 0, width = 1, hold = false, drag = false, px = 0, pt = 0, raf = 0, last = 0;
    function measure() { width = row.scrollWidth / 3; }
    function frame(now) {
      raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (now - last) / 1000); last = now;
      if (!drag) {
        vel += ((hold ? 0 : CRUISE) - vel) * (1 - Math.exp(-dt * 2.6));
        x += vel * dt;
      }
      x = ((x % width) + width) % width;
      row.style.transform = 'translate3d(' + -x + 'px,0,0)';
    }
    strip.addEventListener('focus', function () { if (strip.matches(':focus-visible')) hold = true; });
    strip.addEventListener('blur', function () { hold = false; });
    strip.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); vel = d * 1000; }
    });
    strip.addEventListener('pointerdown', function (e) {
      if (e.button) return;
      drag = true; px = e.clientX; pt = e.timeStamp; vel = 0; strip.setPointerCapture(e.pointerId);
    });
    strip.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var d = px - e.clientX, t = Math.max(1, e.timeStamp - pt) / 1000;
      x += d; vel = vel * .6 + Math.max(-2400, Math.min(2400, d / t)) * .4; px = e.clientX; pt = e.timeStamp;
    });
    ['pointerup', 'pointercancel'].forEach(function (t) {
      strip.addEventListener(t, function (e) { if (drag && e.timeStamp - pt > 90) vel = 0; drag = false; });
    });
    new ResizeObserver(measure).observe(row);
    new IntersectionObserver(function (en) {
      cancelAnimationFrame(raf);
      if (!en[0].isIntersecting) return;
      [].forEach.call(row.children, function (im) { im.loading = 'eager'; });   // boş kare görünmesin
      measure(); last = performance.now(); raf = requestAnimationFrame(frame);
    }, { rootMargin: '600px 0px' }).observe(strip);
  })();

  /* Numara tek yerden: sayfadaki wa.me bağlantısından okunur. */
  var form = $('#contactForm');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('#fName'), phone = $('#fPhone'), msg = $('#fMsg').value.trim(), status = $('.form-status');
    var bad = !name.value.trim() ? name : !phone.value.trim() ? phone : null;
    [name, phone].forEach(function (f) { f.toggleAttribute('aria-invalid', f === bad); });
    if (bad) {
      status.textContent = bad === name ? 'Adınızı yazın.' : 'Telefon numaranızı yazın.';
      bad.focus();
      return;
    }
    var no = $('a[href*="wa.me/"]').href.match(/wa\.me\/(\d+)/)[1];
    var text = ['Merhaba, siteden yazıyorum.', '', 'Ad: ' + name.value.trim(), 'Telefon: ' + phone.value.trim()];
    if (msg) text.push('Mesaj: ' + msg);
    status.textContent = 'WhatsApp açılıyor. Mesajı orada göndermeniz yeterli.';
    window.open('https://wa.me/' + no + '?text=' + encodeURIComponent(text.join('\n')), '_blank', 'noopener');
  });
})();
