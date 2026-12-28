<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { cover, list, photos, whatsapp } from "./client.ts";
import { date, type Row } from "./shared.ts";
import ArchiveCard from "./ArchiveCard.vue";
import Gallery from "./Gallery.vue";

const props = defineProps<{ kind: "Proyek" | "Kemitraan" }>();
const route = useRoute();
const router = useRouter();
const query = computed(() => route.query);
const installation = computed(() => props.kind === "Proyek");
const search = ref("");
watch(query, (q) => (search.value = String(q.q || "")), { immediate: true });

const period = (r: Row) => String(r.year || r.start?.slice(0, 4) || "");
const organization = (r: Row) =>
  String(installation.value ? r.organization?.trim() || r.title : r.title)
    .trim()
    .replace(/\s+/g, " ");
const activity = (r: Row) =>
  installation.value ? r.title : r.activity || "Kerja sama dengan " + r.title;
const key = (r: Row) => organization(r).toLocaleLowerCase("id");

const entries = computed(() =>
  list(props.kind).sort(
    (a, b) =>
      period(b).localeCompare(period(a)) ||
      String(b.start || "").localeCompare(a.start || ""),
  ),
);
const years = computed(() => [
  ...new Set(entries.value.map(period).filter(Boolean)),
]);

const groups = computed(() => {
  const map = new Map<string, Row[]>();
  for (const item of entries.value) {
    const k = key(item);
    if (!map.has(k)) map.set(k, []);
    map.get(k)!.push(item);
  }
  return [...map]
    .map(([id, items]) => ({ id, name: organization(items[0]), items }))
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
});

const inYear = (r: Row) =>
  !query.value.filter || period(r) === query.value.filter;

function groupPhoto(name: string, items: Row[]) {
  const ids = new Set(items.map((r) => r.id));
  const special = list("Foto")
    .filter((f) => f.orgCover && ids.has(f.parent))
    .sort((a, b) => String(b.updated).localeCompare(a.updated))[0];
  if (special) return special;
  const school = list("Sekolah").find((r) => key(r) === name);
  return (
    (school && cover(school)) || items.filter(inYear).map(cover).find(Boolean)
  );
}

const results = computed(() =>
  groups.value.filter(
    (g) =>
      g.items.some(inYear) &&
      g.id.includes(
        String(query.value.q || "")
          .trim()
          .toLocaleLowerCase("id"),
      ),
  ),
);

const detail = computed(() =>
  entries.value.find((r) => r.id === query.value.id),
);
const selected = computed(() =>
  groups.value.find(
    (g) => g.id === (detail.value ? key(detail.value) : query.value.org),
  ),
);
const filtered = computed(() => selected.value?.items.filter(inYear) || []);
const related = computed(() =>
  list("Proyek").find((r) => r.id === detail.value?.related),
);
const detailPhotos = computed(() => {
  if (!detail.value) return [];
  const listPhotos = photos(detail.value);
  if (listPhotos.length) return listPhotos;
  return list("Foto").filter(
    (f) => f.parent === detail.value!.id && f.orgCover,
  );
});

function link(org?: string, id?: string) {
  return {
    path: route.path,
    query: { q: query.value.q, filter: query.value.filter, org, id },
  };
}

function apply(filter = query.value.filter) {
  router.push({
    path: route.path,
    query: { q: search.value.trim() || undefined, filter: filter || undefined },
  });
}
</script>
<template>
  <div
    class="actions trail"
    v-if="query.org || query.id || query.filter || query.q"
  >
    <RouterLink v-if="query.org || query.id" :to="link()">{{
      installation ? "Semua lokasi" : "Semua mitra"
    }}</RouterLink>
    <RouterLink v-else :to="route.path">Hapus filter</RouterLink>
    <RouterLink v-if="selected && detail" :to="link(selected.id)"
      >/ {{ selected.name }}</RouterLink
    >
  </div>
  <p
    v-if="(query.id && !detail) || (query.org && !selected)"
    class="empty-note"
  >
    Dokumentasi ini tidak tersedia.
  </p>
  <template v-else-if="detail">
    <section class="work-detail">
      <small>{{
        [detail.start ? date(detail.start) : period(detail), detail.unit]
          .filter(Boolean)
          .join(" - ")
      }}</small>
      <h2>{{ activity(detail) }}</h2>
      <p>{{ detail.text }}</p>
      <RouterLink
        v-if="related"
        :to="{ path: '/proyek', query: { id: related.id } }"
        >{{ related.title }}</RouterLink
      >
      <Gallery :key="detail.id" :images="detailPhotos" />
    </section>
  </template>
  <template v-else-if="selected">
    <h2>{{ selected.name }}</h2>
    <RouterLink
      v-if="query.filter"
      :to="{ path: route.path, query: { org: selected.id, q: query.q } }"
      >Semua tahun</RouterLink
    >
    <div v-if="filtered.length" class="archive-grid">
      <ArchiveCard
        v-for="r in filtered"
        :key="r.id"
        :to="link(selected.id, r.id)"
        :title="activity(r)"
        :meta="
          [period(r), photos(r).length + ' foto'].filter(Boolean).join(', ')
        "
        :photo="cover(r)"
        :description="r.text"
      />
    </div>
    <p v-else class="empty-note">Tidak ada kegiatan pada tahun ini.</p>
  </template>
  <template v-else-if="entries.length">
    <p class="section-sub">
      {{
        installation
          ? "Pilih instansi atau lokasi untuk melihat dokumentasi pemasangan."
          : "Pilih mitra untuk melihat kegiatan dan foto kerja sama tiap tahun."
      }}
    </p>
    <form class="filters" @submit.prevent="apply()">
      <input
        type="search"
        :placeholder="installation ? 'Nama instansi atau lokasi' : 'Nama mitra'"
        aria-label="Cari nama"
        v-model="search"
      />
      <select
        aria-label="Tahun kegiatan"
        :value="query.filter || ''"
        @change="apply(($event.target as HTMLSelectElement).value)"
      >
        <option value="">Semua tahun</option>
        <option v-for="year in years" :key="year">{{ year }}</option>
      </select>
      <button
        type="submit"
        class="wb-icon-search-btn"
        aria-label="Cari proyek"
        title="Cari proyek"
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
    <div v-if="results.length" class="archive-grid">
      <ArchiveCard
        v-for="group in results"
        :key="group.id"
        group
        :to="link(group.id)"
        :title="group.name"
        :topic="group.items[0].title"
        :photo="groupPhoto(group.id, group.items)"
        :meta="
          group.items.filter(inYear).length +
          (installation ? ' proyek' : ' kegiatan')
        "
      />
    </div>
    <p v-else class="empty-note">Tidak ada hasil. Coba nama atau tahun lain.</p>
  </template>
  <template v-else>
    <p class="empty-note">
      Belum ada dokumentasi {{ installation ? "instalasi" : "kerja sama" }} yang
      terbit.
    </p>
    <RouterLink v-if="installation" class="btn" to="/survei"
      >Minta survei jaringan</RouterLink
    >
    <a
      v-else
      class="btn"
      :href="whatsapp"
      target="_blank"
      rel="noopener noreferrer"
      >Ajukan kerja sama via WhatsApp</a
    >
  </template>
</template>
