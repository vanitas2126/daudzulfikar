import { useRef } from 'react';
import { motion, useInView, useScroll, useSpring } from 'framer-motion';
import { cn } from '@/utils/cn';
import type { ExperienceItem } from '@/data/profile';
import { resolvePublicUrl, usePortfolio } from '@/lib/content';
import { EASE, IN_VIEW, SectionHead } from './ui';

function Item({ item }: { item: ExperienceItem }) {
  const ref = useRef<HTMLLIElement>(null);
  const active = useInView(ref, { margin: '-45% 0px -45% 0px' });

  return (
    <motion.li
      ref={ref}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={IN_VIEW}
      transition={{ duration: 0.8, ease: EASE }}
      className="relative pb-12 pl-8 last:pb-0 sm:pl-12"
    >
      <span
        className={cn(
          'absolute -left-[5.5px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-white transition-colors duration-500',
          active ? 'bg-accent-yellow' : 'bg-ink/25',
        )}
      />
      <p className="font-mono text-[11px] uppercase tracking-[.14em] text-ink-soft">
        {item.period} <span className="text-ink-faint">· {item.duration}</span>
      </p>
      <h3 className="mt-2 font-display text-2xl font-bold tracking-[-.02em] sm:text-[1.75rem]">
        {item.role}
      </h3>
      <p className="mt-1 text-base text-ink-soft">
        {item.company}
        {item.location && <span className="text-ink-faint"> · {item.location}</span>}
      </p>
      {item.bullets.length > 0 && (
        <ul className="mt-4 max-w-2xl space-y-2.5 text-[0.975rem] leading-relaxed text-ink-soft">
          {item.bullets.map((bullet) => (
            <li key={bullet} className="flex gap-3.5">
              <span className="mt-3 h-px w-3 shrink-0 bg-ink/30" />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      )}
      {item.media?.url && (
        <figure className="mt-5 max-w-xl overflow-hidden rounded-2xl border border-ink/10 bg-paper-warm">
          {item.media.type === 'video' ? (
            <video
              src={resolvePublicUrl(item.media.url) ?? undefined}
              controls
              playsInline
              preload="metadata"
              className="aspect-[16/9] w-full object-cover"
            />
          ) : (
            <img
              src={resolvePublicUrl(item.media.url) ?? undefined}
              alt={item.media.alt || `${item.role} — ${item.company}`}
              loading="lazy"
              className="aspect-[16/9] w-full object-cover"
            />
          )}
        </figure>
      )}
    </motion.li>
  );
}

export function Experience() {
  const { content } = usePortfolio();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 55%'] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.3 });

  return (
    <section id="pengalaman" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <SectionHead index="03" label="Pengalaman" title="Tempat saya bekerja." size="sm" />
              <p className="mt-5 max-w-sm leading-relaxed text-ink-soft">
                Dari proyek pengabdian masyarakat dan toko online, sampai pekerjaan lepas dan
                magang IT Support.
              </p>
            </div>
          </div>

          <div ref={ref} className="lg:col-span-8">
            <ol className="relative border-l border-ink/12">
              <motion.span
                style={{ scaleY }}
                className="absolute -left-px top-0 h-full w-[2px] origin-top bg-accent-yellow"
              />
              {content.experience.map((item) => (
                <Item key={item.id} item={item} />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
