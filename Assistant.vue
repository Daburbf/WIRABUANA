<script setup lang="ts">
import { ref, nextTick, computed } from "vue";
import { whatsapp } from "./client.ts";
import { buildWaUrl, chatbotHandoverMessage } from "./whatsapp.ts";
import { replyFor, type ChatMessage } from "./chatbot.ts";

const suggestions = [
  {
    icon: "service",
    label: "Layanan & servis komputer",
    prompt: "Apa saja layanan servis komputer dan laptop di Wirabuana?",
  },
  {
    icon: "network",
    label: "Survei jaringan & CCTV",
    prompt: "Bagaimana cara minta survei jaringan LAN, Wi-Fi, atau CCTV?",
  },
  {
    icon: "doc",
    label: "Pengadaan perangkat & SIPLah",
    prompt: "Bagaimana cara pemesanan pengadaan perangkat (PO) atau SIPLah?",
  },
  {
    icon: "spark",
    label: "Syarat & alur Magang / PKL",
    prompt: "Apa saja syarat dan cara daftar Magang atau PKL di Wirabuana?",
  },
];

const input = ref("");
const inputEl = ref<HTMLInputElement>();
const bodyEl = ref<HTMLElement>();
const messages = ref<ChatMessage[]>([]);

const hasStarted = computed(() => messages.value.length > 0);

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

function resetChat() {
  messages.value = [];
  input.value = "";
  nextTick(() => inputEl.value?.focus());
}
</script>

<template>
  <section class="wb-ai-shell" aria-label="Asisten Wirabuana">
    <div :class="['wb-ai-card', { active: hasStarted }]">
      <div v-if="!hasStarted" class="wb-ai-welcome">
        <p class="wb-ai-kicker">ASISTEN WIRABUANA · BALIKPAPAN</p>
        <h1 class="wb-ai-heading">
          Ada yang bisa kami bantu<br />
          <span>hari ini?</span>
        </h1>

        <div class="wb-ai-chips">
          <button
            v-for="item in suggestions"
            :key="item.label"
            type="button"
            class="wb-ai-chip"
            @click="send(item.prompt)"
          >
            <svg
              v-if="item.icon === 'service'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M12 20v-6M6 20V10M18 20V4" />
            </svg>
            <svg
              v-else-if="item.icon === 'network'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <rect x="4" y="4" width="16" height="16" rx="2" />
              <path d="M8 9h8M8 13h8M8 17h5" />
            </svg>
            <svg
              v-else-if="item.icon === 'doc'"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path
                d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
              />
              <path d="M14 2v6h6M8 13h8M8 17h5" />
            </svg>
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path
                d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"
              />
            </svg>
            <span>{{ item.label }}</span>
          </button>
        </div>
      </div>

      <template v-else>
        <div class="wb-ai-bar">
          <div>
            <p class="wb-ai-kicker">ASISTEN WIRABUANA</p>
            <strong>Percakapan aktif</strong>
          </div>
          <div class="wb-ai-bar-actions">
            <a
              class="wb-ai-bar-btn"
              :href="handoverHref"
              target="_blank"
              rel="noopener noreferrer"
            >
              Hubungi admin
            </a>
            <button type="button" class="wb-ai-bar-btn" @click="resetChat">
              Obrolan baru
            </button>
          </div>
        </div>

        <div ref="bodyEl" class="wb-ai-thread" aria-live="polite">
          <div
            v-for="(m, idx) in messages"
            :key="idx"
            :class="['wb-ai-msg', m.role]"
          >
            <p>{{ m.text }}</p>
            <div v-if="m.actions?.length" class="wb-ai-msg-actions">
              <template v-for="(act, aIdx) in m.actions" :key="aIdx">
                <RouterLink v-if="act.to" class="wb-ai-action" :to="act.to">
                  {{ act.label }}
                </RouterLink>
                <a
                  v-else-if="act.href"
                  class="wb-ai-action"
                  :href="act.href"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {{ act.label }}
                </a>
                <button
                  v-else-if="act.prompt"
                  type="button"
                  class="wb-ai-action"
                  @click="send(act.prompt)"
                >
                  {{ act.label }}
                </button>
              </template>
            </div>
          </div>
        </div>
      </template>

      <form class="wb-ai-composer" @submit.prevent="send()">
        <button
          type="button"
          class="wb-ai-plus"
          :title="hasStarted ? 'Mulai obrolan baru' : 'Tulis pertanyaan'"
          aria-label="Mulai obrolan baru"
          @click="resetChat"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
        </button>
        <input
          ref="inputEl"
          v-model="input"
          type="text"
          placeholder="Tanyakan layanan, pengadaan, atau magang Wirabuana..."
          aria-label="Tulis pertanyaan untuk asisten"
        />
        <button type="submit" class="wb-ai-send" aria-label="Kirim pertanyaan">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      </form>
    </div>
  </section>
</template>
