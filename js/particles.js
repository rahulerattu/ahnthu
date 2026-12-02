// 3D particle swarm (three.js) that converges into Ahn Thu's photo (assets/ahnthu.jpg) inside a heart,
// or into a heart + her name if the photo is missing / can't be read (e.g. opened via file://).
const Particles = (() => {
  let renderer, scene, camera, points, geo, raf;
  let starts, targets, current, delays, count = 0, t0 = 0, mouseX = 0, mouseY = 0, startGen = 0;
  const DURATION = 4.2;

  function heartPath(ctx, cx, cy, s) {
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      ctx[i ? 'lineTo' : 'moveTo'](cx + x * s, cy - y * s);
    }
    ctx.closePath();
  }

  function sampleImage(img) {
    const S = 150, c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d');
    heartPath(ctx, S / 2, S / 2 - 4, S / 36);
    ctx.clip();
    const r = Math.max(S / img.width, S / img.height);
    const w = img.width * r, h = img.height * r;
    ctx.drawImage(img, (S - w) / 2, (S - h) / 2.6, w, h);
    const data = ctx.getImageData(0, 0, S, S).data; // throws if canvas is tainted
    const pts = [], cols = [];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4;
      if (data[i + 3] < 200) continue;
      const lum = (data[i] + data[i + 1] + data[i + 2]) / 765;
      pts.push((x - S / 2) * 0.4, -(y - S / 2) * 0.4 - 10, (lum - 0.5) * 6);
      cols.push(data[i] / 255, data[i + 1] / 255, data[i + 2] / 255);
    }
    return { pts, cols, additive: false };
  }

  function sampleFallback() {
    const W = 320, H = 260, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#fff';
    heartPath(ctx, W / 2, 95, 5.2);
    ctx.fill();
    ctx.font = '700 46px Pacifico, cursive';
    ctx.textAlign = 'center';
    ctx.fillText('Ahn Thu', W / 2, 240);
    const data = ctx.getImageData(0, 0, W, H).data;
    const pts = [], cols = [];
    const palette = [[1, .56, .67], [1, .23, .42], [1, .85, .9], [.9, .7, 1], [1, .8, .3]];
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
      if (data[(y * W + x) * 4 + 3] < 128) continue;
      pts.push((x - W / 2) * 0.2, -(y - H / 2) * 0.2 - 10, (Math.random() - 0.5) * 4);
      const p = palette[(Math.random() * palette.length) | 0];
      cols.push(p[0], p[1], p[2]);
    }
    return { pts, cols, additive: true };
  }

  function loadTargets() {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { try { resolve(sampleImage(img)); } catch (e) { resolve(sampleFallback()); } };
      img.onerror = () => resolve(sampleFallback());
      img.src = 'assets/ahnthu.jpg';
    });
  }

  function dotTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.5, 'rgba(255,255,255,.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function scatter(fromCurrent) {
    for (let i = 0; i < count; i++) {
      const th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1), r = 120 + Math.random() * 180;
      const bx = fromCurrent ? current[i * 3] : 0, by = fromCurrent ? current[i * 3 + 1] : 0, bz = fromCurrent ? current[i * 3 + 2] : 0;
      const k = fromCurrent ? 0.35 : 1;
      starts[i * 3] = bx + r * Math.sin(ph) * Math.cos(th) * k;
      starts[i * 3 + 1] = by + r * Math.sin(ph) * Math.sin(th) * k;
      starts[i * 3 + 2] = bz + r * Math.cos(ph) * k;
      delays[i] = Math.random() * 0.35;
    }
    t0 = performance.now() / 1000;
  }

  const ease = (x) => 1 - Math.pow(1 - x, 3);

  function frame() {
    raf = requestAnimationFrame(frame);
    const now = performance.now() / 1000, t = now - t0;
    const pos = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const p = Math.min(Math.max((t / DURATION - delays[i]) / (1 - delays[i] * 0.6), 0), 1);
      const e = ease(p), inv = 1 - e, ix = i * 3;
      const swirl = inv * inv * 40, ang = now * 1.5 + i * 0.01;
      pos[ix] = starts[ix] * inv + targets[ix] * e + Math.cos(ang) * swirl;
      pos[ix + 1] = starts[ix + 1] * inv + targets[ix + 1] * e + Math.sin(ang) * swirl;
      pos[ix + 2] = starts[ix + 2] * inv + targets[ix + 2] * e + Math.sin(now * 2 + targets[ix] * 0.08) * 0.8 * e;
    }
    current = pos;
    geo.attributes.position.needsUpdate = true;
    points.rotation.y += (mouseX * 0.35 - points.rotation.y) * 0.05;
    points.rotation.x += (mouseY * 0.2 - points.rotation.x) * 0.05;
    renderer.render(scene, camera);
  }

  function resize() {
    if (!renderer) return;
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep the shape fully visible on narrow (portrait) screens
    camera.position.z = w / h < 0.8 ? 100 / (w / h) * 0.75 : 100;
    camera.updateProjectionMatrix();
  }

  async function start(canvas) {
    if (typeof THREE === 'undefined') return;
    stop();
    const gen = startGen;
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(60, 1, 0.1, 2000);
    resize();

    const { pts, cols, additive } = await loadTargets();
    if (gen !== startGen) return;
    count = pts.length / 3;
    targets = new Float32Array(pts);
    starts = new Float32Array(pts.length);
    delays = new Float32Array(count);
    current = new Float32Array(pts.length);
    scatter(false);

    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(starts), 3));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cols), 3));
    const mat = new THREE.PointsMaterial({
      size: additive ? 1.5 : 1.25, map: dotTexture(), vertexColors: true, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    points = new THREE.Points(geo, mat);
    scene.add(points);
    frame();
  }

  function stop() {
    startGen++;
    cancelAnimationFrame(raf);
    if (geo) geo.dispose();
    if (renderer) renderer.dispose();
    renderer = null;
  }

  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  return { start, stop, burst: () => count && scatter(true) };
})();
