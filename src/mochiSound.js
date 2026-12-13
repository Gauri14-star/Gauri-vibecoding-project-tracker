// Mochi's sounds, synthesised live with the Web Audio API (no audio files needed).
// Browsers only allow sound after the user has clicked or pressed a key once,
// so sounds before that are silently skipped. The mute choice is saved in localStorage.
const KEY = 'fetchpup.sound';
let ctx = null;

export function isMuted() {
  try {
    return localStorage.getItem(KEY) === 'off';
  } catch {
    return false;
  }
}

export function setMuted(muted) {
  try {
    localStorage.setItem(KEY, muted ? 'off' : 'on');
  } catch {
    /* storage blocked: keep the in-memory default */
  }
}

function audio() {
  if (isMuted()) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One short tone with a pitch glide and a soft volume envelope.
function tone(ac, { at = 0, from, to, dur, type = 'triangle', vol = 0.14, filter = 2400 }) {
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const lp = ac.createBiquadFilter();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  lp.type = 'lowpass';
  lp.frequency.value = filter;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(lp).connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// A little puppy "yip": quick rise and fall in pitch.
function yip(ac, at = 0, base = 760) {
  tone(ac, { at, from: base, to: base * 1.55, dur: 0.06, type: 'sawtooth', vol: 0.09, filter: 1800 });
  tone(ac, { at: at + 0.06, from: base * 1.55, to: base * 0.8, dur: 0.09, type: 'sawtooth', vol: 0.08, filter: 1600 });
}

export const sounds = {
  // Clicked / petted: two yips.
  bark() {
    const ac = audio();
    if (!ac) return;
    yip(ac, 0, 740);
    yip(ac, 0.18, 880);
  },
  // Task shipped: yip + rising happy chime.
  happy() {
    const ac = audio();
    if (!ac) return;
    yip(ac, 0, 820);
    [1047, 1319, 1568, 2093].forEach((f, i) => tone(ac, { at: 0.18 + i * 0.07, from: f, to: f, dur: 0.14, type: 'sine', vol: 0.1 }));
  },
  // New task / copied: a soft bubbly pop.
  pop() {
    const ac = audio();
    if (!ac) return;
    tone(ac, { from: 520, to: 980, dur: 0.1, type: 'sine', vol: 0.12 });
  },
  // Deleted / prompt did not work: a small sad whine.
  whine() {
    const ac = audio();
    if (!ac) return;
    tone(ac, { from: 980, to: 620, dur: 0.45, type: 'triangle', vol: 0.08 });
  },
  // Overdue: an "uh-oh" (two falling notes) and a worried little whimper.
  uhoh() {
    const ac = audio();
    if (!ac) return;
    tone(ac, { from: 784, to: 784, dur: 0.16, type: 'square', vol: 0.06, filter: 1300 });
    tone(ac, { at: 0.2, from: 587, to: 554, dur: 0.3, type: 'square', vol: 0.06, filter: 1300 });
    tone(ac, { at: 0.55, from: 1100, to: 820, dur: 0.3, type: 'triangle', vol: 0.06 });
  },
  // Urgent (due today or tomorrow): a quick "hurry hurry" double beep and a yip.
  hurry() {
    const ac = audio();
    if (!ac) return;
    tone(ac, { from: 1175, to: 1175, dur: 0.08, type: 'square', vol: 0.05, filter: 2000 });
    tone(ac, { at: 0.12, from: 1175, to: 1175, dur: 0.08, type: 'square', vol: 0.05, filter: 2000 });
    yip(ac, 0.28, 900);
  },
  // Waking up: a sleepy yawn.
  yawn() {
    const ac = audio();
    if (!ac) return;
    tone(ac, { from: 420, to: 640, dur: 0.25, type: 'sine', vol: 0.08 });
    tone(ac, { at: 0.25, from: 640, to: 260, dur: 0.45, type: 'sine', vol: 0.07 });
  },
};
