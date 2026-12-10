import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useFx } from '../lib/fx';

const noop = () => () => {};

/**
 * Targeting reticle that trails the pointer, with a coordinate readout. Over elements
 * with data-cursor="Label" it locks on and shows the label. Fine pointers only, off in Low-FX.
 */
export default function Cursor() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 600, damping: 42, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 600, damping: 42, mass: 0.5 });
  const [label, setLabel] = useState('');
  const { lowFx } = useFx();
  // false during the server render and hydration, then read from the browser.
  const fine = useSyncExternalStore(
    noop,
    () => window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    () => false,
  );
  const enabled = fine && !lowFx;
  const labelRef = useRef('');
  const coordRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      if (coordRef.current) coordRef.current.textContent = `X${String(Math.round(e.clientX)).padStart(4, '0')} Y${String(Math.round(e.clientY)).padStart(4, '0')}`;
      const next = e.target.closest?.('[data-cursor]')?.getAttribute('data-cursor') ?? '';
      if (next !== labelRef.current) {
        labelRef.current = next;
        setLabel(next);
      }
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <motion.div className={`reticle ${label ? 'is-lock' : ''}`} style={{ x: sx, y: sy }} aria-hidden="true">
      <span className="reticle__ring" />
      <span className="reticle__dot" />
      <span className="reticle__read">
        <b ref={coordRef} />
        {label && <em>{label}</em>}
      </span>
    </motion.div>
  );
}
