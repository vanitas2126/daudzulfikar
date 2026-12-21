import { motion } from 'framer-motion';
import { EASE } from '../ui';
import { DIAGRAM_VIEWPORT, draw, fade, pop } from './motion';

const INK = '#1a1512';
const MUTED = '#5e5349';
const LINE = 'rgba(26,21,18,0.16)';
const YELLOW = '#ffc42e';

const steps = [
  { x: 110, title: 'Perencanaan', caption: 'kebutuhan & ruang lingkup', delay: 0.55 },
  { x: 270, title: 'Desain', caption: 'wireframe & antarmuka', delay: 0.95 },
  { x: 430, title: 'Implementasi', caption: 'kode, uji, rapikan', delay: 1.3 },
  { x: 590, title: 'Deployment', caption: 'server, domain, SSL', delay: 1.65 },
];

function StepIcon({ index }: { index: number }) {
  const common = {
    stroke: INK,
    strokeWidth: 1.7,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (index === 0) {
    return (
      <g {...common}>
        <rect x="-9" y="-10" width="18" height="21" rx="3" />
        <path d="M-4 -13 H4 V-9 H-4 Z" />
        <path d="M-5 -2 H5 M-5 3 H5 M-5 8 H1" />
      </g>
    );
  }
  if (index === 1) {
    return (
      <g {...common}>
        <rect x="-12" y="-10" width="24" height="20" rx="3" />
        <path d="M-12 -4 H12 M-3 -4 V10" />
      </g>
    );
  }
  if (index === 2) {
    return (
      <g {...common}>
        <path d="M-6 -7 L-13 0 L-6 7" />
        <path d="M6 -7 L13 0 L6 7" />
        <path d="M2.5 -9 L-2.5 9" />
      </g>
    );
  }
  return (
    <g {...common}>
      <path d="M0 6 V-9 M-6 -3 L0 -9 L6 -3" />
      <path d="M-11 4 V10 H11 V4" />
    </g>
  );
}

/** Alur proyek lepas: perencanaan → desain → implementasi → deployment. */
export function PipelineDiagram() {
  return (
    <motion.svg
      initial="hidden"
      whileInView="visible"
      viewport={DIAGRAM_VIEWPORT}
      viewBox="0 0 680 262"
      className="h-auto w-full"
      role="img"
      aria-label="Alur kerja proyek lepas: perencanaan, desain, implementasi, lalu deployment."
    >
      <text x="20" y="26" className="font-mono" fontSize="10.5" letterSpacing="1.4" fill={MUTED}>
        DARI RENCANA SAMPAI ONLINE
      </text>
      <text
        x="660"
        y="26"
        textAnchor="end"
        className="font-mono"
        fontSize="10.5"
        letterSpacing="1.4"
        fill={MUTED}
      >
        2024 — 2025
      </text>

      <path d="M40 120 H640" stroke={LINE} strokeWidth="2" fill="none" />
      <motion.path
        d="M40 120 H640"
        stroke={YELLOW}
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        variants={draw(0.3, 1.8, [0.45, 0, 0.55, 1])}
      />
      <circle cx="40" cy="120" r="5" fill={INK} />
      <circle cx="640" cy="120" r="5" fill={YELLOW} stroke={INK} strokeWidth="1.2" className="animate-blink" />

      {steps.map((step, i) => (
        <g key={step.title}>
          <motion.g
            style={{ transformOrigin: `${step.x}px 120px` }}
            variants={{
              hidden: { scale: 0.7, opacity: 0 },
              visible: {
                scale: 1,
                opacity: 1,
                transition: { duration: 0.7, delay: 0.1 + i * 0.08, ease: EASE },
              },
            }}
          >
            <circle cx={step.x} cy="120" r="36" fill="#fff" stroke={LINE} strokeWidth="1.5" />
            <motion.circle
              cx={step.x}
              cy="120"
              r="36"
              fill="#fff3cf"
              stroke={INK}
              strokeWidth="1.5"
              variants={fade(step.delay, 0.4)}
            />
            <g transform={`translate(${step.x} 120)`}>
              <StepIcon index={i} />
            </g>
          </motion.g>

          <motion.g
            style={{ transformOrigin: `${step.x + 27}px 93px` }}
            variants={pop(step.delay + 0.15)}
          >
            <circle cx={step.x + 27} cy="93" r="10" fill={INK} />
            <path
              d={`M${step.x + 22.5} 93 l3 3 l5 -6`}
              stroke="#fff"
              strokeWidth="1.8"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.g>

          <text
            x={step.x}
            y="186"
            textAnchor="middle"
            className="font-mono"
            fontSize="10"
            letterSpacing="1.4"
            fill={MUTED}
          >
            0{i + 1}
          </text>
          <text
            x={step.x}
            y="208"
            textAnchor="middle"
            className="font-display"
            fontSize="15.5"
            fontWeight="700"
            fill={INK}
          >
            {step.title}
          </text>
          <text x={step.x} y="227" textAnchor="middle" fontSize="11" fill={MUTED}>
            {step.caption}
          </text>
        </g>
      ))}
    </motion.svg>
  );
}
