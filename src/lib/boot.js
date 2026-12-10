import { useSyncExternalStore } from 'react';

// The glitch boot screen lives in index.html (inline styles + script) so it paints before
// the app loads. While it runs, <html> has the "boot" class; when it ends it fires "sr:booted".

const subscribe = (cb) => {
  window.addEventListener('sr:booted', cb);
  return () => window.removeEventListener('sr:booted', cb);
};

/** false while the boot screen is showing; true on the server and once it has gone. */
export const useBooted = () =>
  useSyncExternalStore(subscribe, () => !document.documentElement.classList.contains('boot'), () => true);

/** Shows the boot screen again on the next load. */
export function replayBoot() {
  try {
    sessionStorage.removeItem('sr-booted');
  } catch {
    /* ignore */
  }
  window.location.reload();
}
