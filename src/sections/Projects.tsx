import { lazy, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Images } from 'lucide-react';
import { Github } from '../components/BrandIcons';
import { DeferredContent } from '../components/DeferredContent';
import { PROJECTS, type Project } from '../data/portfolio';
import { useNearViewport } from '../lib/useNearViewport';
import { useLocalized } from '../lib/useLocalized';

const ProjectModal = lazy(() => import('../components/ProjectModal').then(module => ({
  default: module.ProjectModal,
})));
const FILTERS = ['all', ...new Set(PROJECTS.map(p => p.category))] as const;

interface CardProps { project: Project; featured?: boolean; onScreenshots: (p: Project) => void }

// Only the cards use resized images. Unknown assets keep their original URL.
const previews: Record<string, [string, number, number]> = {
  'assets/faceguard/scanner.webp': ['scanner', 1366, 745],
  'assets/case-study/courbes-pr.webp': ['courbes-pr', 1029, 772],
  'assets/weather/mobile.webp': ['mobile', 720, 1600],
  'assets/weather/graphiques.webp': ['graphiques', 720, 1600],
  'assets/weather/analyses.webp': ['analyses', 720, 1600],
  'assets/trackers_1.png': ['trackers_1', 369, 816],
  'assets/trackers_2.png': ['trackers_2', 369, 816],
  'assets/trackers_3.png': ['trackers_3', 369, 816],
};

function preview(src: string, wide = false) {
  if (!previews[src]) return { src };
  const [name, width, height] = previews[src];
  const thumb = `/assets/thumbs/${name}.webp`;
  return wide
    ? { src, width, height, srcSet: `${thumb} 640w, ${src} ${width}w`, sizes: '(min-width: 1024px) 560px, 90vw' }
    : { src: thumb, width, height };
}

function ProjectCard({ project, featured = false, onScreenshots }: CardProps) {
  const { t } = useTranslation();
  const l = useLocalized();

  const wide = featured || project.category === 'dataScience';

  return (
    <article className={`group panel lift overflow-hidden flex flex-col ${wide ? 'md:col-span-2 lg:grid lg:grid-cols-12' : ''}`}>
      <div className={`project-stage ${wide ? 'lg:col-span-7' : 'mobile'} ${featured ? 'featured' : ''}`}>
        {wide ? (
          <div className="browser-frame motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]">
            <img {...preview(project.image, true)} alt="" loading="lazy" className={`w-full ${featured ? 'bg-white p-2' : ''}`} />
          </div>
        ) : (
          (project.screenshots ?? [project.image]).slice(0, 3).map(src => (
            <img key={src} {...preview(src)} alt="" loading="lazy" />
          ))
        )}
      </div>

      <div className={`p-6 flex-1 flex flex-col ${wide ? 'lg:col-span-5 md:p-8' : ''}`}>
        <h3 className={`font-extrabold tracking-tight ${wide ? 'text-2xl sm:text-3xl md:text-4xl' : 'text-2xl'}`}>{l(project.title)}</h3>
        {project.metric && (
          <p className="mt-3 font-semibold"><span className="marked">{l(project.metric)}</span></p>
        )}
        <p className={`mt-3 text-slate flex-1 ${wide ? 'text-body' : 'text-sm leading-relaxed'}`}>{l(project.description)}</p>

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
  const [projects, nearProjects] = useNearViewport<HTMLElement>();
  const [activeFilter, setActiveFilter] = useState<(typeof FILTERS)[number]>('all');
  const [selected, setSelected] = useState<Project | null>(null);
  const closeModal = useCallback(() => setSelected(null), []);

  const filtered = activeFilter === 'all' ? PROJECTS : PROJECTS.filter(p => p.category === activeFilter);
  // The project with a written case study leads, full width
  const featured = filtered.find(p => p.caseStudy);
  const rest = filtered.filter(p => p !== featured);

  return (
    <>
      <section ref={projects} id="projects" className="section-container">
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

        <div className="grid md:grid-cols-2 gap-6">
          {featured && <ProjectCard project={featured} featured onScreenshots={setSelected} />}
          {rest.map(p => <ProjectCard key={p.title.fr} project={p} onScreenshots={setSelected} />)}
        </div>
      </section>

      {(nearProjects || selected) && (
        <DeferredContent silent={!selected} onClose={closeModal}>
          <ProjectModal key={selected?.title.fr} isOpen={selected !== null} onClose={closeModal}
            project={selected && { title: l(selected.title), screenshots: selected.screenshots ?? [] }} />
        </DeferredContent>
      )}
    </>
  );
}
