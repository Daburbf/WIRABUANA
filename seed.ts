import { units, type Row } from "./shared.ts";

export function seed(add: (r: Row) => string) {
  const make = (kind: string, title: string, text = "", extra: Row = {}) =>
    add({ kind, title, text, published: true, archived: false, ...extra });

  make(
    "Profil",
    "CV. Wirabuana Network Solution",
    'Wirabuana Computer adalah bagian dari CV. Wirabuana Network Solution yang hadir di Balikpapan sebagai penyedia solusi teknologi informasi untuk kebutuhan rumah, sekolah, bisnis, dan instansi pemerintahan.\n\nDengan motto "Let\'s Make IT Easy", kami melayani perbaikan on-call dan on-site, pengadaan perangkat keras dan perangkat lunak original (termasuk melalui SIPLah eCatalogue), pembangunan jaringan LAN/WAN, server data center, hingga pemasangan CCTV dan PABX.',
    {
      phone: "+62 878 7842 2221",
      email: "support@wirabuana.id",
      address: "Strat 2, RT 16 No. 28, Kel. Gunung Samarinda, Balikpapan Utara",
      hours: "Senin - Minggu, 09.00 - 21.00 WITA",
      motto: "Let's Make IT Easy",
      history:
        "Sejak 2019, CV. Wirabuana Network Solution mendampingi siswa SMK Negeri dan Swasta di Balikpapan dan sekitarnya melalui program Praktik Kerja Industri (Prakerin/PKL).\n\nDi sektor infrastruktur, tim kami dipercaya mengerjakan pembangunan data center dan jaringan di Universitas Mulawarman, RSUD Tenggarong, Kominfo Tenggarong, Kominfo Berau, Kominfo Bontang, Adaro Kalimantan Selatan, PLN Balikpapan, Balai Karantina Balikpapan, serta puluhan sekolah di Balikpapan, Samarinda, dan Tenggarong.",
      vision:
        "Menjadi penyedia dukungan TI lokal berstandar internasional dengan solusi lengkap, pelayanan andal, harga bersaing, dan memberi nilai tambah bagi seluruh pemangku kepentingan.",
      mission:
        "Mengembangkan strategi pemasaran, membangun karakter dan kompetensi tim, memperkuat kerja sama melalui evaluasi menyeluruh, memperluas jangkauan penjualan dan layanan, serta membuka peluang kerja sama permodalan.",
      headline: "Solusi TI dan Jaringan di Balikpapan",
    },
  );

  units.slice(0, 2).forEach((t) => make("Identitas", t));

  const services: Array<[string, string, number]> = [
    [
      "Computer Hardware & Software",
      "Penjualan komputer, laptop, printer, aksesoris, serta perangkat lunak original (sistem operasi, antivirus, dan aplikasi produktivitas).",
      0,
    ],
    [
      "Service & Maintenance Komputer, Laptop & Printer",
      "Perbaikan perangkat on-call dan on-site di Balikpapan, perawatan berkala (preventive & corrective maintenance), pembersihan, dan penggantian suku cadang.",
      0,
    ],
    [
      "Pengadaan Barang & SIPLah eCatalogue",
      "Pengadaan perangkat TI untuk sekolah, kantor, dan instansi pemerintahan dengan dukungan tender, e-Katalog, dan SIPLah eCatalogue.",
      0,
    ],
    [
      "Training Center & Workshop IT",
      "Pelatihan komputer, konfigurasi jaringan MikroTik, instalasi CCTV, serta program Praktik Kerja Industri (Prakerin/PKL) untuk siswa SMK dan instansi.",
      0,
    ],
    [
      "Programming & Website Development",
      "Pembuatan website profil perusahaan, toko online, portal sekolah, sistem POS, serta aplikasi kustom berbasis web dan desktop.",
      0,
    ],
    [
      "Networking (LAN & WAN)",
      "Perancangan dan instalasi jaringan lokal (LAN) dan antar cabang (WAN), kabel UTP/Cat6, managed switch, VLAN, konfigurasi router MikroTik, dan optimasi Wi-Fi.",
      1,
    ],
    [
      "CCTV, PABX & Security System",
      "Instalasi kamera CCTV indoor/outdoor, IP Camera point-to-point, DVR/NVR, sistem alarm, akses kontrol, serta tata suara ruang kelas (Sound Class Management).",
      1,
    ],
    [
      "Pemasangan Server & Data Center",
      "Perencanaan, pengadaan HPE Server, instalasi ruang server, penyimpanan data, solusi cloud, dan integrasi jaringan instansi.",
      1,
    ],
    [
      "Consultant Project & Audit Infrastruktur TI",
      "Survei, evaluasi menyeluruh, audit infrastruktur jaringan dan perangkat, penyusunan roadmap TI, serta perancangan sistem keamanan gabungan.",
      1,
    ],
    [
      "Network Managed Service & Ujian Digital",
      "Pengelolaan jaringan internet terkelola 24/7, backup data, IT outsourcing, serta infrastruktur intranet Wi-Fi Class untuk ujian digital berbasis Android dan laptop.",
      1,
    ],
  ];

  services.forEach(([title, text, unitIdx]) =>
    make("Layanan", title, text, {
      unit: units[unitIdx],
      steps:
        "Pilih layanan lalu klik tombol WhatsApp untuk mengirim detail kebutuhan Anda. Tim Wirabuana akan menindaklanjuti untuk pemeriksaan, survei lokasi, atau penawaran harga.",
      location: "On-site Balikpapan & proyek Kalimantan Timur / Selatan",
    }),
  );

  const products: Array<[string, string, string]> = [
    [
      "Laptop Kantor & Sekolah",
      "Komputer",
      "Penyediaan laptop untuk instansi, perusahaan, dan sekolah lengkap dengan instalasi sistem operasi serta pengujian fungsi.",
    ],
    [
      "Komputer Desktop / PC Rakitan",
      "Komputer",
      "Unit desktop perkantoran, laboratorium sekolah, maupun workstation sesuai spesifikasi kebutuhan.",
    ],
    [
      "Printer & Perangkat Kantor",
      "Periferal",
      "Printer operasional kantor, LCD proyektor, bel sekolah, dan perangkat pendukung administrasi (tersedia via SIPLah).",
    ],
    [
      "Server & Perangkat Data Center (HPE)",
      "Infrastruktur",
      "Pengadaan server HPE, rack server, UPS, dan penyimpanan data untuk instansi dan sekolah.",
    ],
    [
      "Paket CCTV & IP Camera",
      "Keamanan",
      "Paket kamera CCTV indoor/outdoor, DVR/NVR, kabel, serta konfigurasi pantauan dari ruang kontrol dan ponsel.",
    ],
    [
      "Router MikroTik, Switch Managed & Access Point",
      "Jaringan",
      "Perangkat jaringan inti untuk pembagian bandwidth, segmentasi VLAN, dan jangkauan Wi-Fi gedung.",
    ],
  ];

  for (const [title, category, text] of products)
    make("Produk", title, text, {
      category,
      stock: "Konfirmasi ketersediaan",
      unit: ["Infrastruktur", "Keamanan", "Jaringan"].includes(category)
        ? units[1]
        : units[0],
    });

  const projects: Array<[string, string, string, string, boolean?]> = [
    [
      "Implementasi Data Center dan Infrastruktur Jaringan Internet",
      "Instalasi server, perangkat jaringan inti, dan konfigurasi sistem data center untuk mendukung layanan akademik digital Universitas Mulawarman.",
      "Universitas Mulawarman",
      "2023",
      true,
    ],
    [
      "Implementasi Infrastruktur Network Solution",
      "Desain jaringan, instalasi perangkat, konfigurasi, serta optimasi sistem jaringan untuk mendukung operasional perusahaan di Kalimantan Selatan.",
      "Adaro Kalimantan Selatan",
      "2023",
    ],
    [
      "Pembangunan Data Center dan Instalasi Server Digital School",
      "Pembangunan ruang data center, instalasi server, dan infrastruktur jaringan lingkungan sekolah untuk akses digital school online maupun offline.",
      "SMKN 1 Balikpapan",
      "2023",
    ],
    [
      "Implementasi Data Center dan Jaringan Internet Rumah Sakit",
      "Instalasi server, pengaturan infrastruktur jaringan, dan integrasi sistem untuk mendukung layanan rumah sakit berbasis digital.",
      "RSUD Tenggarong",
      "2023",
    ],
    [
      "Implementasi Data Center Pemerintahan Daerah",
      "Instalasi server, sistem penyimpanan, konfigurasi jaringan, dan pengamanan data untuk sistem informasi pemerintahan di Kutai Kartanegara.",
      "Kominfo Tenggarong",
      "2023",
    ],
    [
      "Pembangunan Data Center dan Server Pemerintahan",
      "Perencanaan, instalasi perangkat keras server, konfigurasi sistem, serta penguatan infrastruktur digital pemerintahan daerah.",
      "Kominfo Berau",
      "2023",
    ],
    [
      "Implementasi Data Center, Cloud Solution dan Server",
      "Kolaborasi bersama tim Kominfo Bontang dalam pembangunan data center, solusi cloud, dan server untuk layanan publik.",
      "Kominfo Bontang",
      "2024",
    ],
    [
      "Pembangunan Infrastruktur Jaringan Wi-Fi Kantor",
      "Pemasangan access point, konfigurasi sistem, dan optimasi jaringan Wi-Fi untuk konektivitas kantor yang stabil.",
      "PLN Balikpapan",
      "2023",
    ],
    [
      "Network Managed Service Kantor",
      "Monitoring jaringan, pemeliharaan rutin, troubleshooting, dan dukungan teknis berkala untuk konektivitas instansi.",
      "Balai Karantina Balikpapan",
      "2023",
    ],
    [
      "Managed Service Provider Jaringan 100 Kamar",
      "Pengelolaan jaringan internet terkelola, distribusi access point, pemantauan sistem, dan dukungan teknis 24/7.",
      "JK Kos Balikpapan",
      "2024",
    ],
    [
      "Instalasi IP Camera Point-to-Point Jarak 15 KM",
      "Pemasangan IP Camera dan CCTV pemantauan desa secara real-time dengan transmisi point-to-point sejauh 15 km.",
      "Desa Karang Jinawi, Sepaku",
      "2024",
    ],
    [
      "Pemasangan CCTV dan Sound Class Management",
      "Pemasangan CCTV kelas, speaker kelas, penataan kabel, dan kontrol suara terpusat di SMPN 1, 6, 15, 19, 20 Balikpapan, SMAN 1 & 2 Balikpapan, SMKN 2 Balikpapan, SMKN 4 & SMAN 13 Samarinda.",
      "Sekolah di Balikpapan dan Samarinda",
      "2022",
    ],
    [
      "Pengadaan Server Data Center Sekolah",
      "Pengadaan, pemasangan, konfigurasi sistem server, dan integrasi jaringan data center sekolah.",
      "SMAN 6 Samarinda",
      "2023",
    ],
    [
      "Pengadaan Laptop Operasional Kantor",
      "Penyediaan unit laptop, instalasi perangkat lunak dasar, dan pengujian fungsi untuk operasional instansi.",
      "PUPR Balikpapan",
      "2024",
    ],
    [
      "Instalasi Sistem CCTV Lingkungan Sekolah",
      "Pemasangan CCTV terintegrasi dengan akses pemantauan real-time melalui ruang kontrol dan perangkat mobile.",
      "SMK Kartika Balikpapan",
      "2023",
    ],
    [
      "Digitalisasi Sekolah & Intranet Wi-Fi Class",
      "Pelatihan operator ujian berbasis komputer dan Android serta pembangunan infrastruktur intranet lokal Wi-Fi Class.",
      "SMP PGRI 7 Balikpapan",
      "2023",
    ],
    [
      "Ujian Digital Intranet (500 sampai 1000+ Siswa)",
      "Dukungan infrastruktur intranet sekolah untuk pelaksanaan ujian serentak berbasis Android dan laptop tanpa kuota data pribadi di SMKN 1 Balikpapan, SMK Kartika Balikpapan, SMAN 4 & SMAN 6 Samarinda.",
      "Sekolah Mitra Ujian Digital Kaltim",
      "2024",
    ],
  ];

  for (const [title, text, organization, year, featured] of projects)
    make("Proyek", title, text, {
      unit: units[1],
      organization,
      year,
      ...(featured ? { featured: true } : {}),
    });

  seedPartnersAndInterns(add);

  const articles: Array<[string, string, string]> = [
    [
      "Solusi IT Terpercaya di Balikpapan: Kenali Layanan Unggulan WirabuanaKomputer",
      'WirabuanaKomputer adalah bagian dari CV. Wirabuana Network Solution dengan motto "Let\'s Make IT Easy". Layanan mencakup penjualan hardware dan software original, servis on-site dan on-call, instalasi jaringan LAN/WAN, pemasangan CCTV dan PABX, konsultasi proyek TI, hingga pembuatan website dan aplikasi bisnis.',
      "2025-07-03",
    ],
    [
      "Mengapa Bisnis Anda Butuh IT Support Profesional?",
      "Dukungan IT support profesional menjaga operasional bisnis tetap lancar melalui layanan on-call dan on-site, menghemat waktu serta biaya pemeliharaan, menganalisis akar masalah secara tepat, serta melindungi keamanan data dan infrastruktur jaringan perusahaan.",
      "2025-07-03",
    ],
    [
      "Panduan Memilih Vendor IT di Kalimantan: 7 Alasan Memilih WirabuanaKomputer",
      "Tujuh keunggulan utama Wirabuana: layanan lengkap satu atap, tim teknis berpengalaman, jangkauan luas di Kalimantan (Balikpapan, Samarinda, Tenggarong, Tarakan, Banjarmasin, Pontianak), dukungan on-call dan on-site, portofolio klien instansi dan korporasi, fokus pada kepuasan pelanggan, serta solusi teknologi yang selalu berkembang.",
      "2025-07-03",
    ],
  ];

  for (const [title, text, start] of articles)
    make("Berita", title, text, { start, unit: units[2] });

  for (const [t, s] of Object.entries({
    "Cara pemesanan perangkat (PO)":
      "Pilih produk pada halaman Layanan, lalu klik tombol WhatsApp atau tambahkan beberapa perangkat ke daftar permintaan. Admin akan memeriksa stok dan mengirimkan penawaran harga resmi untuk penerbitan PO.",
    "Cara mengajukan servis on-site":
      "Pilih jenis servis pada halaman Layanan, lalu klik tombol WhatsApp. Jelaskan jenis perangkat, gejala kerusakan, dan lokasi Anda di Balikpapan agar teknisi dapat menjadwalkan pemeriksaan.",
    "Pembelian sekolah via SIPLah eCatalogue":
      "Wirabuana melayani pengadaan kebutuhan sekolah melalui SIPLah eCatalogue untuk komputer, laptop, server, printer, proyektor, CCTV, jaringan internet, speaker kelas, dan perangkat pendukung lainnya.",
    "Cara melaporkan kendala jaringan atau CCTV":
      "Gunakan formulir Bantuan Auto-WhatsApp di halaman Bantuan. Pilih jenis kendala, isi nama instansi dan lokasi, lalu kirim pesan yang sudah tersusun otomatis ke tim teknis.",
    "Garansi dan perawatan berkala":
      "Setiap pengerjaan servis dan instalasi dilengkapi garansi sesuai kesepakatan pekerjaan. Kami juga melayani kontrak preventive maintenance dan Network Managed Service.",
    "Pendaftaran Magang / PKL":
      "Siswa SMK dan mahasiswa dapat mengajukan permohonan PKL dengan menyiapkan surat pengantar resmi dari sekolah atau kampus melalui halaman Daftar Magang atau WhatsApp admin.",
    Privasi:
      "Data kontak dan uraian kebutuhan Anda hanya digunakan untuk menindaklanjuti layanan, survei, atau pendaftaran magang bersama tim CV. Wirabuana Network Solution.",
  }))
    make("Panduan", t, s);
}

export function seedPartnersAndInterns(add: (r: Row) => string) {
  const make = (kind: string, title: string, text = "", extra: Row = {}) =>
    add({ kind, title, text, published: true, archived: false, ...extra });

  const partnerships: Array<[string, string, string, string, number]> = [
    [
      "Universitas Mulawarman",
      "Implementasi data center, pemasangan server, dan infrastruktur jaringan internet kampus di Samarinda.",
      "Infrastruktur Pusat Data",
      "2023",
      1,
    ],
    [
      "RSUD Tenggarong & Kominfo Kaltim",
      "Pembangunan data center, server, cloud solution, dan jaringan di RSUD Tenggarong, Kominfo Tenggarong, Kominfo Berau, dan Kominfo Bontang.",
      "Data Center & Infrastruktur Pemerintahan",
      "2024",
      1,
    ],
    [
      "PLN, Balai Karantina & PUPR Balikpapan",
      "Pembangunan infrastruktur jaringan Wi-Fi Kantor PLN Balikpapan, Network Managed Service Balai Karantina Balikpapan, dan pengadaan laptop Kantor PUPR Balikpapan.",
      "Jaringan, Managed Service & Pengadaan Instansi",
      "2024",
      1,
    ],
    [
      "Adaro, United Tractor & Sektor Korporasi",
      "Implementasi infrastruktur jaringan dan dukungan TI untuk Adaro Kalimantan Selatan, United Tractor Balikpapan, Dexa Medica, AXA Financial, Bank BTPN Kalimantan, PT Intraco Penta, PT KJP Cisco, dan Plaza Balikpapan.",
      "Solusi TI & Jaringan Korporasi",
      "2023",
      1,
    ],
    [
      "Grand Tjokro, Swiss-Belhotel & Mid Town Hotel",
      "Kemitraan dukungan teknologi informasi, jaringan, dan sistem komunikasi pada sektor perhotelan di Balikpapan dan Samarinda.",
      "Dukungan TI Perhotelan",
      "2023",
      1,
    ],
    [
      "DPR PPU, Kemenag PPU & Kodam Mulawarman",
      "Kemitraan pengadaan perangkat dan dukungan infrastruktur teknologi informasi bagi lembaga pemerintahan dan pertahanan.",
      "Dukungan TI Instansi Pemerintah",
      "2023",
      1,
    ],
    [
      "JK Kos Balikpapan",
      "Network Managed Service Provider untuk 100 kamar dengan pemantauan sistem dan dukungan teknis 24/7.",
      "Managed Service Provider 24/7",
      "2024",
      1,
    ],
    [
      "30+ Sekolah Mitra Balikpapan, Samarinda & Tenggarong",
      "Pemasangan CCTV, Sound Class Management, pembangunan data center (SMKN 1 Balikpapan & SMAN 6 Samarinda), intranet ujian digital (500-1000+ siswa), serta pengadaan via SIPLah.",
      "Digitalisasi Sekolah, CCTV & Data Center",
      "2024",
      1,
    ],
    [
      "Program Prakerin SMK Balikpapan",
      "Pusat pelatihan dan pembimbingan langsung siswa SMK Negeri dan Swasta untuk servis komputer, konfigurasi MikroTik, instalasi CCTV, dan jaringan sejak 2019.",
      "Pusat Pelatihan & Praktik Kerja Industri",
      "2019",
      2,
    ],
  ];

  for (const [title, text, activity, year, unitIdx] of partnerships)
    make("Kemitraan", title, text, { activity, unit: units[unitIdx], year });

  const schools: Array<{
    title: string;
    text: string;
    cohorts: Array<{
      year: string;
      no: number;
      academic: string;
      wave: string;
      start: string;
      end: string;
      focus: string;
      unit: string;
    }>;
  }> = [
    {
      title: "SMK Negeri 1 Balikpapan",
      text: "Mitra pendidikan dan program Prakerin bidang Teknik Komputer dan Jaringan (TKJ) serta pembangunan data center sekolah.",
      cohorts: [
        {
          year: "2023",
          no: 1,
          academic: "2023/2024",
          wave: "Periode 1",
          start: "2023-07-10",
          end: "2023-12-15",
          focus: "Perawatan komputer dan instalasi LAN dasar",
          unit: units[2],
        },
        {
          year: "2024",
          no: 2,
          academic: "2024/2025",
          wave: "Periode 1",
          start: "2024-07-15",
          end: "2024-12-20",
          focus: "Instalasi CCTV, konfigurasi MikroTik, dan diagnostik laptop",
          unit: units[1],
        },
      ],
    },
    {
      title: "SMK Negeri 2 Balikpapan",
      text: "Mitra pendidikan dan program Prakerin bidang Rekayasa Perangkat Lunak, administrasi TI, dan dukungan teknis.",
      cohorts: [
        {
          year: "2022",
          no: 1,
          academic: "2022/2023",
          wave: "Periode 1",
          start: "2022-08-01",
          end: "2022-12-20",
          focus: "Instalasi perangkat lunak dan servis printer",
          unit: units[0],
        },
        {
          year: "2024",
          no: 2,
          academic: "2024/2025",
          wave: "Periode 1",
          start: "2024-08-05",
          end: "2025-01-15",
          focus: "Dukungan TI lapangan dan administrasi layanan",
          unit: units[0],
        },
      ],
    },
    {
      title: "SMK Negeri 6 Balikpapan",
      text: "Mitra pendidikan bidang Teknik Jaringan Komputer dan Telekomunikasi untuk praktik penarikan kabel dan pengujian Wi-Fi.",
      cohorts: [
        {
          year: "2021",
          no: 1,
          academic: "2021/2022",
          wave: "Periode 1",
          start: "2021-08-02",
          end: "2021-12-18",
          focus: "Penarikan kabel jaringan dan perawatan PC",
          unit: units[1],
        },
        {
          year: "2025",
          no: 2,
          academic: "2024/2025",
          wave: "Periode 1",
          start: "2025-01-13",
          end: "2025-05-30",
          focus: "Survei jaringan, konfigurasi Wi-Fi, dan instalasi CCTV",
          unit: units[1],
        },
      ],
    },
    {
      title: "SMK Kartika Balikpapan",
      text: "Mitra pendidikan untuk instalasi sistem CCTV sekolah, pelaksanaan ujian digital intranet, dan praktik kerja industri.",
      cohorts: [
        {
          year: "2023",
          no: 1,
          academic: "2023/2024",
          wave: "Periode 1",
          start: "2023-07-17",
          end: "2023-12-15",
          focus: "Instalasi CCTV sekolah dan jaringan intranet",
          unit: units[1],
        },
      ],
    },
    {
      title: "SMK Pangeran Antasari Balikpapan",
      text: "Mitra pendidikan kejuruan Balikpapan untuk pelatihan teknis komputer dan jaringan.",
      cohorts: [
        {
          year: "2023",
          no: 1,
          academic: "2023/2024",
          wave: "Periode 1",
          start: "2023-08-01",
          end: "2023-12-20",
          focus: "Perakitan komputer, troubleshooting, dan layanan pelanggan",
          unit: units[0],
        },
      ],
    },
  ];

  for (const s of schools) {
    const schoolId = make("Sekolah", s.title, s.text);
    for (const c of s.cohorts) {
      const cohortId = make("Angkatan", c.year, "", {
        parent: schoolId,
        cohortNo: c.no,
        academic: c.academic,
      });
      const waveId = make("Gelombang", c.wave, "", {
        parent: cohortId,
        start: c.start,
        end: c.end,
      });
      make("Album", c.focus, s.text, {
        parent: waveId,
        unit: c.unit,
      });
    }
  }
}
