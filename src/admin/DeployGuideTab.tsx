import { useRef } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  ExternalLink,
  FileJson,
  FolderArchive,
  Rocket,
  Terminal,
  Upload,
} from 'lucide-react';

export function DeployGuideTab({
  mode,
  pendingCount,
  onDownloadZip,
  onDownloadJson,
  onImportJson,
}: {
  mode: 'local' | 'export' | 'github';
  pendingCount: number;
  onDownloadZip: () => void;
  onDownloadJson: () => void;
  onImportJson: (file: File) => void;
}) {
  const importRef = useRef<HTMLInputElement>(null);

  return (
    <div className="space-y-5">
      <section className="rounded-[22px] border border-ink/10 bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[.16em] text-ink-faint">
              Ekspor &amp; Cadangan Data
            </p>
            <h2 className="mt-1 font-display text-xl font-bold tracking-[-.02em]">
              Unduh paket siap upload
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">
              Tidak perlu GitHub. Unduh berkas hasil edit Anda di bawah ini, lalu salin ke folder{' '}
              <code className="rounded bg-paper-warm px-1.5 py-0.5 font-mono text-xs">public/</code>{' '}
              sebelum build atau langsung ke dalam folder{' '}
              <code className="rounded bg-paper-warm px-1.5 py-0.5 font-mono text-xs">dist/</code>.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onDownloadZip}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-brown"
          >
            <Archive className="h-4 w-4" />
            Unduh Paket ZIP ({pendingCount > 0 ? `JSON + ${pendingCount} berkas` : 'portfolio-data.zip'})
          </button>

          <button
            type="button"
            onClick={onDownloadJson}
            className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-ink"
          >
            <FileJson className="h-4 w-4" />
            Unduh portfolio.json saja
          </button>

          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) onImportJson(file);
              event.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-paper-warm px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
          >
            <Upload className="h-4 w-4" />
            Muat dari portfolio.json
          </button>
        </div>

        {mode === 'local' && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs leading-relaxed text-emerald-900">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              Anda sedang di <strong>Mode Lokal (npm run dev)</strong>. Saat menekan{' '}
              <strong>Simpan perubahan</strong>, semua berkas foto/CV/sertifikat dan{' '}
              <code className="font-mono">public/data/portfolio.json</code> otomatis tersimpan ke
              komputer Anda tanpa perlu mengunduh ZIP.
            </span>
          </div>
        )}
      </section>

      <section className="rounded-[22px] border border-ink/10 bg-white p-5 sm:p-7">
        <div className="mb-6 border-b border-ink/10 pb-5">
          <p className="font-mono text-[10px] uppercase tracking-[.16em] text-ink-faint">
            Alternatif Gratis Tanpa GitHub
          </p>
          <h2 className="mt-1 font-display text-xl font-bold tracking-[-.02em]">
            Cara upload &amp; deploy portofolio secara gratis
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">
            Proyek ini adalah situs statis (React + Vite). Anda bebas memilih layanan hosting gratis
            berikut tanpa harus push ke GitHub atau mengatur GitHub Actions.
          </p>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <article className="flex flex-col rounded-2xl border border-ink/12 bg-paper-warm/60 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-yellow-soft px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.12em] text-ink">
                Paling mudah
              </span>
              <FolderArchive className="h-5 w-5 text-accent-brown" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">1. Netlify Drop (Drag &amp; Drop)</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Gratis selamanya, tanpa akun GitHub, dan langsung online dalam hitungan detik.
            </p>
            <ol className="mt-4 space-y-2 text-xs leading-relaxed text-ink-soft">
              <li>1. Edit &amp; simpan konten di Mode Lokal (<code className="font-mono">npm run dev</code>).</li>
              <li>2. Jalankan <code className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">npm run build</code> di terminal untuk membuat folder <code className="font-mono">dist</code>.</li>
              <li>3. Buka Netlify Drop lalu tarik &amp; lepas folder <code className="font-mono">dist</code> ke browser.</li>
              <li>4. Untuk update nanti, ulangi build lalu drag &amp; drop lagi di menu Deploys Netlify.</li>
            </ol>
            <a
              href="https://app.netlify.com/drop"
              target="_blank"
              rel="noreferrer"
              className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold text-ink hover:text-accent-brown"
            >
              Buka Netlify Drop <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </article>

          <article className="flex flex-col rounded-2xl border border-ink/12 bg-paper-warm/60 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-blue-soft px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.12em] text-accent-blue">
                Unlimited bandwidth
              </span>
              <Rocket className="h-5 w-5 text-accent-blue" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">2. Cloudflare Pages</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Gratis dengan bandwidth tanpa batas, HTTPS otomatis, dan sangat cepat diakses di Indonesia.
            </p>
            <ol className="mt-4 space-y-2 text-xs leading-relaxed text-ink-soft">
              <li>1. Jalankan <code className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">npm run build</code> hingga folder <code className="font-mono">dist</code> terbuat.</li>
              <li>2. Daftar gratis di Cloudflare, masuk ke <strong>Workers &amp; Pages</strong>.</li>
              <li>3. Pilih <strong>Create → Pages → Upload assets</strong>.</li>
              <li>4. Upload folder <code className="font-mono">dist</code> langsung dari komputer Anda.</li>
            </ol>
            <a
              href="https://dash.cloudflare.com/"
              target="_blank"
              rel="noreferrer"
              className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold text-ink hover:text-accent-brown"
            >
              Buka Cloudflare Dashboard <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </article>

          <article className="flex flex-col rounded-2xl border border-ink/12 bg-paper-warm/60 p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-ink/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.12em] text-ink">
                1 Perintah CLI
              </span>
              <Terminal className="h-5 w-5 text-ink" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">3. Vercel CLI</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Upload langsung dari folder proyek lewat terminal tanpa perlu membuat repo GitHub.
            </p>
            <ol className="mt-4 space-y-2 text-xs leading-relaxed text-ink-soft">
              <li>1. Buka terminal di folder proyek ini.</li>
              <li>2. Jalankan <code className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">npx vercel --prod</code>.</li>
              <li>3. Ikuti login browser sekali saja &amp; tekan Enter pada pertanyaan default.</li>
              <li>4. Vercel otomatis membangun dan memberi link <code className="font-mono">.vercel.app</code> gratis.</li>
            </ol>
            <a
              href="https://vercel.com/"
              target="_blank"
              rel="noreferrer"
              className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold text-ink hover:text-accent-brown"
            >
              Buka Vercel <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </article>
        </div>

        <div className="mt-5 rounded-2xl border border-ink/10 bg-yellow-soft/50 p-4 text-xs leading-relaxed text-ink">
          <p className="flex items-center gap-2 font-semibold">
            <Download className="h-4 w-4 shrink-0" />
            Alur paling praktis kalau tidak pakai GitHub:
          </p>
          <p className="mt-1.5 text-ink-soft">
            Jalankan <code className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">npm run dev</code> →
            buka <code className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">http://localhost:5173/?admin</code> →
            edit foto, karya, sertifikat, dan CV lalu klik <strong>Simpan perubahan</strong> →
            jalankan <code className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">npm run build</code> →
            drag &amp; drop folder <code className="font-mono">dist</code> ke <strong>Netlify Drop</strong> atau <strong>Cloudflare Pages</strong>.
          </p>
        </div>
      </section>
    </div>
  );
}
