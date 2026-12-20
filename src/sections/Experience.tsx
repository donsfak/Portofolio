import { useTranslation } from 'react-i18next';
import { EXPERIENCES } from '../data/portfolio';
import { useLocalized } from '../lib/useLocalized';

export function Experience() {
  const { t } = useTranslation();
  const l = useLocalized();

  return (
    <section id="experience" className="section-container">
      <div className="section-head">
        <h2 className="section-heading">{t('experience.title')}</h2>
      </div>

      {/* Most recent first; the period sits in the margin like a CV */}
      <ol className="timeline">
        {EXPERIENCES.map(exp => (
          <li key={exp.role.fr} className="relative panel lift grid lg:grid-cols-12 gap-3 lg:gap-8 p-5 sm:p-7">
            <p className="lg:col-span-3 text-sm text-mute tabular-nums">{l(exp.period)}</p>

            <div className="lg:col-span-9 max-w-[68ch]">
              <h3 className="text-2xl font-bold tracking-tight">{l(exp.role)}</h3>
              <p className="mt-1 font-medium text-slate">{exp.organization}</p>

              <ul className="mt-4 space-y-2 text-body text-slate list-disc pl-5 marker:text-rule">
                {exp.bullets.map(item => <li key={item.fr}>{l(item)}</li>)}
              </ul>

              <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
                {exp.tags.map(tag => <li key={tag} className="tag">{tag}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
