import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Reveal from '../components/Reveal';
import { Check, Copy, FileText, Lock, Mail, WhatsApp } from '../components/icons';
import { sfx } from '../lib/sfx';
import { profile } from '../data/profile';
import '../styles/matrix.css';

const CODES = ['1C', 'E9', '55', 'BD', '7A', 'FF'];
const SIZE = 5;
const BUFFER = 6;
// Fixed first seed so the server HTML and the first client render match.
const FIRST_SEED = 1197;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random grid with the 3-code target planted along a valid row → column → row path. */
function makePuzzle(seed) {
  const r = rng(seed);
  const pick = (n) => Math.floor(r() * n);
  const grid = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => CODES[pick(CODES.length)]));
  const target = [0, 1, 2].map(() => CODES[pick(CODES.length)]);
  const c1 = pick(SIZE);
  const r2 = 1 + pick(SIZE - 1);
  const c3 = (c1 + 1 + pick(SIZE - 1)) % SIZE;
  grid[0][c1] = target[0];
  grid[r2][c1] = target[1];
  grid[r2][c3] = target[2];
  return { grid, target };
}

const containsRun = (buf, seq) => buf.some((_, i) => seq.every((s, j) => buf[i + j] === s));

/** How much of the target the end of the buffer already matches. */
function progressOf(buf, seq) {
  for (let k = Math.min(seq.length, buf.length); k > 0; k--) {
    if (seq.slice(0, k).every((s, j) => buf[buf.length - k + j] === s)) return k;
  }
  return 0;
}

export default function AccessMatrix() {
  const [seed, setSeed] = useState(FIRST_SEED);
  const [picks, setPicks] = useState([]);
  const [focus, setFocus] = useState({ r: 0, c: 0 });
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const cells = useRef({});
  const { grid, target } = useMemo(() => makePuzzle(seed), [seed]);

  const buffer = picks.map(({ r, c }) => grid[r][c]);
  const won = containsRun(buffer, target);
  const step = picks.length;
  const rowTurn = step % 2 === 0;
  const activeRow = rowTurn ? (step === 0 ? 0 : picks[step - 1].r) : -1;
  const activeCol = rowTurn ? -1 : picks[step - 1].c;
  const used = (r, c) => picks.some((p) => p.r === r && p.c === c);
  const selectable = (r, c) => !won && step < BUFFER && !used(r, c) && (rowTurn ? r === activeRow : c === activeCol);
  const anyMove = grid.some((row, r) => row.some((_, c) => selectable(r, c)));
  const lost = !won && (step >= BUFFER || !anyMove);
  const matched = won ? target.length : progressOf(buffer, target);
  const status = won ? 'won' : lost ? 'lost' : 'idle';

  const choose = (r, c) => {
    if (!selectable(r, c)) {
      sfx('error');
      return;
    }
    const next = [...picks, { r, c }];
    setPicks(next);
    const nextBuf = next.map((p) => grid[p.r][p.c]);
    if (containsRun(nextBuf, target)) {
      sfx('confirm');
      setOpen(true);
    } else sfx('tick');
  };

  const reset = () => {
    setSeed(Math.floor(Math.random() * 1e9));
    setPicks([]);
    setFocus({ r: 0, c: 0 });
    sfx('glitch');
  };

  const moveFocus = (r, c) => {
    const next = { r: (r + SIZE) % SIZE, c: (c + SIZE) % SIZE };
    setFocus(next);
    cells.current[`${next.r}-${next.c}`]?.focus();
  };

  const onKeyDown = (e, r, c) => {
    const moves = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (moves[e.key]) {
      e.preventDefault();
      moveFocus(r + moves[e.key][0], c + moves[e.key][1]);
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.links.email}`;
    }
  };

  const hint = won
    ? 'ACCESS GRANTED. Channel open.'
    : lost
      ? 'ACCESS DENIED. Buffer overflow. Reset to try a new matrix.'
      : rowTurn
        ? `Pick a code from row ${activeRow + 1}.`
        : `Pick a code from column ${activeCol + 1}.`;

  return (
    <section id="matrix" className="section matrix" aria-labelledby="matrix-title">
      <div className="wrap">
        <Reveal className="matrix__head">
          <p className="eyebrow">
            Access matrix <b>// optional side job</b>
          </p>
          <h2 id="matrix-title" className="section-title">
            Crack the <span className="hl">backdoor</span>
          </h2>
          <p className="matrix__lede muted">
            Build the target sequence in the buffer. Start on the highlighted top row, then alternate: the column of your last pick, then its row, and so on. Solve it to open a direct line to
            me. Or bypass it; no judgement.
          </p>
        </Reveal>

        <div className="matrix__grid">
          <Reveal className="matrix__board panel" data-status={status}>
            <div className="matrix__bar" aria-hidden="true">
              <span>CODE_MATRIX</span>
              <span>{status === 'won' ? 'BREACHED' : status === 'lost' ? 'LOCKED OUT' : 'AWAITING INPUT'}</span>
            </div>
            <div className="matrix__cells" role="group" aria-label="Code matrix, 5 by 5. Use arrow keys to move and Enter to pick.">
              {grid.map((row, r) =>
                row.map((code, c) => {
                  const isUsed = used(r, c);
                  const can = selectable(r, c);
                  const inLine = !won && !lost && (r === activeRow || c === activeCol);
                  return (
                    <button
                      key={`${r}-${c}`}
                      ref={(el) => {
                        cells.current[`${r}-${c}`] = el;
                      }}
                      type="button"
                      tabIndex={focus.r === r && focus.c === c ? 0 : -1}
                      className={`matrix__cell ${inLine ? 'is-line' : ''} ${isUsed ? 'is-used' : ''}`}
                      aria-disabled={!can}
                      aria-label={`Row ${r + 1}, column ${c + 1}: ${isUsed ? 'used' : code}${can ? '' : ', not available'}`}
                      onClick={() => {
                        setFocus({ r, c });
                        choose(r, c);
                      }}
                      onKeyDown={(e) => onKeyDown(e, r, c)}
                      onMouseEnter={() => can && sfx('tick')}
                    >
                      {isUsed ? '[ ]' : code}
                    </button>
                  );
                }),
              )}
            </div>
          </Reveal>

          <Reveal className="matrix__side" delay={0.08}>
            <div className="matrix__box panel">
              <p className="tag">Target sequence</p>
              <ol className="matrix__seq" aria-label={`Target: ${target.join(' ')}`}>
                {target.map((t, i) => (
                  <li key={i} className={i < matched ? 'is-hit' : ''}>
                    {t}
                  </li>
                ))}
              </ol>
              <p className="tag">
                Buffer {step}/{BUFFER}
              </p>
              <ol className="matrix__buffer" aria-label={`Buffer: ${buffer.join(' ') || 'empty'}`}>
                {Array.from({ length: BUFFER }, (_, i) => (
                  <li key={i}>{buffer[i] ?? ''}</li>
                ))}
              </ol>
              <p className={`matrix__hint is-${status}`} role="status">
                {hint}
              </p>
              <div className="matrix__actions">
                <button type="button" className="btn" onClick={reset}>
                  Reset matrix
                </button>
                {!open && (
                  <button
                    type="button"
                    className="btn btn-red"
                    onClick={() => {
                      setOpen(true);
                      sfx('glitch');
                    }}
                  >
                    Bypass
                  </button>
                )}
              </div>
            </div>

            <AnimatePresence>
              {open && (
                <motion.div
                  initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
                  animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                <div className="matrix__channel panel panel--yellow">
                  <p className="tag">
                    <Lock width={12} height={12} /> {won ? 'Channel unlocked' : 'Channel bypassed'}
                  </p>
                  <p className="matrix__channel-title">{won ? 'Nice work. Here’s my direct line.' : 'Fair enough. Here’s my direct line.'}</p>
                  <ul>
                    <li>
                      <a href={`mailto:${profile.links.email}`}>
                        <Mail width={16} height={16} /> {profile.links.email}
                      </a>
                      <button type="button" onClick={copyEmail} aria-label="Copy email address">
                        {copied ? <Check width={15} height={15} /> : <Copy width={15} height={15} />}
                        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </li>
                    <li>
                      <a href={profile.links.whatsapp} target="_blank" rel="noreferrer">
                        <WhatsApp width={16} height={16} /> WhatsApp
                      </a>
                    </li>
                    <li>
                      <a href={profile.links.resume} target="_blank" rel="noreferrer">
                        <FileText width={16} height={16} /> Résumé
                      </a>
                    </li>
                  </ul>
                </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
