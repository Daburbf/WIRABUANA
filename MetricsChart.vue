<script setup lang="ts">
import { computed } from "vue";
import { list } from "./client.ts";

const services = computed(() => list("Layanan"));
const schools = computed(() => list("Sekolah"));
const cohorts = computed(() => list("Angkatan"));

const stats = computed(() => [
  {
    value: "2019",
    label: "program prakerin aktif",
    trend: cohorts.value.length + " angkatan tercatat",
    points: "2,18 14,16 26,13 38,11 50,7 62,3",
  },
  {
    value: "30+",
    label: "sekolah & instansi mitra",
    trend: "Balikpapan, Samarinda & Kaltim",
    points: "2,17 14,15 26,14 38,9 50,6 62,2",
  },
  {
    value: "100",
    label: "kamar jaringan terkelola",
    trend: "Pemantauan 24/7 JK Kos",
    points: "2,18 14,15 26,11 38,9 50,5 62,3",
  },
  {
    value: String(services.value.length || 9),
    label: "layanan teknis utama",
    trend: (schools.value.length || 4) + " sekolah mitra PKL",
    points: "2,16 14,14 26,12 38,8 50,6 62,3",
  },
]);
</script>

<template>
  <section class="wb-stats" aria-labelledby="stats-heading">
    <div class="wb-center-head">
      <h2 id="stats-heading">Rekam jejak kerja lapangan</h2>
      <p>
        Angka nyata dari layanan komputer, infrastruktur jaringan, dan
        pembimbingan siswa SMK sejak 2019 di Kalimantan Timur.
      </p>
    </div>

    <div class="wb-stat-grid">
      <div v-for="item in stats" :key="item.label" class="wb-stat-item">
        <strong class="wb-stat-val tabular">{{ item.value }}</strong>
        <span class="wb-stat-label">{{ item.label }}</span>
        <div class="wb-stat-trend">
          <svg
            class="wb-spark"
            viewBox="0 0 64 20"
            width="48"
            height="15"
            aria-hidden="true"
          >
            <polyline :points="item.points" />
          </svg>
          <small>{{ item.trend }}</small>
        </div>
      </div>
    </div>
  </section>
</template>
