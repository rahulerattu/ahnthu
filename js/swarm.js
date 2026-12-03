// 2D particle swarm for the celebration: a galaxy, then a globe, then a swaying 3D heart
// whose colours and motion follow her mood.
const Swarm = (() => {
  let cvs, ctx, stage, raf = 0, W = 0, H = 0, dpr = 1, N = 0, NP = 0;
  let x, y, vx, vy, k, sz, bucket, gR, gA, gArm, lon, lat, land, hx, hy, hz, nx, ny, nz, inner, pt, au, av;
  let phase = 'galaxy', shade = 0, last = 0, swirl = 0, t0 = 0, timers = [], onPhase = null;
  const NB = 24;
  const pal = Array.from({ length: NB }, () => [255, 255, 255]);
  let palTarget = pal.map((c) => c.slice());
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  function grad(stops, n) {
    const cs = stops.map(hex), out = [];
    for (let i = 0; i < n; i++) {
      const f = n === 1 ? 0 : (i / (n - 1)) * (cs.length - 1), j = Math.min(Math.floor(f), cs.length - 2), r = f - j;
      out.push(cs[j].map((c, q) => c + (cs[j + 1][q] - c) * r));
    }
    return out;
  }
  const palettes = {
    galaxy: { main: ['#2b1460', '#b04fd8', '#ff8fc0', '#fff4fb'], feat: ['#3a6bff', '#9fd4ff'], blush: ['#ff5fa2', '#ffd1e6'], acc: ['#ffe9a8', '#ffffff'] },
    globe: { main: ['#0b1d4d', '#1f6fd6', '#7fd8ff'], feat: ['#1f6fd6', '#7fd8ff'], blush: ['#1d6b3a', '#7be08f'], acc: ['#ff3b8a', '#ffd1e6'] },
  };
  const defaults = {
    main: ['#5a1a6a', '#ff6fa5', '#fff1f7'], feat: ['#ff2d6f', '#ff9ec4'], blush: ['#ff4f8a', '#ffc2d9'], acc: ['#ffd36e', '#ffffff'],
    tilt: 0, sway: 2, swayHz: 0.15, bounce: 0, bounceHz: 1, shimmy: 0, shimmyHz: 1, pulse: 0, pulseHz: 1, jitter: 0,
    twinkle: 0, pivotTop: false, items: [],
  };
  let mood = { ...defaults };
  function setPalette(p) {
    palTarget = [...grad(p.main, 12), ...grad(p.feat, 4), ...grad(p.blush, 4), ...grad(p.acc, 4)];
  }

  // Land blobs [lon, lat, rLon, rLat] roughly sketching the continents.
  const blobs = [[20, 5, 22, 30], [15, 50, 18, 10], [90, 48, 45, 18], [105, 18, 10, 12], [78, 20, 10, 12], [45, 25, 12, 10],
    [-100, 45, 28, 18], [-90, 20, 10, 10], [-60, -15, 15, 22], [135, -25, 17, 10], [-40, 72, 15, 8], [140, 37, 4, 8]];
  const isLand = (lo, la) => la < -72 || blobs.some(([a, b, ra, rb]) => {
    let d = lo - a; d = ((d + 540) % 360) - 180;
    return (d / ra) ** 2 + ((la - b) / rb) ** 2 < 1;
  });

  // Taubin's heart surface (z up, y = depth): F < 0 inside.
  const heartF = (px, py, pz) => (px * px + 2.25 * py * py + pz * pz - 1) ** 3 - px * px * pz ** 3 - 0.045 * py * py * pz ** 3;
  function heartPoint() {
    const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u);
    const dx = s * Math.cos(a), dy = s * Math.sin(a), dz = u;
    let lo = 0, hi = 0.02;
    while (hi < 2 && heartF(dx * hi, dy * hi, dz * hi) < 0) { lo = hi; hi += 0.02; }
    for (let j = 0; j < 12; j++) { const m = (lo + hi) / 2; if (heartF(dx * m, dy * m, dz * m) < 0) lo = m; else hi = m; }
    const px = dx * lo, py = dy * lo, pz = dz * lo, e = 1e-3, f0 = heartF(px, py, pz);
    const gx = heartF(px + e, py, pz) - f0, gy = heartF(px, py + e, pz) - f0, gz = heartF(px, py, pz + e) - f0;
    const gl = Math.hypot(gx, gy, gz) || 1;
    return [px, py, pz, gx / gl, gy / gl, gz / gl];
  }

  const glyphCache = {};
  function sampleGlyph(g) {
    if (glyphCache[g]) return glyphCache[g];
    const S = 96, c = document.createElement('canvas');
    c.width = c.height = S;
    const g2 = c.getContext('2d', { willReadFrequently: true });
    g2.textAlign = 'center'; g2.textBaseline = 'middle';
    g2.font = `${/^[\w\s]+$/.test(g) ? '700 46px Pacifico, cursive' : '78px serif'}`;
    g2.fillStyle = '#fff';
    g2.fillText(g, S / 2, S / 2 + 4);
    const d = g2.getImageData(0, 0, S, S).data, pts = [];
    for (let yy = 0; yy < S; yy += 2) for (let xx = 0; xx < S; xx += 2) {
      const i = (yy * S + xx) * 4;
      if (d[i + 3] > 120) pts.push([xx / S - 0.5, yy / S - 0.5, (d[i] + d[i + 1] + d[i + 2]) / 765]);
    }
    return (glyphCache[g] = pts);
  }

  function setupAccessories() {
    const list = mood.items.flatMap((a) => sampleGlyph(a.g).map((p) => [a, p]));
    for (let i = NP; i < N; i++) {
      if (list.length) {
        const [a, p] = list[(Math.random() * list.length) | 0];
        au[i] = a.u + p[0] * a.s; av[i] = a.v + p[1] * a.s;
        pt[i] = 20 + Math.min(3, Math.floor(p[2] * 4));
      } else {
        au[i] = NaN; pt[i] = 20 + ((Math.random() * 4) | 0);
      }
    }
  }

  function resize() {
    if (!cvs) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cvs.width = Math.round(innerWidth * dpr);
    H = cvs.height = Math.round(innerHeight * dpr);
  }

  function setPhase(p) {
    phase = p; swirl = 1;
    if (p === 'heart') { setPalette(mood); setupAccessories(); } else setPalette(palettes[p]);
    if (onPhase) onPhase(p);
  }

  function frame() {
    raf = requestAnimationFrame(frame);
    const now = performance.now() / 1000, t = now - t0;
    const r = stage.getBoundingClientRect();
    const cx = (r.left + r.width / 2) * dpr, cy = (r.top + r.height / 2) * dpr;
    const dt = Math.min(0.25, now - (last || now)), ease = 1 - Math.exp(-dt * 2.5), steps = Math.max(1, Math.min(4, Math.round(dt * 60)));
    last = now;
    for (let b = 0; b < NB; b++) for (let q = 0; q < 3; q++) pal[b][q] += (palTarget[b][q] - pal[b][q]) * ease;
    swirl *= Math.pow(0.985, steps);
    const ph = Math.min(r.height, r.width) * dpr * 0.96, pw = ph, S = ph / 2.5;
    const m = mood, TAU = Math.PI * 2;
    const ang = (m.tilt + m.sway * Math.sin(t * m.swayHz * TAU)) * Math.PI / 180;
    const sc = 1 + m.pulse * Math.pow(Math.max(0, Math.sin(t * m.pulseHz * TAU)), 6) + 0.05 * Math.pow(Math.max(0, Math.sin(t * 1.1 * TAU)), 8);
    const oy = -m.bounce * Math.abs(Math.sin(t * m.bounceHz * Math.PI)) * ph;
    const ox = m.shimmy * Math.sin(t * m.shimmyHz * TAU) * pw;
    const ca = Math.cos(ang) * sc, sa = Math.sin(ang) * sc, pivY = m.pivotTop ? -ph * 0.5 : 0;
    const R = Math.min(W, H) * 0.44, G = Math.min(r.width, r.height) * dpr * 0.42, rot = t * 0.45, tl = 0.38;
    const yaw = 0.9 * Math.sin(t * 0.5), hc = Math.cos(yaw), hs = Math.sin(yaw), Lx = -0.45, Ly = -0.5, Lz = 0.74;
    for (let i = 0; i < N; i++) {
      let tx, ty;
      if (phase === 'galaxy') {
        const a = gArm[i] * TAU / 3 + gR[i] * 5.2 + gA[i] * (0.5 - gR[i] * 0.3) + t * (0.5 - gR[i] * 0.3);
        const gx = Math.cos(a) * gR[i] * R, gy = Math.sin(a) * gR[i] * R * 0.42;
        tx = cx + gx * 0.94 - gy * 0.34; ty = cy + gx * 0.34 + gy * 0.94;
        bucket[i] = gR[i] < 0.12 ? 20 + (i & 3) : i % 7 === 0 ? 12 + (i & 3) : Math.max(0, 11 - Math.floor(gR[i] * 11 + (i % 5)));
      } else if (phase === 'globe') {
        const L = lon[i] + rot, cl = Math.cos(lat[i]);
        const x0 = G * cl * Math.sin(L), y0 = -G * Math.sin(lat[i]), z0 = G * cl * Math.cos(L);
        const yy = y0 * Math.cos(tl) - z0 * Math.sin(tl), z = y0 * Math.sin(tl) + z0 * Math.cos(tl), depth = (z / G + 1) / 2;
        tx = cx + x0; ty = cy + yy;
        bucket[i] = land[i] === 2 ? 20 + Math.min(3, Math.floor(depth * 4)) : land[i] ? 16 + Math.min(3, Math.floor(depth * 4)) : Math.min(11, Math.floor(depth * 12));
      } else {
        let lx, ly;
        if (i < NP) {
          const X = hx[i] * hc - hy[i] * hs, Z = hx[i] * hs + hy[i] * hc, f = 3.5 / (3.5 - Z);
          lx = X * S * f; ly = (0.1 - hz[i]) * S * f - pivY;
          if (inner[i]) bucket[i] = 16 + (i & 3);
          else {
            const nX = nx[i] * hc - ny[i] * hs, nZ = nx[i] * hs + ny[i] * hc, diff = Math.max(0, nX * Lx - nz[i] * Ly + nZ * Lz);
            const lit = Math.min(1, 0.12 + 0.62 * diff + 0.26 * (Z + 1.2) / 2.4);
            bucket[i] = diff > 0.75 && i % 9 === 0 ? 12 + (i & 3) : Math.floor(lit * 11.99);
          }
        } else {
          let u, v;
          if (!isNaN(au[i])) { u = au[i]; v = av[i]; } else {
            const a = gA[i] * TAU + t * 0.3 * (gArm[i] - 1 || 1);
            u = 0.5 + Math.cos(a) * (0.62 + gR[i] * 0.12); v = 0.5 + Math.sin(a) * (0.5 + gR[i] * 0.06);
          }
          lx = (u - 0.5) * pw; ly = (v - 0.5) * ph - pivY;
          bucket[i] = pt[i];
        }
        tx = cx + ox + lx * ca - ly * sa; ty = cy + oy + pivY + lx * sa + ly * ca;
        if (m.jitter) { tx += (Math.random() - 0.5) * m.jitter * dpr; ty += (Math.random() - 0.5) * m.jitter * dpr; }
      }
      for (let st = 0; st < steps; st++) {
        vx[i] = (vx[i] + (tx - x[i]) * k[i] - (y[i] - cy) * swirl * 0.004) * 0.86;
        vy[i] = (vy[i] + (ty - y[i]) * k[i] + (x[i] - cx) * swirl * 0.004) * 0.86;
        x[i] += vx[i]; y[i] += vy[i];
      }
    }
    ctx.clearRect(0, 0, W, H);
    shade += ((phase === 'galaxy' ? 0.35 : 0.6) - shade) * 0.03;
    const rad = Math.max(ph * 0.62, r.width * dpr * 0.5), bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    bg.addColorStop(0, `rgba(12,4,24,${shade})`); bg.addColorStop(0.6, `rgba(12,4,24,${shade * 0.7})`); bg.addColorStop(1, 'rgba(12,4,24,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
    const tw = m.twinkle && phase === 'heart';
    ctx.globalCompositeOperation = 'lighter';
    for (let b = 0; b < NB; b++) {
      const c = pal[b];
      ctx.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        if (bucket[i] !== b) continue;
        let s = sz[i] * dpr;
        if (tw && (i % 7 === 0)) s *= 1 + Math.sin(t * 6 + i) * m.twinkle;
        s = Math.max(1, s);
        ctx.rect(x[i] - s / 2, y[i] - s / 2, s, s);
      }
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function start(canvas, stageEl, { onPhase: cb } = {}) {
    stop();
    cvs = canvas; stage = stageEl; onPhase = cb || null;
    ctx = cvs.getContext('2d');
    resize();
    NP = innerWidth < 600 ? 3600 : 5600;
    N = NP + (innerWidth < 600 ? 450 : 650);
    const F = () => new Float32Array(N);
    [x, y, vx, vy, k, sz, gR, gA, gArm, lon, lat, hx, hy, hz, nx, ny, nz, pt, au, av] = Array.from({ length: 20 }, F);
    bucket = new Uint8Array(N); land = new Uint8Array(N); inner = new Uint8Array(N);
    const r = stage.getBoundingClientRect();
    for (let i = 0; i < N; i++) {
      x[i] = (r.left + r.width / 2) * dpr + (Math.random() - 0.5) * 10;
      y[i] = (r.top + r.height / 2) * dpr + (Math.random() - 0.5) * 10;
      k[i] = 0.012 + Math.random() * 0.035;
      gArm[i] = i % 3; gR[i] = Math.random() < 0.15 ? Math.random() * 0.15 : Math.pow(Math.random(), 0.75); gA[i] = Math.random() - 0.5;
      lat[i] = Math.asin(2 * Math.random() - 1); lon[i] = Math.random() * Math.PI * 2;
      const lo = ((lon[i] * 180 / Math.PI + 180) % 360) - 180, la = lat[i] * 180 / Math.PI;
      land[i] = Math.hypot(lo - 106, la - 16) < 5 ? 2 : isLand(lo, la) ? 1 : 0;
      if (i < NP) {
        const [px, py, pz, gx, gy, gz] = heartPoint();
        const f = Math.random() < 0.15 ? Math.cbrt(Math.random()) * 0.9 : 1;
        hx[i] = px * f; hy[i] = py * f; hz[i] = pz * f; nx[i] = gx; ny[i] = gy; nz[i] = gz; inner[i] = f < 1 ? 1 : 0;
        sz[i] = 1.1 + Math.random() * 1.1;
      } else sz[i] = 1.4 + Math.random() * 1.6;
    }
    t0 = performance.now() / 1000; last = 0;
    setPhase('galaxy');
    timers.push(setTimeout(() => setPhase('globe'), 6000), setTimeout(() => setPhase('heart'), 12500));
    frame();
  }

  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    timers.forEach(clearTimeout); timers = [];
    if (ctx) ctx.clearRect(0, 0, W, H);
  }

  function setMood(params) {
    mood = { ...defaults, ...params };
    if (phase === 'heart' && raf) { setPalette(mood); setupAccessories(); swirl = 0.6; }
  }

  function burst() {
    for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, s = (4 + Math.random() * 22) * dpr; vx[i] += Math.cos(a) * s; vy[i] += Math.sin(a) * s; }
  }

  window.addEventListener('resize', resize);
  return { start, stop, setMood, burst, get phase() { return phase; } };
})();
