import { useSyncExternalStore } from 'react';

// Visitor preferences for the HUD effects, kept in localStorage.
// lowFx: turns off glitch, scanlines, scramble, reticle, smooth scroll and WebGL motion.
// sound: UI blips (src/lib/sfx.js) and background theme (src/lib/music.js). On by default;
// browsers only let it be heard after the visitor's first click, tap or key press.
// The inline script in index.html sets html[data-fx] before first paint from the same key.

const KEY = 'sr-fx';
const SERVER = { lowFx: false, sound: true };
const listeners = new Set();
let state = null;

function read() {
  if (state) return state;
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    /* ignore */
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  state = { lowFx: saved.lowFx ?? reduce, sound: saved.sound ?? true };
  return state;
}

function write(next) {
  state = { ...read(), ...next };
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* ignore */
  }
  document.documentElement.dataset.fx = state.lowFx ? 'low' : 'full';
  listeners.forEach((l) => l());
}

export const subscribeFx = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** { lowFx, sound } — server and hydration render see the defaults, then the saved values. */
export const useFx = () => useSyncExternalStore(subscribeFx, read, () => SERVER);

export const getFx = () => (typeof window === 'undefined' ? SERVER : read());
export const setLowFx = (lowFx) => write({ lowFx });
export const setSound = (sound) => write({ sound });
export const toggleLowFx = () => setLowFx(!read().lowFx);
export const toggleSound = () => setSound(!read().sound);
