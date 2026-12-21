import { motion, useReducedMotion } from 'framer-motion';
import { EASE } from '../ui';
import { DIAGRAM_VIEWPORT, draw, fade, rise } from './motion';

const INK = '#1a1512';
const MUTED = '#5e5349';
const SOFT = '#f5f2ec';
const LINE = 'rgba(26,21,18,0.16)';
const YELLOW = '#ffc42e';
const BLUE = '#2f6bff';
const BLUE_SOFT = '#e8efff';

const rows = [
  { name: 'PET bersih', kg: '1,5 kg', value: 'Rp 4.500' },
  { name: 'Kardus', kg: '3,2 kg', value: 'Rp 9.600' },
  { name: 'Kaleng', kg: '0,8 kg', value: 'Rp 4.350' },
];

const receiptLines: [string, string][] = [
  ['Nasabah', '#0127'],
  ['PET bersih', '1,5 kg'],
  ['Kardus', '3,2 kg'],
  ['Kaleng', '0,8 kg'],
];

// Tepi bawah struk bergerigi (kertas thermal)
const teeth = Array.from(
  { length: 8 },
  (_, i) => `L${622 - i * 19.5 - 9.75} 262 L${622 - (i + 1) * 19.5} 256`,
).join(' ');

const barcode = (() => {
  const widths = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2];
  let x = 510;
  return widths.map((w) => {
    const bar = { x, w };
    x += w + 2;
    return bar;
  });
})();

const bars = [40, 56, 50, 70, 84, 100];
const months = ['Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt'];

const connectors = [
  'M340 150 C 388 150, 384 96, 432 96',
  'M340 226 C 402 226, 370 384, 432 384',
  'M180 290 L180 340',
];

/** Ilustrasi alur SIMBAS: tablet → printer thermal → saldo & laporan. */
export function SimbasDiagram() {
  const reduce = useReducedMotion();

  return (
    <motion.svg
      initial="hidden"
      whileInView="visible"
      viewport={DIAGRAM_VIEWPORT}
      viewBox="0 0 680 500"
      className="h-auto w-full"
      role="img"
      aria-label="Ilustrasi alur kerja SIMBAS: tablet mencatat setoran sampah, printer thermal mencetak bukti transaksi, lalu saldo nasabah dan laporan keuangan diperbarui otomatis."
    >
      <defs>
        <clipPath id="simbas-receipt">
          <rect x="440" y="107" width="208" height="180" />
        </clipPath>
      </defs>

      <text x="20" y="26" className="font-mono" fontSize="10.5" letterSpacing="1.4" fill={MUTED}>
        ALUR KERJA DI LAPANGAN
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
        BANK SAMPAH EMAS RW 12
      </text>

      {/* garis alur data */}
      {connectors.map((d, i) => (
        <g key={d}>
          <motion.path
            d={d}
            fill="none"
            stroke="rgba(26,21,18,.34)"
            strokeWidth="1.4"
            strokeDasharray="3 5"
            variants={fade(0.5 + i * 0.15)}
          />
          {!reduce && (
            <circle r="3.6" fill={YELLOW} stroke={INK} strokeWidth="1">
              <animateMotion dur={`${2.6 + i * 0.5}s`} repeatCount="indefinite" path={d} />
            </circle>
          )}
        </g>
      ))}

      {/* tablet */}
      <motion.g variants={rise(0)}>
        <rect x="20" y="60" width="320" height="230" rx="22" fill={INK} />
        <rect x="34" y="74" width="292" height="202" rx="10" fill="#fff" />
        <text
          x="52"
          y="101"
          className="font-mono"
          fontSize="11"
          fontWeight="600"
          letterSpacing="1.6"
          fill={INK}
        >
          SIMBAS
        </text>
        <rect x="226" y="88" width="84" height="20" rx="10" fill={SOFT} />
        <text x="268" y="102" textAnchor="middle" fontSize="10" fontWeight="600" fill={MUTED}>
          Setor sampah
        </text>
        <line x1="34" y1="117" x2="326" y2="117" stroke={LINE} />

        {rows.map((row, i) => (
          <g key={row.name}>
            <rect x="50" y={128 + i * 30} width="260" height="26" rx="7" fill={SOFT} />
            <text x="60" y={145 + i * 30} fontSize="12" fill={INK}>
              {row.name}
            </text>
            <text
              x="214"
              y={145 + i * 30}
              textAnchor="end"
              className="font-mono"
              fontSize="10.5"
              fill={MUTED}
            >
              {row.kg}
            </text>
            <text
              x="300"
              y={145 + i * 30}
              textAnchor="end"
              className="font-mono"
              fontSize="10.5"
              fontWeight="600"
              fill={INK}
            >
              {row.value}
            </text>
          </g>
        ))}

        <text x="60" y="239" fontSize="12" fontWeight="700" fill={INK}>
          Total
        </text>
        <text
          x="214"
          y="239"
          textAnchor="end"
          className="font-mono"
          fontSize="11"
          fontWeight="600"
          fill={INK}
        >
          5,5 kg
        </text>
        <text
          x="300"
          y="239"
          textAnchor="end"
          className="font-mono"
          fontSize="11"
          fontWeight="600"
          fill={INK}
        >
          Rp 18.450
        </text>
        <rect x="50" y="249" width="260" height="20" rx="7" fill={YELLOW} />
        <text x="180" y="263" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK}>
          Simpan &amp; cetak struk
        </text>

        <text x="20" y="314" className="font-mono" fontSize="10.5" letterSpacing="1.4" fill={MUTED}>
          TABLET · SAMSUNG GALAXY TAB A9
        </text>
      </motion.g>

      {/* printer thermal + struk */}
      <motion.g variants={rise(0.15)}>
        <text x="432" y="52" className="font-mono" fontSize="10.5" letterSpacing="1.4" fill={MUTED}>
          PRINTER THERMAL 80 MM
        </text>
        <rect x="432" y="64" width="216" height="64" rx="12" fill="#fff" stroke={LINE} strokeWidth="1.2" />
        <rect x="448" y="78" width="44" height="9" rx="4.5" fill={SOFT} />
        <circle cx="626" cy="82.5" r="4" fill={YELLOW} className="animate-blink" />
        <rect x="456" y="104" width="168" height="6" rx="3" fill={INK} />
      </motion.g>

      <g clipPath="url(#simbas-receipt)">
        <motion.g
          variants={{
            hidden: { y: -170 },
            visible: { y: 0, transition: { duration: 1.4, delay: 0.85, ease: EASE } },
          }}
        >
          <path d={`M466 90 H622 V256 ${teeth} Z`} fill="#fff" stroke={LINE} strokeWidth="1.2" />
          <text
            x="544"
            y="132"
            textAnchor="middle"
            className="font-mono"
            fontSize="10.5"
            fontWeight="600"
            letterSpacing="1.8"
            fill={INK}
          >
            BUKTI SETOR
          </text>
          <line x1="480" y1="142" x2="608" y2="142" stroke={LINE} strokeDasharray="2 3" />
          {receiptLines.map(([label, value], i) => (
            <g key={label}>
              <text x="482" y={158 + i * 14} className="font-mono" fontSize="9.5" fill={MUTED}>
                {label}
              </text>
              <text
                x="606"
                y={158 + i * 14}
                textAnchor="end"
                className="font-mono"
                fontSize="9.5"
                fill={INK}
              >
                {value}
              </text>
            </g>
          ))}
          <line x1="480" y1="209" x2="608" y2="209" stroke={LINE} strokeDasharray="2 3" />
          <text x="482" y="225" className="font-mono" fontSize="10" fontWeight="600" fill={INK}>
            TOTAL
          </text>
          <text
            x="606"
            y="225"
            textAnchor="end"
            className="font-mono"
            fontSize="10"
            fontWeight="600"
            fill={INK}
          >
            Rp 18.450
          </text>
          {barcode.map((bar) => (
            <rect key={bar.x} x={bar.x} y="234" width={bar.w} height="14" fill={INK} />
          ))}
        </motion.g>
      </g>

      {/* saldo nasabah */}
      <motion.g variants={rise(0.3)}>
        <rect x="20" y="340" width="320" height="136" rx="16" fill="#fff" stroke={LINE} strokeWidth="1.2" />
        <text x="40" y="368" className="font-mono" fontSize="10.5" letterSpacing="1.4" fill={MUTED}>
          SALDO NASABAH
        </text>
        <rect x="250" y="353" width="70" height="21" rx="10.5" fill={BLUE_SOFT} />
        <circle cx="263" cy="363.5" r="3" fill={BLUE} className="animate-blink" />
        <text x="272" y="367" className="font-mono" fontSize="9.5" fontWeight="600" fill={BLUE}>
          real-time
        </text>
        <text
          x="40"
          y="408"
          className="font-display"
          fontSize="31"
          fontWeight="700"
          letterSpacing="-0.8"
          fill={INK}
        >
          Rp 1.284.500
        </text>
        <text x="40" y="429" fontSize="11.5" fill={MUTED}>
          diperbarui otomatis setiap setoran
        </text>
        <motion.path
          d="M40 462 L78 456 L116 459 L154 450 L192 453 L230 444 L268 447 L306 438 L320 435"
          fill="none"
          stroke={BLUE}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          variants={draw(0.9)}
        />
      </motion.g>

      {/* laporan keuangan */}
      <motion.g variants={rise(0.45)}>
        <rect x="432" y="292" width="216" height="184" rx="16" fill="#fff" stroke={LINE} strokeWidth="1.2" />
        <text x="452" y="320" className="font-mono" fontSize="10.5" letterSpacing="1.4" fill={MUTED}>
          LAPORAN KEUANGAN
        </text>
        <text x="628" y="320" textAnchor="end" className="font-mono" fontSize="9.5" fill={MUTED}>
          otomatis
        </text>
        {bars.map((h, i) => (
          <motion.rect
            key={i}
            x={456 + i * 30}
            width="18"
            rx="4"
            fill={i === bars.length - 1 ? YELLOW : BLUE}
            variants={{
              hidden: { height: 0, y: 446 },
              visible: {
                height: h,
                y: 446 - h,
                transition: { duration: 0.9, delay: 0.7 + i * 0.07, ease: EASE },
              },
            }}
          />
        ))}
        <line x1="452" y1="446" x2="628" y2="446" stroke={LINE} />
        {months.map((m, i) => (
          <text
            key={m}
            x={465 + i * 30}
            y="462"
            textAnchor="middle"
            className="font-mono"
            fontSize="9"
            fill={MUTED}
          >
            {m}
          </text>
        ))}
      </motion.g>
    </motion.svg>
  );
}
