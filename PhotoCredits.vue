<script setup lang="ts">
import { list } from "./client.ts";
const hasPhoto = (name: string) =>
  list("Foto").some((f) => f.creditKey === name);
</script>
<template>
  <details class="photo-credits" v-if="list('Foto').some((f) => f.creditKey)">
    <summary>Kredit foto lokasi</summary>
    <p v-if="hasPhoto('unmul')">
      <a
        href="https://commons.wikimedia.org/wiki/File:Gedung_Rektorat_Universitas_Mulawarman.jpg"
        >Gedung Rektorat Universitas Mulawarman</a
      >
      © Arief Rahman Saan (Ezagren), 2012. Digunakan dengan atribusi.
    </p>
    <p>Ukuran dan format foto disesuaikan untuk tampilan kartu.</p>
  </details>
</template>
