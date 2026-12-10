import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import Reveal from '../components/Reveal';
import ScanTarget from '../components/ScanTarget';
import { Browser, Phone } from '../components/DeviceMockup';
import { ArrowUpRight, GooglePlay, Play, Sparkle } from '../components/icons';
import { useFx } from '../lib/fx';
import { projects, earlierWork } from '../data/projects';
import '../styles/work.css';

const code = (name) => name.toUpperCase().replace(/[^A-Z0-9]+/g, '_');

/** Tilts its child in 3D as it scrolls through the viewport. */
function Tilt({ children, className = '', strength = 1 }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { lowFx } = useFx();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const rotateX = useTransform(scrollYProgress, [0, 0.45, 1], [16 * strength, 0, -10 * strength]);
  const scale = useTransform(scrollYProgress, [0, 0.45, 1], [0.9, 1, 0.97]);
  const y = useTransform(scrollYProgress, [0, 0.45, 1], [50 * strength, 0, -30 * strength]);
  return (
    <div ref={ref} className={`tilt ${className}`}>
      <motion.div style={reduce || lowFx ? undefined : { rotateX, scale, y }}>{children}</motion.div>
    </div>
  );
}

/** Play Store screenshots that fan out as the section scrolls by. */
function StoreFan({ shots }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { lowFx } = useFx();
  const { scrollYProgress: spread } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  return (
    <div ref={ref} className="fan" role="group" aria-label="Google Play screenshots">
      {shots.map((s, i) => {
        const offset = i - (shots.length - 1) / 2;
        return <FanCard key={s.src} shot={s} offset={offset} spread={spread} still={reduce || lowFx} depth={Math.abs(offset)} />;
      })}
    </div>
  );
}

function FanCard({ shot, offset, spread, still, depth }) {
  const x = useTransform(spread, [0, 1], ['0%', `${offset * 62}%`]);
  const rotate = useTransform(spread, [0, 1], [0, offset * 5]);
  const y = useTransform(spread, [0, 1], [0, depth * 18]);
  return (
    <motion.img
      className="fan__card"
      src={shot.src}
      alt={shot.alt}
      loading="lazy"
      decoding="async"
      style={still ? { x: `${offset * 62}%`, rotate: offset * 5, y: depth * 18, zIndex: 10 - depth } : { x, rotate, y, zIndex: 10 - depth }}
    />
  );
}

function Waveform() {
  return (
    <div className="wave" aria-hidden="true">
      {Array.from({ length: 42 }, (_, i) => (
        <span key={i} style={{ '--i': i, '--h': 0.25 + Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.23)) * 0.75 }} />
      ))}
    </div>
  );
}

function DepthFlowExtras({ project }) {
  return (
    <>
      <div className="stage__row">
        <Tilt className="stage__phone" strength={0.6}>
          <Phone src={project.media.mobile.src} alt={project.media.mobile.alt} />
        </Tilt>
        <Reveal className="motions panel" delay={0.1}>
          <p className="tag">
            <i /> Camera paths
          </p>
          <div className="motions__orbit" aria-hidden="true">
            <span className="motions__ring" />
            <span className="motions__cam" />
            <img src={project.icon} alt="" width={64} height={64} />
          </div>
          <ul className="motions__list">
            {project.motions.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <p className="motions__note">Basic or Advanced: amplitude, speed and length are all tunable.</p>
        </Reveal>
      </div>
      <StoreFan shots={project.media.store} />
    </>
  );
}

function SongAIExtras({ project }) {
  return (
    <div className="stage__row stage__row--rev">
      <Reveal className="composer panel">
        <p className="tag">
          <Sparkle width={13} height={13} /> Describe your vibe
        </p>
        <div className="composer__prompt">
          <span className="composer__gt" aria-hidden="true">
            &gt;
          </span>
          <span className="composer__typing">{project.prompt}</span>
          <span className="composer__go">Generate</span>
        </div>
        <Waveform />
        <ul className="composer__tracks">
          {project.tracks.map((t, i) => (
            <li key={t}>
              <span className="composer__play">
                <Play width={12} height={12} />
              </span>
              {t}
              <small>{['3:39', '3:23', '3:27'][i]}</small>
            </li>
          ))}
        </ul>
      </Reveal>
      <Tilt className="stage__phone" strength={0.6}>
        <Phone src={project.media.mobile.src} alt={project.media.mobile.alt} />
      </Tilt>
    </div>
  );
}

function ThreatGauge({ level, scope }) {
  return (
    <div className="threat">
      <p className="tag">Threat level</p>
      <div className="threat__row">
        <span className="threat__bars" role="img" aria-label={`Scope ${level} of 5`}>
          {Array.from({ length: 5 }, (_, i) => (
            <i key={i} className={i < level ? 'is-on' : ''} />
          ))}
        </span>
        <span className="threat__scope">{scope.join(' · ')}</span>
      </div>
    </div>
  );
}

/**
 * One product as a contract dossier: sticky facts on the left, scroll-driven mockups on the right.
 * On a case-study page it is the page header (h1, no "open dossier" link).
 */
export function Chapter({ project, index, total, standalone = false }) {
  const { media, contract } = project;
  const Heading = standalone ? 'h1' : 'h3';
  const num = String(index + 1).padStart(2, '0');
  return (
    <article id={project.id} className="chapter" style={{ '--a1': project.accent[0], '--a2': project.accent[1] }} aria-labelledby={`${project.id}-title`}>
      <div className="wrap chapter__grid">
        <div className="chapter__info">
          <Reveal>
            <p className="chapter__strip" aria-hidden="true">
              <span>{standalone ? 'DOSSIER' : `CONTRACT #${num}`}</span>
              <span>CLIENT: {contract.client.toUpperCase()}</span>
              <span className="chapter__live">● {contract.status.toUpperCase()}</span>
              {!standalone && <span>{`${num}/${String(total).padStart(2, '0')}`}</span>}
            </p>
            <Heading id={`${project.id}-title`} className="chapter__name glitch-host">
              {project.icon && <img src={project.icon} alt="" width={40} height={40} />}
              <span className="glitch" data-text={project.name}>
                {project.name}
              </span>
            </Heading>
            <p className="chapter__tagline">{project.tagline}</p>
            <p className="chapter__summary">{project.summary}</p>
            <div className="chapter__meta">
              <span className="chip chapter__role">{project.role}</span>
              {project.platforms.map((p) => (
                <span key={p} className="chip">
                  {p}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.04}>
            <ThreatGauge level={contract.threat} scope={contract.scope} />
          </Reveal>

          <Reveal className="chapter__payout" delay={0.06}>
            <p className="tag">Payout</p>
            <dl className="chapter__stats">
              {project.stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal className="chapter__rewards" delay={0.08}>
            <p className="tag">Rewards unlocked</p>
            <ul className="chapter__highlights">
              {project.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="chapter__links" delay={0.1}>
            {project.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={`btn ${l.primary ? 'btn-primary' : ''}`}>
                {l.label.includes('Play') && <GooglePlay />}
                {l.label}
                <ArrowUpRight />
              </a>
            ))}
            {!standalone && (
              <a href={`/work/${project.slug}/`} className="chapter__case">
                <span aria-hidden="true">OPEN_DOSSIER //</span> Read the {project.name} case study <b aria-hidden="true">→</b>
              </a>
            )}
          </Reveal>
        </div>

        <div className="chapter__stage">
          <ScanTarget
            label={code(project.name)}
            specs={[
              { k: 'OPERATOR', v: 'Swagat Raj (solo)' },
              { k: 'PLATFORM', v: project.platforms.join(' · ') },
              { k: 'UPLINK', v: project.url },
            ]}
          >
            <Tilt>
              <Browser src={media.desktop.src} alt={media.desktop.alt} url={project.url} href={project.links[0].href} width={media.desktop.w} height={media.desktop.h} />
            </Tilt>
          </ScanTarget>
          {project.id === 'depthflow' ? <DepthFlowExtras project={project} /> : <SongAIExtras project={project} />}
        </div>
      </div>
    </article>
  );
}

export default function Work() {
  return (
    <section id="work" className="section work" aria-labelledby="work-title">
      <div className="wrap work__head">
        <Reveal>
          <p className="eyebrow">
            Open contracts <b>// selected work</b>
          </p>
          <h2 id="work-title" className="section-title">
            Two products. <span className="hl">One operator.</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="work__lede muted">
            Both designed, engineered and launched by me, from the first Figma frame to the Play Store release. Both are live. Hover a screen to scan it, or go try them.
          </p>
        </Reveal>
      </div>

      {projects.map((p, i) => (
        <Chapter key={p.id} project={p} index={i} total={projects.length} />
      ))}

      <div className="wrap earlier">
        <Reveal>
          <p className="eyebrow">
            Archived gig <b>// earlier work</b>
          </p>
        </Reveal>
        {earlierWork.map((w) => (
          <Reveal key={w.name} as="article" className="earlier__card panel">
            <ScanTarget label="ARCHIVE">
              <img src={w.image.src} alt={w.image.alt} width={w.image.w} height={w.image.h} loading="lazy" decoding="async" />
            </ScanTarget>
            <div>
              <p className="earlier__context">
                {w.context} · {w.year}
              </p>
              <h3>{w.name}</h3>
              <p className="muted">{w.body}</p>
              <div className="earlier__tools">
                {w.tools.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
