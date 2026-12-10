import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { profile } from '../data/profile';
import { projects } from '../data/projects';
import { scrollToId } from '../lib/smoothScroll';
import { getFx, toggleLowFx, toggleSound } from '../lib/fx';
import { sfx } from '../lib/sfx';
import { replayBoot } from '../lib/boot';
import { ArrowUpRight, Copy, Layers, User, Chat, Home, FileText, LinkedIn, GitHub, Zap, Volume, Lock } from './icons';

const open = (url) => window.open(url, '_blank', 'noopener,noreferrer');
const slugCode = (name) => name.toUpperCase().replace(/[^A-Z0-9]+/g, '_');

function buildCommands(notify) {
  return [
    { group: 'Jump', label: 'JACK_IN', hint: 'Home', icon: Home, run: () => scrollToId('top') },
    { group: 'Jump', label: 'ACCESS_MATRIX', hint: 'Hidden contact puzzle', icon: Lock, run: () => scrollToId('matrix') },
    { group: 'Jump', label: 'BREACH_PROJECTS', hint: 'Selected work', icon: Layers, run: () => scrollToId('work') },
    ...projects.map((p) => ({ group: 'Jump', label: `TRACE_${slugCode(p.name)}`, hint: p.name, icon: Layers, run: () => scrollToId(p.id) })),
    ...projects.map((p) => ({
      group: 'Jump',
      label: `OPEN_DOSSIER_${slugCode(p.name)}`,
      hint: `${p.name} case study`,
      icon: FileText,
      run: () => (window.location.href = `/work/${p.slug}/`),
    })),
    { group: 'Jump', label: 'PING_ABOUT', hint: 'About & experience', icon: User, run: () => scrollToId('about') },
    { group: 'Jump', label: 'OPEN_CHANNEL', hint: 'Contact', icon: Chat, run: () => scrollToId('contact') },
    {
      group: 'Execute',
      label: 'COPY_ADDRESS',
      hint: profile.links.email,
      icon: Copy,
      keep: true,
      run: () => navigator.clipboard.writeText(profile.links.email).then(() => notify('ADDRESS COPIED TO CLIPBOARD')),
    },
    { group: 'Execute', label: 'VIEW_RESUME', hint: 'View résumé', icon: FileText, run: () => open(profile.links.resume) },
    {
      group: 'System',
      label: 'TOGGLE_FX',
      hint: 'Visual effects on/off',
      icon: Zap,
      keep: true,
      run: () => {
        toggleLowFx();
        notify(getFx().lowFx ? 'FX: LOW — static mode' : 'FX: FULL');
      },
    },
    {
      group: 'System',
      label: 'TOGGLE_AUDIO',
      hint: 'Interface sounds on/off',
      icon: Volume,
      keep: true,
      run: () => {
        toggleSound();
        notify(getFx().sound ? 'AUDIO: ON' : 'AUDIO: OFF');
      },
    },
    { group: 'System', label: 'REPLAY_BOOT', hint: 'Watch the boot screen again', icon: Zap, run: replayBoot },
    { group: 'Uplinks', label: 'LINKEDIN', hint: 'Profile', icon: LinkedIn, run: () => open(profile.links.linkedin) },
    { group: 'Uplinks', label: 'GITHUB', hint: 'Shanu79', icon: GitHub, run: () => open(profile.links.github) },
    ...projects.flatMap((p) =>
      p.links.map((l) => ({ group: 'Uplinks', label: slugCode(`${p.name} ${l.label}`), hint: l.label, icon: ArrowUpRight, run: () => open(l.href) })),
    ),
  ];
}

/** ⌘K / Ctrl+K console to jump around the site, copy contact details and switch effects. */
export default function CommandPalette({ open: isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const [toast, setToast] = useState('');
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const commands = useMemo(() => buildCommands(setToast), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? commands.filter((c) => `${c.label} ${c.hint ?? ''} ${c.group}`.toLowerCase().replace(/_/g, ' ').includes(q.replace(/_/g, ' '))) : commands;
    return list.map((c, i) => ({ ...c, header: i === 0 || list[i - 1].group !== c.group ? c.group : null }));
  }, [commands, query]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement;
    requestAnimationFrame(() => inputRef.current?.focus());
    return () => previous?.focus?.();
  }, [isOpen]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(id);
  }, [toast]);

  const close = () => {
    onClose();
    setQuery('');
    setIndex(0);
  };

  const run = (cmd) => {
    if (!cmd) return;
    sfx('confirm');
    if (!cmd.keep) close();
    cmd.run();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % Math.max(results.length, 1);
      setIndex(next);
      sfx('tick');
      listRef.current?.querySelector(`[data-index="${next}"]`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      run(results[index]);
    } else if (e.key === 'Tab') {
      e.preventDefault();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onMouseDown={(e) => e.target === e.currentTarget && close()}
        >
          <motion.div
            className="palette__box panel"
            role="dialog"
            aria-modal="true"
            aria-label="Command console"
            initial={{ opacity: 0, scaleY: 0.4 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0.6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={onKeyDown}
          >
            <div className="palette__bar" aria-hidden="true">
              <span>DAEMON_CONSOLE v4.2</span>
              <span>SESSION // GUEST</span>
            </div>
            <div className="palette__search">
              <span className="palette__prompt" aria-hidden="true">
                &gt;
              </span>
              <input
                ref={inputRef}
                autoFocus
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setIndex(0);
                }}
                placeholder="run daemon… (try “contact” or “depthflow”)"
                aria-label="Search commands"
                role="combobox"
                aria-expanded="true"
                aria-controls="palette-list"
                aria-activedescendant={results[index] ? `cmd-${index}` : undefined}
                spellCheck={false}
              />
              <kbd>esc</kbd>
            </div>
            <ul className="palette__list" id="palette-list" role="listbox" ref={listRef}>
              {results.length === 0 && <li className="palette__empty">ERR: no daemon matches “{query}”</li>}
              {results.map((cmd, i) => {
                const Icon = cmd.icon;
                return (
                  <li key={`${cmd.group}-${cmd.label}`} role="presentation">
                    {cmd.header && <p className="palette__group">// {cmd.header}</p>}
                    <div
                      id={`cmd-${i}`}
                      role="option"
                      aria-selected={i === index}
                      aria-label={`${cmd.hint ?? cmd.label}`}
                      data-index={i}
                      className={`palette__item ${i === index ? 'is-active' : ''}`}
                      onMouseMove={() => setIndex(i)}
                      onClick={() => run(cmd)}
                    >
                      <Icon width={16} height={16} />
                      <span>{cmd.label}</span>
                      {cmd.hint && <small>{cmd.hint}</small>}
                    </div>
                  </li>
                );
              })}
            </ul>
            <div className="palette__foot" aria-live="polite">
              {toast ? <span className="palette__toast">» {toast}</span> : <span>↑↓ select · ↵ execute · esc disconnect</span>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
