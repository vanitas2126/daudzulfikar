import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useInView } from 'framer-motion';
import { cn } from '@/utils/cn';
import { site } from '@/data/profile';

/** Kurva "expo out": cepat di awal, mendarat pelan. */
export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const IN_VIEW = { once: true, margin: '-10% 0px -6% 0px' };

/** Muncul perlahan sambil naik. */
export function Reveal({
  children,
  delay = 0,
  y = 26,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={IN_VIEW}
      transition={{ duration: 0.85, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Teks yang naik dari balik garis dasar, kata demi kata. */
export function MaskText({
  text,
  as: Tag = 'span',
  className,
  delay = 0,
}: {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  delay?: number;
}) {
  const words = text.split(' ');
  return (
    <Tag className={className}>
      {words.map((word, i) => (
        // Pemicu "whileInView" dipasang di pembungkus luar: elemen yang diamati
        // harus punya kotak di dalam layar (kata di dalamnya sengaja disembunyikan).
        <motion.span
          key={`${word}-${i}`}
          initial="hidden"
          whileInView="visible"
          viewport={IN_VIEW}
          className="inline-block overflow-hidden align-bottom pb-[.14em] -mb-[.14em]"
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: { y: '118%' },
              visible: {
                y: '0%',
                transition: { duration: 0.9, delay: delay + i * 0.05, ease: EASE },
              },
            }}
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </motion.span>
      ))}
    </Tag>
  );
}

/** Tombol yang sedikit tertarik ke arah kursor. */
export function Magnetic({
  children,
  className,
  strength = 0.32,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useRef(0);
  const y = useRef(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    x.current = (e.clientX - (rect.left + rect.width / 2)) * strength;
    y.current = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x: x.current, y: y.current });
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 20, mass: 0.4 }}
      className={cn('inline-block', className)}
    >
      {children}
    </motion.div>
  );
}

/** Angka yang menghitung naik saat masuk layar. */
export function CountUp({
  to,
  prefix = '',
  suffix = '',
  duration = 1.7,
}: {
  to: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-10% 0px' });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 4);
      setValue(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {value.toLocaleString('id-ID')}
      {suffix}
    </span>
  );
}

/** Jam lokal Bogor (WIB), diperbarui otomatis. */
export function LiveClock() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const format = new Intl.DateTimeFormat('id-ID', {
      timeZone: site.timezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const tick = () => setTime(format.format(new Date()).replace('.', ':'));
    tick();
    const id = window.setInterval(tick, 15000);
    return () => window.clearInterval(id);
  }, []);

  return <span className="tabular-nums">{time || '--:--'}</span>;
}

/** Label kecil bernomor dengan garis yang tergambar. */
export function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <div className="flex items-center gap-4">
      <span className="font-mono text-[11px] uppercase tracking-[.16em] text-accent-brown">{index}</span>
      <motion.span
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={IN_VIEW}
        transition={{ duration: 1.1, ease: EASE }}
        className="h-px w-12 origin-left bg-ink/25 sm:w-20"
      />
      <span className="font-mono text-[11px] uppercase tracking-[.16em] text-ink-soft">{label}</span>
    </div>
  );
}

export function SectionHead({
  index,
  label,
  title,
  size = 'lg',
  className,
}: {
  index: string;
  label: string;
  title: string;
  size?: 'lg' | 'sm';
  className?: string;
}) {
  return (
    <div className={className}>
      <SectionLabel index={index} label={label} />
      <MaskText
        text={title}
        as="h2"
        className={cn(
          'mt-6 font-display font-bold leading-[.96] tracking-[-.035em]',
          size === 'lg' ? 'text-[clamp(2.5rem,6.4vw,5.6rem)]' : 'text-[clamp(2.1rem,3.6vw,3.2rem)]',
        )}
      />
    </div>
  );
}
