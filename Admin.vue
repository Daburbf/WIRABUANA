<script setup lang="ts">
import { computed, ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { api, notice, error, fileData } from "./client.ts";
import {
  units,
  kinds,
  parents,
  mediaKinds,
  flows,
  lineage,
  date,
  money,
  type Row,
} from "./shared.ts";
import Social from "./Social.vue";
const router = useRouter(),
  password = ref(""),
  state = ref<Row>(),
  section = ref("Ringkasan"),
  query = ref(""),
  filter = ref(""),
  unit = ref(""),
  archived = ref(false),
  edit = ref<Row>(),
  message = ref(""),
  source = ref<Row>(),
  batch = ref<Row[]>([]),
  parent = ref(""),
  busy = ref(false),
  quickSchool = ref("");
const menus = ["Ringkasan", "Tiket", ...kinds, "Instagram", "Riwayat"];
const names: Row = {
  Tiket: "Pengajuan",
  Kemitraan: "Kerja sama",
  Proyek: "Proyek instalasi",
  Foto: "Pustaka media",
  Identitas: "Logo unit",
  Riwayat: "Jejak audit",
};
const fields: Row = {
  Profil:
    "headline history vision mission phone email wa instagram linkedin address hours payment",
  Layanan: "unit steps location",
  Proyek: "organization unit year start featured",
  Kemitraan: "activity unit year related",
  Produk: "category price stock",
  Angkatan: "cohortNo academic",
  Gelombang: "start end",
  Album: "unit",
  Berita: "start unit",
  Foto: "order x y cover hero web ig",
};
const labels: Row = {
  headline: "Judul beranda",
  history: "Riwayat",
  vision: "Visi",
  mission: "Misi",
  phone: "Telepon",
  email: "Surel",
  wa: "Tautan WhatsApp terverifikasi",
  instagram: "URL profil Instagram",
  linkedin: "URL profil LinkedIn",
  address: "Alamat",
  hours: "Jam buka",
  payment: "Petunjuk pembayaran",
  unit: "Unit",
  steps: "Tahapan",
  location: "Pilihan lokasi",
  start: "Tanggal mulai",
  end: "Tanggal selesai",
  featured: "Proyek pilihan",
  year: "Tahun",
  related: "Proyek terkait",
  category: "Kategori",
  price: "Harga (Rp)",
  stock: "Ketersediaan",
  academic: "Tahun ajaran",
  organization: "Nama instansi atau lokasi instalasi",
  activity: "Nama kegiatan kerja sama",
  cohortNo: "Nomor angkatan (jika diketahui)",
  order: "Urutan",
  x: "Fokus mendatar (%)",
  y: "Fokus tegak (%)",
  cover: "Jadikan sampul atau logo utama",
  hero: "Tampilkan foto proyek di beranda",
  web: "Izin penayangan di situs sudah diperoleh",
  ig: "Izin Instagram sudah diperoleh",
};
const rows = computed<Row[]>(() => state.value?.rows || []);
const by = (kind: string) => rows.value.filter((r) => r.kind === kind);
const label = (r: Row) =>
  lineage(rows.value, r)
    .map((x) =>
      [
        x.title,
        x.organization,
        x.activity,
        x.year,
        x.cohortNo && "Angkatan " + x.cohortNo,
      ]
        .filter(Boolean)
        .join(" · "),
    )
    .join(" / ");
const choices = computed(() =>
  section.value === "Foto"
    ? rows.value.filter((r) => mediaKinds.includes(r.kind))
    : by(parents[section.value]),
);
const matches = computed(() =>
  by(section.value)
    .filter(
      (r) =>
        !!r.archived === archived.value &&
        (!unit.value || unit.value === r.unit) &&
        (!filter.value ||
          r.type === filter.value ||
          r.status === filter.value ||
          r.parent === filter.value) &&
        [label(r), r.id, r.name, r.text, r.status, r.type]
          .join(" ")
          .toLowerCase()
          .includes(query.value.toLowerCase()),
    )
    .reverse(),
);
const priorities = computed(() =>
  rows.value
    .filter(
      (r) =>
        !r.archived &&
        ((r.kind === "Tiket" &&
          !["Selesai", "Dibatalkan"].includes(r.status)) ||
          (r.kind === "Album" && !r.published) ||
          (r.kind === "Jadwal" &&
            ["Gagal", "Periksa Meta", "Hapus di Instagram"].includes(
              r.status,
            ))),
    )
    .reverse(),
);
async function load() {
  const value = await api("admin");
  state.value = value;
  if (!value) {
    error.value = "";
    router.replace("/admin/masuk");
  } else router.replace("/admin");
}
onMounted(load);
async function login() {
  busy.value = true;
  if (await api("login", { password: password.value })) {
    password.value = "";
    await load();
  }
  busy.value = false;
}
function select(s: string, r?: Row) {
  section.value = s;
  query.value = filter.value = unit.value = parent.value = message.value = "";
  archived.value = false;
  edit.value = r ? JSON.parse(JSON.stringify(r)) : undefined;
  source.value = undefined;
  batch.value = [];
  notice.value = error.value = "";
  window.scrollTo(0, 0);
}
async function addSchool() {
  const result = await api("manage/save", {
    kind: "Sekolah",
    title: quickSchool.value,
    published: false,
  });
  if (result) {
    await load();
    edit.value!.parent = result.id;
    quickSchool.value = "";
    notice.value =
      "Sekolah tersimpan sebagai draf. Terbitkan setelah diperiksa.";
  }
}
function create(s: string, parentId = "") {
  select(s, {
    kind: s,
    title: "",
    unit: units[0],
    parent: parentId || undefined,
    published: false,
  });
}
async function save(action = "Simpan") {
  const r = edit.value!;
  busy.value = true;
  const result =
    r.kind === "Tiket"
      ? await api("manage/ticket", { ...r, action, message: message.value })
      : await api("manage/save", r);
  busy.value = false;
  if (result) {
    await load();
    const item = rows.value.find((x) => x.id === result.id);
    select(section.value, item);
    notice.value = "Perubahan tersimpan.";
  }
}
function social(r: Row) {
  select("Instagram");
  source.value = r;
}
async function upload(item: Row) {
  item.progress = "Membaca foto";
  try {
    const image = await fileData(item.file);
    item.progress = "Mengunggah";
    const saved = await api("manage/save", {
      kind: "Foto",
      title: item.title,
      parent: item.parent,
      x: 50,
      y: 50,
      image,
      web: false,
      ig: false,
      published: false,
    });
    if (!saved) throw Error(error.value);
    item.id = saved.id;
    item.progress = "Tersimpan";
  } catch (e) {
    item.progress = (e as Error).message;
    item.failed = true;
  }
}
async function drop(files: FileList | null, input?: HTMLInputElement) {
  if (!files || busy.value) return;
  const r = edit.value!;
  busy.value = true;
  batch.value = Array.from(files).map((file, i) => ({
    file,
    title: r.title + " - " + (i + 1),
    parent: r.id,
    progress: "Menunggu",
  }));
  if (input) input.value = "";
  for (const item of batch.value) await upload(item);
  await load();
  busy.value = false;
  notice.value = "Periksa hasil unggahan. Foto yang tersimpan masih privat.";
}
async function publish(ig = false, web = false) {
  const r = edit.value!;
  for (const item of batch.value.filter((x) => x.id)) {
    const photo = rows.value.find((x) => x.id === item.id);
    if (
      !(await api("manage/save", {
        ...photo,
        web: web || photo?.web,
        ig: ig || photo?.ig,
        published: web || photo?.published,
      }))
    )
      return;
  }
  await load();
  if (ig) social(r);
  else
    notice.value =
      "Izin tersimpan. Pastikan seluruh tingkat arsip sudah terbit.";
}
const nextKind: Row = {
  Sekolah: "Angkatan",
  Angkatan: "Gelombang",
  Gelombang: "Album",
};
const approved = ref(false);
</script>
<template>
  <div v-if="!state" class="wrap body">
    <RouterLink class="brand" to="/">Wirabuana</RouterLink>
    <form class="sheet" @submit.prevent="login">
      <h1>Masuk admin</h1>
      <label
        >Kata sandi<input
          type="password"
          required
          autocomplete="current-password"
          v-model="password" /></label
      ><button :disabled="busy">{{ busy ? "Memeriksa..." : "Masuk" }}</button>
    </form>
  </div>
  <div v-else class="dashboard">
    <aside>
      <RouterLink to="/" class="brand">Wirabuana</RouterLink>
      <div>
        <template v-for="s in menus"
          ><small v-if="s === 'Sekolah'">Dokumentasi · Magang & PKL</small
          ><button :class="{ selected: section === s }" @click="select(s)">
            {{ names[s] || s }}
          </button></template
        >
      </div>
      <button
        @click="
          api('logout', {}).then(() => {
            state = undefined;
            router.replace('/admin/masuk');
          })
        "
      >
        Keluar
      </button>
    </aside>
    <main>
      <div class="spread">
        <h1>{{ names[section] || section }}</h1>
        <button v-if="edit" @click="select(section)">Kembali ke daftar</button
        ><button
          v-else-if="
            kinds.includes(section) &&
            !['Profil', 'Foto', 'Identitas'].includes(section)
          "
          @click="create(section, filter)"
        >
          Tambah {{ section.toLowerCase() }}
        </button>
      </div>
      <template v-if="section === 'Ringkasan'"
        ><div class="actions filters">
          <button @click="select('Tiket')">Buka pengajuan</button
          ><button @click="select('Album')">Kelola album PKL</button
          ><button @click="select('Instagram')">Kalender Instagram</button>
        </div>
        <h2>Perlu ditindaklanjuti</h2>
        <p v-if="!priorities.length">
          Belum ada pengajuan atau publikasi yang perlu diperiksa.
        </p>
        <button
          class="line"
          v-for="r in priorities"
          @click="
            select(
              r.kind === 'Jadwal' ? 'Instagram' : r.kind,
              r.kind === 'Jadwal' ? undefined : r,
            )
          "
        >
          {{ r.type || r.kind }} · {{ r.name || label(r) }}
          <span>{{ r.status || "Draf" }}</span>
        </button></template
      >
      <Social
        v-else-if="section === 'Instagram'"
        :rows="rows"
        :source="source"
        :live="state.live"
        @reload="load"
      />
      <template v-else-if="section === 'Riwayat'"
        ><p class="entry" v-for="r in state.audit">
          {{ date(r.time) }} WITA · {{ r.actor }} · {{ r.action }} ·
          {{ r.target }}
        </p></template
      >
      <template v-else-if="!edit">
        <div class="actions filters">
          <input
            type="search"
            v-model="query"
            aria-label="Pencarian"
            placeholder="Cari nama, isi atau nomor"
          />
          <select
            v-if="section === 'Tiket' || choices.length"
            v-model="filter"
            aria-label="Filter"
          >
            <option value="">Semua</option>
            <option
              v-if="section === 'Tiket'"
              v-for="v in new Set([
                ...Object.keys(flows),
                ...by('Tiket').map((x) => x.status),
              ])"
            >
              {{ v }}
            </option>
            <option v-for="r in choices" :value="r.id">{{ label(r) }}</option>
          </select>
          <select
            v-model="unit"
            v-if="by(section).some((r) => r.unit)"
            aria-label="Unit"
          >
            <option value="">Semua unit</option>
            <option v-for="u in units">{{ u }}</option></select
          ><label
            ><input type="checkbox" v-model="archived" /> Diarsipkan</label
          >
        </div>
        <p v-if="section === 'Foto'">
          Untuk mengunggah, buka album, proyek, produk, layanan, berita, kerja
          sama atau logo unit.
        </p>
        <button v-for="r in matches" class="line" @click="select(section, r)">
          <img
            v-if="r.kind === 'Foto'"
            :src="'/mini/' + r.id"
            :alt="r.title"
          /><span>{{
            r.kind === "Tiket"
              ? r.type + " · " + r.name + " · " + r.id
              : label(r)
          }}</span
          ><small>{{
            r.status ||
            (r.published && (r.kind !== "Foto" || r.web) ? "Terbit" : "Draf")
          }}</small>
        </button>
        <p v-if="!matches.length">Belum ada data yang sesuai.</p></template
      >
      <template v-else>
        <form class="sheet" @submit.prevent="save()">
          <template v-if="section === 'Tiket'">
            <h2>{{ edit.type }} · {{ edit.id }}</h2>
            <p>
              {{ edit.name }} · {{ edit.contact }}<br />
              <template v-if="edit.institution">
                {{ edit.institution }} · {{ edit.major }} · {{ edit.program }}
                {{
                  edit.participants ? "· " + edit.participants + " orang" : ""
                }}
                <br />
                <template v-if="edit.startDate || edit.endDate">
                  Periode: {{ edit.startDate || "-" }} s/d
                  {{ edit.endDate || "-" }}<br />
                </template>
              </template>
              {{ edit.service }}
              {{ edit.device }} {{ edit.category }} {{ edit.related }}<br />{{
                edit.location
              }}
              {{ edit.schedule ? date(edit.schedule) + " WITA" : "" }}<br />{{
                edit.text
              }}
            </p>
            <a
              v-if="edit.evidence"
              :href="'/bukti/' + edit.id"
              target="_blank"
              >{{
                edit.fileName
                  ? "Buka lampiran: " + edit.fileName
                  : "Lihat bukti / surat pengantar privat"
              }}</a
            >
            <p v-for="i in edit.items">
              {{ i.qty }} × {{ i.title }} · {{ money(i.price) }}
            </p>
            <div v-for="h in edit.history" class="entry">
              <small>{{ date(h.time) }} WITA · {{ h.actor }}</small
              ><br />{{ h.status }} {{ h.price ? money(h.price) : "" }}
              <p>{{ h.message }}</p>
            </div>
            <div class="two">
              <label
                >Unit<select v-model="edit.unit">
                  <option v-for="u in units">{{ u }}</option>
                </select></label
              ><label
                >Status<select v-model="edit.status">
                  <option
                    v-for="s in new Set([
                      ...flows[edit.type],
                      edit.status,
                      'Selesai',
                      'Dibatalkan',
                    ])"
                  >
                    {{ s }}
                  </option>
                </select></label
              >
            </div>
            <label>Penanggung jawab<input v-model="edit.assigned" /></label>
            <label
              >Hasil pemeriksaan<textarea
                v-model="edit.diagnosis"
              ></textarea></label
            ><label
              >Biaya penawaran (Rp)<input
                type="number"
                min="1"
                v-model.number="edit.price"
            /></label>
            <button type="button" @click="save('Tawarkan')">
              Kirim penawaran
            </button>
            <label>Tanggapan<textarea v-model="message"></textarea></label
            ><label
              >Penyelesaian<textarea v-model="edit.resolution"></textarea>
            </label>
          </template>
          <template v-else>
            <template v-if="parents[section] || section === 'Foto'"
              ><label
                >{{ parents[section] || "Sumber media"
                }}<select required v-model="edit.parent">
                  <option v-for="v in choices" :value="v.id">
                    {{ label(v) }}
                  </option>
                </select></label
              >
              <div v-if="section === 'Angkatan'" class="actions filters">
                <input
                  placeholder="Nama sekolah baru"
                  aria-label="Nama sekolah baru"
                  v-model="quickSchool"
                /><button type="button" @click="addSchool">
                  Tambahkan dan pilih
                </button>
              </div>
              <button
                class="plain"
                type="button"
                v-else-if="parents[section]"
                @click="create(parents[section])"
              >
                Tambah {{ parents[section].toLowerCase() }}
              </button></template
            >
            <label
              >{{
                section === "Foto"
                  ? "Keterangan dan teks alternatif"
                  : section === "Angkatan"
                    ? "Tahun angkatan"
                    : section === "Kemitraan"
                      ? "Nama mitra"
                      : "Nama atau judul"
              }}<input
                required
                v-model="edit.title"
                :readonly="section === 'Identitas'"
            /></label>
            <label v-if="!['Identitas', 'Foto'].includes(section)"
              >Uraian<textarea v-model="edit.text"></textarea>
            </label>
            <img
              v-if="section === 'Foto'"
              class="preview"
              :src="'/foto/' + edit.id"
              :style="{
                objectFit: 'cover',
                objectPosition: (edit.x ?? 50) + '% ' + (edit.y ?? 50) + '%',
              }"
              :alt="edit.title"
            />
            <a v-if="section === 'Foto'" :href="'/asli/' + edit.id"
              >Unduh berkas asli</a
            >
            <label
              v-if="
                section === 'Foto' &&
                choices.some(
                  (r) =>
                    r.id === edit?.parent &&
                    ['Proyek', 'Kemitraan'].includes(r.kind),
                )
              "
            >
              <input type="checkbox" v-model="edit.orgCover" />Gunakan khusus
              sebagai sampul kartu instansi atau lokasi
            </label>
            <label v-for="key in fields[section]?.split(' ') || []"
              >{{ labels[key] }}
              <select v-if="key === 'unit'" v-model="edit[key]">
                <option
                  v-for="u in units.slice(0, section === 'Layanan' ? 2 : 3)"
                >
                  {{ u }}
                </option>
              </select>
              <select v-else-if="key === 'related'" v-model="edit[key]">
                <option value="">Tanpa proyek</option>
                <option v-for="r in by('Proyek')" :value="r.id">
                  {{ r.title }}
                </option>
              </select>
              <input
                v-else-if="
                  ['web', 'ig', 'featured', 'cover', 'hero'].includes(key)
                "
                type="checkbox"
                v-model="edit[key]" />
              <input
                v-else-if="['price', 'order', 'x', 'y'].includes(key)"
                type="number"
                min="0"
                :max="['x', 'y'].includes(key) ? 100 : undefined"
                v-model.number="edit[key]" />
              <input
                v-else-if="['start', 'end'].includes(key)"
                type="date"
                v-model="edit[key]" />
              <textarea
                v-else-if="
                  ['history', 'vision', 'mission', 'steps', 'payment'].includes(
                    key,
                  )
                "
                v-model="edit[key]"
              ></textarea>
              <input
                v-else-if="key === 'cohortNo'"
                type="number"
                min="1"
                step="1"
                v-model.number="edit[key]" />
              <input
                v-else-if="key === 'year'"
                inputmode="numeric"
                pattern="[0-9]{4}"
                placeholder="Contoh 2024"
                v-model="edit[key]" />
              <input v-else v-model="edit[key]"
            /></label>
            <label
              ><input type="checkbox" v-model="edit.published" /> Terbitkan di
              situs</label
            >
          </template>
          <label v-if="edit.id"
            ><input type="checkbox" v-model="edit.archived" /> Arsipkan (hapus
            centang untuk memulihkan)</label
          >
          <button :disabled="busy">Simpan perubahan</button>
        </form>
        <template v-if="edit.id">
          <section class="entry" v-if="nextKind[section]">
            <button @click="create(nextKind[section], edit.id)">
              Tambah {{ nextKind[section].toLowerCase() }}</button
            ><button
              class="line"
              v-for="r in by(nextKind[section]).filter(
                (r) => r.parent === edit?.id,
              )"
              @click="select(r.kind, r)"
            >
              {{ r.title }} {{ r.cohortNo ? " · Angkatan " + r.cohortNo : "" }}
            </button>
          </section>
          <section v-if="mediaKinds.includes(section)" class="entry">
            <h2>Foto dan publikasi</h2>
            <p v-if="section === 'Sekolah'">
              Unggah foto sekolah, lalu pilih foto dan tandai sebagai sampul
              utama untuk kartu sekolah.
            </p>
            <p v-if="['Proyek', 'Kemitraan'].includes(section)">
              Untuk kartu instansi, unggah foto gedung atau lokasi. Buka fotonya
              dan pilih opsi sampul kartu instansi. Foto khusus ini terpisah
              dari album kegiatan.
            </p>
            <p>
              Periksa izin dan singkirkan informasi pribadi dari gambar serta
              keterangannya.
            </p>
            <label
              class="drop"
              @dragover.prevent
              @drop.prevent="
                approved = false;
                drop($event.dataTransfer?.files || null);
              "
              >Tarik foto ke sini atau pilih dari perangkat<input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                @change="
                  approved = false;
                  drop(
                    ($event.target as HTMLInputElement).files,
                    $event.target as HTMLInputElement,
                  );
                "
            /></label>
            <div v-if="batch.length">
              <progress
                :value="batch.filter((x) => x.id || x.failed).length"
                :max="batch.length"
              ></progress>
              <p v-for="item in batch">
                {{ item.file.name }} · {{ item.progress }}
                <button
                  v-if="item.failed && !item.id"
                  @click="upload(item).then(load)"
                >
                  Coba lagi
                </button>
              </p>
              <label
                ><input type="checkbox" v-model="approved" /> Saya sudah
                memeriksa isi dan izin semua foto untuk kanal yang
                dipilih.</label
              >
              <div class="actions">
                <button
                  @click="
                    batch = [];
                    notice = 'Foto tersimpan di arsip privat.';
                  "
                  :disabled="busy"
                >
                  Simpan sebagai arsip</button
                ><template v-if="approved && !busy"
                  ><button @click="publish(false, true)">
                    Terbitkan di website</button
                  ><button @click="publish(true)">Jadwalkan ke Instagram</button
                  ><button @click="publish(true, true)">
                    Kedua kanal
                  </button></template
                >
              </div>
            </div>
            <h3>Pratinjau · {{ edit.title }}</h3>
            <p>{{ edit.text }}</p>
            <div class="gallery">
              <button
                v-for="r in by('Foto')
                  .filter((f) => f.parent === edit?.id && !f.archived)
                  .sort((a, b) => a.order - b.order)"
                @click="select('Foto', r)"
              >
                <img :src="'/mini/' + r.id" :alt="r.title" />{{ r.title }} ·
                {{ r.web && r.published ? "Situs" : "Privat" }}
                {{ r.ig ? "· Instagram" : "" }}
              </button>
            </div>
            <button @click="social(edit)">Buat draf Instagram</button>
          </section></template
        >
      </template>
    </main>
  </div>
</template>
