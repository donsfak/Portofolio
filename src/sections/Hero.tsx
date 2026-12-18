import { useTranslation } from 'react-i18next';
import { Download } from 'lucide-react';
import { PROOFS } from '../data/portfolio';
import { useLocalized } from '../lib/useLocalized';
import { SocialLinks } from './SocialLinks';

export function Hero() {
  const { t } = useTranslation();
  const l = useLocalized();

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-36 pb-16 md:pb-20">
      <div className="grid md:grid-cols-12 gap-10 md:gap-8 items-end">
        <div className="md:col-span-8">
          <h1 className="display">
            Soro<br />Falibeta
          </h1>

          <p className="mt-8 text-xl md:text-2xl leading-snug text-ink max-w-[34ch]">
            {t('hero.intro')}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="/assets/CV_Falibeta_Soro.pdf" download="CV_Falibeta_Soro.pdf" className="btn-primary">
              <Download className="w-4 h-4" aria-hidden="true" />{t('hero.downloadCv')}
            </a>
            <a href="#contact" className="btn-secondary">{t('hero.getInTouch')}</a>
            <span className="flex gap-1 ml-1">
              <SocialLinks linkClassName="icon-btn" />
            </span>
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-slate">
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            {t('hero.available')}
          </p>
        </div>

        <figure className="md:col-span-4 order-first md:order-none w-40 sm:w-48 md:w-full max-w-xs md:justify-self-end">
          <img src="/assets/photo identite.jpg" alt={t('hero.portraitAlt')} width={320} height={400}
            className="w-full aspect-[4/5] object-cover rounded-lg border border-rule" />
        </figure>
      </div>

      {/* Proof strip: measured results only — the marker means "this was measured" */}
      <ul aria-label={t('hero.proofs')} className="mt-16 md:mt-20 grid md:grid-cols-3 border-t border-ink">
        {PROOFS.map((p, i) => (
          <li key={p.result.fr} className={`pt-5 pb-6 md:pr-8 text-body text-slate ${i > 0 ? 'border-t md:border-t-0 md:border-l md:pl-8 border-rule' : ''}`}>
            <strong className={`font-semibold text-ink marked ${i === 0 ? 'marked-sweep' : ''}`}>{l(p.result)}</strong>{' '}
            {l(p.context)}
          </li>
        ))}
      </ul>
    </section>
  );
}
