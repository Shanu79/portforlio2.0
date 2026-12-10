import { projects } from '../data/projects';
import '../styles/project.css';

export default function NotFound() {
  return (
    <section className="wrap notfound" aria-labelledby="nf-title">
      <p className="eyebrow">
        ERR 404 <b>// signal lost</b>
      </p>
      <h1 id="nf-title" className="section-title glitch-host">
        <span className="glitch is-glitching hl-red" data-text="Signal lost.">
          Signal lost.
        </span>{' '}
        This page moved out of range.
      </h1>
      <p className="muted">The link may be old. Here is where you can go instead:</p>
      <ul className="notfound__links">
        <li>
          <a href="/" className="btn btn-primary">
            Jack in (home)
          </a>
        </li>
        {projects.map((p) => (
          <li key={p.slug}>
            <a href={`/work/${p.slug}/`} className="btn">
              {p.name}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
