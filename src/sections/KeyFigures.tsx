import { useTranslation } from 'react-i18next';
import { CASE_STUDY_DATATOUR, KEY_FIGURES } from '../data/portfolio';
import { useLocalized } from '../lib/useLocalized';

/** Full-bleed ink band of measured results, right under the hero. */
export function KeyFigures() {
  const { t } = useTranslation();
  const l = useLocalized();

  return (
    <section aria-labelledby="key-figures-title" className="band-ink">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h2 id="key-figures-title" className="text-xl md:text-2xl font-bold tracking-tight max-w-[40ch]">
            {t('figures.title')}
          </h2>
          <a href={CASE_STUDY_DATATOUR} className="text-sm font-semibold underline decoration-1 underline-offset-4 decoration-band-mute hover:decoration-band-ink">
            {t('figures.link')}
          </a>
        </div>

        <dl className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-10 border-t border-band-rule pt-10">
          {KEY_FIGURES.map((f, i) => (
            <div key={f.label.fr} className={`flex flex-col-reverse ${i > 0 ? 'lg:border-l lg:border-band-rule lg:pl-6' : ''}`}>
              <dt className="mt-3 text-sm md:text-base leading-snug text-band-mute max-w-[26ch]">{l(f.label)}</dt>
              <dd className="figure text-marker">
                {l(f.value)}{f.sup && <sup className="figure-sup">{l(f.sup)}</sup>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
