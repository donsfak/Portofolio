import { lazy, useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { GithubStats } from './components/GithubStats';
import { Certifications } from './components/Certifications';
import { DeferredContent } from './components/DeferredContent';
import { CASE_STUDY_DATATOUR, NAV_LINKS } from './data/portfolio';
import { Navbar } from './sections/Navbar';
import { Hero } from './sections/Hero';
import { About } from './sections/About';
import { Experience } from './sections/Experience';
import { Projects } from './sections/Projects';
import { Skills } from './sections/Skills';
import { KeyFigures } from './sections/KeyFigures';
import { Method } from './sections/Method';
import { Contact } from './sections/Contact';
import { Footer } from './sections/Footer';

const CaseStudyDataTour = lazy(() => import('./components/CaseStudyDataTour'));
const closeCaseStudy = () => { window.location.hash = ''; };

type Theme = 'light' | 'dark';

// Stored choice first, then the visitor's system setting
const readTheme = (): Theme => {
  try {
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') return stored;
  } catch { /* storage blocked */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

function App() {
  const { t, i18n } = useTranslation();
  const [theme,          setTheme]          = useState<Theme>(readTheme);
  const [activeSection,  setActiveSection]  = useState('');
  const [navVisible,     setNavVisible]     = useState(true);
  const [route,          setRoute]          = useState(() => window.location.hash);
  const prevScrollPos = useRef(0);

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage ?? 'fr';
  }, [i18n.resolvedLanguage]);

  // Theme
  useEffect(() => {
    document.documentElement.classList.remove('light', 'dark');
    document.documentElement.classList.add(theme);
    try { localStorage.setItem('theme', theme); } catch { /* storage blocked */ }
  }, [theme]);

  // Scroll — registered once; the previous position lives in a ref
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setNavVisible(prevScrollPos.current > y || y < 10);
      prevScrollPos.current = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Active section
  useEffect(() => {
    const obs = NAV_LINKS.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) setActiveSection(id); }, { rootMargin: '-40% 0px -55% 0px' });
      o.observe(el);
      return o;
    });
    return () => obs.forEach((o) => o?.disconnect());
  }, []);

  // Hash routing (case study pages) + body scroll lock while one is open
  useEffect(() => {
    const onHash = () => setRoute(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.body.style.overflow = route === CASE_STUDY_DATATOUR ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [route]);


  return (
    <div className="min-h-screen bg-paper text-ink overflow-x-hidden">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-60 btn-primary">
        {t('nav.skip')}
      </a>

      <Navbar theme={theme} onToggleTheme={() => setTheme(th => th === 'dark' ? 'light' : 'dark')}
        activeSection={activeSection} visible={navVisible} />

      <main id="main">
        <Hero />
        <KeyFigures />
        <Projects />
        <About />
        <Method />
        <Experience />
        <Skills />
        <Certifications />
        <GithubStats theme={theme} />
        <Contact />
      </main>

      <Footer />

      {/* Case study overlay (hash-routed, needs no server rewrites) */}
      {route === CASE_STUDY_DATATOUR && (
        <DeferredContent onClose={closeCaseStudy}>
          <CaseStudyDataTour onBack={closeCaseStudy} />
        </DeferredContent>
      )}
    </div>
  );
}

export default App;
