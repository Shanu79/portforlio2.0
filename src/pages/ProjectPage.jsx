import Reveal from '../components/Reveal';
import ScanTarget from '../components/ScanTarget';
import { Chapter } from '../sections/Work';
import { ArrowUpRight, Mail } from '../components/icons';
import { projects } from '../data/projects';
import { profile } from '../data/profile';
import '../styles/work.css';
import '../styles/project.css';

const code = (name) => name.toUpperCase().replace(/[^A-Z0-9]+/g, '_');

/** Indexable case-study page for one product: /work/<slug>/ */
export default function ProjectPage({ project }) {
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];

  return (
    <div className="project" style={{ '--a1': project.accent[0], '--a2': project.accent[1] }}>
      <nav className="wrap crumbs" aria-label="Breadcrumb">
        <ol>
          <li>
            <a href="/" aria-label="Home">
              ROOT
            </a>
          </li>
          <li>
            <a href="/#work" aria-label="Work">
              CONTRACTS
            </a>
          </li>
          <li aria-current="page">
            <span aria-hidden="true">{code(project.name)}</span>
            <span className="sr-only">{project.name}</span>
          </li>
        </ol>
      </nav>

      <Chapter project={project} index={index} total={projects.length} standalone />

      <section className="wrap case" aria-label={`${project.name} case study`}>
        <p className="eyebrow">
          Mission log <b>// case study</b>
        </p>
        {project.caseStudy.map((part, i) => (
          <Reveal key={part.heading} as="div" className="case__part" delay={i * 0.04}>
            <p className="case__num">
              LOG_{String(i + 1).padStart(2, '0')}
            </p>
            <div className="case__body panel">
              <h2>{part.heading}</h2>
              {part.body.map((para) => (
                <p key={para.slice(0, 32)}>{para}</p>
              ))}
            </div>
          </Reveal>
        ))}

        {project.media.store && (
          <Reveal as="div" className="case__part">
            <p className="case__num">LOG_{String(project.caseStudy.length + 1).padStart(2, '0')}</p>
            <div>
              <h2>On Google Play</h2>
              <ul className="case__gallery">
                {project.media.store.map((s, i) => (
                  <li key={s.src}>
                    <ScanTarget label={`FRAME_0${i + 1}`}>
                      <img src={s.src} alt={s.alt} width={520} height={924} loading="lazy" decoding="async" />
                    </ScanTarget>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        )}
      </section>

      <section className="wrap case__end" aria-label="More">
        <Reveal as="a" href={`/work/${next.slug}/`} className="case__next panel" style={{ '--a1': next.accent[0], '--a2': next.accent[1] }}>
          <span className="case__next-label">Next contract →</span>
          <span className="case__next-name">{next.name}</span>
          <span className="muted">{next.tagline}</span>
        </Reveal>
        <Reveal className="case__cta panel panel--yellow" delay={0.08}>
          <h2>Want something like {project.name} built?</h2>
          <p className="muted">I take products from idea to launch on my own. Let’s talk about yours.</p>
          <div className="case__cta-links">
            <a href="/#contact" className="btn btn-primary">
              Open channel <ArrowUpRight />
            </a>
            <a href={`mailto:${profile.links.email}`} className="btn">
              <Mail /> Email me
            </a>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
