<script setup lang="ts">
import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import {
  api,
  list,
  find,
  items,
  change,
  fileData,
  error,
  notice,
  profile as p,
  whatsapp,
} from "./client.ts";
import { units, date, money, localTime, type Row } from "./shared.ts";
import {
  buildWaUrl,
  serviceWaMessage,
  productWaMessage,
  complaintWaMessage,
  internshipWaMessage,
  feedbackWaMessage,
} from "./whatsapp.ts";
import mark from "./media/wb-mark.png";

const printReceipt = () => {
  document.body.classList.add("receipt");
  window.print();
  document.body.classList.remove("receipt");
};

const props = defineProps<{ path: string }>();
const page = props.path;
const selected = find(useRoute().query.id);

const types: Row = {
  servis: "Servis",
  survei: "Survei",
  "daftar-magang": "Magang / PKL",
  saran: "Saran",
  keluhan: "Keluhan",
  keranjang: "Pesanan",
};

const locationOptions = computed(() =>
  page === "survei"
    ? ["Kunjungan survei di Balikpapan", "Diskusikan dengan admin"]
    : [
        "Datang ke lokasi Wirabuana",
        "Kunjungan teknisi di Balikpapan",
        "Diskusikan dengan admin",
      ],
);

const data = ref<Row>({
  type: types[page],
  unit: page === "daftar-magang" ? units[2] : units[+(page === "survei")],
  service: selected?.title || "",
  category: "Perangkat",
  program: "PKL / Prakerin SMK",
  participants: 1,
  location:
    page === "survei"
      ? "Kunjungan survei di Balikpapan"
      : "Diskusikan dengan admin",
});

const minSchedule = localTime(new Date().toISOString());
const filename = ref("");
const ticket = ref<Row>();
const access = ref<Row>({});
const busy = ref(false);
const message = ref("");
const file = ref<HTMLInputElement>();
const receipt = ref(false);
const ordering = page === "keranjang";
const service = ["servis", "survei"].includes(page);
const internship = page === "daftar-magang";
const helpWizard = ["keluhan", "saran"].includes(page);
const wizStep = ref(1);
const wizSteps = computed(() =>
  page === "keluhan"
    ? [
        { id: 1, title: "Data Pelapor" },
        { id: 2, title: "Detail Keluhan" },
        { id: 3, title: "Ringkasan & WA" },
      ]
    : [
        { id: 1, title: "Data Pengirim" },
        { id: 2, title: "Kritik & Saran" },
        { id: 3, title: "Ringkasan & WA" },
      ],
);

function nextWizStep() {
  if (wizStep.value === 1) {
    if (!String(data.value.name || "").trim()) {
      error.value = "Mohon isi nama Anda terlebih dahulu.";
      return;
    }
    if (String(data.value.contact || "").trim().length < 5) {
      error.value =
        "Mohon isi nomor WhatsApp atau surel aktif (min. 5 karakter).";
      return;
    }
  }
  if (wizStep.value === 2 && !String(data.value.text || "").trim()) {
    error.value =
      page === "keluhan"
        ? "Mohon tuliskan uraian keluhan Anda."
        : "Mohon tuliskan kritik atau saran Anda.";
    return;
  }
  error.value = "";
  if (wizStep.value < 3) wizStep.value++;
}

function prevWizStep() {
  error.value = "";
  if (wizStep.value > 1) wizStep.value--;
}

const total = computed(() =>
  items.value.reduce((sum, i) => sum + i.qty * (i.price || 0), 0),
);
const allPriced = computed(
  () => items.value.length > 0 && items.value.every((i) => !!i.price),
);

const waDraftText = computed(() => {
  if (ordering) {
    return productWaMessage(
      items.value.map((i) => ({ title: i.title, qty: i.qty })),
      {
        name: data.value.name,
        institution: data.value.text,
        detail: data.value.text,
      },
    );
  }
  if (internship) {
    return internshipWaMessage({
      name: data.value.name,
      institution: data.value.institution,
      major: data.value.major,
      program: data.value.program,
      participants: data.value.participants,
      detail: data.value.text,
    });
  }
  if (page === "keluhan") {
    return complaintWaMessage(data.value.category, {
      name: data.value.name,
      institution: data.value.related,
      location: data.value.location,
      detail: data.value.text,
    });
  }
  if (page === "saran") {
    return feedbackWaMessage({
      name: data.value.name,
      institution: data.value.related || data.value.contact,
      detail: data.value.text,
    });
  }
  return serviceWaMessage(
    data.value.service ||
      (page === "survei" ? "Survei Jaringan & CCTV" : "Servis Perangkat"),
    data.value.unit,
    {
      name: data.value.name,
      location: data.value.location,
      device: data.value.device,
      schedule: data.value.schedule,
      detail: data.value.text,
    },
  );
});

const waDirectHref = computed(() =>
  buildWaUrl(whatsapp.value, waDraftText.value),
);

function pickFile(e: Event) {
  filename.value = (e.target as HTMLInputElement).files?.[0]?.name || "";
}

function clearFile() {
  filename.value = "";
  if (file.value) file.value.value = "";
}

async function copyText(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text);
    notice.value = label + " disalin.";
  } catch {
    error.value = "Tidak dapat menyalin otomatis. Silakan salin manual.";
  }
}

async function send(openWa = false) {
  if (openWa) {
    window.open(waDirectHref.value, "_blank", "noopener,noreferrer");
  }
  busy.value = true;
  try {
    const picked = file.value?.files?.[0];
    const image = picked ? await fileData(picked) : null;
    const result = await api("submit", {
      ...data.value,
      image,
      fileName: picked?.name || "",
      items: items.value.map(({ id, qty }) => ({ id, qty })),
    });
    if (result) {
      ticket.value = result;
      access.value = { id: result.id, code: result.code };
      receipt.value = true;
      if (ordering) items.value.forEach((i) => change(i.id, 0));
      if (openWa) {
        notice.value = "Data tersimpan dan pesan WhatsApp sudah disiapkan.";
      }
      window.scrollTo(0, 0);
    }
  } catch (e) {
    error.value = (e as Error).message;
  } finally {
    busy.value = false;
  }
}

async function lookup(action = "") {
  busy.value = true;
  const result = await api("lookup", {
    ...access.value,
    message: message.value,
    action,
    offer: ticket.value?.offer,
  });
  if (result) {
    ticket.value = result;
    message.value = "";
  }
  busy.value = false;
}
</script>
<template>
  <article v-if="ticket" class="ticket-view" aria-live="polite">
    <div class="spread">
      <h2>
        {{ receipt ? "Bukti pengajuan" : "Rincian pengajuan" }} {{ ticket.id }}
      </h2>
      <span class="status-tag">{{ ticket.status }}</span>
    </div>
    <div v-if="receipt" class="note">
      <p>
        Simpan nomor pengajuan dan kode akses di bawah untuk memeriksa status.
        Jangan bagikan kode akses kepada orang lain.
      </p>
      <div class="receipt-codes">
        <div>
          <small>Nomor pengajuan</small>
          <strong>{{ ticket.id }}</strong>
          <button
            type="button"
            class="btn plain small-btn"
            @click="copyText(ticket.id, 'Nomor pengajuan')"
          >
            Salin nomor
          </button>
        </div>
        <div>
          <small>Kode akses</small>
          <strong class="mono-code">{{ access.code }}</strong>
          <button
            type="button"
            class="btn plain small-btn"
            @click="copyText(access.code, 'Kode akses')"
          >
            Salin kode
          </button>
        </div>
      </div>
      <div class="actions">
        <button type="button" @click="printReceipt">Cetak bukti</button>
      </div>
    </div>
    <dl class="detail-list">
      <div>
        <dt>Jenis</dt>
        <dd>{{ ticket.type }}</dd>
      </div>
      <div>
        <dt>Unit</dt>
        <dd>{{ ticket.unit }}</dd>
      </div>
      <div v-if="ticket.institution">
        <dt>Sekolah / perguruan tinggi</dt>
        <dd>{{ ticket.institution }}</dd>
      </div>
      <div v-if="ticket.major">
        <dt>Jurusan / program studi</dt>
        <dd>{{ ticket.major }}</dd>
      </div>
      <div v-if="ticket.program">
        <dt>Jenis program</dt>
        <dd>{{ ticket.program }}</dd>
      </div>
      <div v-if="ticket.participants">
        <dt>Jumlah peserta</dt>
        <dd>{{ ticket.participants }} orang</dd>
      </div>
      <div v-if="ticket.startDate || ticket.endDate">
        <dt>Periode magang</dt>
        <dd>
          {{
            [
              ticket.startDate && date(ticket.startDate),
              ticket.endDate && date(ticket.endDate),
            ]
              .filter(Boolean)
              .join(" sampai ")
          }}
        </dd>
      </div>
      <div v-if="ticket.evidence">
        <dt>Lampiran surat / berkas</dt>
        <dd>
          {{ ticket.fileName || "Berkas terunggah (privat untuk admin)" }}
        </dd>
      </div>
      <div v-if="ticket.service">
        <dt>Layanan</dt>
        <dd>{{ ticket.service }}</dd>
      </div>
      <div v-if="ticket.device">
        <dt>{{ ticket.type === "Survei" ? "Lokasi survei" : "Perangkat" }}</dt>
        <dd>{{ ticket.device }}</dd>
      </div>
      <div v-if="ticket.location">
        <dt>Pilihan lokasi</dt>
        <dd>{{ ticket.location }}</dd>
      </div>
      <div v-if="ticket.schedule">
        <dt>Jadwal</dt>
        <dd>{{ date(ticket.schedule) }} WITA</dd>
      </div>
      <div v-if="ticket.text">
        <dt>Uraian</dt>
        <dd>{{ ticket.text }}</dd>
      </div>
      <div v-if="ticket.diagnosis">
        <dt>Hasil pemeriksaan</dt>
        <dd>{{ ticket.diagnosis }}</dd>
      </div>
      <div v-if="ticket.resolution">
        <dt>Penyelesaian</dt>
        <dd>{{ ticket.resolution }}</dd>
      </div>
    </dl>
    <div v-if="ticket.items.length" class="ticket-items">
      <h3>Daftar perangkat</h3>
      <div v-for="i in ticket.items" :key="i.id" class="line-item">
        <span>{{ i.qty }} x {{ i.title }}</span>
        <strong>{{ money(i.price) }}</strong>
      </div>
      <div
        v-if="ticket.items.every((i: any) => i.price)"
        class="line-item total-row"
      >
        <span>Total</span>
        <strong>{{
          money(
            ticket.items.reduce((n: number, i: any) => n + i.qty * i.price, 0),
          )
        }}</strong>
      </div>
      <p v-if="p.payment">{{ p.payment }}</p>
    </div>
    <div v-if="ticket.price" class="offer-box">
      <small>Penawaran biaya</small>
      <h3>{{ money(ticket.price) }}</h3>
      <div class="actions" v-if="ticket.status === 'Menunggu persetujuan'">
        <button type="button" :disabled="busy" @click="lookup('Setuju')">
          Setujui biaya
        </button>
        <button
          type="button"
          class="plain"
          :disabled="busy"
          @click="lookup('Tolak')"
        >
          Tolak penawaran
        </button>
      </div>
    </div>
    <h3>Riwayat</h3>
    <section
      v-for="(h, idx) in ticket.history"
      :key="h.time + '-' + idx"
      class="entry"
    >
      <small>{{ date(h.time) }} WITA ({{ h.actor }})</small>
      <div class="entry-status">
        {{ h.status }} <strong v-if="h.price">{{ money(h.price) }}</strong>
      </div>
      <p v-if="h.message">{{ h.message }}</p>
    </section>
    <form class="sheet reply-form" @submit.prevent="lookup('Balas')">
      <label
        >Pesan untuk admin
        <textarea required v-model="message"></textarea>
      </label>
      <div class="actions">
        <button :disabled="busy">Kirim pesan</button>
        <button
          type="button"
          v-if="
            ticket.type === 'Keluhan' &&
            ['Selesai', 'Dibatalkan'].includes(ticket.status)
          "
          @click="lookup('Buka kembali')"
        >
          Buka kembali keluhan
        </button>
        <button type="button" class="plain" @click="lookup()">
          Perbarui status
        </button>
        <a
          v-if="p.wa"
          class="btn plain"
          :href="p.wa"
          target="_blank"
          rel="noopener noreferrer"
          >WhatsApp</a
        >
      </div>
    </form>
  </article>
  <form v-else-if="page === 'status'" class="sheet" @submit.prevent="lookup()">
    <p>Gunakan nomor pengajuan dan kode akses yang tertera pada bukti Anda.</p>
    <label
      >Nomor pengajuan
      <input
        required
        v-model.trim="access.id"
        placeholder="WB-..."
        autocomplete="off"
      />
    </label>
    <label
      >Kode akses
      <input
        type="password"
        required
        v-model.trim="access.code"
        autocomplete="off"
      />
    </label>
    <button :disabled="busy">Periksa status</button>
  </form>
  <section v-else-if="helpWizard" class="wb-wiz-section">
    <div class="wb-wiz-card">
      <aside class="wb-wiz-rail" aria-label="Tahapan formulir">
        <div class="wb-wiz-brand">
          <img :src="mark" width="225" height="144" alt="" />
          <span>WIRABUANA</span>
        </div>
        <h2 class="wb-wiz-title">
          {{ page === "keluhan" ? "Ajukan keluhan" : "Kritik & saran" }}
        </h2>
        <ol class="wb-wiz-steps">
          <li
            v-for="s in wizSteps"
            :key="s.id"
            :class="[
              'wb-wiz-step',
              { done: wizStep > s.id, active: wizStep === s.id },
            ]"
          >
            <button
              type="button"
              class="wb-wiz-step-btn"
              @click="wizStep = s.id"
            >
              <span class="wb-wiz-circle" aria-hidden="true">
                <template v-if="wizStep > s.id">✓</template>
                <template v-else>{{ s.id }}</template>
              </span>
              <span class="wb-wiz-label">{{ s.title }}</span>
            </button>
          </li>
        </ol>
      </aside>

      <form
        class="wb-wiz-main"
        @submit.prevent="wizStep < 3 ? nextWizStep() : send(true)"
      >
        <div v-if="wizStep === 1" class="wb-wiz-pane">
          <p class="wb-wiz-eyebrow">
            {{ page === "keluhan" ? "DATA PELAPOR" : "DATA PENGIRIM" }}
          </p>
          <div class="wb-wiz-grid-2">
            <label class="wb-wiz-field">
              <span>Nama lengkap</span>
              <input
                v-model.trim="data.name"
                type="text"
                required
                placeholder="Nama Anda"
                autocomplete="name"
              />
            </label>
            <label class="wb-wiz-field">
              <span>Nomor WhatsApp / surel</span>
              <input
                v-model.trim="data.contact"
                type="text"
                required
                minlength="5"
                placeholder="08xx / email@contoh.com"
              />
            </label>
          </div>

          <template v-if="page === 'keluhan'">
            <p class="wb-wiz-eyebrow">UNIT &amp; KATEGORI KELUHAN</p>
            <div class="wb-wiz-grid-2">
              <label class="wb-wiz-field">
                <span>Unit tujuan</span>
                <select v-model="data.unit">
                  <option v-for="u in units" :key="u">{{ u }}</option>
                </select>
              </label>
              <label class="wb-wiz-field">
                <span>Kategori</span>
                <select v-model="data.category">
                  <option
                    v-for="s in [
                      'Perangkat',
                      'Jaringan',
                      'Pesanan',
                      'Pelayanan',
                      'Lainnya',
                    ]"
                    :key="s"
                  >
                    {{ s }}
                  </option>
                </select>
              </label>
            </div>
            <label class="wb-wiz-field">
              <span>Instansi / nomor pengajuan terkait (opsional)</span>
              <input
                v-model.trim="data.related"
                type="text"
                placeholder="Contoh: SMKN 1 Balikpapan / WB-..."
              />
            </label>
          </template>

          <template v-else>
            <p class="wb-wiz-eyebrow">ASAL INSTANSI / AREA</p>
            <label class="wb-wiz-field">
              <span>Instansi atau area (opsional)</span>
              <input
                v-model.trim="data.related"
                type="text"
                placeholder="Contoh: Balikpapan Utara / SMKN 1"
              />
            </label>
          </template>
        </div>

        <div v-else-if="wizStep === 2" class="wb-wiz-pane">
          <p class="wb-wiz-eyebrow">
            {{ page === "keluhan" ? "URAIAN KELUHAN" : "ISI KRITIK DAN SARAN" }}
          </p>
          <label class="wb-wiz-field">
            <span>{{
              page === "keluhan"
                ? "Ceritakan kendala yang Anda alami"
                : "Tuliskan masukan Anda untuk peningkatan layanan"
            }}</span>
            <textarea
              v-model.trim="data.text"
              rows="5"
              required
              :placeholder="
                page === 'keluhan'
                  ? 'Jelaskan detail keluhan beserta lokasi atau perangkat terkait.'
                  : 'Tulis kritik atau saran Anda di sini...'
              "
            ></textarea>
          </label>

          <p class="wb-wiz-eyebrow">LAMPIRAN (OPSIONAL)</p>
          <div class="file-picker">
            <label class="btn plain file-trigger">
              Pilih foto bukti
              <input
                ref="file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                @change="pickFile"
              />
            </label>
            <span v-if="filename" class="file-name">{{ filename }}</span>
            <button
              v-if="filename"
              type="button"
              class="plain small-btn"
              @click="clearFile"
            >
              Hapus
            </button>
          </div>
        </div>

        <div v-else class="wb-wiz-pane">
          <p class="wb-wiz-eyebrow">RINGKASAN PESAN WHATSAPP</p>
          <p class="wb-wiz-hint">
            Saat Anda klik kirim, laporan akan tersimpan sekaligus langsung
            membuka WhatsApp dengan informasi yang sudah Anda isi.
          </p>
          <pre class="wb-wiz-preview">{{ waDraftText }}</pre>
        </div>

        <div class="wb-wiz-footer">
          <button
            v-if="wizStep > 1"
            type="button"
            class="wb-wiz-btn-back"
            @click="prevWizStep"
          >
            Kembali
          </button>
          <div class="wb-wiz-footer-right">
            <button
              v-if="wizStep === 3"
              type="button"
              class="wb-wiz-btn-back"
              @click="copyText(waDraftText, 'Pesan WhatsApp')"
            >
              Salin teks
            </button>
            <button v-if="wizStep < 3" type="submit" class="wb-wiz-btn-next">
              Lanjut
            </button>
            <button
              v-else
              type="submit"
              class="wb-wiz-btn-next"
              :disabled="busy"
            >
              Kirim ke WhatsApp →
            </button>
          </div>
        </div>
      </form>
    </div>
  </section>
  <template v-else>
    <template v-if="ordering">
      <div class="actions back-top">
        <RouterLink class="section-link" to="/layanan#produk"
          >Lihat daftar perangkat</RouterLink
        >
      </div>
      <p v-if="!items.length" class="empty-note">
        Belum ada perangkat dalam daftar permintaan Anda.
      </p>
      <div v-for="i in items" :key="i.id" class="cart-row">
        <div>
          <strong>{{ i.title }}</strong>
          <small>{{ money(i.price) }}</small>
        </div>
        <div class="actions qty-controls">
          <button
            type="button"
            class="plain qty-btn"
            @click="change(i.id, i.qty - 1)"
            aria-label="Kurangi jumlah"
          >
            -
          </button>
          <span class="qty-value">{{ i.qty }}</span>
          <button
            type="button"
            class="plain qty-btn"
            @click="change(i.id, i.qty + 1)"
            aria-label="Tambah jumlah"
          >
            +
          </button>
          <button type="button" class="plain" @click="change(i.id, 0)">
            Hapus
          </button>
        </div>
      </div>
      <h3 v-if="items.length" class="cart-total">
        {{
          allPriced && total
            ? "Perkiraan total " + money(total)
            : "Harga menunggu penawaran admin"
        }}
      </h3>
    </template>
    <form
      v-if="!ordering || items.length"
      class="sheet"
      @submit.prevent="send(false)"
    >
      <p v-if="internship" class="form-intro">
        Lengkapi data peserta dan unggah surat pengantar resmi dari sekolah atau
        kampus (format PDF atau foto). Setelah terkirim, Anda akan menerima
        nomor pengajuan dan kode akses untuk memantau status seleksi.
      </p>
      <template v-if="internship">
        <div class="two">
          <label
            >Asal sekolah atau perguruan tinggi
            <input
              required
              v-model="data.institution"
              placeholder="Contoh: SMK Negeri 1 Balikpapan"
            />
          </label>
          <label
            >Jurusan atau program studi
            <input
              required
              v-model="data.major"
              placeholder="Contoh: Teknik Komputer dan Jaringan"
            />
          </label>
        </div>
        <div class="two">
          <label
            >Jenis program
            <select v-model="data.program">
              <option>PKL / Prakerin SMK</option>
              <option>Magang Mahasiswa</option>
              <option>Kerja Praktik (KP)</option>
              <option>Kunjungan Industri / Observasi</option>
            </select>
          </label>
          <label
            >Jumlah peserta
            <input
              type="number"
              min="1"
              max="20"
              required
              v-model.number="data.participants"
            />
          </label>
        </div>
        <div class="two">
          <label
            >Tanggal mulai (opsional)
            <input type="date" v-model="data.startDate" />
          </label>
          <label
            >Tanggal selesai (opsional)
            <input
              type="date"
              :min="data.startDate || undefined"
              v-model="data.endDate"
            />
          </label>
        </div>
      </template>
      <label v-if="service || internship || page === 'keluhan'"
        >{{ internship ? "Bidang atau unit minat" : "Unit tujuan" }}
        <select v-model="data.unit" @change="data.service = ''">
          <option v-for="u in units" :key="u">{{ u }}</option>
        </select>
      </label>
      <template v-if="service">
        <label
          >Layanan
          <select v-model="data.service">
            <option value="">Diskusikan dengan admin</option>
            <option
              v-for="s in list('Layanan').filter((r) => r.unit === data.unit)"
              :key="s.id"
            >
              {{ s.title }}
            </option>
          </select>
        </label>
        <label
          >{{
            page === "servis" ? "Jenis dan model perangkat" : "Lokasi survei"
          }}
          <input required v-model="data.device" />
        </label>
        <label
          >Jadwal yang diinginkan (WITA, opsional)
          <input
            type="datetime-local"
            :min="minSchedule"
            v-model="data.schedule"
          />
        </label>
        <label
          >Lokasi layanan
          <select v-model="data.location">
            <option v-for="loc in locationOptions" :key="loc">
              {{ loc }}
            </option>
          </select>
        </label>
      </template>
      <template v-if="page === 'keluhan'">
        <label
          >Kategori
          <select v-model="data.category">
            <option
              v-for="s in [
                'Perangkat',
                'Jaringan',
                'Pesanan',
                'Pelayanan',
                'Lainnya',
              ]"
              :key="s"
            >
              {{ s }}
            </option>
          </select>
        </label>
        <label
          >Nomor pengajuan terkait (opsional)
          <input v-model="data.related" placeholder="WB-..." />
        </label>
      </template>
      <label
        >{{
          ordering
            ? "Nama instansi, alamat, atau catatan (opsional)"
            : internship
              ? "Daftar nama peserta (jika berkelompok) & keterampilan yang ingin dipelajari"
              : service
                ? "Gejala atau kebutuhan"
                : "Uraian"
        }}
        <textarea
          :required="!ordering"
          v-model="data.text"
          :placeholder="
            page === 'servis'
              ? 'Jelaskan kondisi perangkat dan kapan masalah mulai terjadi.'
              : page === 'survei'
                ? 'Jelaskan jumlah ruangan, lantai, atau area yang ingin dijangkau.'
                : internship
                  ? 'Sebutkan nama anggota jika lebih dari 1 orang, serta minat praktik (misal: servis laptop, jaringan LAN, CCTV).'
                  : ''
          "
        ></textarea>
      </label>
      <div v-if="!ordering" class="field-group">
        <span class="field-label">{{
          internship
            ? "Surat pengantar / proposal magang (PDF, JPG, PNG, atau WebP, maks. 6 MB)"
            : "Foto atau bukti (opsional, maksimum 6 MB)"
        }}</span>
        <div class="file-picker">
          <label class="btn plain file-trigger">
            {{ internship ? "Unggah surat pengantar" : "Pilih foto" }}
            <input
              ref="file"
              type="file"
              :accept="
                internship
                  ? 'application/pdf,image/jpeg,image/png,image/webp'
                  : 'image/jpeg,image/png,image/webp'
              "
              @change="pickFile"
            />
          </label>
          <span v-if="filename" class="file-name">{{ filename }}</span>
          <button
            v-if="filename"
            type="button"
            class="plain small-btn"
            @click="clearFile"
          >
            Hapus
          </button>
        </div>
      </div>
      <div class="two">
        <label
          >{{ internship ? "Nama pemohon / ketua kelompok" : "Nama" }}
          <input required v-model="data.name" autocomplete="name" />
        </label>
        <label
          >{{
            internship
              ? "Nomor WhatsApp atau surel aktif"
              : "Telepon atau surel"
          }}
          <input required minlength="5" v-model="data.contact" />
        </label>
      </div>
      <p class="form-note">
        Kontak Anda hanya digunakan untuk menindaklanjuti pengajuan ini.
        <RouterLink to="/bantuan">Baca panduan dan privasi</RouterLink>.
      </p>
      <div class="wb-wa-preview inline-preview">
        <div class="wb-wa-preview-head">
          <strong>Pesan otomatis WhatsApp</strong>
          <small
            >Teks menyesuaikan isian Anda agar langsung lanjut obrolan di
            WA</small
          >
        </div>
        <pre class="wb-wa-preview-body">{{ waDraftText }}</pre>
        <div class="actions">
          <a
            class="btn accent"
            :href="waDirectHref"
            target="_blank"
            rel="noopener noreferrer"
          >
            Lanjut obrolan di WhatsApp
          </a>
          <button
            type="button"
            class="plain"
            @click="copyText(waDraftText, 'Pesan WhatsApp')"
          >
            Salin teks WA
          </button>
        </div>
      </div>
      <div v-if="ordering" class="actions">
        <button
          v-if="allPriced && total"
          :disabled="busy"
          @click="data.type = 'Pesanan'"
        >
          Simpan ke sistem pesanan
        </button>
        <button
          :class="{ plain: allPriced && total }"
          :disabled="busy"
          @click="data.type = 'Penawaran'"
        >
          Simpan permintaan penawaran
        </button>
      </div>
      <button v-else class="plain" :disabled="busy">
        Simpan data {{ data.type.toLowerCase() }} ke sistem
      </button>
    </form>
  </template>
</template>
