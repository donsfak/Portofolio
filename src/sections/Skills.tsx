import { useTranslation } from 'react-i18next';
import { SKILL_STAGES, type SkillGroup } from '../data/portfolio';
import { SkillIcon } from '../lib/skillIcon';
import { useLocalized } from '../lib/useLocalized';

function Group({ group }: { group: SkillGroup }) {
  const { t } = useTranslation();
  const l = useLocalized();

  return (
    <div>
      {group.titleKey && (
        <h4 className="mb-3 pb-1.5 text-sm font-semibold text-slate border-b border-rule">{t(group.titleKey)}</h4>
      )}
      <ul className="space-y-3.5">
        {group.skills.map(name => (
          <li key={name} className="flex items-center gap-3">
            <SkillIcon name={name} size={44} />
            <span className="text-base font-semibold">{name}</span>
          </li>
        ))}
      </ul>
      {group.methods && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={t(group.titleKey ?? '')}>
          {group.methods.map(m => <li key={m.fr} className="tag text-sm">{l(m)}</li>)}
        </ul>
      )}
    </div>
  );
}

export function Skills() {
  const { t } = useTranslation();

  return (
    <section id="skills" className="section-container">
      <div className="section-head">
        <h2 className="section-heading">{t('skills.title')}</h2>
      </div>

      {/* The pipeline: one column per stage, read left to right; modelling, the
          core of the work, gets twice the width */}
      <ol className="grid sm:grid-cols-2 lg:grid-cols-6 gap-x-6 gap-y-10">
        {SKILL_STAGES.map((stage, i) => (
          <li key={stage.id} className={`relative pt-6 border-t-2 border-ink ${stage.wide ? 'sm:col-span-2 lg:col-span-2' : ''}`}>
            {/* Pipeline node on the rule */}
            <span className="absolute -top-[7px] left-0 w-3 h-3 rounded-full bg-paper border-2 border-ink" aria-hidden="true" />
            <p className="text-sm text-mute tabular-nums" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-1 text-lg font-bold tracking-tight">{t(stage.titleKey)}</h3>

            <div className={`mt-6 ${stage.wide ? 'grid sm:grid-cols-2 gap-x-6 gap-y-7' : ''}`}>
              {stage.groups.map((g, gi) => <Group key={g.titleKey ?? gi} group={g} />)}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
