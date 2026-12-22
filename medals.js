/* Kariyer madalyaları: kodla kurulan 3B madalyalar, tek canvas'ta her yuvaya ayrı çizilir.
   Kabartma, Ersağ logosunun defne dalı ile basamağa özgü işaretten üretilir.
   Üstüne gelince ya da dokununca döner. WebGL yoksa images/3b/madalya-*.webp görünür. */
import * as THREE from 'three';

const list = document.querySelector('.years'), slots = [...document.querySelectorAll('.medal')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, still = location.hash === '#still';

/* metal: kabartma ve çerçeve; alan: zemin rengi (mine: metal değil, renkli) */
const KIND = {
  filiz:  { metal: '#dfe5e8', field: '#2f7d6f', enamel: true,  ribbon: ['#ffffff', '#4f9c8e'] },
  bronz:  { metal: '#d98a57', field: '#a65c33', enamel: false, ribbon: ['#4f9c8e', '#d98a57'] },
  gumus:  { metal: '#e9edf2', field: '#a9b2bf', enamel: false, ribbon: ['#4f9c8e', '#e9edf2'] },
  buro:   { metal: '#f0c25a', field: '#366b65', enamel: true,  ribbon: ['#f0c25a', '#366b65'] },
  altin:  { metal: '#f6c445', field: '#d79a1e', enamel: false, ribbon: ['#4f9c8e', '#f6c445'] }
};
const PX = 640, C = PX / 2;

function star(g, x, y, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.closePath(); g.fill();
}
const SIGN = {
  bronz: g => star(g, C, C - 6, 104),
  gumus: g => { star(g, C - 74, C, 72); star(g, C + 74, C, 72); },
  altin: g => { star(g, C, C - 58, 74); star(g, C - 78, C + 52, 62); star(g, C + 78, C + 52, 62); },
  filiz: g => {
    g.lineWidth = 17; g.lineCap = 'round'; g.beginPath(); g.moveTo(C, C + 112); g.quadraticCurveTo(C - 5, C + 30, C, C - 22); g.stroke();
    [[1, 0], [-1, 34]].forEach(([s, y]) => { g.beginPath(); g.moveTo(C, C - 8 + y); g.bezierCurveTo(C + s * 18, C - 92 + y, C + s * 96, C - 108 + y, C + s * 122, C - 100 + y); g.bezierCurveTo(C + s * 122, C - 34 + y, C + s * 66, C + 14 + y, C, C - 8 + y); g.fill(); });
  },
  buro: g => {                                          // İzmir Saat Kulesi
    const r = (x, y, w, h) => g.fillRect(C - w / 2 + x, C + y, w, h), hole = f => { g.globalCompositeOperation = 'destination-out'; f(); g.globalCompositeOperation = 'source-over'; };
    r(0, 104, 178, 16); r(0, 88, 154, 18); r(0, 30, 130, 60); r(0, 20, 142, 12);
    r(0, -66, 58, 90); r(0, -76, 76, 13); r(0, -112, 46, 38); r(0, -120, 58, 10);
    g.beginPath(); g.ellipse(C, C - 119, 23, 25, 0, Math.PI, 0); g.fill(); r(0, -166, 6, 26);
    hole(() => { [-42, 0, 42].forEach(x => { g.beginPath(); g.arc(C + x, C + 58, 13, Math.PI, 0); g.lineTo(C + x + 13, C + 90); g.lineTo(C + x - 13, C + 90); g.fill(); });
      g.beginPath(); g.arc(C, C - 44, 17, 0, 7); g.fill(); g.beginPath(); g.arc(C, C - 6, 8, Math.PI, 0); g.lineTo(C + 8, C + 14); g.lineTo(C - 8, C + 14); g.fill(); });
    g.beginPath(); g.arc(C, C - 44, 10, 0, 7); g.fill();
  }
};

function relief(kind, wreath) {
  const c = document.createElement('canvas'); c.width = c.height = PX;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = g.strokeStyle = '#fff';
  g.save(); g.translate(C, C + 4); g.scale(1.2, 1.72); g.translate(-206.5, -134); g.fill(wreath); g.restore();
  SIGN[kind](g);
  g.lineWidth = 34; g.beginPath(); g.arc(C, C, C - 17, 0, 7); g.stroke();                 // dış çerçeve
  g.lineWidth = 5; g.beginPath(); g.arc(C, C, C - 46, 0, 7); g.stroke();
  return c;
}
function faceMaps(kind, wreath) {
  const k = KIND[kind], mask = relief(kind, wreath), read = src => { const x = document.createElement('canvas'); x.width = x.height = PX; const g = x.getContext('2d', { willReadFrequently: true }); g.fillRect(0, 0, PX, PX); if (src.blur) g.filter = `blur(${src.blur}px)`; g.drawImage(mask, 0, 0); return g.getImageData(0, 0, PX, PX).data; };
  const m = read({}), h = read({ blur: 2.6 });
  const mk = () => { const x = document.createElement('canvas'); x.width = x.height = PX; return x; };
  const col = mk(), nor = mk(), orm = mk(), cg = col.getContext('2d'), ng = nor.getContext('2d'), og = orm.getContext('2d');
  const cd = cg.createImageData(PX, PX), nd = ng.createImageData(PX, PX), od = og.createImageData(PX, PX);
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = hex(k.metal), B = hex(k.field), at = (x, y) => h[(Math.min(PX - 1, Math.max(0, y)) * PX + Math.min(PX - 1, Math.max(0, x))) * 4] / 255;
  for (let y = 0, i = 0; y < PX; y++) for (let x = 0; x < PX; x++, i += 4) {
    const t = m[i] / 255, grain = (Math.sin(Math.atan2(y - C, x - C) * 240) * .5) * (1 - t) * (k.enamel ? 0 : .05);
    for (let j = 0; j < 3; j++) cd.data[i + j] = Math.min(255, (B[j] + (A[j] - B[j]) * t) * (1 + grain));
    const dx = (at(x - 1, y) - at(x + 1, y)) * 5.5, dy = (at(x, y + 1) - at(x, y - 1)) * 5.5, l = 1 / Math.hypot(dx, dy, 1);
    nd.data[i] = (dx * l * .5 + .5) * 255; nd.data[i + 1] = (dy * l * .5 + .5) * 255; nd.data[i + 2] = (l * .5 + .5) * 255;
    od.data[i + 1] = (k.enamel ? .3 + (.2 - .3) * t : .5 + (.27 - .5) * t) * 255;       // pürüz
    od.data[i + 2] = (k.enamel ? .05 + .95 * t : 1) * 255;                               // metallik
    cd.data[i + 3] = nd.data[i + 3] = od.data[i + 3] = 255;
  }
  cg.putImageData(cd, 0, 0); ng.putImageData(nd, 0, 0); og.putImageData(od, 0, 0);
  const T = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const o = T(orm);
  return { map: T(col, true), normalMap: T(nor), roughnessMap: o, metalnessMap: o };
}

function ribbonTexture([a, b]) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d');
  g.fillStyle = a; g.fillRect(0, 0, 64, 8); g.fillStyle = b; g.fillRect(17, 0, 30, 8); g.fillStyle = a; g.fillRect(29, 0, 6, 8);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#6b7183');
  const box = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i * .985, i * .95), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(5, 5, -5, 6, 7, 6); box(2, 9, 8, 1, 4, 4); box(9, 2, 0, -7, 5, 1.6); box(3, 3, 3, 8, 3, 7); box(14, 7, 0, 3.5, 10, 2.3); box(14, 5, 0, -4, 10, .9);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .03).texture; p.dispose(); return t;
}

async function start() {
  const svg = await (await fetch('images/logo-ersag.svg')).text();
  /* Logodan yalnız defne dalı: harfler elipsin içinde kalan kapalı yollardır */
  const d = svg.match(/ d="([^"]+)"/)[1].split('Z').filter(Boolean).filter(p => {
    const n = p.match(/-?[\d.]+/g).map(Number), xs = n.filter((_, i) => !(i % 2)), ys = n.filter((_, i) => i % 2);
    const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, r = Math.hypot((x - 206) / 206, (y - 134) / 134);
    return r > (y < 82 ? .82 : .7);
  }).join('Z') + 'Z';
  const wreath = new Path2D(d);

  const canvas = document.createElement('canvas'); canvas.className = 'medal-stage'; canvas.setAttribute('aria-hidden', 'true'); list.prepend(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.setScissorTest(true);
  const env = studio(renderer);
  const coin = new THREE.LatheGeometry([[.9, -.075], [.985, -.075], [1.01, -.05], [1.01, .05], [.985, .075], [.9, .075]].map(p => new THREE.Vector2(...p)), 120).rotateX(Math.PI / 2);
  const face = new THREE.CircleGeometry(.985, 96), ring = new THREE.TorusGeometry(.13, .032, 14, 40);

  const medals = slots.map((slot, i) => {
    const kind = slot.dataset.medal, k = KIND[kind], scene = new THREE.Scene(); scene.environment = env;
    const key = new THREE.DirectionalLight('#fff', 1.6); key.position.set(-2, 3, 5); scene.add(key);
    const hang = new THREE.Group(), spin = new THREE.Group(); hang.position.y = 1.95; scene.add(hang); hang.add(spin); spin.position.y = -2.5;
    const metal = new THREE.MeshStandardMaterial({ color: k.metal, metalness: 1, roughness: .27 });
    const mat = new THREE.MeshPhysicalMaterial({ ...faceMaps(kind, wreath), metalness: 1, roughness: 1, clearcoat: k.enamel ? .9 : .25, clearcoatRoughness: .12, normalScale: new THREE.Vector2(1.1, 1.1) });
    const f = new THREE.Mesh(face, mat), b = new THREE.Mesh(face, mat); f.position.z = .0755; b.position.z = -.0755; b.rotation.y = Math.PI;
    const loop = new THREE.Mesh(ring, metal); loop.position.y = 1.1;
    spin.add(new THREE.Mesh(coin, metal), f, b, loop);
    const cloth = new THREE.MeshStandardMaterial({ map: ribbonTexture(k.ribbon), roughness: .8, side: THREE.DoubleSide, envMapIntensity: .8 });
    [[-1, 0], [1, .03]].forEach(([s, z]) => {                       // V biçimli kurdele
      const g = new THREE.PlaneGeometry(.42, 1.5, 6, 1), p = g.attributes.position;
      for (let n = 0; n < p.count; n++) { const up = (p.getY(n) + .75) / 1.5; p.setX(n, p.getX(n) * (.62 + .38 * up) + s * up * .42); }
      g.computeVertexNormals(); const m = new THREE.Mesh(g, cloth); m.position.set(0, -.52, z - .02); hang.add(m);
    });
    const cam = new THREE.PerspectiveCamera(26, 1, .1, 40); cam.position.set(0, 0, 8.4);
    const o = { slot, scene, cam, hang, spin, a: 0, v: 0, sw: 0, sv: 0, seen: calm || still ? 1 : 0, delay: i * .13 };
    const kick = () => { o.v += o.v > 6 ? 0 : 13; o.sv += .5; wake(); };
    slot.closest('li').addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') kick(); });
    slot.closest('li').addEventListener('click', kick);
    return o;
  });

  let W = 1, H = 1, raf = 0, last = 0, vis = false;
  function layout() { W = list.clientWidth; H = list.clientHeight; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(W, H, false); draw(performance.now() / 1000); }
  function draw(t) {
    const o0 = canvas.getBoundingClientRect();
    renderer.setScissor(0, 0, W, H); renderer.setViewport(0, 0, W, H); renderer.clear();
    medals.forEach((m, i) => {
      const r = m.slot.getBoundingClientRect(), x = r.left - o0.left, y = H - (r.bottom - o0.top);
      m.cam.aspect = r.width / r.height; m.cam.updateProjectionMatrix();
      renderer.setViewport(x, y, r.width, r.height); renderer.setScissor(x, y, r.width, r.height);
      const e = 1 - Math.pow(1 - m.seen, 3);
      m.spin.rotation.y = m.a + (calm ? 0 : Math.sin(t * .8 + i * 1.3) * .3) + (1 - e) * -7;
      m.hang.rotation.z = m.sw + (calm ? 0 : Math.sin(t * .65 + i) * .025); m.hang.position.y = 1.95 + (1 - e) * 3;
      renderer.render(m.scene, m.cam);
    });
  }
  function tick(now) {
    raf = requestAnimationFrame(tick); const dt = Math.min(.033, (now - last) / 1000); last = now;
    medals.forEach(m => {
      if (m.delay > 0) m.delay -= dt; else m.seen = Math.min(1, m.seen + dt / 1.3);
      const goal = Math.round(m.a / (Math.PI * 2)) * Math.PI * 2;                   // tam turda durur
      m.v += ((goal - m.a) * (Math.abs(m.v) < 5 ? 9 : 0) - m.v * 1.7) * dt; m.a += m.v * dt;
      m.sv += (-m.sw * 30 - m.sv * 2.4) * dt; m.sw += m.sv * dt;
    });
    draw(now / 1000);
  }
  function wake() { if (vis && !raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  layout(); new ResizeObserver(layout).observe(list); document.fonts.ready.then(layout);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) wake(); else { cancelAnimationFrame(raf); raf = 0; } }, { threshold: .15 }).observe(list);
  list.classList.add('live');

  if (still) window.medalStills = () => {                // sabit görselleri üretmek için
    renderer.setPixelRatio(1); renderer.setSize(420, 520, false); renderer.setViewport(0, 0, 420, 520); renderer.setScissor(0, 0, 420, 520);
    return medals.map(m => { m.cam.aspect = 420 / 520; m.cam.updateProjectionMatrix(); m.spin.rotation.y = -.22; m.hang.rotation.z = 0; m.hang.position.y = 1.95; renderer.render(m.scene, m.cam); return canvas.toDataURL('image/webp', .92); });
  };
}

new IntersectionObserver(([e], io) => {
  if (!e.isIntersecting && !still) return; io.disconnect();
  start().catch(err => console.warn('3B madalyalar açılamadı, sabit görseller gösteriliyor.', err));
}, { rootMargin: '900px 0px' }).observe(list);
