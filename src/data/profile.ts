/** Konten fallback bawaan yang dipakai sebelum file JSON portofolio dimuat. */
export const site = {
  name: 'Daud Zulfikar',
  initials: 'DZ',
  role: 'Software Engineer & UI/UX Designer',
  headline: 'Software engineer & UI/UX Designer',
  lead: 'Everybody has a chance to improve their world.',
  location: 'Bogor, Jawa Barat',
  timezone: 'Asia/Jakarta',
  email: 'daudzulfikar2126@gmail.com',
  domain: 'daudzulfikar.io',
  github: 'https://github.com/vanitas2126',
  githubUser: 'vanitas2126',
  linkedin: 'https://www.linkedin.com/in/daud-zulfikar-917b5a365',
  photoUrl: 'uploads/profile/daud-zulfikar.jpg',
  cvUrl: '',
  /** Isi dengan URL repo portofolio ini jika ingin menampilkan tautan "kode sumber" di footer. */
  sourceRepo: 'https://github.com/vanitas2126/vanitas2126.github.io',
  /** Domain produksi utama. */
  productionHosts: ['daudzulfikar.io', 'www.daudzulfikar.io', 'vanitas2126.github.io'],
};

export const stats = [
  { value: 399, prefix: '±', suffix: '', label: 'nasabah Bank Sampah Emas RW 12 Cibinong' },
  { value: 111, prefix: '>', suffix: ' ton', label: 'sampah anorganik terkelola di bank sampah' },
  { value: 70, prefix: '', suffix: '%', label: 'target efisiensi waktu operasional SIMBAS' },
  { value: 5, prefix: '', suffix: '', label: 'sertifikat — AWS, IBM SkillsBuild, HackerRank' },
];

export const about = {
  facts: [
    ['Lokasi', 'Bogor, Jawa Barat'],
    ['Pendidikan', 'S1 Teknik Informatika, Universitas Binaniaga Indonesia'],
    ['Fokus', 'Web development, UI/UX, DevOps'],
    ['Kontak', 'daudzulfikar2126@gmail.com'],
  ],
};

export type ProjectVisual = 'simbas' | 'purbaya' | 'pipeline' | 'custom';

export type MediaAsset = {
  url: string;
  type: 'image' | 'video';
  alt?: string;
};

export type Project = {
  id: string;
  index: string;
  tag: string;
  title: string;
  subtitle: string;
  body: string;
  meta: [string, string][];
  highlights: [string, string][];
  links: { label: string; href: string }[];
  visual: ProjectVisual;
  media?: MediaAsset | null;
  /** Warna dasar panel ilustrasi */
  tint: string;
};

export const projects: Project[] = [
  {
    id: 'simbas',
    index: '01',
    tag: 'Pengabdian masyarakat · Hibah PMPK Kemendiktisaintek 2026',
    title: 'SIMBAS',
    subtitle: 'Sistem Informasi Manajemen Bank Sampah Terintegrasi',
    body: 'Aplikasi web untuk mendigitalisasi tata kelola Bank Sampah Emas RW 12 Cibinong: pencatatan penyetoran sampah secara real-time, kalkulasi nilai transaksi otomatis, saldo nasabah yang transparan, hingga laporan keuangan otomatis. Di lapangan, alur kerjanya diintegrasikan dengan tablet dan printer thermal supaya bukti transaksi langsung tercetak untuk nasabah.',
    meta: [
      ['Peran', 'Web Developer'],
      ['Periode', 'April – November 2026'],
      ['Mitra', 'Universitas Binaniaga Indonesia × Bank Sampah Emas RW 12'],
    ],
    highlights: [
      ['±399 nasabah', 'terlayani, dengan lebih dari 111 ton sampah anorganik terkelola'],
      ['Real-time', 'setoran, saldo, penjualan ke pengepul, dan laporan keuangan'],
      ['Tablet + printer thermal', 'bukti transaksi tercetak langsung di lokasi'],
    ],
    links: [
      {
        label: 'Artikel di Nuansa Publik',
        href: 'https://nuansapublik.com/2026/11/03/dari-pencatatan-manual-ke-digital-dosen-unbin-bantu-bank-sampah-emas-tingkatkan-transparansi-dan-efisien/',
      },
    ],
    visual: 'simbas',
    tint: 'from-[#eef3ff] via-white to-[#fff8e3]',
  },
  {
    id: 'purbaya',
    index: '02',
    tag: 'PKM · Hibah BIMA Kemendikbudristek',
    title: 'Purbaya Tani',
    subtitle: 'Toko online hasil tani, Desa Purwabakti',
    body: 'Website e-commerce untuk kelompok tani Purbaya Tani Mandiri di Desa Purwabakti, Pamijahan. Proyek ini mendigitalisasi pemasaran hasil tani dan memperluas aksesibilitas produk pertanian melalui platform online.',
    meta: [
      ['Peran', 'Junior Programmer'],
      ['Periode', 'Juli – September 2025'],
      ['Mitra', 'Kelompok Tani Purbaya Tani Mandiri'],
    ],
    highlights: [
      ['Digitalisasi pemasaran', 'hasil tani bisa dijangkau lewat platform online'],
      ['Aksesibilitas produk', 'pembeli dari luar desa dapat melihat dan membeli produk'],
    ],
    links: [
      { label: 'Kode di GitHub', href: 'https://github.com/vanitas2126/purbayatani' },
      { label: 'Jurnal Abdi Dosen', href: 'https://doi.org/10.32832/abdidos.v9i4.3073' },
    ],
    visual: 'purbaya',
    tint: 'from-[#fff6d9] via-white to-[#f6ece1]',
  },
  {
    id: 'freelance',
    index: '03',
    tag: 'Freelance · 2024 — 2025',
    title: 'Website lepas',
    subtitle: 'Dari rencana sampai online',
    body: 'Merancang dan mengembangkan website dari awal hingga selesai — mulai dari perencanaan, desain, implementasi, sampai deployment. Termasuk mengoptimalkan performa dan keamanan agar sesuai dengan kebutuhan pengguna.',
    meta: [
      ['Peran', 'Freelance Software Engineer & Web Developer'],
      ['Periode', 'Januari 2024 – September 2025'],
      ['Lokasi', 'Kota Bogor, Jawa Barat'],
    ],
    highlights: [],
    links: [],
    visual: 'pipeline',
    tint: 'from-[#f6ece1] via-white to-[#eef3ff]',
  },
];

export type ExperienceItem = {
  id: string;
  role: string;
  company: string;
  period: string;
  duration: string;
  location?: string;
  bullets: string[];
  media?: MediaAsset | null;
};

export const experience: ExperienceItem[] = [
  {
    id: 'bse-simbas',
    role: 'Web Developer',
    company: 'BSE (BankSampahEmas) Cibinong',
    period: 'Apr 2026 — Nov 2026',
    duration: '8 bulan',
    location: 'Cibinong, Jawa Barat',
    bullets: [
      'Merancang dan mengembangkan SIMBAS bersama tim dosen UNBIN: pencatatan setoran real-time, kalkulasi nilai transaksi otomatis, saldo nasabah transparan, dan laporan keuangan otomatis.',
      'Mengintegrasikan alur kerja aplikasi dengan tablet Samsung Galaxy Tab A9 dan printer thermal 80 mm untuk mencetak bukti transaksi di lokasi.',
      'Melakukan wawancara kebutuhan pengguna, mendampingi simulasi transaksi, serta menyempurnakan validasi bobot desimal dan sinkronisasi data.',
    ],
  },
  {
    id: 'purbaya-junior-programmer',
    role: 'Junior Programmer',
    company: 'Purbaya Tani Mandiri',
    period: 'Jul 2025 — Sep 2025',
    duration: '3 bulan',
    location: 'Pajajaran',
    bullets: [
      'Mengembangkan website e-commerce untuk kelompok tani di Desa Purwabakti dalam program PKM – Hibah BIMA Kemendikbudristek.',
      'Mendukung digitalisasi pemasaran hasil tani dan memperluas aksesibilitas produk pertanian melalui platform online.',
    ],
  },
  {
    id: 'freelance-engineer',
    role: 'Freelance Software Engineer',
    company: 'Proyek lepas',
    period: 'Jul 2025 — Sep 2025',
    duration: '3 bulan',
    bullets: [
      'Merancang dan mengembangkan website dari awal hingga selesai.',
      'Pengembangan end-to-end: perencanaan, desain, implementasi, hingga deployment.',
      'Mengoptimalkan performa dan keamanan website sesuai kebutuhan pengguna.',
    ],
  },
  {
    id: 'freelance-web-developer',
    role: 'Freelance Web Developer',
    company: 'Proyek lepas',
    period: 'Jan 2024',
    duration: '1 bulan',
    location: 'Kota Bogor, Jawa Barat',
    bullets: ['Mengerjakan pengembangan website lepas untuk kebutuhan klien.'],
  },
  {
    id: 'royal-safari-it-support',
    role: 'IT Support',
    company: 'Royal Safari Garden Resort & Convention',
    period: 'Jul 2022 — Jan 2023',
    duration: '7 bulan',
    location: 'Cisarua, Jawa Barat',
    bullets: ['Magang sebagai IT Support di lingkungan resort.'],
  },
];

export const education = [
  {
    school: 'Universitas Binaniaga Indonesia',
    degree: 'S1 Teknik Informatika (Sarjana Komputer)',
    period: 'Sep 2024 — Feb 2028',
    note: 'Sedang menempuh studi',
  },
  {
    school: 'SMKN 1 Puncak Cisarua',
    degree: 'Teknik Komputer dan Jaringan',
    period: 'Jan 2021 — Mei 2024',
    note: '',
  },
];

export const skills = {
  core: ['DevOps', 'Software Development Life Cycle (SDLC)', 'Testing'],
  stack: ['PHP', 'Laravel', 'React', 'JavaScript', 'Tailwind CSS', 'Python', 'MySQL', 'Figma', 'Git'],
};

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  kind: string;
  date: string;
  credentialId?: string;
  verifyUrl?: string;
  verifyLabel?: string;
  evidenceUrl?: string;
  evidenceType?: 'image' | 'pdf';
  accent: 'blue' | 'yellow';
  note?: string;
};

export const certificates: Certificate[] = [
  {
    id: 'aws',
    title: 'AWS Security Fundamentals',
    issuer: 'AWS Training & Certification',
    kind: 'Completion Certificate',
    date: '1 Desember 2026',
    accent: 'blue',
  },
  {
    id: 'ibm',
    title: 'Web Development Fundamentals',
    issuer: 'IBM SkillsBuild',
    kind: 'Sertifikat',
    date: '15 Desember 2026',
    credentialId: '2bf67fb3-67e1-400b-89f0-8b8a3619bac2',
    verifyUrl: 'https://www.credly.com/badges/2bf67fb3-67e1-400b-89f0-8b8a3619bac2',
    verifyLabel: 'Verifikasi di Credly',
    accent: 'blue',
  },
  {
    id: 'sql',
    title: 'SQL (Intermediate)',
    issuer: 'HackerRank',
    kind: 'Sertifikasi keahlian',
    date: '26 Oktober 2026',
    credentialId: '0995D481778D',
    verifyUrl: 'https://www.hackerrank.com/certificates/0995D481778D',
    verifyLabel: 'Verifikasi di HackerRank',
    accent: 'yellow',
  },
  {
    id: 'python',
    title: 'Python (Basic)',
    issuer: 'HackerRank',
    kind: 'Sertifikasi keahlian',
    date: '26 Oktober 2026',
    credentialId: 'A65F3C135005',
    verifyUrl: 'https://www.hackerrank.com/certificates/A65F3C135005',
    verifyLabel: 'Verifikasi di HackerRank',
    accent: 'yellow',
  },
  {
    id: 'software-engineer',
    title: 'Software Engineer',
    issuer: 'HackerRank',
    kind: 'Sertifikasi peran',
    date: '26 Oktober 2026',
    credentialId: '5F59D9FFC0B',
    verifyUrl: 'https://www.hackerrank.com/certificates/5F59D9FFC0B',
    verifyLabel: 'Verifikasi di HackerRank',
    accent: 'yellow',
  },
  {
    id: 'infest-2026-uiux',
    title: 'Lomba UI/UX Design — Informatics Festival 2026',
    issuer: 'Universitas PGRI Semarang (UPGRIS)',
    kind: 'Kompetisi · Peserta',
    date: '17 Juni 2026',
    credentialId: '378/INFORMATIKA/FTI/UPGRIS/VI/2026',
    evidenceUrl: 'uploads/certificates/infest-2026-uiux.jpg',
    evidenceType: 'image',
    accent: 'blue',
    note: 'Peserta tingkat nasional bersama tim Nguliks — Universitas Binaniaga Indonesia.',
  },
];

export type Recognition = {
  title: string;
  issuer: string;
  role: string;
  note: string;
  evidenceUrl?: string;
  evidenceType?: 'image' | 'pdf';
};

export const recognition: Recognition = {
  title: 'UI/UX Design Competition UINIC 8.0',
  issuer: 'UINIC',
  role: 'Peserta',
  note: 'Kompetisi desain antarmuka pengguna.',
  evidenceUrl: 'uploads/certificates/uinic-8-uiux.jpg',
  evidenceType: 'image',
};

export const publications = [
  {
    kind: 'Artikel berita',
    title:
      'Dari Pencatatan Manual ke Digital: Dosen UNBIN Bantu Bank Sampah Emas Tingkatkan Transparansi dan Efisiensi',
    outlet: 'Nuansa Publik',
    date: '3 November 2026',
    authors: '',
    href: 'https://nuansapublik.com/2026/11/03/dari-pencatatan-manual-ke-digital-dosen-unbin-bantu-bank-sampah-emas-tingkatkan-transparansi-dan-efisien/',
  },
  {
    kind: 'Jurnal pengabdian masyarakat',
    title:
      'Strengthening the Organic Farming Ecosystem and Digital Marketing for Rice Commodities Purbaya Tani Mandiri Group in Purwabakti Village, Pamijahan, Bogor',
    outlet: 'Abdi Dosen: Jurnal Pengabdian Pada Masyarakat, Vol. 9 No. 4 (2025)',
    date: '1 Desember 2025',
    authors: 'Arif Harbani, Alam Supriyatna, Dadang Junaedi, Daud Zulfikar, Aliyatu Shabrina Zein',
    href: 'https://doi.org/10.32832/abdidos.v9i4.3073',
  },
];

/** Dipakai jika API GitHub tidak bisa diakses. */
export const fallbackRepos = [
  { name: 'apotek', language: 'PHP', url: 'https://github.com/vanitas2126/apotek', updatedAt: '2026-06-17' },
  { name: 'poliklinik', language: 'TypeScript', url: 'https://github.com/vanitas2126/poliklinik', updatedAt: '2026-06-14' },
  { name: 'menfess', language: 'JavaScript', url: 'https://github.com/vanitas2126/menfess', updatedAt: '2026-05-31' },
  { name: 'lily', language: 'JavaScript', url: 'https://github.com/vanitas2126/lily', updatedAt: '2026-02-15' },
  { name: 'purbayatani', language: 'Blade', url: 'https://github.com/vanitas2126/purbayatani', updatedAt: '2025-11-22' },
];
