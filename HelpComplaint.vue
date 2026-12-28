<script setup lang="ts">
import { ref, computed } from "vue";
import { whatsapp, notice, error } from "./client.ts";
import { buildWaUrl, complaintWaMessage } from "./whatsapp.ts";

const categories = [
  "Gangguan Jaringan / Wi-Fi",
  "Kerusakan Perangkat / Komputer",
  "Kendala CCTV",
  "Keluhan Layanan",
];

const selectedCategory = ref(categories[0]);
const name = ref("");
const institution = ref("");
const location = ref("");
const detail = ref("");

const draftText = computed(() =>
  complaintWaMessage(selectedCategory.value, {
    name: name.value,
    institution: institution.value,
    location: location.value,
    detail: detail.value,
  }),
);

const waHref = computed(() => buildWaUrl(whatsapp.value, draftText.value));

async function copyDraft() {
  try {
    await navigator.clipboard.writeText(draftText.value);
    notice.value = "Template pesan WhatsApp disalin.";
  } catch {
    error.value =
      "Tidak dapat menyalin otomatis. Silakan salin dari kotak pratinjau.";
  }
}
</script>

<template>
  <section class="wb-help-wa" aria-labelledby="help-wa-title">
    <div class="wb-help-wa-head">
      <h2 id="help-wa-title">Laporkan kendala langsung ke WhatsApp</h2>
      <p>
        Pilih jenis kendala dan lengkapi data singkat di bawah. Teks pesan
        WhatsApp otomatis disusun agar tim teknis bisa langsung menindaklanjuti
        di obrolan WhatsApp.
      </p>
    </div>

    <div class="wb-help-wa-cats" role="radiogroup" aria-label="Jenis kendala">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        role="radio"
        :aria-checked="selectedCategory === cat"
        :class="['wb-cat-btn', { active: selectedCategory === cat }]"
        @click="selectedCategory = cat"
      >
        {{ cat }}
      </button>
    </div>

    <div class="wb-help-wa-grid">
      <div class="wb-help-wa-form">
        <div class="two">
          <label
            >Nama Anda
            <input
              v-model.trim="name"
              type="text"
              placeholder="Contoh: Budi Santoso"
              autocomplete="name"
            />
          </label>
          <label
            >Nama instansi / tempat
            <input
              v-model.trim="institution"
              type="text"
              placeholder="Contoh: SMKN 1 Balikpapan / Rumah"
            />
          </label>
        </div>
        <label
          >Lokasi / alamat
          <input
            v-model.trim="location"
            type="text"
            placeholder="Contoh: Gunung Samarinda, Balikpapan Utara"
          />
        </label>
        <label
          >Kendala jaringan atau perangkat
          <textarea
            v-model.trim="detail"
            rows="3"
            placeholder="Contoh: Wi-Fi ruang guru putus sejak pagi, lampu indikator router berkedip merah."
          ></textarea>
        </label>
      </div>

      <div class="wb-wa-preview">
        <div class="wb-wa-preview-head">
          <strong>Pratinjau pesan WhatsApp</strong>
          <small>Siap dikirim, bisa diedit lagi di WhatsApp</small>
        </div>
        <pre class="wb-wa-preview-body">{{ draftText }}</pre>
        <div class="actions">
          <a
            class="btn accent"
            :href="waHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            Kirim ke WhatsApp
          </a>
          <button type="button" class="plain" @click="copyDraft">
            Salin teks
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
