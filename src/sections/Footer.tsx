import { useTranslation } from 'react-i18next';
import { SocialLinks } from './SocialLinks';
import { useCv } from '../lib/useCv';
import license from '../../LICENSE?raw';

const [termsFr, termsEn] = license.trim().split(/\r?\n---\r?\n/);

export function Footer() {
  const { t, i18n } = useTranslation();
  const english = i18n.language.startsWith('en');
  const cv = useCv();

  return (
    <footer className="band-ink">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div>
          <p className="text-4xl md:text-5xl font-extrabold tracking-tight [font-stretch:78%] [font-variation-settings:'wdth'_78]">
            <a href="#main">Soro Falibeta <span className="text-marker" aria-hidden="true">↑</span></a>
          </p>
          <p className="mt-2 text-band-mute">{t('footer.description')}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a {...cv}
            className="inline-flex items-center px-5 py-3 rounded-full bg-marker text-marker-ink text-sm font-semibold hover:opacity-90 transition-opacity">
            {t('nav.cv')}
          </a>
          <span className="flex gap-1">
            <SocialLinks linkClassName="inline-flex p-2 rounded-md text-band-mute hover:text-band-ink hover:bg-white/10 transition-colors" />
          </span>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 border-t border-band-rule text-2xs text-band-mute">
        <p>© {new Date().getFullYear()} Soro Falibeta. {t('footer.rights')} {t('footer.builtWith')}</p>
        <details className="mt-2">
          <summary className="w-fit cursor-pointer py-2 text-sm underline underline-offset-4 hover:text-band-ink focus-visible:outline-marker">
            {english ? 'Terms of use' : 'Conditions d’utilisation'}
          </summary>
          <div className="max-w-prose whitespace-pre-line text-sm leading-relaxed text-band-ink">
            {(english ? termsEn : termsFr).trim()}
          </div>
        </details>
      </div>
    </footer>
  );
}
