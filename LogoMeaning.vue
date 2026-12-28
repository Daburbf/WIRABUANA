<script setup lang="ts">
import mark from "./media/wb-mark.png";
</script>

<template>
  <section class="logo-meaning-clean" aria-labelledby="logo-meaning-title">
    <div class="logo-clean-head">
      <p class="wb-section-kicker">Identitas visual</p>
      <h2 id="logo-meaning-title">
        Makna bentuk &amp; warna <span>logo Wirabuana</span>
      </h2>
    </div>

    <div class="logo-quad-stage">
      <div class="logo-quad-col left">
        <div class="logo-note">
          <h3>
            Bilah miring arang melambangkan
            <mark class="hl-dark">ketelitian.</mark>
          </h3>
          <p>
            Garis gelap di sisi kiri menjadi tumpuan huruf W, mewakili disiplin
            kerja, ketepatan diagnosa, dan keandalan teknisi lapangan.
          </p>
        </div>

        <div class="logo-note">
          <h3>
            Warna hitam pekat melambangkan
            <mark class="hl-dark">profesionalisme.</mark>
          </h3>
          <p>
            Hitam <code>#000000</code> menegaskan ketegasan standar kerja,
            keamanan data, serta ketahanan infrastruktur yang dibangun.
          </p>
        </div>
      </div>

      <div class="logo-center-art quad">
        <svg
          class="logo-arrow arrow-tl"
          viewBox="0 0 90 70"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 80 62 C 70 24, 42 12, 10 16"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
          <path
            d="M 20 8 L 8 16 L 20 25"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>

        <svg
          class="logo-arrow arrow-tr"
          viewBox="0 0 90 70"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 10 62 C 20 24, 48 12, 80 16"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
          <path
            d="M 70 8 L 82 16 L 70 25"
            stroke="currentColor"
            stroke-width="1.8"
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
          class="logo-arrow arrow-bl"
          viewBox="0 0 90 70"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 80 8 C 70 46, 42 58, 10 54"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
          <path
            d="M 20 45 L 8 54 L 20 62"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>

        <svg
          class="logo-arrow arrow-br"
          viewBox="0 0 90 70"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M 10 8 C 20 46, 48 58, 80 54"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
          <path
            d="M 70 45 L 82 54 L 70 62"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>

      <div class="logo-quad-col right">
        <div class="logo-note">
          <h3>
            Warna jingga menyimbolkan
            <mark class="hl-orange">energi &amp; inovasi.</mark>
          </h3>
          <p>
            Jingga <code>#E85002</code> menghadirkan semangat proaktif,
            kejelasan komunikasi, dan solusi teknologi yang selalu berkembang.
          </p>
        </div>

        <div class="logo-note">
          <h3>
            Sudut V jingga menggambarkan
            <mark class="hl-orange">respons cepat.</mark>
          </h3>
          <p>
            Pertemuan dua garis jingga yang tajam mencerminkan kesiapan tim
            menangani perangkat, jaringan, dan infrastruktur TI.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
