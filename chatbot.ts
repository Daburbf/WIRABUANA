import { list, profile as p, whatsapp } from "./client.ts";
import {
  buildWaUrl,
  chatbotHandoverMessage,
  serviceWaMessage,
} from "./whatsapp.ts";

export interface ChatAction {
  label: string;
  to?: string;
  href?: string;
  prompt?: string;
}

export interface ChatMessage {
  role: "bot" | "user";
  text: string;
  outOfScope?: boolean;
  actions?: ChatAction[];
}

export const CHATBOT_SPEC = {
  model: "Rule-Based + Knowledge Base Dinamis (Scope Guardrail)",
  scope:
    "Khusus pertanyaan seputar profil CV. Wirabuana Network Solution, layanan TI, pengadaan/PO, SIPLah, pendaftaran Magang/PKL, serta pemesanan via WhatsApp.",
};

export const QUICK_TOPICS = [
  "Bantu pilih layanan",
  "Cara pemesanan & PO",
  "Layanan servis komputer & printer",
  "Survei jaringan, server & CCTV",
  "Pengadaan sekolah (SIPLah)",
  "Cara daftar Magang / PKL",
  "Portofolio & mitra Wirabuana",
  "Alamat, jam buka & kontak",
];

// Detects queries clearly unrelated to Wirabuana or IT service ordering.
const OFF_TOPIC_PATTERN =
  /\b(resep|masak|cuaca|ramalan|politik|presiden|pemilu|bola|sepakbola|skor|saham|kripto|crypto|bitcoin|pacar|cinta|puisi|cerpen|lirik|lagu|film|anime|game|gacha|zodiak|shio|tebak|lelucon|jokes|matematika|hitung|integrasi kalkulus|sejarah dunia|bahasa inggrisnya|terjemahkan)\b/i;

const IN_SCOPE_PATTERN =
  /(wirabuana|servis|service|laptop|komputer|pc|printer|software|hardware|install|instalasi|perbaik|rusak|mati|lambat|jaringan|wifi|wi-fi|lan|wan|mikrotik|router|switch|vlan|kabel|cctv|pabx|kamera|alarm|server|data center|datacenter|cloud|survei|survey|managed service|ujian digital|beli|pesan|pesanan|order|produk|harga|biaya|estimasi|pengadaan|penawaran|po\b|purchase order|siplah|katalog|e-katalog|tender|website|aplikasi|pos|programming|konsultan|audit|magang|pkl|prakerin|surat|sekolah|kampus|smk|kuliah|kp\b|kerja praktik|kerja sama|mitra|kemitraan|instansi|proyek|portofolio|unmul|adaro|pln|karantina|tenggarong|berau|bontang|sepaku|jk kos|alamat|lokasi|kontak|wa\b|whatsapp|telepon|jam|buka|email|surel|instagram|ig\b|maps|keluhan|komplain|bantuan|garansi|retur|bayar|pembayaran|profil|visi|misi|tentang|sejarah|cv\b|bantu pilih|rekomendasi|halo|hai|pagi|siang|sore|malam|permisi|terima kasih|makasih|thanks)/i;

export function initialMessages(): ChatMessage[] {
  return [
    {
      role: "bot",
      text: "Halo, saya Asisten Wirabuana. Saya hanya menjawab pertanyaan seputar CV. Wirabuana Network Solution, layanan TI, pengadaan/PO, Magang/PKL, dan cara pemesanan via WhatsApp. Pilih topik cepat atau tulis pertanyaan Anda.",
      actions: [
        { label: "Bantu pilih layanan", prompt: "Bantu pilih layanan" },
        { label: "Cara pemesanan & PO", prompt: "Cara pemesanan & PO" },
      ],
    },
  ];
}

export function replyFor(raw: string, historySummary = ""): ChatMessage {
  const clean = raw.trim();
  const q = clean.toLowerCase();

  if (
    /^(halo|hai|hi|selamat pagi|selamat siang|selamat sore|selamat malam|permisi)\b/.test(
      q,
    ) &&
    q.length < 35
  ) {
    return {
      role: "bot",
      text: "Halo, selamat datang di Wirabuana Balikpapan. Ada kebutuhan servis perangkat, instalasi jaringan/CCTV, pengadaan PO, atau pendaftaran PKL yang bisa saya bantu?",
      actions: [
        { label: "Bantu pilih layanan", prompt: "Bantu pilih layanan" },
        { label: "Alamat & kontak", prompt: "Alamat, jam buka & kontak" },
      ],
    };
  }

  if (/^(terima kasih|makasih|thanks|oke terima kasih)/.test(q)) {
    return {
      role: "bot",
      text: "Sama-sama. Jika ingin melanjutkan diskusi atau pemesanan langsung bersama teknisi, silakan lanjutkan ke WhatsApp Wirabuana.",
      actions: [
        {
          label: "Lanjut ke WhatsApp",
          href: buildWaUrl(
            whatsapp.value,
            chatbotHandoverMessage(historySummary),
          ),
        },
      ],
    };
  }

  if (OFF_TOPIC_PATTERN.test(q) && !IN_SCOPE_PATTERN.test(q)) {
    return {
      role: "bot",
      outOfScope: true,
      text: "Maaf, saya dibatasi hanya untuk menjawab pertanyaan seputar CV. Wirabuana Network Solution, layanan TI, pengadaan perangkat, pendaftaran Magang/PKL, dan pemesanan layanan. Silakan tanyakan topik yang berkaitan dengan Wirabuana.",
      actions: [
        { label: "Lihat semua layanan", to: "/layanan" },
        { label: "Cara pemesanan & PO", prompt: "Cara pemesanan & PO" },
      ],
    };
  }

  if (/bantu pilih|belum tahu|bingung|rekomendasi layanan/.test(q)) {
    return {
      role: "bot",
      text: "Baik, mari kita pilih sesuai kebutuhan Anda. Kategori mana yang paling mendekati kendala atau rencana Anda saat ini?",
      actions: [
        {
          label: "Komputer, laptop & printer",
          prompt: "Layanan servis komputer & printer",
        },
        {
          label: "Jaringan Wi-Fi, server & CCTV",
          prompt: "Survei jaringan, server & CCTV",
        },
        {
          label: "Pengadaan barang / PO / SIPLah",
          prompt: "Cara pemesanan & PO",
        },
        { label: "Laporkan gangguan / keluhan", to: "/bantuan" },
      ],
    };
  }

  if (/siplah|kebutuhan sekolah|bel sekolah|proyektor|ujian digital/.test(q)) {
    return {
      role: "bot",
      text: "Wirabuana melayani pengadaan kebutuhan sekolah melalui SIPLah eCatalogue: komputer/laptop, server, printer, LCD proyektor, jaringan internet, CCTV, speaker kelas, bel sekolah, serta intranet ujian digital (500-1000+ siswa).",
      actions: [
        {
          label: "Tanya pengadaan SIPLah via WA",
          href: buildWaUrl(
            whatsapp.value,
            serviceWaMessage(
              "Pengadaan Barang & SIPLah eCatalogue",
              "Wirabuana Computer",
            ),
          ),
        },
        { label: "Lihat katalog layanan", to: "/layanan#produk" },
      ],
    };
  }

  if (/magang|pkl|prakerin|surat|kampus|daftar magang|kerja praktik/.test(q)) {
    return {
      role: "bot",
      text: "Program Magang dan PKL di CV. Wirabuana Network Solution terbuka untuk siswa SMK dan mahasiswa sejak 2019. Siapkan surat pengantar resmi dari sekolah/kampus (PDF atau foto maks. 6 MB), lalu kirim melalui halaman Daftar Magang atau konfirmasi kuota via WhatsApp.",
      actions: [
        { label: "Buka formulir Daftar Magang", to: "/daftar-magang" },
        { label: "Lihat arsip & alur PKL", to: "/magang" },
      ],
    };
  }

  if (
    /servis|service|laptop|komputer|pc\b|printer|rusak|perbaik|install|maintenance/.test(
      q,
    )
  ) {
    const compServices = list("Layanan")
      .filter((s) => s.unit === "Wirabuana Computer")
      .map((s) => s.title)
      .slice(0, 4)
      .join(", ");
    return {
      role: "bot",
      text: `Unit Wirabuana Computer menangani ${compServices || "servis laptop, komputer, printer, dan perawatan berkala"}. Layanan tersedia di workshop maupun on-site (teknisi datang ke lokasi Anda di Balikpapan).`,
      actions: [
        {
          label: "Pesan servis via WhatsApp",
          href: buildWaUrl(
            whatsapp.value,
            serviceWaMessage(
              "Service & Maintenance Komputer, Laptop & Printer",
              "Wirabuana Computer",
            ),
          ),
        },
        { label: "Lihat alur servis", to: "/layanan#komputer" },
      ],
    };
  }

  if (
    /jaringan|wifi|wi-fi|lan\b|wan\b|cctv|pabx|server|data center|router|mikrotik|kabel|survei/.test(
      q,
    )
  ) {
    return {
      role: "bot",
      text: "Unit Wirabuana Network Solution melayani survei dan instalasi jaringan LAN/WAN, konfigurasi MikroTik & VLAN, pemasangan server/data center, CCTV, IP Camera, PABX, hingga Network Managed Service 24/7.",
      actions: [
        {
          label: "Ajukan survei via WhatsApp",
          href: buildWaUrl(
            whatsapp.value,
            serviceWaMessage(
              "Networking (LAN & WAN)",
              "Wirabuana Network Solution",
            ),
          ),
        },
        { label: "Lihat layanan jaringan", to: "/layanan#jaringan" },
      ],
    };
  }

  if (
    /pesan|pemesanan|order|beli|produk|harga|biaya|pengadaan|penawaran|po\b|purchase order/.test(
      q,
    )
  ) {
    const prodNames = list("Produk")
      .map((x) => x.title)
      .slice(0, 5)
      .join(", ");
    return {
      role: "bot",
      text: `Pemesanan perangkat (${prodNames || "Laptop, Desktop, Printer, Server, CCTV, Router"}) dilakukan dengan memilih produk di halaman Layanan lalu klik tombol WhatsApp. Admin akan mengecek stok dan mengirim penawaran harga resmi sebelum penerbitan Purchase Order (PO).`,
      actions: [
        { label: "Lihat alur PO & katalog", to: "/layanan#produk" },
        {
          label: "Minta penawaran PO via WA",
          href: buildWaUrl(
            whatsapp.value,
            serviceWaMessage(
              "Pengadaan Barang & SIPLah eCatalogue",
              "Wirabuana Computer",
            ),
          ),
        },
      ],
    };
  }

  if (/keluhan|komplain|gangguan|bantuan|garansi/.test(q)) {
    return {
      role: "bot",
      text: "Untuk melaporkan gangguan jaringan, perangkat, CCTV, atau keluhan layanan, Anda dapat memakai generator pesan keluhan di halaman Bantuan agar format laporan (nama, instansi, lokasi, kendala) langsung siap dikirim ke WhatsApp tim support.",
      actions: [{ label: "Buka Pusat Bantuan", to: "/bantuan" }],
    };
  }

  if (
    /kerja sama|mitra|kemitraan|instansi|proyek|portofolio|unmul|adaro|pln|tenggarong|kominfo|profil|tentang|visi|misi|cv\b/.test(
      q,
    )
  ) {
    return {
      role: "bot",
      text: "CV. Wirabuana Network Solution (Wirabuana Computer) memiliki rekam jejak proyek data center, jaringan, CCTV, dan pengadaan di Universitas Mulawarman, RSUD Tenggarong, Kominfo Tenggarong/Berau/Bontang, PLN Balikpapan, Balai Karantina, Adaro, JK Kos, serta 30+ sekolah di Kaltim.",
      actions: [
        { label: "Lihat portofolio proyek", to: "/proyek" },
        { label: "Lihat riwayat kemitraan", to: "/kemitraan" },
        { label: "Tentang Wirabuana", to: "/tentang" },
      ],
    };
  }

  if (
    /alamat|lokasi|kontak|wa\b|whatsapp|telepon|jam|buka|email|surel|instagram|maps/.test(
      q,
    )
  ) {
    return {
      role: "bot",
      text: `Alamat: ${p.value.address || "Strat 2, RT 16 No. 28, Kel. Gunung Samarinda, Balikpapan Utara"}. Jam operasional: ${p.value.hours || "Senin - Minggu, 09.00 - 21.00 WITA"}. WhatsApp/Telp: ${p.value.phone || "+62 878 7842 2221"}, Surel: ${p.value.email || "support@wirabuana.id"}, Instagram: @wirabuanacomputer.`,
      actions: [
        { label: "Chat via WhatsApp", href: whatsapp.value },
        { label: "Buka Tentang & Peta", to: "/tentang" },
      ],
    };
  }

  const guideMatch = list("Panduan").find((g) =>
    (g.title + " " + g.text).toLowerCase().includes(q),
  );
  if (guideMatch) {
    return {
      role: "bot",
      text: `${guideMatch.title}: ${guideMatch.text}`,
      actions: [{ label: "Baca panduan lengkap", to: "/bantuan" }],
    };
  }

  if (!IN_SCOPE_PATTERN.test(q)) {
    return {
      role: "bot",
      outOfScope: true,
      text: "Pertanyaan tersebut berada di luar cakupan saya. Saya hanya membantu informasi seputar CV. Wirabuana Network Solution, layanan TI, pengadaan/PO, pendaftaran PKL, dan cara pemesanan.",
      actions: [
        { label: "Bantu pilih layanan", prompt: "Bantu pilih layanan" },
        {
          label: "Lanjut ke WhatsApp Admin",
          href: buildWaUrl(whatsapp.value, chatbotHandoverMessage(clean)),
        },
      ],
    };
  }

  return {
    role: "bot",
    text: "Untuk rincian teknis atau estimasi khusus dari kebutuhan Anda, silakan lanjutkan langsung ke WhatsApp tim teknis Wirabuana dengan ringkasan pertanyaan ini.",
    actions: [
      {
        label: "Lanjutkan ke WhatsApp",
        href: buildWaUrl(
          whatsapp.value,
          chatbotHandoverMessage(historySummary || clean),
        ),
      },
      { label: "Lihat semua layanan", to: "/layanan" },
    ],
  };
}
