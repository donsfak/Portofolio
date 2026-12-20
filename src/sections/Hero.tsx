import { Signal } from './Signal';
import { useTranslation } from 'react-i18next';
import { ArrowDownRight, Download, MapPin } from 'lucide-react';
import { LOCATION } from '../data/portfolio';
import { SocialLinks } from './SocialLinks';
import { useCv } from '../lib/useCv';

export function Hero() {
  const { t } = useTranslation();
  const cv = useCv();
  const atsPdf = useCv('pdf');
  const atsWord = useCv('docx');

  return (
    <section className="hero relative isolate max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-26 md:pt-28 pb-9 md:pb-12 grid grid-cols-[1fr_34%] md:grid-cols-[1fr_42%] gap-x-4 md:gap-x-10 items-center">
      <p className="col-span-2 md:col-span-1 flex items-center gap-2 text-sm text-slate mb-6">
        <span className="size-2 rounded-full bg-success ring-4 ring-success/10" aria-hidden="true" />
        {t('hero.available')}
      </p>

      <div>
        <h1 className="display">Soro<br />Falibeta</h1>
        <p className="mt-4 md:mt-6 flex items-center gap-3 text-lg min-[370px]:text-xl sm:text-3xl lg:text-4xl font-bold tracking-tight">
          <span aria-hidden="true" className="w-5 sm:w-8 h-1.5 bg-marker" />Data Scientist
        </p>
      </div>

      <figure className="portrait relative md:col-start-2 md:row-start-1 md:row-span-3"
        onPointerMove={({ currentTarget, clientX, clientY }) => {
          const box = currentTarget.getBoundingClientRect();
          currentTarget.style.setProperty('--dx', ((clientX - box.left) / box.width - 0.5) * 40 + 'px');
          currentTarget.style.setProperty('--dy', ((clientY - box.top) / box.height - 0.5) * 50 + 'px');
        }}
        onPointerLeave={({ currentTarget }) => {
          currentTarget.style.removeProperty('--dx');
          currentTarget.style.removeProperty('--dy');
        }}>
        <Signal />
        <div className="portrait-print">
          <img src="/assets/portrait-soro.webp" alt={t('hero.portraitAlt')} width={360} height={450}
            className="w-full aspect-[4/5] object-cover" />
        </div>
      </figure>

      <div className="col-span-2 md:col-span-1">
        <p className="mt-6 text-lg lg:text-xl leading-relaxed text-slate max-w-[50ch]">{t('hero.intro')}</p>
        <div className="mt-6 grid sm:flex grid-cols-2 gap-2 sm:gap-3">
          <a href="#projects" className="btn-primary px-2 sm:px-3 lg:px-5 lg:text-base">
            {t('hero.seeWork')}<ArrowDownRight className="hidden min-[370px]:block size-4" aria-hidden="true" />
          </a>
          <a {...cv} className="btn-secondary px-1 sm:px-3 lg:px-5 lg:text-base">
            <Download className="hidden min-[370px]:block size-4" aria-hidden="true" />{t('hero.downloadCv')}
          </a>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 text-sm">
          <span className="text-slate">{t('hero.ats')}</span>
          <a {...atsPdf} className="action-link py-2" aria-label="CV ATS PDF">PDF</a>
          <a {...atsWord} className="action-link py-2" aria-label="CV ATS Word">Word</a>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between sm:justify-start sm:gap-5">
          <span className="inline-flex items-center gap-1 text-sm text-slate">
            <MapPin className="size-4" aria-hidden="true" />{LOCATION}
          </span>
          <span className="flex sm:border-l sm:border-rule sm:pl-3">
            <SocialLinks linkClassName="icon-btn" />
          </span>
        </div>
      </div>
    </section>
  );
}
