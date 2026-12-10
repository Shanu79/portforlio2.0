import { motion } from 'motion/react';
import DepthPortrait from '../components/DepthPortrait';
import Daemon from '../components/Daemon';
import { ArrowDown, ArrowUpRight } from '../components/icons';
import { handleAnchorClick } from '../lib/smoothScroll';
import { sfx } from '../lib/sfx';
import { useBooted } from '../lib/boot';
import { profile } from '../data/profile';
import portrait from '../assets/img/portrait.webp';
import portraitDepth from '../assets/img/portrait-depth.webp';
import '../styles/hero.css';

const ease = [0.22, 1, 0.36, 1];
const TICKER = ['React', 'Node.js', 'Android', 'Generative AI', 'REST APIs', 'Image → 3D depth', 'Text → music', 'Figma', 'Product design', 'C++'];
const LINE_TONE = ['', 'hl', 'hl-cyan'];

export default function Hero() {
  // Remounting on boot end replays the entrance animation once the boot screen lifts.
  const booted = useBooted();
  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="wrap hero__grid" key={booted ? 'live' : 'boot'}>
        <div className="hero__copy">
          <motion.div className="hero__id" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease }}>
            <span className="hero__id-k" aria-hidden="true">
              ID
            </span>
            <h1 id="hero-title" className="hero__id-v">
              Hi, I’m <strong>{profile.name}</strong>
              <span className="hero__id-sep" aria-hidden="true">
                {' // '}
              </span>
              <span className="hero__id-role">{profile.role}, creator of DepthFlow AI &amp; Song AI</span>
            </h1>
          </motion.div>

          <p className="hero__title glitch-host">
            {profile.headline.map((line, i) => (
              <span key={line} className="hero__line">
                <motion.span
                  className={`glitch ${LINE_TONE[i]}`}
                  data-text={line}
                  initial={{ y: '110%' }}
                  animate={{ y: '0%' }}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.1, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </p>

          <motion.div className="hero__intro panel" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease }}>
            <p className="tag">
              <i /> Subject brief
            </p>
            <p>{profile.intro}</p>
          </motion.div>

          <motion.div className="hero__ctas" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease }}>
            <a href="#work" onClick={handleAnchorClick} onMouseEnter={() => sfx('tick')} className="btn btn-primary">
              <Daemon code="BREACH_PROJECTS" plain="See the work" /> <ArrowDown />
            </a>
            <a href="#contact" onClick={handleAnchorClick} onMouseEnter={() => sfx('tick')} className="btn">
              <Daemon code="OPEN_CHANNEL" plain="Get in touch" />
            </a>
            <a href={profile.links.resume} target="_blank" rel="noreferrer" className="hero__resume">
              <Daemon code="VIEW_RESUME" plain="Résumé" /> <ArrowUpRight width={14} height={14} />
            </a>
          </motion.div>

          <motion.ul className="hero__facts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.8 }}>
            {profile.availability && (
              <li className="hero__available">
                <span className="hero__fact-k">STATUS</span>
                <strong>{profile.availability}</strong>
              </li>
            )}
            <li>
              <span className="hero__fact-k">PRODUCTS_SHIPPED</span>
              <strong>02</strong>
              <small>AI products, built solo</small>
            </li>
            <li>
              <span className="hero__fact-k">PLAY_INSTALLS</span>
              <strong>1K+</strong>
              <small>Google Play downloads</small>
            </li>
            <li>
              <span className="hero__fact-k">PLATFORMS</span>
              <strong className="hero__fact-s">WEB · ANDROID · API</strong>
            </li>
          </motion.ul>
        </div>

        <motion.figure
          className="hero__visual"
          initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
          animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
          transition={{ duration: 1.1, delay: 0.2, ease }}
        >
          <div className="hero__frame">
            <div className="hero__bar" aria-hidden="true">
              <span>
                <i /> SUBJECT_SCAN
              </span>
              <span>S.RAJ // 0xSR-01</span>
            </div>
            <div className="hero__screen">
              <DepthPortrait src={portrait} depth={portraitDepth} alt="Illustrated portrait of Swagat Raj with a kitten and a yellow bicycle" width={864} height={861} />
              <span className="hero__bracket hero__bracket--tl" aria-hidden="true" />
              <span className="hero__bracket hero__bracket--tr" aria-hidden="true" />
              <span className="hero__bracket hero__bracket--bl" aria-hidden="true" />
              <span className="hero__bracket hero__bracket--br" aria-hidden="true" />
              <span className="hero__cross" aria-hidden="true" />
              <span className="hero__sweep" aria-hidden="true" />
            </div>
            <dl className="hero__readout" aria-hidden="true">
              <div>
                <dt>CLASS</dt>
                <dd>BUILDER</dd>
              </div>
              <div>
                <dt>DEPTH</dt>
                <dd>LIVE</dd>
              </div>
              <div>
                <dt>STATUS</dt>
                <dd className="hero__ok">SHIPPING</dd>
              </div>
            </dl>
          </div>
          <figcaption className="hero__caption">
            <span className="hero__live" aria-hidden="true" />
            Rendered live in WebGL from one image and a depth map: the idea behind DepthFlow.
          </figcaption>
        </motion.figure>
      </div>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[...TICKER, ...TICKER].map((item, i) => (
            <span key={i}>
              <b>{String((i % TICKER.length) + 1).padStart(2, '0')}</b>
              {item}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
