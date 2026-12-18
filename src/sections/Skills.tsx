import { useTranslation } from 'react-i18next';
import { SKILL_STAGES } from '../data/portfolio';
import { SkillIcon } from '../lib/skillIcon';

export function Skills() {
  const { t } = useTranslation();

  return (
    <section id="skills" className="section-container">
      <div className="section-head">
        <h2 className="section-heading">{t('skills.title')}</h2>
      </div>

      {/* The pipeline: one column per stage, read left to right */}
      <ol className="grid sm:grid-cols-2 lg:grid-cols-5 gap-x-6 gap-y-10">
        {SKILL_STAGES.map((stage, i) => (
          <li key={stage.id} className="relative pt-6 border-t-2 border-ink">
            {/* Pipeline node on the rule */}
            <span className="absolute -top-[7px] left-0 w-3 h-3 rounded-full bg-paper border-2 border-ink" aria-hidden="true" />
            <p className="text-sm text-mute tabular-nums" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-1 text-lg font-bold tracking-tight">{t(stage.titleKey)}</h3>

            <ul className="mt-6 space-y-3.5">
              {stage.skills.map(name => (
                <li key={name} className="flex items-center gap-3">
                  <SkillIcon name={name} size={44} />
                  <span className="text-base font-semibold">{name}</span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  );
}
