import { useTranslation } from 'react-i18next';
import { LOCATION } from '../data/portfolio';

export function About() {
  const { t } = useTranslation();

  const facts = [
    { term: t('about.education'),   value: t('about.educationValue') },
    { term: t('about.currentRole'), value: t('about.currentRoleValue') },
    { term: t('about.location'),    value: LOCATION },
    { term: t('about.available'),   value: t('about.availableDesc') },
  ];

  return (
    <section id="about" className="section-container">
      <div className="section-head">
        <h2 className="section-heading">{t('about.title')}</h2>
      </div>

      <div className="grid md:grid-cols-12 gap-10 md:gap-8">
        <div className="md:col-span-7 space-y-5 text-lg leading-relaxed text-slate max-w-[65ch]">
          <p>{t('about.description1')}</p>
          <p>{t('about.description2')}</p>
        </div>

        <dl className="md:col-span-5 md:col-start-8 panel divide-y divide-rule px-5">
          {facts.map(({ term, value }) => (
            <div key={term} className="py-4 grid lg:grid-cols-[8rem_1fr] gap-2">
              <dt className="text-sm text-mute">{term}</dt>
              <dd className="text-sm font-medium text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
