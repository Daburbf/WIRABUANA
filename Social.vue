<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from "vue";
import { api, notice } from "./client.ts";
import {
  draft,
  lineage,
  units,
  mediaKinds,
  editorial,
  type Row,
} from "./shared.ts";
const props = defineProps<{ rows: Row[]; source?: Row; live: boolean }>();
const emit = defineEmits(["reload"]);
const sources = computed(() =>
  props.rows.filter((r) => mediaKinds.includes(r.kind) && !r.archived),
);
const id = ref(
  props.source?.id ||
    sources.value.find((s) => s.kind === "Proyek")?.id ||
    sources.value[0]?.id,
);
const source = computed(() => sources.value.find((r) => r.id === id.value));
const job = ref<Row>({}),
  preview = ref(""),
  month = ref(""),
  query = ref("");
const calendarMonth = ref(
  new Date(Date.now() + 28800000).toISOString().slice(0, 7),
);
const first = computed(() => new Date(calendarMonth.value + "-01T00:00:00Z"));
const days = computed(() =>
  new Date(
    Date.UTC(first.value.getUTCFullYear(), first.value.getUTCMonth() + 1, 0),
  ).getUTCDate(),
);
function day(n: number) {
  return calendarMonth.value + "-" + String(n).padStart(2, "0");
}
function shiftMonth(delta: number) {
  let next = new Date(first.value);
  next.setUTCMonth(next.getUTCMonth() + delta);
  calendarMonth.value = next.toISOString().slice(0, 7);
  month.value = calendarMonth.value;
}
function chooseDay(n: number) {
  job.value.time = day(n) + "T" + (job.value.time?.slice(-5) || "09:00");
  month.value = day(n);
}
const jobs = computed(() =>
  props.rows
    .filter(
      (j) =>
        j.kind === "Jadwal" &&
        j.time.startsWith(month.value) &&
        [j.title, j.status]
          .join(" ")
          .toLowerCase()
          .includes(query.value.toLowerCase()),
    )
    .sort((a, b) => a.time.localeCompare(b.time)),
);
function generate() {
  if (source.value)
    job.value = {
      ...draft(props.rows, source.value),
      source: id.value,
      template:
        ({ Album: "Magang", Produk: "Produk", Layanan: "Servis" } as Row)[
          source.value.kind
        ] || "Proyek",
      photos: props.rows
        .filter(
          (f) =>
            f.kind === "Foto" && f.parent === id.value && f.ig && !f.archived,
        )
        .slice(0, 4)
        .map((f) => f.id),
    };
}
watch(id, generate, { immediate: true, flush: "sync" });
let timer: number,
  seq = 0;
function update() {
  const n = ++seq;
  clearTimeout(timer);
  timer = window.setTimeout(async () => {
    const blob = await api("manage/art", job.value);
    if (blob && seq === n) {
      URL.revokeObjectURL(preview.value);
      preview.value = URL.createObjectURL(blob);
    }
  }, 350);
}
watch(
  () =>
    JSON.stringify([
      job.value.title,
      job.value.photos,
      job.value.template,
      job.value.unit,
      job.value.x,
      job.value.y,
    ]),
  update,
  { immediate: true },
);
onUnmounted(() => {
  clearTimeout(timer);
  URL.revokeObjectURL(preview.value);
});
async function send(r: Row, command?: string) {
  if (await api("manage/job", { ...r, command })) {
    emit("reload");
    generate();
    notice.value = "Jadwal diperbarui.";
  }
}
function edit(r: Row) {
  id.value = r.source;
  job.value = { ...r, review: false };
  window.scrollTo(0, 0);
}
</script>
<template>
  <p>
    {{
      live
        ? "Publikasi langsung aktif."
        : "Mode simulasi. Tidak ada unggahan yang dikirim ke Instagram."
    }}
  </p>
  <section>
    <div class="spread filters">
      <button
        type="button"
        class="plain small-btn"
        aria-label="Bulan sebelumnya"
        @click="shiftMonth(-1)"
      >
        Sebelumnya</button
      ><strong
        >{{
          first.toLocaleString("id-ID", {
            month: "long",
            year: "numeric",
            timeZone: "Asia/Makassar",
          })
        }}
        WITA</strong
      ><button
        type="button"
        class="plain small-btn"
        aria-label="Bulan berikutnya"
        @click="shiftMonth(1)"
      >
        Berikutnya
      </button>
    </div>
    <div v-if="calendarMonth" class="calendar">
      <strong v-for="d in ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']">{{
        d
      }}</strong
      ><span v-for="n in first.getUTCDay()"></span>
      <button
        v-for="n in days"
        :key="n"
        type="button"
        :class="{ chosen: month === day(n) }"
        @click="chooseDay(n)"
        :aria-label="'Pilih ' + day(n)"
      >
        {{ n
        }}<small
          v-if="
            rows.some(
              (r) =>
                r.kind === 'Jadwal' &&
                r.time.startsWith(day(n)) &&
                r.status !== 'Dibatalkan',
            )
          "
          >●</small
        >
      </button>
    </div>
  </section>
  <div class="two">
    <form class="sheet" @submit.prevent="send(job)">
      <label
        >Sumber<select v-model="id">
          <option v-for="r in sources" :value="r.id">
            {{
              lineage(rows, r)
                .map((x) => x.title)
                .join(" / ")
            }}
          </option>
        </select></label
      >
      <label
        >Templat<select v-model="job.template">
          <option
            v-for="s in ['Proyek', 'Magang', 'Servis', 'Produk', 'Hari besar']"
          >
            {{ s }}
          </option>
        </select></label
      >
      <label
        >Unit<select v-model="job.unit">
          <option v-for="u in units.slice(0, 3)">{{ u }}</option>
        </select></label
      >
      <label
        v-for="f in rows.filter(
          (f) => f.kind === 'Foto' && f.ig && !f.archived && f.parent === id,
        )"
        ><input type="checkbox" v-model="job.photos" :value="f.id" />
        {{ f.title }}</label
      >
      <label
        >Fokus horizontal<input type="range" v-model.number="job.x" /></label
      ><label
        >Fokus vertikal<input type="range" v-model.number="job.y"
      /></label>
      <label>Judul<input required v-model="job.title" /></label
      ><label
        >Keterangan<textarea required v-model="job.caption"></textarea></label
      ><label>Tagar<input v-model="job.tags" /></label
      ><label>Teks alternatif<input required v-model="job.alt" /></label
      ><label>Ringkasan situs<textarea v-model="job.summary"></textarea></label>
      <button type="button" class="plain" @click="generate">
        Buat ulang dari sumber
      </button>
      <label
        >Tanggal dan waktu pertama (WITA)<input
          required
          type="datetime-local"
          v-model="job.time"
      /></label>
      <label
        >Pengulangan<select v-model="job.repeat">
          <option>Sekali</option>
          <option
            v-for="(d, n) in [
              'Minggu',
              'Senin',
              'Selasa',
              'Rabu',
              'Kamis',
              'Jumat',
              'Sabtu',
            ]"
            :value="String(n)"
          >
            Setiap {{ d }}
          </option>
          <option>Tahunan</option>
        </select></label
      >
      <label v-if="job.repeat === 'Tahunan'"
        >Tanggal hari besar terverifikasi per tahun, pisahkan dengan koma<input
          required
          placeholder="TTTT-BB-HH,TTTT-BB-HH"
          v-model="job.dates"
      /></label>
      <label
        ><input type="checkbox" required v-model="job.review" />
        {{ editorial.review }} Saya menyetujui jadwal ini.</label
      >
      <button>Simpan jadwal</button>
    </form>
    <div>
      <div class="sticky">
        <img class="poster" v-if="preview" :src="preview" :alt="job.alt" /><a
          v-if="preview"
          :href="preview"
          download="wirabuana.jpg"
          >Unduh gambar JPEG</a
        >
      </div>
    </div>
  </div>
  <h2>Daftar jadwal</h2>
  <div class="actions filters">
    <button @click="month = ''">
      {{ month ? "Lihat semua jadwal" : "Semua tanggal" }}</button
    ><strong>{{ month }}</strong
    ><input
      type="search"
      placeholder="Cari judul atau status"
      v-model="query"
    /><button @click="emit('reload')">Muat ulang</button>
  </div>
  <p v-if="!jobs.length">Belum ada jadwal.</p>
  <section class="entry" v-for="j in jobs">
    <strong>{{ j.time.replace("T", " ") }} · {{ j.title }}</strong>
    <p>{{ j.status }} {{ j.external }} {{ j.note }}</p>
    <div
      class="actions"
      v-if="['Menunggu', 'Jeda', 'Gagal'].includes(j.status)"
    >
      <button @click="edit(j)">Ubah jadwal</button
      ><button @click="send(j, j.status === 'Jeda' ? 'Menunggu' : 'Jeda')">
        {{ j.status === "Jeda" ? "Lanjutkan" : "Jeda" }}</button
      ><button @click="send(j, 'Dibatalkan')">Batalkan</button>
    </div>
  </section>
</template>
