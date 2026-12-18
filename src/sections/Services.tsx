import { useTranslation } from 'react-i18next';

// Data work first: it is what the portfolio is for
const SERVICES = ['ml', 'dataAnalysis', 'bi', 'db', 'web', 'mobile'] as const;

export function Services() {
  const { t } = useTranslation();

  return (
    <section id="services" className="section-container">
      <div className="section-head">
        <h2 className="section-heading">{t('services.title')}</h2>
      </div>

      <dl className="grid md:grid-cols-2 gap-x-12 border-t border-rule">
        {SERVICES.map(key => (
          <div key={key} className="py-6 border-b border-rule max-w-[60ch]">
            <dt className="text-lg font-bold tracking-tight">{t(`services.${key}.title`)}</dt>
            <dd className="mt-2 text-sm leading-relaxed text-slate">{t(`services.${key}.description`)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
