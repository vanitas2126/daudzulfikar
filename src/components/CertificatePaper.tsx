import type { Certificate } from '@/data/profile';
import { usePortfolio } from '@/lib/content';

const INK = '#1a1512';
const BLUE = '#2f6bff';
const YELLOW = '#ffc42e';

/** Lencana bertepi gerigi sebagai penanda "terverifikasi". */
function Seal({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 64 64" className="h-[13cqw] w-[13cqw] shrink-0" aria-hidden="true">
      <circle
        cx="32"
        cy="32"
        r="26"
        fill="none"
        stroke={color}
        strokeWidth="5"
        strokeDasharray="1.6 5.825"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="20" fill={color} opacity="0.18" />
      <circle cx="32" cy="32" r="20" fill="none" stroke={color} strokeWidth="1.2" />
      <path
        d="M23.5 32.5 l6 6 l11 -12.5"
        fill="none"
        stroke={INK}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Ringkasan sertifikat dalam bentuk kartu — ditampilkan bila berkas bukti
 * belum dipasang. Semua ukuran memakai satuan cqw supaya proporsional
 * di kartu kecil maupun di lightbox.
 */
export function CertificatePaper({ cert }: { cert: Certificate }) {
  const { content } = usePortfolio();
  const seal = cert.accent === 'blue' ? BLUE : YELLOW;

  return (
    <div className="@container relative aspect-[1.4/1] w-full overflow-hidden bg-white">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 700 500"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <g fill="none" stroke="rgba(26,21,18,.07)" strokeWidth="1">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <circle key={`a-${i}`} cx="700" cy="0" r={60 + i * 26} />
          ))}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={`b-${i}`} cx="0" cy="500" r={50 + i * 26} />
          ))}
        </g>
      </svg>
      <div className="absolute inset-[2.2cqw] rounded-[1cqw] border border-ink/20" />
      <div className="absolute inset-[3cqw] rounded-[.6cqw] border border-ink/10" />

      <div className="relative flex h-full flex-col justify-between p-[7cqw]">
        <div className="flex items-start justify-between gap-[3cqw]">
          <span className="font-mono text-[2.5cqw] uppercase leading-[1.3] tracking-[.14em] text-ink-soft">
            {cert.issuer}
          </span>
          <span className="shrink-0 font-mono text-[2.2cqw] uppercase tracking-[.14em] text-ink-faint">
            {cert.kind}
          </span>
        </div>

        <div className="my-auto py-[2cqw]">
          <p className="font-display text-[7.6cqw] font-bold leading-[1] tracking-[-.03em] text-ink">
            {cert.title}
          </p>
          <p className="mt-[2.8cqw] text-[2.6cqw] text-ink-soft">Diberikan kepada</p>
          <p className="font-hand text-[8.8cqw] leading-[1.05] text-ink">{content.site.name}</p>
          <span className="mt-[.4cqw] block h-px w-[40cqw] bg-ink/25" />
        </div>

        <div className="flex items-end justify-between gap-[3cqw]">
          <div className="font-mono text-[2.3cqw] leading-[1.55] text-ink-soft">
            <p>{cert.date}</p>
            {cert.credentialId && <p className="text-ink-faint">ID {cert.credentialId}</p>}
          </div>
          <Seal color={seal} />
        </div>
      </div>
    </div>
  );
}
