import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { Project, ProjectVisual } from '@/data/profile';
import { resolvePublicUrl, usePortfolio } from '@/lib/content';
import { Reveal, SectionHead } from './ui';
import { SimbasDiagram } from './visuals/SimbasDiagram';
import { PurbayaDiagram } from './visuals/PurbayaDiagram';
import { PipelineDiagram } from './visuals/PipelineDiagram';

const VISUALS: Record<ProjectVisual, () => React.JSX.Element> = {
  simbas: SimbasDiagram,
  purbaya: PurbayaDiagram,
  pipeline: PipelineDiagram,
  custom: PipelineDiagram,
};

function ProjectMedia({ project }: { project: Project }) {
  const src = resolvePublicUrl(project.media?.url);
  if (!src || !project.media) return null;
  return project.media.type === 'video' ? (
    <video
      src={src}
      controls
      playsInline
      preload="metadata"
      className="aspect-[4/3] w-full rounded-xl bg-night object-cover"
    />
  ) : (
    <img
      src={src}
      alt={project.media.alt || project.title}
      loading="lazy"
      className="aspect-[4/3] w-full rounded-xl object-cover"
    />
  );
}

function Case({ project, flip }: { project: Project; flip: boolean }) {
  const Visual = VISUALS[project.visual];

  return (
    <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
      <Reveal className={cn('lg:col-span-5', flip && 'lg:order-2')}>
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[.16em] text-ink-soft">
          <span className="text-accent-brown">{project.index}</span>
          <span className="h-px w-8 bg-ink/25" />
          <span>{project.tag}</span>
        </div>

        <h3 className="mt-4 font-display text-[clamp(2.4rem,4.8vw,4.2rem)] font-bold leading-[.95] tracking-[-.035em]">
          {project.title}
        </h3>
        <p className="mt-2.5 font-display text-lg font-medium leading-snug text-ink-soft sm:text-xl">
          {project.subtitle}
        </p>
        <p className="mt-5 text-[1.02rem] leading-[1.75] text-ink-soft">{project.body}</p>

        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 border-t border-ink/12 pt-5 text-sm">
          {project.meta.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="pt-0.5 font-mono text-[11px] uppercase tracking-[.14em] text-ink-faint">
                {label}
              </dt>
              <dd className="text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        {project.highlights.length > 0 && (
          <ul className="mt-6 space-y-2.5">
            {project.highlights.map(([title, text]) => (
              <li key={title} className="flex gap-3 text-sm leading-relaxed">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-yellow" />
                <span className="text-ink-soft">
                  <strong className="font-semibold text-ink">{title}</strong> — {text}
                </span>
              </li>
            ))}
          </ul>
        )}

        {project.links.length > 0 && (
          <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
            {project.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink"
              >
                <span className="link-line">{link.label}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            ))}
          </div>
        )}
      </Reveal>

      <Reveal delay={0.12} className={cn('lg:col-span-7', flip && 'lg:order-1')}>
        <div
          className={cn(
            'relative overflow-hidden rounded-[24px] border border-ink/10 bg-linear-to-br p-3 sm:p-6 lg:p-8',
            project.tint,
          )}
        >
          {project.media?.url ? <ProjectMedia project={project} /> : <Visual />}
        </div>
      </Reveal>
    </article>
  );
}

export function Work() {
  const { content } = usePortfolio();
  return (
    <section id="karya" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 lg:px-12">
        <SectionHead index="02" label="Karya terpilih" title="Sistem yang sudah dipakai." />
        <div className="space-y-24 sm:space-y-32">
          {content.projects.map((project, i) => (
            <Case key={project.id} project={project} flip={i % 2 === 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
