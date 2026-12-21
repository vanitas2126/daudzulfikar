import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Send } from 'lucide-react';
import { usePortfolio } from '@/lib/content';
import { MaskText, Reveal, SectionLabel } from './ui';

const fieldClass =
  'w-full rounded-xl border border-ink/15 bg-white/85 px-4 py-3 text-sm text-ink outline-none transition placeholder:text-ink-faint focus:border-accent-blue focus:bg-white';

export function Contact() {
  const { content } = usePortfolio();
  const { site } = content;
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', message: '' });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Halo Daud — ${form.name || 'dari website'}`);
    const body = encodeURIComponent(`${form.message}\n\n— ${form.name}\n${form.email}`);
    window.location.href = `mailto:${site.email}?subject=${subject}&body=${body}`;
  };

  return (
    <section id="kontak" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[88rem] px-5 sm:px-8 lg:px-12">
        <div className="relative overflow-hidden rounded-[28px] border border-ink/10 bg-linear-to-br from-[#fff6d6] via-white to-[#eaf1ff] p-7 sm:p-12 lg:p-20">
          <div className="grid items-end gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <SectionLabel index="06" label="Kontak" />
              <MaskText
                text="Mari berkenalan."
                as="h2"
                className="mt-6 font-display text-[clamp(3rem,8vw,7rem)] font-extrabold leading-[.9] tracking-[-.04em]"
              />
              <Reveal delay={0.15}>
                <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft">
                  Terbuka untuk kolaborasi, proyek lepas, dan peluang magang. Kirim email saja —
                  saya balas secepatnya.
                </p>
                <p className="mt-7 break-all font-mono text-sm text-ink sm:text-base">{site.email}</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <a href={`mailto:${site.email}`} className="btn-primary group">
                    Kirim email
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                  <button type="button" onClick={copy} className="btn-ghost">
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copied ? 'Tersalin' : 'Salin alamat'}
                  </button>
                </div>
                <div className="mt-8 flex flex-wrap gap-x-7 gap-y-2 font-mono text-xs uppercase tracking-[.12em] text-ink-soft">
                  <a href={site.github} target="_blank" rel="noreferrer" className="link-line">
                    GitHub ↗
                  </a>
                  <a href={site.linkedin} target="_blank" rel="noreferrer" className="link-line">
                    LinkedIn ↗
                  </a>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.2} className="lg:col-span-5">
              <form
                onSubmit={send}
                className="rounded-[22px] border border-ink/10 bg-white/80 p-6 backdrop-blur-sm sm:p-7"
              >
                <p className="font-display text-lg font-bold tracking-[-.01em]">Kirim pesan</p>
                <div className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-[.14em] text-ink-faint"
                    >
                      Nama
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="Nama Anda"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-[.14em] text-ink-faint"
                    >
                      Email
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="nama@email.com"
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-[.14em] text-ink-faint"
                    >
                      Pesan
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Ceritakan singkat kebutuhan Anda…"
                      className={`${fieldClass} resize-none`}
                    />
                  </div>
                </div>
                <button type="submit" className="btn-primary mt-5 w-full">
                  <Send className="h-4 w-4" />
                  Buka di aplikasi email
                </button>
                <p className="mt-3 text-center text-xs text-ink-faint">
                  Pesan disiapkan di aplikasi email Anda — tidak ada data yang disimpan di sini.
                </p>
              </form>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
