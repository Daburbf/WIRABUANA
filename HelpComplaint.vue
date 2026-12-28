<script setup lang="ts">
import { ref, computed } from "vue";
import { whatsapp, notice, error } from "./client.ts";
import { buildWaUrl, complaintWaMessage } from "./whatsapp.ts";
import mark from "./media/wb-mark.png";

const categories = [
  "Gangguan Jaringan / Wi-Fi",
  "Kerusakan Perangkat / Komputer",
  "Kendala CCTV",
  "Keluhan Layanan",
];

const steps = [
  { id: 1, title: "Data Pelapor" },
  { id: 2, title: "Detail Kendala" },
  { id: 3, title: "Konfirmasi" },
];

const step = ref(1);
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

function nextStep() {
  if (step.value === 1 && !name.value.trim()) {
    error.value = "Mohon isi nama Anda terlebih dahulu.";
    return;
  }
  if (step.value === 2 && !detail.value.trim()) {
    error.value = "Mohon jelaskan kendala yang dialami.";
    return;
  }
  error.value = "";
  if (step.value < 3) step.value++;
}

function prevStep() {
  error.value = "";
  if (step.value > 1) step.value--;
}

function sendToWhatsApp() {
  if (!name.value.trim() || !detail.value.trim()) {
    error.value = "Lengkapi nama dan detail kendala sebelum mengirim.";
    return;
  }
  window.open(waHref.value, "_blank", "noopener,noreferrer");
  notice.value = "Membuka WhatsApp dengan pesan laporan Anda.";
}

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
  <section class="wb-wiz-section" aria-labelledby="help-wa-title">
    <div class="wb-wiz-card">
      <aside class="wb-wiz-rail" aria-label="Tahapan laporan">
        <div class="wb-wiz-brand">
          <img :src="mark" width="225" height="144" alt="" />
          <span>WIRABUANA</span>
        </div>
        <h2 id="help-wa-title" class="wb-wiz-title">Laporkan kendala</h2>
        <ol class="wb-wiz-steps">
          <li
            v-for="s in steps"
            :key="s.id"
            :class="[
              'wb-wiz-step',
              { done: step > s.id, active: step === s.id },
            ]"
          >
            <button type="button" class="wb-wiz-step-btn" @click="step = s.id">
              <span class="wb-wiz-circle" aria-hidden="true">
                <template v-if="step > s.id">✓</template>
                <template v-else>{{ s.id }}</template>
              </span>
              <span class="wb-wiz-label">{{ s.title }}</span>
            </button>
          </li>
        </ol>
      </aside>

      <form
        class="wb-wiz-main"
        @submit.prevent="step < 3 ? nextStep() : sendToWhatsApp()"
      >
        <div v-if="step === 1" class="wb-wiz-pane">
          <p class="wb-wiz-eyebrow">DATA PELAPOR</p>
          <div class="wb-wiz-grid-2">
            <label class="wb-wiz-field">
              <span>Nama Anda</span>
              <input
                v-model.trim="name"
                type="text"
                required
                placeholder="Contoh: Budi Santoso"
                autocomplete="name"
              />
            </label>
            <label class="wb-wiz-field">
              <span>Nama instansi / tempat</span>
              <input
                v-model.trim="institution"
                type="text"
                placeholder="Contoh: SMKN 1 Balikpapan / Rumah"
              />
            </label>
          </div>

          <p class="wb-wiz-eyebrow">LOKASI PENANGANAN</p>
          <label class="wb-wiz-field">
            <span>Alamat / area lokasi</span>
            <input
              v-model.trim="location"
              type="text"
              placeholder="Contoh: Gunung Samarinda, Balikpapan Utara"
            />
          </label>
        </div>

        <div v-else-if="step === 2" class="wb-wiz-pane">
          <p class="wb-wiz-eyebrow">KATEGORI KENDALA</p>
          <div class="wb-wiz-cats" role="radiogroup" aria-label="Jenis kendala">
            <button
              v-for="cat in categories"
              :key="cat"
              type="button"
              role="radio"
              :aria-checked="selectedCategory === cat"
              :class="['wb-wiz-cat', { active: selectedCategory === cat }]"
              @click="selectedCategory = cat"
            >
              {{ cat }}
            </button>
          </div>

          <p class="wb-wiz-eyebrow">URAIAN KENDALA</p>
          <label class="wb-wiz-field">
            <span>Jelaskan gangguan jaringan, perangkat, atau CCTV</span>
            <textarea
              v-model.trim="detail"
              rows="4"
              required
              placeholder="Contoh: Wi-Fi ruang guru putus sejak pagi, lampu indikator router berkedip merah."
            ></textarea>
          </label>
        </div>

        <div v-else class="wb-wiz-pane">
          <p class="wb-wiz-eyebrow">RINGKASAN LAPORAN</p>
          <dl class="wb-order-summary">
            <div>
              <dt>Kategori</dt>
              <dd>{{ selectedCategory }}</dd>
            </div>
            <div>
              <dt>Nama</dt>
              <dd>{{ name }}</dd>
            </div>
            <div v-if="institution">
              <dt>Instansi / Tempat</dt>
              <dd>{{ institution }}</dd>
            </div>
            <div v-if="location">
              <dt>Lokasi</dt>
              <dd>{{ location }}</dd>
            </div>
            <div>
              <dt>Kendala</dt>
              <dd>{{ detail }}</dd>
            </div>
          </dl>
        </div>

        <div class="wb-wiz-footer">
          <button
            v-if="step > 1"
            type="button"
            class="wb-wiz-btn-back"
            @click="prevStep"
          >
            Kembali
          </button>
          <div class="wb-wiz-footer-right">
            <button v-if="step < 3" type="submit" class="wb-wiz-btn-next">
              Lanjut
            </button>
            <button v-else type="submit" class="wb-wiz-btn-next">Kirim</button>
          </div>
        </div>
      </form>
    </div>
  </section>
</template>
