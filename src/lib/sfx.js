import { getFx } from './fx';

// Tiny synthesized UI sounds (no audio files). Silent unless the visitor turns sound on.
let ctx = null;

function tone({ freq = 880, to = freq, dur = 0.06, type = 'square', gain = 0.035, delay = 0 }) {
  ctx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

const SOUNDS = {
  tick: () => tone({ freq: 1800, dur: 0.025, gain: 0.02 }),
  scan: () => tone({ freq: 420, to: 1400, dur: 0.35, type: 'sawtooth', gain: 0.018 }),
  confirm: () => {
    tone({ freq: 660, dur: 0.07 });
    tone({ freq: 990, dur: 0.1, delay: 0.08 });
  },
  error: () => tone({ freq: 220, to: 110, dur: 0.25, type: 'sawtooth', gain: 0.04 }),
  glitch: () => {
    for (let i = 0; i < 4; i++) tone({ freq: 200 + Math.random() * 2400, dur: 0.02, delay: i * 0.03, gain: 0.02 });
  },
};

/** Plays a named blip if sound is on. Safe to call anywhere on the client. */
export function sfx(name) {
  if (typeof window === 'undefined' || !getFx().sound) return;
  try {
    SOUNDS[name]?.();
  } catch {
    /* audio unavailable */
  }
}
