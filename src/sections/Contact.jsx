import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Reveal from '../components/Reveal';
import { ArrowUpRight, Check, Copy, GitHub, LinkedIn, Mail, WhatsApp } from '../components/icons';
import { sfx } from '../lib/sfx';
import { profile } from '../data/profile';
import '../styles/contact.css';

// EmailJS (client-side by design). Restrict allowed origins in the EmailJS dashboard.
const EMAILJS = { service: 'service_v1mdn9l', template: 'template_o6z40ze', publicKey: '0VnmSbTNoBBP88pRa' };

const STATUS = {
  sent: 'TRANSMISSION RECEIVED. Thanks! Your message is on its way, and I’ll get back to you soon.',
  error: 'SIGNAL LOST. That didn’t go through. Please email me directly instead:',
};

export default function Contact() {
  const form = useRef(null);
  const [status, setStatus] = useState('idle');
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.links.email);
      setCopied(true);
      sfx('confirm');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${profile.links.email}`;
    }
  };

  const send = async (e) => {
    e.preventDefault();
    if (status === 'sending') return;
    setStatus('sending');
    sfx('scan');
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.sendForm(EMAILJS.service, EMAILJS.template, form.current, {
        publicKey: EMAILJS.publicKey,
        blockHeadless: true,
        limitRate: { id: 'portfolio-contact', throttle: 10000 },
      });
      setStatus('sent');
      sfx('confirm');
      form.current.reset();
    } catch (err) {
      console.error('Contact form failed', err);
      setStatus('error');
      sfx('error');
    }
  };

  const channels = [
    { label: 'LinkedIn', value: 'swagat-raj1197', href: profile.links.linkedin, icon: LinkedIn },
    { label: 'GitHub', value: 'Shanu79', href: profile.links.github, icon: GitHub },
    { label: 'WhatsApp', value: 'Message me', href: profile.links.whatsapp, icon: WhatsApp },
  ];

  return (
    <section id="contact" className="section contact" aria-labelledby="contact-title">
      <div className="wrap contact__grid">
        <div>
          <Reveal>
            <p className="eyebrow">
              Open channel <b>// contact</b>
            </p>
            <h2 id="contact-title" className="section-title">
              Let’s build something <span className="hl">people remember.</span>
            </h2>
            <p className="contact__lede muted">
              Hiring for a product or engineering role, looking for someone to build your AI product, or just curious about DepthFlow or Song AI? My inbox is open.
            </p>
          </Reveal>

          <Reveal className="contact__email panel" delay={0.08}>
            <Mail />
            <a href={`mailto:${profile.links.email}`}>{profile.links.email}</a>
            <button type="button" onClick={copyEmail} aria-label="Copy email address">
              {copied ? <Check /> : <Copy />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </Reveal>

          <Reveal as="ul" className="contact__channels" delay={0.12}>
            {channels.map(({ label, value, href, icon: Icon }) => (
              <li key={label}>
                <a href={href} target="_blank" rel="noreferrer" onMouseEnter={() => sfx('tick')}>
                  <Icon />
                  <span>
                    <strong>{label}</strong>
                    <small>{value}</small>
                  </span>
                  <ArrowUpRight className="contact__arrow" />
                </a>
              </li>
            ))}
          </Reveal>
        </div>

        <Reveal delay={0.1}>
          <form ref={form} onSubmit={send} className="contact__form panel" aria-describedby="form-status">
            <div className="contact__bar" aria-hidden="true">
              <span>
                <i /> SECURE_CHANNEL
              </span>
              <span>RELAY: EMAIL</span>
            </div>
            <div className="contact__fields">
              <div className="field">
                <label htmlFor="f-name">
                  <span aria-hidden="true">&gt; HANDLE //</span> Your name
                </label>
                <input id="f-name" name="name" type="text" autoComplete="name" required spellCheck={false} />
              </div>
              <div className="field">
                <label htmlFor="f-email">
                  <span aria-hidden="true">&gt; RETURN_ADDR //</span> Email
                </label>
                <input id="f-email" name="email" type="email" autoComplete="email" required spellCheck={false} />
              </div>
              <div className="field">
                <label htmlFor="f-message">
                  <span aria-hidden="true">&gt; PAYLOAD //</span> What are you working on?
                </label>
                <textarea id="f-message" name="message" rows={6} required />
              </div>
              <button type="submit" className="btn btn-primary contact__submit" disabled={status === 'sending'}>
                {status === 'sending' ? 'Encrypting…' : 'Transmit'}
                <ArrowUpRight />
              </button>
              <div id="form-status" className="contact__status" role="status">
                <AnimatePresence mode="wait">
                  {status !== 'idle' && status !== 'sending' && (
                    <motion.p key={status} className={`is-${status}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                      {STATUS[status]} {status === 'error' && <a href={`mailto:${profile.links.email}`}>{profile.links.email}</a>}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
