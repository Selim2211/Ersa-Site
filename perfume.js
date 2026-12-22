/* "Aileye katıl" düğmesindeki ve penceresindeki 3B Ersağ Lilyum parfümü.
   Model kodla kurulur (cam gövde, sıvı, altın kapak, püskürtücü). Tek canvas vardır:
   pencere açılınca oraya taşınır, kapanınca düğmeye döner. Yedek: images/3b/lilyum.webp */
import * as THREE from 'three';

const join = document.querySelector('.join'), dialog = document.querySelector('.invite');
const spots = { button: join.querySelector('.pop'), dialog: dialog.querySelector('.pop') };
const VIEW = { button: { units: 4.57, base: .43 }, dialog: { units: 5.3, base: .62 } };   // görünen yükseklik ve taban payı
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, still = location.hash === '#still';
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = t => t * t * (3 - 2 * t);
const step = (t, a, b) => smooth(clamp((t - a) / (b - a)));

function outline(k) {                                   // k: 0 dış cam, 1 iç hazne
  const s = new THREE.Shape(), m = k ? .115 : 0, y0 = k ? .36 : 0, top = k ? 1.9 : 2, b = .62 - m, w = .84 - m, n = k ? .26 : .3;
  s.moveTo(-b + .1, y0);
  s.quadraticCurveTo(0, y0 - (k ? .07 : 0), b - .1, y0);
  s.quadraticCurveTo(b + .03, y0 + .01, b + .06, y0 + .16);
  s.bezierCurveTo(b + .12, y0 + .5, w, .9, w, 1.24);
  s.bezierCurveTo(w, 1.64, w - .24, top - .02, n, top);
  s.lineTo(-n, top);
  s.bezierCurveTo(-w + .24, top - .02, -w, 1.64, -w, 1.24);
  s.bezierCurveTo(-w, .9, -b - .12, y0 + .5, -b - .06, y0 + .16);
  s.quadraticCurveTo(-b - .03, y0 + .01, -b + .1, y0);
  return s;
}
const solid = (k, depth, bevel) => {
  const g = new THREE.ExtrudeGeometry(outline(k), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .7, bevelOffset: -bevel * .7, bevelSegments: 12, curveSegments: 40 });
  g.translate(0, 0, -depth / 2);
  return g;
};
const lathe = p => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 72);

function studio(renderer, metal) {
  const s = new THREE.Scene(); s.background = new THREE.Color('#8f9ba3');
  const box = (w, h, x, y, z, i, c = '#ffffff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(2.2, 10, -7, 1, 5, 6); box(1.1, 9, 7, 1, 4, 5); box(8, 3, 0, 9, 2, 4); box(10, 4, 0, -7, 3, .5, '#7fb8ad'); box(1.4, 8, -2.5, 0, -8, 3); box(3, 10, 6, 0, -5, .12); box(2, 8, 2.4, 0, 9, .15);
  if (metal) { box(5, 12, -4.5, 1, 9, 2.6, '#fff1d6'); box(2.4, 12, 3.6, 1, 9, 1.7, '#ffe9c4'); box(.7, 12, .4, 0, 9.5, .1); }   // altın için geniş ışık, ince koyu çizgi
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}

async function start() {
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(18, 1, .1, 80);
  scene.environment = studio(renderer);
  const key = new THREE.DirectionalLight('#fff', 1.2); key.position.set(-3, 5, 7); scene.add(key);
  const tag = await new THREE.TextureLoader().loadAsync('images/3b/lilyum-etiket.webp');
  tag.colorSpace = THREE.SRGBColorSpace; tag.anisotropy = 8;

  const pivot = new THREE.Group(), spin = new THREE.Group(); scene.add(pivot); pivot.add(spin);
  const P = o => new THREE.MeshPhysicalMaterial(o), add = (g, m, order) => { const x = new THREE.Mesh(g, m); x.renderOrder = order || 0; spin.add(x); return x; };
  const shell = solid(0, .34, .2), tank = solid(1, .22, .13);
  /* Cam: arka yüz koyu turkuaz kenarları, iç hazne açık sıvıyı, ön yüz yalnız yansımaları verir */
  add(shell, P({ color: '#0f7d74', roughness: .12, side: THREE.BackSide, envMapIntensity: .7 }), 0);
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#5fc4b4'); gr.addColorStop(.16, '#8ad9cb'); gr.addColorStop(.24, '#5fc3b4'); gr.addColorStop(.7, '#86d5cc'); gr.addColorStop(1, '#a9e3e0'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
  const juice = new THREE.CanvasTexture(c); juice.colorSpace = THREE.SRGBColorSpace;
  const pos = tank.attributes.position, uv = tank.attributes.uv; for (let i = 0; i < pos.count; i++) uv.setXY(i, .5, clamp((pos.getY(i) - .3) / 1.6));
  add(tank, P({ map: juice, roughness: .22, envMapIntensity: .55, clearcoat: .6 }), 1);
  add(shell, P({ color: '#8fe0d4', transparent: true, opacity: .16, roughness: .05, depthWrite: false }), 2);
  const shine = P({ color: '#000000', roughness: .04, clearcoat: 1, clearcoatRoughness: .02, ior: 1.6, envMapIntensity: .75, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  add(shell, shine, 4);
  const label = add(new THREE.PlaneGeometry(.98, .98), new THREE.MeshBasicMaterial({ map: tag, transparent: true, depthWrite: false, toneMapped: false }), 3); label.position.set(0, 1.0, .385);

  const gold = new THREE.MeshStandardMaterial({ color: '#f3bd62', metalness: 1, roughness: .17, envMap: studio(renderer, true) });
  const collar = add(lathe([[0, 2], [.29, 2], [.3, 2.015], [.3, 2.13], [.28, 2.15], [0, 2.15]]), gold); collar.scale.z = .8;
  const pump = new THREE.Group(); spin.add(pump);
  const stem = new THREE.Mesh(lathe([[0, 2.12], [.07, 2.12], [.07, 2.24], [.15, 2.25], [.155, 2.42], [.13, 2.45], [0, 2.45]]), gold), nozzle = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .03, 20).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1d2433', roughness: .4 })); nozzle.position.set(-.155, 2.34, 0); pump.add(stem, nozzle);
  const cap = new THREE.Group(); spin.add(cap);
  const lid = new THREE.Mesh(lathe([[.2, 2.145], [.245, 2.145], [.255, 2.17], [.33, 2.4], [.43, 2.66], [.445, 2.685], [.435, 2.71], [.3, 2.77], [.14, 2.8], [0, 2.81]]), gold); lid.scale.z = .8; lid.position.y = -2.15; cap.add(lid);

  /* Parfüm bulutu: yumuşak, büyüyüp dağılan damlacıklar */
  const pc = document.createElement('canvas'); pc.width = pc.height = 64; const pg = pc.getContext('2d'), rg = pg.createRadialGradient(32, 32, 0, 32, 32, 32);
  rg.addColorStop(0, 'rgba(255,255,255,.9)'); rg.addColorStop(.35, 'rgba(255,255,255,.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); pg.fillStyle = rg; pg.fillRect(0, 0, 64, 64);
  const puff = new THREE.CanvasTexture(pc), mist = Array.from({ length: 46 }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: '#74cbbd', transparent: true, depthWrite: false, toneMapped: false })); s.visible = false; s.renderOrder = 6; pivot.add(s);
    return { s, life: 9, v: new THREE.Vector3(), big: 0 };
  });
  const from = new THREE.Vector3();
  function spray() {
    nozzle.getWorldPosition(from); pivot.worldToLocal(from);
    mist.forEach((m, i) => { m.life = -i * .009; m.s.position.copy(from); m.fine = i % 3 === 0; m.big = m.fine ? .05 : .2 + Math.random() * .3;
      const a = (Math.random() - .5) * .75, sp = 1.5 + Math.random() * 2; m.v.set(-Math.cos(a) * sp, Math.sin(a) * sp + .35, (Math.random() - .5) * .8); });
  }

  let mode = 'button', play = false, clock = 0, sprays = 0, raf = 0, last = 0, w = 1, h = 1, tilt = 0;
  function place(next) {
    mode = next; const el = spots[mode]; el.append(canvas); w = el.clientWidth; h = el.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(2.5, Math.max(devicePixelRatio, 1.5))); renderer.setSize(w, h, false);
    const v = VIEW[mode], cy = v.units / 2 - v.base; cam.aspect = w / h;
    cam.position.set(0, cy + .75, v.units / 2 / Math.tan(THREE.MathUtils.degToRad(9))); cam.lookAt(0, cy, 0); cam.updateProjectionMatrix();
  }
  /* Tek zaman çizelgesi: dön, kapağı kaldır, sık; düğmede fare ayrılınca geri sarar */
  function pose(t, dt) {
    const big = mode === 'dialog', open = step(t, .55, 1.05), turn = step(t, 0, 1.15);
    spin.rotation.y = turn * Math.PI * 2 + (big ? (.1 + Math.sin(t * .8) * .17) * step(t, 1.3, 2.2) : 0) - .22;
    tilt += ((big ? .1 : .06) * step(t, .3, 1) - tilt) * Math.min(1, dt * 7 || 1);
    pivot.rotation.z = tilt; pivot.position.y = big ? Math.sin(t * 1.3) * .03 : 0;
    cap.position.set(open * (big ? .85 : .62), 2.15 + open * (big ? .5 : .2), 0); cap.rotation.z = -open * .62;
    const beat = big ? (t - 1.35) % 4.2 : t - 1.2, press = beat > 0 && beat < .34 ? Math.sin(beat / .34 * Math.PI) : 0;
    pump.position.y = -press * .07;
    const due = t < (big ? 1.42 : 1.27) ? 0 : big ? 1 + Math.floor((t - 1.42) / 4.2) : 1;
    if (due > sprays) { sprays = due; spin.updateMatrixWorld(true); spray(); }
    mist.forEach(m => {
      m.life += dt; const L = m.fine ? .7 : 1.25, q = m.life / L; m.s.visible = q > 0 && q < 1; if (!m.s.visible) return;
      m.v.multiplyScalar(Math.exp(-dt * 2.6)); m.s.position.addScaledVector(m.v, dt);
      m.s.scale.setScalar(m.fine ? m.big : m.big * (.35 + 1.5 * q)); m.s.material.opacity = (m.fine ? .95 : .6) * Math.min(1, q * 9) * (1 - q);
    });
  }
  const draw = () => renderer.render(scene, cam);
  function tick(now) {
    raf = requestAnimationFrame(tick); const dt = Math.min(.033, (now - last) / 1000); last = now;
    clock = play ? clock + dt : Math.max(0, Math.min(clock, 1.15) - dt * 1.5);
    pose(clock, dt); draw();
    if (!play && clock === 0 && !mist.some(m => m.s.visible)) { cancelAnimationFrame(raf); raf = 0; sprays = 0; }
  }
  const run = on => { play = on; if (on && clock === 0) sprays = 0; if (!raf && !calm) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  place('button'); pose(0, 1); draw(); spots.button.classList.add('live');
  if (still) window.perfumeStill = () => { renderer.setPixelRatio(1); renderer.setSize(420, 640, false); cam.aspect = 420 / 640; cam.position.set(0, 2.15, 10); cam.lookAt(0, 1.42, 0); cam.updateProjectionMatrix(); pose(0, 1); draw(); return canvas.toDataURL('image/webp', .92); };

  join.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && mode === 'button') run(true); });
  join.addEventListener('pointerleave', () => { if (mode === 'button') run(false); });
  join.addEventListener('focus', () => { if (mode === 'button' && join.matches(':focus-visible')) run(true); });
  join.addEventListener('blur', () => { if (mode === 'button') run(false); });
  new MutationObserver(() => {
    clock = 0; sprays = 0; mist.forEach(m => { m.life = 9; m.s.visible = false; });
    if (dialog.open) { spots.button.classList.remove('live'); place('dialog'); spots.dialog.classList.add('live'); pose(0, 1); draw(); run(true); }
    else { play = false; cancelAnimationFrame(raf); raf = 0; spots.dialog.classList.remove('live'); place('button'); spots.button.classList.add('live'); pose(0, 1); draw(); }
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  addEventListener('resize', () => { place(mode); draw(); });
  document.addEventListener('visibilitychange', () => { last = performance.now(); });
}
const go = () => start().catch(e => console.warn('3B parfüm açılamadı, sabit görsel gösteriliyor.', e));
if (document.readyState === 'complete') go(); else addEventListener('load', go);
