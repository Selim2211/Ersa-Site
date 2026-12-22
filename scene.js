/* Kaydırmaya bağlı 3B sahne.
   Şişeler kodla kurulur: cam gövde + tırtıklı kapak (LatheGeometry), etiket ise
   gerçek etiketten bire bir ölçülüp canvas'ta yeniden çizilir (fotoğraf dokusu yok).
   s = kesirli bölüm numarası (0 giriş, 1-3 ürünler, 4 ağ); tüm hareket s'ye bağlı. */
import * as THREE from 'three';

const root = document.documentElement;
const film = document.querySelector('.film');
const canvas = document.getElementById('scene');
const chapters = [...document.querySelectorAll('[data-ch]')];
const net = document.querySelector('.net');
const foot = document.querySelector('.hero-foot');

const narrow = matchMedia('(max-width: 980px)');      // styles.css ile aynı sınır
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;

const INK = '#1c2a86', PAPER = '#f3f1ec';
const PRODUCTS = [
  { band: '#ea6f2c', box: '#ea6f2c', name: ['Kalsiyum, Magnezyum,', 'Çinko, D Vitamini'], count: '90 Kapsül',
    table: [['Bileşen Adı', '2 kapsül'], ['Kalsiyum', '515 mg'], ['Magnezyum', '250 mg'], ['Çinko', '15 mg'], ['Vitamin D', '10 mcg']] },
  { band: '#a49f9a', box: '#8b8784', name: ['Glukozamin', 'Kondroitin MSM'], count: '90 Kapsül',
    table: [['Bileşen Adı'], ['Glukozamin Sülfat'], ['Kondroitin Sülfat'], ['Metilsülfonilmetan']] },
  { band: '#f58a1c', box: '#ea6f2c', name: ['Akgünlük', '(Boswellia Serrata)'], count: '60 Kapsül',
    table: [['Bileşen Adı', '2 kapsül'], ['Akgünlük Ekstresi', '920,4 mg']] }
];

/* ---------- Etiket ---------- */
const U = 500, ARC = 5.95, LH = 2.1;             // px/birim, yay uzunluğu, yükseklik
function drawLabel(p, logo) {
  const c = document.createElement('canvas');
  const W = c.width = Math.round(ARC * U), H = c.height = Math.round(LH * U), g = c.getContext('2d');
  const cx = W / 2;
  const font = (px, w = 800) => { g.font = `${w} ${px}px "Sofia Sans Extra Condensed"`; };
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  g.fillStyle = INK; g.fillRect(0, 0, W, 125);
  g.fillStyle = p.band; g.fillRect(0, 125, W, 32);
  g.fillRect(0, H - 52, W, 52);
  g.beginPath(); g.roundRect(cx - 320, -40, 640, 455, 34); g.fill();       // marka sekmesi
  g.beginPath();                                                          // alt bantta basamak
  g.moveTo(cx - 760, H - 52); g.lineTo(cx - 700, H - 108); g.lineTo(cx - 1000, H - 108); g.lineTo(cx - 1000, H - 52);
  g.moveTo(cx + 760, H - 52); g.lineTo(cx + 700, H - 108); g.lineTo(cx + 1000, H - 108); g.lineTo(cx + 1000, H - 52);
  g.fill();

  const t = document.createElement('canvas'); t.width = logo.width; t.height = logo.height;   // logo beyaza boyanır
  const tg = t.getContext('2d'); tg.drawImage(logo, 0, 0);
  tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#fff'; tg.fillRect(0, 0, t.width, t.height);
  const lw = 440, lh = lw * logo.height / logo.width;
  g.imageSmoothingQuality = 'high'; g.drawImage(t, cx - lw / 2, 40, lw, lh);

  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.strokeStyle = p.box; g.lineWidth = 6;
  g.beginPath(); g.roundRect(cx - 520, 470, 1040, 270, 40); g.stroke();
  g.beginPath(); g.roundRect(cx - 460, 740, 920, 130, 34); g.stroke();
  g.fillStyle = INK;
  let px = 142; font(px);
  while (Math.max(...p.name.map(n => g.measureText(n).width)) > 960) font(--px);
  g.fillText(p.name[0], cx, 588); g.fillText(p.name[1], cx, 708);
  font(116); g.fillText('Takviye Edici Gıda', cx, 844);
  font(84); g.fillText(p.count, cx, 958);

  // Arka yüz: etiketin iki ucunda, dikişin iki yanında
  const bx = 130, bw = 640; let y = 250;
  g.strokeStyle = '#33343c'; g.fillStyle = '#22232b'; g.lineWidth = 3; g.textAlign = 'left';
  p.table.forEach((r, i) => {
    g.strokeRect(bx, y, bw, 78); font(58, i ? 700 : 800);
    g.fillText(r[0], bx + 18, y + 58);
    if (r[1]) { g.beginPath(); g.moveTo(bx + 420, y); g.lineTo(bx + 420, y + 78); g.stroke(); g.fillText(r[1], bx + 440, y + 58); }
    y += 78;
  });
  font(92, 900); g.fillText('İlaç Değildir.', bx, y + 120);
  const rx = W - 130 - bw; font(56, 700);
  ['Üretici Firma: Ersağ Bitkisel Sağlık', 'Gıda Tar. Hayv. Lab. İnş. San. ve Tic.', 'Merkezefendi / DENİZLİ', '', 'Menşe ülke: Türkiye', 'www.ersag.com.tr']
    .forEach((s, i) => g.fillText(s, rx, 300 + i * 70));

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ---------- Şişe ---------- */
const v = (x, y) => new THREE.Vector2(x, y);
function arc(cx, cy, r, a0, a1, n) {
  return Array.from({ length: n + 1 }, (_, i) => { const a = mix(a0, a1, i / n); return v(cx + Math.cos(a) * r, cy + Math.sin(a) * r); });
}
const Q = Math.PI / 2;
const bodyGeo = new THREE.LatheGeometry([
  v(0, .06), v(.55, .04), v(.7, 0), ...arc(.72, .28, .28, -Q, 0, 10), v(1, 1.4), v(1, 2.62),
  ...arc(.62, 2.62, .38, 0, Q * .86, 14), v(.655, 3.03), v(.64, 3.08), v(.64, 3.27),
  v(.71, 3.28), v(.73, 3.31), v(.71, 3.34), v(.64, 3.35), v(.6, 3.36), v(.6, 3.78), v(.5, 3.8), v(.46, 3.78), v(.46, 3.1), v(0, 3.0)
], 96);

const capGeo = (() => {
  const g = new THREE.LatheGeometry([
    v(.63, 0), v(.7, 0), v(.715, .025), v(.7, .05), v(.69, .12), v(.715, .17), v(.715, .22), v(.688, .27), v(.688, .3),
    v(.712, .345), v(.712, .37), v(.7, .4), v(.705, .43), v(.705, .54), v(.69, .575), v(.65, .595), v(.6, .585), v(.3, .58), v(0, .58)
  ], 288);
  const p = g.attributes.position;                 // üst bant tırtığı
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (y > .41 && y < .56) { const k = 1 + .014 * Math.cos(Math.atan2(z, x) * 72); p.setX(i, x * k); p.setZ(i, z * k); }
  }
  g.computeVertexNormals();
  g.rotateY(Math.PI);                              // dikiş arkada kalsın
  return g;
})();
const LA = ARC;                                    // yarıçap 1 olduğundan yay = açı
const labelGeo = new THREE.CylinderGeometry(1.006, 1.006, LH, 96, 1, true, -LA / 2, LA);

function makeBottle(tex, aniso) {
  tex.anisotropy = aniso;
  const spin = new THREE.Group(), g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: '#230c05', roughness: .1, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.1 });
  const label = new THREE.MeshPhysicalMaterial({ map: tex, roughness: .5, clearcoat: .35, clearcoatRoughness: .3, envMapIntensity: .75 });
  const metal = new THREE.MeshStandardMaterial({ color: '#d9d8d4', metalness: 1, roughness: .27, side: THREE.DoubleSide });
  const lab = new THREE.Mesh(labelGeo, label); lab.position.y = .33 + LH / 2;
  const cap = new THREE.Mesh(capGeo, metal); cap.position.y = 3.37;
  spin.add(new THREE.Mesh(bodyGeo, glass), lab, cap);
  spin.position.y = -1.98;                         // dönme merkezi şişenin ortası
  g.add(spin);
  g.userData = { spin, cap };
  return g;
}

/* Stüdyo ışığı: camdaki dikey yansıma şeritleri bu softbox'lardan gelir */
function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#8b8885');
  const box = (w, h, x, y, z, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i * .97), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(3, 11, -8, 1, 4, 7); box(1.2, 10, 8, 0, 3, 5); box(9, 5, 0, 9, 1, 3.4); box(12, 3, 0, -8, 3, .25); box(5, 12, 5, 0, -8, .15);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, .025).texture;
  pm.dispose();
  return t;
}

/* ---------- Kurulum ---------- */
function fallback() { foot.style.opacity = ''; root.classList.remove('is3d'); root.classList.add('no3d'); }

async function start() {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, .1, 60);
  camera.position.z = 15;
  scene.environment = studio(renderer);
  const key = new THREE.DirectionalLight('#fff', 1.1); key.position.set(-4, 5, 8); scene.add(key);

  const logo = new Image(); logo.src = 'images/logo-ersag.svg';
  await Promise.all([logo.decode(), document.fonts.load('800 100px "Sofia Sans Extra Condensed"', 'Çğıİşöü'), document.fonts.load('900 100px "Sofia Sans Extra Condensed"', 'Çğıİşöü')]);
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const bottles = PRODUCTS.map(p => { const b = makeBottle(drawLabel(p, logo), aniso); scene.add(b); return b; });

  // Kapsüller: şişe ağzından çıkıp ekibin halkasını oluşturur
  const COUNT = narrow.matches ? 240 : 460;
  const capsuleGeo = new THREE.LatheGeometry([
    ...arc(0, -.12, .075, -Q, 0, 6), v(.075, .02), v(.081, .021), v(.081, .12), ...arc(0, .12, .081, 0, Q, 6)
  ], 18);
  const caps = new THREE.InstancedMesh(capsuleGeo, new THREE.MeshPhysicalMaterial({ color: '#f3e6cf', roughness: .25, clearcoat: .8, envMapIntensity: .9 }), COUNT);
  caps.frustumCulled = false; scene.add(caps);
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const seeds = Array.from({ length: COUNT }, (_, i) => ({
    d: rnd() * .55, a: i / COUNT * Math.PI * 2 * 13.09, r: .9 + Math.pow(rnd(), 1.6) * .42, z: (rnd() - .5) * 2.6,
    sx: (rnd() - .5) * 5, sy: 2.5 + rnd() * 3, rx: rnd() * 6.3, rz: rnd() * 6.3, k: .75 + rnd() * .7
  }));

  let vw = 1, vh = 1, wide = true, tops = [], fit = [];
  const copies = [...document.querySelectorAll('.ch-prod .copy')], name = document.querySelector('.hero-name'), lede = foot.querySelector('p');
  function layout() {
    const w = canvas.parentElement.clientWidth, h = canvas.parentElement.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow.matches ? 1.75 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    vh = 2 * 15 * Math.tan(THREE.MathUtils.degToRad(13)); vw = vh * camera.aspect; wide = !narrow.matches;
    /* Dar ekranda şişe, yazıdan artan gerçek boşluğa sığdırılır: [merkez y, ölçek] */
    const px = vh / h, room = (top, bottom, max) => [(h / 2 - (top + bottom) / 2) * px, Math.min(max, (bottom - top) * px / 4.25)];
    const cs = getComputedStyle(name), fs = parseFloat(cs.fontSize), nameEnd = parseFloat(cs.paddingTop) + fs * 1.6;
    fit = copies.map(c => room(84, h - c.offsetHeight - 34, Math.min(.74, vw * .23)));
    fit.push(room(nameEnd - fs * .16, h - foot.offsetHeight + lede.offsetTop - 8, Math.min(.66, vw * .2)));
    const y0 = scrollY;
    tops = chapters.map(c => { const r = c.getBoundingClientRect(); return [r.top + y0, r.height]; });
  }
  const target = () => {
    const y = scrollY;
    let i = tops.length - 1; while (i && y < tops[i][0]) i--;
    return i + clamp((y - tops[i][0]) / tops[i][1]);
  };

  /* Anahtar kareler: [s, x, y, z, dönüş, yatıklık, ölçek] */
  const T = Math.PI * 2;
  function keys() {
    const X = wide ? vw * .235 : 0, P = i => wide ? [-vh * .045, 1.24] : fit[i];
    const [Y, S] = P(0), [Y1, S1] = P(1), [Y2, S2] = P(2);
    const hs = wide ? Math.min(1.24, (vw - 5) * .2) : fit[3][1], hy = wide ? -vh * .21 : fit[3][0], hx = wide ? hs * 1.72 : vw * .27, off = vh * 1.15;
    const flank = d => [[0, d * hx, hy - (wide ? .35 : .12) * hs, -1.6, -d * .3, -d * .13, hs * .94], [.2, d * hx, hy - (wide ? .35 : .12) * hs, -1.6, -d * .3, -d * .13, hs * .94], [.75, d * hx * 1.5, -off, -1, d * 1.6, -d * .5, hs]];
    return [
      [[0, 0, hy, 0, -.12, 0, hs], [.2, 0, hy, 0, -.12, 0, hs], [.95, X, Y, 0, T - .28, -.05, S], [1.16, X, Y, 0, T - .1, -.05, S], [1.5, X, Y, 0, T + Math.PI * .82, .04, S], [2, X, Y + off, 0, T * 2, .3, S]],
      [...flank(-1), [1.52, -X, Y1 - off, 0, -2.4, .3, S1], [1.98, -X, Y1, 0, .25, .05, S1], [2.16, -X, Y1, 0, .12, .05, S1], [2.5, -X, Y1, 0, -.5, .02, S1], [3, -X, Y1 + off, 0, -T, -.3, S1]],
      [...flank(1), [2.52, X, Y2 - off, 0, 2.6, -.3, S2], [2.98, X, Y2, 0, -.25, -.05, S2], [3.5, X, Y2, 0, .3, -.03, S2], [3.98, 0, -vh * .16, 0, T, 0, S2], [4.2, 0, -vh * .2, 0, T + .3, 0, S2], [4.42, 0, -off * 1.05, 0, T + 1.2, .1, S2]]
    ];
  }
  function pose(b, k, s, time, i) {
    let n = 0; while (n < k.length - 2 && s > k[n + 1][0]) n++;
    const a = k[n], c = k[n + 1], t = ramp(s, a[0], c[0]), m = j => mix(a[j], c[j], t);
    const float = Math.sin(time * .9 + i * 2.1);
    b.position.set(m(1), m(2) + float * .045, m(3));
    b.userData.spin.rotation.y = m(4) + float * .03;
    b.rotation.set(wide ? .07 : .05, 0, m(5) + float * .006);
    b.scale.setScalar(m(6));
    b.visible = Math.abs(b.position.y) < vh * 1.1;
  }

  /* Zemin: yeşil, beyaz, lacivert (styles.css ile aynı) */
  const BG = ['#366b65', '#ffffff', '#dfebe8', '#366b65', '#13235b'].map(c => new THREE.Color(c));
  const bg = new THREE.Color(), fg = new THREE.Color(), NAVY = new THREE.Color('#13235b'), WHITE = new THREE.Color('#ffffff');
  const o = new THREE.Object3D(), mouth = new THREE.Vector3();

  function render(s, time) {
    const K = keys();
    bottles.forEach((b, i) => pose(b, K[i], s, time, i));
    bg.copy(BG[0]);
    [[.4, .9], [1.55, 1.95], [2.55, 2.95], [3.62, 4.02]].forEach(([a, b], i) => bg.lerp(BG[i + 1], ramp(s, a, b)));
    /* Yazı rengi zemine göre lacivert <-> beyaz döner; geçişte iki bölüm aynı anda ekranda olabilir */
    const dark = 1 - ramp(bg.r * .2126 + bg.g * .7152 + bg.b * .0722, .2, .36);
    film.style.setProperty('--bg', '#' + bg.getHexString());
    film.style.setProperty('--fg', '#' + fg.copy(NAVY).lerp(WHITE, dark).getHexString());
    foot.style.opacity = 1 - ramp(s, .1, .3);           // şişe önünden geçerken yazıya binmesin
    net.style.setProperty('--in', ramp(s, 4.34, 4.46).toFixed(3));

    const hero = bottles[2], cap = hero.userData.cap, open = ramp(s, 3.97, 4.13);
    cap.position.set(open * .9, 3.37 + open * 2.6, open * .5);
    cap.rotation.set(open * .7, open * 9, -open * 1.1);

    const u = clamp((s - 4.05) / .4);
    caps.visible = u > 0;
    if (u > 0) {
      hero.updateMatrixWorld(true);
      mouth.set(0, 3.6, 0).applyMatrix4(hero.userData.spin.matrixWorld);
      const rx = wide ? vw * .42 : vw * .6, ry = vh * (wide ? .41 : .36), spin = time * .035 + (s - 4) * 1.2;
      seeds.forEach((q, i) => {
        const t = clamp((u - q.d * .8) / .55), e = 1 - Math.pow(1 - t, 3), a = q.a + spin, f = 1 - e;
        const ex = Math.cos(a) * rx * q.r, ey = Math.sin(a) * ry * q.r;
        o.position.set(f * f * mouth.x + 2 * f * e * (mouth.x + q.sx) + e * e * ex, f * f * mouth.y + 2 * f * e * (mouth.y + q.sy) + e * e * ey, e * q.z);
        o.rotation.set(q.rx + time * .25 * q.k + t * 5, 0, q.rz + t * 4 + time * .12);
        o.scale.setScalar(t > 0 ? Math.min(1, t * 8) * q.k * (wide ? 1.15 : .8) : 0);
        o.updateMatrix(); caps.setMatrixAt(i, o.matrix);
      });
      caps.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }

  layout();
  document.fonts.ready.then(layout);
  let s = target(), raf = 0, last = 0;
  render(s, 0);
  root.classList.add('is3d');

  function tick(now) {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    s += (target() - s) * (1 - Math.exp(-dt * 9));
    render(s, now / 1000);
  }
  new IntersectionObserver(([e]) => {              // sahne ekrandan çıkınca döngü durur
    cancelAnimationFrame(raf); raf = 0;
    if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }).observe(film);
  new ResizeObserver(layout).observe(film);
  addEventListener('resize', layout);
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); fallback(); });

  /* index.html#still: images/3b/ içindeki sabit görselleri üretmek için tek şişe karesi */
  if (location.hash === '#still') window.stillOf = (i, part) => {           // part: 'body' | 'cap' | boş (tamamı)
    cancelAnimationFrame(raf);
    renderer.setPixelRatio(1); renderer.setSize(700, 1200, false); camera.aspect = 7 / 12; camera.updateProjectionMatrix();
    caps.visible = false;
    bottles.forEach((b, n) => { b.visible = n === i; b.position.set(0, 0, 0); b.rotation.set(.07, 0, 0); b.scale.setScalar(1.6); b.userData.spin.rotation.y = -.12;
      b.userData.spin.children.forEach(c => { c.visible = !part || (c === b.userData.cap) === (part === 'cap'); }); });
    renderer.render(scene, camera);
    return canvas.toDataURL('image/webp', .9);
  };
}

if (matchMedia('(prefers-reduced-motion: reduce)').matches) fallback();
else start().catch(e => { console.warn('3B sahne açılamadı, sabit görseller gösteriliyor.', e); fallback(); });
