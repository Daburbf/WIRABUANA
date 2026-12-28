<script setup lang="ts">
import { ref } from "vue";
import type { Row } from "./shared.ts";

const props = defineProps<{ images: Row[] }>();
const box = ref<HTMLDialogElement>();
const index = ref(0);

function move(n: number) {
  index.value = (index.value + n + props.images.length) % props.images.length;
}
function closeBackdrop(e: MouseEvent) {
  if (e.target === box.value) box.value?.close();
}
</script>
<template>
  <div v-if="images.length" class="gallery">
    <button
      v-for="(f, i) in images"
      :key="f.id"
      type="button"
      @click="
        index = i;
        box?.showModal();
      "
    >
      <img
        :loading="i < 4 ? 'eager' : 'lazy'"
        :src="'/mini/' + f.id"
        :srcset="'/mini/' + f.id + ' 560w, /foto/' + f.id + ' 1920w'"
        sizes="(max-width:650px) 90vw, 360px"
        :style="{ objectPosition: (f.x ?? 50) + '% ' + (f.y ?? 50) + '%' }"
        :alt="f.title"
      />
      <span>{{ f.title }}</span>
    </button>
  </div>
  <p v-else class="empty-note">Belum ada foto yang diterbitkan.</p>
  <dialog
    ref="box"
    @click="closeBackdrop"
    @keydown.left.prevent="move(-1)"
    @keydown.right.prevent="move(1)"
    aria-label="Penampil foto"
  >
    <template v-if="images[index]">
      <img :src="'/foto/' + images[index].id" :alt="images[index].title" />
      <p>{{ images[index].title }}</p>
      <div class="actions">
        <button v-if="images.length > 1" type="button" @click="move(-1)">
          Sebelumnya
        </button>
        <button v-if="images.length > 1" type="button" @click="move(1)">
          Berikutnya
        </button>
        <button type="button" class="plain" @click="box?.close()">Tutup</button>
      </div>
    </template>
  </dialog>
</template>
