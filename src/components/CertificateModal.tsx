import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Download,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { Certificate } from '@/data/profile';
import { resolvePublicUrl } from '@/lib/content';
import { CertificatePaper } from './CertificatePaper';
import { EASE } from './ui';

const MAX_ZOOM = 3;

export function CertificateModal({
  cert,
  onClose,
  onNavigate,
}: {
  cert: Certificate | null;
  onClose: () => void;
  onNavigate: (direction: 1 | -1) => void;
}) {
  const [zoom, setZoom] = useState(1);
  const evidence = resolvePublicUrl(cert?.evidenceUrl);
  const isPdf = cert?.evidenceType === 'pdf' || Boolean(evidence?.toLowerCase().split('?')[0].endsWith('.pdf'));

  useEffect(() => {
    setZoom(1);
  }, [cert?.id]);

  useEffect(() => {
    if (!cert) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate(1);
      if (e.key === 'ArrowLeft') onNavigate(-1);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [cert, onClose, onNavigate]);

  const adjust = (delta: number) => setZoom((z) => Math.min(MAX_ZOOM, Math.max(1, z + delta)));

  return (
    <AnimatePresence>
      {cert && (
        <motion.div
          key="backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Sertifikat ${cert.title}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-night/80 p-3 backdrop-blur-sm sm:p-6"
        >
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.45, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-[22px] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-ink/10 px-4 py-3.5 sm:px-5 sm:py-4">
              <div className="min-w-0">
                <p className="font-mono text-[9px] uppercase tracking-[.12em] text-ink-faint sm:text-[10.5px] sm:tracking-[.14em]">
                  {cert.issuer} · {cert.date}
                </p>
                <h3 className="truncate font-display text-base font-bold tracking-[-.01em] sm:text-lg">
                  {cert.title}
                </h3>
              </div>

              <div className="flex shrink-0 items-center gap-0.5">
                {evidence && !isPdf && (
                  <>
                    <button
                      type="button"
                      onClick={() => adjust(-0.5)}
                      disabled={zoom <= 1}
                      aria-label="Perkecil"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft transition hover:bg-ink/5 hover:text-ink disabled:opacity-30 sm:h-9 sm:w-9"
                    >
                      <ZoomOut className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjust(0.5)}
                      disabled={zoom >= MAX_ZOOM}
                      aria-label="Perbesar"
                      className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft transition hover:bg-ink/5 hover:text-ink disabled:opacity-30 sm:h-9 sm:w-9"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom(1)}
                      aria-label="Atur ulang"
                      className="hidden h-9 w-9 items-center justify-center rounded-full text-ink-soft transition hover:bg-ink/5 hover:text-ink sm:flex"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </>
                )}
                {evidence && (
                  <a
                    href={evidence}
                    download={`${cert.id}-daud-zulfikar`}
                    aria-label="Unduh bukti"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-ink-soft transition hover:bg-ink/5 hover:text-ink sm:h-9 sm:w-9"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup"
                  className="ml-1 flex h-8 w-8 items-center justify-center rounded-full bg-ink text-white transition hover:bg-accent-brown sm:h-9 sm:w-9"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-paper-warm p-3 sm:p-6">
              {evidence && isPdf ? (
                <iframe
                  title={`Sertifikat ${cert.title}`}
                  src={evidence}
                  className="h-[68vh] min-h-[360px] w-full rounded-lg bg-white shadow-sm"
                />
              ) : evidence ? (
                <img
                  src={evidence}
                  alt={`Sertifikat ${cert.title} — ${cert.issuer}`}
                  onDoubleClick={() => setZoom((z) => (z > 1 ? 1 : 2))}
                  style={{ width: `${zoom * 100}%` }}
                  className="mx-auto block max-w-none rounded-lg shadow-sm transition-[width] duration-300 ease-out"
                />
              ) : (
                <div className="mx-auto max-w-2xl overflow-hidden rounded-lg shadow-sm ring-1 ring-ink/10">
                  <CertificatePaper cert={cert} />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-4 py-3 text-sm sm:px-5 sm:py-3.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate(-1)}
                  aria-label="Sertifikat sebelumnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 transition hover:border-ink"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(1)}
                  aria-label="Sertifikat berikutnya"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/15 transition hover:border-ink"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                {cert.credentialId && (
                  <span className="ml-2 hidden font-mono text-[11px] text-ink-faint sm:inline">
                    ID {cert.credentialId}
                  </span>
                )}
              </div>

              {cert.verifyUrl ? (
                <a
                  href={cert.verifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-ink"
                >
                  <span className="link-line">{cert.verifyLabel ?? 'Verifikasi'}</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              ) : (
                <span className="font-mono text-[11px] text-ink-faint">{cert.kind}</span>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}