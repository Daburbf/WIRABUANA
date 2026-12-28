<script setup lang="ts">
import type { RouteLocationRaw } from "vue-router";
import type { Row } from "./shared.ts";
import monitoring from "./media/pemantauan.jpg";
import wiring from "./media/kabel.jpg";
import service from "./media/laptop.jpg";
import equipment from "./media/lan.jpg";
import computer from "./media/konfigurasi.jpg";
import { useRoute } from "vue-router";
import { computed } from "vue";

const route = useRoute();
const props = defineProps<{
  to: RouteLocationRaw;
  title: string;
  meta: string;
  photo?: Row;
  description?: string;
  group?: boolean;
  topic?: string;
}>();

const fallback = computed(() => {
  if (route.path === "/magang") return computer;
  if (route.path === "/kemitraan") return service;
  if (/cctv|kamera/i.test(props.topic || props.title)) return monitoring;
  if (/server|data/i.test(props.topic || props.title)) return equipment;
  return wiring;
});
</script>
<template>
  <RouterLink
    :to="to"
    class="archive-card"
    :class="{ 'group-card': group, 'has-cover': group }"
  >
    <div v-if="photo || group" class="archive-picture">
      <img
        v-if="photo"
        :src="'/mini/' + photo.id"
        :alt="photo.title"
        :style="{
          objectPosition: (photo.x ?? 50) + '% ' + (photo.y ?? 50) + '%',
        }"
      />
      <img v-else :src="fallback" :alt="title" />
    </div>
    <small>{{ meta }}</small>
    <h3>{{ title }}</h3>
    <p v-if="description">{{ description }}</p>
  </RouterLink>
</template>
