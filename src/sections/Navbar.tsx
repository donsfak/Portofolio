import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { NAV_LINKS } from '../data/portfolio';
import { useCv } from '../lib/useCv';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Navbar({ theme, onToggleTheme }: NavbarProps) {
  const { t, i18n } = useTranslation();
  const cv = useCv();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [activeSection, setActiveSection] = useState('');
  const [visible, setVisible] = useState(true);
  const prevScrollPos = useRef(0);

  // Scroll — registered once; the previous position lives in a ref
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setVisible(prevScrollPos.current > y || y < 10);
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

  const toggleMenu = () => setIsMenuOpen(v => !v);
  const isEn = i18n.language?.startsWith('en');
  const changeLang = () => i18n.changeLanguage(isEn ? 'fr' : 'en');
  // The button names the language it switches to, in that language
  const otherLang = isEn ? { short: 'FR', label: 'Français' } : { short: 'EN', label: 'English' };
  const themeLabel = theme === 'dark' ? t('nav.lightMode') : t('nav.darkMode');
  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  return (
    <nav className={`fixed top-0 inset-x-0 z-50 bg-paper/90 backdrop-blur-md border-b border-rule transition-transform duration-300 ${visible || isMenuOpen ? 'translate-y-0' : '-translate-y-full'}`}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
        <a href="#main" aria-label={t('nav.home')} className="flex items-baseline gap-0.5 whitespace-nowrap font-extrabold text-2xl tracking-tight [font-stretch:80%] [font-variation-settings:'wdth'_80]">
          Soro Falibeta<span aria-hidden="true" className="size-2 rounded-full bg-marker" />
        </a>

        <div className="flex items-center gap-1 xl:hidden">
          <button onClick={onToggleTheme} aria-label={themeLabel} className="icon-btn">
            <ThemeIcon className="w-5 h-5" />
          </button>
          <button onClick={toggleMenu} aria-label={t('nav.menu')} aria-expanded={isMenuOpen} className="icon-btn">
            {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        <div className="hidden xl:flex items-center gap-4 whitespace-nowrap">
          {NAV_LINKS.map(link => (
            <a key={link} href={`#${link}`} aria-current={activeSection === link ? 'true' : undefined}
              className={`nav-link ${activeSection === link ? 'nav-link-active' : ''}`}>
              {t(`nav.${link}`)}
            </a>
          ))}
          <span className="w-px h-5 bg-rule" aria-hidden="true" />
          <button onClick={changeLang} lang={otherLang.short.toLowerCase()} aria-label={`${otherLang.short} — ${otherLang.label}`}
            className="text-sm font-semibold text-slate hover:text-ink transition-colors">
            {otherLang.short}
          </button>
          <button onClick={onToggleTheme} aria-label={themeLabel} className="icon-btn">
            <ThemeIcon className="w-4.5 h-4.5" />
          </button>
          <a {...cv} className="btn-primary !py-2 !px-4">
            {t('nav.cv')}
          </a>
        </div>
      </div>

      {/* Mobile drawer */}
      {isMenuOpen && (
        <div className="xl:hidden border-t border-rule px-4 py-3">
          {NAV_LINKS.map(link => (
            <a key={link} href={`#${link}`} onClick={toggleMenu}
              className={`block py-2.5 text-base ${activeSection === link ? 'font-semibold text-ink' : 'text-slate'}`}>
              {t(`nav.${link}`)}
            </a>
          ))}
          <button onClick={changeLang} lang={otherLang.short.toLowerCase()}
            className="block w-full text-left py-2.5 mt-1 border-t border-rule text-base text-slate">
            {otherLang.label}
          </button>
          <a {...cv} className="btn-primary w-full mt-3">
            {t('nav.cv')}
          </a>
        </div>
      )}
    </nav>
  );
}
