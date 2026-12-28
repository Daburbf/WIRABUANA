<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useRoute } from "vue-router";
import { find, list, whatsapp, notice, error, api } from "./client.ts";
import { money, localTime } from "./shared.ts";
import { buildWaUrl, serviceWaMessage, productWaMessage } from "./whatsapp.ts";
import mark from "./media/wb-mark.png";

const route = useRoute();

const selectedRow = computed(() => find(route.query.id));
const isProduct = computed(
  () => route.query.kind === "produk" || selectedRow.value?.kind === "Produk",
);

const serviceTitle = computed(
  () =>
    selectedRow.value?.title ||
    String(route.query.service || "") ||
    "Konsultasi & Pemesanan Layanan",
);

const serviceUnit = computed(
  () =>
    selectedRow.value?.unit ||
    String(route.query.unit || "") ||
    (isProduct.value ? "Wirabuana Computer" : "Wirabuana Network Solution"),
);

const serviceDesc = computed(
  () =>
    selectedRow.value?.text ||
    "Lengkapi formulir di bawah agar tim teknis dan admin Wirabuana dapat langsung menyiapkan estimasi dan jadwal penanganan.",
);

const isNetwork = computed(() => {
  const t = (serviceTitle.value + " " + serviceUnit.value).toLowerCase();
  return (
    !isProduct.value &&
    (serviceUnit.value === "Wirabuana Network Solution" ||
      /jaringan|cctv|server|survei|wi-fi|mikrotik|audit|managed/.test(t))
  );
});

const orderFlowSteps = computed(() => {
  if (isProduct.value) {
    return [
      {
        num: 1,
        title: "Isi detail perangkat",
        desc: "Tentukan jumlah unit, spesifikasi tambahan, dan lokasi pengiriman.",
      },
      {
        num: 2,
        title: "Kirim formulir pesanan",
        desc: "Data pesanan Anda langsung tersusun dan diteruskan ke admin kami.",
      },
      {
        num: 3,
        title: "Konfirmasi stok & harga",
        desc: "Tim mengecek ketersediaan stok serta memberikan rincian penawaran.",
      },
      {
        num: 4,
        title: "Pengujian & pengiriman",
        desc: "Perangkat diuji fungsi sebelum dikirim dan diserahterimakan.",
      },
    ];
  }
  if (isNetwork.value) {
    return [
      {
        num: 1,
        title: "Lengkapi data lokasi",
        desc: "Sampaikan lokasi bangunan, perkiraan titik, dan kebutuhan jaringan/CCTV.",
      },
      {
        num: 2,
        title: "Jadwalkan survei teknis",
        desc: "Tim menentukan waktu peninjauan lapangan di area Balikpapan dan sekitarnya.",
      },
      {
        num: 3,
        title: "Rancangan & estimasi",
        desc: "Kami menyusun topologi, kebutuhan material, dan rincian biaya.",
      },
      {
        num: 4,
        title: "Instalasi & pengujian",
        desc: "Pemasangan dikerjakan rapi lalu diuji bersama saat serah terima.",
      },
    ];
  }
  return [
    {
      num: 1,
      title: "Isi detail layanan",
      desc: "Cantumkan jenis perangkat, keluhan, serta pilihan lokasi penanganan.",
    },
    {
      num: 2,
      title: "Kirim pesanan",
      desc: "Formulir yang Anda isi otomatis diteruskan ke tim teknis Wirabuana.",
    },
    {
      num: 3,
      title: "Diagnosa & estimasi",
      desc: "Teknisi memeriksa kondisi perangkat dan mengonfirmasi biaya pengerjaan.",
    },
    {
      num: 4,
      title: "Pengerjaan & serah terima",
      desc: "Perangkat dikerjakan sesuai persetujuan dan diuji kembali bersama Anda.",
    },
  ];
});

const steps = [
  { id: 1, title: "Data Pemesan" },
  { id: 2, title: "Detail Pesanan" },
  { id: 3, title: "Konfirmasi & Kirim" },
];

const step = ref(1);
const busy = ref(false);
const minSchedule = localTime(new Date().toISOString());

const form = ref({
  name: "",
  contact: "",
  institution: "",
  location: "",
  serviceMode: "Kunjungan teknisi di Balikpapan",
  device: "",
  qty: 1,
  schedule: "",
  detail: "",
});

watch(
  () => route.fullPath,
  () => {
    step.value = 1;
  },
);

const backToCatalog = computed(() =>
  isProduct.value
    ? "/pengadaan"
    : isNetwork.value
      ? "/layanan-jaringan"
      : "/layanan-komputer",
);
const otherServices = computed(() =>
  list(isProduct.value ? "Produk" : "Layanan")
    .filter((r) => r.id !== selectedRow.value?.id)
    .slice(0, 3),
);

const generatedMessage = computed(() => {
  if (isProduct.value) {
    return productWaMessage(
      [{ title: serviceTitle.value, qty: form.value.qty || 1 }],
      {
        name: form.value.name,
        institution: [form.value.institution, form.value.location]
          .filter(Boolean)
          .join(" - "),
        detail: [
          form.value.contact ? `Kontak: ${form.value.contact}` : "",
          form.value.detail,
        ]
          .filter(Boolean)
          .join("\n"),
      },
    );
  }
  return serviceWaMessage(serviceTitle.value, serviceUnit.value, {
    name: form.value.name,
    institution: form.value.institution,
    location: [form.value.location, form.value.serviceMode]
      .filter(Boolean)
      .join(" · "),
    device: form.value.device,
    schedule: form.value.schedule,
    detail: [
      form.value.contact ? `Kontak: ${form.value.contact}` : "",
      form.value.detail,
    ]
      .filter(Boolean)
      .join("\n"),
  });
});

const waHref = computed(() =>
  buildWaUrl(whatsapp.value, generatedMessage.value),
);

function nextStep() {
  if (step.value === 1) {
    if (!form.value.name.trim()) {
      error.value = "Mohon isi nama lengkap Anda.";
      return;
    }
    if (form.value.contact.trim().length < 5) {
      error.value = "Mohon isi nomor telepon aktif.";
      return;
    }
  }
  if (step.value === 2 && !form.value.detail.trim()) {
    error.value = "Mohon jelaskan kebutuhan atau kendala Anda.";
    return;
  }
  error.value = "";
  if (step.value < 3) step.value++;
}

function prevStep() {
  error.value = "";
  if (step.value > 1) step.value--;
}

async function submitOrder() {
  if (!form.value.name.trim() || !form.value.detail.trim()) {
    error.value = "Lengkapi data pemesan dan detail pesanan terlebih dahulu.";
    return;
  }
  window.open(waHref.value, "_blank", "noopener,noreferrer");
  busy.value = true;
  try {
    await api("submit", {
      type: isProduct.value ? "Pesanan" : isNetwork.value ? "Survei" : "Servis",
      unit: serviceUnit.value,
      service: serviceTitle.value,
      name: form.value.name.trim(),
      contact: form.value.contact.trim(),
      location:
        [form.value.institution, form.value.location]
          .filter(Boolean)
          .join(", ") || form.value.serviceMode,
      device: isProduct.value
        ? `${serviceTitle.value} (${form.value.qty} unit)`
        : form.value.device.trim(),
      schedule: form.value.schedule,
      text: form.value.detail.trim(),
    });
    notice.value =
      "Pesanan tercatat dan obrolan langsung dibuka dengan detail isian Anda.";
  } catch {
    notice.value = "Obrolan langsung dibuka dengan detail pesanan Anda.";
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="wb-order-page">
    <div class="wb-order-hero">
      <div class="wb-order-hero-copy">
        <p class="wb-section-kicker">{{ serviceUnit }}</p>
        <h1>{{ serviceTitle }}</h1>
        <p class="wb-order-desc">{{ serviceDesc }}</p>
        <div class="wb-order-badges">
          <span v-if="isProduct && selectedRow?.price" class="wb-order-pill">
            Estimasi: {{ money(selectedRow.price) }}
          </span>
          <span v-if="selectedRow?.location" class="wb-order-pill">
            {{ selectedRow.location }}
          </span>
          <span class="wb-order-pill">Balikpapan &amp; Sekitarnya</span>
        </div>
      </div>
      <div class="wb-order-hero-side">
        <RouterLink class="wb-order-back" :to="backToCatalog">
          ← Kembali ke katalog
        </RouterLink>
      </div>
    </div>

    <section class="wb-flow-section" aria-label="Alur pemesanan layanan">
      <div class="wb-flow-head wb-flow-head-center">
        <p class="wb-section-kicker">Alur pengerjaan</p>
        <h2>Empat tahap pemesanan &amp; penanganan</h2>
        <p class="section-sub">
          Proses jelas mulai dari pengisian formulir hingga serah terima hasil
          pekerjaan.
        </p>
      </div>

      <ol class="wb-rail-flow">
        <li v-for="s in orderFlowSteps" :key="s.num" class="wb-rail-step">
          <div class="wb-rail-top">
            <span class="wb-rail-circle" aria-hidden="true">{{ s.num }}</span>
            <span class="wb-rail-dash" aria-hidden="true"></span>
            <span class="wb-rail-dot" aria-hidden="true"></span>
          </div>
          <div class="wb-rail-body">
            <small class="wb-rail-tag">Tahap {{ s.num }}</small>
            <h3>{{ s.title }}</h3>
            <p>{{ s.desc }}</p>
          </div>
        </li>
      </ol>
    </section>

    <section class="wb-wiz-section" aria-labelledby="order-form-title">
      <div class="wb-wiz-card">
        <aside class="wb-wiz-rail" aria-label="Tahapan pemesanan">
          <div class="wb-wiz-brand">
            <img :src="mark" width="225" height="144" alt="" />
            <span>WIRABUANA</span>
          </div>
          <h2 id="order-form-title" class="wb-wiz-title">
            {{ isProduct ? "Pesan perangkat" : "Pesan layanan" }}
          </h2>
          <ol class="wb-wiz-steps">
            <li
              v-for="s in steps"
              :key="s.id"
              :class="[
                'wb-wiz-step',
                { done: step > s.id, active: step === s.id },
              ]"
            >
              <button
                type="button"
                class="wb-wiz-step-btn"
                @click="step = s.id"
              >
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
          @submit.prevent="step < 3 ? nextStep() : submitOrder()"
        >
          <div v-if="step === 1" class="wb-wiz-pane">
            <p class="wb-wiz-eyebrow">DATA PEMESAN</p>
            <div class="wb-wiz-grid-2">
              <label class="wb-wiz-field">
                <span>Nama lengkap</span>
                <input
                  v-model.trim="form.name"
                  type="text"
                  required
                  placeholder="Contoh: Andi Pratama"
                  autocomplete="name"
                />
              </label>
              <label class="wb-wiz-field">
                <span>Nomor telepon aktif</span>
                <input
                  v-model.trim="form.contact"
                  type="text"
                  required
                  minlength="5"
                  placeholder="08xx-xxxx-xxxx"
                />
              </label>
            </div>

            <p class="wb-wiz-eyebrow">INSTANSI &amp; LOKASI</p>
            <div class="wb-wiz-grid-2">
              <label class="wb-wiz-field">
                <span>Nama instansi / perusahaan / rumah</span>
                <input
                  v-model.trim="form.institution"
                  type="text"
                  placeholder="Contoh: SMKN 1 Balikpapan / Pribadi"
                />
              </label>
              <label class="wb-wiz-field">
                <span>Alamat / area lokasi</span>
                <input
                  v-model.trim="form.location"
                  type="text"
                  placeholder="Contoh: Balikpapan Utara"
                />
              </label>
            </div>
          </div>

          <div v-else-if="step === 2" class="wb-wiz-pane">
            <p class="wb-wiz-eyebrow">DETAIL PESANAN</p>
            <div v-if="isProduct" class="wb-wiz-grid-2">
              <label class="wb-wiz-field">
                <span>Perangkat dipilih</span>
                <input :value="serviceTitle" type="text" readonly />
              </label>
              <label class="wb-wiz-field">
                <span>Jumlah unit</span>
                <input
                  v-model.number="form.qty"
                  type="number"
                  min="1"
                  max="500"
                  required
                />
              </label>
            </div>

            <div v-else class="wb-wiz-grid-2">
              <label class="wb-wiz-field">
                <span>{{
                  isNetwork
                    ? "Area / jumlah ruangan atau titik"
                    : "Jenis & model perangkat"
                }}</span>
                <input
                  v-model.trim="form.device"
                  type="text"
                  :placeholder="
                    isNetwork
                      ? 'Contoh: Gedung 2 lantai, 6 titik kamera'
                      : 'Contoh: Laptop Lenovo ThinkPad / Printer Epson L3210'
                  "
                />
              </label>
              <label class="wb-wiz-field">
                <span>Rencana jadwal (opsional)</span>
                <input
                  v-model="form.schedule"
                  type="datetime-local"
                  :min="minSchedule"
                />
              </label>
            </div>

            <label v-if="!isProduct" class="wb-wiz-field">
              <span>Metode penanganan</span>
              <select v-model="form.serviceMode">
                <option value="Kunjungan teknisi di Balikpapan">
                  Kunjungan teknisi ke lokasi (Balikpapan)
                </option>
                <option value="Datang ke workshop Strat 2">
                  Datang ke workshop Strat 2 Balikpapan
                </option>
                <option value="Diskusikan dengan admin">
                  Diskusikan dengan admin
                </option>
              </select>
            </label>

            <label class="wb-wiz-field">
              <span>{{
                isProduct
                  ? "Spesifikasi atau catatan tambahan"
                  : "Jelaskan kebutuhan atau kendala Anda"
              }}</span>
              <textarea
                v-model.trim="form.detail"
                rows="4"
                required
                :placeholder="
                  isProduct
                    ? 'Contoh: Butuh RAM 16GB, SSD 512GB, dan instalasi aplikasi kantor.'
                    : 'Jelaskan detail pekerjaan atau gejala perangkat agar tim kami siap menangani.'
                "
              ></textarea>
            </label>
          </div>

          <div v-else class="wb-wiz-pane">
            <p class="wb-wiz-eyebrow">RINGKASAN PESANAN</p>
            <dl class="wb-order-summary">
              <div>
                <dt>{{ isProduct ? "Perangkat" : "Layanan" }}</dt>
                <dd>{{ serviceTitle }}</dd>
              </div>
              <div v-if="isProduct">
                <dt>Jumlah</dt>
                <dd>{{ form.qty }} unit</dd>
              </div>
              <div>
                <dt>Pemesan</dt>
                <dd>{{ form.name }} ({{ form.contact }})</dd>
              </div>
              <div v-if="form.institution || form.location">
                <dt>Instansi / Lokasi</dt>
                <dd>
                  {{
                    [form.institution, form.location]
                      .filter(Boolean)
                      .join(" · ")
                  }}
                </dd>
              </div>
              <div v-if="form.device">
                <dt>{{ isNetwork ? "Area / Titik" : "Perangkat" }}</dt>
                <dd>{{ form.device }}</dd>
              </div>
              <div>
                <dt>Catatan</dt>
                <dd>{{ form.detail }}</dd>
              </div>
            </dl>
            <p class="wb-wiz-hint">
              Saat Anda menekan <strong>Kirim Pesanan</strong>, seluruh data di
              atas otomatis masuk ke pesan obrolan langsung bersama admin kami.
            </p>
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
              <button
                v-else
                type="submit"
                class="wb-wiz-btn-next"
                :disabled="busy"
              >
                Kirim Pesanan →
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>

    <section v-if="otherServices.length" class="wb-order-related">
      <div class="spread wb-band-head">
        <div>
          <p class="wb-section-kicker">Pilihan lainnya</p>
          <h2>{{ isProduct ? "Perangkat lainnya" : "Layanan lainnya" }}</h2>
        </div>
        <RouterLink class="wb-inline-link" :to="backToCatalog">
          Lihat semua katalog
        </RouterLink>
      </div>
      <div class="wb-service-grid">
        <RouterLink
          v-for="(item, idx) in otherServices"
          :key="item.id"
          :to="{
            path: '/pesan',
            query: {
              id: item.id,
              kind: isProduct ? 'produk' : 'layanan',
            },
          }"
          class="wb-service-card"
        >
          <div class="wb-service-card-top">
            <span class="wb-service-num">0{{ idx + 1 }}</span>
            <span class="wb-channel-arrow" aria-hidden="true">→</span>
          </div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.text }}</p>
          <span class="wb-service-cta">Pesan sekarang →</span>
        </RouterLink>
      </div>
    </section>
  </section>
</template>
