<script setup lang="ts">
import mark from "./media/wb-mark.png";
import logo from "./wirabuana.png";
</script>

<template>
  <section class="logo-meaning-clean" aria-labelledby="logo-meaning-title">
    <div class="logo-clean-head">
      <p class="wb-section-kicker">Identitas visual</p>
      <h2 id="logo-meaning-title">
        Makna di balik bentuk <span>logo Wirabuana</span>
      </h2>
    </div>

    <div class="logo-clean-stage">
      <div class="logo-note top-left">
        <h3>
          Bilah miring arang melambangkan
          <mark class="hl-dark">ketelitian.</mark>
        </h3>
        <p>
          Garis gelap di sisi kiri menjadi tumpuan huruf W, mewakili disiplin
          kerja, ketepatan diagnosa, dan keandalan teknisi lapangan.
        </p>
      </div>

      <div class="logo-center-art">
        <svg
          class="logo-arrow arrow-top-left"
          viewBox="0 0 110 80"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 96 72 C 88 28, 52 14, 12 18"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
          <path
            d="M 22 8 L 10 18 L 22 28"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>

        <img
          :src="mark"
          width="225"
          height="144"
          alt="Monogram W resmi Wirabuana"
          class="logo-center-mark"
          loading="lazy"
        />

        <svg
          class="logo-arrow arrow-bottom-right"
          viewBox="0 0 110 80"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 14 8 C 22 52, 58 66, 98 62"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
          <path
            d="M 88 52 L 100 62 L 88 72"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>

      <div class="logo-note bottom-right">
        <h3>
          Sudut V jingga menyimbolkan
          <mark class="hl-orange">respons cepat.</mark>
        </h3>
        <p>
          Pertemuan dua garis jingga yang tajam menggambarkan kesiapan tim
          memberi solusi jaringan, perangkat, dan infrastruktur TI.
        </p>
      </div>
    </div>

    <div class="logo-clean-foot">
      <img
        :src="logo"
        width="1024"
        height="144"
        alt="Logo resmi CV. Wirabuana Network Solution"
        class="logo-clean-wordmark"
        loading="lazy"
      />
      <div class="logo-palette-inline" aria-label="Warna identitas resmi">
        <span><i style="background: #111316"></i>Hitam #111316</span>
        <span><i style="background: #e85d04"></i>Jingga #E85D04</span>
        <span
          ><i style="background: #ffffff; border: 1px solid #d4d4d8"></i>Putih
          #FFFFFF</span
        >
      </div>
    </div>
  </section>
</template>
