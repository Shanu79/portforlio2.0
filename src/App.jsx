import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import Nav from './components/Nav';
import CommandPalette from './components/CommandPalette';
import Cursor from './components/Cursor';
import HudOverlay from './components/HudOverlay';
import Hero from './sections/Hero';
import AccessMatrix from './sections/AccessMatrix';
import Work from './sections/Work';
import About from './sections/About';
import Contact from './sections/Contact';
import Footer from './sections/Footer';
import ProjectPage from './pages/ProjectPage';
import NotFound from './pages/NotFound';
import { startSmoothScroll } from './lib/smoothScroll';
import { useFx } from './lib/fx';
import { findRoute, notFoundRoute } from './seo/site';

/** `path` comes from location.pathname in the browser and from the prerender script at build time. */
export default function App({ path = '/' }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { lowFx } = useFx();

  const route = findRoute(path) ?? notFoundRoute;
  const home = route.path === '/';
  const hudLabel = home ? 'ROOT' : route.project ? route.project.slug.toUpperCase() : 'NULL';

  // Restarts when Low-FX changes: smooth scrolling is one of the effects it turns off.
  useEffect(() => startSmoothScroll(), [lowFx]);

  // The prerendered HTML already has the right <title>; this keeps the dev server in step.
  useEffect(() => {
    document.title = route.title;
  }, [route.title]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const openPalette = useCallback(() => setPaletteOpen(true), []);
  const closePalette = useCallback(() => setPaletteOpen(false), []);

  return (
    <MotionConfig reducedMotion={lowFx ? 'always' : 'user'}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <HudOverlay label={hudLabel} />
      <Cursor />
      <Nav onOpenPalette={openPalette} home={home} />
      <main id="main">
        {home ? (
          <>
            <Hero />
            <Work />
            <AccessMatrix />
            <About />
            <Contact />
          </>
        ) : route.project ? (
          <ProjectPage project={route.project} />
        ) : (
          <NotFound />
        )}
      </main>
      <Footer />
      <CommandPalette open={paletteOpen} onClose={closePalette} />
    </MotionConfig>
  );
}
