export const Audio8 = (() => {
  let actx = null, master = null, sfxOn = true, musicOn = false, musicTimer = null, step = 0;

  function ensure() {
    if (actx) return;
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain();
    master.gain.value = 0.18;
    master.connect(actx.destination);
  }

  function blip(freq, dur, type = 'square', vol = 0.25, slide = 0) {
    if (!sfxOn || !actx) return;
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, actx.currentTime);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), actx.currentTime + dur);
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g);
    g.connect(master);
    o.start();
    o.stop(actx.currentTime + dur + 0.02);
  }

  function noise(dur, vol = 0.3) {
    if (!sfxOn || !actx) return;
    const n = actx.createBufferSource(), b = actx.createBuffer(1, actx.sampleRate * dur, actx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    n.buffer = b;
    const g = actx.createGain();
    g.gain.value = vol;
    n.connect(g);
    g.connect(master);
    n.start();
  }

  const SEQ = [0, 7, 12, 7, 3, 7, 10, 7];

  function musicStep() {
    if (!musicOn || !actx) return;
    const base = 130.81;
    const f = base * Math.pow(2, SEQ[step % SEQ.length] / 12);
    blip(f, 0.18, 'triangle', 0.10);
    if (step % 4 === 0) blip(base / 2, 0.22, 'square', 0.06);
    step++;
  }

  return {
    unlock() { ensure(); if (actx && actx.state === 'suspended') actx.resume(); },
    shoot() { blip(880, 0.05, 'square', 0.10, -300); },
    spread() { blip(1040, 0.06, 'square', 0.12, -200); },
    explode() { noise(0.22, 0.25); blip(180, 0.18, 'sawtooth', 0.18, -120); },
    hit() { noise(0.3, 0.3); blip(120, 0.3, 'square', 0.25, -80); },
    shield() { blip(420, 0.18, 'sine', 0.2, 300); },
    absorb() { blip(660, 0.04, 'sine', 0.08, 200); },
    warn() { blip(220, 0.5, 'square', 0.18); },
    clear() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.18, 'square', 0.18), i * 120)); },
    boss() { [1047, 784, 659, 523].forEach((f, i) => setTimeout(() => blip(f, 0.3, 'square', 0.2), i * 160)); },
    setSfx(v) { sfxOn = v; },
    setMusic(v) {
      musicOn = v;
      ensure();
      if (v) { if (!musicTimer) musicTimer = setInterval(musicStep, 180); }
      else { if (musicTimer) { clearInterval(musicTimer); musicTimer = null; } }
    }
  };
})();
