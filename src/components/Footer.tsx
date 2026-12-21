import { usePortfolio } from '@/lib/content';

export function Footer() {
  const { content } = usePortfolio();
  const { site } = content;
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-night text-white">
      <div className="mx-auto max-w-[88rem] px-5 pt-16 pb-8 sm:px-8 lg:px-12">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="font-display text-2xl font-bold tracking-[-.02em]">
              Daud Zulfikar<span className="text-accent-yellow">.</span>
            </p>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
              Software engineer &amp; UI/UX designer. Membangun sistem web yang benar-benar dipakai
              orang.
            </p>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-[.16em] text-white/45">Tautan</p>
            <ul className="mt-4 space-y-2 text-sm text-white/75">
              <li>
                <a href={site.github} target="_blank" rel="noreferrer" className="link-line">
                  GitHub
                </a>
              </li>
              <li>
                <a href={site.linkedin} target="_blank" rel="noreferrer" className="link-line">
                  LinkedIn
                </a>
              </li>
              <li>
                <a href={`mailto:${site.email}`} className="link-line">
                  Email
                </a>
              </li>
              <li>
                <a href="#sertifikasi" className="link-line">
                  Sertifikasi
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-[.16em] text-white/45">Kolofon</p>
            <p className="mt-4 text-sm leading-relaxed text-white/65">
              Dibangun dengan React, Vite, Tailwind CSS, dan Framer Motion.
            </p>
            {site.sourceRepo && (
              <a
                href={site.sourceRepo}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-sm text-white/80 link-line"
              >
                Lihat kode sumber ↗
              </a>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono text-[11px] uppercase tracking-[.14em] text-white/45">
          <span>
            © {year} {site.name} · {site.location}
          </span>
          <a href="#top" className="text-white/70 transition-colors hover:text-white">
            Kembali ke atas ↑
          </a>
        </div>

        <p
          aria-hidden="true"
          className="mt-10 select-none text-center font-display text-[clamp(3rem,11.4vw,15rem)] font-extrabold leading-[.82] tracking-[-.05em] text-white/[.06]"
        >
          Daud Zulfikar
        </p>
      </div>
    </footer>
  );
}
