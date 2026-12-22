/* 3B katalog: sayfaları elle çevrilen gerçek bir kitap.
   Sayfalar Ersağ'ın resmi kataloğundan canlı gelir, sitede kopyası yoktur. Ersağ'ın sunucusu
   yavaş olduğu için araya önbellekli görsel CDN'i (wsrv.nl) girer; o çalışmazsa doğrudan kaynak denenir.
   YENİ SAYI ÇIKINCA yalnız EDITION değişir (adres: ersag.com.tr > Kataloglar > Türkiye). */
import * as THREE from 'three';

const EDITION = { path: 'dosya.ersag.com.tr/upload/Media/aral%C4%B1k_katalog_tr_2026', pages: 124, ratio: 1080 / 931 };
const direct = n => `https://${EDITION.path}/files/mobile/${n}.jpg`;
const fast = (n, q = 78) => `https://wsrv.nl/?url=${encodeURIComponent(direct(n))}&w=1080&output=webp&q=${q}`;
/* CDN, kaynağın anlık zaman aşımını hata olarak saklayabiliyor; q farkı yeni adres sayılıp yeniden denetir */
const sources = n => [fast(n), fast(n, 79), fast(n, 80), direct(n)];

const $ = s => document.querySelector(s);
const box = $('.book'), canvas = $('#book'), slider = $('#book-page'), count = $('.book-count');
const prevB = $('.book-prev'), nextB = $('.book-next'), zoomB = $('.book-zoom'), dialog = $('.sheet');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);

const N = EDITION.pages, LEAVES = N / 2;
const H = 2, W = H * EDITION.ratio, THICK = .17;      // sayfa boyu, eni ve kitabın toplam kalınlığı
const SX = 36, SY = 8;

function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, .1, 60);
  scene.add(new THREE.HemisphereLight('#ffffff', '#e9efed', 2.05));
  const sun = new THREE.DirectionalLight('#fff', 1.35);
  sun.position.set(-2.6, 3.4, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 9; sun.shadow.blurSamples = 18; sun.shadow.bias = -.0004;
  Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 2.6, bottom: -2.6, near: 1, far: 14 });
  scene.add(sun);
  const book = new THREE.Group(); scene.add(book);
  const table = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .3 }));
  table.receiveShadow = true; table.position.z = -.004; scene.add(table);

  /* ---------- Sayfa görselleri: istenen önce, aynı anda en çok 3 ---------- */
  const cache = new Map(), queue = []; let busy = 0;
  const aniso = renderer.capabilities.getMaxAnisotropy();
  function blank(n) {
    const c = document.createElement('canvas'); c.width = 540; c.height = 465;
    const g = c.getContext('2d'); g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, 540, 465);
    g.fillStyle = '#9aa3b5'; g.textAlign = 'center'; g.font = '700 30px "Sofia Sans", sans-serif'; g.fillText(`${n}. sayfa yükleniyor`, 270, 240);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function page(n) {                                   // {tex} döner; görsel gelince tex değişir
    let e = cache.get(n);
    if (!e) { e = { n, tex: blank(n), state: 0 }; cache.set(n, e); }
    e.used = performance.now();
    return e;
  }
  function want(list) {
    queue.length = 0;
    list.forEach(n => { if (n >= 1 && n <= N && page(n).state === 0) queue.push(n); });
    pump();
  }
  function pump() {
    while (busy < 3 && queue.length) {
      const e = page(queue.shift()); if (e.state) continue;
      e.state = 1; busy++;
      const load = (url, fail) => {
        const im = new Image(); im.crossOrigin = 'anonymous';
        im.onload = () => {
          const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.needsUpdate = true;
          e.tex.dispose(); e.tex = t; e.state = 2; e.src = url; busy--; trim(); pump(); wake();
        };
        im.onerror = fail; im.src = url;
      };
      const urls = sources(e.n), attempt = i => i < urls.length ? load(urls[i], () => attempt(i + 1)) : (e.state = 0, busy--, pump());
      attempt(0);
    }
  }
  function trim() {                                    // bellek: en son kullanılan 26 sayfa kalır
    if (cache.size <= 26) return;
    const keep = new Set([L, R, ...turns.flatMap(t => [t.front, t.back])]);
    [...cache.values()].filter(e => e.state === 2 && !keep.has(e.n)).sort((a, b) => a.used - b.used)
      .slice(0, cache.size - 26).forEach(e => { e.tex.dispose(); cache.delete(e.n); });
  }

  /* ---------- Geometri ---------- */
  const paper = side => new THREE.MeshStandardMaterial({ roughness: .62, side });
  function sheetGeo(mirror) {
    const g = new THREE.PlaneGeometry(1, 1, SX, SY);
    if (mirror) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); }
    return g;
  }
  const lines = (() => {                               // kitabın kenarındaki üst üste yaprak çizgileri
    const c = document.createElement('canvas'); c.width = 4; c.height = 128; const g = c.getContext('2d');
    for (let y = 0; y < 128; y++) { g.fillStyle = y % 3 ? '#f4f1ea' : `hsl(40 8% ${68 + (y * 37 % 11)}%)`; g.fillRect(0, y, 4, 1); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const edgeMat = new THREE.MeshBasicMaterial({ map: lines, color: '#e9e6df', side: THREE.DoubleSide });

  let open = 0, turned = 0;                            // 0 kapalı - 1 açık; sola geçmiş yaprak oranı
  const height = side => .012 + THICK * (side < 0 ? turned : 1 - turned);
  /* Sayfanın duruşu: sırtta aşağı iner, sonra hafif kabarıp düzleşir */
  function rest(d, side, o = open) {
    const h = height(side), c = 1 - Math.pow(1 - clamp(d / .62), 3);
    return h * mix(1, c, o) + .045 * o * Math.sin(Math.PI * clamp(d / 1.5)) * Math.exp(-d * .7);
  }
  function side(sgn) {
    const g = new THREE.Group();
    const top = new THREE.Mesh(sheetGeo(false), paper(THREE.FrontSide)); top.receiveShadow = true;
    const strip = n => { const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, n, 1), edgeMat); s.castShadow = true; return s; };
    const near = strip(SX), far = strip(SX), outer = strip(1), spine = strip(1);
    g.add(top, near, far, outer, spine); book.add(g);
    return {
      g, top,
      update() {
        const p = top.geometry.attributes.position;
        for (let j = 0, i = 0; j <= SY; j++) for (let k = 0; k <= SX; k++, i++) {
          const x = sgn > 0 ? k / SX * W : (k / SX - 1) * W;
          p.setXYZ(i, x, H * (.5 - j / SY), rest(Math.abs(x), sgn));
        }
        p.needsUpdate = true; top.geometry.computeVertexNormals();
        [[near, -H / 2], [far, H / 2]].forEach(([s, y]) => {
          const q = s.geometry.attributes.position;
          for (let k = 0; k <= SX; k++) { const d = k / SX * W; q.setXYZ(k, sgn * d, y, rest(d, sgn)); q.setXYZ(k + SX + 1, sgn * d, y, 0); }
          q.needsUpdate = true; s.geometry.computeVertexNormals();
        });
        [[outer, W], [spine, 0]].forEach(([s, d]) => {
          const q = s.geometry.attributes.position, z = rest(d, sgn);
          q.setXYZ(0, sgn * d, -H / 2, z); q.setXYZ(1, sgn * d, H / 2, z); q.setXYZ(2, sgn * d, -H / 2, 0); q.setXYZ(3, sgn * d, H / 2, 0);
          q.needsUpdate = true; s.geometry.computeVertexNormals();
        });
      }
    };
  }
  const left = side(-1), right = side(1);

  /* ---------- Çevrilen yaprak ----------
     Yaprak sırttan uca doğru küçük parçalara bölünür; her parçanın açısı biraz farklıdır.
     Elle çekerken uç önden gider, düşerken hava direnciyle geride kalır; kâğıt bu yüzden kıvrılır. */
  function makeTurn(front, back, p, target) {
    const gf = sheetGeo(false), gb = sheetGeo(true); gb.setAttribute('position', gf.attributes.position); gb.setAttribute('normal', gf.attributes.normal);
    const f = new THREE.Mesh(gf, paper(THREE.FrontSide)), b = new THREE.Mesh(gb, paper(THREE.BackSide));
    f.castShadow = f.receiveShadow = b.receiveShadow = true; f.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
    f.frustumCulled = b.frustumCulled = false;
    book.add(f, b);
    return { front, back, p, target, v: 0, bend: 0, grab: 0, f, b };
  }
  function shape(t, lift) {
    const pos = t.f.geometry.attributes.position, live = Math.sin(Math.PI * clamp(t.p));
    for (let j = 0; j <= SY; j++) {
      const v = .5 - j / SY, q = t.p + t.grab * v * live * .16;      // tutulan köşe biraz önde
      let x = 0, z = 0, lastA = null;
      for (let k = 0; k <= SX; k++) {
        const s = k / SX, a = Math.PI * clamp(q + t.bend * (s - .42) * live);
        if (k) { const m = (a + lastA) / 2; x += Math.cos(m) * W / SX; z += Math.sin(m) * W / SX; }
        lastA = a;
        const d = Math.abs(x), base = mix(rest(d, 1), rest(d, -1), smooth(clamp(t.p)));
        pos.setXYZ(j * (SX + 1) + k, x, v * H, z + base + lift);
      }
    }
    pos.needsUpdate = true; t.f.geometry.computeVertexNormals();
  }
  function drop(t) { book.remove(t.f, t.b); t.f.geometry.dispose(); t.b.geometry.dispose(); t.f.material.dispose(); t.b.material.dispose(); }

  /* ---------- Durum: L | havadaki yapraklar | R ---------- */
  let L = 0, R = 1, turns = [], drag = null, jumping = false, focus = 1, single = false;
  const leaf = () => (L + turns.filter(t => t.target === 1).length * 2) / 2;       // hedeflenen açıklık (sola geçen yaprak)
  let goal = 0;
  function forward() {
    const back = turns.find(t => t.target === 0);
    if (back) { back.target = 1; goal++; return back; }
    if (R > N) return null;
    const t = makeTurn(R, R + 1, 0, 1); turns.push(t); R += 2; goal++; return t;
  }
  function backward() {
    const fw = turns.filter(t => t.target === 1).pop();
    if (fw) { fw.target = 0; goal--; return fw; }
    if (L < 2) return null;
    const t = makeTurn(L - 1, L, 1, 0); turns.unshift(t); L -= 2; goal--; return t;
  }
  function jump(to) {                                   // uzak sayfa: birkaç yaprak art arda savrulur
    to = clamp(Math.round(to), 0, LEAVES);
    if (jumping || turns.length || to === goal) return;
    const dir = Math.sign(to - goal), dist = Math.abs(to - goal), n = Math.min(dist, 5), from = goal;
    if (dist === 1) { dir > 0 ? forward() : backward(); } else {
      jumping = true;
      const at = i => Math.round(from + (to - from) * i / n);
      for (let i = 0; i < n; i++) {
        const a = Math.min(at(i), at(i + 1)), b = Math.max(at(i), at(i + 1));
        const t = makeTurn(2 * a + 1, 2 * b, dir > 0 ? 0 : 1, dir > 0 ? 1 : 0); t.wait = i * .13;
        dir > 0 ? turns.push(t) : turns.unshift(t);
      }
      if (dir > 0) R = 2 * to + 1; else L = 2 * to;
      goal = to;
    }
    focus = to === 0 ? 1 : -1; changed();
  }
  function settle() {
    let done = false;
    while (turns.length && turns[0].target === 1 && turns[0].p > .9985 && turns[0] !== drag?.t) { const t = turns.shift(); L = t.back; drop(t); done = true; }
    while (turns.length && turns.at(-1).target === 0 && turns.at(-1).p < .0015 && turns.at(-1) !== drag?.t) { const t = turns.pop(); R = t.front; drop(t); done = true; }
    if (done && !turns.length) { jumping = false; ask(); }
  }
  function ask() {
    const a = 2 * goal; want([a, a + 1, ...turns.flatMap(t => [t.front, t.back]), a + 2, a + 3, a - 1, a - 2, a + 4, a + 5, ...(single ? [] : [a + 6, a + 7])]);
  }
  function changed() {
    const a = 2 * goal, txt = goal === 0 ? 'Kapak' : goal === LEAVES ? 'Arka kapak' : `${a}-${a + 1}`;
    count.textContent = `${txt} / ${N}`; slider.value = goal; slider.setAttribute('aria-valuetext', goal === 0 || goal === LEAVES ? txt : `Sayfa ${a} ve ${a + 1}`);
    prevB.disabled = goal === 0 && !(single && focus > 0 && false); nextB.disabled = goal === LEAVES;
    ask(); wake();
  }
  /* Telefonda tek sayfa görünür: önce sağ sayfaya kayılır, sonra yaprak çevrilir */
  function next() { if (jumping) return; if (single && focus < 0 && goal > 0 && goal < LEAVES) focus = 1; else if (forward()) focus = goal === LEAVES ? -1 : -1; changed(); }
  function prev() { if (jumping) return; if (single && focus > 0 && goal > 0) focus = -1; else if (backward()) focus = 1; changed(); }

  /* ---------- Dokunma ---------- */
  const ray = new THREE.Raycaster(), ground = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.12), hit = new THREE.Vector3(), ndc = new THREE.Vector2();
  function at(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(ground, hit) ? { x: hit.x - book.position.x, y: hit.y } : null;
  }
  canvas.addEventListener('pointerdown', e => {
    if (e.button || jumping) return;
    const h = at(e); if (!h || Math.abs(h.x) > W * 1.08 || Math.abs(h.y) > H * .62) return;
    drag = { id: e.pointerId, x0: h.x, y: h.y, sx: e.clientX, sy: e.clientY, t: null, dir: h.x > 0 ? 1 : -1, last: h.x, time: e.timeStamp, v: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) { hover(e); return; }
    const h = at(e); if (!h) return;
    if (!drag.t) {
      const dx = e.clientX - drag.sx; if (Math.abs(dx) < 7) return;
      const dir = dx < 0 ? 1 : -1;
      if (dir !== drag.dir) { if (single) { drag.pan = dir; } return; }
      drag.t = dir > 0 ? forward() : backward();
      if (!drag.t) { drag = null; return; }
      drag.t.grab = clamp(-drag.y / (H / 2), -1, 1) * -dir; drag.p0 = drag.t.p; ask(); wake();
    }
    const reach = Math.max(Math.abs(drag.x0), W * .45) + W * .92, m = (drag.x0 - h.x) / reach;
    drag.to = clamp((drag.dir > 0 ? 0 : 1) + m, .004, .996);
    const dt = Math.max(1, e.timeStamp - drag.time); drag.v = mix(drag.v, (drag.last - h.x) / dt * 1000, .5); drag.last = h.x; drag.time = e.timeStamp;
    wake();
  });
  const release = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null;
    if (!d.t) {
      if (d.pan) { d.pan > 0 ? next() : prev(); }
      else if (e.type === 'pointerup' && Math.abs(e.clientX - d.sx) < 7 && Math.abs(e.clientY - d.sy) < 7) d.dir > 0 ? next() : prev();
      return;
    }
    const fresh = e.timeStamp - d.time < 90 ? d.v : 0, go = (d.t.p + fresh * .05 > .5) ? 1 : 0;
    if (go !== d.t.target) { d.t.target = go; goal += go ? 1 : -1; }
    d.t.v = clamp(fresh / (2 * W), -4, 4); focus = d.dir > 0 ? (go ? -1 : 1) : (go ? -1 : 1);
    changed();
  };
  canvas.addEventListener('pointerup', release); canvas.addEventListener('pointercancel', release);
  function hover(e) {
    if (e.pointerType !== 'mouse') return;
    const h = at(e), on = h && Math.abs(h.x) < W && Math.abs(h.y) < H / 2 && (h.x > 0 ? goal < LEAVES : goal > 0);
    canvas.style.cursor = on ? 'grab' : '';
  }
  prevB.onclick = prev; nextB.onclick = next;
  slider.max = LEAVES; slider.oninput = () => { const g = +slider.value; count.textContent = g === 0 ? `Kapak / ${N}` : g === LEAVES ? `Arka kapak / ${N}` : `${2 * g}-${2 * g + 1} / ${N}`; };
  slider.onchange = () => { jump(+slider.value); if (+slider.value !== goal) changed(); };
  box.addEventListener('keydown', e => {
    if (e.target === slider) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });
  zoomB.onclick = () => {                               // okumak için büyük, kaydırılabilir düz görünüm
    const a = 2 * goal, list = single ? [focus < 0 ? a : a + 1] : [a, a + 1];
    const row = dialog.querySelector('.sheet-row'); row.replaceChildren();
    list.filter(n => n >= 1 && n <= N).forEach(n => { const im = new Image(); im.alt = `Ersağ kataloğu, sayfa ${n}`; const urls = sources(n); im.onerror = () => { if (urls.length) im.src = urls.shift(); }; im.src = page(n).src || urls.shift(); row.append(im); });
    dialog.showModal();
  };
  dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('.sheet-close')) dialog.close(); });

  /* ---------- Kamera ve döngü ---------- */
  let camX = 0, dist = 12, shift = -W / 2, raf = 0, last = 0, visible = false, idle = 0;
  const AIM = .3, TILT = .44;
  function layout() {
    const w = box.clientWidth, h = canvas.clientHeight;
    single = w < 760;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    const tan = Math.tan(THREE.MathUtils.degToRad(12));
    const needW = single ? W * 1.14 : W * 2.34;
    dist = Math.max(needW / (2 * tan * camera.aspect) + .85, H * 1.4 / (2 * tan));
    wake();
  }
  function wake() { idle = 0; if (visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function apply(mesh, n) { const e = page(n); if (mesh.material.map !== e.tex) { mesh.material.map = e.tex; mesh.material.needsUpdate = true; } }

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.033, (now - last) / 1000); last = now;
    let moving = false;
    turns.forEach(t => {
      if (t.wait > 0) { t.wait -= dt; moving = true; return; }
      const held = drag?.t === t, goalP = held ? (drag.to ?? t.p) : t.target;
      if (calm && !held) { t.p = t.target; return; }
      const k = held ? 420 : jumping ? 46 : 26, c = held ? 38 : jumping ? 11.5 : 9.2;
      t.v += ((goalP - t.p) * k - t.v * c) * dt; t.p += t.v * dt;
      if (!held && (t.p < 0 || t.p > 1)) { t.p = clamp(t.p); t.v = 0; }
      /* kıvrım: yaprağın ilk yarısında uç önde, inerken uç geride */
      const dir = Math.sign(held ? drag.dir : t.target - .5), prog = dir > 0 ? t.p : 1 - t.p;
      const wantBend = dir * (held ? .5 : mix(.62, -.5, smooth(clamp(prog * 1.15)))) + clamp(t.v * .05, -.2, .2);
      t.bend = mix(t.bend, wantBend, 1 - Math.exp(-dt * 11)); if (!held) t.grab *= Math.exp(-dt * 2.2);
      moving = true;
    });
    settle();
    const ease = 1 - Math.exp(-dt * 6), wantOpen = goal === 0 || goal === LEAVES ? 0 : 1, wantShift = goal === 0 ? -W / 2 : goal === LEAVES ? W / 2 : 0;
    const lifted = turns.length ? 1 : 0;
    const go = (v, to) => { const n = calm ? to : mix(v, to, ease); if (Math.abs(n - to) > .0008) moving = true; return n; };
    open = go(open, Math.max(wantOpen, lifted * .9)); shift = go(shift, wantShift); turned = go(turned, goal / LEAVES);
    camX = go(camX, single ? (goal === 0 || goal === LEAVES ? 0 : focus * W / 2) : 0);

    book.position.x = shift;
    left.g.visible = L > 0; right.g.visible = R <= N;
    if (L > 0) { left.update(); apply(left.top, L); }
    if (R <= N) { right.update(); apply(right.top, R); }
    turns.forEach((t, i) => {
      shape(t, .004 + .0035 * mix(turns.length - 1 - i, i, clamp(t.p))); apply(t.f, t.front); apply(t.b, t.back);
    });
    camera.position.set(camX, AIM - Math.sin(TILT) * dist, Math.cos(TILT) * dist); camera.up.set(0, 1, 0); camera.lookAt(camX, AIM, .06);
    renderer.render(scene, camera);
    if (moving || drag) idle = 0; else if (++idle > 4) { cancelAnimationFrame(raf); raf = 0; }
  }

  layout(); changed();
  new ResizeObserver(layout).observe(box);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(); else { cancelAnimationFrame(raf); raf = 0; } }).observe(box);
  /* Ekrana gelince kapak bir kez kendiliğinden açılır: çevrilebildiği anlaşılsın */
  const hello = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return; hello.disconnect();
    setTimeout(() => { if (goal === 0 && !drag && !turns.length) next(); }, 700);
  }, { threshold: .75 });
  hello.observe(canvas);
  box.classList.add('ready');
}

/* Bölüme yaklaşılınca başlar; ilk yüklemeyi yavaşlatmaz */
new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting) return; io.disconnect();
  try { start(); } catch (err) { console.warn('3B katalog açılamadı, resmi katalog bağlantısı gösteriliyor.', err); box.classList.add('flat'); }
}, { rootMargin: '1600px 0px' }).observe(box);
