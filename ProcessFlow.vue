<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from "vue";

export type FlowKey = "po" | "servis" | "survei" | "magang" | "bantuan";

const props = defineProps<{
  mode:
    "layanan" | "komputer" | "jaringan" | "pengadaan" | "magang" | "bantuan";
}>();

interface FlowStep {
  num: number;
  title: string;
  desc: string;
}

const flowsData: Record<
  FlowKey,
  { label: string; title: string; subtitle: string; steps: FlowStep[] }
> = {
  po: {
    label: "Pemesanan Perangkat",
    title: "Alur Pemesanan Perangkat Komputer & Jaringan",
    subtitle:
      "Panduan pemesanan laptop, komputer, printer, dan perangkat jaringan untuk instansi maupun perorangan.",
    steps: [
      {
        num: 1,
        title: "Pilih perangkat",
        desc: "Pilih perangkat pada katalog atau tulis spesifikasi yang dibutuhkan.",
      },
      {
        num: 2,
        title: "Isi formulir pesanan",
        desc: "Lengkapi data pemesan, jumlah unit, serta lokasi pengiriman.",
      },
      {
        num: 3,
        title: "Konfirmasi stok & harga",
        desc: "Admin memeriksa ketersediaan barang dan mengirimkan rincian penawaran.",
      },
      {
        num: 4,
        title: "Pengujian & pengiriman",
        desc: "Perangkat diuji fungsi, dikirim ke lokasi, dan diserahterimakan.",
      },
    ],
  },
  servis: {
    label: "Servis Perangkat",
    title: "Alur Pengajuan Servis Laptop, PC & Printer",
    subtitle:
      "Layanan workshop maupun kunjungan teknisi on-site di wilayah Balikpapan.",
    steps: [
      {
        num: 1,
        title: "Pilih layanan servis",
        desc: "Pilih layanan servis lalu lengkapi formulir keluhan perangkat Anda.",
      },
      {
        num: 2,
        title: "Antar atau kunjungan",
        desc: "Bawa perangkat ke workshop Strat 2 atau jadwalkan teknisi on-site.",
      },
      {
        num: 3,
        title: "Diagnosa & estimasi",
        desc: "Teknisi memeriksa kerusakan dan menyampaikan rincian biaya.",
      },
      {
        num: 4,
        title: "Perbaikan & pengujian",
        desc: "Dikerjakan setelah biaya disetujui lalu diuji bersama saat serah terima.",
      },
    ],
  },
  survei: {
    label: "Survei Jaringan & CCTV",
    title: "Alur Survei & Instalasi Jaringan, Server & CCTV",
    subtitle:
      "Proses terukur mulai dari pengecekan lokasi hingga dokumentasi pemasangan.",
    steps: [
      {
        num: 1,
        title: "Isi formulir survei",
        desc: "Sampaikan lokasi, jumlah ruangan, atau titik kamera pada halaman pesanan.",
      },
      {
        num: 2,
        title: "Survei & rancangan",
        desc: "Tim meninjau jalur kabel lalu menyusun rancangan dan estimasi biaya.",
      },
      {
        num: 3,
        title: "Instalasi & konfigurasi",
        desc: "Penarikan kabel, pemasangan perangkat, dan pengaturan jaringan/CCTV.",
      },
      {
        num: 4,
        title: "Uji coba & serah terima",
        desc: "Pengujian koneksi atau rekaman dilakukan bersama sebelum serah terima.",
      },
    ],
  },
  magang: {
    label: "Magang / PKL",
    title: "Empat langkah pendaftaran Magang & PKL",
    subtitle:
      "Terbuka bagi siswa SMK (TKJ, RPL, TJKT) dan mahasiswa di Balikpapan dan sekitarnya.",
    steps: [
      {
        num: 1,
        title: "Siapkan surat pengantar",
        desc: "Siapkan surat pengantar resmi dari sekolah atau kampus (PDF atau foto).",
      },
      {
        num: 2,
        title: "Kirim pengajuan",
        desc: "Isi formulir pendaftaran atau konfirmasi kuota langsung via WhatsApp.",
      },
      {
        num: 3,
        title: "Seleksi & jadwal",
        desc: "Pembimbing meninjau berkas dan menyepakati jadwal serta bidang praktik.",
      },
      {
        num: 4,
        title: "Mulai praktik lapangan",
        desc: "Peserta mengikuti pembimbingan servis komputer, jaringan, atau CCTV.",
      },
    ],
  },
  bantuan: {
    label: "Alur Bantuan",
    title: "Cara melaporkan kendala teknis dengan cepat",
    subtitle:
      "Gunakan formulir pesan otomatis di bawah agar teknisi langsung memahami lokasi dan kendala Anda.",
    steps: [
      {
        num: 1,
        title: "Pilih jenis kendala",
        desc: "Pilih kategori jaringan/Wi-Fi, komputer/printer, CCTV, atau keluhan layanan.",
      },
      {
        num: 2,
        title: "Isi data singkat",
        desc: "Masukkan nama, nama instansi/tempat, lokasi, dan rincian kendala.",
      },
      {
        num: 3,
        title: "Kirim ke WhatsApp",
        desc: "Klik Kirim ke WhatsApp agar draf laporan terstruktur langsung terbuka di WA.",
      },
      {
        num: 4,
        title: "Tindak lanjut & ulasan",
        desc: "Tim teknis menindaklanjuti kendala, lalu Anda dapat memberi ulasan layanan.",
      },
    ],
  },
};

const activeTab = ref<FlowKey>(
  props.mode === "magang"
    ? "magang"
    : props.mode === "bantuan"
      ? "bantuan"
      : props.mode === "komputer"
        ? "servis"
        : props.mode === "jaringan"
          ? "survei"
          : "po",
);
const tabs: FlowKey[] = ["po", "servis", "survei"];
const currentFlow = computed(() => flowsData[activeTab.value]);
const paused = ref(false);
let timer: number | undefined;

function selectFlow(key: FlowKey) {
  activeTab.value = key;
  restartTimer();
}

function nextFlow() {
  const idx = tabs.indexOf(activeTab.value);
  activeTab.value = tabs[(idx + 1) % tabs.length];
}

function restartTimer() {
  window.clearInterval(timer);
  if (props.mode !== "layanan") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  timer = window.setInterval(() => {
    if (!paused.value && !document.hidden) nextFlow();
  }, 6000);
}

onMounted(restartTimer);
onBeforeUnmount(() => window.clearInterval(timer));
</script>

<template>
  <section
    class="wb-flow-section"
    :aria-label="currentFlow.title"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="paused = false"
  >
    <div class="wb-flow-head wb-flow-head-center">
      <p class="wb-section-kicker">
        {{ mode === "layanan" ? currentFlow.label : "Instruksi & alur" }}
      </p>
      <h2>{{ currentFlow.title }}</h2>
      <p class="section-sub">{{ currentFlow.subtitle }}</p>
    </div>

    <Transition name="wb-flow-fade" mode="out-in">
      <ol
        :key="activeTab"
        :class="[
          'wb-rail-flow',
          { 'five-cols': currentFlow.steps.length === 5 },
        ]"
      >
        <li
          v-for="step in currentFlow.steps"
          :key="activeTab + '-' + step.num"
          class="wb-rail-step"
        >
          <div class="wb-rail-top">
            <span class="wb-rail-circle" aria-hidden="true">{{
              step.num
            }}</span>
            <span class="wb-rail-dash" aria-hidden="true"></span>
            <span class="wb-rail-dot" aria-hidden="true"></span>
          </div>
          <div class="wb-rail-body">
            <small class="wb-rail-tag">Tahap {{ step.num }}</small>
            <h3>{{ step.title }}</h3>
            <p>{{ step.desc }}</p>
          </div>
        </li>
      </ol>
    </Transition>

    <div
      v-if="mode === 'layanan'"
      class="wb-flow-dots"
      role="tablist"
      aria-label="Pilih alur layanan"
    >
      <button
        v-for="key in tabs"
        :key="key"
        type="button"
        role="tab"
        :aria-selected="activeTab === key"
        :aria-label="flowsData[key].label"
        :title="flowsData[key].label"
        :class="['wb-flow-dot', { active: activeTab === key }]"
        @click="selectFlow(key)"
      ></button>
    </div>
  </section>
</template>
