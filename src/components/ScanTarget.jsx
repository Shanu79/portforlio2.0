import { useRef, useState } from 'react';
import { sfx } from '../lib/sfx';
import { getFx } from '../lib/fx';

/**
 * Optics-style target lock around its child: on hover or keyboard focus, corner brackets
 * snap in and a scan bar fills, then the spec readout lights up. The specs are always in
 * the DOM (and visible), so nothing depends on hovering.
 */
export default function ScanTarget({ children, specs = [], label = 'TARGET', className = '' }) {
  const [state, setState] = useState('idle');
  const timer = useRef(0);

  const start = () => {
    if (state !== 'idle') return;
    if (getFx().lowFx) {
      setState('locked');
      return;
    }
    setState('scanning');
    sfx('scan');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('locked'), 650);
  };

  const stop = (e) => {
    if (e.type === 'blur' && e.currentTarget.contains(e.relatedTarget)) return;
    clearTimeout(timer.current);
    setState('idle');
  };

  return (
    <div className={`scan is-${state} ${className}`} onPointerEnter={start} onPointerLeave={stop} onFocus={start} onBlur={stop}>
      <div className="scan__target">
        {children}
        <span className="scan__b scan__b--tl" aria-hidden="true" />
        <span className="scan__b scan__b--tr" aria-hidden="true" />
        <span className="scan__b scan__b--bl" aria-hidden="true" />
        <span className="scan__b scan__b--br" aria-hidden="true" />
        <span className="scan__status" aria-hidden="true">
          {state === 'locked' ? `${label} // LOCKED` : 'SCANNING…'}
          <i />
        </span>
      </div>
      {specs.length > 0 && (
        <dl className="scan__specs">
          {specs.map((s) => (
            <div key={s.k}>
              <dt>{s.k}</dt>
              <dd>{s.v}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
