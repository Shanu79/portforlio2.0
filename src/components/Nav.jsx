import { useEffect, useState, useSyncExternalStore } from 'react';
import { handleAnchorClick } from '../lib/smoothScroll';
import { sfx } from '../lib/sfx';
import { profile } from '../data/profile';
import Daemon from './Daemon';
import FxToggle from './FxToggle';
import { Home, Layers, User, Chat, Terminal, FileText } from './icons';

// Sections the nav tracks. `code` is the themed label, `plain` what it means.
const SECTIONS = [
  { id: 'top', code: 'JACK_IN', short: 'HOME', plain: 'Home', icon: Home },
  { id: 'work', code: 'BREACH_PROJECTS', short: 'WORK', plain: 'Work', icon: Layers },
  { id: 'about', code: 'PING_ABOUT', short: 'ABOUT', plain: 'About', icon: User },
  { id: 'contact', code: 'OPEN_CHANNEL', short: 'CONTACT', plain: 'Contact', icon: Chat },
];

function useActiveSection(initial) {
  const [active, setActive] = useState(initial);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);
  return active;
}

// Server render and first client render both say "Ctrl"; Macs switch to ⌘ after hydration.
const noop = () => () => {};
const useIsMac = () => useSyncExternalStore(noop, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false);

/** On the home page links scroll in place; on other pages they go to /#section. */
export default function Nav({ onOpenPalette, home = true }) {
  // Case-study pages live under "Work", so that daemon stays active there.
  const active = useActiveSection(home ? 'top' : 'work');
  const isMac = useIsMac();
  const link = (id) => (home ? { href: `#${id}`, onClick: handleAnchorClick } : { href: id === 'top' ? '/' : `/#${id}` });
  const tick = () => sfx('tick');

  return (
    <>
      <header className="nav">
        <a {...link('top')} className="nav__brand" aria-label="Swagat Raj, home">
          <span className="nav__mark" aria-hidden="true">
            SR<b>//</b>
          </span>
          <span className="nav__name" aria-hidden="true">
            SWAGAT_RAJ
            <small>{profile.role}</small>
          </span>
        </a>

        <nav aria-label="Primary" className="nav__links">
          {SECTIONS.slice(1).map(({ id, code, plain }) => (
            <a
              key={id}
              {...link(id)}
              onMouseEnter={tick}
              className={active === id ? 'is-active' : ''}
              aria-current={active === id ? 'location' : undefined}
            >
              <Daemon code={code} plain={plain} />
            </a>
          ))}
          <a href={profile.links.resume} target="_blank" rel="noreferrer" onMouseEnter={tick}>
            <Daemon code="VIEW_RESUME" plain="Résumé (opens in a new tab)" />
          </a>
        </nav>

        <div className="nav__actions">
          <FxToggle className="nav__fx" />
          <button type="button" className="nav__k" onClick={onOpenPalette} aria-label="Open command console">
            <Terminal width={15} height={15} />
            <kbd>{isMac ? '⌘' : 'Ctrl'} K</kbd>
          </button>
          <a {...link('contact')} className="btn btn-primary nav__cta" onMouseEnter={tick}>
            <Daemon code="HIRE_ME" plain="Hire me" ext="" />
          </a>
        </div>
      </header>

      <nav className="dock" aria-label="Sections">
        {SECTIONS.map(({ id, short, plain, icon: Icon }) => (
          <a key={id} {...link(id)} className={active === id ? 'is-active' : ''} aria-current={active === id ? 'location' : undefined}>
            <Icon width={19} height={19} />
            <span aria-hidden="true">{short}</span>
            <span className="sr-only">{plain}</span>
          </a>
        ))}
        <a href={profile.links.resume} target="_blank" rel="noreferrer">
          <FileText width={19} height={19} />
          <span aria-hidden="true">CV</span>
          <span className="sr-only">Résumé</span>
        </a>
        <button type="button" onClick={onOpenPalette}>
          <Terminal width={19} height={19} />
          <span aria-hidden="true">CMD</span>
          <span className="sr-only">Command console</span>
        </button>
      </nav>
    </>
  );
}
