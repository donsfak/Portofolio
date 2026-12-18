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
      <ol className="border-t border-rule">
        {EXPERIENCES.map(exp => (
          <li key={exp.role.fr} className="grid md:grid-cols-12 gap-2 md:gap-8 py-8 border-b border-rule">
            <p className="md:col-span-3 text-sm text-mute tabular-nums">{l(exp.period)}</p>

            <div className="md:col-span-9 max-w-[68ch]">
              <h3 className="text-xl font-bold tracking-tight">{l(exp.role)}</h3>
              <p className="mt-1 text-sm text-slate">{exp.organization}</p>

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
