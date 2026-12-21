import { useEffect, useState } from 'react';
import { MotionConfig, motion, useScroll, useSpring } from 'framer-motion';
import { isLocalPreviewActive, PortfolioProvider } from '@/lib/content';
import { Ambient } from './components/Ambient';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Work } from './components/Work';
import { Experience } from './components/Experience';
import { Certifications } from './components/Certifications';
import { Education } from './components/Education';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { AdminApp } from './admin/AdminApp';

const SECTION_IDS = ['karya', 'pengalaman', 'sertifikasi', 'pendidikan', 'kontak'];

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.25 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-accent-yellow"
    />
  );
}

function PublicPortfolio() {
  const [active, setActive] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-35% 0px -55% 0px' },
    );
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Ambient />
      <ScrollProgress />
      <Navbar active={active} />
      <main>
        <Hero />
        <About />
        <Work />
        <Experience />
        <Certifications />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

function LocalPreviewBar() {
  const adminHref = `${window.location.pathname}?admin`;
  const liveHref = window.location.pathname;
  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-wrap items-center gap-2 rounded-full border border-ink/15 bg-white/95 px-4 py-2 text-xs shadow-lg backdrop-blur">
      <span className="h-2 w-2 rounded-full bg-amber-500" />
      <span className="font-semibold text-ink">Pratinjau lokal browser</span>
      <a href={adminHref} className="rounded-full bg-ink px-3 py-1 font-semibold text-white transition hover:bg-accent-brown">
        Kembali ke Admin
      </a>
      <a href={liveHref} className="rounded-full border border-ink/15 px-3 py-1 font-semibold text-ink-soft transition hover:border-ink hover:text-ink">
        Tutup pratinjau
      </a>
    </div>
  );
}

export default function App() {
  const adminMode = new URLSearchParams(window.location.search).has('admin');
  const previewLocal = !adminMode && isLocalPreviewActive();
  return (
    <MotionConfig reducedMotion="user">
      <PortfolioProvider>
        {adminMode ? <AdminApp /> : <PublicPortfolio />}
        {previewLocal && <LocalPreviewBar />}
      </PortfolioProvider>
    </MotionConfig>
  );
}
