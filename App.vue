<script setup lang="ts">
import { ref, computed, watch, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  api,
  list,
  find,
  cover,
  orgCover,
  photos,
  refresh,
  error,
  profile as p,
  notice,
  whatsapp,
  cart,
  change,
  items,
} from "./client.ts";
import { date, money, units, type Row } from "./shared.ts";
import Form from "./Form.vue";
import Admin from "./Admin.vue";
import PhotoCredits from "./PhotoCredits.vue";
import Archive from "./Archive.vue";
import WorkArchive from "./WorkArchive.vue";
import Gallery from "./Gallery.vue";
import LogoMeaning from "./LogoMeaning.vue";
import MetricsChart from "./MetricsChart.vue";
import Assistant from "./Assistant.vue";
import ProcessFlow from "./ProcessFlow.vue";
import HelpComplaint from "./HelpComplaint.vue";
import { buildWaUrl, serviceWaMessage, productRowToWa } from "./whatsapp.ts";
import logo from "./wirabuana.png";
import mark from "./media/wb-mark.png";
import cable from "./media/kabel.jpg";
import laptop from "./media/laptop.jpg";
import camera from "./media/cctv.jpg";
import network from "./media/lan.jpg";
import configPhoto from "./media/konfigurasi.jpg";
import monitorPhoto from "./media/pemantauan.jpg";
import unmulPhoto from "./media/unmul.jpg";
import team1 from "./media/team-1.jpg";
import team2 from "./media/team-2.jpg";
import team3 from "./media/team-3.jpg";
import team4 from "./media/team-4.jpg";

const route = useRoute();
const router = useRouter();
const path = computed(() => route.path.slice(1));
const admin = computed(() => path.value.startsWith("admin"));
const open = ref("");
const mobile = ref(false);
const helpQuery = ref("");
const heroQuery = ref("");

const heroQuickChips = [
  { label: "Servis laptop", to: "/layanan#komputer" },
  { label: "Jaringan LAN & Wi-Fi", to: "/layanan#jaringan" },
  { label: "Instalasi CCTV", to: "/layanan#jaringan" },
  { label: "Pengadaan & SIPLah", to: "/layanan#produk" },
  { label: "Data center", to: "/proyek" },
  { label: "Magang / PKL", to: "/magang" },
];

const unitDoors = [
  {
    code: "UNIT 01",
    num: "01",
    category: "Perangkat & Aplikasi",
    title: "Wirabuana Computer",
    desc: "Servis on-site laptop, komputer, dan printer, pengadaan hardware/software, SIPLah eCatalogue, serta pembuatan website.",
    tags: ["Servis On-Site", "Pengadaan", "SIPLah"],
    meta: "5 layanan utama",
    to: "/layanan#komputer",
  },
  {
    code: "UNIT 02",
    num: "02",
    category: "Infrastruktur & Keamanan",
    title: "Wirabuana Network Solution",
    desc: "Perancangan jaringan LAN/WAN, konfigurasi MikroTik, server & data center, instalasi CCTV, PABX, dan Managed Service 24/7.",
    tags: ["LAN & Wi-Fi", "CCTV", "Data Center"],
    meta: "5 layanan utama",
    to: "/layanan#jaringan",
  },
  {
    code: "PROGRAM 03",
    num: "03",
    category: "Pendidikan & Pelatihan",
    title: "Magang & Pelatihan TI",
    desc: "Program Prakerin SMK, Kerja Praktik mahasiswa, serta pelatihan konfigurasi jaringan MikroTik dan CCTV sejak 2019.",
    tags: ["Prakerin SMK", "Kerja Praktik", "Workshop"],
    meta: "30+ sekolah mitra",
    to: "/magang",
  },
];

const homeFlowSteps = [
  {
    num: 1,
    title: "Pilih layanan atau produk",
    desc: "Telusuri katalog Wirabuana Computer, Network Solution, atau pengadaan perangkat.",
  },
  {
    num: 2,
    title: "Kirim pesan otomatis via WA",
    desc: "Klik tombol pesan agar draf WhatsApp terisi otomatis sesuai layanan yang dipilih.",
  },
  {
    num: 3,
    title: "Pemeriksaan & penawaran",
    desc: "Teknisi mengecek perangkat atau survei lokasi, lalu mengirim estimasi biaya atau PO.",
  },
  {
    num: 4,
    title: "Pengerjaan & serah terima",
    desc: "Perbaikan atau instalasi dikerjakan sesuai kesepakatan dan diuji bersama.",
  },
];

const quickHelpChannels = computed(() => [
  {
    label: "WhatsApp Servis Komputer & Printer",
    href: buildWaUrl(
      whatsapp.value,
      serviceWaMessage(
        "Service & Maintenance Komputer, Laptop & Printer",
        "Wirabuana Computer",
      ),
    ),
  },
  {
    label: "WhatsApp Survei Jaringan, Server & CCTV",
    href: buildWaUrl(
      whatsapp.value,
      serviceWaMessage("Networking (LAN & WAN)", "Wirabuana Network Solution"),
    ),
  },
  {
    label: "WhatsApp Pengadaan Perangkat & SIPLah",
    href: buildWaUrl(
      whatsapp.value,
      serviceWaMessage(
        "Pengadaan Barang & SIPLah eCatalogue",
        "Wirabuana Computer",
      ),
    ),
  },
  {
    label: "Laporkan Gangguan (Form Auto-WA)",
    to: "/bantuan",
  },
]);

function submitHeroSearch() {
  const q = heroQuery.value.trim().toLowerCase();
  if (!q) {
    router.push("/layanan");
    return;
  }
  const matchedService = list("Layanan").find((s) =>
    (s.title + " " + s.text).toLowerCase().includes(q),
  );
  if (matchedService) {
    router.push({ path: "/layanan", query: { id: matchedService.id } });
    return;
  }
  if (/magang|pkl|prakerin|sekolah/.test(q)) {
    router.push("/magang");
    return;
  }
  if (/proyek|portofolio|unmul|adaro|kominfo/.test(q)) {
    router.push("/proyek");
    return;
  }
  if (/keluhan|bantuan|garansi|panduan/.test(q)) {
    router.push("/bantuan");
    return;
  }
  if (/produk|laptop|printer|server|po|siplah/.test(q)) {
    router.push({ path: "/layanan", hash: "#produk" });
    return;
  }
  router.push("/layanan");
}

const titles: Row = {
  "": "Beranda",
  tentang: "Tentang Kami",
  layanan: "Layanan",
  proyek: "Proyek Instalasi",
  magang: "Magang & PKL",
  "daftar-magang": "Daftar Magang & PKL",
  asisten: "Asisten Wirabuana",
  kemitraan: "Riwayat Kerja Sama",
  bantuan: "Bantuan",
  status: "Cek Status",
  keluhan: "Keluhan",
  saran: "Kritik dan Saran",
  servis: "Ajukan Servis",
  survei: "Minta Survei Jaringan",
  keranjang: "Daftar Permintaan",
  admin: "Dasbor admin",
  "admin/masuk": "Masuk admin",
};

const menus: Row = {
  History: ["magang", "kemitraan", "proyek"],
  Bantuan: ["asisten", "bantuan", "keluhan", "saran"],
};

const navKeys = [
  "",
  "tentang",
  "layanan",
  "History",
  "Bantuan",
  "daftar-magang",
];

const copyrightYear = new Intl.DateTimeFormat("id-ID", {
  year: "numeric",
  timeZone: "Asia/Makassar",
}).format(new Date());

const phoneHref = computed(() => {
  const digits = String(p.value.phone || "").replace(/[^\d+]/g, "");
  return digits ? "tel:" + digits : "";
});

const cartCount = computed(() =>
  items.value.reduce((sum, item) => sum + item.qty, 0),
);

const contacts = computed(() => {
  const { instagram, linkedin, address } = p.value;
  const ig = /^https:\/\/(www\.)?instagram\.com\/[\w.]+\/?$/i.test(
    instagram?.split("?")[0],
  );
  const li =
    /^https:\/\/(www\.|id\.)?linkedin\.com\/(company|in)\/[\w-]+\/?$/i.test(
      linkedin?.split("?")[0],
    );
  return [
    {
      icon: "ig",
      name: "Instagram Wirabuana",
      url: ig ? instagram : "https://www.instagram.com/wirabuanacomputer/",
    },
    {
      icon: "wa",
      name: "WhatsApp Wirabuana",
      url: whatsapp.value,
    },
    {
      icon: "maps",
      name: "Lokasi Wirabuana di Google Maps",
      url:
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(address || "Wirabuana Network Solution Balikpapan"),
    },
    {
      icon: "li",
      name: li ? "LinkedIn Wirabuana" : "Cari Wirabuana di LinkedIn",
      url: li
        ? linkedin
        : "https://www.linkedin.com/search/results/companies/?keywords=Wirabuana",
    },
  ];
});

const current = computed(() => find(route.query.id));
const hero = computed(() =>
  list("Foto").find((f) => f.hero && find(f.parent)?.kind === "Proyek"),
);
const featured = computed(() => list("Proyek").find((r) => r.featured));
const featuredPhoto = computed(() =>
  featured.value
    ? cover(featured.value) || orgCover(featured.value)
    : undefined,
);

const fieldGallery = [
  {
    src: cable,
    alt: "Penarikan dan terminasi kabel jaringan terstruktur oleh tim Wirabuana",
  },
  {
    src: laptop,
    alt: "Pemeriksaan dan perbaikan perangkat laptop dan komputer di workshop",
  },
  {
    src: camera,
    alt: "Instalasi kamera CCTV untuk keamanan sekolah dan perkantoran",
  },
  {
    src: unmulPhoto,
    alt: "Lokasi proyek infrastruktur pusat data Universitas Mulawarman Samarinda",
  },
];

const teamDivisions = [
  {
    photo: team1,
    name: "Divisi Komputer",
    role: "Servis laptop, PC & printer",
  },
  {
    photo: team2,
    name: "Divisi Jaringan",
    role: "LAN, Wi-Fi & server",
  },
  {
    photo: team3,
    name: "Divisi Keamanan",
    role: "CCTV & tata suara kelas",
  },
  {
    photo: team4,
    name: "Pembimbing PKL",
    role: "Prakerin SMK & pelatihan",
  },
];

const historyMilestones = [
  {
    year: "2019",
    title: "Awal layanan TI & program Prakerin SMK",
    text: "CV. Wirabuana Network Solution mulai melayani perbaikan perangkat komputer on-call dan on-site di Balikpapan sekaligus membuka pembimbingan Prakerin bagi siswa SMK Negeri dan Swasta.",
  },
  {
    year: "2022",
    title: "Ekspansi CCTV & tata suara sekolah",
    text: "Dipercaya menangani pemasangan CCTV dan Sound Class Management di SMPN 1, 6, 15, 19, 20 Balikpapan, SMAN 1 & 2 Balikpapan, SMKN 2 Balikpapan, SMKN 4 & SMAN 13 Samarinda.",
  },
  {
    year: "2023",
    title: "Data center, server & jaringan instansi",
    text: "Mengerjakan infrastruktur data center di Universitas Mulawarman, SMKN 1 Balikpapan, SMAN 6 Samarinda, RSUD Tenggarong, Kominfo Tenggarong dan Berau, serta jaringan di Adaro, PLN Balikpapan, dan Balai Karantina.",
  },
  {
    year: "2024 - Sekarang",
    title: "Managed Service 24/7, SIPLah & layanan terpadu",
    text: "Mengelola jaringan 100 kamar JK Kos Balikpapan, kolaborasi data center & cloud Kominfo Bontang, IP Camera 15 km Desa Karang Jinawi Sepaku, ujian digital 500-1000+ siswa, serta pengadaan sekolah via SIPLah eCatalogue.",
  },
];

const cultureItems = [
  "Good Heart",
  "Passion & Command",
  "Strong Will to Be Successful",
  "Open Mind to Embrace Change for Better",
  "Walk the Talk",
];

const coreValues = [
  "Integrity",
  "Mutual Respect",
  "Teamwork",
  "Communication",
  "Innovation",
  "Customer Satisfaction",
  "Quality",
  "Fairness",
];

const schoolNeeds = [
  "Komputer / Laptop",
  "Server & Data Center",
  "Jaringan Internet",
  "CCTV & Keamanan",
  "Speaker Kelas",
  "LCD Proyektor",
  "Printer & ATK",
  "Bel Sekolah",
  "Aplikasi Sekolah",
  "Instalasi Listrik",
  "AC & Perawatan AC",
  "Servis Komputer / Laptop",
];

const businessPartners = [
  "Grand Tjokro Hotel Balikpapan",
  "Swiss-Belhotel Balikpapan",
  "Mid Town Hotel Samarinda",
  "Plaza Balikpapan (Podomoro Group)",
  "Dexa Medica Balikpapan",
  "PT Noor Asni (PSI Drilling Services)",
  "AXA Financial",
  "Kantor Sekretariat DPR PPU",
  "Kantor Kementerian Agama PPU",
  "Kodam Mulawarman Balikpapan",
  "United Tractor Balikpapan",
  "Tupperware Cab. Balikpapan",
  "PT Jaya Manggala Balikpapan",
  "PT Pipit Mutiara Jaya Tarakan",
  "PT Nusantara Indah Banjarmasin",
  "Bank BTPN Area Kalimantan",
  "PT Intraco Penta Balikpapan",
  "RS Antonius Pontianak",
  "PT KJP Cisco Balikpapan",
];

const educationPartners = {
  Balikpapan: [
    "SMAN 2 Balikpapan",
    "SMAN 6 Balikpapan",
    "SMAN 7 Balikpapan",
    "SMKN 1 Balikpapan",
    "SMKN 2 Balikpapan",
    "SMKN 3 Balikpapan",
    "SMKN 4 Balikpapan",
    "SMKN 5 Balikpapan",
    "SMKN 6 Balikpapan",
    "SMA Patra Dharma Balikpapan",
    "SMK Kartika Balikpapan",
    "SMK Pangeran Antasari Balikpapan",
    "SMPN 1 Balikpapan",
    "SMPN 5 Balikpapan",
    "SMPN 6 Balikpapan",
    "SMPN 8 Balikpapan",
    "SMPN 17 Balikpapan",
    "SMPN 23 Balikpapan",
  ],
  Samarinda: [
    "SMAN 2 Samarinda",
    "SMAN 3 Samarinda",
    "SMAN 6 Samarinda",
    "SMAN 7 Samarinda",
    "SMAN 8 Samarinda",
    "SMAN 9 Samarinda",
    "SMAN 13 Samarinda",
    "SMKN 2 Samarinda",
    "SMKN 3 Samarinda",
    "SMKN 4 Samarinda",
    "SMKN 5 Samarinda",
    "SMKN 10 Samarinda",
  ],
  Tenggarong: ["SMAN 2 Tenggarong"],
};

const testimonials = [
  {
    name: "Andi Pratama",
    area: "Balikpapan Kota",
    quote:
      "Pelayanan Wirabuana Komputer sangat cepat dan profesional. Laptop saya langsung berfungsi normal kembali.",
  },
  {
    name: "Budi Santoso",
    area: "Sepinggan, Balikpapan Selatan",
    quote:
      "Jasa perbaikan CCTV dan alarm di rumah saya rapi dan sesuai harapan.",
  },
  {
    name: "Rizki Fauzan",
    area: "Damai, Balikpapan Kota",
    quote:
      "Layanan perbaikan jaringan internet untuk usaha saya sangat memuaskan. Timnya profesional dan komunikatif.",
  },
];

const orgChart = {
  director: {
    role: "Pimpinan / Direktur",
    unit: "CV. Wirabuana Network Solution",
    holder: "Pimpinan Operasional (Pak Hengky)",
  },
  divisions: [
    {
      role: "Kepala Unit Komputer",
      unit: "Wirabuana Computer",
      tasks: "Servis on-site laptop/PC/printer, pengadaan hardware & SIPLah",
    },
    {
      role: "Kepala Unit Jaringan",
      unit: "Wirabuana Network Solution",
      tasks:
        "Instalasi LAN/WAN, MikroTik, server data center, CCTV & Managed Service",
    },
    {
      role: "Administrasi & Pengadaan",
      unit: "Operasional & Penawaran PO",
      tasks: "Penawaran harga, dokumen PO/SIPLah, dan layanan pelanggan",
    },
    {
      role: "Koordinator Pelatihan & PKL",
      unit: "Training Center",
      tasks: "Pembimbingan Prakerin SMK, Kerja Praktik, dan workshop teknis",
    },
  ],
};

const employeeCards = [
  {
    photo: team1,
    name: "Tim Teknisi Perangkat",
    role: "Divisi Wirabuana Computer",
    focus:
      "Perbaikan laptop, komputer desktop, printer, dan perawatan berkala.",
  },
  {
    photo: team2,
    name: "Tim Spesialis Jaringan",
    role: "Divisi Wirabuana Network Solution",
    focus:
      "Perancangan LAN/WAN, konfigurasi router MikroTik, VLAN, dan server.",
  },
  {
    photo: team3,
    name: "Tim Instalasi Keamanan",
    role: "Divisi CCTV, PABX & Tata Suara",
    focus:
      "Pemasangan CCTV, IP Camera point-to-point, dan Sound Class sekolah.",
  },
  {
    photo: team4,
    name: "Tim Pembimbing Lapangan",
    role: "Divisi Pelatihan & Prakerin SMK",
    focus: "Pendampingan siswa PKL/magang dan dokumentasi kegiatan lapangan.",
  },
];

function readSavedReviews(): Array<{
  name: string;
  area: string;
  quote: string;
}> {
  try {
    const raw = JSON.parse(localStorage.getItem("wb_reviews") || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

const userReviews = ref(readSavedReviews());
const allReviews = computed(() => [...userReviews.value, ...testimonials]);
const reviewForm = ref({ name: "", area: "", quote: "" });
const reviewBusy = ref(false);

async function submitReview() {
  const { name, area, quote } = reviewForm.value;
  if (!name.trim() || !quote.trim()) {
    error.value = "Lengkapi nama dan ulasan Anda.";
    return;
  }
  reviewBusy.value = true;
  await api("submit", {
    type: "Saran",
    unit: units[2],
    name: name.trim(),
    contact: area.trim() || "Balikpapan",
    text: "[Ulasan Pelanggan] " + quote.trim(),
  });
  const entry = {
    name: name.trim(),
    area: area.trim() || "Balikpapan",
    quote: quote.trim(),
  };
  userReviews.value = [entry, ...userReviews.value];
  try {
    localStorage.setItem("wb_reviews", JSON.stringify(userReviews.value));
  } catch {}
  reviewForm.value = { name: "", area: "", quote: "" };
  notice.value = "Terima kasih, ulasan Anda sudah ditampilkan.";
  reviewBusy.value = false;
}

const featuredStories = [
  {
    photo: unmulPhoto,
    meta: "Samarinda · 2023",
    title: "Data center Universitas Mulawarman & Kominfo Kaltim",
    text: "Instalasi server, perangkat jaringan inti, dan solusi cloud di Unmul, RSUD Tenggarong, Kominfo Tenggarong, Berau, dan Bontang.",
    to: "/proyek",
  },
  {
    photo: network,
    meta: "Balikpapan · 2024",
    title: "Managed Service 100 kamar JK Kos & IP Camera Sepaku",
    text: "Pengelolaan jaringan Wi-Fi terkelola 24/7 serta pemasangan IP Camera point-to-point sejauh 15 km di Desa Karang Jinawi.",
    to: "/kemitraan",
  },
  {
    photo: monitorPhoto,
    meta: "Kaltim · 2022 - 2024",
    title: "Jaringan instansi & digitalisasi 30+ sekolah",
    text: "Implementasi jaringan di PLN, Balai Karantina, Adaro, serta CCTV, Sound Class, dan ujian digital 500-1000+ siswa.",
    to: "/kemitraan",
  },
];

const articles = computed(() => list("Berita"));

const serviceWaHref = (s: Row) =>
  buildWaUrl(whatsapp.value, serviceWaMessage(s.title, s.unit));

const productWaHref = (prod: Row) =>
  buildWaUrl(whatsapp.value, productRowToWa(prod));

const siplahWaHref = computed(() =>
  buildWaUrl(
    whatsapp.value,
    serviceWaMessage(
      "Pengadaan Barang & SIPLah eCatalogue",
      "Wirabuana Computer",
    ),
  ),
);

const products = computed(() => list("Produk"));

const slides = [
  { src: cable, label: "Pemasangan kabel", position: "64% 49%" },
  { src: laptop, label: "Servis komputer", position: "56% 53%" },
  { src: camera, label: "Instalasi CCTV", position: "50% 59%" },
];
const slide = ref(0);
let startX = 0;
let startY = 0;

function swipe(e: TouchEvent) {
  const touch = e.changedTouches[0];
  const dx = touch.clientX - startX;
  if (
    !hero.value &&
    Math.abs(dx) > 50 &&
    Math.abs(dx) > Math.abs(touch.clientY - startY) * 1.5
  ) {
    slide.value =
      (slide.value + (dx < 0 ? 1 : -1) + slides.length) % slides.length;
  }
}

watch(
  () => !path.value && !!p.value.title && !hero.value,
  (enabled, _, cleanup) => {
    if (!enabled) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    function schedule() {
      window.clearInterval(timer);
      if (!document.hidden && !motion.matches) {
        timer = window.setInterval(() => {
          slide.value = (slide.value + 1) % slides.length;
        }, 7000);
      }
    }
    schedule();
    document.addEventListener("visibilitychange", schedule);
    motion.addEventListener("change", schedule);
    cleanup(() => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", schedule);
      motion.removeEventListener("change", schedule);
    });
  },
  { immediate: true },
);

const paragraphs = (text?: string) =>
  text
    ?.trim()
    .split(/\n\s*\n/)
    .filter(Boolean) || [];

const guides = computed(() => {
  const term = helpQuery.value.trim().toLowerCase();
  return list("Panduan").filter(
    (g) =>
      !term || (g.title + " " + (g.text || "")).toLowerCase().includes(term),
  );
});

function addProduct(product: Row) {
  change(product.id, (cart.value[product.id] || 0) + 1);
  notice.value = product.title + " ditambahkan ke daftar permintaan.";
}

function close() {
  open.value = "";
  mobile.value = false;
}

watch(
  () => route.fullPath,
  async () => {
    close();
    error.value = notice.value = helpQuery.value = "";
    if (!admin.value) await refresh();
    document.title =
      (current.value?.title ||
        titles[path.value] ||
        "Halaman tidak ditemukan") + " | Wirabuana Balikpapan";
    await nextTick();
    if (
      path.value === "layanan" &&
      ["#komputer", "#jaringan", "#produk"].includes(route.hash)
    ) {
      document
        .getElementById(route.hash.slice(1))
        ?.scrollIntoView({ block: "start" });
    }
    if (path.value === "layanan" && route.query.id) {
      document.querySelector(".units details[open]")?.scrollIntoView({
        block: "center",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    }
  },
  { immediate: true },
);
</script>
<template>
  <div class="shell" @keydown.esc="close" @click="close">
    <div v-if="error || notice" :class="['toast', { bad: error }]" role="alert">
      <span>{{ error || notice }}</span>
      <button
        type="button"
        @click.stop="error = notice = ''"
        aria-label="Tutup pesan"
      >
        ×
      </button>
    </div>
    <Admin v-if="admin" />
    <template v-else-if="p.title">
      <header class="wb-header" @click.stop>
        <div class="wrap bar">
          <RouterLink class="brand brand-official" to="/" @click="close">
            <img
              :src="logo"
              width="1024"
              height="144"
              alt="CV. Wirabuana Network Solution"
              class="brand-wordmark-img"
            />
          </RouterLink>
          <nav :class="{ mobile }" aria-label="Utama">
            <div class="nav-center">
              <template v-for="key in navKeys" :key="key">
                <div
                  v-if="menus[key]"
                  class="dropdown"
                  @focusout="
                    !($event.currentTarget as HTMLElement).contains(
                      $event.relatedTarget as Node,
                    ) && (open = '')
                  "
                >
                  <button
                    type="button"
                    :aria-expanded="open === key"
                    @click="open = open === key ? '' : key"
                    :class="{ active: menus[key].includes(path) }"
                  >
                    {{ key }}
                    <span class="caret" aria-hidden="true"></span>
                  </button>
                  <div v-if="open === key" class="submenu">
                    <RouterLink
                      v-for="s in menus[key]"
                      :key="s"
                      :to="'/' + s"
                      @click="close"
                      >{{ titles[s] }}</RouterLink
                    >
                  </div>
                </div>
                <RouterLink v-else :to="'/' + key" @click="close">{{
                  key === "tentang"
                    ? "Tentang"
                    : key === "daftar-magang"
                      ? "Magang"
                      : titles[key]
                }}</RouterLink>
              </template>
              <RouterLink
                class="btn accent nav-cta"
                to="/asisten"
                @click="close"
                >Asisten</RouterLink
              >
            </div>
          </nav>
          <button
            type="button"
            class="toggle"
            aria-label="Menu utama"
            :aria-expanded="mobile"
            @click="mobile = !mobile"
          >
            {{ mobile ? "Tutup" : "Menu" }}
          </button>
        </div>
      </header>
      <main :key="path" class="public-page">
        <template v-if="!path">
          <section class="wb-portal-hero" aria-labelledby="hero-title">
            <div class="wrap wb-portal-hero-grid">
              <div class="wb-portal-hero-copy">
                <p class="wb-kicker">
                  CV. Wirabuana Network Solution · Balikpapan
                </p>
                <h1 id="hero-title">
                  Semua kebutuhan TI dan jaringan, dalam satu pintu.
                </h1>
                <p class="wb-portal-sub">
                  Servis komputer on-site, instalasi jaringan LAN/Wi-Fi, server
                  data center, CCTV, pengadaan SIPLah, hingga program Prakerin
                  SMK sejak 2019.
                </p>

                <form
                  class="wb-hero-search"
                  role="search"
                  @submit.prevent="submitHeroSearch"
                >
                  <input
                    v-model="heroQuery"
                    type="search"
                    placeholder='Cari layanan, mis. "servis laptop", "CCTV", "SIPLah"...'
                    aria-label="Cari layanan Wirabuana"
                  />
                  <button type="submit" class="btn accent">Cari</button>
                </form>

                <div class="wb-hero-chips" aria-label="Pencarian cepat">
                  <span>Sering dicari:</span>
                  <RouterLink
                    v-for="chip in heroQuickChips"
                    :key="chip.label"
                    :to="chip.to"
                    class="wb-hero-chip"
                    >{{ chip.label }}</RouterLink
                  >
                </div>
              </div>

              <div class="wb-portal-hero-card">
                <div class="wb-hero-card-media">
                  <img
                    v-if="hero"
                    :src="'/foto/' + hero.id"
                    :alt="hero.title"
                    width="640"
                    height="400"
                    fetchpriority="high"
                  />
                  <img
                    v-else
                    :src="slides[slide].src"
                    :alt="slides[slide].label"
                    width="640"
                    height="400"
                    fetchpriority="high"
                  />
                </div>
                <div class="wb-hero-card-body">
                  <div class="wb-hero-card-top">
                    <strong>{{ slides[slide].label }}</strong>
                    <span class="wb-status-pill">On-site Balikpapan</span>
                  </div>
                  <p>
                    Strat 2, RT 16 No. 28, Gunung Samarinda ·
                    {{ p.hours || "Senin - Minggu, 09.00 - 21.00 WITA" }}
                  </p>
                  <div
                    class="wb-hero-card-dots"
                    role="tablist"
                    aria-label="Foto dokumentasi"
                  >
                    <button
                      v-for="(item, i) in slides"
                      :key="item.label"
                      type="button"
                      role="tab"
                      :aria-selected="i === slide"
                      :class="['wb-slide-dot', { active: i === slide }]"
                      @click="slide = i"
                    >
                      {{ item.label }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section class="wrap wb-doors-wrap" aria-label="Unit usaha Wirabuana">
            <div class="wb-doors-grid">
              <RouterLink
                v-for="door in unitDoors"
                :key="door.code"
                :to="door.to"
                class="wb-door-card"
              >
                <div class="wb-door-top">
                  <span class="wb-door-badge">{{ door.code }}</span>
                  <span class="wb-door-num" aria-hidden="true">{{
                    door.num
                  }}</span>
                </div>
                <div class="wb-door-body">
                  <small>{{ door.category }}</small>
                  <h2>{{ door.title }}</h2>
                  <p>{{ door.desc }}</p>
                  <ul class="wb-door-tags">
                    <li v-for="t in door.tags" :key="t">{{ t }}</li>
                  </ul>
                </div>
                <div class="wb-door-foot">
                  <strong>{{ door.meta }}</strong>
                  <span class="wb-door-go" aria-hidden="true">→</span>
                </div>
              </RouterLink>
            </div>
          </section>

          <div class="wrap wb-home-flow">
            <section
              class="wb-band wb-stepper-band"
              aria-labelledby="home-flow-title"
            >
              <div class="spread wb-band-head">
                <div>
                  <p class="wb-section-kicker">Alur layanan</p>
                  <h2 id="home-flow-title">
                    Empat langkah, dari pilih layanan sampai serah terima.
                  </h2>
                </div>
                <RouterLink class="wb-inline-link" to="/layanan"
                  >Lihat alur PO, servis &amp; survei lengkap</RouterLink
                >
              </div>
              <ol class="wb-h-stepper">
                <li
                  v-for="(step, idx) in homeFlowSteps"
                  :key="step.num"
                  class="wb-h-step"
                >
                  <div class="wb-h-step-head">
                    <span class="wb-h-step-num">{{ step.num }}</span>
                    <span
                      v-if="idx < homeFlowSteps.length - 1"
                      class="wb-h-step-line"
                      aria-hidden="true"
                    ></span>
                  </div>
                  <h3>{{ step.title }}</h3>
                  <p>{{ step.desc }}</p>
                </li>
              </ol>
            </section>

            <section
              class="wb-band wb-quick-band"
              aria-labelledby="quick-access-title"
            >
              <p class="wb-section-kicker">Akses cepat</p>
              <h2 id="quick-access-title">Informasi yang sering dibutuhkan.</h2>
              <div class="wb-quick-grid">
                <RouterLink to="/asisten" class="wb-quick-card dark">
                  <span class="wb-quick-tag">Asisten Virtual</span>
                  <h3>Tanya Asisten Wirabuana</h3>
                  <p>
                    Konsultasi cepat seputar layanan servis, jaringan, cara PO,
                    SIPLah, dan syarat PKL 24 jam.
                  </p>
                  <span class="wb-quick-cta">Buka Asisten</span>
                </RouterLink>
                <RouterLink to="/proyek" class="wb-quick-card">
                  <h3>Portofolio Proyek</h3>
                  <p>
                    Data center Unmul, Kominfo Kaltim, PLN, Balai Karantina,
                    Adaro, hingga IP Camera 15 km.
                  </p>
                  <span class="wb-quick-link">Lihat proyek</span>
                </RouterLink>
                <RouterLink to="/magang" class="wb-quick-card">
                  <h3>Arsip Magang &amp; PKL</h3>
                  <p>
                    Dokumentasi Prakerin SMK berdasarkan sekolah, angkatan, dan
                    album kegiatan sejak 2019.
                  </p>
                  <span class="wb-quick-link">Buka arsip PKL</span>
                </RouterLink>
                <RouterLink to="/bantuan" class="wb-quick-card">
                  <h3>Pusat Bantuan Auto-WA</h3>
                  <p>
                    Laporkan gangguan jaringan, perangkat, atau CCTV dengan
                    format pesan WhatsApp siap kirim.
                  </p>
                  <span class="wb-quick-link">Laporkan kendala</span>
                </RouterLink>
              </div>
            </section>

            <section
              class="wb-band wb-metrics-strip-band"
              aria-labelledby="strip-title"
            >
              <div class="wb-metrics-card">
                <div class="spread wb-metrics-top">
                  <div>
                    <h2 id="strip-title">
                      Rekam jejak CV. Wirabuana Network Solution
                    </h2>
                    <p>
                      Pengalaman layanan TI di Balikpapan, Samarinda,
                      Tenggarong, hingga Kalimantan Selatan.
                    </p>
                  </div>
                  <RouterLink class="btn plain" to="/tentang"
                    >Profil &amp; daftar mitra</RouterLink
                  >
                </div>
                <div class="wb-metrics-row">
                  <div class="wb-metric-cell">
                    <small>Prakerin SMK sejak</small>
                    <strong class="tabular">2019</strong>
                  </div>
                  <div class="wb-metric-cell">
                    <small>Sekolah &amp; instansi mitra</small>
                    <strong class="tabular">30+</strong>
                  </div>
                  <div class="wb-metric-cell">
                    <small>Kamar Managed Service</small>
                    <strong class="tabular">100</strong>
                  </div>
                  <div class="wb-metric-cell">
                    <small>Layanan teknis utama</small>
                    <strong class="tabular">{{
                      list("Layanan").length || 10
                    }}</strong>
                  </div>
                </div>
              </div>
            </section>

            <section class="wb-band wb-gallery" aria-labelledby="gallery-title">
              <div class="spread wb-band-head">
                <div>
                  <p class="wb-section-kicker">Dokumentasi</p>
                  <h2 id="gallery-title">Dokumentasi pekerjaan</h2>
                </div>
                <RouterLink class="wb-inline-link" to="/proyek"
                  >Lihat semua proyek</RouterLink
                >
              </div>
              <div class="wb-gallery-grid">
                <figure
                  v-for="img in fieldGallery"
                  :key="img.src"
                  class="wb-gallery-item"
                >
                  <img
                    :src="img.src"
                    :alt="img.alt"
                    width="480"
                    height="320"
                    loading="lazy"
                  />
                  <figcaption>{{ img.alt }}</figcaption>
                </figure>
              </div>
            </section>

            <LogoMeaning class="wb-band" />

            <section
              class="wb-band wb-testimonials"
              aria-labelledby="testimonials-title"
            >
              <div class="spread wb-band-head">
                <div>
                  <p class="wb-section-kicker">Ulasan klien</p>
                  <h2 id="testimonials-title">Testimoni pelanggan</h2>
                </div>
                <RouterLink class="wb-inline-link" to="/bantuan#ulasan"
                  >Tulis ulasan</RouterLink
                >
              </div>
              <div class="wb-testimonials-grid">
                <blockquote
                  v-for="item in allReviews.slice(0, 3)"
                  :key="item.name + item.quote"
                  class="wb-testimonial-card"
                >
                  <p>"{{ item.quote }}"</p>
                  <footer>
                    <strong>{{ item.name }}</strong>
                    <small>{{ item.area }}</small>
                  </footer>
                </blockquote>
              </div>
            </section>

            <section
              class="wb-band wb-help-split"
              aria-labelledby="split-help-title"
            >
              <div class="wb-help-split-media">
                <img
                  :src="configPhoto"
                  alt="Konfigurasi perangkat jaringan oleh tim CV. Wirabuana Network Solution"
                  width="640"
                  height="420"
                  loading="lazy"
                />
                <div class="wb-help-split-caption">
                  <strong>Motto: Let's Make IT Easy</strong>
                  <span
                    >Strat 2, RT 16 No. 28, Gunung Samarinda, Balikpapan
                    Utara</span
                  >
                </div>
              </div>
              <div class="wb-help-split-panel">
                <h2 id="split-help-title">Butuh bantuan atau penawaran?</h2>
                <p>
                  Pilih jalur WhatsApp di bawah. Teks pesan awal otomatis terisi
                  sesuai kebutuhan Anda agar langsung dibalas tim teknis.
                </p>
                <div class="wb-channel-list">
                  <template v-for="ch in quickHelpChannels" :key="ch.label">
                    <a
                      v-if="ch.href"
                      class="wb-channel-btn"
                      :href="ch.href"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span>{{ ch.label }}</span>
                      <span aria-hidden="true">→</span>
                    </a>
                    <RouterLink
                      v-else-if="ch.to"
                      class="wb-channel-btn"
                      :to="ch.to"
                    >
                      <span>{{ ch.label }}</span>
                      <span aria-hidden="true">→</span>
                    </RouterLink>
                  </template>
                </div>
              </div>
            </section>
          </div>
        </template>
        <div v-if="path" class="wrap body">
          <div class="crumb">
            <RouterLink to="/">Beranda</RouterLink>
            <span aria-hidden="true">/</span>
            <span>{{ titles[path] || "Tidak ditemukan" }}</span>
          </div>
          <div v-if="path !== 'tentang'" class="spread page-head">
            <h1>{{ titles[path] || "Halaman tidak ditemukan" }}</h1>
            <RouterLink
              v-if="path === 'layanan' && cartCount"
              class="btn pill primary"
              to="/keranjang"
              >Daftar permintaan ({{ cartCount }})</RouterLink
            >
          </div>
          <template v-if="path === 'layanan'">
            <ProcessFlow mode="layanan" />
            <div class="units">
              <section
                v-for="(unit, n) in units.slice(0, 2)"
                :key="unit"
                :id="n ? 'jaringan' : 'komputer'"
              >
                <div class="unitname">
                  <img
                    v-if="cover(list('Identitas')[n])"
                    :src="'/foto/' + cover(list('Identitas')[n])?.id"
                    :alt="unit"
                  />
                  <template v-else>
                    <svg
                      viewBox="0 0 36 36"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path
                        v-if="!n"
                        d="M4 5H32V24H4ZM18 24V31M10 31H26M4 19H32"
                      />
                      <path
                        v-else
                        d="M13 3H23V12H13ZM2 24H12V33H2ZM24 24H34V33H24ZM18 12V18M7 24V18H29V24"
                      />
                    </svg>
                    <h2>{{ unit }}</h2>
                  </template>
                </div>
                <details
                  v-for="s in list('Layanan').filter((r) => r.unit === unit)"
                  :key="s.id"
                  :open="s.id === route.query.id"
                >
                  <summary>{{ s.title }}</summary>
                  <p>{{ s.text }}</p>
                  <p v-if="s.steps">{{ s.steps }}</p>
                  <p v-if="s.location" class="meta-line">{{ s.location }}</p>
                  <div class="actions">
                    <a
                      class="btn accent"
                      :href="serviceWaHref(s)"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Pesan via WhatsApp
                    </a>
                    <RouterLink
                      class="btn plain"
                      :to="(n ? '/survei' : '/servis') + '?id=' + s.id"
                      >{{
                        n ? "Isi detail survei" : "Isi detail servis"
                      }}</RouterLink
                    >
                  </div>
                </details>
              </section>
            </div>
            <section
              v-if="products.length"
              id="produk"
              class="section-block bordered product-section"
            >
              <div class="spread heading">
                <div>
                  <h2>Pengadaan perangkat</h2>
                  <p class="section-sub">
                    Klik pesan langsung ke WhatsApp untuk satu perangkat, atau
                    tambahkan beberapa perangkat ke daftar permintaan PO.
                  </p>
                </div>
                <RouterLink v-if="cartCount" class="btn" to="/keranjang"
                  >Lihat daftar ({{ cartCount }})</RouterLink
                >
              </div>
              <div class="product-grid">
                <div
                  v-for="prod in products"
                  :key="prod.id"
                  class="product-card"
                >
                  <img
                    v-if="cover(prod)"
                    :src="'/mini/' + cover(prod)?.id"
                    :alt="cover(prod)?.title || prod.title"
                  />
                  <div class="product-body">
                    <small>{{
                      prod.category || prod.unit || "Perangkat"
                    }}</small>
                    <h3>{{ prod.title }}</h3>
                    <p v-if="prod.text">{{ prod.text }}</p>
                    <div class="product-foot">
                      <strong>{{ money(prod.price) }}</strong>
                      <small>{{
                        prod.stock || "Konfirmasi ketersediaan"
                      }}</small>
                    </div>
                    <div class="actions">
                      <a
                        class="btn accent small-btn"
                        :href="productWaHref(prod)"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Pesan via WA
                      </a>
                      <button
                        type="button"
                        class="btn plain small-btn"
                        :disabled="prod.stock === 'Habis'"
                        @click="addProduct(prod)"
                      >
                        {{
                          prod.stock === "Habis"
                            ? "Stok habis"
                            : cart[prod.id]
                              ? "Daftar (" + cart[prod.id] + ")"
                              : "+ Daftar PO"
                        }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
            <section class="section-block bordered wb-siplah-box">
              <div class="spread heading">
                <div>
                  <h2>Pengadaan kebutuhan sekolah (SIPLah eCatalogue)</h2>
                  <p class="section-sub">
                    Kami melayani pengadaan barang dan jasa sekolah melalui
                    SIPLah eCatalogue maupun penawaran resmi instansi.
                  </p>
                </div>
                <a
                  class="btn accent"
                  :href="siplahWaHref"
                  target="_blank"
                  rel="noopener noreferrer"
                  >Konsultasi SIPLah via WA</a
                >
              </div>
              <ul class="wb-chip-list">
                <li v-for="item in schoolNeeds" :key="item">{{ item }}</li>
              </ul>
            </section>
          </template>
          <article v-else-if="path === 'tentang'" class="about">
            <section class="about-lead">
              <div>
                <h1>Tentang Wirabuana</h1>
                <p v-for="line in paragraphs(p.text)" :key="line">{{ line }}</p>
              </div>
              <div class="about-image">
                <img :src="cable" alt="Penyambungan kabel di panel jaringan" />
                <div class="logo-badge">
                  <img :src="logo" alt="Wirabuana Network Solution" />
                </div>
              </div>
            </section>
            <section class="story">
              <div class="story-intro">
                <h2>Sejarah &amp; perjalanan Wirabuana</h2>
                <p v-for="line in paragraphs(p.history)" :key="line">
                  {{ line }}
                </p>
                <div class="actions">
                  <RouterLink class="section-link" to="/magang"
                    >Arsip magang &amp; PKL</RouterLink
                  >
                  <RouterLink class="section-link" to="/proyek"
                    >Portofolio proyek</RouterLink
                  >
                </div>
              </div>
              <ol class="history-timeline">
                <li
                  v-for="item in historyMilestones"
                  :key="item.year"
                  class="history-step"
                >
                  <span class="history-year tabular">{{ item.year }}</span>
                  <div>
                    <h3>{{ item.title }}</h3>
                    <p>{{ item.text }}</p>
                  </div>
                </li>
              </ol>
            </section>
            <div class="purpose">
              <section>
                <div class="purpose-head">
                  <svg viewBox="0 0 32 32" aria-hidden="true">
                    <circle cx="16" cy="16" r="13" />
                    <path d="m22 10-4 8-8 4 4-8z" />
                  </svg>
                  <h2>Visi</h2>
                </div>
                <p v-for="line in paragraphs(p.vision)" :key="line">
                  {{ line }}
                </p>
              </section>
              <section>
                <div class="purpose-head">
                  <svg viewBox="0 0 32 32" aria-hidden="true">
                    <path d="M6 29V5c7-6 13 5 21 0v14c-8 5-14-6-21 0" />
                  </svg>
                  <h2>Misi</h2>
                </div>
                <p v-for="line in paragraphs(p.mission)" :key="line">
                  {{ line }}
                </p>
              </section>
            </div>
            <LogoMeaning class="section-block bordered" />
            <section
              id="struktur"
              class="section-block bordered wb-org-section"
              aria-labelledby="org-title"
            >
              <p class="wb-section-kicker">Organisasi</p>
              <h2 id="org-title">Struktur organisasi perusahaan</h2>
              <p class="section-sub">
                Pembagian koordinasi operasional di CV. Wirabuana Network
                Solution Balikpapan.
              </p>
              <div class="wb-org-chart">
                <div class="wb-org-root">
                  <span class="wb-org-tag">{{ orgChart.director.unit }}</span>
                  <h3>{{ orgChart.director.role }}</h3>
                  <small>{{ orgChart.director.holder }}</small>
                </div>
                <div class="wb-org-trunk" aria-hidden="true"></div>
                <div class="wb-org-branches">
                  <div
                    v-for="div in orgChart.divisions"
                    :key="div.role"
                    class="wb-org-node"
                  >
                    <small>{{ div.unit }}</small>
                    <h3>{{ div.role }}</h3>
                    <p>{{ div.tasks }}</p>
                  </div>
                </div>
              </div>
            </section>
            <section
              id="tim"
              class="section-block bordered wb-staff-section"
              aria-labelledby="staff-title"
            >
              <p class="wb-section-kicker">Sumber daya manusia</p>
              <h2 id="staff-title">Profil tim &amp; dokumentasi karyawan</h2>
              <p class="section-sub">
                Divisi teknis dan pendamping lapangan yang menangani layanan
                harian Wirabuana.
              </p>
              <div class="wb-staff-grid">
                <article
                  v-for="emp in employeeCards"
                  :key="emp.name"
                  class="wb-staff-card"
                >
                  <div class="wb-staff-photo">
                    <img
                      :src="emp.photo"
                      :alt="emp.name"
                      width="320"
                      height="240"
                      loading="lazy"
                    />
                  </div>
                  <div class="wb-staff-body">
                    <small>{{ emp.role }}</small>
                    <h3>{{ emp.name }}</h3>
                    <p>{{ emp.focus }}</p>
                  </div>
                </article>
              </div>
            </section>
            <section class="section-block bordered wb-values-section">
              <div class="two">
                <div>
                  <h2>Budaya kerja</h2>
                  <ul class="wb-plain-list">
                    <li v-for="c in cultureItems" :key="c">{{ c }}</li>
                  </ul>
                </div>
                <div>
                  <h2>Nilai inti bisnis</h2>
                  <ul class="wb-chip-list">
                    <li v-for="v in coreValues" :key="v">{{ v }}</li>
                  </ul>
                </div>
              </div>
            </section>
            <section class="section-block bordered wb-partners-dir">
              <h2>Mitra bisnis &amp; instansi</h2>
              <p class="section-sub">
                Sebagian perusahaan, hotel, rumah sakit, dan instansi yang
                mempercayakan layanan TI kepada CV. Wirabuana Network Solution.
              </p>
              <ul class="wb-chip-list">
                <li v-for="bp in businessPartners" :key="bp">{{ bp }}</li>
              </ul>
              <h2 class="wb-sub-mt">Mitra pendidikan</h2>
              <div class="wb-edu-grid">
                <div
                  v-for="(schools, city) in educationPartners"
                  :key="city"
                  class="wb-edu-col"
                >
                  <h3>{{ city }}</h3>
                  <ul class="wb-plain-list">
                    <li v-for="sc in schools" :key="sc">{{ sc }}</li>
                  </ul>
                </div>
              </div>
            </section>
            <section class="section-block bordered wb-contact-card">
              <h2>Lokasi &amp; jam operasional</h2>
              <p>
                {{
                  p.address ||
                  "Strat 2, RT 16 No. 28, Kel. Gunung Samarinda, Balikpapan Utara"
                }}
              </p>
              <p>
                Jam buka:
                <strong>{{
                  p.hours || "Senin - Minggu, 09.00 - 21.00 WITA"
                }}</strong>
              </p>
              <div class="actions">
                <a
                  class="btn accent"
                  :href="whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  >Hubungi WhatsApp</a
                >
                <a
                  class="btn plain"
                  :href="contacts[2].url"
                  target="_blank"
                  rel="noopener noreferrer"
                  >Buka di Google Maps</a
                >
              </div>
            </section>
            <section class="business">
              <h2>Unit usaha</h2>
              <div class="business-grid">
                <RouterLink
                  v-for="(unit, n) in units.slice(0, 2)"
                  :key="unit"
                  :to="{
                    path: '/layanan',
                    hash: n ? '#jaringan' : '#komputer',
                  }"
                >
                  <img :src="n ? network : laptop" alt="" loading="lazy" />
                  <div>
                    <img
                      class="unit-logo"
                      v-if="cover(list('Identitas')[n])"
                      :src="'/foto/' + cover(list('Identitas')[n])?.id"
                      :alt="unit"
                    />
                    <h3 v-else>{{ unit }}</h3>
                    <p>
                      {{
                        n
                          ? "Perancangan dan pemasangan jaringan LAN, Wi-Fi, server, dan CCTV sesuai kondisi bangunan Anda."
                          : "Pengadaan komputer, perbaikan laptop dan printer, serta perawatan perangkat."
                      }}
                    </p>
                    <span>Lihat layanan {{ n ? "jaringan" : "komputer" }}</span>
                  </div>
                </RouterLink>
              </div>
            </section>
          </article>
          <Archive v-else-if="path === 'magang'" />
          <Assistant v-else-if="path === 'asisten'" />
          <WorkArchive
            v-else-if="path === 'proyek' || path === 'kemitraan'"
            :kind="path === 'proyek' ? 'Proyek' : 'Kemitraan'"
          />
          <template v-else-if="path === 'bantuan'">
            <ProcessFlow mode="bantuan" />
            <HelpComplaint />
            <section
              id="ulasan"
              class="section-block bordered wb-reviews-section"
              aria-labelledby="reviews-heading"
            >
              <p class="wb-section-kicker">Ulasan pelanggan</p>
              <h2 id="reviews-heading">Ulasan &amp; testimoni layanan</h2>
              <p class="section-sub">
                Bagikan pengalaman Anda menggunakan layanan servis, instalasi
                jaringan, CCTV, atau pengadaan di CV. Wirabuana Network
                Solution.
              </p>
              <div class="wb-reviews-layout">
                <form class="wb-review-form" @submit.prevent="submitReview">
                  <h3>Tulis ulasan Anda</h3>
                  <label
                    >Nama
                    <input
                      v-model.trim="reviewForm.name"
                      type="text"
                      required
                      placeholder="Nama Anda"
                      autocomplete="name"
                    />
                  </label>
                  <label
                    >Area / Instansi
                    <input
                      v-model.trim="reviewForm.area"
                      type="text"
                      placeholder="Contoh: Balikpapan Utara / SMKN 1"
                    />
                  </label>
                  <label
                    >Ulasan layanan
                    <textarea
                      v-model.trim="reviewForm.quote"
                      rows="3"
                      required
                      placeholder="Ceritakan pengalaman Anda menggunakan layanan Wirabuana..."
                    ></textarea>
                  </label>
                  <button
                    type="submit"
                    class="btn accent"
                    :disabled="reviewBusy"
                  >
                    Kirim ulasan
                  </button>
                </form>

                <div class="wb-reviews-list">
                  <blockquote
                    v-for="item in allReviews"
                    :key="item.name + item.quote"
                    class="wb-testimonial-card"
                  >
                    <p>"{{ item.quote }}"</p>
                    <footer>
                      <strong>{{ item.name }}</strong>
                      <small>{{ item.area }}</small>
                    </footer>
                  </blockquote>
                </div>
              </div>
            </section>
            <div class="section-block bordered">
              <h2>Panduan &amp; pertanyaan umum</h2>
              <p class="section-sub">
                Cari panduan pemesanan PO, layanan on-site, SIPLah, garansi, dan
                privasi.
              </p>
              <div class="actions help-actions">
                <RouterLink class="btn" to="/asisten">Tanya Asisten</RouterLink>
                <RouterLink class="btn plain" to="/saran"
                  >Kritik dan saran</RouterLink
                >
                <a
                  class="btn plain"
                  :href="whatsapp"
                  target="_blank"
                  rel="noopener noreferrer"
                  >Hubungi WhatsApp</a
                >
              </div>
              <div class="filters single">
                <input
                  type="search"
                  v-model="helpQuery"
                  placeholder="Cari panduan (misalnya: garansi, SIPLah, servis, PO)"
                  aria-label="Cari panduan"
                />
              </div>
              <p v-if="!guides.length" class="empty-note">
                Tidak ada panduan yang cocok dengan pencarian "{{ helpQuery }}".
              </p>
              <details
                v-for="g in guides"
                :key="g.id"
                :open="
                  g === current || (!!helpQuery.trim() && guides.length <= 2)
                "
              >
                <summary>{{ g.title }}</summary>
                <p>{{ g.text }}</p>
              </details>
            </div>
          </template>
          <Form
            v-else-if="
              [
                'servis',
                'survei',
                'daftar-magang',
                'keluhan',
                'saran',
                'status',
                'keranjang',
              ].includes(path)
            "
            :key="route.fullPath"
            :path="path"
          />
          <RouterLink v-else-if="!titles[path]" to="/"
            >Kembali ke beranda</RouterLink
          >
          <PhotoCredits
            v-if="
              ['magang', 'kemitraan', 'proyek'].includes(path) &&
              !route.query.org &&
              !route.query.school &&
              !route.query.id
            "
          />
        </div>
      </main>
      <footer class="wb-footer" aria-label="Wirabuana">
        <div class="wrap">
          <div class="wb-footer-grid">
            <div class="wb-footer-brand">
              <RouterLink class="brand brand-official" to="/">
                <img
                  :src="logo"
                  width="1024"
                  height="144"
                  alt="CV. Wirabuana Network Solution"
                  class="brand-wordmark-img"
                />
              </RouterLink>
              <address class="wb-footer-address">
                <span v-if="p.address">{{ p.address }}</span>
                <span>{{
                  p.hours || "Senin - Minggu, 09.00 - 21.00 WITA"
                }}</span>
                <a v-if="p.phone && phoneHref" :href="phoneHref">{{
                  p.phone
                }}</a>
                <a v-if="p.email" :href="'mailto:' + p.email">{{ p.email }}</a>
              </address>
            </div>
            <div class="wb-footer-col">
              <strong>Layanan</strong>
              <ul>
                <li><RouterLink to="/layanan">Semua layanan</RouterLink></li>
                <li><RouterLink to="/servis">Ajukan servis</RouterLink></li>
                <li><RouterLink to="/survei">Survei jaringan</RouterLink></li>
                <li>
                  <RouterLink to="/layanan#produk"
                    >Pengadaan perangkat</RouterLink
                  >
                </li>
              </ul>
            </div>
            <div class="wb-footer-col">
              <strong>Program &amp; Arsip</strong>
              <ul>
                <li>
                  <RouterLink to="/daftar-magang"
                    >Daftar Magang &amp; PKL</RouterLink
                  >
                </li>
                <li><RouterLink to="/magang">Arsip Magang</RouterLink></li>
                <li>
                  <RouterLink to="/kemitraan">Riwayat Kerja Sama</RouterLink>
                </li>
                <li><RouterLink to="/proyek">Proyek Instalasi</RouterLink></li>
              </ul>
            </div>
            <div class="wb-footer-col">
              <strong>Kontak &amp; Bantuan</strong>
              <ul>
                <li>
                  <RouterLink to="/tentang">Tentang &amp; Logo</RouterLink>
                </li>
                <li>
                  <RouterLink to="/asisten">Asisten Wirabuana</RouterLink>
                </li>
                <li>
                  <RouterLink to="/bantuan">Panduan &amp; Privasi</RouterLink>
                </li>
                <li><RouterLink to="/keluhan">Ajukan Keluhan</RouterLink></li>
              </ul>
            </div>
          </div>
          <div class="wb-footer-base">
            <small
              >© {{ copyrightYear }} {{ p.title }} Balikpapan. Hak cipta
              dilindungi.</small
            >
            <div class="wb-footer-social">
              <a
                v-for="contact in contacts"
                :key="contact.name"
                :href="contact.url"
                target="_blank"
                rel="noopener noreferrer"
                >{{
                  contact.icon === "ig"
                    ? "Instagram"
                    : contact.icon === "wa"
                      ? "WhatsApp"
                      : contact.icon === "maps"
                        ? "Lokasi"
                        : "LinkedIn"
                }}</a
              >
              <RouterLink to="/admin/masuk">Admin</RouterLink>
            </div>
          </div>
        </div>
      </footer>
    </template>
  </div>
</template>
