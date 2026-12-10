import { useSyncExternalStore } from 'react';

// Visitor preferences for the HUD effects, kept in localStorage.
// lowFx: turns off glitch, scanlines, scramble, reticle, smooth scroll and WebGL motion.
// sound: opt-in UI blips (src/lib/sfx.js).
// The inline script in index.html sets html[data-fx] before first paint from the same key.

const KEY = 'sr-fx';
const SERVER = { lowFx: false, sound: false };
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
  state = { lowFx: saved.lowFx ?? reduce, sound: saved.sound ?? false };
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

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** { lowFx, sound } — server and hydration render see the defaults, then the saved values. */
export const useFx = () => useSyncExternalStore(subscribe, read, () => SERVER);

export const getFx = () => (typeof window === 'undefined' ? SERVER : read());
export const setLowFx = (lowFx) => write({ lowFx });
export const setSound = (sound) => write({ sound });
export const toggleLowFx = () => setLowFx(!read().lowFx);
export const toggleSound = () => setSound(!read().sound);
