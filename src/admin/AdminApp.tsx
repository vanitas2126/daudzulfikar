import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ExternalLink,
  FileBadge,
  FileText,
  GraduationCap,
  HardDrive,
  LogOut,
  Plus,
  Rocket,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
} from 'lucide-react';
import type { Certificate, ExperienceItem, MediaAsset, Project } from '@/data/profile';
import {
  clearLocalPreview,
  normalizePortfolio,
  readLocalPreview,
  resolvePublicUrl,
  saveLocalPreview,
  usePortfolio,
  type PortfolioContent,
  type SiteProfile,
} from '@/lib/content';
import {
  connectGitHub,
  fileExtension,
  readPortfolioFile,
  savePortfolioFile,
  slugify,
  uploadRepoFile,
  type GitHubTarget,
} from './github';
import {
  checkLocalDevServer,
  fileToDataUrl,
  saveLocalPortfolio,
  stripPublicPrefix,
  triggerDownload,
  uploadLocalFile,
} from './localBackend';
import { buildZipBlob, type ZipEntry } from './exportZip';
import { Field, formatRows, parseRows, TextArea, UploadField } from './AdminFields';
import { DeployGuideTab } from './DeployGuideTab';

type TabId = 'profil' | 'karya' | 'pengalaman' | 'pendidikan' | 'sertifikat' | 'cv' | 'deploy';
type AdminMode = 'local' | 'export' | 'github';
type RepoConfig = { owner: string; repo: string; branch: string };
type PendingFiles = Record<string, File>;

type PreparedUpload = {
  key: string;
  file: File;
  repoPath: string;
  publicPath: string;
};

const CONFIG_KEY = 'dz-portfolio-admin-repo';
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const MAX_LOCAL_PREVIEW_DATA_URL_BYTES = 2 * 1024 * 1024;

const TAB_ITEMS: { id: TabId; label: string; icon: typeof UserRound }[] = [
  { id: 'profil', label: 'Profil', icon: UserRound },
  { id: 'karya', label: 'Karya', icon: BriefcaseBusiness },
  { id: 'pengalaman', label: 'Pengalaman', icon: BookOpen },
  { id: 'pendidikan', label: 'Pendidikan', icon: GraduationCap },
  { id: 'sertifikat', label: 'Sertifikat', icon: FileBadge },
  { id: 'cv', label: 'CV', icon: FileText },
  { id: 'deploy', label: 'Deploy Gratis', icon: Rocket },
];

const PANEL = 'rounded-[22px] border border-ink/10 bg-white p-5 sm:p-7';

function storedConfig(): RepoConfig {
  try {
    const value = localStorage.getItem(CONFIG_KEY);
    if (value) {
      return { owner: 'vanitas2126', repo: 'vanitas2126.github.io', branch: 'main', ...JSON.parse(value) };
    }
  } catch {
    // The default repo can still be used if local storage is blocked.
  }
  return { owner: 'vanitas2126', repo: 'vanitas2126.github.io', branch: 'main' };
}

function makeId(prefix: string): string {
  const suffix = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Date.now().toString(36);
  return `${prefix}-${suffix}`;
}

function prepareUploads(next: PortfolioContent, pending: PendingFiles): PreparedUpload[] {
  const prepared: PreparedUpload[] = [];
  for (const [key, file] of Object.entries(pending)) {
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error(`"${file.name}" lebih dari 12 MB. Kompres berkas sebelum mengunggah.`);
    }
    const extension = fileExtension(file);
    const baseName = slugify(file.name.replace(/\.[^.]+$/, ''));
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    const isPdf = file.type === 'application/pdf' || extension === 'pdf';

    if (key === 'profile-photo' && !isImage) {
      throw new Error('Foto profil harus berupa gambar.');
    }
    if ((key.startsWith('project:') || key.startsWith('experience:')) && !isImage && !isVideo) {
      throw new Error('Media proyek/pengalaman harus berupa gambar atau video.');
    }
    if (key.startsWith('certificate:') && !isImage && !isPdf) {
      throw new Error('Bukti sertifikat harus berupa gambar atau PDF.');
    }

    let repoPath = '';
    let publicPath = '';

    if (key === 'profile-photo') {
      repoPath = `public/uploads/profile/${baseName}.${extension}`;
      publicPath = stripPublicPrefix(repoPath);
      next.site.photoUrl = publicPath;
    } else if (key === 'cv') {
      if (!isPdf) throw new Error('CV harus berupa PDF.');
      repoPath = 'public/uploads/cv/cv-daud-zulfikar.pdf';
      publicPath = stripPublicPrefix(repoPath);
      next.site.cvUrl = publicPath;
    } else if (key.startsWith('project:')) {
      const id = key.slice('project:'.length);
      const project = next.projects.find((item) => item.id === id);
      if (!project) continue;
      repoPath = `public/uploads/projects/${slugify(id)}/${baseName}.${extension}`;
      publicPath = stripPublicPrefix(repoPath);
      project.media = { url: publicPath, type: isVideo ? 'video' : 'image', alt: project.title };
    } else if (key.startsWith('experience:')) {
      const identity = key.slice('experience:'.length);
      const entry = next.experience.find((item) => item.id === identity);
      if (!entry) continue;
      repoPath = `public/uploads/experience/${slugify(identity)}/${baseName}.${extension}`;
      publicPath = stripPublicPrefix(repoPath);
      entry.media = { url: publicPath, type: isVideo ? 'video' : 'image', alt: entry.role };
    } else if (key.startsWith('certificate:')) {
      const id = key.slice('certificate:'.length);
      const cert = next.certificates.find((item) => item.id === id);
      if (!cert) continue;
      repoPath = `public/uploads/certificates/${slugify(id)}/${baseName}.${extension}`;
      publicPath = stripPublicPrefix(repoPath);
      cert.evidenceUrl = publicPath;
      cert.evidenceType = isPdf ? 'pdf' : 'image';
    }

    if (repoPath) {
      prepared.push({ key, file, repoPath, publicPath });
    }
  }
  return prepared;
}

function SectionCard({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={PANEL}>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-5">
        <div>
          <h2 className="font-display text-xl font-bold tracking-[-.02em]">{title}</h2>
          {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-soft">{subtitle}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

function RemoveButton({ onClick, label = 'Hapus' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:border-red-400 hover:bg-red-50"
    >
      <Trash2 className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-brown"
    >
      <Plus className="h-4 w-4" />
      {label}
    </button>
  );
}

function EntryScreen({
  localChecking,
  hasSavedPreview,
  onEnterExportMode,
  onConnectGitHub,
}: {
  localChecking: boolean;
  hasSavedPreview: boolean;
  onEnterExportMode: (useSavedPreview: boolean) => void;
  onConnectGitHub: (config: RepoConfig, token: string) => Promise<void>;
}) {
  const [config, setConfig] = useState<RepoConfig>(storedConfig);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [showGitHub, setShowGitHub] = useState(false);

  const patch = (key: keyof RepoConfig, value: string) => setConfig((prev) => ({ ...prev, [key]: value }));

  const submitGitHub = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onConnectGitHub(config, token);
      localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
      setToken('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Tidak dapat terhubung ke GitHub.');
    } finally {
      setBusy(false);
    }
  };

  const tokenLink =
    'https://github.com/settings/personal-access-tokens/new?name=Daud%20Portfolio%20Admin&description=Portfolio%20content%20editor&target_name=vanitas2126&expires_in=90&contents=write';

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -top-64 left-[-14rem] h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(closest-side,rgba(47,107,255,.15),transparent)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-64 bottom-[-20rem] h-[45rem] w-[45rem] rounded-full bg-[radial-gradient(closest-side,rgba(255,196,46,.22),transparent)]" />

      <div className="relative w-full max-w-2xl">
        <a href={window.location.pathname} className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition hover:text-ink">
          <ArrowLeft className="h-4 w-4" />
          Kembali ke portofolio
        </a>

        <section className="mt-6 rounded-[26px] border border-ink/10 bg-white/90 p-6 shadow-[0_32px_100px_-54px_rgba(40,25,15,.55)] backdrop-blur sm:p-9">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yellow-soft text-ink">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[.16em] text-ink-faint">Akses pengelola</p>
              <h1 className="mt-1 font-display text-3xl font-bold tracking-[-.035em]">Panel admin</h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Kelola isi portofolio tanpa harus repot menggunakan GitHub. Pilih mode yang sesuai
                dengan cara Anda meng-upload situs.
              </p>
            </div>
          </div>

          {localChecking ? (
            <div className="mt-7 rounded-2xl border border-ink/10 bg-paper-warm p-5 text-sm text-ink-soft">
              Memeriksa server lokal...
            </div>
          ) : (
            <div className="mt-7 space-y-4">
              <div className="rounded-2xl border border-ink/15 bg-paper-warm/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-soft px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.12em] text-ink">
                    <Archive className="h-3.5 w-3.5" />
                    Direkomendasikan · Tanpa GitHub
                  </span>
                </div>
                <h2 className="mt-3 font-display text-xl font-bold">
                  Mode Ekspor &amp; Deploy Gratis (Netlify / Cloudflare / Vercel)
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  Langsung edit profil, karya, pengalaman, sertifikat, dan CV tanpa perlu token GitHub.
                  Hasilnya bisa langsung diunduh sebagai paket ZIP atau JSON siap upload ke hosting gratis.
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => onEnterExportMode(hasSavedPreview)}
                    className="btn-primary"
                  >
                    {hasSavedPreview ? 'Lanjutkan Draf Browser' : 'Masuk Tanpa GitHub'}
                  </button>
                  {hasSavedPreview && (
                    <button
                      type="button"
                      onClick={() => onEnterExportMode(false)}
                      className="btn-ghost"
                    >
                      Mulai dari data situs saat ini
                    </button>
                  )}
                </div>
                <p className="mt-3 text-xs leading-relaxed text-ink-faint">
                  Tip: Bila Anda menjalankan <code className="rounded bg-white px-1.5 py-0.5 font-mono text-ink">npm run dev</code> di komputer,
                  panel ini otomatis terhubung ke Mode Lokal dan menyimpan langsung ke folder proyek!
                </p>
              </div>

              <div className="rounded-2xl border border-ink/10 bg-white p-5">
                <button
                  type="button"
                  onClick={() => setShowGitHub((prev) => !prev)}
                  className="flex w-full items-center justify-between gap-3 text-left"
                >
                  <div>
                    <p className="font-display text-base font-bold text-ink">Mode GitHub (Opsional)</p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      Hanya jika Anda ingin commit perubahan langsung ke repository GitHub Pages.
                    </p>
                  </div>
                  <span className="rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold text-ink-soft">
                    {showGitHub ? 'Tutup' : 'Buka form'}
                  </span>
                </button>

                {showGitHub && (
                  <form onSubmit={submitGitHub} className="mt-5 space-y-4 border-t border-ink/10 pt-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Pemilik repo" value={config.owner} onChange={(v) => patch('owner', v)} placeholder="username" />
                      <Field label="Nama repo" value={config.repo} onChange={(v) => patch('repo', v)} placeholder="username.github.io" />
                    </div>
                    <Field label="Branch" value={config.branch} onChange={(v) => patch('branch', v)} placeholder="main" />
                    <label className="block">
                      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[.14em] text-ink-faint">Fine-grained token</span>
                      <input
                        required
                        type="password"
                        autoComplete="current-password"
                        value={token}
                        onChange={(event) => setToken(event.target.value)}
                        placeholder="github_pat_..."
                        className="w-full rounded-xl border border-ink/15 bg-white px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:border-accent-blue"
                      />
                    </label>

                    {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-700">{error}</p>}

                    <button
                      type="submit"
                      disabled={busy}
                      className="btn-primary w-full justify-center disabled:cursor-wait disabled:opacity-60"
                    >
                      {busy ? 'Memeriksa akses...' : 'Hubungkan ke GitHub'}
                    </button>

                    <div className="space-y-2 text-xs leading-relaxed text-ink-soft">
                      <a href={tokenLink} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-ink">
                        Buat token terbatas di GitHub <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <p className="rounded-xl bg-yellow-soft/70 p-3 text-ink">
                        Token hanya disimpan di memori tab ini, tidak masuk ke kode atau local storage.
                      </p>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function ProfileTab({
  draft,
  pending,
  update,
  setPending,
}: {
  draft: PortfolioContent;
  pending: PendingFiles;
  update: (fn: (current: PortfolioContent) => PortfolioContent) => void;
  setPending: (key: string, file?: File) => void;
}) {
  const site = draft.site;
  const setSite = (key: keyof SiteProfile, value: string) => {
    update((current) => ({ ...current, site: { ...current.site, [key]: value } }));
  };
  const factsText = formatRows(draft.aboutFacts);

  return (
    <div className="space-y-5">
      <SectionCard title="Informasi utama" subtitle="Nama, peran, deskripsi singkat, dan tautan yang ditampilkan pada halaman utama.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama" value={site.name} onChange={(v) => setSite('name', v)} />
          <Field label="Peran" value={site.role} onChange={(v) => setSite('role', v)} />
          <Field label="Baris status di hero" value={site.headline} onChange={(v) => setSite('headline', v)} />
          <Field label="Lokasi" value={site.location} onChange={(v) => setSite('location', v)} />
          <Field label="Email" type="email" value={site.email} onChange={(v) => setSite('email', v)} />
          <Field label="GitHub" value={site.github} onChange={(v) => setSite('github', v)} />
          <Field label="LinkedIn" value={site.linkedin} onChange={(v) => setSite('linkedin', v)} />
          <Field label="Username GitHub" value={site.githubUser} onChange={(v) => setSite('githubUser', v)} />
          <div className="sm:col-span-2">
            <TextArea label="Kalimat pembuka hero" value={site.lead} onChange={(v) => setSite('lead', v)} rows={3} />
          </div>
          <div className="sm:col-span-2">
            <TextArea label="Tentang saya" value={site.aboutText} onChange={(v) => setSite('aboutText', v)} rows={5} />
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Foto profil & fakta singkat" subtitle="Foto akan disimpan bersama data portofolio. Fakta singkat tampil di samping bagian Tentang.">
        <div className="space-y-6">
          <UploadField
            label="Foto profil"
            accept="image/*"
            helper="Pilih potret dengan wajah terlihat jelas. Maksimal 12 MB; foto akan di-crop responsif di halaman utama."
            file={pending['profile-photo']}
            currentUrl={site.photoUrl}
            currentType="image"
            onSelect={(file) => setPending('profile-photo', file)}
            onClear={() => {
              setPending('profile-photo');
              setSite('photoUrl', '');
            }}
          />
          <TextArea
            label="Fakta singkat (satu baris: label|isi)"
            value={factsText}
            onChange={(value) => update((current) => ({ ...current, aboutFacts: parseRows(value) }))}
            rows={4}
            hint="Contoh: Lokasi|Bogor, Jawa Barat"
          />
        </div>
      </SectionCard>

      <SectionCard title="Keahlian" subtitle="Daftar keahlian inti dan teknologi yang tampil di bagian Pendidikan & Keahlian.">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextArea
            label="Keahlian inti (satu per baris)"
            value={draft.skills.core.join('\n')}
            onChange={(value) => update((current) => ({
              ...current,
              skills: { ...current.skills, core: value.split('\n').map((line) => line.trim()).filter(Boolean) },
            }))}
            rows={5}
          />
          <TextArea
            label="Stack & alat (satu per baris)"
            value={draft.skills.stack.join('\n')}
            onChange={(value) => update((current) => ({
              ...current,
              skills: { ...current.skills, stack: value.split('\n').map((line) => line.trim()).filter(Boolean) },
            }))}
            rows={5}
          />
        </div>
      </SectionCard>

      <SectionCard title="Angka sorotan" subtitle="Angka yang tampil di bawah hero. Awalan dan akhiran boleh dikosongkan.">
        <div className="space-y-4">
          {draft.stats.map((stat, index) => (
            <div key={`stat-${index}`} className="grid gap-3 rounded-xl bg-paper-warm/70 p-3 sm:grid-cols-[5rem_6rem_6rem_1fr]">
              <Field
                label="Angka"
                value={String(stat.value)}
                onChange={(value) => update((current) => ({
                  ...current,
                  stats: current.stats.map((item, i) => (i === index ? { ...item, value: Number(value) || 0 } : item)),
                }))}
              />
              <Field
                label="Awalan"
                value={stat.prefix}
                onChange={(value) => update((current) => ({
                  ...current,
                  stats: current.stats.map((item, i) => (i === index ? { ...item, prefix: value } : item)),
                }))}
              />
              <Field
                label="Akhiran"
                value={stat.suffix}
                onChange={(value) => update((current) => ({
                  ...current,
                  stats: current.stats.map((item, i) => (i === index ? { ...item, suffix: value } : item)),
                }))}
              />
              <Field
                label="Keterangan"
                value={stat.label}
                onChange={(value) => update((current) => ({
                  ...current,
                  stats: current.stats.map((item, i) => (i === index ? { ...item, label: value } : item)),
                }))}
              />
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function ProjectEditor({
  project,
  index,
  pendingFile,
  onPatch,
  onFile,
  onRemove,
}: {
  project: Project;
  index: number;
  pendingFile?: File;
  onPatch: (patch: Partial<Project>) => void;
  onFile: (file?: File) => void;
  onRemove: () => void;
}) {
  const changeMeta = (label: string, value: string) => {
    const meta = [...project.meta];
    const at = meta.findIndex((item) => item[0] === label);
    if (at >= 0) meta[at] = [label, value];
    else meta.push([label, value]);
    onPatch({ meta });
  };
  const metaValue = (label: string) => project.meta.find((item) => item[0] === label)?.[1] ?? '';

  return (
    <article className="rounded-[18px] border border-ink/10 bg-white p-4 sm:p-5">
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[.14em] text-ink-faint">Karya {String(index + 1).padStart(2, '0')}</p>
          <h3 className="mt-1 font-display text-lg font-bold">{project.title || 'Karya baru'}</h3>
        </div>
        <RemoveButton onClick={onRemove} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Judul" value={project.title} onChange={(v) => onPatch({ title: v })} />
        <Field label="Subjudul" value={project.subtitle} onChange={(v) => onPatch({ subtitle: v })} />
        <Field label="Kategori / tag" value={project.tag} onChange={(v) => onPatch({ tag: v })} />
        <Field label="Peran" value={metaValue('Peran')} onChange={(v) => changeMeta('Peran', v)} />
        <Field label="Periode" value={metaValue('Periode')} onChange={(v) => changeMeta('Periode', v)} />
        <Field label="Mitra / lokasi" value={metaValue('Mitra') || metaValue('Lokasi')} onChange={(v) => changeMeta(metaValue('Lokasi') ? 'Lokasi' : 'Mitra', v)} />
        <div className="sm:col-span-2">
          <TextArea label="Deskripsi" value={project.body} onChange={(v) => onPatch({ body: v })} rows={4} />
        </div>
        <div className="sm:col-span-2">
          <TextArea
            label="Poin utama (satu baris: judul|penjelasan)"
            value={formatRows(project.highlights)}
            onChange={(value) => onPatch({ highlights: parseRows(value) })}
            rows={3}
          />
        </div>
        <div className="sm:col-span-2">
          <TextArea
            label="Tautan proyek (satu baris: nama|URL)"
            value={formatRows(project.links.map((item) => [item.label, item.href]))}
            onChange={(value) => onPatch({ links: parseRows(value).map(([label, href]) => ({ label, href })) })}
            rows={3}
          />
        </div>
        <label className="block">
          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[.14em] text-ink-faint">Ilustrasi bawaan</span>
          <select
            value={project.visual}
            onChange={(event) => onPatch({ visual: event.target.value as Project['visual'] })}
            className="w-full rounded-xl border border-ink/15 bg-white px-3.5 py-3 text-sm text-ink outline-none focus:border-accent-blue"
          >
            <option value="simbas">SIMBAS</option>
            <option value="purbaya">Purbaya Tani</option>
            <option value="pipeline">Alur proyek</option>
            <option value="custom">Ilustrasi umum</option>
          </select>
        </label>
        <Field label="Urutan" value={project.index} onChange={(v) => onPatch({ index: v })} />
        <div className="sm:col-span-2">
          <UploadField
            label="Foto / video proyek (opsional)"
            accept="image/*,video/mp4,video/webm,video/quicktime"
            helper="Jika ditambahkan, media ini menggantikan ilustrasi bawaan. Maksimal 12 MB; video MP4/WebM disarankan."
            file={pendingFile}
            currentUrl={project.media?.url}
            currentType={project.media?.type}
            onSelect={(file) => {
              onFile(file);
              if (file) {
                const media: MediaAsset = {
                  url: project.media?.url ?? '',
                  type: file.type.startsWith('video/') ? 'video' : 'image',
                  alt: project.title,
                };
                onPatch({ media });
              }
            }}
            onClear={() => {
              onFile();
              onPatch({ media: null });
            }}
          />
        </div>
      </div>
    </article>
  );
}

function ProjectsTab({ draft, pending, update, setPending }: {
  draft: PortfolioContent;
  pending: PendingFiles;
  update: (fn: (current: PortfolioContent) => PortfolioContent) => void;
  setPending: (key: string, file?: File) => void;
}) {
  const add = () => update((current) => ({
    ...current,
    projects: [...current.projects, {
      id: makeId('project'),
      index: String(current.projects.length + 1).padStart(2, '0'),
      tag: 'Proyek mandiri',
      title: 'Proyek baru',
      subtitle: '',
      body: '',
      meta: [['Peran', ''], ['Periode', ''], ['Mitra', '']],
      highlights: [],
      links: [],
      visual: 'custom',
      tint: 'from-[#eef3ff] via-white to-[#fff8e3]',
    }],
  }));

  return (
    <SectionCard
      title="Karya / proyek"
      subtitle="Edit studi kasus SIMBAS dan Purbaya Tani, tambahkan proyek baru, lalu sertakan foto atau video dokumentasi."
      actions={<AddButton label="Tambah karya" onClick={add} />}
    >
      <div className="space-y-4">
        {draft.projects.map((project, index) => (
          <ProjectEditor
            key={project.id}
            project={project}
            index={index}
            pendingFile={pending[`project:${project.id}`]}
            onPatch={(patch) => update((current) => ({
              ...current,
              projects: current.projects.map((item) => (item.id === project.id ? { ...item, ...patch } : item)),
            }))}
            onFile={(file) => setPending(`project:${project.id}`, file)}
            onRemove={() => {
              setPending(`project:${project.id}`);
              update((current) => ({ ...current, projects: current.projects.filter((item) => item.id !== project.id) }));
            }}
          />
        ))}
      </div>
    </SectionCard>
  );
}

function ExperienceEditor({
  item,
  index,
  pendingFile,
  onPatch,
  onFile,
  onRemove,
}: {
  item: ExperienceItem;
  index: number;
  pendingFile?: File;
  onPatch: (patch: Partial<ExperienceItem>) => void;
  onFile: (file?: File) => void;
  onRemove: () => void;
}) {
  return (
    <article className="rounded-[18px] border border-ink/10 bg-white p-4 sm:p-5">
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[.14em] text-ink-faint">Pengalaman {String(index + 1).padStart(2, '0')}</p>
          <h3 className="mt-1 font-display text-lg font-bold">{item.role || 'Pengalaman baru'}</h3>
        </div>
        <RemoveButton onClick={onRemove} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Jabatan" value={item.role} onChange={(v) => onPatch({ role: v })} />
        <Field label="Perusahaan / proyek" value={item.company} onChange={(v) => onPatch({ company: v })} />
        <Field label="Periode" value={item.period} onChange={(v) => onPatch({ period: v })} />
        <Field label="Durasi" value={item.duration} onChange={(v) => onPatch({ duration: v })} />
        <Field label="Lokasi (opsional)" value={item.location ?? ''} onChange={(v) => onPatch({ location: v })} />
        <div className="sm:col-span-2">
          <TextArea label="Tanggung jawab / pencapaian (satu per baris)" value={item.bullets.join('\n')} onChange={(v) => onPatch({ bullets: v.split('\n').map((line) => line.trim()).filter(Boolean) })} rows={4} />
        </div>
        <div className="sm:col-span-2">
          <UploadField
            label="Foto / video pengalaman (opsional)"
            accept="image/*,video/mp4,video/webm,video/quicktime"
            helper="Bisa berupa foto kegiatan, bukti kerja, atau video singkat. Maksimal 12 MB."
            file={pendingFile}
            currentUrl={item.media?.url}
            currentType={item.media?.type}
            onSelect={(file) => {
              onFile(file);
              if (file) onPatch({ media: { url: item.media?.url ?? '', type: file.type.startsWith('video/') ? 'video' : 'image', alt: item.role } });
            }}
            onClear={() => {
              onFile();
              onPatch({ media: null });
            }}
          />
        </div>
      </div>
    </article>
  );
}

function ExperienceTab({ draft, pending, update, setPending }: {
  draft: PortfolioContent;
  pending: PendingFiles;
  update: (fn: (current: PortfolioContent) => PortfolioContent) => void;
  setPending: (key: string, file?: File) => void;
}) {
  const add = () => update((current) => ({
    ...current,
    experience: [...current.experience, {
      id: makeId('experience'), role: 'Jabatan baru', company: '', period: '', duration: '', location: '', bullets: [],
    }],
  }));

  return (
    <SectionCard
      title="Pengalaman"
      subtitle="Tambahkan posisi kerja, proyek pengabdian, freelance, magang, atau pengalaman lain. Foto dan video tampil di linimasa."
      actions={<AddButton label="Tambah pengalaman" onClick={add} />}
    >
      <div className="space-y-4">
        {draft.experience.map((item, index) => {
          const key = `experience:${item.id}`;
          return (
            <ExperienceEditor
              key={item.id || `exp-${index}`}
              item={item}
              index={index}
              pendingFile={pending[key]}
              onPatch={(patch) => update((current) => ({
                ...current,
                experience: current.experience.map((entry, i) => (i === index ? { ...entry, ...patch } : entry)),
              }))}
              onFile={(file) => setPending(key, file)}
              onRemove={() => {
                setPending(key);
                update((current) => ({ ...current, experience: current.experience.filter((_, i) => i !== index) }));
              }}
            />
          );
        })}
      </div>
    </SectionCard>
  );
}

function EducationTab({ draft, update }: {
  draft: PortfolioContent;
  update: (fn: (current: PortfolioContent) => PortfolioContent) => void;
}) {
  const addEducation = () => update((current) => ({
    ...current,
    education: [...current.education, { school: 'Institusi baru', degree: '', period: '', note: '' }],
  }));

  const addPublication = () => update((current) => ({
    ...current,
    publications: [...current.publications, {
      kind: 'Artikel',
      title: 'Judul publikasi baru',
      outlet: '',
      date: '',
      authors: '',
      href: 'https://',
    }],
  }));

  return (
    <div className="space-y-5">
      <SectionCard title="Pendidikan" subtitle="Atur riwayat pendidikan yang tampil pada portofolio." actions={<AddButton label="Tambah pendidikan" onClick={addEducation} />}>
        <div className="space-y-4">
          {draft.education.map((item, index) => (
            <article key={`edu-${index}`} className="rounded-[18px] border border-ink/10 p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold">{item.school || 'Pendidikan baru'}</h3>
                <RemoveButton onClick={() => update((current) => ({ ...current, education: current.education.filter((_, i) => i !== index) }))} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Institusi" value={item.school} onChange={(v) => update((current) => ({ ...current, education: current.education.map((entry, i) => (i === index ? { ...entry, school: v } : entry)) }))} />
                <Field label="Gelar / jurusan" value={item.degree} onChange={(v) => update((current) => ({ ...current, education: current.education.map((entry, i) => (i === index ? { ...entry, degree: v } : entry)) }))} />
                <Field label="Periode" value={item.period} onChange={(v) => update((current) => ({ ...current, education: current.education.map((entry, i) => (i === index ? { ...entry, period: v } : entry)) }))} />
                <Field label="Catatan (opsional)" value={item.note} onChange={(v) => update((current) => ({ ...current, education: current.education.map((entry, i) => (i === index ? { ...entry, note: v } : entry)) }))} />
              </div>
            </article>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Publikasi" subtitle="Daftar artikel berita atau jurnal pengabdian yang tampil di bawah bagian Pendidikan." actions={<AddButton label="Tambah publikasi" onClick={addPublication} />}>
        <div className="space-y-4">
          {draft.publications.map((item, index) => (
            <article key={`pub-${index}`} className="rounded-[18px] border border-ink/10 p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold">{item.title || 'Publikasi baru'}</h3>
                <RemoveButton onClick={() => update((current) => ({ ...current, publications: current.publications.filter((_, i) => i !== index) }))} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Jenis" value={item.kind} onChange={(v) => update((current) => ({ ...current, publications: current.publications.map((entry, i) => (i === index ? { ...entry, kind: v } : entry)) }))} />
                <Field label="Tanggal" value={item.date} onChange={(v) => update((current) => ({ ...current, publications: current.publications.map((entry, i) => (i === index ? { ...entry, date: v } : entry)) }))} />
                <div className="sm:col-span-2">
                  <Field label="Judul" value={item.title} onChange={(v) => update((current) => ({ ...current, publications: current.publications.map((entry, i) => (i === index ? { ...entry, title: v } : entry)) }))} />
                </div>
                <Field label="Media / jurnal" value={item.outlet} onChange={(v) => update((current) => ({ ...current, publications: current.publications.map((entry, i) => (i === index ? { ...entry, outlet: v } : entry)) }))} />
                <Field label="Penulis (opsional)" value={item.authors} onChange={(v) => update((current) => ({ ...current, publications: current.publications.map((entry, i) => (i === index ? { ...entry, authors: v } : entry)) }))} />
                <div className="sm:col-span-2">
                  <Field label="URL tautan" value={item.href} onChange={(v) => update((current) => ({ ...current, publications: current.publications.map((entry, i) => (i === index ? { ...entry, href: v } : entry)) }))} />
                </div>
              </div>
            </article>
          ))}
        </div>
      </SectionCard>
    </div>
  );
}

function CertificateEditor({
  cert,
  index,
  pendingFile,
  onPatch,
  onFile,
  onRemove,
}: {
  cert: Certificate;
  index: number;
  pendingFile?: File;
  onPatch: (patch: Partial<Certificate>) => void;
  onFile: (file?: File) => void;
  onRemove: () => void;
}) {
  return (
    <article className="rounded-[18px] border border-ink/10 bg-white p-4 sm:p-5">
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-ink/10 pb-4">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[.14em] text-ink-faint">Sertifikat {String(index + 1).padStart(2, '0')}</p>
          <h3 className="mt-1 font-display text-lg font-bold">{cert.title || 'Sertifikat baru'}</h3>
        </div>
        <RemoveButton onClick={onRemove} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama sertifikat" value={cert.title} onChange={(v) => onPatch({ title: v })} />
        <Field label="Penerbit" value={cert.issuer} onChange={(v) => onPatch({ issuer: v })} />
        <Field label="Tanggal" value={cert.date} onChange={(v) => onPatch({ date: v })} />
        <Field label="Jenis sertifikat" value={cert.kind} onChange={(v) => onPatch({ kind: v })} />
        <Field label="Credential ID (opsional)" value={cert.credentialId ?? ''} onChange={(v) => onPatch({ credentialId: v })} />
        <Field label="URL verifikasi (opsional)" value={cert.verifyUrl ?? ''} onChange={(v) => onPatch({ verifyUrl: v })} />
        <Field label="Label tautan verifikasi" value={cert.verifyLabel ?? ''} onChange={(v) => onPatch({ verifyLabel: v })} />
        <label className="block">
          <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[.14em] text-ink-faint">Warna lencana</span>
          <select value={cert.accent} onChange={(event) => onPatch({ accent: event.target.value as Certificate['accent'] })} className="w-full rounded-xl border border-ink/15 bg-white px-3.5 py-3 text-sm outline-none focus:border-accent-blue">
            <option value="blue">Biru</option>
            <option value="yellow">Kuning</option>
          </select>
        </label>
        <div className="sm:col-span-2">
          <UploadField
            label="Bukti sertifikat (gambar atau PDF)"
            accept="image/*,application/pdf"
            helper="Unggah sertifikat asli. Maksimal 12 MB. Bukti yang diunggah akan dapat dilihat publik."
            file={pendingFile}
            currentUrl={cert.evidenceUrl}
            currentType={cert.evidenceType}
            onSelect={(file) => {
              onFile(file);
              if (file) onPatch({ evidenceType: file.type === 'application/pdf' ? 'pdf' : 'image' });
            }}
            onClear={() => {
              onFile();
              onPatch({ evidenceUrl: '', evidenceType: undefined });
            }}
          />
        </div>
      </div>
    </article>
  );
}

function CertificatesTab({ draft, pending, update, setPending }: {
  draft: PortfolioContent;
  pending: PendingFiles;
  update: (fn: (current: PortfolioContent) => PortfolioContent) => void;
  setPending: (key: string, file?: File) => void;
}) {
  const add = () => update((current) => ({
    ...current,
    certificates: [...current.certificates, {
      id: makeId('certificate'), title: 'Sertifikat baru', issuer: '', kind: 'Sertifikat', date: '',
      accent: 'blue', verifyUrl: '', verifyLabel: 'Verifikasi',
    }],
  }));

  return (
    <div className="space-y-5">
      <SectionCard title="Sertifikat & penghargaan" subtitle="Tambah sertifikat, unggah bukti gambar/PDF, dan isi tautan verifikasi bila tersedia." actions={<AddButton label="Tambah sertifikat" onClick={add} />}>
        <div className="space-y-4">
          {draft.certificates.map((cert, index) => (
            <CertificateEditor
              key={cert.id}
              cert={cert}
              index={index}
              pendingFile={pending[`certificate:${cert.id}`]}
              onPatch={(patch) => update((current) => ({ ...current, certificates: current.certificates.map((entry) => (entry.id === cert.id ? { ...entry, ...patch } : entry)) }))}
              onFile={(file) => setPending(`certificate:${cert.id}`, file)}
              onRemove={() => {
                setPending(`certificate:${cert.id}`);
                update((current) => ({ ...current, certificates: current.certificates.filter((entry) => entry.id !== cert.id) }));
              }}
            />
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Partisipasi kompetisi" subtitle="Kartu partisipasi yang ditampilkan di samping daftar sertifikat.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama kompetisi" value={draft.recognition.title} onChange={(value) => update((current) => ({ ...current, recognition: { ...current.recognition, title: value } }))} />
          <Field label="Penyelenggara" value={draft.recognition.issuer} onChange={(value) => update((current) => ({ ...current, recognition: { ...current.recognition, issuer: value } }))} />
          <Field label="Peran" value={draft.recognition.role} onChange={(value) => update((current) => ({ ...current, recognition: { ...current.recognition, role: value } }))} />
          <Field label="Catatan" value={draft.recognition.note} onChange={(value) => update((current) => ({ ...current, recognition: { ...current.recognition, note: value } }))} />
        </div>
      </SectionCard>
    </div>
  );
}

function CvTab({ draft, pending, setPending, setCvUrl }: {
  draft: PortfolioContent;
  pending: PendingFiles;
  setPending: (key: string, file?: File) => void;
  setCvUrl: (value: string) => void;
}) {
  const cvUrl = resolvePublicUrl(draft.site.cvUrl);
  return (
    <SectionCard title="Curriculum Vitae" subtitle="Unggah CV PDF terbaru. Tombol unduh akan muncul di navigasi publik setelah perubahan diterbitkan.">
      <UploadField
        label="CV dalam format PDF"
        accept="application/pdf,.pdf"
        helper="Maksimal 12 MB. File akan disimpan ke uploads/cv/ bersama data portofolio Anda."
        file={pending.cv}
        currentUrl={draft.site.cvUrl}
        currentType="pdf"
        onSelect={(file) => setPending('cv', file)}
        onClear={() => {
          setPending('cv');
          setCvUrl('');
        }}
      />
      {cvUrl && (
        <a href={cvUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-ink">
          Buka CV saat ini <ArrowUpRight className="h-4 w-4" />
        </a>
      )}
    </SectionCard>
  );
}

function AdminDashboard({
  mode,
  target,
  repoName,
  onLogout,
  draft,
  setDraft,
  onSave,
  onDownloadZip,
  onDownloadJson,
  onImportJson,
  pending,
  exportedCount,
  setPending,
  dirty,
  saving,
  saveMessage,
  commitUrl,
}: {
  mode: AdminMode;
  target: GitHubTarget | null;
  repoName: string;
  onLogout: () => void;
  draft: PortfolioContent;
  setDraft: (next: PortfolioContent) => void;
  onSave: () => Promise<void>;
  onDownloadZip: () => Promise<void>;
  onDownloadJson: () => void;
  onImportJson: (file: File) => void;
  pending: PendingFiles;
  exportedCount: number;
  setPending: (key: string, file?: File) => void;
  dirty: boolean;
  saving: boolean;
  saveMessage: string;
  commitUrl: string;
}) {
  const [tab, setTab] = useState<TabId>('profil');
  const pendingCount = Object.keys(pending).length;
  const previewHref = useMemo(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('admin');
    if (mode === 'export') url.searchParams.set('preview', 'local');
    return url.toString();
  }, [mode]);

  const update = (mutate: (current: PortfolioContent) => PortfolioContent) => {
    setDraft(mutate(draft));
  };

  const panel = (() => {
    if (tab === 'profil') return <ProfileTab draft={draft} pending={pending} update={update} setPending={setPending} />;
    if (tab === 'karya') return <ProjectsTab draft={draft} pending={pending} update={update} setPending={setPending} />;
    if (tab === 'pengalaman') return <ExperienceTab draft={draft} pending={pending} update={update} setPending={setPending} />;
    if (tab === 'pendidikan') return <EducationTab draft={draft} update={update} />;
    if (tab === 'sertifikat') return <CertificatesTab draft={draft} pending={pending} update={update} setPending={setPending} />;
    if (tab === 'cv') {
      return (
        <CvTab
          draft={draft}
          pending={pending}
          setPending={setPending}
          setCvUrl={(value) => update((current) => ({ ...current, site: { ...current.site, cvUrl: value } }))}
        />
      );
    }
    return (
      <DeployGuideTab
        mode={mode}
        pendingCount={pendingCount + exportedCount}
        onDownloadZip={() => void onDownloadZip()}
        onDownloadJson={onDownloadJson}
        onImportJson={onImportJson}
      />
    );
  })();

  const modeLabel = mode === 'local'
    ? 'Mode Lokal · Tersimpan ke folder proyek'
    : mode === 'export'
      ? 'Mode Ekspor · Tanpa GitHub'
      : `${repoName} · ${target?.branch ?? 'main'}`;

  const statusHeadline = saving
    ? saveMessage || 'Menyimpan...'
    : dirty || pendingCount
      ? 'Ada perubahan belum disimpan'
      : mode === 'local'
        ? 'Tersimpan di folder proyek (public/)'
        : mode === 'export'
          ? 'Pratinjau browser siap — unduh ZIP untuk upload'
          : 'Semua perubahan tersimpan';

  const statusDetail = pendingCount
    ? `${pendingCount} berkas menunggu diproses`
    : mode === 'local'
      ? 'Jalankan npm run build lalu upload folder dist ke Netlify Drop / Cloudflare Pages / Vercel.'
      : mode === 'export'
        ? exportedCount > 0
          ? `${exportedCount} berkas siap diunduh dalam Paket ZIP.`
          : 'Klik Unduh ZIP di samping atau buka tab Deploy Gratis untuk panduan upload.'
        : commitUrl
          ? 'Commit terbaru berhasil dibuat.'
          : 'Penyimpanan akan memicu deployment GitHub Pages.';

  return (
    <div className="min-h-screen bg-paper-warm/60 pb-32">
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <div className="min-w-0">
            <p className="font-mono text-[9px] uppercase tracking-[.16em] text-ink-faint">Daud Zulfikar</p>
            <h1 className="truncate font-display text-lg font-bold tracking-[-.02em]">Panel admin</h1>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a href={previewHref} className="hidden items-center gap-1.5 rounded-full border border-ink/15 px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink sm:inline-flex">
              {mode === 'export' ? 'Pratinjau situs' : 'Lihat situs'} <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button type="button" onClick={onLogout} className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-ink hover:text-ink">
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{mode === 'github' ? 'Keluar' : 'Ganti mode'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-7 sm:px-8 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[.16em] text-ink-faint">
              {mode === 'local' ? 'Penyimpanan lokal langsung' : mode === 'export' ? 'Editor tanpa GitHub' : 'Repositori terhubung'}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-[-.03em] sm:text-3xl">Kelola portofolio</h2>
          </div>
          <p className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[.12em] text-ink-soft">
            <span className={`h-2 w-2 rounded-full ${mode === 'export' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            {modeLabel}
          </p>
        </div>

        <div className="mt-6 flex gap-1 overflow-x-auto border-b border-ink/10 pb-2">
          {TAB_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold transition ${tab === item.id ? 'bg-ink text-white' : 'text-ink-soft hover:bg-ink/5 hover:text-ink'}`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6">{panel}</div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-soft/50 px-4 py-3 text-xs leading-relaxed text-ink-soft">
          <div className="flex items-center gap-2">
            {mode === 'local' ? <HardDrive className="h-4 w-4 shrink-0 text-accent-blue" /> : <ShieldCheck className="h-4 w-4 shrink-0 text-accent-blue" />}
            <span>
              {mode === 'local'
                ? 'Perubahan disimpan langsung ke public/data/portfolio.json & public/uploads/. Setelah selesai, jalankan npm run build lalu upload folder dist ke Netlify Drop, Cloudflare Pages, atau Vercel.'
                : mode === 'export'
                  ? 'Perubahan disimpan sebagai pratinjau di browser ini. Gunakan tombol Unduh ZIP atau buka tab Deploy Gratis untuk panduan upload gratis tanpa GitHub.'
                  : 'Perubahan disimpan sebagai commit ke public/data/portfolio.json dan berkas media di public/uploads/. GitHub Actions akan menerbitkan situs setelah commit.'}
            </span>
          </div>
          {tab !== 'deploy' && (
            <button
              type="button"
              onClick={() => setTab('deploy')}
              className="shrink-0 font-semibold text-accent-blue hover:underline"
            >
              Panduan deploy gratis →
            </button>
          )}
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink/10 bg-white/95 px-4 py-3 backdrop-blur-md sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">{statusHeadline}</p>
            <p className="truncate text-xs text-ink-faint">{statusDetail}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {commitUrl && !saving && (
              <a href={commitUrl} target="_blank" rel="noreferrer" className="hidden items-center gap-1.5 px-2 text-xs font-semibold text-ink-soft hover:text-ink sm:inline-flex">
                Commit <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {mode === 'export' && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void onDownloadZip()}
                className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:border-ink disabled:opacity-45"
              >
                <Archive className="h-4 w-4" />
                Unduh ZIP
              </button>
            )}
            <button
              type="button"
              disabled={saving || (!dirty && pendingCount === 0)}
              onClick={() => void onSave()}
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-brown disabled:cursor-not-allowed disabled:opacity-45"
            >
              {saving ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" /> : <Save className="h-4 w-4" />}
              {saving
                ? 'Menyimpan'
                : mode === 'export'
                  ? 'Simpan pratinjau'
                  : 'Simpan perubahan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminApp() {
  const { content, loading, replaceContent } = usePortfolio();
  const [mode, setMode] = useState<AdminMode | null>(null);
  const [localChecking, setLocalChecking] = useState(true);
  const [target, setTarget] = useState<GitHubTarget | null>(null);
  const [repoName, setRepoName] = useState('');
  const [draft, setDraft] = useState<PortfolioContent>(content);
  const [pending, setPendingFiles] = useState<PendingFiles>({});
  const [exportedFiles, setExportedFiles] = useState<Record<string, File>>({});
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [commitUrl, setCommitUrl] = useState('');
  const [error, setError] = useState('');

  const hasSavedPreview = useMemo(() => Boolean(readLocalPreview()), []);

  useEffect(() => {
    let active = true;
    checkLocalDevServer().then((isLocal) => {
      if (!active) return;
      if (isLocal) setMode('local');
      setLocalChecking(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loading && !dirty && mode !== 'github') {
      setDraft(content);
    }
  }, [content, dirty, loading, mode]);

  const updateDraft = (next: PortfolioContent) => {
    setDraft(next);
    setDirty(true);
    setError('');
  };

  const setPending = (key: string, file?: File) => {
    setPendingFiles((current) => {
      const next = { ...current };
      if (file) next[key] = file;
      else delete next[key];
      return next;
    });
    setDirty(true);
  };

  const enterExportMode = (useSavedPreview: boolean) => {
    const saved = useSavedPreview ? readLocalPreview() : null;
    const initial = saved ?? content;
    if (!useSavedPreview) clearLocalPreview();
    setDraft(initial);
    replaceContent(initial);
    setTarget(null);
    setRepoName('');
    setMode('export');
    setDirty(false);
    setPendingFiles({});
    setExportedFiles({});
    setError('');
  };

  const loginGitHub = async (config: RepoConfig, tokenValue: string) => {
    const token = tokenValue.trim();
    if (!config.owner.trim() || !config.repo.trim() || !config.branch.trim() || !token) {
      throw new Error('Isi pemilik repo, nama repo, branch, dan token GitHub.');
    }
    const nextTarget: GitHubTarget = {
      owner: config.owner.trim(),
      repo: config.repo.trim(),
      branch: config.branch.trim(),
      token,
    };
    const connection = await connectGitHub(nextTarget);
    const remoteContent = await readPortfolioFile(nextTarget);
    const nextDraft = normalizePortfolio(remoteContent ?? content);
    setDraft(nextDraft);
    replaceContent(nextDraft);
    setTarget(nextTarget);
    setRepoName(connection.repo);
    setMode('github');
    setDirty(false);
    setPendingFiles({});
    setExportedFiles({});
    setError('');
  };

  const applyBrowserPreview = async (next: PortfolioContent, uploads: PreparedUpload[]) => {
    const previewCopy = JSON.parse(JSON.stringify(next)) as PortfolioContent;
    for (const item of uploads) {
      if (item.file.size > MAX_LOCAL_PREVIEW_DATA_URL_BYTES) continue;
      const dataUrl = await fileToDataUrl(item.file);
      if (item.key === 'profile-photo') previewCopy.site.photoUrl = dataUrl;
      else if (item.key === 'cv') previewCopy.site.cvUrl = dataUrl;
      else if (item.key.startsWith('project:')) {
        const id = item.key.slice('project:'.length);
        const project = previewCopy.projects.find((entry) => entry.id === id);
        if (project?.media) project.media.url = dataUrl;
      } else if (item.key.startsWith('experience:')) {
        const id = item.key.slice('experience:'.length);
        const entry = previewCopy.experience.find((row) => row.id === id);
        if (entry?.media) entry.media.url = dataUrl;
      } else if (item.key.startsWith('certificate:')) {
        const id = item.key.slice('certificate:'.length);
        const cert = previewCopy.certificates.find((entry) => entry.id === id);
        if (cert) cert.evidenceUrl = dataUrl;
      }
    }
    const stored = saveLocalPreview(previewCopy);
    if (!stored) {
      // Fallback: save JSON without large embedded media data URLs.
      saveLocalPreview(next);
    }
  };

  const save = async () => {
    if (!mode) return;
    setSaving(true);
    setError('');
    setCommitUrl('');
    try {
      const next = JSON.parse(JSON.stringify(draft)) as PortfolioContent;
      const uploads = prepareUploads(next, pending);

      if (mode === 'local') {
        for (let i = 0; i < uploads.length; i += 1) {
          const item = uploads[i];
          setSaveMessage(`Menyimpan berkas ${i + 1}/${uploads.length}...`);
          await uploadLocalFile(item.repoPath, item.file);
        }
        setSaveMessage('Menyimpan public/data/portfolio.json...');
        await saveLocalPortfolio(JSON.stringify(next, null, 2));
        setDraft(next);
        replaceContent(next);
        setPendingFiles({});
        setDirty(false);
      } else if (mode === 'export') {
        setSaveMessage('Menyimpan pratinjau browser...');
        const nextExported = { ...exportedFiles };
        for (const item of uploads) {
          nextExported[item.publicPath] = item.file;
        }
        await applyBrowserPreview(next, uploads);
        setExportedFiles(nextExported);
        setDraft(next);
        replaceContent(next);
        setPendingFiles({});
        setDirty(false);
      } else if (mode === 'github' && target) {
        for (let i = 0; i < uploads.length; i += 1) {
          const item = uploads[i];
          setSaveMessage(`Mengunggah berkas ${i + 1}/${uploads.length}...`);
          await uploadRepoFile(target, item.repoPath, item.file, `Upload ${item.file.name} from portfolio admin`);
        }
        setSaveMessage('Menyimpan data portofolio...');
        const result = await savePortfolioFile(target, JSON.stringify(next, null, 2));
        setDraft(next);
        replaceContent(next);
        setPendingFiles({});
        setDirty(false);
        setCommitUrl(result.commit?.html_url ?? '');
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
      setSaveMessage('');
    }
  };

  const downloadZip = async () => {
    setError('');
    try {
      const next = JSON.parse(JSON.stringify(draft)) as PortfolioContent;
      const uploads = prepareUploads(next, pending);
      const mergedFiles: Record<string, File> = { ...exportedFiles };
      for (const item of uploads) {
        mergedFiles[item.publicPath] = item.file;
      }

      const entries: ZipEntry[] = [
        {
          path: 'data/portfolio.json',
          data: new TextEncoder().encode(JSON.stringify(next, null, 2)),
        },
      ];
      for (const [publicPath, file] of Object.entries(mergedFiles)) {
        entries.push({
          path: publicPath,
          data: new Uint8Array(await file.arrayBuffer()),
        });
      }

      const blob = buildZipBlob(entries);
      triggerDownload('portfolio-data.zip', blob);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Gagal membuat paket ZIP.');
    }
  };

  const downloadJson = () => {
    setError('');
    try {
      const next = JSON.parse(JSON.stringify(draft)) as PortfolioContent;
      prepareUploads(next, pending);
      const blob = new Blob([JSON.stringify(next, null, 2)], { type: 'application/json' });
      triggerDownload('portfolio.json', blob);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Gagal mengunduh portfolio.json.');
    }
  };

  const importJson = (file: File) => {
    setError('');
    file
      .text()
      .then((text) => {
        const parsed = normalizePortfolio(JSON.parse(text));
        setDraft(parsed);
        replaceContent(parsed);
        setPendingFiles({});
        setDirty(true);
      })
      .catch(() => {
        setError('File JSON tidak valid. Pastikan memilih file portfolio.json yang benar.');
      });
  };

  const logout = () => {
    setMode(null);
    setTarget(null);
    setRepoName('');
    setPendingFiles({});
    setExportedFiles({});
    setDirty(false);
    setError('');
    setCommitUrl('');
  };

  return (
    <>
      {!mode ? (
        <EntryScreen
          localChecking={localChecking}
          hasSavedPreview={hasSavedPreview}
          onEnterExportMode={enterExportMode}
          onConnectGitHub={loginGitHub}
        />
      ) : (
        <>
          <AdminDashboard
            mode={mode}
            target={target}
            repoName={repoName}
            onLogout={logout}
            draft={draft}
            setDraft={updateDraft}
            onSave={save}
            onDownloadZip={downloadZip}
            onDownloadJson={downloadJson}
            onImportJson={importJson}
            pending={pending}
            exportedCount={Object.keys(exportedFiles).length}
            setPending={setPending}
            dirty={dirty}
            saving={saving}
            saveMessage={saveMessage}
            commitUrl={commitUrl}
          />
          {error && (
            <div className="fixed right-4 bottom-20 z-50 max-w-md rounded-2xl border border-red-200 bg-white px-4 py-3 text-sm leading-relaxed text-red-700 shadow-xl sm:right-8">
              {error}
            </div>
          )}
        </>
      )}
    </>
  );
}
