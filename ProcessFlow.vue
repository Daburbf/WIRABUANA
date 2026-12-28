<script setup lang="ts">
import { ref, computed } from "vue";

export type FlowKey = "po" | "servis" | "survei" | "magang";

const props = defineProps<{
  mode: "layanan" | "magang";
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
    label: "Pemesanan & PO",
    title: "Alur Pemesanan Perangkat dengan Purchase Order (PO)",
    subtitle:
      "Panduan pengadaan laptop, komputer, printer, dan perangkat jaringan untuk instansi maupun perorangan.",
    steps: [
      {
        num: 1,
        title: "Pilih Perangkat",
        desc: "Pilih perangkat pada katalog atau tulis spesifikasi yang dibutuhkan.",
      },
      {
        num: 2,
        title: "Kirim Permintaan via WA",
        desc: "Klik tombol pesan untuk mengirim daftar perangkat ke admin Wirabuana.",
      },
      {
        num: 3,
        title: "Cek Stok & Penawaran",
        desc: "Admin memeriksa ketersediaan barang dan mengirimkan penawaran harga.",
      },
      {
        num: 4,
        title: "Konfirmasi & PO Resmi",
        desc: "Instansi atau pemesan menyetujui penawaran dan menerbitkan PO resmi.",
      },
      {
        num: 5,
        title: "Penyiapan & Pengiriman",
        desc: "Perangkat disiapkan, diuji fungsi, lalu dikirim atau dipasang di lokasi.",
      },
      {
        num: 6,
        title: "Serah Terima & Pembayaran",
        desc: "Berita acara serah terima ditandatangani dan pembayaran akhir diselesaikan.",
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
        title: "Pilih Layanan Servis",
        desc: "Pilih jenis servis dan kirim gejala kerusakan melalui tombol WhatsApp.",
      },
      {
        num: 2,
        title: "Antar atau Kunjungan",
        desc: "Bawa perangkat ke workshop Strat 2 atau jadwalkan kunjungan teknisi.",
      },
      {
        num: 3,
        title: "Pemeriksaan & Estimasi",
        desc: "Teknisi mendiagnosa sumber masalah lalu menyampaikan rincian biaya.",
      },
      {
        num: 4,
        title: "Persetujuan & Perbaikan",
        desc: "Perbaikan dikerjakan setelah Anda menyetujui estimasi biaya.",
      },
      {
        num: 5,
        title: "Pengujian & Serah Terima",
        desc: "Perangkat diuji bersama sebelum diserahkan kembali beserta garansi servis.",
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
        title: "Ajukan Permintaan Survei",
        desc: "Sampaikan lokasi, jumlah ruangan atau titik kamera melalui WhatsApp.",
      },
      {
        num: 2,
        title: "Survei Lokasi",
        desc: "Tim teknis meninjau jalur kabel, titik perangkat, dan kondisi bangunan.",
      },
      {
        num: 3,
        title: "Rancangan & RAB",
        desc: "Wirabuana menyusun topologi, daftar perangkat, dan penawaran biaya.",
      },
      {
        num: 4,
        title: "Instalasi & Konfigurasi",
        desc: "Penarikan kabel, pemasangan perangkat, dan pengaturan jaringan/CCTV.",
      },
      {
        num: 5,
        title: "Uji Coba & Serah Terima",
        desc: "Pengujian koneksi atau rekaman dilakukan bersama sebelum serah terima.",
      },
    ],
  },
  magang: {
    label: "Magang / PKL",
    title: "Alur Pendaftaran Magang & PKL Wirabuana",
    subtitle:
      "Terbuka bagi siswa SMK (TKJ, RPL, TJKT) dan mahasiswa di Balikpapan dan sekitarnya.",
    steps: [
      {
        num: 1,
        title: "Siapkan Surat Pengantar",
        desc: "Siapkan surat pengantar resmi dari sekolah atau kampus (format PDF/foto).",
      },
      {
        num: 2,
        title: "Kirim Pengajuan",
        desc: "Isi formulir pendaftaran atau hubungi admin via WhatsApp untuk cek kuota.",
      },
      {
        num: 3,
        title: "Seleksi & Konfirmasi",
        desc: "Pembimbing meninjau berkas serta menyepakati jadwal dan bidang praktik.",
      },
      {
        num: 4,
        title: "Mulai Praktik Lapangan",
        desc: "Peserta mengikuti pembimbingan servis perangkat, jaringan, atau CCTV.",
      },
    ],
  },
};

const activeTab = ref<FlowKey>(props.mode === "magang" ? "magang" : "po");
const tabs: FlowKey[] = ["po", "servis", "survei"];
const currentFlow = computed(() => flowsData[activeTab.value]);
</script>

<template>
  <section class="wb-flow-section" :aria-label="currentFlow.title">
    <div class="wb-flow-head">
      <div>
        <h2>{{ currentFlow.title }}</h2>
        <p class="section-sub">{{ currentFlow.subtitle }}</p>
      </div>
      <div
        v-if="mode === 'layanan'"
        class="wb-flow-tabs"
        role="tablist"
        aria-label="Pilih alur layanan"
      >
        <button
          v-for="key in tabs"
          :key="key"
          type="button"
          role="tab"
          :aria-selected="activeTab === key"
          :class="['wb-flow-tab', { active: activeTab === key }]"
          @click="activeTab = key"
        >
          {{ flowsData[key].label }}
        </button>
      </div>
    </div>

    <ol class="wb-flow-grid">
      <li
        v-for="(step, idx) in currentFlow.steps"
        :key="activeTab + '-' + step.num"
        class="wb-flow-card"
      >
        <div class="wb-flow-step-top">
          <span class="wb-flow-num" aria-hidden="true">{{ step.num }}</span>
          <span
            v-if="idx < currentFlow.steps.length - 1"
            class="wb-flow-arrow"
            aria-hidden="true"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
              <path
                d="M5 12h14m-5-5 5 5-5 5"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </span>
        </div>
        <h3>{{ step.title }}</h3>
        <p>{{ step.desc }}</p>
      </li>
    </ol>
  </section>
</template>
