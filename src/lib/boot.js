import { useSyncExternalStore } from 'react';

// The glitch boot screen lives in index.html (inline styles + script) so it paints before
// the app loads. While it runs, <html> has the "boot" class; when it ends it fires "sr:booted".

const subscribe = (cb) => {
  window.addEventListener('sr:booted', cb);
  return () => window.removeEventListener('sr:booted', cb);
};

/**
 * true once no boot screen is in the way (right away if it never showed).
 * false on the server and during hydration, so nothing animates before we know.
 */
export const useBooted = () =>
  useSyncExternalStore(subscribe, () => !document.documentElement.classList.contains('boot'), () => false);

/** Shows the boot screen again on the next load. */
export function replayBoot() {
  try {
    sessionStorage.removeItem('sr-booted');
  } catch {
    /* ignore */
  }
  window.location.reload();
}
