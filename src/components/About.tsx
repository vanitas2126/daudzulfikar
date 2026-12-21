import { usePortfolio } from '@/lib/content';
import { Reveal, SectionHead } from './ui';

const INK = '#1a1512';
const BROWN = '#7a4a2b';

function CoffeeNote() {
  return (
    <div className="mt-10 flex items-center gap-3">
      <svg width="46" height="52" viewBox="0 0 46 52" fill="none" aria-hidden="true">
        <path
          d="M15 12 C13 8 17 6 15 2"
          stroke={BROWN}
          strokeWidth="1.6"
          strokeLinecap="round"
          className="animate-steam"
        />
        <path
          d="M25 12 C23 8 27 6 25 2"
          stroke={BROWN}
          strokeWidth="1.6"
          strokeLinecap="round"
          className="animate-steam"
          style={{ animationDelay: '0.9s' }}
        />
        <path
          d="M8 18 H34 V32 C34 39 29 44 21 44 C13 44 8 39 8 32 Z"
          stroke={INK}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M34 22 H38 C41 22 42 25 42 27 C42 31 39 33 36 33 H34" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M4 49 H40" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span className="-rotate-2 font-hand text-[1.75rem] leading-none text-accent-brown">
        kopi + kode = produktif
      </span>
    </div>
  );
}

export function About() {
  const { content } = usePortfolio();
  return (
    <section id="tentang" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 lg:px-12">
        <SectionHead index="01" label="Tentang" title="Kenalan dulu." />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-8">
            <p className="font-display text-[clamp(1.5rem,2.9vw,2.45rem)] font-medium leading-[1.24] tracking-[-.02em]">
              {content.site.aboutText}
            </p>
          </Reveal>

          <Reveal delay={0.15} className="lg:col-span-4">
            <dl className="divide-y divide-ink/10 border-t border-ink/10">
              {content.aboutFacts.map(([label, value]) => (
                <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-4 py-4 text-sm">
                  <dt className="font-mono text-[11px] uppercase tracking-[.14em] text-ink-faint">
                    {label}
                  </dt>
                  <dd className="leading-relaxed text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            <CoffeeNote />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
