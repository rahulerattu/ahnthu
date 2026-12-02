// 2D particle swarm for the celebration: a galaxy, then a globe, then an artistic
// stipple portrait of Ahn Thu (js/portrait-data.js), drawn as a soft grayscale photo whose pose follows her mood.
const Swarm = (() => {
  let cvs, ctx, stage, raf = 0, W = 0, H = 0, dpr = 1, N = 0, NP = 0;
  let x, y, vx, vy, k, sz, bucket, gR, gA, gArm, lon, lat, land, pu, pv, pt, pdark, cheek, au, av;
  let phase = 'galaxy', phaseT = 0, shade = 0, photo = 0, last = 0, oc = null, octx = null, oc2 = null, octx2 = null, swirl = 0, t0 = 0, timers = [], onPhase = null;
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
    tilt: 0, sway: 2, swayHz: 0.15, bounce: 0, bounceHz: 1, shimmy: 0, shimmyHz: 1, pulse: 0, pulseHz: 1, jitter: 0, smile: 0,
    rosy: false, twinkle: 0, pivotTop: false, items: [],
  };
  let mood = { ...defaults };
  const grayscale = { main: ['#b4b4b4', '#ffffff'], feat: ['#0e0e0e', '#4a4a4a'], blush: ['#c8c8c8', '#f2f2f2'] };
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

  function decode() {
    const s = atob(PORTRAIT.data), n = s.length / 3, order = [...Array(n).keys()];
    let seed = 7;
    for (let i = n - 1; i > 0; i--) { seed = (seed * 16807) % 2147483647; const j = seed % (i + 1); [order[i], order[j]] = [order[j], order[i]]; }
    return order.map((i) => {
      const t = s.charCodeAt(i * 3 + 2);
      return { u: s.charCodeAt(i * 3) / 256, v: s.charCodeAt(i * 3 + 1) / 256, dark: t < 128, tone: t < 128 ? t / 127 : (t - 128) / 127 };
    });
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
        au[i] = a.u + p[0] * a.s; av[i] = a.v + p[1] * a.s / PORTRAIT.aspect;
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
    phase = p; phaseT = performance.now() / 1000; swirl = 1;
    if (p === 'portrait') { setPalette({ ...mood, ...grayscale }); setupAccessories(); } else setPalette(palettes[p]);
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
    let ph = r.height * dpr * 0.96, pw = ph * PORTRAIT.aspect;
    if (pw > r.width * dpr * 0.96) { pw = r.width * dpr * 0.96; ph = pw / PORTRAIT.aspect; }
    const m = mood, TAU = Math.PI * 2;
    const ang = (m.tilt + m.sway * Math.sin(t * m.swayHz * TAU)) * Math.PI / 180;
    const sc = 1 + m.pulse * Math.pow(Math.max(0, Math.sin(t * m.pulseHz * TAU)), 6);
    const oy = -m.bounce * Math.abs(Math.sin(t * m.bounceHz * Math.PI)) * ph;
    const ox = m.shimmy * Math.sin(t * m.shimmyHz * TAU) * pw;
    const ca = Math.cos(ang) * sc, sa = Math.sin(ang) * sc, pivY = m.pivotTop ? -ph * 0.5 : 0;
    const [mu, mv, mw] = PORTRAIT.mouth;
    const R = Math.min(W, H) * 0.44, G = Math.min(r.width, r.height) * dpr * 0.42, rot = t * 0.45, tl = 0.38;
    for (let i = 0; i < N; i++) {
      let tx, ty;
      if (phase === 'galaxy') {
        const a = gArm[i] * TAU / 3 + gR[i] * 5.2 + gA[i] * (0.5 - gR[i] * 0.3) + t * (0.5 - gR[i] * 0.3);
        const gx = Math.cos(a) * gR[i] * R, gy = Math.sin(a) * gR[i] * R * 0.42;
        tx = cx + gx * 0.94 - gy * 0.34; ty = cy + gx * 0.34 + gy * 0.94;
        bucket[i] = gR[i] < 0.12 ? 20 + (i & 3) : pdark[i] ? 12 + (i & 3) : Math.max(0, 11 - Math.floor(gR[i] * 11 + (i % 5)));
      } else if (phase === 'globe') {
        const L = lon[i] + rot, cl = Math.cos(lat[i]);
        const x0 = G * cl * Math.sin(L), y0 = -G * Math.sin(lat[i]), z0 = G * cl * Math.cos(L);
        const yy = y0 * Math.cos(tl) - z0 * Math.sin(tl), z = y0 * Math.sin(tl) + z0 * Math.cos(tl), depth = (z / G + 1) / 2;
        tx = cx + x0; ty = cy + yy;
        bucket[i] = land[i] === 2 ? 20 + Math.min(3, Math.floor(depth * 4)) : land[i] ? 16 + Math.min(3, Math.floor(depth * 4)) : Math.min(11, Math.floor(depth * 12));
      } else {
        let u, v;
        if (i < NP) { u = pu[i]; v = pv[i]; } else if (!isNaN(au[i])) { u = au[i]; v = av[i]; } else {
          const a = gA[i] * TAU + t * 0.3 * (gArm[i] - 1 || 1);
          u = 0.5 + Math.cos(a) * (0.62 + gR[i] * 0.12); v = 0.5 + Math.sin(a) * (0.5 + gR[i] * 0.06);
        }
        if (i < NP && m.smile) {
          const du = (u - mu) / mw, dv = Math.abs(v - mv);
          if (Math.abs(du) < 1.1 && dv < 0.07) v -= m.smile * du * du * 0.02 * (1 - dv / 0.07);
        }
        const lx = (u - 0.5) * pw, ly = (v - 0.5) * ph - pivY;
        tx = cx + ox + lx * ca - ly * sa; ty = cy + oy + pivY + lx * sa + ly * ca;
        if (m.jitter) { tx += (Math.random() - 0.5) * m.jitter * dpr; ty += (Math.random() - 0.5) * m.jitter * dpr; }
        bucket[i] = i >= NP ? pt[i] : m.rosy && cheek[i] ? 16 + Math.floor(pt[i] * 3.99) : pdark[i] ? 12 + Math.floor(pt[i] * 3.99) : Math.floor(pt[i] * 11.99);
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
    const isPortrait = phase === 'portrait';
    photo = isPortrait ? Math.min(1, Math.max(0, (now - phaseT - 1.5) / 3)) : 0;
    const tw = m.twinkle && isPortrait, dot = pw * 0.004 * photo;
    const paint = (g, from, to, f, extra) => {
      for (let b = 0; b < NB; b++) {
        const c = pal[b];
        g.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
        g.beginPath();
        for (let i = from; i < to; i++) {
          if (bucket[i] !== b) continue;
          let s = sz[i] * dpr + extra * sz[i];
          if (tw && (i % 7 === 0)) s *= 1 + Math.sin(t * 6 + i) * m.twinkle;
          s = Math.max(1, s * f);
          g.rect(x[i] * f - s / 2, y[i] * f - s / 2, s, s);
        }
        g.fill();
      }
    };
    if (isPortrait) {
      // The face is drawn as a grayscale "print" on a low-res layer and scaled up, which softens
      // the dots into continuous tone without costly canvas blur filters.
      const f = 1 / dpr, ow = Math.ceil(W * f), oh = Math.ceil(H * f);
      if (!oc) {
        oc = document.createElement('canvas'); octx = oc.getContext('2d');
        oc2 = document.createElement('canvas'); octx2 = oc2.getContext('2d');
      }
      if (oc.width !== ow || oc.height !== oh) {
        oc.width = ow; oc.height = oh; oc2.width = Math.ceil(ow / 2); oc2.height = Math.ceil(oh / 2);
      } else { octx.clearRect(0, 0, ow, oh); octx2.clearRect(0, 0, oc2.width, oc2.height); }
      if (photo > 0.01) {
        octx.save();
        octx.translate((cx + ox) * f, (cy + oy + pivY) * f); octx.rotate(ang); octx.scale(sc * f, sc * f); octx.translate(0, -pivY);
        octx.fillStyle = '#8f8f8f';
        for (const [e, a] of [[0.99, 0.5], [0.965, 0.5], [0.94, 0.5], [0.915, 1]]) {
          octx.globalAlpha = photo * a;
          octx.fillRect(-pw * e / 2, -ph * e / 2, pw * e, ph * e);
        }
        octx.restore();
      }
      paint(octx, 0, NP, f, dot);
      octx2.imageSmoothingQuality = ctx.imageSmoothingQuality = 'high';
      octx2.drawImage(oc, 0, 0, oc2.width, oc2.height);
      ctx.drawImage(oc2, 0, 0, W, H);
      paint(ctx, NP, N, 1, 0);
    } else {
      ctx.globalCompositeOperation = 'lighter';
      paint(ctx, 0, N, 1, 0);
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function start(canvas, stageEl, { onPhase: cb } = {}) {
    stop();
    cvs = canvas; stage = stageEl; onPhase = cb || null;
    ctx = cvs.getContext('2d');
    resize();
    const pts = decode();
    NP = Math.min(pts.length, innerWidth < 600 ? 4200 : pts.length);
    N = NP + (innerWidth < 600 ? 450 : 650);
    const F = () => new Float32Array(N);
    [x, y, vx, vy, k, sz, gR, gA, gArm, lon, lat, pu, pv, pt, au, av] = Array.from({ length: 16 }, F);
    bucket = new Uint8Array(N); land = new Uint8Array(N); pdark = new Uint8Array(N); cheek = new Uint8Array(N);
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
        const p = pts[i];
        pu[i] = p.u; pv[i] = p.v; pt[i] = p.tone; pdark[i] = p.dark ? 1 : 0;
        cheek[i] = !p.dark && PORTRAIT.cheeks.some(([a, b]) => Math.hypot(p.u - a, (p.v - b) * 1.5) < 0.08) ? 1 : 0;
        sz[i] = 1.2 + Math.random() * 1.1;
      } else sz[i] = 1.4 + Math.random() * 1.6;
    }
    t0 = performance.now() / 1000; photo = 0; last = 0;
    setPhase('galaxy');
    timers.push(setTimeout(() => setPhase('globe'), 6000), setTimeout(() => setPhase('portrait'), 12500));
    frame();
  }

  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    timers.forEach(clearTimeout); timers = [];
    if (ctx) ctx.clearRect(0, 0, W, H);
  }

  function setMood(params) {
    mood = { ...defaults, ...params };
    if (phase === 'portrait' && raf) { setPalette({ ...mood, ...grayscale }); setupAccessories(); swirl = 0.6; }
  }

  function burst() {
    for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, s = (4 + Math.random() * 22) * dpr; vx[i] += Math.cos(a) * s; vy[i] += Math.sin(a) * s; }
  }

  window.addEventListener('resize', resize);
  return { start, stop, setMood, burst, get phase() { return phase; } };
})();
