import { useTranslation } from 'react-i18next';
import { Network, ScatterChart, Spline, Trees, TrendingUp, type LucideIcon } from 'lucide-react';
import { SKILL_STAGES, type MethodGlyph, type SkillGroup } from '../data/portfolio';
import { SkillIcon } from '../lib/skillIcon';
import { useLocalized } from '../lib/useLocalized';

// Algorithms have no logo: a glyph of their shape on the same tile
const GLYPHS: Record<MethodGlyph, LucideIcon> = {
  linear: TrendingUp, logistic: Spline, tree: Network, forest: Trees, knn: ScatterChart,
};

function Group({ group, split = false }: { group: SkillGroup; split?: boolean }) {
  const { t } = useTranslation();
  const l = useLocalized();

  return (
    <div>
      {group.titleKey && (
        <h4 className="mb-3 pb-1.5 text-sm font-semibold text-slate border-b border-rule">{t(group.titleKey)}</h4>
      )}
      <ul className={split ? 'grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3.5' : 'space-y-3.5'}>
        {group.skills.map(name => (
          <li key={name} className="flex items-center gap-3">
            <SkillIcon name={name} size={44} />
            <span className="text-base font-semibold">{name}</span>
          </li>
        ))}
      </ul>
      {group.methods && (
        <ul className="mt-3 ml-5 pl-5 border-l-2 border-rule space-y-2.5" aria-label={t(group.titleKey ?? '')}>
          {group.methods.map(({ label, glyph }) => {
            const Glyph = GLYPHS[glyph];
            return (
              <li key={label.fr} className="flex items-center gap-3">
                <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center w-8 h-8 rounded-[23%] bg-tile text-tile-ink">
                  <Glyph className="w-4.5 h-4.5" strokeWidth={2.25} />
                </span>
                <span className="text-sm font-semibold">{l(label)}</span>
              </li>
            );
          })}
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

      {/* The pipeline, read left to right then top to bottom: data and modelling
          (the core of the work, twice as wide) on the first row, then back end,
          deployment and interfaces */}
      <ol className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14">
        {SKILL_STAGES.map((stage, i) => (
          <li key={stage.id} className={`relative pt-6 border-t-2 border-ink ${stage.wide ? 'md:col-span-2' : ''}`}>
            {/* Pipeline node on the rule */}
            <span className="absolute -top-[7px] left-0 w-3 h-3 rounded-full bg-paper border-2 border-ink" aria-hidden="true" />
            <p className="text-sm text-mute tabular-nums" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
            <h3 className="mt-1 text-lg font-bold tracking-tight">{t(stage.titleKey)}</h3>

            <div className={`mt-6 ${stage.wide ? 'grid sm:grid-cols-2 gap-x-10 gap-y-8' : ''}`}>
              {stage.groups.map((g, gi) => <Group key={g.titleKey ?? gi} group={g} split={!stage.wide} />)}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
