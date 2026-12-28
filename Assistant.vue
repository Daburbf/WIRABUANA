<script setup lang="ts">
import { ref, nextTick, computed } from "vue";
import { whatsapp } from "./client.ts";
import { buildWaUrl, chatbotHandoverMessage } from "./whatsapp.ts";
import {
  CHATBOT_SPEC,
  QUICK_TOPICS,
  initialMessages,
  replyFor,
  type ChatMessage,
} from "./chatbot.ts";

const input = ref("");
const bodyEl = ref<HTMLElement>();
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

function resetChat() {
  messages.value = initialMessages();
}
</script>

<template>
  <section class="assistant-page" aria-label="Percakapan Asisten Wirabuana">
    <div class="assistant-sidebar">
      <div class="assistant-scope-box">
        <strong>Batasan Asisten</strong>
        <p>{{ CHATBOT_SPEC.scope }}</p>
        <small>Model: {{ CHATBOT_SPEC.model }}</small>
      </div>

      <h2>Topik cepat</h2>
      <p>Pilih topik seputar Wirabuana dan pemesanan untuk jawaban langsung.</p>
      <div class="assistant-topic-list">
        <button
          v-for="topic in QUICK_TOPICS"
          :key="topic"
          type="button"
          class="assistant-topic-btn"
          @click="send(topic)"
        >
          {{ topic }}
        </button>
      </div>

      <div class="assistant-direct">
        <small>Ingin negosiasi harga atau konsultasi langsung?</small>
        <a
          class="btn plain small-btn"
          :href="handoverHref"
          target="_blank"
          rel="noopener noreferrer"
        >
          Lanjut ke WhatsApp
        </a>
        <button type="button" class="btn plain small-btn" @click="resetChat">
          Mulai ulang obrolan
        </button>
      </div>
    </div>

    <div class="assistant-board">
      <div ref="bodyEl" class="assistant-messages" aria-live="polite">
        <div
          v-for="(m, idx) in messages"
          :key="idx"
          :class="['chat-msg', m.role, { 'out-of-scope': m.outOfScope }]"
        >
          <p>{{ m.text }}</p>
          <div v-if="m.actions?.length" class="chat-actions">
            <template v-for="(act, aIdx) in m.actions" :key="aIdx">
              <RouterLink v-if="act.to" class="chat-action" :to="act.to">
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

      <form class="assistant-form" @submit.prevent="send()">
        <input
          v-model="input"
          type="text"
          placeholder="Tanya seputar Wirabuana atau pemesanan (misal: cara PO, servis laptop, CCTV)..."
          aria-label="Tulis pertanyaan untuk asisten"
        />
        <button type="submit" class="btn">Kirim</button>
      </form>
    </div>
  </section>
</template>
