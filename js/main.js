(() => {
  const $ = (s) => document.querySelector(s);
  const hasGSAP = typeof gsap !== 'undefined';
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pageEnter = {};

  /* ---------------- Background floaters ---------------- */
  const bg = $('#bg-layer');
  const floaterSets = {
    cute: ['💗', '🌸', '💕', '🎀', '✨', '🍜', '💖', '🎹', '🌷', '👑'],
    space: ['⭐', '✨', '🛸', '🌟', '💫'],
    party: ['💖', '🎉', '💕', '🎊', '🌸', '😻', '💗', '✨'],
  };
  let floaterMode = 'cute';
  function spawnFloater() {
    const set = floaterSets[floaterMode];
    const el = document.createElement('span');
    el.className = 'floater';
    el.textContent = set[(Math.random() * set.length) | 0];
    el.style.left = Math.random() * 100 + 'vw';
    el.style.fontSize = 14 + Math.random() * 22 + 'px';
    el.style.setProperty('--drift', (Math.random() - 0.5) * 120 + 'px');
    el.style.animationDuration = 7 + Math.random() * 7 + 's';
    bg.appendChild(el);
    setTimeout(() => el.remove(), 15000);
  }
  setInterval(spawnFloater, 550);
  for (let i = 0; i < 8; i++) setTimeout(spawnFloater, i * 150);

  /* ---------------- Page navigation ---------------- */
  let currentPage = $('#page-landing');
  const pageLeave = {};
  const history = [];
  const noBackPages = ['page-landing', 'page-loading', 'page-question', 'page-yes'];
  const backBtn = $('#back-btn');
  let navigating = false;
  async function go(id, { back = false } = {}) {
    if (navigating || id === currentPage.id) return;
    navigating = true;
    const next = document.getElementById(id);
    if (!back && currentPage.id !== 'page-loading') history.push(currentPage.id);
    (pageLeave[currentPage.id] || (() => {}))();
    if (hasGSAP) await gsap.to(currentPage, { opacity: 0, scale: 0.94, duration: 0.45, ease: 'power2.in' });
    currentPage.classList.remove('active');
    currentPage.style.opacity = '';
    currentPage.style.transform = '';
    next.classList.add('active');
    next.scrollTop = 0;
    Music.sfx('whoosh');
    currentPage = next;
    floaterMode = next.classList.contains('dark') ? 'space' : id === 'page-yes' ? 'party' : 'cute';
    if (hasGSAP) gsap.fromTo(next, { opacity: 0, scale: 1.06 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.6)', clearProps: 'transform,opacity' });
    backBtn.classList.toggle('hidden', noBackPages.includes(id));
    navigating = false;
    (pageEnter[id] || (() => {}))();
  }
  backBtn.addEventListener('click', () => {
    if (history.length) go(history.pop(), { back: true });
  });

  async function typeText(el, text, speed = 28) {
    const token = (el._typeToken = {});
    el.textContent = '';
    for (const ch of text) {
      if (el._typeToken !== token) return false;
      el.textContent += ch;
      await sleep(ch === '\n' ? speed * 6 : speed);
    }
    return el._typeToken === token;
  }

  /* ---------------- Page 1: Landing ---------------- */
  if (hasGSAP) {
    gsap.from('.title-name', { y: -80, opacity: 0, duration: 1.1, ease: 'bounce.out' });
    gsap.from('.heart-btn', { scale: 0, duration: 1, delay: 0.4, ease: 'elastic.out(1, .5)' });
    gsap.from('.kitty-corner', { scale: 0, rotate: 180, duration: 1, delay: 0.7, stagger: 0.2, ease: 'back.out(2)' });
  }
  pageEnter['page-landing'] = () => {
    $('.heart-lock').textContent = '🔒';
    if (hasGSAP) gsap.fromTo('#heart-btn', { scale: 0, opacity: 1 }, { scale: 1, duration: 0.8, ease: 'elastic.out(1, .5)', clearProps: 'transform' });
  };
  $('#heart-btn').addEventListener('click', () => {
    Music.unlock();
    Music.sfx('unlock');
    $('.heart-lock').textContent = '🔓';
    if (hasGSAP) gsap.to('#heart-btn', { scale: 1.6, opacity: 0, duration: 0.6, ease: 'power2.in', onComplete: () => go('page-loading') });
    else go('page-loading');
  });

  /* ---------------- Page 2: Cuteness loading ---------------- */
  const loadingMsgs = [
    [0, 'Initializing heart.exe ...'],
    [12, 'Downloading Pho recipes 🍜 ...'],
    [24, 'Calibrating perfect smile 😊 ...'],
    [36, 'Ironing Hello Kitty pajama 🎀 ...'],
    [48, 'Tuning the piano 🎹 ...'],
    [60, 'Scanning for divine cuteness... goddess detected 👑 ...'],
    [72, 'Counting every "kkk" 😆 ...'],
    [86, 'Almost there... Okiiii? 🥺'],
    [100, '100%?! Wait... it keeps going!! 😳'],
    [160, 'Beauty levels exceeding safety limits!! 🚨'],
    [260, 'Andromeda satellites are detecting this... 🛸'],
    [400, 'Rahul\'s heart can\'t take it anymore 💓💓💓'],
    [600, 'Pho bowls are levitating 🍜🍜 ...'],
    [800, 'Sushi is blushing 🍣 ... flowers are blooming everywhere 🌸'],
    [1000, '"kkk" detected in every galaxy 😆🌌'],
    [1400, 'CRITICAL CUTENESS!! Hold on tight!!! 💥'],
  ];
  pageEnter['page-loading'] = () => {
    const bar = $('#progress-bar'), num = $('#progress-num'), msg = $('#loading-msg'), wrap = $('.progress-wrap');
    const state = { v: 0 };
    let shownMsg = -1;
    $('#overflow-warning').classList.add('hidden');
    num.style.color = ''; num.style.transform = '';
    const update = () => {
      const v = Math.round(state.v);
      num.textContent = v + '%';
      bar.style.width = Math.min(v, 100) + '%';
      if (v > 100) {
        const room = Math.max(0, (innerWidth - wrap.getBoundingClientRect().right - 24) / wrap.offsetWidth * 100);
        bar.style.width = Math.min(100 + (v - 100) * 0.12, 100 + Math.min(18, room)) + '%';
        wrap.classList.add('shake');
        num.style.color = v > 250 ? '#e0002f' : '';
        num.style.transform = `scale(${1 + Math.min((v - 100) / 600, 0.6)})`;
      }
      const idx = loadingMsgs.filter(([at]) => v >= at).length - 1;
      if (idx !== shownMsg) { shownMsg = idx; msg.textContent = loadingMsgs[idx][1]; if (v > 100) Music.beep(660 + idx * 40, 0.08); }
    };
    const done = async () => {
      if (hasGSAP) await gsap.to(num, { scale: 2.2, duration: 0.5, ease: 'power2.in' });
      num.textContent = '∞%';
      num.style.color = '#e0002f';
      msg.textContent = 'CUTENESS = INFINITY 💥💖';
      await cutenessBlast();
      $('#overflow-warning').classList.remove('hidden');
      if (hasGSAP) gsap.from('#overflow-warning', { scale: 0, duration: 0.6, ease: 'elastic.out(1, .4)' });
      await sleep(2600);
      go('page-activities');
    };
    if (hasGSAP) {
      gsap.timeline({ onComplete: done })
        .to(state, { v: 100, duration: 5, ease: 'power1.inOut', onUpdate: update })
        .to(state, { v: 520, duration: 3.2, ease: 'power2.in', onUpdate: update })
        .to(state, { v: 1600, duration: 3.6, ease: 'power3.in', onUpdate: update });
    } else {
      const id = setInterval(() => { state.v += 8; update(); if (state.v >= 1600) { clearInterval(id); done(); } }, 40);
    }
  };

  const blastItems = ['🌸', '🌷', '🌺', '🌼', '💐', '🍜', '🍜', '🍣', '🍣', '🍱', '💗', '💖', '💕', '💞', '❤️', '🎀', '✨', '👑', '🥢', 'kkk', 'kkk', 'kkk'];
  function cutenessBlast() {
    return new Promise((resolve) => {
      const layer = document.createElement('div');
      layer.className = 'blast-layer';
      document.body.appendChild(layer);
      const flash = document.createElement('div');
      flash.className = 'blast-flash';
      layer.appendChild(flash);
      const ring = document.createElement('div');
      ring.className = 'blast-ring';
      layer.appendChild(ring);
      $('.progress-wrap').classList.remove('shake');
      document.body.classList.add('blast-quake');
      setTimeout(() => document.body.classList.remove('blast-quake'), 900);
      [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => Music.beep(f, 0.18, 'sine', 0.07), i * 70));

      const W = innerWidth, H = innerHeight;
      const cx = W / 2, cy = H * 0.45;
      const parts = [];
      const make = (delay, power) => {
        const el = document.createElement('span');
        const item = blastItems[(Math.random() * blastItems.length) | 0];
        el.className = 'blast-item' + (item === 'kkk' ? ' kkk' : '');
        el.textContent = item;
        const size = item === 'kkk' ? 18 + Math.random() * 16 : 22 + Math.random() * 30;
        el.style.fontSize = size + 'px';
        layer.appendChild(el);
        const a = Math.random() * Math.PI * 2;
        const sp = power * (0.5 + Math.random() * 0.8);
        parts.push({ el, x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - power * 0.35, r: Math.random() * 360, vr: (Math.random() - 0.5) * 18, size, born: performance.now() + delay, s: 0 });
      };
      const n = Math.min(160, Math.round((W * H) / 7000));
      for (let i = 0; i < n; i++) make(0, 22);
      for (let i = 0; i < n * 0.5; i++) make(700, 16);
      for (let i = 0; i < n * 0.4; i++) make(1400, 12);
      if (typeof confetti === 'function') {
        confetti({ particleCount: 160, spread: 360, startVelocity: 45, origin: { x: 0.5, y: 0.45 }, colors: ['#ff3b6b', '#ff8fab', '#ffd6e7', '#ffd700', '#c77dff'] });
        setTimeout(() => confetti({ particleCount: 90, spread: 140, origin: { x: 0.5, y: 0.5 } }), 700);
      }

      const floor = H - 6;
      let last = performance.now();
      const start = last;
      let finished = false;
      const tick = (now) => {
        const dt = Math.min((now - last) / 16.67, 3);
        last = now;
        const t = now - start;
        for (const p of parts) {
          if (now < p.born) continue;
          if (p.s < 1) p.s = Math.min(1, p.s + 0.12 * dt);
          const settle = t > 2600;
          p.vy += (settle ? 0.32 : 0.22) * dt;
          const drag = settle ? 0.965 : 0.985;
          p.vx *= Math.pow(drag, dt); p.vy *= Math.pow(0.995, dt); p.vr *= Math.pow(drag, dt);
          p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
          const half = p.size / 2;
          if (p.x < half) { p.x = half; p.vx = Math.abs(p.vx) * 0.6; }
          if (p.x > W - half) { p.x = W - half; p.vx = -Math.abs(p.vx) * 0.6; }
          if (p.y > floor - half) {
            p.y = floor - half;
            p.vy = Math.abs(p.vy) > 1.5 ? -Math.abs(p.vy) * 0.45 : 0;
            p.vx *= 0.8; p.vr *= 0.7;
          }
          p.el.style.transform = `translate(${p.x - half}px, ${p.y - half}px) rotate(${p.r}deg) scale(${p.s})`;
        }
        if (t > 7600 && !finished) {
          finished = true;
          layer.classList.add('fade');
          setTimeout(() => layer.remove(), 1800);
          resolve();
        }
        if (layer.isConnected) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ---------------- Page 3: Activities ---------------- */
  const activities = [
    ['🌙', 'Moonlight walks', 'Holding hands under the moon. You talk, I listen… and secretly stare at you 🥺'],
    ['🍜', 'Pho night', 'Rahul\'s secret-recipe Pho for his favourite Pho. Extra herbs for you, extra love from me 💗'],
    ['🚀', 'Travel to Mars', 'Two one-way tickets to Mars! We open the first Pho restaurant on the red planet, and you get crowned Queen of Mars 👑🪐'],
    ['🌸', 'Cherry blossoms', 'A picnic under the cherry blossoms, petals landing in your hair like confetti 🌸'],
    ['⛄', 'Build a snowman', 'Our snowman will wear a tiny Hello Kitty scarf. Obviously ☃️'],
    ['🌌', 'Chase the aurora', 'Watching the northern lights dance… but I\'ll be watching you instead ✨'],
    ['🐧', 'Penguins in Antarctica', 'They waddle, you giggle, I melt. Best trip ever 🧊'],
    ['<img class="card-img" src="assets/img/hot-air-balloon.svg" alt="" />', 'Hot air balloon adventure', 'A sunrise hot air balloon ride over mountains, rivers and rice fields, waving at tiny cows below. Wherever the wind takes us: adventure together! 🗺️☁️'],
    ['🌅', 'Sunset beach', 'Toes in the sand, ice cream in hand, and the prettiest view sitting next to me 🍦'],
    ['🌧️', 'Rainy-day cuddles', 'Blankets, hot chocolate and our favourite songs while the rain plays outside ☕'],
    ['🎡', 'Ferris wheel', 'A sweet little moment at the very top of the Ferris wheel 💕'],
    ['📚', 'Learn together', 'You teach me Vietnamese, I try to say "Anh yêu em" and accidentally order five coconuts 🥥 You laugh "kkk" anyway 📖'],
    ['👩‍🍳', 'Cook together', 'Your recipes, my clumsy chopping, and a kitchen full of giggles 🥢'],
    ['<img class="card-img dance" src="assets/img/couple-dance.svg" alt="" />', 'Dance together', '<img class="card-back-img" src="assets/img/couple-dance.svg" alt="Romantic couple dancing" />Twirls, dips and slow dances under fairy lights, just you and me 💃🕺✨'],
    ['🎨', 'Painting date', 'You paint a blue whale, I paint a… potato? We frame both anyway 🐋'],
    ['<span class="emoji-combo"><span>🥷</span><span>🦊</span><span>🍥</span></span>', 'Anime cosplay', 'Dressing up as anime characters: I do the Naruto run, you pretend you don\'t know me kkk. Cutest couple at every convention, believe it! 🍥'],
    ['🏔️', 'Mountain hikes', 'Climbing to the top just to shout "AHN THU IS THE CUTEST!" ⛰️'],
    ['🤿', 'Scuba diving', 'Exploring the ocean together. Even the fish will be jealous of you 🐠'],
    ['🎹', 'Piano & drums', 'You play piano, then drums, and I\'m your loudest number one fan 👏'],
    ['✈️', 'Travel the world', 'New cities, new food, new adventures, same favourite person 🌍'],
    ['📸', 'Photo booth', 'A hundred silly photo-booth pictures to stick in your diary 💞'],
    ['🔭', 'Stargazing', 'Looking at the Andromeda galaxy together and waving at the jealous aliens 👽'],
    ['🍿', 'Cozy movie dates', 'Snuggled under one blanket with popcorn, snacks and a movie. You pick, I pretend I\'m not crying at the sad part 🛋️🎬'],
    ['🤝', 'Helping others together', 'Spreading kindness to people who need it, grateful for everything we have 💛'],
    ['😊', 'Daily Ahnthuism', 'Making Ahn Thu smile. Every. Single. Day. 🙏'],
  ];
  const cardsEl = $('#activity-cards');
  activities.forEach(([emoji, title, desc]) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `<div class="card-face card-front"><div class="emoji">${emoji}</div><h4>${title}</h4></div>
      <div class="card-face card-back">${desc}</div>`;
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    const [front, back] = card.children;
    const sync = () => {
      const flipped = card.classList.contains('flipped');
      card.setAttribute('aria-pressed', flipped);
      front.setAttribute('aria-hidden', flipped);
      back.setAttribute('aria-hidden', !flipped);
    };
    sync();
    const flip = () => {
      card.classList.toggle('flipped'); sync(); Music.sfx('flip');
      cardsEl.querySelectorAll('.tap-pointer').forEach((p) => p.remove());
    };
    card.addEventListener('click', flip);
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    cardsEl.appendChild(card);
  });
  pageEnter['page-activities'] = () => {
    if (!cardsEl.querySelector('.flipped') && !cardsEl.querySelector('.tap-pointer')) {
      const pointer = document.createElement('span');
      pointer.className = 'tap-pointer';
      pointer.setAttribute('aria-hidden', 'true');
      pointer.textContent = '👆';
      cardsEl.firstElementChild.appendChild(pointer);
    }
    if (typeof confetti === 'function') confetti({ particleCount: 120, spread: 90, origin: { y: 0.3 }, colors: ['#ff8fab', '#ff3b6b', '#ffe0ea', '#e6d8ff'] });
    if (hasGSAP) gsap.from('.card', { y: 60, opacity: 0, rotate: () => (Math.random() - 0.5) * 30, duration: 0.7, stagger: 0.07, ease: 'back.out(1.8)', clearProps: 'transform' });
  };
  $('#to-crisis').addEventListener('click', () => go('page-crisis'));

  /* ---------------- Page 4: Fake crisis ---------------- */
  pageEnter['page-crisis'] = async () => {
    for (let i = 0; i < 4; i++) setTimeout(() => Music.beep(i % 2 ? 520 : 780, 0.25, 'sawtooth', 0.04), i * 300);
    if (hasGSAP) gsap.from('.meme-box.princess', { scale: 0, rotate: -30, duration: 0.8, delay: 0.4, ease: 'back.out(2)' });
    await typeText($('#crisis-text'),
      'This just in: a massive alien fleet from the ANDROMEDA GALAXY is heading straight for Earth! 🛸\n' +
      'The reason? Princess Zyra, the most beautiful alien in Andromeda, looked through her royal telescope and spotted a girl on Earth who is "illegally cute". ' +
      'The princess is furious with jealousy and has ordered the fleet to invade NOW. 😱', 22);
  };
  $('#to-dossier').addEventListener('click', () => go('page-dossier'));

  /* ---------------- Page 5: Dossier ---------------- */
  const dossier = [
    ['NAME', 'Ahn Thu ✅ (identity confirmed)'],
    ['LOCATION', 'Saigon, Vietnam 📍 (confirmed)'],
    ['CODENAME', '"PHO" 🍜 (assigned by Agent Rahul)'],
    ['TRUE IDENTITY', 'Goddess of Cuteness 👑, hiding on Earth'],
    ['COVER IDENTITY', 'Low-key Vietnamese teacher. Officially rated "Flawless Teacher" ⭐⭐⭐⭐⭐'],
    ['RANK', '#1, top of the class 🏆. Smart, very hardworking'],
    ['STUDIES', 'Literature. Speaks in poetry when no one is watching 📜'],
    ['APPEARANCE', 'Most beautiful girl in the universe. Hair: perfect and cute, Hinata-style 💜'],
    ['LAST SEEN', 'In a Hello Kitty pajama 🎀'],
    ['PERSONALITY', 'Simple, gentle, shy, kind, sweet, always wearing a perfect smile 😊'],
    ['SKILLS', 'Piano 🎹, drums 🥁, crying 😭, ninja excuses 🥷, studying 📚'],
    ['SECRET DIARY', 'Full of cute paintings: a blue whale 🐋, tulips 🌷 and flowers 🌸'],
    ['FUEL', 'Pho 70% 🍜 · Sushi 10% 🍣 · Bibimbap 10% 🍲 · Unknown 10% ❓'],
    ['LAUGH SIGNAL', '"kkk" 😆 (highly contagious)'],
    ['AGREEMENT SIGNAL', '"Okiiii" 👌'],
    ['WEAKNESS', 'Love letters 💌'],
    ['FOLLOWERS', '1 devoted follower of Ahnthuism 🙏 (Rahul)'],
    ['NASA NOTE', 'If she is ever sad: global flood alert 🌊'],
    ['THREAT LEVEL', 'CUTENESS: ∞'],
    ['VICTIMS OF JEALOUSY', 'Princess Zyra of Andromeda 👸👽, cute babies 👶, kittens 🐱, pandas 🐼, koalas 🐨, bunnies 🐰'],
  ];
  const dl = $('#dossier-list');
  dl.innerHTML = dossier.map(([k, v]) => `<li><b>${k}:</b> ${v}</li>`).join('');
  const scanSteps = [
    ['Analysing the person reading this report…', ''],
    ['📷 Scanning face… cuteness level: OFF THE CHARTS', ''],
    ['😊 Smile check: perfect ✔', ''],
    ['😆 Laugh signal "kkk" detected ✔', ''],
    ['🎀 Hello Kitty pajama detected nearby ✔', ''],
    ['🛰️ Triangulating location via satellites…', ''],
    ['✅ IDENTITY CONFIRMED: IT\'S AHN THU!', 'ok'],
    ['📍 LOCATION CONFIRMED: SAIGON, VIETNAM', 'ok'],
  ];
  let dossierRun = 0;
  pageEnter['page-dossier'] = async () => {
    const run = ++dossierRun, log = $('#scan-log'), dossierEl = $('.dossier'), toQuiz = $('#to-quiz');
    const alive = () => run === dossierRun && currentPage.id === 'page-dossier';
    log.innerHTML = '';
    $('#scan-box').classList.remove('done');
    dossierEl.style.visibility = 'hidden';
    toQuiz.classList.add('hidden');
    for (const [text, cls] of scanSteps) {
      await sleep(cls ? 900 : 650);
      if (!alive()) return;
      const li = document.createElement('li');
      li.textContent = text;
      if (cls) li.className = cls;
      log.appendChild(li);
      Music.beep(cls ? 1320 : 700, 0.08, 'sine', 0.06);
    }
    $('#scan-box').classList.add('done');
    await sleep(900);
    if (!alive()) return;
    dossierEl.style.visibility = '';
    if (!hasGSAP) {
      document.querySelectorAll('.dossier-list li, .dossier-verdict, .stamp').forEach((e) => (e.style.opacity = 1));
      toQuiz.classList.remove('hidden');
      return;
    }
    gsap.set(['.dossier-list li', '.dossier-verdict', '.stamp'], { opacity: 0 });
    const tl = gsap.timeline({ onComplete: () => { if (alive()) { toQuiz.classList.remove('hidden'); gsap.from(toQuiz, { scale: 0, duration: 0.6, ease: 'elastic.out(1, .5)' }); } } });
    tl.from('.dossier', { y: 200, rotate: -8, opacity: 0, duration: 0.8, ease: 'power3.out' })
      .to('.dossier-list li', { opacity: 1, x: 0, duration: 0.3, stagger: 0.15, startAt: { x: -20 } })
      .to('.dossier-verdict', { opacity: 1, duration: 0.5 });
    ['.stamp-1', '.stamp-2', '.stamp-3'].forEach((s, i) => {
      tl.fromTo(s, { opacity: 0, scale: 3 }, { opacity: 0.85, scale: 1, duration: 0.25, ease: 'power4.in', onComplete: () => Music.beep(120, 0.15, 'square', 0.08) }, i === 0 ? 1.2 : '+=0.3');
    });
  };
  $('#to-quiz').addEventListener('click', () => go('page-quiz'));

  /* ---------------- Page 6: Quiz ---------------- */
  const quiz = [
    {
      q: 'Andromeda radar picked up a mysterious sound wave from Earth. What was it? 📡',
      opts: ['"kkk"', '"kkk kkk kkk"', '"KKKKKKKKK" (maximum power)'],
      fb: 'Correct!! The cutest laugh in the universe. The aliens are now 300% more jealous. 😆',
    },
    {
      q: 'Security question: who is your most favourite friend? 👯‍♀️',
      opts: ['Ngoc Nguyen', 'Ho Chi Minh', 'Ngoc Han', 'Kim Jong Un'],
      answer: 2,
      wrong: ['Close… but not THE favourite 🤭 Try again!', 'Uncle Ho is a legend, but not your bestie kkk 🇻🇳', '', '🚨 Intruder alert!! Kim Jong Un is NOT the answer. Try again!'],
      fb: 'Correct! Ngoc Han, official bestie of the Goddess 👯‍♀️ Identity confidence +25%',
    },
    {
      q: 'Top secret diary found! 📔 What did the Goddess of Cuteness paint inside?',
      opts: ['A blue whale 🐋', 'Tulips 🌷', 'All of them, and every page is a masterpiece ✨'],
      fb: 'Correct! Art critics in Andromeda are crying. Rahul is requesting a painting for his wall. 🖼️',
    },
    {
      q: 'Which secret technique is used when a problem is soooo hard? 🧠',
      opts: ['Google it 🔍', 'Ask ChatGPT 🤖', 'Sleep on it 😴', 'Crying 😭'],
      answer: 3,
      wrong: 'Too normal! The Goddess has a much more powerful technique… 🤔',
      fb: 'Correct!! The legendary crying technique 😭 NASA flood alert raised to yellow 🌊',
    },
    {
      q: 'Ahn Thu suddenly can\'t come because of "very urgent reasons". What is it? 🤔',
      opts: ['Ninja excuse #47 🥷', 'Ninja excuse #128 🥷', 'A brand new ninja excuse, never seen before 🥷✨'],
      fb: 'Ninja excuse detected! Rahul accepts it with a smile anyway. 🥷💖',
    },
    {
      q: 'Which foods increase the cuteness of Ahn Thu? 🍽️ (tick each one)',
      checklist: ['Pho 🍜', 'Bibimbap 🍲', 'Sushi 🍣', 'All of the above 🤤'],
      allOfAbove: true,
      unit: 'foods',
      fb: 'Correct! Cuteness fuel tank: 100% FULL 🍜🍲🍣 Rahul is booking a food tour.',
    },
    {
      q: 'Why does Rahul love Ahn Thu? 💞 (tick every reason)',
      checklist: [
        'Simplicity 🌼',
        'Positive personality ☀️',
        'Kind and caring 💗',
        'Disciplined 📏',
        'Curious 🔍',
        'Intelligent 🧠',
        'Humble 🙇‍♀️',
        'Thoughtful 💭',
        'Hardworking 📚',
        'Gentle heart 🕊️',
        'Classy 🥂',
        'Elegant 🦢',
        'The most perfect smile 😊',
      ],
      unit: 'reasons',
      fb: 'All true! And that\'s only the beginning of the list 💞',
    },
    {
      q: 'Final check: how can Rahul be a true follower of Ahnthuism? 🙏 (tick every commandment)',
      checklist: [
        'Love Ahn Thu 24x7 💗',
        'Make Ahn Thu laugh "kkk" every single day 😆',
        'Be yourself and travel around the world ✈️🌍',
        'Rigorously learn Vietnamese 🇻🇳📚',
        'Cook Pho with the secret recipe whenever she\'s hungry 🍜',
        'Always share the last bite of dessert 🍰',
        'Listen to all her stories, even the very long ones 👂',
        'Believe every ninja excuse 🥷',
        'Bring tissues for cute crying moments 🤧',
        'Protect her smile (and keep NASA\'s flood alerts off) 🌊',
        'Clap the loudest at every piano and drum performance 🎹🥁',
        'Admire every painting in her diary 🐋🌷',
        'Send good-morning and good-night messages ☀️🌙',
        'Never forget to say "Anh yêu em" 💌',
      ],
      unit: 'commandments',
      fb: 'Ahnthuism approved ✅ Rahul\'s devotion level: MAXIMUM. IDENTITY 100% VERIFIED! 🙏✨',
    },
  ];
  let qi = 0;
  function quizDone(item) {
    Music.beep(880, 0.1, 'sine', 0.08); setTimeout(() => Music.beep(1320, 0.15, 'sine', 0.08), 110);
    $('#quiz-feedback').textContent = item.fb;
    if (typeof confetti === 'function') confetti({ particleCount: 40, spread: 60, origin: { y: 0.7 }, colors: ['#ff8fab', '#ff3b6b'] });
    const nb = $('#quiz-next');
    nb.classList.remove('locked');
    nb.textContent = qi === quiz.length - 1 ? 'Continue the mission ➜' : 'Next ➜';
    nb.classList.remove('hidden');
  }
  function renderQuiz() {
    const item = quiz[qi];
    const nb = $('#quiz-next');
    $('#quiz-progress').innerHTML = quiz.map((_, i) => `<span class="${i < qi ? 'done' : ''}"></span>`).join('');
    $('#quiz-q').textContent = item.q;
    $('#page-quiz').scrollTop = 0;
    $('#quiz-feedback').textContent = '';
    nb.classList.add('hidden');
    nb.classList.remove('locked');
    const opts = $('#quiz-options');
    opts.innerHTML = '';
    if (item.checklist) {
      nb.classList.remove('hidden');
      nb.classList.add('locked');
      nb.textContent = `🔒 Tick every one of the ${item.unit}`;
      const last = item.checklist.length - 1;
      item.checklist.forEach((text, i) => {
        const label = document.createElement('label');
        label.className = 'quiz-opt quiz-check';
        label.innerHTML = '<input type="checkbox" /><span></span>';
        label.lastChild.textContent = text;
        label.firstChild.addEventListener('change', (e) => {
          const boxes = [...opts.querySelectorAll('input')];
          if (item.allOfAbove) {
            if (i === last) boxes.forEach((b) => (b.checked = e.target.checked));
            else boxes[last].checked = boxes.slice(0, last).every((b) => b.checked);
            boxes.forEach((b) => b.parentNode.classList.toggle('picked', b.checked));
          } else label.classList.toggle('picked', e.target.checked);
          const ticked = boxes.filter((b) => b.checked).length;
          if (e.target.checked) { Music.sfx('tick'); Music.beep(700 + ticked * 40, 0.06, 'sine', 0.04); }
          if (ticked === boxes.length) quizDone(item);
          else {
            nb.classList.add('locked');
            nb.textContent = `🔒 ${ticked}/${boxes.length} ${item.unit}`;
            $('#quiz-feedback').textContent = '';
          }
        });
        opts.appendChild(label);
      });
    } else {
      item.opts.forEach((o, i) => {
        const b = document.createElement('button');
        b.className = 'quiz-opt';
        b.textContent = o;
        b.addEventListener('click', () => {
          if (item.answer !== undefined && i !== item.answer) {
            b.disabled = true;
            b.classList.add('wrong');
            $('#quiz-feedback').textContent = Array.isArray(item.wrong) ? item.wrong[i] : item.wrong;
            Music.beep(220, 0.18, 'square', 0.05);
            if (hasGSAP) gsap.fromTo(b, { x: -10 }, { x: 0, duration: 0.5, ease: 'elastic.out(1, .3)' });
            return;
          }
          opts.querySelectorAll('button').forEach((x) => (x.disabled = true));
          b.classList.add('picked');
          quizDone(item);
        });
        opts.appendChild(b);
      });
    }
    if (hasGSAP) gsap.from('.quiz-opt', { x: -40, opacity: 0, stagger: item.checklist ? 0.05 : 0.1, duration: 0.4, ease: 'back.out(2)' });
  }
  $('#quiz-next').addEventListener('click', () => {
    const nb = $('#quiz-next');
    if (nb.classList.contains('locked')) {
      $('#quiz-feedback').textContent = `Every one of the ${quiz[qi].unit} is mandatory kkk 🙏`;
      if (hasGSAP) gsap.fromTo(nb, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, .3)' });
      return;
    }
    qi++;
    if (qi < quiz.length) renderQuiz();
    else go('page-twist');
  });
  pageEnter['page-quiz'] = () => { qi = 0; renderQuiz(); };

  /* ---------------- Page 7: Plot twist ---------------- */
  pageEnter['page-twist'] = async () => {
    $('#to-letter').classList.add('hidden');
    $('#transmission-text').textContent = '';
    await sleep(500);
    if (currentPage.id !== 'page-twist') return;
    const finished = await typeText($('#transmission-text'),
      '>>> MESSAGE FROM THE ANDROMEDA HIGH COUNCIL <<<\n\n' +
      'EARTHLINGS. We have reviewed the dossier.\n' +
      'Conclusion: Ahn Thu really IS the most beautiful girl in the universe.\n' +
      'We cannot compete. 😭 Princess Zyra has thrown away her telescope.\n\n' +
      'BUT our galactic law says:\n' +
      '"If the most beautiful girl has her heart taken by one true admirer, jealousy becomes pointless."\n\n' +
      'There is ONE Earthling whose heart beats only for her...\n' +
      'Analysis complete: RAHUL. 💓\n\n' +
      'CONDITIONS TO CANCEL THE INVASION:\n' +
      '  ▸ Ahn Thu must accept Rahul as her boyfriend.\n' +
      '  ▸ She must say "Okiiii".\n\n' +
      '>>> URGENT JOINT STATEMENT: 🇺🇳 UNITED NATIONS & 🚀 NASA <<<\n\n' +
      'The UN and NASA officially request Ahn Thu to accept Rahul as her boyfriend and save planet Earth together.\n' +
      'Rahul is scientifically proven to be the best teammate for Ahn Thu on Earth. 🧪\n\n' +
      'The fate of planet Earth is in your hands, Ahn Thu. 🌏', 20);
    if (!finished) return;
    $('#to-letter').classList.remove('hidden');
    if (hasGSAP) gsap.from('#to-letter', { scale: 0, duration: 0.6, ease: 'elastic.out(1, .5)' });
  };
  $('#to-letter').addEventListener('click', () => go('page-letter'));

  /* ---------------- Page 8: Love letter ---------------- */
  const letter = [
    "Blablabla.. I deleted some of the cringy romantic stuff I wrote earlier lol 🙈 so unusual....",
    "But you just know that I have a big crush on you right... 😳 it's an open secret already for a month noww... 🤫",
    "I think you know it from the day I called you “flawless teacher”... do you remember? 👩‍🏫✨",
    "I was sooo panicked that day when you took time to reply 😰 and then I be like let's postpone our class... but then the next day we learned the cute song 🎶",
    "I was just trying to be cold a little bit 🧊... calm my excitement down...",
    "In reality my heart is melting 🫠 whenever I see you and think about you....",
    "You are just sooooooooo beautiful 😍 and perfect in every perspective....",
    "I forget the whole world exists when I am with you... 🌍💫",
    "How can someone be so absolutely perfect... Literally a dream come true. 🌈",
    "*",
    "Your simple happy reaction can somehow make my ordinary days feel like Tết festival 🧧🎆",
    "Every cute part of your life makes me smile 😊.. Even the cute blue whale in your diary seems to smile at me 🐋",
    "Together we are a perfect recipe 👩‍🍳.. It's like I am the bánh mì bread 🥖 and you are the chemical sausage inside 🌭... Best combination everrrrr 😆",
    "*",
    "your kindness and my silly jokes, 🤭",
    "your paintings and my love letters, 🎨💌",
    "your piano and my loudest applause. 🎹👏",
    "Scientists have checked all the parameters twice 🔬, Mathematics says: sin²(Ahn Thu) + cos²(Rahul) = Perfection (1) 📐",
    "we are going to be the best couple in the whole universe, in past, present and future, and in all the extra dimensions out there 🧪💞",
    "*",
    "I want to walk slow roads with you 🛤️, eat many bowls of Pho 🍜,",
    "watch cherry blossoms fall 🌸 and auroras dance 🌌, build snowmen ⛄, wave at penguins 🐧, and maybe fly to Mars in future 🚀,",
    "and make every page of your diary feel like a love letter from now on 📔💕",
    "Somehow, every tiny detail about you gives me another reason to fall in love. 🥰",
    "If I had to choose my favourite place in this entire universe, I wouldn't choose Earth 🌏, Andromeda 🛸, or even Mars 🔴.",
    "You know where the Heaven is in Ahnthuism 🙏. I'd choose wherever you are. 💗",
    "*",
    "So here is my wish, my Goddess of Cuteness 👑:",
    "let me spend every day making you not just smile but laugh out loud... kkk 😂",
    "Let me be a stand-up comedian 🎤 when you need to cheer up.....",
    "When you are confused about something, I am the ultimate guide, like an ancient scholar full of wisdom 📜🧙‍♂️",
    "When you are stressed out, I am the Minh Huang legendary warrior who has sworn to protect your peace ⚔️🛡️....",
    "When you need some motivation, I am your cheerleader 📣🎉....",
    "Anh yêuuuuu emmmmm 💗",
  ];
  const letterPs = [
    "Out of all the people I could have met, all the places I could have been, and all the millions of possibilities the universe had to offer 🌌, I'm really, really happy to find Ahnnn Thuuuuuuuu 🥹💖",
    "*",
    "When you laugh “kkk,” even the plants 🌿, animals 🐼, birds 🐦, butterflies 🦋, mountains 🏔️, planets 🪐, asteroids ☄️ and stars ⭐ all seem to laugh.",
    "And when you say “Okiiii,” I swear the entire universe takes it as an Okiiii lol 😆....",
    "I have been searching for the missing piece of the puzzle all my life 🧩, but my search is finally over... The puzzle is solved.... ✅",
    "All it needs now is your Okiiii 🥺 and I will take care of everything. 💪💗",
  ];
  function makeHenna(el) {
    const petals = [];
    for (let i = 0; i < 12; i++) {
      const a = i * 30;
      petals.push(`<ellipse cx="50" cy="22" rx="7" ry="20" transform="rotate(${a} 50 50)" fill="none" stroke="#a0461e" stroke-width="1.6"/>`);
      petals.push(`<circle cx="50" cy="4" r="2" transform="rotate(${a + 15} 50 50)" fill="#a0461e"/>`);
    }
    el.innerHTML = `<svg viewBox="0 0 100 100">${petals.join('')}
      <circle cx="50" cy="50" r="12" fill="none" stroke="#a0461e" stroke-width="2"/>
      <circle cx="50" cy="50" r="6" fill="none" stroke="#a0461e" stroke-width="1.5" stroke-dasharray="2 2"/>
      <circle cx="50" cy="50" r="2.5" fill="#a0461e"/></svg>`;
  }
  document.querySelectorAll('.henna').forEach(makeHenna);
  const letterHtml = (lines) => lines
    .map((l, i, arr) => (l === '*' ? '' : `<p class="${arr[i - 1] === '*' ? 'gap' : ''}">${l}</p>`))
    .join('');
  $('#letter-body').innerHTML = letterHtml(letter);
  $('#letter-ps').innerHTML = letterHtml(letterPs);
  pageEnter['page-letter'] = () => {
    $('#envelope').classList.remove('hidden', 'open');
    $('#letter').classList.add('hidden');
  };
  $('#envelope').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('#envelope').click(); } });
  $('#envelope').addEventListener('click', async () => {
    const env = $('#envelope');
    if (env.classList.contains('open')) return;
    env.classList.add('open');
    Music.sfx('paper');
    setTimeout(() => Music.sfx('chime'), 450);
    await sleep(700);
    if (hasGSAP) await gsap.to(env, { y: 80, opacity: 0, duration: 0.5 });
    env.classList.add('hidden');
    env.style.opacity = ''; env.style.transform = '';
    $('#letter').classList.remove('hidden');
    if (hasGSAP) {
      gsap.from('#letter', { y: 120, scale: 0.6, opacity: 0, duration: 0.8, ease: 'back.out(1.4)' });
      gsap.fromTo('.henna', { rotate: 0 }, { rotate: 360, duration: 40, repeat: -1, ease: 'none' });
      await gsap.to('.letter-body p', { opacity: 1, y: 0, startAt: { y: 10 }, duration: 0.6, stagger: 0.45, delay: 0.6 });
    } else document.querySelectorAll('.letter-body p').forEach((p) => (p.style.opacity = 1));
    $('#to-question').classList.remove('hidden');
    if (hasGSAP) gsap.from('#to-question', { scale: 0, duration: 0.6, ease: 'elastic.out(1, .5)' });
  });
  $('#to-question').addEventListener('click', () => go('page-question'));

  /* ---------------- Page 9: The question (dodging NO) ---------------- */
  const noBtn = $('#no-btn'), yesBtn = $('#yes-btn'), noMsg = $('#no-msg'), answerBtns = $('.answer-btns');
  const noTexts = [
    'Hehe, missed! 🙈', 'Too slow kkk 😆', 'The UN is watching 🇺🇳', 'NASA says: wrong button 🚀',
    'Pho, pleaseee 🍜', 'Nope, the button refuses kkk', 'Earth is counting on you 🌏', 'Even the cat says Okiii 😿',
    'Flood alert incoming!! 🌊', 'Error 404: "No" not found', 'Okiii is right there 👉💖', 'Ahnthuism forbids this button 🙏',
  ];
  let dodges = 0;
  function resetQuestion() {
    dodges = 0;
    answerBtns.appendChild(noBtn);
    noBtn.classList.remove('runaway');
    noBtn.style.left = noBtn.style.top = noBtn.style.transform = '';
    yesBtn.style.transform = '';
    answerBtns.style.padding = '';
    yesBtn.classList.remove('shine');
    noMsg.textContent = '';
  }
  function dodge(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    dodges++;
    const r = noBtn.getBoundingClientRect();
    if (!noBtn.classList.contains('runaway')) {
      document.body.appendChild(noBtn);
      noBtn.style.left = r.left + 'px';
      noBtn.style.top = r.top + 'px';
      noBtn.classList.add('runaway');
    }
    const pad = 16, w = r.width, h = r.height;
    let x, y, tries = 0;
    const yr = yesBtn.getBoundingClientRect();
    do {
      x = pad + Math.random() * (window.innerWidth - w - pad * 2);
      y = pad + Math.random() * (window.innerHeight - h - pad * 2);
      tries++;
    } while (tries < 40 && (Math.hypot(x - r.left, y - r.top) < Math.min(window.innerWidth, window.innerHeight) * 0.35 || (x < yr.right + 24 && x + w > yr.left - 24 && y < yr.bottom + 24 && y + h > yr.top - 24)));
    const spin = (Math.random() - 0.5) * 50;
    requestAnimationFrame(() => {
      noBtn.style.left = x + 'px';
      noBtn.style.top = y + 'px';
      noBtn.style.transform = `rotate(${spin}deg) scale(${Math.max(1 - dodges * 0.03, 0.7)})`;
    });
    noMsg.textContent = noTexts[(dodges - 1) % noTexts.length];
    const maxScale = Math.max(1.2, Math.min(2.6, (window.innerWidth - 40) / yesBtn.offsetWidth));
    const scale = Math.min(1 + dodges * 0.15, maxScale);
    yesBtn.style.transform = `scale(${scale})`;
    answerBtns.style.padding = `${((scale - 1) * yesBtn.offsetHeight) / 2}px 0`;
    yesBtn.classList.add('shine');
    if (hasGSAP) gsap.fromTo(yesBtn, { filter: 'brightness(1.6)' }, { filter: 'brightness(1)', duration: 0.6, clearProps: 'filter' });
    Music.beep(300 + Math.random() * 400, 0.06, 'triangle', 0.06);
  }
  noBtn.addEventListener('pointerenter', dodge);
  noBtn.addEventListener('pointerdown', dodge);
  noBtn.addEventListener('touchstart', dodge, { passive: false });
  noBtn.addEventListener('click', dodge);
  noBtn.addEventListener('focus', () => dodge());
  yesBtn.addEventListener('click', sayYes);
  pageEnter['page-question'] = () => {
    resetQuestion();
    if (hasGSAP) gsap.from('.answer-btns .cute-btn', { scale: 0, stagger: 0.2, duration: 0.6, ease: 'back.out(2)', delay: 0.3, clearProps: 'transform' });
  };
  pageLeave['page-question'] = resetQuestion;

  /* ---------------- Page 10: Celebration ---------------- */
  let partyTimer = null, musicStarted = false;
  function sayYes() {
    Music.sfx('fanfare');
    if (!musicStarted) {
      musicStarted = true;
      Music.start();
      $('#music-toggle').classList.remove('hidden', 'muted');
    }
    go('page-yes');
  }
  function fireworks() {
    if (typeof confetti !== 'function') return;
    const colors = ['#ff8fab', '#ff3b6b', '#ffe0ea', '#e6d8ff', '#ffcc33', '#ffffff'];
    const heart = confetti.shapeFromPath ? confetti.shapeFromPath({ path: 'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z' }) : null;
    const shapes = heart ? [heart, 'circle'] : ['circle'];
    confetti({ particleCount: 160, spread: 120, origin: { y: 0.6 }, colors, shapes, scalar: 1.4 });
    const end = Date.now() + 4000;
    (function side() {
      confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0 }, colors, shapes });
      confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1 }, colors, shapes });
      if (Date.now() < end) requestAnimationFrame(side);
    })();
    clearInterval(partyTimer);
    partyTimer = setInterval(() => confetti({ particleCount: 60, spread: 100, startVelocity: 35, origin: { x: Math.random(), y: Math.random() * 0.4 + 0.1 }, colors, shapes }), 2500);
  }
  const defaultSky = 'radial-gradient(ellipse at 50% 110%, #ff8fab 0%, #b0447e 25%, #4a1a5e 60%, #160926 100%)';
  const moodSky = $('#mood-sky');
  function paintSky(bg, fromEl) {
    const layer = document.createElement('div');
    layer.style.background = bg;
    moodSky.appendChild(layer);
    const r = fromEl ? fromEl.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const at = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    const done = () => { while (moodSky.children.length > 1) moodSky.firstChild.remove(); };
    if (hasGSAP && fromEl) gsap.fromTo(layer, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})`, duration: 1.4, ease: 'power2.inOut', onComplete: done });
    else done();
  }
  const phaseCaptions = {
    galaxy: '✨ First, the universe made a galaxy…',
    globe: '🌏 …then a whole world (look, Vietnam is glowing 💖)…',
    heart: '…and all of it became one big heart for Ahn Thu 💖',
  };
  pageEnter['page-yes'] = () => {
    document.body.classList.add('party');
    paintSky(defaultSky);
    Garden.start($('#garden'));
    const cap = $('#swarm-caption');
    setTimeout(() => {
      if (currentPage.id !== 'page-yes') return;
      Swarm.setMood(currentMood ? currentMood.swarm : {});
      Swarm.start($('#swarm-canvas'), $('#swarm-stage'), {
        onPhase: (p) => {
          cap.textContent = phaseCaptions[p];
          if (hasGSAP) gsap.fromTo(cap, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8 });
          if (p === 'heart') setTimeout(() => {
            if (currentPage.id !== 'page-yes') return;
            $('#mood-radar').classList.add('ready');
            if (hasGSAP) gsap.from('#radar-btn', { scale: 0, duration: 0.7, ease: 'elastic.out(1, .5)' });
          }, 2500);
        },
      });
    }, 1800);
    fireworks();
    if (hasGSAP) {
      gsap.from('.okiii', { scale: 0, rotate: -20, duration: 1, ease: 'elastic.out(1, .4)' });
      gsap.from(['.saved', '.couple', '.small-note'], { y: 30, opacity: 0, stagger: 0.3, delay: 0.6 });
      gsap.fromTo('.fleet-retreat', { scale: 1, y: 0, opacity: 1 }, { scale: 0.1, y: -400, opacity: 0, duration: 3, delay: 1, ease: 'power2.in' });
      gsap.from('.meme-box.dance', { y: 200, duration: 1, delay: 1.5, ease: 'bounce.out' });
    }
  };
  pageLeave['page-yes'] = () => {
    clearInterval(partyTimer);
    Swarm.stop();
    Garden.stop();
    document.body.classList.remove('party');
  };
  $('#page-yes').addEventListener('click', (e) => { if (!e.target.closest('button, .mood-radar')) { Swarm.burst(); Music.sfx('sparkle'); } });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button, a.cute-btn');
    if (b && !b.disabled && !['no-btn', 'yes-btn', 'heart-btn'].includes(b.id)) Music.sfx('pop');
  }, true);

  /* ---------------- Mood radar: 9 moods, 10 songs ---------------- */
  const moods = [
    { id: 'peaceful', emoji: '🎹', name: 'Peaceful Piano Heart', desc: 'Calm, soft and dreamy, like her fingers on piano keys.',
      songs: [['River Flows in You', 'Yiruma', '7maJOI3QMu0'], ['Turning Season (cover)', 'Kawai Yuto', '4Pm6UpwN1FQ']],
      sky: 'radial-gradient(ellipse at 50% 110%, #c4b5fd 0%, #6d5bd0 30%, #2a2266 65%, #0f0c2e 100%)', petal: '#c4b5fd', wings: ['#e9d5ff', '#a5b4fc'], floaters: ['🎵', '🎶', '🎹', '🌙', '✨'],
      swarm: { main: ['#3b2a7a', '#a99cff', '#f4f0ff'], feat: ['#7c6cff', '#d6ccff'], acc: ['#cfc6ff', '#ffffff'], sway: 3, swayHz: 0.12, twinkle: 0.4, items: [{ g: '🎶', u: 0.95, v: 0.1, s: 0.32 }] } },
    { id: 'blooming', emoji: '🌸', name: 'Blooming Flower', desc: 'Gentle and sunny, a little flower painted in morning light.',
      songs: [['Một Nhành Hoa', 'Xanh · GRIN MUSIC', 'NESo6eYnFOM']],
      sky: 'radial-gradient(ellipse at 50% 110%, #ffd6a5 0%, #ff8fab 30%, #a3416f 65%, #3a1430 100%)', petal: '#ffb3c6', wings: ['#fff3b0', '#ffb3c6'], floaters: ['🌸', '🌼', '🌷', '☀️', '🦋'],
      swarm: { main: ['#7a2c4a', '#ffa6c1', '#fff6d6'], feat: ['#ff6f91', '#ffd1dc'], acc: ['#ff8fb1', '#fff3b0'], sway: 2.5, swayHz: 0.2, items: [{ g: '🌸', u: 0.8, v: 0.06, s: 0.38 }] } },
    { id: 'kdrama', emoji: '💞', name: 'K-drama Romance', desc: 'Heart fluttering like the last episode of a love story.',
      songs: [['I Believe (My Sassy Girl OST)', 'Shin Seung-hun', 'TG4LGkRjoeQ']],
      sky: 'radial-gradient(ellipse at 50% 110%, #ff6b8b 0%, #c2185b 30%, #5c0a35 65%, #1e0412 100%)', petal: '#ff4d6d', wings: ['#ff4d6d', '#ffc2d1'], floaters: ['💕', '💞', '💌', '🌹', '💗'],
      swarm: { main: ['#7a0f3a', '#ff5c8a', '#ffe3ec'], feat: ['#ff1f5a', '#ff9fb8'], blush: ['#ff2e63', '#ff9fb8'], acc: ['#ff3b6b', '#ffd1dc'], tilt: -6, pulse: 0.05, pulseHz: 1.1, items: [{ g: '💕', u: 0.9, v: 0.08, s: 0.34 }] } },
    { id: 'empress', emoji: '👑', name: 'Warrior Empress', desc: 'Brave and unstoppable, ruler of the steppes and of Rahul\'s heart.',
      songs: [['Chinggis Khaanii Magtaal', 'Batzorig Vaanchig', 'p_5yt5IX38I']],
      sky: 'radial-gradient(ellipse at 50% 110%, #ffb347 0%, #d1495b 30%, #5a1a1a 65%, #1a0808 100%)', petal: '#ffb347', wings: ['#ffcc33', '#e85d04'], floaters: ['🏹', '🐎', '🦅', '⚔️', '👑'],
      swarm: { main: ['#5a1a0a', '#ff9f43', '#fff1c1'], feat: ['#d1495b', '#ffb38a'], acc: ['#ffcc33', '#fff5cc'], sway: 0.6, pulse: 0.03, pulseHz: 0.8, items: [{ g: '👑', u: 0.45, v: -0.04, s: 0.5 }] } },
    { id: 'cosmic', emoji: '🌌', name: 'Cosmic Dreamer', desc: 'Lost in the stars, travelling through wormholes and time.',
      songs: [['Interstellar Theme', 'Imperial Orchestra', '_bLZsfR8pdY']],
      sky: 'radial-gradient(ellipse at 50% 30%, #1e3a8a 0%, #0b1440 45%, #020617 100%)', petal: '#7dd3fc', wings: ['#7dd3fc', '#c4b5fd'], floaters: ['⭐', '🪐', '🚀', '✨', '🌠'],
      swarm: { main: ['#0b2a6b', '#4fb3ff', '#e6f7ff'], feat: ['#6f5bff', '#bfa8ff'], acc: ['#fef08a', '#ffffff'], sway: 1.5, swayHz: 0.08, twinkle: 0.9, items: [{ g: '🪐', u: 0.95, v: 0.1, s: 0.38 }] } },
    { id: 'fiesta', emoji: '💃', name: 'Fiesta Dance', desc: 'Hips swaying, cannot sit still. ¡Vamos a bailar!',
      songs: [['Tutu (cover)', 'Alma Zarza', '-5FLbHqHmw4']],
      sky: 'radial-gradient(ellipse at 50% 110%, #ffd166 0%, #ef476f 30%, #6a1b6e 65%, #200a26 100%)', petal: '#ff7b54', wings: ['#06d6a0', '#ffd166'], floaters: ['💃', '🎉', '🌶️', '🎶', '🪇'],
      swarm: { main: ['#6a1b3a', '#ff7b54', '#fff0d1'], feat: ['#06d6a0', '#a7f3d0'], acc: ['#ffd166', '#ff7b54'], shimmy: 0.06, shimmyHz: 0.9, sway: 5, swayHz: 0.9, items: [{ g: '🌺', u: 0.82, v: 0.05, s: 0.38 }] } },
    { id: 'silly', emoji: '🤪', name: 'Silly kkk Mode', desc: 'Giggles at 200%. Everything is funny. kkk kkk kkk',
      songs: [['แค่โสด (Kae Sod)', 'SOLOIST feat. Rap Isan', 'dNA1XVyYbLk']],
      sky: 'radial-gradient(ellipse at 50% 110%, #a3e635 0%, #d946ef 35%, #4c1d95 70%, #12052e 100%)', petal: '#a3e635', wings: ['#a3e635', '#f0abfc'], floaters: ['🤪', '😆', '🕺', '🍌', '😜'],
      swarm: { main: ['#4c1d95', '#e879f9', '#f7fee7'], feat: ['#84cc16', '#d9f99d'], acc: ['#a3e635', '#f0abfc'], tilt: 4, sway: 10, swayHz: 0.7, bounce: 0.03, bounceHz: 2, jitter: 2.5, items: [{ g: 'kkk', u: 0.5, v: -0.05, s: 0.6 }] } },
    { id: 'weirdo', emoji: '🙃', name: 'Crazy Weirdo', desc: 'Totally unhinged and proud of it, swinging from the chandelier like nobody is watching!',
      songs: [['Chandelier', 'Sia', '2vjPBrBU-TM']],
      sky: 'radial-gradient(ellipse at 50% 20%, #94a3b8 0%, #334155 35%, #0f172a 70%, #020617 100%)', petal: '#e2e8f0', wings: ['#e0f2fe', '#cbd5e1'], floaters: ['🙃', '🤡', '🦄', '🎭', '👽'],
      swarm: { main: ['#1e293b', '#a5c8e8', '#ffffff'], feat: ['#7dd3fc', '#e0f2fe'], acc: ['#ffffff', '#bae6fd'], pivotTop: true, sway: 7, swayHz: 0.35, twinkle: 0.7, jitter: 1.2, items: [{ g: '🙃', u: 0.5, v: -0.06, s: 0.34 }] } },
    { id: 'yodel', emoji: '🏔️', name: 'Yodel Giggles', desc: 'Yodel-ay-ee-hoo! Happy echoes bouncing off the mountains.',
      songs: [['That\'s Real Yodel', 'Sofia Shkidchenko', '49uYID_s7nY']],
      sky: 'radial-gradient(ellipse at 50% 110%, #86efac 0%, #22a06b 30%, #1e4f6b 65%, #0b1e33 100%)', petal: '#fde68a', wings: ['#fde68a', '#86efac'], floaters: ['🐐', '🏔️', '🧀', '🎶', '🐄'],
      swarm: { main: ['#14532d', '#86efac', '#f0fdf4'], feat: ['#38bdf8', '#bae6fd'], acc: ['#ffffff', '#fde68a'], bounce: 0.05, bounceHz: 1.6, sway: 3, swayHz: 0.8, items: [{ g: '🐐', u: 0.95, v: 0.12, s: 0.34 }] } },
  ];
  const radarStatus = [
    'Scanning smile curvature… 😊', 'Measuring kkk frequency… 😆', 'Checking pho levels… 🍜', 'Reading the eyebrow-ometer… 🤨',
    'Listening to her heartbeat… 💓', 'Asking the butterflies… 🦋', 'Consulting NASA mood satellites… 🛰️',
  ];
  let currentMood = null, currentSong = null, scanning = false;
  const songPlayer = $('#song-player'), musicToggle = $('#music-toggle'), chips = $('#mood-chips');
  const setMusicBox = (on) => { if (musicToggle.classList.contains('muted') === on) musicToggle.click(); };
  function playSong([title, artist, id]) {
    currentSong = id;
    $('#mood-song').innerHTML = '';
    $('#mood-song').append(`🎶 ${title} · ${artist}`);
    if (currentMood.songs.length > 1) {
      const nx = document.createElement('button');
      nx.className = 'mini-btn';
      nx.textContent = '⏭ other song';
      nx.addEventListener('click', () => playSong(currentMood.songs.find((s) => s[2] !== currentSong)));
      $('#mood-song').append(' ', nx);
    }
    songPlayer.classList.remove('hidden');
    if (location.protocol === 'file:') {
      songPlayer.innerHTML = `<a class="cute-btn small" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">▶ Play on YouTube ↗</a>`;
      return;
    }
    setMusicBox(false);
    songPlayer.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}?autoplay=1&rel=0&playsinline=1" title="${title}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>
      <a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">Open on YouTube ↗</a>`;
  }
  function applyMood(m, from) {
    currentMood = m;
    $('#mood-name').textContent = `${m.emoji} ${m.name}`;
    $('#mood-desc').textContent = m.desc;
    $('#radar-status').textContent = '📡 Mood detected!';
    chips.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.id === m.id));
    document.body.style.setProperty('--mood-petal', m.petal);
    document.body.style.setProperty('--wing-a', m.wings[0]);
    document.body.style.setProperty('--wing-b', m.wings[1]);
    $('#page-yes').dataset.mood = m.id;
    paintSky(m.sky, from);
    floaterSets.mood = m.floaters;
    floaterMode = 'mood';
    Swarm.setMood(m.swarm);
    Garden.sprinkle(8);
    if (typeof confetti === 'function' && confetti.shapeFromText) {
      const shapes = m.floaters.slice(0, 3).map((text) => confetti.shapeFromText({ text, scalar: 2 }));
      confetti({ particleCount: 40, spread: 160, origin: { y: 0.55 }, shapes, scalar: 2, startVelocity: 35 });
    }
    playSong(m.songs[(Math.random() * m.songs.length) | 0]);
  }
  moods.forEach((m) => {
    const b = document.createElement('button');
    b.className = 'mood-chip';
    b.dataset.id = m.id;
    b.textContent = `${m.emoji} ${m.name}`;
    b.addEventListener('click', () => { if (!scanning) applyMood(m, b); });
    chips.appendChild(b);
  });
  $('#radar-btn').addEventListener('click', async () => {
    if (scanning) return;
    scanning = true;
    const panel = $('#radar-panel'), btn = $('#radar-btn');
    panel.classList.remove('hidden');
    panel.classList.add('scanning');
    $('#mood-name').textContent = ''; $('#mood-desc').textContent = '';
    btn.disabled = true;
    const order = [...radarStatus].sort(() => Math.random() - 0.5).slice(0, 4);
    for (const line of order) {
      $('#radar-status').textContent = line;
      Music.beep(880, 0.06, 'sine', 0.05);
      await sleep(650);
    }
    const options = moods.filter((m) => m !== currentMood);
    const m = options[(Math.random() * options.length) | 0];
    panel.classList.remove('scanning');
    Music.beep(1320, 0.15, 'sine', 0.07);
    applyMood(m, $('.mini-radar'));
    chips.classList.remove('hidden');
    btn.disabled = false;
    btn.textContent = '📡 Scan her mood again';
    scanning = false;
  });
  musicToggle.addEventListener('click', () => {
    const on = Music.toggle();
    musicToggle.classList.toggle('muted', !on);
    if (on && songPlayer.querySelector('iframe')) { songPlayer.innerHTML = ''; songPlayer.classList.add('hidden'); }
  });
})();
