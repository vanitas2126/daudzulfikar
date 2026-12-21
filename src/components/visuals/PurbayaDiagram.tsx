import { motion } from 'framer-motion';
import { DIAGRAM_VIEWPORT, rise } from './motion';

const INK = '#1a1512';
const MUTED = '#5e5349';
const BROWN = '#7a4a2b';
const SOFT = '#f5f2ec';
const LINE = 'rgba(26,21,18,0.16)';
const YELLOW = '#ffc42e';
const GRAIN = '#e9a90f';

const products = [
  { x: 38, tint: '#fff3cf' },
  { x: 178, tint: '#f3e8dd' },
  { x: 318, tint: '#e8efff' },
];

const grains = [
  [414, 146, -18],
  [409, 157, -14],
  [405, 168, -10],
  [432, 158, -24],
  [426, 169, -20],
  [420, 180, -16],
  [394, 160, 8],
  [390, 171, 4],
  [389, 183, 0],
] as const;

function SackIcon() {
  return (
    <g stroke={BROWN} strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-15 19 C-19 5 -14 -7 -8 -11 H8 C14 -7 19 5 15 19 Z" fill="#fff" />
      <path d="M-8 -11 L-11 -17 H11 L8 -11" />
      <path d="M-7 2 H7 M-5 8 H5" />
    </g>
  );
}

function LeafIcon() {
  return (
    <g stroke={BROWN} strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-17 14 C-17 -7 2 -17 17 -17 C17 -2 8 15 -17 14 Z" fill="#fff" />
      <path d="M-17 14 C-6 6 6 -6 17 -17" />
      <path d="M-4 5 L-5 -3 M5 -3 L4 -10" />
    </g>
  );
}

function BowlIcon() {
  return (
    <g stroke={BROWN} strokeWidth="1.7" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M-19 2 H19 C19 13 10 19 0 19 C-10 19 -19 13 -19 2 Z" fill="#fff" />
      <path d="M-7 -4 C-9 -8 -5 -10 -7 -14 M3 -4 C1 -8 5 -10 3 -14" />
    </g>
  );
}

const icons = [SackIcon, LeafIcon, BowlIcon];

/** Ilustrasi toko online Purbaya Tani: tampilan desktop dan ponsel. */
export function PurbayaDiagram() {
  return (
    <motion.svg
      initial="hidden"
      whileInView="visible"
      viewport={DIAGRAM_VIEWPORT}
      viewBox="0 0 680 500"
      className="h-auto w-full"
      role="img"
      aria-label="Ilustrasi website e-commerce Purbaya Tani: katalog produk pertanian di layar komputer dan tampilan ponsel yang responsif."
    >
      <text x="20" y="26" className="font-mono" fontSize="10.5" letterSpacing="1.4" fill={MUTED}>
        TOKO ONLINE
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
        KELOMPOK TANI PURBAYA TANI MANDIRI
      </text>

      {/* browser */}
      <motion.g variants={rise(0)}>
        <rect x="20" y="48" width="440" height="356" rx="14" fill="#fff" stroke={LINE} strokeWidth="1.2" />
        <line x1="20" y1="82" x2="460" y2="82" stroke={LINE} />
        {[38, 54, 70].map((cx) => (
          <circle key={cx} cx={cx} cy="65" r="4" fill="rgba(26,21,18,.16)" />
        ))}
        <rect x="92" y="55" width="250" height="20" rx="10" fill={SOFT} />
        <text x="106" y="68.5" className="font-mono" fontSize="9.5" fill={MUTED}>
          purbayatani · toko online
        </text>

        {/* header situs */}
        <g transform="translate(44 101)" stroke={BROWN} strokeWidth="1.6" fill="none" strokeLinecap="round">
          <path d="M0 7 V-3" />
          <path d="M0 1 C-1 -5 -6 -7 -9 -6 C-9 -1 -5 2 0 1 Z" fill="#fff" />
          <path d="M0 -1 C1 -7 6 -9 9 -8 C9 -3 5 0 0 -1 Z" fill="#fff" />
        </g>
        <text x="60" y="105" className="font-display" fontSize="14" fontWeight="700" fill={INK}>
          Purbaya Tani
        </text>
        <text x="250" y="104" fontSize="10.5" fill={MUTED}>
          Katalog
        </text>
        <text x="304" y="104" fontSize="10.5" fill={MUTED}>
          Cerita kami
        </text>
        <text x="372" y="104" fontSize="10.5" fill={MUTED}>
          Kontak
        </text>
        <g stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M424 96 H436 L434.5 108 H425.5 Z" />
          <path d="M427.5 96 V94 A2.5 2.5 0 0 1 432.5 94 V96" />
        </g>
        <circle cx="438" cy="93" r="7.5" fill={YELLOW} stroke="#fff" strokeWidth="1.5" />
        <text
          x="438"
          y="96.5"
          textAnchor="middle"
          className="font-mono"
          fontSize="9"
          fontWeight="600"
          fill={INK}
        >
          2
        </text>

        {/* hero strip */}
        <rect x="38" y="126" width="404" height="92" rx="12" fill="#fff3cf" />
        <text x="58" y="160" className="font-display" fontSize="22" fontWeight="700" letterSpacing="-0.4" fill={INK}>
          Beras organik
        </text>
        <text x="58" y="180" fontSize="11.5" fill={MUTED}>
          langsung dari petani Desa Purwabakti
        </text>
        <rect x="58" y="192" width="80" height="20" rx="10" fill={INK} />
        <text x="98" y="206" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#fff">
          Belanja
        </text>
        <g stroke={BROWN} strokeWidth="1.5" fill="none" strokeLinecap="round">
          <path d="M400 214 C398 190 404 168 414 146" />
          <path d="M410 214 C412 194 420 176 432 158" />
          <path d="M390 214 C386 196 388 178 394 160" />
        </g>
        {grains.map(([cx, cy, rot]) => (
          <ellipse
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            rx="3.2"
            ry="6"
            fill={GRAIN}
            stroke={BROWN}
            strokeWidth="0.8"
            transform={`rotate(${rot} ${cx} ${cy})`}
          />
        ))}

        {/* katalog */}
        {products.map((product, i) => {
          const Icon = icons[i];
          return (
            <g key={product.x}>
              <rect x={product.x} y="232" width="124" height="152" rx="10" fill="#fff" stroke={LINE} />
              <rect x={product.x + 8} y="240" width="108" height="72" rx="7" fill={product.tint} />
              <g transform={`translate(${product.x + 62} 277)`}>
                <Icon />
              </g>
              <rect x={product.x + 10} y="322" width="70" height="8" rx="4" fill="rgba(26,21,18,.16)" />
              <rect x={product.x + 10} y="336" width="42" height="8" rx="4" fill="rgba(26,21,18,.1)" />
              <rect x={product.x + 10} y="354" width="104" height="20" rx="10" fill={SOFT} />
              <text
                x={product.x + 62}
                y="368"
                textAnchor="middle"
                fontSize="10"
                fontWeight="600"
                fill={MUTED}
              >
                Tambah
              </text>
            </g>
          );
        })}

        <text x="20" y="428" className="font-mono" fontSize="10.5" letterSpacing="1.4" fill={MUTED}>
          KATALOG PRODUK PERTANIAN
        </text>
      </motion.g>

      {/* ponsel */}
      <motion.g variants={rise(0.25, 26, 0.9)}>
        <rect x="486" y="96" width="174" height="330" rx="26" fill={INK} />
        <rect x="496" y="106" width="154" height="310" rx="18" fill="#fff" />
        <rect x="553" y="113" width="40" height="7" rx="3.5" fill={INK} />
        <rect x="508" y="130" width="130" height="112" rx="10" fill="#fff3cf" />
        <g transform="translate(573 188) scale(1.7)">
          <SackIcon />
        </g>
        <text x="508" y="266" className="font-display" fontSize="14.5" fontWeight="700" fill={INK}>
          Beras Organik
        </text>
        <text x="508" y="283" fontSize="10.5" fill={MUTED}>
          5 kg · panen baru
        </text>
        <rect x="508" y="296" width="58" height="10" rx="5" fill="rgba(26,21,18,.14)" />
        <rect x="580" y="290" width="58" height="22" rx="11" fill="none" stroke={LINE} strokeWidth="1.2" />
        <text x="609" y="305" textAnchor="middle" className="font-mono" fontSize="10.5" fill={INK}>
          − 1 +
        </text>
        <rect x="508" y="326" width="130" height="32" rx="16" fill={YELLOW} />
        <text x="573" y="346.5" textAnchor="middle" fontSize="11.5" fontWeight="700" fill={INK}>
          Beli sekarang
        </text>

        <motion.g variants={rise(1.2, 14, 0.7)}>
          <rect x="508" y="372" width="130" height="28" rx="9" fill={INK} />
          <path
            d="M521 386 l3.5 3.5 l6 -7"
            stroke="#fff"
            strokeWidth="1.6"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <text x="537" y="390" fontSize="10" fontWeight="600" fill="#fff">
            Masuk keranjang
          </text>
        </motion.g>

        <text
          x="660"
          y="452"
          textAnchor="end"
          className="font-mono"
          fontSize="10.5"
          letterSpacing="1.4"
          fill={MUTED}
        >
          RESPONSIF · HP, TABLET, DESKTOP
        </text>
      </motion.g>

      {/* lencana lokasi */}
      <motion.g variants={rise(0.9, 12, 0.7)}>
        <rect x="268" y="390" width="192" height="34" rx="17" fill="#fff" stroke={LINE} strokeWidth="1.2" />
        <path
          d="M288 397 c-4.4 0 -8 3.6 -8 8 c0 5.6 8 12.5 8 12.5 s8 -6.9 8 -12.5 c0 -4.4 -3.6 -8 -8 -8 z"
          fill={YELLOW}
          stroke={INK}
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="288" cy="405" r="2.6" fill={INK} />
        <text x="304" y="411" fontSize="11.5" fontWeight="600" fill={INK}>
          Desa Purwabakti, Bogor
        </text>
      </motion.g>
    </motion.svg>
  );
}
