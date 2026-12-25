/* Ürün animasyonları: images/urun/<ad>-l.mp4 (bilgisayar) ve -s.mp4 (telefon), 30 kare/sn, kendi kendine döner.
   Bölüm yaklaşınca iner, ekrandayken oynar, ekrandan çıkınca durur. Video açılmazsa sabit görsel kalır. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, small = matchMedia('(max-width: 900px)').matches;
const items = [...document.querySelectorAll('[data-seq]')].map(el => {
  const shot = el.querySelector('.urun-shot'), video = document.createElement('video'), btn = document.createElement('button');
  Object.assign(video, { muted: true, defaultMuted: true, loop: true, playsInline: true, preload: 'auto', disablePictureInPicture: true });
  video.setAttribute('playsinline', ''); video.setAttribute('muted', ''); video.setAttribute('aria-hidden', 'true'); video.tabIndex = -1;
  btn.type = 'button'; btn.className = 'oynat';
  const o = { el, video, btn, seen: false, stopped: calm };
  const label = () => { btn.classList.toggle('dur', !video.paused); btn.classList.toggle('gor', video.paused && (o.stopped || !!o.blocked)); btn.setAttribute('aria-label', video.paused ? 'Animasyonu oynat' : 'Animasyonu durdur'); };
  video.addEventListener('playing', () => { o.blocked = false; el.classList.add('live'); });
  video.addEventListener('play', label); video.addEventListener('pause', label);
  btn.addEventListener('click', () => { o.stopped = !video.paused; if (o.stopped) video.pause(); else { load(o); play(o); } });
  o.label = label; label(); shot.append(video, btn); return o;
});
const of = el => items.find(o => o.el === el);

function load(o) { if (!o.video.src) o.video.src = `images/urun/${o.el.dataset.seq}-${small ? 's' : 'l'}.mp4?v=10`; }
function unload(o) { if (!o.video.src) return; o.video.pause(); o.el.classList.remove('live'); o.video.removeAttribute('src'); o.video.load(); }
function play(o) { o.video.play().catch(e => { if (e.name === 'AbortError') return; o.blocked = true; o.label(); console.warn('Animasyon başlamadı, sabit görsel gösteriliyor:', o.el.dataset.seq, e.name); }); }

/* Bir ekran kala indir, üç ekran uzaklaşınca bırak: telefonda aynı anda çok video açık kalmasın */
new Map([
  ['100% 0px', o => { if (o.in && !o.stopped) load(o); }],
  ['300% 0px', o => { if (!o.in) unload(o); }],
]).forEach((fn, rootMargin) => {
  const io = new IntersectionObserver(es => es.forEach(e => { const o = of(e.target); fn({ ...o, in: e.isIntersecting }); }), { rootMargin });
  items.forEach(o => io.observe(o.el));
});
const view = new IntersectionObserver(es => es.forEach(e => {
  const o = items.find(q => q.video.parentNode === e.target); o.seen = e.isIntersecting;
  if (!o.seen) o.video.pause(); else if (!o.stopped) { load(o); play(o); }
}), { threshold: .2 });
items.forEach(o => view.observe(o.video.parentNode));
/* Sekmeye geri dönünce kaldığı yerden sürsün */
document.addEventListener('visibilitychange', () => { if (!document.hidden) items.forEach(o => { if (o.seen && !o.stopped) play(o); }); });
