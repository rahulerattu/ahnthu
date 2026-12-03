// Background music: plays assets/music.mp3 if present, otherwise a synthesized music-box love song.
const Music = (() => {
  let ctx = null, master = null, timer = null, audioEl = null, playing = false, mode = null;

  const NOTE = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, C3: 130.81, F3: 174.61, G3: 196.0, A3: 220.0, E3: 164.81 };

  // [note, beats]
  const melody = [
    ['E5', 1], ['G5', 1], ['A5', 2], ['G5', 1], ['E5', 1], ['D5', 2],
    ['C5', 1], ['D5', 1], ['E5', 1], ['G5', 1], ['E5', 2], [null, 2],
    ['A4', 1], ['C5', 1], ['E5', 2], ['D5', 1], ['C5', 1], ['A4', 2],
    ['G4', 1], ['A4', 1], ['C5', 1], ['D5', 1], ['C5', 3], [null, 1],
  ];
  const chords = [['C3', 'E4', 'G4'], ['A3', 'C5', 'E4'], ['F3', 'A4', 'C5'], ['G3', 'B4', 'D5']];
  const BEAT = 0.32;

  function tone(freq, start, dur, type = 'sine', vol = 0.18) {
    const o = ctx.createOscillator(), g = ctx.createGain(), o2 = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 2; // bell-like overtone
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
    g2.gain.setValueAtTime(vol * 0.25, start);
    g2.gain.exponentialRampToValueAtTime(0.0005, start + dur * 0.6);
    o.connect(g).connect(master); o2.connect(g2).connect(master);
    o.start(start); o2.start(start); o.stop(start + dur + 0.05); o2.stop(start + dur + 0.05);
  }

  function scheduleLoop(t0) {
    let t = t0;
    melody.forEach(([n, b]) => { if (n) tone(NOTE[n], t, b * BEAT * 1.8, 'triangle', 0.16); t += b * BEAT; });
    const barLen = 8 * BEAT;
    chords.forEach((c, i) => {
      for (let k = 0; k < 8; k++) {
        const note = c[k % c.length];
        tone(NOTE[note] * (k % 2 ? 1 : 0.5), t0 + i * barLen + k * BEAT, BEAT * 2.2, 'sine', 0.07);
      }
    });
    return t0 + chords.length * barLen;
  }

  function startSynth() {
    mode = 'synth';
    let next = ctx.currentTime + 0.1;
    const tick = () => {
      if (!playing) return;
      if (next - ctx.currentTime < 1.5) next = scheduleLoop(next);
      timer = setTimeout(tick, 400);
    };
    tick();
  }

  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function start() {
    unlock();
    if (playing) return;
    playing = true;
    audioEl = new Audio('assets/music.mp3');
    audioEl.loop = true;
    audioEl.volume = 0.7;
    audioEl.play().then(() => { mode = 'file'; }).catch(() => { audioEl = null; if (ctx && playing) startSynth(); });
  }

  function toggle() {
    if (!ctx && !audioEl) return start();
    if (playing) {
      playing = false;
      clearTimeout(timer);
      if (audioEl) audioEl.pause();
      if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
    } else {
      playing = true;
      if (mode === 'file' && audioEl) audioEl.play();
      else {
        // fresh output so notes queued before muting stay silent
        master.disconnect();
        master = ctx.createGain();
        master.gain.value = 0.9;
        master.connect(ctx.destination);
        startSynth();
      }
    }
    return playing;
  }

  // Short SFX for the alarm / UI.
  function beep(freq = 880, dur = 0.12, type = 'square', vol = 0.05) {
    unlock();
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + dur + 0.02);
  }

  let noiseBuf = null;
  function noise(start, dur, { vol = 0.06, from = 800, to = 3000, q = 1.2 } = {}) {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf;
    f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(from, start);
    f.frequency.exponentialRampToValueAtTime(to, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    src.connect(f).connect(g).connect(ctx.destination);
    src.start(start, Math.random() * 0.5); src.stop(start + dur + 0.05);
  }
  function blip(freq, start, dur, { type = 'sine', vol = 0.06, to = null } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (to) o.frequency.exponentialRampToValueAtTime(to, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(ctx.destination);
    o.start(start); o.stop(start + dur + 0.02);
  }
  const arp = (t, notes, gap, opts) => notes.forEach((f, i) => blip(f, t + i * gap, 0.5, { type: 'triangle', vol: 0.05, ...opts }));

  // Sound effects for clicks and story moments.
  function sfx(name) {
    unlock();
    if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    switch (name) {
      case 'pop': blip(520, t, 0.09, { to: 980, vol: 0.07 }); break;
      case 'tick': blip(1400, t, 0.05, { vol: 0.05 }); blip(2100, t + 0.04, 0.07, { vol: 0.04 }); break;
      case 'flip': noise(t, 0.18, { vol: 0.08, from: 600, to: 4000 }); blip(1500, t + 0.15, 0.06, { vol: 0.04 }); break;
      case 'whoosh': noise(t, 0.45, { vol: 0.05, from: 300, to: 2500, q: 0.8 }); break;
      case 'paper': for (let i = 0; i < 4; i++) noise(t + i * 0.07, 0.12, { vol: 0.06, from: 2500 + i * 400, to: 5000, q: 2 }); break;
      case 'chime': arp(t, [1046.5, 1318.5, 1568, 2093], 0.09, { type: 'sine', vol: 0.05 }); break;
      case 'sparkle': arp(t, [1568, 2093, 2637, 3136, 2637], 0.05, { type: 'sine', vol: 0.035 }); break;
      case 'unlock': blip(400, t, 0.08, { type: 'square', vol: 0.03 }); arp(t + 0.1, [523, 659, 784, 1046], 0.08); break;
      case 'fanfare': arp(t, [523, 659, 784, 1046, 784, 1046, 1318], 0.11, { vol: 0.06 }); noise(t + 0.7, 0.6, { vol: 0.04, from: 4000, to: 8000 }); break;
    }
  }

  return { start, toggle, beep, sfx, unlock, isPlaying: () => playing };
})();
