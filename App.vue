<script setup lang="ts">
import { ref, computed, watch, nextTick } from "vue";
import { useRoute } from "vue-router";
import {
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
import ChatWidget from "./ChatWidget.vue";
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
const path = computed(() => route.path.slice(1));
const admin = computed(() => path.value.startsWith("admin"));
const open = ref("");
const mobile = ref(false);
const helpQuery = ref("");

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
          <RouterLink class="brand" to="/" @click="close">
            <img
              :src="mark"
              width="225"
              height="144"
              alt="Logo Wirabuana"
              class="brand-mark-img"
            />
            <span>Wirabuana</span>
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
                      ? "Apply"
                      : titles[key]
                }}</RouterLink>
              </template>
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
          <section
            class="wb-hero"
            @touchstart.passive="
              startX = $event.touches[0].clientX;
              startY = $event.touches[0].clientY;
            "
            @touchend.passive="swipe"
          >
            <div class="wb-hero-media">
              <img
                v-if="hero"
                :src="'/foto/' + hero.id"
                :alt="hero.title"
                :style="{ objectPosition: hero.x + '% ' + hero.y + '%' }"
              />
              <template v-else>
                <img
                  v-for="(item, i) in slides"
                  :key="item.src"
                  :src="item.src"
                  :alt="item.label"
                  :fetchpriority="i === 0 ? 'high' : 'low'"
                  :class="{ visible: i === slide }"
                  :style="{ objectPosition: item.position }"
                />
              </template>
            </div>

            <div class="wb-hero-cutout">
              <div class="wb-hero-inner">
                <h1>Dukungan TI dan<br />jaringan di Balikpapan</h1>
                <div class="wb-hero-right">
                  <p>
                    Servis komputer on-site, jaringan LAN/Wi-Fi, server, dan
                    CCTV untuk rumah, sekolah, serta kantor.
                  </p>
                  <div class="actions">
                    <RouterLink class="btn pill accent" to="/layanan"
                      >Jelajahi layanan</RouterLink
                    >
                    <RouterLink class="btn pill outline" to="/survei"
                      >Survei jaringan</RouterLink
                    >
                  </div>
                  <div class="wb-trust">
                    <div class="wb-trust-avatars" aria-hidden="true">
                      <img :src="team1" alt="" />
                      <img :src="team2" alt="" />
                      <img :src="team4" alt="" />
                    </div>
                    <span
                      >Dipercaya 10+ sekolah, instansi, dan bisnis sejak
                      2019</span
                    >
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div class="wrap wb-home-flow">
            <section
              class="wb-band wb-about"
              aria-labelledby="home-about-title"
            >
              <h2 id="home-about-title">
                Solusi TI lokal berstandar profesional
              </h2>
              <div class="wb-about-copy">
                <p>
                  Wirabuana hadir di Balikpapan sebagai penyedia layanan
                  teknologi informasi untuk kebutuhan rumah, sekolah, dan
                  bisnis. Melalui layanan on-site maupun workshop, teknisi kami
                  membantu perbaikan laptop dan komputer, pengadaan perangkat,
                  hingga pengelolaan jaringan LAN, Wi-Fi, server, dan CCTV.
                </p>
                <p>
                  Sejak 2019, Wirabuana juga aktif membimbing siswa SMK melalui
                  program Praktik Kerja Industri (Prakerin) serta mengerjakan
                  proyek infrastruktur untuk Universitas Mulawarman, SMKN 1
                  Balikpapan, PLN, Balai Karantina, Adaro, JK Kos, dan berbagai
                  sekolah di Kalimantan Timur.
                </p>
              </div>
            </section>

            <MetricsChart class="wb-band" />

            <section class="wb-band wb-gallery" aria-labelledby="gallery-title">
              <h2 id="gallery-title">Dokumentasi pekerjaan</h2>
              <div class="wb-gallery-grid">
                <div
                  v-for="img in fieldGallery"
                  :key="img.src"
                  class="wb-gallery-item"
                >
                  <img :src="img.src" :alt="img.alt" loading="lazy" />
                </div>
              </div>
            </section>

            <LogoMeaning class="wb-band" />

            <section class="wb-band wb-team" aria-labelledby="team-title">
              <div class="wb-center-head">
                <h2 id="team-title">Tim di balik layanan</h2>
                <p>
                  Teknisi perangkat keras, spesialis jaringan, instalator CCTV,
                  dan pembimbing magang yang bekerja langsung di lapangan.
                </p>
              </div>
              <div class="wb-team-grid">
                <div
                  v-for="member in teamDivisions"
                  :key="member.name"
                  class="wb-team-card"
                >
                  <img
                    :src="member.photo"
                    :alt="member.name"
                    width="120"
                    height="120"
                  />
                  <strong>{{ member.name }}</strong>
                  <small>{{ member.role }}</small>
                </div>
              </div>
            </section>

            <section class="wb-band wb-stories" aria-labelledby="stories-title">
              <div class="spread wb-stories-head">
                <h2 id="stories-title">Proyek &amp; kerja sama</h2>
                <RouterLink class="wb-inline-link" to="/kemitraan"
                  >Lihat semua</RouterLink
                >
              </div>
              <div class="wb-stories-grid">
                <RouterLink
                  v-for="item in featuredStories"
                  :key="item.title"
                  :to="item.to"
                  class="wb-story-card"
                >
                  <div class="wb-story-photo">
                    <img :src="item.photo" :alt="item.title" />
                  </div>
                  <small>{{ item.meta }}</small>
                  <h3>{{ item.title }}</h3>
                  <p>{{ item.text }}</p>
                </RouterLink>
              </div>
            </section>

            <section
              class="wb-band wb-testimonials"
              aria-labelledby="testimonials-title"
            >
              <h2 id="testimonials-title">Testimoni pelanggan</h2>
              <div class="wb-testimonials-grid">
                <blockquote
                  v-for="item in testimonials"
                  :key="item.name"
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
              v-if="articles.length"
              class="wb-band wb-articles"
              aria-labelledby="articles-title"
            >
              <div class="spread wb-stories-head">
                <h2 id="articles-title">Artikel &amp; panduan TI</h2>
                <RouterLink class="wb-inline-link" to="/bantuan"
                  >Pusat bantuan</RouterLink
                >
              </div>
              <div class="wb-articles-grid">
                <article
                  v-for="art in articles"
                  :key="art.id"
                  class="wb-article-card"
                >
                  <small v-if="art.start">{{ date(art.start) }}</small>
                  <h3>{{ art.title }}</h3>
                  <p>{{ art.text }}</p>
                </article>
              </div>
            </section>
          </div>

          <section class="wb-closing" aria-labelledby="closing-title">
            <div class="wb-closing-copy">
              <h2 id="closing-title">
                Siap bantu perangkat, jaringan, atau program PKL Anda.
              </h2>
              <p>
                Jadwalkan kunjungan teknisi di Balikpapan, ajukan survei
                jaringan kantor, atau kirim surat pengantar magang langsung
                secara daring.
              </p>
              <div class="actions">
                <RouterLink class="btn pill accent" to="/daftar-magang"
                  >Daftar Magang / PKL</RouterLink
                >
                <RouterLink class="btn pill outline" to="/asisten"
                  >Tanya Asisten</RouterLink
                >
              </div>
            </div>
            <div class="wb-closing-media">
              <img
                :src="configPhoto"
                alt="Konfigurasi perangkat jaringan dan sistem Wirabuana"
              />
            </div>
          </section>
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
            <HelpComplaint />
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
              <RouterLink class="brand" to="/">
                <img
                  :src="mark"
                  width="225"
                  height="144"
                  alt="Logo Wirabuana"
                  class="brand-mark-img"
                />
                <span>Wirabuana</span>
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
      <ChatWidget v-if="path !== 'asisten'" />
    </template>
  </div>
</template>
