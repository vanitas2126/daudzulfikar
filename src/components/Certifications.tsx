import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import type { Certificate } from '@/data/profile';
import { resolvePublicUrl, usePortfolio } from '@/lib/content';
import { CertificatePaper } from './CertificatePaper';
import { CertificateModal } from './CertificateModal';
import { EASE, IN_VIEW, Reveal, SectionHead } from './ui';

function Card({ cert, onOpen }: { cert: Certificate; onOpen: () => void }) {
  const evidence = resolvePublicUrl(cert.evidenceUrl);
  const image = evidence && cert.evidenceType !== 'pdf' ? evidence : null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={IN_VIEW}
      transition={{ duration: 0.8, ease: EASE }}
      className="group flex min-w-0 flex-col rounded-[17px] border border-ink/10 bg-white p-2.5 transition-shadow duration-500 hover:shadow-[0_24px_48px_-32px_rgba(60,35,15,.5)] sm:rounded-[20px] sm:p-3"
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Lihat bukti sertifikat ${cert.title}`}
        className="relative overflow-hidden rounded-[12px] bg-paper-warm text-left ring-1 ring-ink/8 sm:rounded-[14px]"
      >
        <div className="transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]">
          {image ? (
            <img
              src={image}
              alt={`Sertifikat ${cert.title} — ${cert.issuer}`}
              loading="lazy"
              className="aspect-[1.4/1] w-full object-cover"
            />
          ) : (
            <CertificatePaper cert={cert} />
          )}
        </div>
        {evidence && !image && (
          <span className="absolute top-2 left-2 rounded-full bg-white/90 px-2 py-1 font-mono text-[9px] uppercase tracking-[.12em] text-ink-soft">
            PDF
          </span>
        )}
        <span className="absolute right-2 bottom-2 flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <Maximize2 className="h-3.5 w-3.5" />
        </span>
      </button>

      <div className="flex flex-1 flex-col px-1 pt-3 pb-1 sm:px-2 sm:pt-4 sm:pb-2">
        <p className="font-mono text-[8px] uppercase leading-snug tracking-[.1em] text-ink-faint sm:text-[10.5px] sm:tracking-[.14em]">
          {cert.issuer}
        </p>
        <h3 className="mt-1.5 break-words font-display text-[clamp(.95rem,4.3vw,1.15rem)] font-bold leading-[1.15] tracking-[-.02em] sm:text-xl">
          {cert.title}
        </h3>
        <p className="mt-1 text-[11px] leading-snug text-ink-soft sm:text-sm">{cert.date}</p>
        {cert.credentialId && (
          <p className="mt-1 hidden break-all font-mono text-[11px] leading-relaxed text-ink-faint sm:block">
            ID {cert.credentialId}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-3 sm:pt-4">
          <button type="button" onClick={onOpen} className="text-[11px] font-semibold text-ink sm:text-sm">
            <span className="link-line">{evidence ? 'Lihat bukti' : 'Lihat detail'}</span>
          </button>
          {cert.verifyUrl && (
            <a
              href={cert.verifyUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-0.5 text-[11px] text-ink-soft transition-colors hover:text-ink sm:gap-1 sm:text-sm"
            >
              <span className="link-line">Verifikasi</span>
              <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </a>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function Certifications() {
  const { content } = usePortfolio();
  const [index, setIndex] = useState<number | null>(null);

  const recognitionEvidence = resolvePublicUrl(content.recognition.evidenceUrl);
  const recognitionImage =
    recognitionEvidence && content.recognition.evidenceType !== 'pdf' ? recognitionEvidence : null;

  const modalItems: Certificate[] = recognitionEvidence
    ? [
        ...content.certificates,
        {
          id: 'uinic-8-uiux',
          title: content.recognition.title,
          issuer: content.recognition.issuer,
          kind: `Kompetisi · ${content.recognition.role}`,
          date: 'November 2026',
          credentialId: '662.396/B-1/UINIC/HMPS-IT/UIN-SK/XI/2026',
          evidenceUrl: content.recognition.evidenceUrl,
          evidenceType: content.recognition.evidenceType ?? 'image',
          accent: 'blue',
          note: content.recognition.note,
        },
      ]
    : content.certificates;

  const navigate = useCallback((direction: 1 | -1) => {
    setIndex((current) => {
      if (current === null || modalItems.length === 0) return current;
      return (current + direction + modalItems.length) % modalItems.length;
    });
  }, [modalItems.length]);

  return (
    <section id="sertifikasi" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead index="04" label="Sertifikasi" title="Bukti yang bisa diperiksa." />
          <Reveal delay={0.15} className="max-w-sm pb-2">
            <p className="text-sm leading-relaxed text-ink-soft">
              Klik kartu untuk melihat bukti sertifikat. Tautan verifikasi mengarah langsung ke
              halaman penerbit.
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {content.certificates.map((cert, i) => (
            <Card key={cert.id} cert={cert} onOpen={() => setIndex(i)} />
          ))}

          <motion.article
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={IN_VIEW}
            transition={{ duration: 0.8, ease: EASE }}
            className="group flex min-w-0 flex-col rounded-[17px] border border-dashed border-ink/20 bg-white/60 p-2.5 transition-shadow duration-500 hover:shadow-[0_24px_48px_-32px_rgba(60,35,15,.5)] sm:rounded-[20px] sm:p-3"
          >
            {recognitionEvidence && (
              <button
                type="button"
                onClick={() => setIndex(content.certificates.length)}
                aria-label={`Lihat bukti sertifikat ${content.recognition.title}`}
                className="relative overflow-hidden rounded-[12px] bg-paper-warm text-left ring-1 ring-ink/8 sm:rounded-[14px]"
              >
                <div className="transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.03]">
                  {recognitionImage ? (
                    <img
                      src={recognitionImage}
                      alt={`Sertifikat ${content.recognition.title} — ${content.recognition.issuer}`}
                      loading="lazy"
                      className="aspect-[1.4/1] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[1.4/1] w-full items-center justify-center font-mono text-xs uppercase tracking-[.12em] text-ink-faint">
                      PDF
                    </div>
                  )}
                </div>
                <span className="absolute right-2 bottom-2 flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </button>
            )}

            <div className="flex flex-1 flex-col justify-between px-1 pt-3 pb-1 sm:px-2 sm:pt-4 sm:pb-2">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[.12em] text-ink-faint sm:text-[10.5px] sm:tracking-[.14em]">
                  Kompetisi
                </p>
                <h3 className="mt-1.5 break-words font-display text-[clamp(.95rem,4.3vw,1.15rem)] font-bold leading-[1.15] tracking-[-.02em] sm:text-xl">
                  {content.recognition.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
                  {content.recognition.note}
                </p>
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-3 sm:pt-4">
                {recognitionEvidence ? (
                  <button
                    type="button"
                    onClick={() => setIndex(content.certificates.length)}
                    className="text-[11px] font-semibold text-ink sm:text-sm"
                  >
                    <span className="link-line">Lihat bukti</span>
                  </button>
                ) : (
                  <span />
                )}
                <p className="font-mono text-[9px] uppercase tracking-[.12em] text-ink-soft sm:text-[11px] sm:tracking-[.14em]">
                  {content.recognition.issuer} · {content.recognition.role}
                </p>
              </div>
            </div>
          </motion.article>
        </div>
      </div>

      <CertificateModal
        cert={index === null ? null : modalItems[index] ?? null}
        onClose={() => setIndex(null)}
        onNavigate={navigate}
      />
    </section>
  );
}