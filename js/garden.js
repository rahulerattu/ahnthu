// "Okiii" garden: plants grow from the ground, vines hang from the corners,
// flowers spread over the page and butterflies flutter around.
const Garden = (() => {
  let layer = null, timers = [], flights = [];
  const petals = ['#ff8fab', '#ff3b6b', '#ffd1e6', '#fff3b0', '#ffffff', '#d9b8ff', '#ffb36b'];
  const blooms = ['🌸', '🌷', '🌼', '🌺', '💮', '🌻', '🪻', '🌹'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));

  function flowerSVG(cx, cy, r, color, n) {
    let s = '';
    for (let i = 0; i < n; i++) s += `<ellipse cx="${cx}" cy="${cy - r * 0.55}" rx="${r * 0.38}" ry="${r * 0.6}" fill="${color}" transform="rotate(${(360 / n) * i} ${cx} ${cy})"/>`;
    return `<g class="g-bloom" style="transform-origin:${cx}px ${cy}px">${s}<circle cx="${cx}" cy="${cy}" r="${r * 0.28}" fill="#ffd43b"/></g>`;
  }

  function plant(leftPct, delay) {
    const h = rnd(150, 290), bend = rnd(-30, 30), top = 300 - h, n = 5 + ((Math.random() * 4) | 0);
    const d = `M50 300 Q${50 + bend} ${300 - h * 0.55} ${50 + bend * 0.4} ${top}`;
    let leaves = '';
    for (let j = 1; j <= 3; j++) {
      const f = j / 4.2, lx = 50 + bend * f * 0.9, ly = 300 - h * f, side = j % 2 ? 1 : -1;
      leaves += `<ellipse class="g-leaf" style="--d:${delay + 0.4 + f * 1.4}s;transform-origin:${lx}px ${ly}px" cx="${lx + side * 13}" cy="${ly - 4}" rx="14" ry="5.5" fill="#3fb26b" transform="rotate(${side * -30} ${lx} ${ly})"/>`;
    }
    const el = document.createElement('div');
    el.className = 'g-plant';
    el.style.left = leftPct + '%';
    el.style.setProperty('--d', delay + 's');
    el.style.setProperty('--sway', rnd(2.5, 4.5) + 's');
    el.innerHTML = `<svg viewBox="0 0 100 300" preserveAspectRatio="xMidYMax meet">
      <path class="g-stem" d="${d}" fill="none" stroke="#2f9e5a" stroke-width="4" stroke-linecap="round"/>${leaves}
      <g style="--d:${delay + 1.8}s">${flowerSVG(50 + bend * 0.4, top, rnd(16, 24), pick(petals), n)}</g></svg>`;
    layer.appendChild(el);
    const stem = el.querySelector('.g-stem'), len = stem.getTotalLength();
    stem.style.strokeDasharray = len;
    stem.style.strokeDashoffset = len;
  }

  function vine(side) {
    const el = document.createElement('div');
    el.className = `g-vine ${side}`;
    let flowers = '';
    for (let i = 1; i <= 6; i++) {
      const t = i / 7, vx = side === 'left' ? 10 + t * 150 + Math.sin(t * 9) * 20 : 190 - t * 150 - Math.sin(t * 9) * 20, vy = 10 + t * 160 + Math.cos(t * 7) * 18;
      flowers += `<g style="--d:${0.6 + t * 2}s">${flowerSVG(vx, vy, rnd(7, 11), pick(petals), 5)}</g>`;
    }
    const d = side === 'left' ? 'M0 0 C60 30 40 90 90 110 S150 150 170 190' : 'M200 0 C140 30 160 90 110 110 S50 150 30 190';
    el.innerHTML = `<svg viewBox="0 0 200 200"><path class="g-stem" d="${d}" fill="none" stroke="#2f9e5a" stroke-width="3" stroke-linecap="round" style="--d:.2s"/>${flowers}</svg>`;
    layer.appendChild(el);
    const stem = el.querySelector('.g-stem'), len = stem.getTotalLength();
    stem.style.strokeDasharray = len;
    stem.style.strokeDashoffset = len;
  }

  function sprinkle(count, spread = 2.5) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className = 'g-pop';
      el.textContent = pick(blooms);
      el.style.left = rnd(2, 96) + '%';
      el.style.top = rnd(4, 92) + '%';
      el.style.fontSize = rnd(16, 32) + 'px';
      el.style.setProperty('--d', rnd(0, spread) + 's');
      el.style.setProperty('--r', rnd(-40, 40) + 'deg');
      layer.appendChild(el);
    }
    const pops = layer.querySelectorAll('.g-pop');
    for (let i = 0; i < pops.length - 50; i++) pops[i].remove();
  }

  const butterflySVG = `<svg viewBox="0 0 60 50">
    <g class="wing l"><path d="M30 24 C18 2 2 4 4 18 C6 28 20 28 30 26Z" style="fill:var(--wa)"/><path d="M30 27 C20 30 8 38 14 46 C20 50 28 40 30 30Z" style="fill:var(--wb)"/></g>
    <g class="wing r"><path d="M30 24 C42 2 58 4 56 18 C54 28 40 28 30 26Z" style="fill:var(--wa)"/><path d="M30 27 C40 30 52 38 46 46 C40 50 32 40 30 30Z" style="fill:var(--wb)"/></g>
    <rect x="28.5" y="16" width="3" height="20" rx="1.5" fill="#3a2340"/><path d="M29 17 C26 10 24 8 22 7 M31 17 C34 10 36 8 38 7" stroke="#3a2340" stroke-width="1" fill="none"/></svg>`;
  function butterfly(i) {
    const b = document.createElement('div');
    b.className = 'g-butterfly';
    const own = i % 2 === 0;
    b.style.setProperty('--wa', own ? pick(['#ff8fab', '#a78bfa', '#7dd3fc', '#fcd34d']) : 'var(--wing-a)');
    b.style.setProperty('--wb', own ? pick(['#ffd1e6', '#fef3c7', '#c4b5fd', '#fbcfe8']) : 'var(--wing-b)');
    b.style.setProperty('--flap', rnd(0.18, 0.3) + 's');
    b.innerHTML = butterflySVG;
    layer.appendChild(b);
    let px = rnd(0, innerWidth), py = innerHeight + 40;
    if (typeof gsap === 'undefined') { b.style.left = rnd(5, 90) + '%'; b.style.top = rnd(5, 80) + '%'; return; }
    gsap.set(b, { x: px, y: py });
    const fly = () => {
      const nx = rnd(20, innerWidth - 60), ny = rnd(20, innerHeight - 80);
      const rot = Math.atan2(ny - py, nx - px) * 180 / Math.PI + 90;
      px = nx; py = ny;
      flights[i] = (gsap.to(b, { x: nx, y: ny, rotation: Math.max(-50, Math.min(50, ((rot + 540) % 360) - 180)), duration: rnd(2.5, 5), ease: 'sine.inOut', onComplete: fly }));
    };
    fly();
  }

  function start(el) {
    stop();
    layer = el;
    layer.innerHTML = '<div class="g-ground"></div>';
    const n = innerWidth < 600 ? 9 : 16;
    for (let i = 0; i < n; i++) plant((i + 0.5) * (100 / n) + rnd(-2, 2), 0.2 + Math.random() * 1.6);
    vine('left'); vine('right');
    later(() => sprinkle(innerWidth < 600 ? 12 : 22), 1500);
    later(() => sprinkle(innerWidth < 600 ? 8 : 14, 4), 4000);
    for (let i = 0; i < (innerWidth < 600 ? 6 : 10); i++) later(() => butterfly(i), 1800 + i * 450);
  }

  function stop() {
    timers.forEach(clearTimeout); timers = [];
    flights.forEach((t) => t && t.kill()); flights = [];
    if (layer) layer.innerHTML = '';
  }

  return { start, stop, sprinkle: (n) => layer && sprinkle(n, 1.2) };
})();
