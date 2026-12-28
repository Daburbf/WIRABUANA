<script setup lang="ts">
import { ref, nextTick, computed, onMounted, onUnmounted } from "vue";
import { whatsapp } from "./client.ts";
import { buildWaUrl, chatbotHandoverMessage } from "./whatsapp.ts";
import {
  CHATBOT_SPEC,
  QUICK_TOPICS,
  initialMessages,
  replyFor,
  type ChatMessage,
} from "./chatbot.ts";

const isOpen = ref(false);
const input = ref("");
const bodyEl = ref<HTMLElement>();
const triggerEl = ref<HTMLButtonElement>();
const messages = ref<ChatMessage[]>(initialMessages());

const userSummary = computed(() =>
  messages.value
    .filter((m) => m.role === "user")
    .slice(-3)
    .map((m) => "- " + m.text)
    .join("\n"),
);

const handoverHref = computed(() =>
  buildWaUrl(whatsapp.value, chatbotHandoverMessage(userSummary.value)),
);

async function send(text = input.value) {
  const clean = text.trim();
  if (!clean) return;
  messages.value.push({ role: "user", text: clean });
  input.value = "";
  messages.value.push(replyFor(clean, userSummary.value));
  await nextTick();
  if (bodyEl.value) bodyEl.value.scrollTop = bodyEl.value.scrollHeight;
}

function close() {
  isOpen.value = false;
  nextTick(() => triggerEl.value?.focus());
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Escape" && isOpen.value) close();
}

onMounted(() => window.addEventListener("keydown", onKeydown));
onUnmounted(() => window.removeEventListener("keydown", onKeydown));
</script>

<template>
  <div class="wb-widget">
    <section
      v-if="isOpen"
      class="wb-widget-panel"
      role="dialog"
      aria-label="Asisten Wirabuana"
    >
      <header class="wb-widget-head">
        <div>
          <strong>Asisten Wirabuana</strong>
          <small>Khusus info Wirabuana &amp; pemesanan</small>
        </div>
        <button
          type="button"
          class="wb-widget-close"
          aria-label="Tutup jendela asisten"
          @click="close"
        >
          ×
        </button>
      </header>

      <div class="wb-widget-note">
        <small>{{ CHATBOT_SPEC.model }}</small>
      </div>

      <div ref="bodyEl" class="wb-widget-body" aria-live="polite">
        <div
          v-for="(m, idx) in messages"
          :key="idx"
          :class="['chat-msg', m.role, { 'out-of-scope': m.outOfScope }]"
        >
          <p>{{ m.text }}</p>
          <div v-if="m.actions?.length" class="chat-actions">
            <template v-for="(act, aIdx) in m.actions" :key="aIdx">
              <RouterLink
                v-if="act.to"
                class="chat-action"
                :to="act.to"
                @click="isOpen = false"
              >
                {{ act.label }}
              </RouterLink>
              <a
                v-else-if="act.href"
                class="chat-action"
                :href="act.href"
                target="_blank"
                rel="noopener noreferrer"
              >
                {{ act.label }}
              </a>
              <button
                v-else-if="act.prompt"
                type="button"
                class="chat-action"
                @click="send(act.prompt)"
              >
                {{ act.label }}
              </button>
            </template>
          </div>
        </div>
      </div>

      <div class="wb-widget-chips">
        <button
          v-for="topic in QUICK_TOPICS.slice(0, 4)"
          :key="topic"
          type="button"
          class="wb-widget-chip"
          @click="send(topic)"
        >
          {{ topic }}
        </button>
      </div>

      <form class="wb-widget-form" @submit.prevent="send()">
        <input
          v-model="input"
          type="text"
          placeholder="Tanya Wirabuana atau pemesanan..."
          aria-label="Tulis pertanyaan"
        />
        <button type="submit" class="btn small-btn">Kirim</button>
      </form>

      <footer class="wb-widget-foot">
        <RouterLink to="/asisten" @click="isOpen = false"
          >Buka layar penuh</RouterLink
        >
        <a :href="handoverHref" target="_blank" rel="noopener noreferrer"
          >Lanjut ke WhatsApp</a
        >
      </footer>
    </section>

    <button
      ref="triggerEl"
      type="button"
      class="wb-widget-fab"
      :aria-expanded="isOpen"
      aria-label="Buka Asisten Wirabuana"
      @click="isOpen = !isOpen"
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H9l-5 4V6.5Z"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        />
      </svg>
      <span>{{ isOpen ? "Tutup Asisten" : "Asisten Wirabuana" }}</span>
    </button>
  </div>
</template>
