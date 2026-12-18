import { useTranslation } from 'react-i18next';

interface Step { title: string; body: string; proof: string }

/** How projects are run — a real sequence, so the steps are numbered. */
export function Method() {
  const { t } = useTranslation();
  const steps = t('method.steps', { returnObjects: true }) as Step[];

  return (
    <section id="method" className="section-container">
      <div className="grid md:grid-cols-12 gap-10 md:gap-8">
        <div className="md:col-span-4">
          <div className="md:sticky md:top-28">
            <h2 className="section-heading">{t('method.title')}</h2>
            <p className="mt-6 text-body text-slate max-w-[32ch]">{t('method.intro')}</p>
          </div>
        </div>

        <ol className="md:col-span-8 border-t-2 border-ink">
          {Array.isArray(steps) && steps.map((step, i) => (
            <li key={step.title} className="grid grid-cols-[3.5rem_1fr] md:grid-cols-[5rem_1fr] gap-4 py-7 border-b border-rule">
              <span className="figure text-4xl md:text-5xl text-ink/25" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="max-w-[60ch]">
                <h3 className="text-xl md:text-2xl font-bold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-body text-slate">{step.body}</p>
                <p className="mt-3 text-sm text-mute">
                  {t('method.proof')} <span className="font-semibold text-ink">{step.proof}</span>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
