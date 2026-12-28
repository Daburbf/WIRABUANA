<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { Row } from "./shared.ts";
import monitoring from "./media/pemantauan.jpg";
import wiring from "./media/kabel.jpg";
import service from "./media/laptop.jpg";
import equipment from "./media/lan.jpg";
import computer from "./media/konfigurasi.jpg";
import unmulImg from "./media/unmul.jpg";
import smkn1Bpp from "./media/partners/smkn1-bpp.jpg";
import smkn2Mikrotik from "./media/partners/smkn2-mikrotik.jpg";
import smkn5Mou from "./media/partners/smkn5-mou.jpg";
import smkKartika from "./media/partners/smk-kartika.jpg";
import smkn4Smd from "./media/partners/smkn4-smd.jpg";
import smkn10Smd from "./media/partners/smkn10-smd.jpg";
import prakerinSmk from "./media/partners/prakerin-smk.jpg";
import sepakuIpcam from "./media/partners/sepaku-ipcam.jpg";
import sman2Bpp from "./media/partners/sman2-bpp.jpg";
import smpn1Bpp from "./media/partners/smpn1-bpp.jpg";
import plazaBpp from "./media/partners/plaza-bpp.jpg";
import kodamBpp from "./media/partners/kodam-bpp.jpg";
import { useRoute } from "vue-router";
import { computed } from "vue";

const route = useRoute();
const props = defineProps<{
  to: RouteLocationRaw;
  title: string;
  meta: string;
  photo?: Row;
  description?: string;
  group?: boolean;
  topic?: string;
}>();

const fallback = computed(() => {
  const hay = (
    props.title +
    " " +
    (props.topic || "") +
    " " +
    (props.description || "")
  ).toLowerCase();
  if (/smk negeri 1|smkn 1/.test(hay)) return smkn1Bpp;
  if (/smk negeri 2|smkn 2/.test(hay)) return smkn2Mikrotik;
  if (/smk negeri 5|smkn 5/.test(hay)) return smkn5Mou;
  if (/smk negeri 6|smkn 6/.test(hay)) return prakerinSmk;
  if (/kartika/.test(hay)) return smkKartika;
  if (/smkn 4 samarinda/.test(hay)) return smkn4Smd;
  if (/smkn 10 samarinda/.test(hay)) return smkn10Smd;
  if (/sman 2 balikpapan/.test(hay)) return sman2Bpp;
  if (/smpn 1 balikpapan/.test(hay)) return smpn1Bpp;
  if (/mulawarman|unmul/.test(hay)) return unmulImg;
  if (/kodam/.test(hay)) return kodamBpp;
  if (/plaza balikpapan/.test(hay)) return plazaBpp;
  if (/sepaku|karang jinawi/.test(hay)) return sepakuIpcam;
  if (route.path === "/magang") return prakerinSmk;
  if (route.path === "/kemitraan") return service;
  if (/cctv|kamera/.test(hay)) return monitoring;
  if (/server|data/.test(hay)) return equipment;
  return wiring;
});

const cornerLabel = computed(() => {
  if (route.path === "/magang") return "Arsip Magang";
  if (route.path === "/kemitraan") return "Mitra Resmi";
  return "Arsip Proyek";
});

const dateDisplay = computed(() => {
  const hay = [props.meta, props.description, props.title]
    .filter(Boolean)
    .join(" ");
  const yr = hay.match(/\b(20\d{2})\b/)?.[1];
  return yr || "Arsip";
});

const subtitleText = computed(
  () => props.description || props.topic || "Dokumentasi CV. Wirabuana",
);
</script>
<template>
  <RouterLink :to="to" class="wb-folder-card">
    <div class="wb-folder-top">
      <img
        v-if="photo"
        :src="'/mini/' + photo.id"
        :alt="photo.title"
        loading="lazy"
        :style="{
          objectPosition: (photo.x ?? 50) + '% ' + (photo.y ?? 50) + '%',
        }"
      />
      <img v-else :src="fallback" :alt="title" loading="lazy" />
      <span class="wb-folder-corner">{{ cornerLabel }}</span>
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
        <h3>{{ title }}</h3>
        <p>{{ subtitleText }}</p>
        <div class="wb-folder-foot">
          <div class="wb-folder-date">
            <strong class="tabular">{{ dateDisplay }}</strong>
            <span>Wirabuana</span>
          </div>
          <span class="wb-folder-meta">{{ meta }}</span>
        </div>
      </div>
    </div>
  </RouterLink>
</template>
