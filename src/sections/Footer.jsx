import { profile } from '../data/profile';
import { handleAnchorClick } from '../lib/smoothScroll';
import { ArrowUpRight } from '../components/icons';

const year = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <p className="footer__status" aria-hidden="true">
          ■ CONNECTION TERMINATED // THANKS FOR JACKING IN
        </p>
        <p className="footer__giant glitch-host" aria-hidden="true">
          <span className="glitch" data-text="SWAGAT RAJ">
            SWAGAT RAJ
          </span>
        </p>
        <div className="footer__row">
          <p suppressHydrationWarning>
            © {year} {profile.name}. Designed and built by me.
          </p>
          <ul className="footer__links">
            <li>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
            <li>
              <a href={profile.links.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={`mailto:${profile.links.email}`}>Email</a>
            </li>
            <li>
              <a href="#top" onClick={handleAnchorClick}>
                Back to top <ArrowUpRight width={14} height={14} style={{ transform: 'rotate(-45deg)' }} />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
