import { useTranslation } from 'react-i18next';
import { Download, Trophy } from 'lucide-react';
import { CASE_STUDY_DATATOUR } from '../data/portfolio';
import { SocialLinks } from './SocialLinks';

export function Hero() {
  const { t } = useTranslation();

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 md:pt-36 pb-16 md:pb-24">
      <div className="grid md:grid-cols-12 gap-12 md:gap-8 items-center">
        <div className="md:col-span-7 lg:col-span-8">
          <p className="flex items-center gap-2 text-sm text-slate">
            <span className="w-2 h-2 rounded-full bg-success" aria-hidden="true" />
            {t('hero.available')}
          </p>

          <h1 className="display mt-5">
            Soro<br />Falibeta
          </h1>

          <p className="mt-8 text-xl md:text-2xl leading-snug text-ink max-w-[32ch]">
            {t('hero.intro')}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href="/assets/CV_Falibeta_Soro.pdf" download="CV_Falibeta_Soro.pdf" className="btn-primary btn-lg">
              <Download className="w-4 h-4" aria-hidden="true" />{t('hero.downloadCv')}
            </a>
            <a href="#projects" className="btn-secondary btn-lg">{t('hero.seeWork')}</a>
            <span className="flex gap-1 ml-1">
              <SocialLinks linkClassName="icon-btn" />
            </span>
          </div>
        </div>

        {/* Portrait on a marker block — the page's colour, used as an object */}
        <figure className="md:col-span-5 lg:col-span-4 order-first md:order-none relative w-52 sm:w-60 md:w-full max-w-sm md:justify-self-end mr-4 md:mr-4">
          <div className="marker-block absolute inset-0 translate-x-4 translate-y-4 bg-marker rounded-lg" aria-hidden="true" />
          <img src="/assets/photo identite.jpg" alt={t('hero.portraitAlt')} width={360} height={450}
            className="relative w-full aspect-[4/5] object-cover rounded-lg border-2 border-ink" />
          <a href={CASE_STUDY_DATATOUR}
            className="absolute -left-3 bottom-5 md:-left-8 flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-md bg-ink text-paper text-xs sm:text-sm font-semibold whitespace-nowrap shadow-lg hover:-translate-y-0.5 transition-transform">
            <Trophy className="w-4 h-4 text-marker" aria-hidden="true" />
            {t('hero.badge')}
          </a>
        </figure>
      </div>
    </section>
  );
}
