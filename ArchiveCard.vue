<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { Row } from "./shared.ts";
import monitoring from "./media/pemantauan.jpg";
import wiring from "./media/kabel.jpg";
import service from "./media/laptop.jpg";
import equipment from "./media/lan.jpg";
import computer from "./media/konfigurasi.jpg";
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
  if (route.path === "/magang") return computer;
  if (route.path === "/kemitraan") return service;
  if (/cctv|kamera/i.test(props.topic || props.title)) return monitoring;
  if (/server|data/i.test(props.topic || props.title)) return equipment;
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
