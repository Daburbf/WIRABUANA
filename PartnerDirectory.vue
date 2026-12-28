<script setup lang="ts">
import { ref, computed } from "vue";
import smkn1Server from "./media/partners/smkn1-server.jpg";
import smkn1Bpp from "./media/partners/smkn1-bpp.jpg";
import sman1Bpp from "./media/partners/sman1-bpp.jpg";
import sman2Bpp from "./media/partners/sman2-bpp.jpg";
import smpn1Bpp from "./media/partners/smpn1-bpp.jpg";
import plazaBpp from "./media/partners/plaza-bpp.jpg";
import kodamBpp from "./media/partners/kodam-bpp.jpg";
import smkn1Ujian from "./media/partners/smkn1-ujian.jpg";
import smkn5Mou from "./media/partners/smkn5-mou.jpg";
import hotelInstall from "./media/partners/hotel-install.jpg";
import smkKartika from "./media/partners/smk-kartika.jpg";
import smkn10Smd from "./media/partners/smkn10-smd.jpg";
import smkn4Smd from "./media/partners/smkn4-smd.jpg";
import smkn2Mikrotik from "./media/partners/smkn2-mikrotik.jpg";
import prakerinSmk from "./media/partners/prakerin-smk.jpg";
import sepakuIpcam from "./media/partners/sepaku-ipcam.jpg";
import lanImg from "./media/lan.jpg";
import cctvImg from "./media/cctv.jpg";
import kabelImg from "./media/kabel.jpg";
import configImg from "./media/konfigurasi.jpg";
import monitorImg from "./media/pemantauan.jpg";
import laptopImg from "./media/laptop.jpg";
import unmulImg from "./media/unmul.jpg";

interface PartnerCard {
  name: string;
  city: string;
  group: "bisnis" | "bpp" | "smd";
  badge: string;
  photo: string;
}

const businessList: PartnerCard[] = [
  {
    name: "Grand Tjokro Hotel Balikpapan",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Perhotelan",
    photo: hotelInstall,
  },
  {
    name: "Swiss-Belhotel Balikpapan",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Perhotelan",
    photo: hotelInstall,
  },
  {
    name: "Mid Town Hotel Samarinda",
    city: "Samarinda",
    group: "bisnis",
    badge: "Perhotelan",
    photo: monitorImg,
  },
  {
    name: "Plaza Balikpapan (Podomoro Group)",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Komersial",
    photo: plazaBpp,
  },
  {
    name: "Dexa Medica Balikpapan",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Korporasi",
    photo: configImg,
  },
  {
    name: "PT Noor Asni (PSI Drilling Services)",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Korporasi",
    photo: kabelImg,
  },
  {
    name: "AXA Financial",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Keuangan",
    photo: laptopImg,
  },
  {
    name: "Kantor Sekretariat DPR PPU",
    city: "Penajam Paser Utara",
    group: "bisnis",
    badge: "Instansi",
    photo: unmulImg,
  },
  {
    name: "Kantor Kementerian Agama PPU",
    city: "Penajam Paser Utara",
    group: "bisnis",
    badge: "Instansi",
    photo: sepakuIpcam,
  },
  {
    name: "Kodam Mulawarman Balikpapan",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Instansi",
    photo: kodamBpp,
  },
  {
    name: "United Tractor Balikpapan",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Industri",
    photo: lanImg,
  },
  {
    name: "Tupperware Cab. Balikpapan",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Korporasi",
    photo: laptopImg,
  },
  {
    name: "PT Jaya Manggala Balikpapan",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Korporasi",
    photo: kabelImg,
  },
  {
    name: "PT Pipit Mutiara Jaya Tarakan",
    city: "Tarakan",
    group: "bisnis",
    badge: "Korporasi",
    photo: configImg,
  },
  {
    name: "PT Nusantara Indah Banjarmasin",
    city: "Banjarmasin",
    group: "bisnis",
    badge: "Korporasi",
    photo: lanImg,
  },
  {
    name: "Bank BTPN Area Kalimantan",
    city: "Kalimantan",
    group: "bisnis",
    badge: "Perbankan",
    photo: monitorImg,
  },
  {
    name: "PT Intraco Penta Balikpapan",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Industri",
    photo: kabelImg,
  },
  {
    name: "RS Antonius Pontianak",
    city: "Pontianak",
    group: "bisnis",
    badge: "Kesehatan",
    photo: configImg,
  },
  {
    name: "PT KJP Cisco Balikpapan",
    city: "Balikpapan",
    group: "bisnis",
    badge: "Teknologi",
    photo: lanImg,
  },
];

const bppSchools: PartnerCard[] = [
  {
    name: "SMAN 2 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: sman2Bpp,
  },
  {
    name: "SMAN 6 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: sman1Bpp,
  },
  {
    name: "SMAN 7 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: cctvImg,
  },
  {
    name: "SMKN 1 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Data Center & PKL",
    photo: smkn1Bpp,
  },
  {
    name: "SMKN 2 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "MikroTik & PKL",
    photo: smkn2Mikrotik,
  },
  {
    name: "SMKN 3 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Prakerin SMK",
    photo: prakerinSmk,
  },
  {
    name: "SMKN 4 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: smkn1Ujian,
  },
  {
    name: "SMKN 5 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "MoU PKL",
    photo: smkn5Mou,
  },
  {
    name: "SMKN 6 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Prakerin SMK",
    photo: prakerinSmk,
  },
  {
    name: "SMA Patra Dharma Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: kabelImg,
  },
  {
    name: "SMK Kartika Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "CCTV & Ujian Digital",
    photo: smkKartika,
  },
  {
    name: "SMK Pangeran Antasari Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: laptopImg,
  },
  {
    name: "SMPN 1 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "CCTV & Sound Class",
    photo: smpn1Bpp,
  },
  {
    name: "SMPN 5 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: lanImg,
  },
  {
    name: "SMPN 6 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "CCTV & Sound Class",
    photo: cctvImg,
  },
  {
    name: "SMPN 8 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: kabelImg,
  },
  {
    name: "SMPN 17 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: configImg,
  },
  {
    name: "SMPN 23 Balikpapan",
    city: "Balikpapan",
    group: "bpp",
    badge: "Pendidikan",
    photo: monitorImg,
  },
];

const smdSchools: PartnerCard[] = [
  {
    name: "SMAN 2 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Pendidikan",
    photo: unmulImg,
  },
  {
    name: "SMAN 3 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Pendidikan",
    photo: cctvImg,
  },
  {
    name: "SMAN 6 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Data Center & Ujian",
    photo: smkn1Server,
  },
  {
    name: "SMAN 7 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Pendidikan",
    photo: lanImg,
  },
  {
    name: "SMAN 8 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Pendidikan",
    photo: kabelImg,
  },
  {
    name: "SMAN 9 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Pendidikan",
    photo: configImg,
  },
  {
    name: "SMAN 13 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "CCTV & Sound Class",
    photo: cctvImg,
  },
  {
    name: "SMKN 2 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Pendidikan",
    photo: smkn2Mikrotik,
  },
  {
    name: "SMKN 3 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Pendidikan",
    photo: prakerinSmk,
  },
  {
    name: "SMKN 4 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Jaringan & CCTV",
    photo: smkn4Smd,
  },
  {
    name: "SMKN 5 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Pendidikan",
    photo: smkn1Ujian,
  },
  {
    name: "SMKN 10 Samarinda",
    city: "Samarinda",
    group: "smd",
    badge: "Training Cloud Server",
    photo: smkn10Smd,
  },
  {
    name: "SMAN 2 Tenggarong",
    city: "Tenggarong",
    group: "smd",
    badge: "Pendidikan",
    photo: unmulImg,
  },
];

const allPartners = [...businessList, ...bppSchools, ...smdSchools];
const educationCount = bppSchools.length + smdSchools.length;
const activeGroup = ref<"all" | "bisnis" | "pendidikan">("all");
const query = ref("");

const filteredPartners = computed(() => {
  const q = query.value.trim().toLowerCase();
  return allPartners.filter((p) => {
    const matchGroup =
      activeGroup.value === "all" ||
      (activeGroup.value === "bisnis" && p.group === "bisnis") ||
      (activeGroup.value === "pendidikan" &&
        (p.group === "bpp" || p.group === "smd"));
    const matchText =
      !q || (p.name + " " + p.city + " " + p.badge).toLowerCase().includes(q);
    return matchGroup && matchText;
  });
});

function mapsUrl(p: PartnerCard) {
  return (
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(p.name)
  );
}
</script>

<template>
  <section class="wb-partner-dir" aria-labelledby="partner-dir-title">
    <div class="wb-flow-head">
      <div>
        <p class="wb-section-kicker">Direktori mitra resmi</p>
        <h2 id="partner-dir-title">Mitra bisnis, instansi &amp; pendidikan</h2>
        <p class="section-sub">
          Perusahaan, hotel, rumah sakit, instansi pemerintahan, dan sekolah di
          Balikpapan, Samarinda, serta Kalimantan yang bekerja sama dengan CV.
          Wirabuana Network Solution.
        </p>
      </div>
    </div>

    <div class="wb-partner-controls">
      <div class="wb-flow-tabs" role="tablist" aria-label="Kategori mitra">
        <button
          type="button"
          role="tab"
          :aria-selected="activeGroup === 'all'"
          :class="['wb-flow-tab', { active: activeGroup === 'all' }]"
          @click="activeGroup = 'all'"
        >
          Semua ({{ allPartners.length }})
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeGroup === 'bisnis'"
          :class="['wb-flow-tab', { active: activeGroup === 'bisnis' }]"
          @click="activeGroup = 'bisnis'"
        >
          Bisnis &amp; Instansi ({{ businessList.length }})
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeGroup === 'pendidikan'"
          :class="['wb-flow-tab', { active: activeGroup === 'pendidikan' }]"
          @click="activeGroup = 'pendidikan'"
        >
          Pendidikan ({{ educationCount }})
        </button>
      </div>

      <form class="filters" @submit.prevent>
        <input
          v-model="query"
          type="search"
          placeholder="Cari nama mitra atau sekolah..."
          aria-label="Cari nama mitra"
        />
        <button
          type="submit"
          class="wb-icon-search-btn"
          aria-label="Cari mitra"
          title="Cari mitra"
        >
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>
      </form>
    </div>

    <p v-if="!filteredPartners.length" class="empty-note">
      Tidak ada mitra yang cocok dengan pencarian "{{ query }}".
    </p>

    <div v-else class="wb-partner-cards">
      <article
        v-for="item in filteredPartners"
        :key="item.name"
        class="wb-folder-card"
      >
        <div class="wb-folder-top">
          <img
            :src="item.photo"
            :alt="item.name"
            width="640"
            height="400"
            loading="lazy"
          />
          <span class="wb-folder-corner">{{ item.badge }}</span>
        </div>
        <div class="wb-folder-body">
          <svg
            class="wb-folder-notch"
            viewBox="0 0 360 28"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M 0 28 L 0 12 Q 0 0 14 0 L 146 0 Q 158 0 166 10 L 178 22 Q 184 28 196 28 L 360 28 Z"
              fill="#1a1b1f"
            />
          </svg>
          <div class="wb-folder-content">
            <h3>{{ item.name }}</h3>
            <p>{{ item.city }} · Mitra CV. Wirabuana</p>
            <div class="wb-folder-foot">
              <div class="wb-folder-date">
                <strong>{{ item.city }}</strong>
              </div>
              <a
                class="wb-folder-link"
                :href="mapsUrl(item)"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Maps →
              </a>
            </div>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>
