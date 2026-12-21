import { useEffect } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';

/**
 * Cahaya ambien: tiga bercak warna lembut (biru, kuning, coklat) di atas
 * kertas putih. Bergerak pelan sendiri, dan ikut bergeser saat halaman digulir.
 */
export function Ambient() {
  const { scrollYProgress } = useScroll();
  const yBlue = useTransform(scrollYProgress, [0, 1], ['0vh', '60vh']);
  const yYellow = useTransform(scrollYProgress, [0, 1], ['0vh', '-40vh']);
  const xBrown = useTransform(scrollYProgress, [0, 1], ['0vw', '16vw']);
  const yBrown = useTransform(scrollYProgress, [0, 1], ['0vh', '-24vh']);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div
        style={{ y: yBlue }}
        className="absolute -left-[30vw] -top-[38vh] h-[115vw] w-[115vw] max-h-[1250px] max-w-[1250px]"
      >
        <div
          className="blob blob-drift h-full w-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(47,107,255,.19), rgba(47,107,255,.07) 55%, transparent 100%)',
          }}
        />
      </motion.div>

      <motion.div
        style={{ y: yYellow }}
        className="absolute -right-[26vw] -top-[20vh] h-[100vw] w-[100vw] max-h-[1100px] max-w-[1100px]"
      >
        <div
          className="blob blob-drift-reverse h-full w-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255,196,46,.30), rgba(255,196,46,.10) 55%, transparent 100%)',
          }}
        />
      </motion.div>

      <motion.div
        style={{ x: xBrown, y: yBrown }}
        className="absolute -bottom-[52vh] left-[6vw] h-[110vw] w-[130vw] max-h-[1200px] max-w-[1400px]"
      >
        <div
          className="blob blob-drift h-full w-full"
          style={{
            background:
              'radial-gradient(closest-side, rgba(122,74,43,.17), rgba(122,74,43,.06) 55%, transparent 100%)',
          }}
        />
      </motion.div>

      <div className="grain absolute inset-0" />
      <Spotlight />
    </div>
  );
}

/** Cahaya kecil yang mengikuti kursor (hanya untuk mouse/trackpad). */
function Spotlight() {
  const x = useMotionValue(-800);
  const y = useMotionValue(-800);
  const sx = useSpring(x, { stiffness: 90, damping: 26, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 90, damping: 26, mass: 0.6 });

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX - 320);
      y.set(e.clientY - 320);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [x, y]);

  return (
    <motion.div
      style={{
        x: sx,
        y: sy,
        background:
          'radial-gradient(closest-side, rgba(255,196,46,.13), rgba(47,107,255,.05) 60%, transparent 100%)',
      }}
      className="blob h-[640px] w-[640px] max-md:hidden"
    />
  );
}
