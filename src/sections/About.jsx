import { useId } from 'react';
import Reveal from '../components/Reveal';
import { ArrowUpRight, LinkedIn, FileText } from '../components/icons';
import { sfx } from '../lib/sfx';
import { profile } from '../data/profile';
import nit from '../assets/img/nit.webp';
import dps from '../assets/img/dps.webp';
import '../styles/about.css';

const LOGOS = { nit, dps };
const BODY_NODES = {
  'Frontal cortex': { x: 100, y: 44 },
  'Ocular system': { x: 121, y: 84 },
  'Neural coprocessor': { x: 62, y: 66 },
  'Operating system': { x: 100, y: 196 },
};

/** Original wireframe bust with glowing implant sockets. Decorative. */
function Silhouette() {
  return (
    <svg className="cyber__body" viewBox="0 0 200 260" aria-hidden="true">
      <defs>
        <linearGradient id="cw-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#00f0ff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#00f0ff" stopOpacity="0.05" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#cw-fade)" strokeWidth="1">
        <path d="M100 18c34 0 50 27 48 62-1 20-8 32-16 42l-4 18H72l-4-18c-8-10-15-22-16-42-2-35 14-62 48-62z" />
        <path d="M72 140l-2 20c-30 6-50 20-56 40l-6 60M128 140l2 20c30 6 50 20 56 40l6 60" />
        <path d="M54 60c30 8 62 8 92 0M52 82c32 8 64 8 96 0M56 104c29 7 59 7 88 0" opacity="0.5" />
        <path d="M100 18v122M78 24c-8 30-8 80 2 116M122 24c8 30 8 80-2 116" opacity="0.35" />
        <path d="M30 200c46 14 94 14 140 0M22 228c52 14 104 14 156 0" opacity="0.35" />
        <path d="M100 150v110" opacity="0.5" strokeDasharray="3 4" />
      </g>
      <g stroke="#fcee0a" strokeWidth="1.5">
        <path d="M70 84h20M110 84h20" />
      </g>
      {Object.entries(BODY_NODES).map(([slot, p]) => (
        <g key={slot} className="cyber__node">
          <circle cx={p.x} cy={p.y} r="7" fill="none" stroke="#ff003c" strokeWidth="1" />
          <circle cx={p.x} cy={p.y} r="3" fill="#ff003c" />
        </g>
      ))}
    </svg>
  );
}

function Slot({ slot, index }) {
  return (
    <Reveal className={`cyber__slot panel cyber__slot--${index}`} delay={index * 0.06} onMouseEnter={() => sfx('tick')}>
      <p className="cyber__slot-k">
        <span>SLOT_0{index + 1}</span> {slot.slot}
      </p>
      <h4>{slot.role}</h4>
      <ul>
        {slot.items.map((s) => (
          <li key={s} className="chip">
            {s}
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

function Attribute({ attr, index }) {
  const id = useId();
  return (
    <Reveal as="li" className="attr" delay={index * 0.08}>
      <div className="attr__node">
        <span className="attr__rank">{String(attr.perks.length).padStart(2, '0')}</span>
      </div>
      <h4 className="attr__name">{attr.name}</h4>
      <p className="attr__plain">{attr.plain}</p>
      <ul className="attr__perks">
        {attr.perks.map((p, i) => (
          <li key={p.name} className="perk">
            <button type="button" className="perk__btn" aria-describedby={`${id}-${i}`} onMouseEnter={() => sfx('tick')}>
              <span className="perk__hex" aria-hidden="true" />
              {p.name}
            </button>
            <span className="perk__tip" role="tooltip" id={`${id}-${i}`}>
              {p.body}
            </span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

function Record({ title, code, items }) {
  return (
    <div className="record">
      <h3 className="record__title">
        <span aria-hidden="true">{code}</span> {title}
      </h3>
      <ol>
        {items.map((item, i) => (
          <Reveal as="li" key={`${item.org}-${item.title}`} className="record__item" delay={i * 0.05}>
            <span className="record__period">[{item.period}]</span>
            <div className="record__body">
              {item.logo && <img src={LOGOS[item.logo]} alt="" width={40} height={40} loading="lazy" />}
              <div>
                <p className="record__role">{item.title}</p>
                <p className="record__org">
                  {item.href ? (
                    <a href={item.href} target="_blank" rel="noreferrer">
                      @ {item.org} <ArrowUpRight width={13} height={13} />
                    </a>
                  ) : (
                    `@ ${item.org}`
                  )}
                </p>
                {item.body && <p className="record__text">{item.body}</p>}
              </div>
            </div>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}

export default function About() {
  const [left, right] = [profile.cyberware.slice(2), profile.cyberware.slice(0, 2)];
  return (
    <section id="about" className="section about" aria-labelledby="about-title">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow">
            Ping about <b>// operator profile</b>
          </p>
          <h2 id="about-title" className="section-title">
            Engineer by training. <span className="hl">Builder by habit.</span>
          </h2>
        </Reveal>

        <div className="about__grid">
          <Reveal className="about__story panel">
            <p className="tag">
              <i /> Personnel file
            </p>
            {profile.about.map((para, i) => (
              <p key={i} className={i === 0 ? 'about__lead' : undefined}>
                {para}
              </p>
            ))}
            <div className="about__ctas">
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer" className="btn">
                <LinkedIn /> LinkedIn
              </a>
              <a href={profile.links.resume} target="_blank" rel="noreferrer" className="btn btn-primary">
                <FileText /> Résumé
              </a>
            </div>
          </Reveal>

          <div className="cyber">
            <h3 className="about__sub">
              <span aria-hidden="true">01 //</span> Installed cyberware <small>skills by system</small>
            </h3>
            <div className="cyber__rig">
              <div className="cyber__col cyber__col--l">
                {left.map((s, i) => (
                  <Slot key={s.slot} slot={s} index={i + 2} />
                ))}
              </div>
              <Silhouette />
              <div className="cyber__col cyber__col--r">
                {right.map((s, i) => (
                  <Slot key={s.slot} slot={s} index={i} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="attrs">
          <h3 className="about__sub">
            <span aria-hidden="true">02 //</span> Attribute nodes <small>hover or focus a perk</small>
          </h3>
          <ul className="attrs__list">
            {profile.attributes.map((a, i) => (
              <Attribute key={a.name} attr={a} index={i} />
            ))}
          </ul>
        </div>

        <div className="about__records">
          <Record title="Service record" code="03 //" items={profile.experience} />
          <Record title="Training log" code="04 //" items={profile.education} />
        </div>
      </div>
    </section>
  );
}
