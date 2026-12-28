<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { list, find, cover, photos, whatsapp } from "./client.ts";
import { date, type Row } from "./shared.ts";
import ArchiveCard from "./ArchiveCard.vue";
import Gallery from "./Gallery.vue";
import ProcessFlow from "./ProcessFlow.vue";

const route = useRoute();
const router = useRouter();
const query = computed(() => route.query);
const search = ref("");
watch(query, (v) => (search.value = String(v.q || "")), { immediate: true });

const school = computed(() =>
  list("Sekolah").find((r) => r.id === query.value.school),
);
const year = computed(() =>
  years.value.find(
    (r) => r.id === query.value.year && r.parent === school.value?.id,
  ),
);
const album = computed(() =>
  albums.value.find((r) => r.id === query.value.album),
);

const cohortLabel = (r: Row) =>
  r.cohortNo
    ? "Angkatan " + r.cohortNo + " (" + r.title + ")"
    : "Angkatan " + r.title;
const schoolYears = (id: string) => years.value.filter((y) => y.parent === id);
const cohortAlbums = (y: Row) =>
  children(y, "Gelombang").flatMap((g) => children(g, "Album"));

const summaries = computed(() =>
  schoolYears(school.value?.id).map((y) => {
    const albums = cohortAlbums(y);
    return {
      year: y,
      photo: albums.map(cover).find(Boolean),
      description: [
        y.academic && "Tahun ajaran " + y.academic,
        albums.length + " album",
        albums.reduce((n, a) => n + photos(a).length, 0) + " foto",
      ]
        .filter(Boolean)
        .join(", "),
    };
  }),
);

const years = computed(() =>
  list("Angkatan")
    .filter((x) => !query.value.filter || x.title === query.value.filter)
    .sort(
      (a, b) =>
        b.title.localeCompare(a.title) || (b.cohortNo || 0) - (a.cohortNo || 0),
    ),
);

const schools = computed(() =>
  list("Sekolah").filter(
    (x) =>
      x.title
        .toLowerCase()
        .includes(String(query.value.q || "").toLowerCase()) &&
      (!query.value.filter || years.value.some((y) => y.parent === x.id)),
  ),
);

const yearOptions = computed(() =>
  [...new Set(list("Angkatan").map((r) => r.title))].sort().reverse(),
);

const children = (r: Row, k: string) =>
  list(k).filter((x) => x.parent === r.id);
const albums = computed(() => (year.value ? cohortAlbums(year.value) : []));

function link(extra: Row) {
  return { path: "/magang", query: { ...query.value, ...extra } };
}
</script>
<template>
  <div class="actions trail" v-if="school || query.filter || query.q">
    <RouterLink
      v-if="school"
      :to="link({ school: undefined, year: undefined, album: undefined })"
      >Semua sekolah</RouterLink
    >
    <RouterLink v-else to="/magang">Hapus filter</RouterLink>
    <RouterLink v-if="year" :to="link({ year: undefined, album: undefined })"
      >/ {{ school.title }}</RouterLink
    >
    <RouterLink v-if="album && year" :to="link({ album: undefined })"
      >/ {{ cohortLabel(year) }}</RouterLink
    >
  </div>
  <template v-if="!school">
    <ProcessFlow mode="magang" />
    <div class="wb-pkl-banner">
      <div class="wb-pkl-banner-copy">
        <span class="wb-pkl-badge"
          >Program Sejak 2019 · SMK &amp; Mahasiswa</span
        >
        <h2>Pendaftaran Magang &amp; PKL</h2>
        <p>
          Ajukan permohonan PKL atau Kerja Praktik beserta surat pengantar resmi
          dari sekolah atau kampus (PDF atau foto) secara langsung.
        </p>
      </div>
      <RouterLink class="btn accent wb-pkl-cta" to="/daftar-magang"
        >Daftar Magang / PKL →</RouterLink
      >
    </div>
    <p class="section-sub">
      {{
        list("Sekolah").length
          ? "Pilih sekolah di bawah untuk melihat angkatan, album kegiatan, dan foto praktik siswa."
          : "Arsip sekolah dan angkatan belum diterbitkan."
      }}
    </p>
    <a
      v-if="!list('Sekolah').length"
      class="btn"
      :href="whatsapp"
      target="_blank"
      rel="noopener noreferrer"
      >Kerja sama sekolah via WhatsApp</a
    >
    <form
      v-if="list('Sekolah').length"
      class="filters"
      @submit.prevent="router.push(link({ q: search || undefined }))"
    >
      <input
        type="search"
        placeholder="Nama sekolah"
        aria-label="Nama sekolah"
        v-model="search"
      />
      <select
        aria-label="Tahun angkatan"
        :value="query.filter || ''"
        @change="
          router.push(
            link({
              filter: ($event.target as HTMLSelectElement).value || undefined,
              q: search || undefined,
            }),
          )
        "
      >
        <option value="">Semua angkatan</option>
        <option v-for="v in yearOptions" :key="v">{{ v }}</option>
      </select>
      <button
        type="submit"
        class="wb-icon-search-btn"
        aria-label="Cari sekolah"
        title="Cari sekolah"
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
    </form>
    <p v-if="list('Sekolah').length && !schools.length" class="empty-note">
      Belum ada sekolah yang sesuai. Coba lihat semua angkatan.
    </p>
    <div v-if="schools.length" class="archive-grid">
      <ArchiveCard
        v-for="s in schools"
        :key="s.id"
        group
        :to="link({ school: s.id })"
        :title="s.title"
        :photo="
          cover(s) ||
          schoolYears(s.id).flatMap(cohortAlbums).map(cover).find(Boolean)
        "
        :meta="schoolYears(s.id).length + ' angkatan'"
      />
    </div>
  </template>
  <template v-else-if="!year">
    <h2>{{ school.title }}</h2>
    <RouterLink v-if="query.filter" :to="link({ filter: undefined })"
      >Semua angkatan</RouterLink
    >
    <p v-if="!summaries.length" class="empty-note">
      Belum ada angkatan yang terbit.
    </p>
    <div v-else class="archive-grid">
      <ArchiveCard
        v-for="item in summaries"
        :key="item.year.id"
        :to="link({ year: item.year.id })"
        :title="cohortLabel(item.year)"
        :photo="item.photo"
        :meta="cohortAlbums(item.year).length + ' album'"
        :description="item.description"
      />
    </div>
  </template>
  <template v-else-if="!album">
    <h2>{{ school.title }} - {{ cohortLabel(year) }}</h2>
    <p v-if="year.academic">Tahun ajaran {{ year.academic }}</p>
    <p v-if="!albums.length" class="empty-note">
      Belum ada album yang diterbitkan untuk angkatan ini.
    </p>
    <div v-else class="archive-grid">
      <ArchiveCard
        v-for="a in albums"
        :key="a.id"
        :to="link({ album: a.id })"
        :title="a.title"
        :photo="cover(a)"
        :meta="photos(a).length + ' foto'"
        :description="
          [date(find(a.parent)?.start), date(find(a.parent)?.end)]
            .filter(Boolean)
            .join(' - ')
        "
      />
    </div>
  </template>
  <template v-else>
    <h2>{{ album.title }}</h2>
    <small
      >{{ date(find(album.parent)?.start) }} -
      {{ date(find(album.parent)?.end) }}</small
    >
    <p v-if="album.text">{{ album.text }}</p>
    <Gallery :images="photos(album)" />
  </template>
</template>
