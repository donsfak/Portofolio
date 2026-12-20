import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Database, ScanFace, Trophy } from 'lucide-react';
import { CASE_STUDY_DATATOUR, KEY_FIGURES, PR_AUC } from '../data/portfolio';
import { useLocalized } from '../lib/useLocalized';

const icons = { rank: Trophy, volume: Database, score: null, faces: ScanFace };
const scores = [PR_AUC.lightgbm, PR_AUC.baseline];

function Comparison() {
  const { t, i18n } = useTranslation();
  const [relative, setRelative] = useState(false);
  const scale = relative ? PR_AUC.lightgbm : 1;
  const format = new Intl.NumberFormat(i18n.resolvedLanguage, {
    minimumFractionDigits: relative ? 1 : 2, maximumFractionDigits: 2,
  });

  return (
    <div className="mt-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="font-semibold">PR-AUC</span>
        <button type="button" className="text-sm rounded-full border border-band-mute px-3 py-2 hover:bg-band-rule aria-pressed:bg-marker aria-pressed:text-marker-ink"
          aria-pressed={relative} onClick={() => setRelative(!relative)}>
          {t('figures.relative')}
        </button>
      </div>
      <div aria-live="polite" className="space-y-3">
        {scores.map((value, i) => (
          <div key={value}>
            <div className="flex justify-between text-sm mb-1.5 tabular-nums">
              <span>{i ? t('figures.baseline') : 'LightGBM'}</span>
              <strong>{relative ? format.format(value / PR_AUC.baseline) + '×' : format.format(value)}</strong>
            </div>
            <div className="h-2 rounded-full bg-band-rule">
              <div className={`h-full rounded-full transition-[width] duration-500 ${i ? 'bg-band-mute' : 'bg-marker'}`}
                style={{ width: value / scale * 100 + '%' }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function KeyFigures() {
  const { t } = useTranslation();
  const l = useLocalized();
  return (
    <section aria-labelledby="key-figures-title" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <h2 id="key-figures-title" className="text-xl md:text-2xl font-bold tracking-tight">{t('figures.title')}</h2>
        <a href={CASE_STUDY_DATATOUR} className="action-link">{t('figures.link')}<ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
      <dl className="grid sm:grid-cols-2 lg:grid-cols-12 gap-4">
        {KEY_FIGURES.map(f => {
          const Icon = icons[f.id];
          return (
            <div key={f.id} className={`result ${f.id === 'score' ? 'band-ink lg:row-span-2 lg:col-span-5 lg:col-start-8 lg:row-start-1' : f.id === 'rank' ? 'bg-marker text-marker-ink lg:col-span-3 lg:row-span-2' : 'panel lg:col-span-4'}`}>
              <dt className="text-sm leading-relaxed">{l(f.label)}</dt>
              <dd className="order-first">
                {Icon && <Icon size={24} className="mb-4" aria-hidden="true" />}
                <span className={`figure ${f.id === 'score' ? 'text-marker' : ''}`}>
                  {l(f.value)}{f.sup && <sup className="figure-sup">{l(f.sup)}</sup>}
                </span>
                {f.id === 'score' && <Comparison />}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
