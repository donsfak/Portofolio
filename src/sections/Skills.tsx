import { useTranslation } from 'react-i18next';
import { SKILL_CATEGORIES } from '../data/portfolio';

export function Skills() {
  const { t } = useTranslation();

  return (
    <section id="skills" className="section-container">
      <div className="section-head">
        <h2 className="section-heading">{t('skills.title')}</h2>
      </div>

      <dl className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 border-t border-rule">
        {SKILL_CATEGORIES.map(cat => (
          <div key={cat.id} className="py-6 border-b border-rule">
            <dt className="text-sm font-semibold text-ink">{t(cat.titleKey)}</dt>
            <dd className="mt-2 text-body text-slate">{cat.skills.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
