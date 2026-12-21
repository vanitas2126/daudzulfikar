import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { resolvePublicUrl, usePortfolio } from '@/lib/content';
import { CountUp, EASE, LiveClock, Magnetic, Reveal } from './ui';

function Letters({ text, delay = 0 }: { text: string; delay?: number }) {
  return (
    <>
      {text.split('').map((ch, i) => (
        <motion.span
          key={i}
          className="inline-block"
          initial={{ y: '112%', rotate: 8 }}
          animate={{ y: '0%', rotate: 0 }}
          transition={{ duration: 1.05, delay: delay + i * 0.045, ease: EASE }}
        >
          {ch}
        </motion.span>
      ))}
    </>
  );
}

function Portrait({ name, photoUrl, location }: { name: string; photoUrl: string; location: string }) {
  const [imageFailed, setImageFailed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);
  const rotate = useTransform(scrollYProgress, [0, 1], [2.4, -1.4]);

  useEffect(() => {
    setImageFailed(false);
  }, [photoUrl]);

  return (
    <motion.div ref={ref} style={{ rotate }} className="relative mx-auto w-full max-w-[25rem] lg:max-w-none">
      {/* catatan tangan */}
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, delay: 1.25, ease: EASE }}
        className="pointer-events-none absolute -top-11 left-1 z-10 hidden -rotate-6 items-center gap-1 sm:flex"
      >
        <span className="font-hand text-[1.7rem] leading-none text-accent-blue">halo, ini saya</span>
        <svg width="54" height="40" viewBox="0 0 54 40" fill="none" aria-hidden="true">
          <motion.path
            d="M3 8 C 20 0, 40 6, 48 28"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="text-accent-blue"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, delay: 1.5, ease: EASE }}
          />
          <motion.path
            d="M38 24 L48 29 L51 17"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-accent-blue"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 2.1, ease: EASE }}
          />
        </svg>
      </motion.div>

      {/* blok kuning di belakang foto */}
      <motion.div
        initial={{ opacity: 0, x: 0, y: 0 }}
        animate={{ opacity: 1, x: 14, y: 14 }}
        transition={{ duration: 1, delay: 0.9, ease: EASE }}
        className="absolute inset-0 rounded-[10px] bg-accent-yellow"
      />

      <motion.figure
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        transition={{ duration: 1.25, delay: 0.3, ease: EASE }}
        className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-brown-soft ring-1 ring-ink/10"
      >
        {photoUrl && !imageFailed ? (
          <motion.img
            style={{ y, scale: 1.12 }}
            src={photoUrl}
            alt={name}
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-[46%_25%]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(120%_95%_at_28%_18%,#fff6d8_0%,#f7dc8f_36%,#c08a55_76%,#7a4a2b_100%)]">
            <span className="font-display text-[8.5rem] font-extrabold leading-none tracking-[-.05em] text-ink/85 select-none">
              {name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('')}
            </span>
          </div>
        )}
      </motion.figure>

      <figcaption className="mt-3 flex items-center justify-between font-mono text-[10.5px] uppercase tracking-[.14em] text-ink-faint">
        <span>Fig. 01 — {name}</span>
        <span>{location}</span>
      </figcaption>
    </motion.div>
  );
}

function Stats({ stats }: { stats: typeof import('@/data/profile').stats }) {
  return (
    <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-ink/12 pt-8 sm:mt-20 lg:mt-28 lg:grid-cols-4 lg:gap-x-10">
      {stats.map((stat, i) => (
        <Reveal
          key={stat.label}
          delay={i * 0.08}
          className={i > 0 ? 'lg:border-l lg:border-ink/12 lg:pl-10' : undefined}
        >
          <p className="font-display text-[clamp(2.3rem,4.6vw,3.8rem)] font-bold leading-none tracking-[-.035em]">
            <CountUp to={stat.value} prefix={stat.prefix} suffix={stat.suffix} />
          </p>
          <p className="mt-2.5 max-w-[15rem] text-sm leading-snug text-ink-soft">{stat.label}</p>
        </Reveal>
      ))}
    </div>
  );
}

export function Hero() {
  const { content } = usePortfolio();
  const { site, stats } = content;
  const photoUrl = resolvePublicUrl(site.photoUrl);
  const [firstName = '', ...restName] = site.name.trim().split(/\s+/);
  const lastName = restName.join(' ');

  return (
    <section id="top" className="relative pt-28 sm:pt-32 lg:pt-40">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[.16em] text-ink-soft"
        >
          <span className="flex items-center gap-2.5">
            <span className="animate-blink h-2 w-2 rounded-full bg-accent-yellow" />
            {site.headline}
          </span>
          <span className="hidden sm:inline">
            {site.location} · <LiveClock /> WIB
          </span>
        </motion.div>

        <div className="mt-8 grid grid-cols-1 items-start gap-14 lg:mt-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            <h1
              aria-label={site.name}
              className="font-display text-[clamp(4.5rem,11.6vw,10.8rem)] font-extrabold leading-[.84] tracking-[-.045em]"
            >
              <span aria-hidden="true" className="block overflow-hidden pb-[.08em]">
                <Letters text={firstName} />
              </span>
              {lastName && (
                <span aria-hidden="true" className="block overflow-hidden pb-[.08em] lg:pl-[.4em]">
                  <Letters text={lastName} delay={0.16} />
                </span>
              )}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.6, ease: EASE }}
              className="mt-7 font-display text-[clamp(1.4rem,2.6vw,2.15rem)] font-medium leading-[1.12] tracking-[-.02em]"
            >
              {site.role}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.72, ease: EASE }}
              className="mt-5 max-w-[35rem] text-[1.05rem] leading-[1.72] text-ink-soft sm:text-lg"
            >
              {site.lead}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.84, ease: EASE }}
              className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4"
            >
              <Magnetic>
                <a href="#karya" className="btn-primary group">
                  Lihat karya
                  <ArrowDownRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
                </a>
              </Magnetic>
              <Magnetic>
                <a href="#kontak" className="btn-ghost group">
                  Hubungi saya
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Magnetic>
            </motion.div>

            <motion.ul
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.9, delay: 1.05 }}
              className="mt-9 flex flex-wrap gap-x-7 gap-y-2 font-mono text-xs uppercase tracking-[.12em] text-ink-soft"
            >
              <li>
                <a href={site.github} target="_blank" rel="noreferrer" className="link-line">
                  GitHub ↗
                </a>
              </li>
              <li>
                <a href={site.linkedin} target="_blank" rel="noreferrer" className="link-line">
                  LinkedIn ↗
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="link-line">
                  Email ↗
                </a>
              </li>
            </motion.ul>
          </div>

          <div className="lg:col-span-5 lg:mt-8 lg:pl-8">
            <Portrait name={site.name} photoUrl={photoUrl ?? ''} location={site.location} />
          </div>
        </div>

        <Stats stats={stats} />
      </div>
    </section>
  );
}
