import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { getFx } from './fx';

let lenis = null;

const reducedMotion = () => getFx().lowFx || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Starts Lenis smooth scrolling (skipped for reduced motion and Low-FX). Returns a cleanup. */
export function startSmoothScroll() {
  if (reducedMotion()) return () => {};
  lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: false });
  let raf = requestAnimationFrame(function loop(t) {
    lenis.raf(t);
    raf = requestAnimationFrame(loop);
  });
  return () => {
    cancelAnimationFrame(raf);
    lenis.destroy();
    lenis = null;
  };
}

/** Scrolls to a section id ('top' for the page start), moving focus for keyboard users. */
export function scrollToId(id) {
  const el = id === 'top' ? document.body : document.getElementById(id);
  if (!el) {
    // Not on this page (e.g. a case study): go to the home page section.
    window.location.href = id === 'top' ? '/' : `/#${id}`;
    return;
  }
  const offset = id === 'top' ? 0 : -72;
  if (lenis) lenis.scrollTo(id === 'top' ? 0 : el, { offset });
  else if (id === 'top') window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
  else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`);
  if (id !== 'top') {
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
}

/** Intercepts same-page anchor clicks so they use the smooth scroller. */
export function handleAnchorClick(event) {
  const href = event.currentTarget.getAttribute('href');
  if (!href?.startsWith('#')) return;
  event.preventDefault();
  scrollToId(href.slice(1) || 'top');
}
