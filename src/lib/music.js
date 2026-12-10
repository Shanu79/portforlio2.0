import { getFx, subscribeFx } from './fx';

// Background theme, tied to the same opt-in sound toggle as the UI blips.
// Starts at 1:23, creeps in, and tops out well below the file's own level.
// The volume goes through a WebAudio gain node because iOS ignores audio.volume.

const SRC = encodeURI('/V (Cyberpunk 2077 Soundtrack).mp3');
const START = 83; // seconds into the track (1:23)
const MAX_GAIN = 0.2; // 20% of the file's level (about -14 dB)
const FADE_IN = [
  [MAX_GAIN * 0.2, 6], // [gain, seconds from now]: barely there for the first 6s,
  [MAX_GAIN, 16], // then up to the cap by 16s
];
const RETURN_FADE = [[MAX_GAIN, 3]]; // after a page change, tab switch or loop
const POSITION_KEY = 'sr-music';
const GESTURES = ['click', 'keydown', 'touchend'];

let audio = null;
let ctx = null;
let gain = null;
let playing = false;
let heard = false;
let pauseTimer = 0;

function savedPosition() {
  try {
    return Number(sessionStorage.getItem(POSITION_KEY)) || 0;
  } catch {
    return 0;
  }
}

function ramp(points) {
  const now = ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(gain.gain.value, now);
  points.forEach(([value, after]) => gain.gain.linearRampToValueAtTime(value, now + after));
}

function setup() {
  if (audio) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  gain = ctx.createGain();
  gain.gain.value = 0;
  audio = new Audio(SRC);
  ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);

  const saved = savedPosition();
  heard = saved > START;
  audio.currentTime = heard ? saved : START;

  // Loop from 1:23, not from the top.
  audio.addEventListener('ended', () => {
    audio.currentTime = START;
    gain.gain.value = 0;
    audio.play().then(() => ramp(RETURN_FADE), () => {});
  });
}

// A saved "sound on" can't autoplay on a fresh page load, so start on the first interaction.
const onGesture = (event) => {
  // If that first interaction is on the speaker button, it means "play", not "mute":
  // swallow the click so the button doesn't toggle sound off.
  if (event.target.closest?.('[data-sound-toggle]')) {
    if (event.type !== 'click') return;
    event.stopPropagation();
  }
  stopWaiting();
  sync();
};
const waitForGesture = () => GESTURES.forEach((e) => window.addEventListener(e, onGesture, true));
const stopWaiting = () => GESTURES.forEach((e) => window.removeEventListener(e, onGesture, true));

async function start() {
  setup();
  playing = true;
  clearTimeout(pauseTimer);
  try {
    // Both calls must happen synchronously inside the click that turned sound on.
    const resumed = ctx.resume();
    await audio.play();
    await Promise.race([resumed, new Promise((r) => setTimeout(r, 300))]);
    if (ctx.state !== 'running') throw new Error('blocked');
  } catch {
    playing = false;
    audio.pause();
    if (getFx().sound) waitForGesture();
    return;
  }
  if (!playing) return; // switched off while loading
  ramp(heard ? RETURN_FADE : FADE_IN);
  heard = true;
}

function stop() {
  if (!playing) return;
  playing = false;
  ramp([[0, 0.4]]);
  pauseTimer = setTimeout(() => audio.pause(), 450);
}

function sync() {
  if (!getFx().sound || document.hidden) stop();
  else if (!playing) start();
}

/** Call once on the client. Plays only while the visitor has sound on and the tab is visible. */
export function initMusic() {
  subscribeFx(sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', () => {
    if (!audio || !heard) return;
    try {
      sessionStorage.setItem(POSITION_KEY, String(audio.currentTime));
    } catch {
      /* ignore */
    }
  });
  sync();
}
