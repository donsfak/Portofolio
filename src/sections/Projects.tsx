import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Github, Images } from 'lucide-react';
import { ProjectModal } from '../components/ProjectModal';
import { PROJECTS, type Project } from '../data/portfolio';
import { useLocalized } from '../lib/useLocalized';

const FILTERS = ['all', 'dataScience', 'mobile', 'web'] as const;

interface CardProps { project: Project; featured?: boolean; onScreenshots: (p: Project) => void }

function ProjectCard({ project, featured = false, onScreenshots }: CardProps) {
  const { t } = useTranslation();
  const l = useLocalized();

  return (
    <article className={`group panel overflow-hidden flex flex-col transition-colors hover:border-ink ${featured ? 'md:grid md:grid-cols-12 border-2 border-ink' : ''}`}>
      <div className={`overflow-hidden border-b border-rule ${featured ? 'bg-white md:col-span-7 md:border-b-0 md:border-r flex items-center' : 'bg-band'}`}>
        <img src={project.image} alt="" loading="lazy"
          className={`w-full transition-transform duration-500 group-hover:scale-[1.02] ${featured ? 'object-contain p-4 md:p-6' : 'aspect-video object-cover object-top'}`} />
      </div>

      <div className={`p-6 flex-1 flex flex-col ${featured ? 'md:col-span-5 md:p-8' : ''}`}>
        <h3 className={`font-extrabold tracking-tight ${featured ? 'text-3xl md:text-4xl' : 'text-2xl'}`}>{l(project.title)}</h3>
        {project.metric && (
          <p className="mt-3 font-semibold"><span className="marked">{l(project.metric)}</span></p>
        )}
        <p className={`mt-3 text-slate flex-1 ${featured ? 'text-body' : 'text-sm leading-relaxed'}`}>{l(project.description)}</p>

        <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Technologies">
          {project.technologies.map(tech => <li key={tech} className="tag">{tech}</li>)}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          {project.caseStudy && (
            <a href={project.caseStudy} className="btn-primary">{t('projects.caseStudy')}</a>
          )}
          {project.demo && project.screenshots && (
            <button onClick={() => onScreenshots(project)} className="action-link">
              <Images className="w-4 h-4" aria-hidden="true" />{t('projects.liveDemo')}
            </button>
          )}
          {project.github && (
            <a href={project.github} target="_blank" rel="noreferrer" className="action-link">
              <Github className="w-4 h-4" aria-hidden="true" />GitHub
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  const { t } = useTranslation();
  const l = useLocalized();
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>('all');
  const [selected, setSelected] = useState<Project | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  const filtered = activeFilter === 'all' ? PROJECTS : PROJECTS.filter(p => p.category === activeFilter);
  // The project with a written case study leads, full width
  const featured = filtered.find(p => p.caseStudy);
  const rest = filtered.filter(p => p !== featured);

  return (
    <>
      <section id="projects" className="section-container">
        <div className="section-head">
          <h2 className="section-heading">{t('projects.title')}</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label={t('projects.title')}>
            {FILTERS.map(f => (
              <button key={f} onClick={() => setActiveFilter(f)} aria-pressed={activeFilter === f} className="filter-btn">
                {t(`projects.filters.${f}`)}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="py-12 text-body text-slate border-y border-rule">{t('projects.empty')}</p>
        ) : (
          <div className="space-y-6">
            {featured && <ProjectCard project={featured} featured onScreenshots={setSelected} />}
            {rest.length > 0 && (
              <div className="grid md:grid-cols-2 gap-6">
                {rest.map(p => <ProjectCard key={p.title.fr} project={p} onScreenshots={setSelected} />)}
              </div>
            )}
          </div>
        )}
      </section>

      <ProjectModal isOpen={selected !== null} onClose={closeModal}
        project={selected && { title: l(selected.title), screenshots: selected.screenshots ?? [] }} />
    </>
  );
}
