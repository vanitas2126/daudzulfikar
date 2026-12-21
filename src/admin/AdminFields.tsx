import { useEffect, useRef, useState } from 'react';
import { FileText, Image as ImageIcon, Upload, X } from 'lucide-react';
import { resolvePublicUrl } from '@/lib/content';

const inputClass =
  'w-full rounded-xl border border-ink/15 bg-white px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:border-accent-blue';

export function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  hint?: string;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[.14em] text-ink-faint">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-ink-faint">{hint}</span>}
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  hint?: string;
}) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block font-mono text-[10px] uppercase tracking-[.14em] text-ink-faint">
        {label}
      </span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={rows}
        className={`${inputClass} resize-y leading-relaxed`}
      />
      {hint && <span className="mt-1.5 block text-xs leading-relaxed text-ink-faint">{hint}</span>}
    </label>
  );
}

export function UploadField({
  label,
  accept,
  helper,
  file,
  currentUrl,
  currentType,
  onSelect,
  onClear,
}: {
  label: string;
  accept: string;
  helper: string;
  file?: File;
  currentUrl?: string;
  currentType?: 'image' | 'video' | 'pdf';
  onSelect: (file?: File) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState('');
  const existing = resolvePublicUrl(currentUrl);
  const type = file
    ? file.type.startsWith('video/')
      ? 'video'
      : file.type === 'application/pdf'
        ? 'pdf'
        : 'image'
    : currentType;

  useEffect(() => {
    if (!file) {
      setPreview('');
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const source = preview || existing;

  return (
    <div className="rounded-2xl border border-dashed border-ink/20 bg-white/70 p-4">
      <div className="flex items-start gap-3">
        <div className="flex h-[4.5rem] w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-paper-warm text-ink-faint ring-1 ring-ink/10">
          {source && type === 'image' ? (
            <img src={source} alt="" className="h-full w-full object-cover" />
          ) : source && type === 'video' ? (
            <video src={source} muted playsInline className="h-full w-full object-cover" />
          ) : (
            <FileText className="h-6 w-6" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-ink">{label}</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">{helper}</p>
          {(file || currentUrl) && (
            <p className="mt-1 break-all font-mono text-[10px] text-ink-faint">
              {file?.name || currentUrl}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(event) => {
            onSelect(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-accent-brown"
        >
          <Upload className="h-3.5 w-3.5" />
          {file || currentUrl ? 'Ganti berkas' : 'Pilih berkas'}
        </button>
        {(file || currentUrl) && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
            Hapus
          </button>
        )}
        {type === 'pdf' && <FileText className="ml-auto h-4 w-4 text-ink-faint" />}
        {type === 'image' && !source && <ImageIcon className="ml-auto h-4 w-4 text-ink-faint" />}
      </div>
    </div>
  );
}

export function parseRows(value: string): [string, string][] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const separator = line.indexOf('|');
      return separator < 0
        ? [line, '']
        : [line.slice(0, separator).trim(), line.slice(separator + 1).trim()];
    });
}

export function formatRows(rows: [string, string][]): string {
  return rows.map(([label, value]) => `${label}|${value}`).join('\n');
}