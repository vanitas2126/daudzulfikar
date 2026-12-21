import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import { cn } from '@/utils/cn';
import { resolvePublicUrl, usePortfolio } from '@/lib/content';
import { EASE } from './ui';

export const NAV_LINKS = [
  { href: '#karya', label: 'Karya' },
  { href: '#pengalaman', label: 'Pengalaman' },
  { href: '#sertifikasi', label: 'Sertifikasi' },
  { href: '#pendidikan', label: 'Pendidikan' },
  { href: '#kontak', label: 'Kontak' },
];

export function Navbar({ active }: { active: string }) {
  const { content } = usePortfolio();
  const { site } = content;
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const previous = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);
    setHidden(latest > 180 && latest > previous + 2);
  });

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const cv = resolvePublicUrl(site.cvUrl);

  return (
    <>
      <motion.header
        animate={hidden && !open ? 'hidden' : 'shown'}
        variants={{ shown: { y: '0%' }, hidden: { y: '-110%' } }}
        transition={{ duration: 0.5, ease: EASE }}
        className="fixed inset-x-0 top-0 z-40"
      >
        <div
          className={cn(
            'pointer-events-none absolute inset-0 border-b border-ink/8 bg-white/80 backdrop-blur-md transition-opacity duration-300',
            scrolled ? 'opacity-100' : 'opacity-0',
          )}
        />
        <div className="relative mx-auto flex max-w-[88rem] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-[-.02em] text-ink"
            onClick={() => setOpen(false)}
          >
            Daud Zulfikar<span className="text-accent-yellow">.</span>
          </a>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
            {NAV_LINKS.map((link) => {
              const isActive = active === link.href.slice(1);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'relative py-1 text-sm font-medium transition-colors',
                    isActive ? 'text-ink' : 'text-ink-soft hover:text-ink',
                  )}
                >
                  {link.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-dot"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-accent-yellow"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {cv ? (
              <a
                href={cv}
                download
                className="hidden !py-2.5 !px-4 !text-sm sm:inline-flex btn-ghost"
              >
                Unduh CV
                <ArrowDownToLine className="h-4 w-4" />
              </a>
            ) : (
              <a href="#kontak" className="hidden !py-2.5 !px-4 !text-sm sm:inline-flex btn-primary">
                Hubungi saya
                <ArrowUpRight className="h-4 w-4" />
              </a>
            )}

            <button
              type="button"
              aria-label={open ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-white/70 md:hidden"
            >
              <span className="relative block h-3 w-4">
                <span
                  className={cn(
                    'absolute left-0 block h-[1.5px] w-4 bg-ink transition-all duration-300',
                    open ? 'top-1.5 rotate-45' : 'top-0',
                  )}
                />
                <span
                  className={cn(
                    'absolute left-0 block h-[1.5px] w-4 bg-ink transition-all duration-300',
                    open ? 'top-1.5 -rotate-45' : 'top-3',
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-30 flex flex-col justify-between bg-white/95 px-6 pt-28 pb-24 backdrop-blur-lg md:hidden"
          >
            <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
              {NAV_LINKS.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, delay: 0.05 + i * 0.05, ease: EASE }}
                  className="font-display text-[clamp(2.4rem,11vw,3.6rem)] font-bold leading-[1.08] tracking-[-.03em] text-ink"
                >
                  {link.label}
                </motion.a>
              ))}
            </nav>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="space-y-4"
            >
              <p className="font-mono text-[11px] uppercase tracking-[.16em] text-ink-soft">
                {site.location}
              </p>
              <div className="flex flex-wrap gap-5 text-sm font-medium">
                <a href={site.github} target="_blank" rel="noreferrer" className="link-line">
                  GitHub ↗
                </a>
                <a href={site.linkedin} target="_blank" rel="noreferrer" className="link-line">
                  LinkedIn ↗
                </a>
                <a href={`mailto:${site.email}`} className="link-line">
                  Email ↗
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
