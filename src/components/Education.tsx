import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { usePortfolio } from '@/lib/content';
import { Reveal, SectionHead } from './ui';

type Repo = { name: string; language: string | null; url: string; updatedAt: string };

const LANGUAGE_COLOR: Record<string, string> = {
  PHP: '#777bb4',
  TypeScript: '#3178c6',
  JavaScript: '#e6b800',
  Blade: '#f7523f',
  Python: '#3572a5',
  HTML: '#e34c26',
  CSS: '#563d7c',
  'C#': '#178600',
};

const monthFormat = new Intl.DateTimeFormat('id-ID', { month: 'short', year: 'numeric' });

/** Daftar repositori publik terbaru, diambil langsung dari API GitHub. */
function Repos() {
  const { content } = usePortfolio();
  const { site } = content;
  const [repos, setRepos] = useState<Repo[]>(content.fallbackRepos);

  useEffect(() => {
    let alive = true;
    fetch(`https://api.github.com/users/${site.githubUser}/repos?sort=updated&per_page=30`)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error('gagal memuat'))))
      .then((data: unknown) => {
        if (!alive || !Array.isArray(data)) return;
        const list = (data as Record<string, unknown>[])
          .filter(
            (repo) =>
              !repo.fork &&
              typeof repo.size === 'number' &&
              repo.size > 0 &&
              repo.name !== site.githubUser &&
              !String(repo.name).endsWith('.github.io'),
          )
          .slice(0, 5)
          .map((repo) => ({
            name: String(repo.name),
            language: (repo.language as string | null) ?? null,
            url: String(repo.html_url),
            updatedAt: String(repo.pushed_at ?? repo.updated_at),
          }));
        if (list.length > 0) setRepos(list);
      })
      .catch(() => {
        /* pakai daftar cadangan */
      });
    return () => {
      alive = false;
    };
  }, [content.fallbackRepos, site.githubUser]);

  useEffect(() => {
    setRepos(content.fallbackRepos);
  }, [content.fallbackRepos]);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-ink-soft">Kode terbaru di GitHub</p>
        <a
          href={site.github}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-[11px] uppercase tracking-[.14em] text-ink-faint transition-colors hover:text-ink"
        >
          @{site.githubUser} ↗
        </a>
      </div>
      <ul className="mt-3 divide-y divide-ink/10 border-t border-ink/10">
        {repos.map((repo) => (
          <li key={repo.name}>
            <a
              href={repo.url}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center justify-between gap-4 py-3"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{
                    backgroundColor: LANGUAGE_COLOR[repo.language ?? ''] ?? '#9c9186',
                  }}
                />
                <span className="truncate font-mono text-sm text-ink transition-colors group-hover:text-accent-brown">
                  {repo.name}
                </span>
              </span>
              <span className="shrink-0 font-mono text-[11px] text-ink-faint">
                {repo.language ?? '—'} · {monthFormat.format(new Date(repo.updatedAt))}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Education() {
  const { content } = usePortfolio();
  return (
    <section id="pendidikan" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 lg:px-12">
        <SectionHead index="05" label="Pendidikan & keahlian" title="Belajar, lalu mempraktikkannya." />

        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[.16em] text-ink-soft">
              Pendidikan
            </h3>
            <div className="mt-5 divide-y divide-ink/10 border-t border-ink/10">
              {content.education.map((item) => (
                <div key={item.school} className="py-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="font-display text-2xl font-bold tracking-[-.02em]">
                      {item.school}
                    </h4>
                    <span className="font-mono text-[11px] uppercase tracking-[.12em] text-ink-faint">
                      {item.period}
                    </span>
                  </div>
                  <p className="mt-1.5 text-ink-soft">{item.degree}</p>
                  {item.note && (
                    <p className="mt-3 inline-flex items-center gap-2 text-sm text-ink-soft">
                      <span className="animate-blink h-2 w-2 rounded-full bg-accent-yellow" />
                      {item.note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-6">
            <h3 className="font-mono text-[11px] uppercase tracking-[.16em] text-ink-soft">
              Keahlian
            </h3>
            <div className="mt-5 border-t border-ink/10 pt-6">
              <p className="text-sm text-ink-soft">Keahlian inti</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {content.skills.core.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full bg-yellow-soft px-3.5 py-1.5 text-sm font-medium text-ink"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-7">
              <p className="text-sm text-ink-soft">Stack &amp; alat</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {content.skills.stack.map((skill) => (
                  <li
                    key={skill}
                    className="rounded-full border border-ink/15 bg-white/60 px-3.5 py-1.5 text-sm text-ink"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-10">
              <Repos />
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-20">
          <h3 className="font-mono text-[11px] uppercase tracking-[.16em] text-ink-soft">
            Publikasi
          </h3>
          <div className="mt-5 divide-y divide-ink/10 border-t border-ink/10">
            {content.publications.map((item) => (
              <a
                key={item.href}
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="group grid gap-2 py-6 lg:grid-cols-12 lg:items-baseline lg:gap-8"
              >
                <span className="font-mono text-[11px] uppercase tracking-[.14em] text-ink-faint lg:col-span-3">
                  {item.kind} · {item.date}
                </span>
                <span className="lg:col-span-9">
                  <span className="block font-display text-xl font-semibold leading-snug tracking-[-.015em] transition-colors group-hover:text-accent-brown">
                    {item.title}
                    <ArrowUpRight className="ml-1 inline h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-ink-soft">
                    {item.outlet}
                    {item.authors && ` — ${item.authors}`}
                  </span>
                </span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
