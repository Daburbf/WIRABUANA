<script setup lang="ts">
import { ref } from "vue";
import logo from "./wirabuana.png";

const callouts = [
  {
    id: "bilah",
    num: "01",
    pos: "top-left",
    title: "Bilah Arang Monogram W",
    subtitle: "Fondasi & ketelitian teknis",
    text: "Garis miring gelap di sisi kiri menjadi tumpuan huruf W, melambangkan ketelitian diagnosis dan disiplin kerja teknisi di lapangan.",
  },
  {
    id: "huruf-i",
    num: "02",
    pos: "top-right",
    title: "Huruf I Jingga pada WIRABUANA",
    subtitle: "Integritas & konektivitas",
    text: "Satu garis tegak berwarna jingga menjadi titik fokus di tengah tipografi gelap: menyatukan keandalan informasi dan infrastruktur.",
  },
  {
    id: "sudut",
    num: "03",
    pos: "bottom-left",
    title: "Sudut V Jingga",
    subtitle: "Respons cepat & solusi",
    text: "Pertemuan dua garis jingga membentuk sudut tajam yang dinamis, mencerminkan kecepatan tim merespons kendala perangkat dan jaringan.",
  },
  {
    id: "subjudul",
    num: "04",
    pos: "bottom-right",
    title: "Tipografi Network Solution",
    subtitle: "Kejelasan keahlian inti",
    text: "Jarak huruf yang lapang di bawah nama utama menegaskan spesialisasi Wirabuana pada jaringan LAN, Wi-Fi, server, dan sistem CCTV.",
  },
];

const active = ref<string>("sudut");
</script>

<template>
  <section class="logo-meaning" aria-labelledby="logo-meaning-title">
    <div class="wb-center-head">
      <h2 id="logo-meaning-title">Makna logo Wirabuana</h2>
      <p>
        Identitas visual Wirabuana: setiap garis dan aksen jingga mewakili
        karakter layanan kami. Arahkan kursor ke tiap bagian untuk menyorot
        penunjuknya.
      </p>
      <div class="logo-palette-inline centered" aria-label="Warna identitas">
        <span><i style="background: #17191c"></i>Arang #17191C</span>
        <span><i style="background: #e85d04"></i>Jingga #E85D04</span>
      </div>
    </div>

    <div class="logo-open-stage">
      <div class="callout-row top">
        <button
          v-for="item in callouts.slice(0, 2)"
          :key="item.id"
          type="button"
          class="callout-glass"
          :class="[item.pos, { active: active === item.id }]"
          @mouseenter="active = item.id"
          @focus="active = item.id"
          @click="active = item.id"
        >
          <span class="callout-num">{{ item.num }}</span>
          <div class="callout-body">
            <strong>{{ item.title }}</strong>
            <small>{{ item.subtitle }}</small>
            <p>{{ item.text }}</p>
          </div>
        </button>
      </div>

      <div class="logo-diagram">
        <svg
          class="leader-svg top-leaders"
          viewBox="0 0 1000 78"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 210 0 L 210 34 L 64 34 L 64 74"
            class="leader-path"
            :class="{ active: active === 'bilah' }"
          />
          <circle
            cx="64"
            cy="72"
            r="5"
            class="leader-dot"
            :class="{ active: active === 'bilah' }"
          />
          <path
            d="M 720 0 L 720 34 L 415 34 L 415 74"
            class="leader-path brand"
            :class="{ active: active === 'huruf-i' }"
          />
          <circle
            cx="415"
            cy="72"
            r="5"
            class="leader-dot brand"
            :class="{ active: active === 'huruf-i' }"
          />
        </svg>

        <div class="logo-float-wrap">
          <img
            :src="logo"
            width="1024"
            height="144"
            alt="Logo resmi Wirabuana Network Solution"
            class="logo-float-img"
          />
        </div>

        <svg
          class="leader-svg bottom-leaders"
          viewBox="0 0 1000 78"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <circle
            cx="158"
            cy="6"
            r="5"
            class="leader-dot brand"
            :class="{ active: active === 'sudut' }"
          />
          <path
            d="M 158 6 L 158 46 L 230 46 L 230 78"
            class="leader-path brand"
            :class="{ active: active === 'sudut' }"
          />
          <circle
            cx="680"
            cy="6"
            r="5"
            class="leader-dot"
            :class="{ active: active === 'subjudul' }"
          />
          <path
            d="M 680 6 L 680 78"
            class="leader-path"
            :class="{ active: active === 'subjudul' }"
          />
        </svg>
      </div>

      <div class="callout-row bottom">
        <button
          v-for="item in callouts.slice(2, 4)"
          :key="item.id"
          type="button"
          class="callout-glass"
          :class="[item.pos, { active: active === item.id }]"
          @mouseenter="active = item.id"
          @focus="active = item.id"
          @click="active = item.id"
        >
          <span class="callout-num">{{ item.num }}</span>
          <div class="callout-body">
            <strong>{{ item.title }}</strong>
            <small>{{ item.subtitle }}</small>
            <p>{{ item.text }}</p>
          </div>
        </button>
      </div>
    </div>
  </section>
</template>
