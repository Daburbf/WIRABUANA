<script setup lang="ts">
import { computed } from "vue";

interface DayCell {
  key: number; // 0 = Minggu, 1 = Senin ... 6 = Sabtu
  short: string;
  name: string;
  hours: string;
  off: boolean;
}

const days: DayCell[] = [
  { key: 1, short: "SEN.", name: "Senin", hours: "09–17", off: false },
  { key: 2, short: "SEL.", name: "Selasa", hours: "09–17", off: false },
  { key: 3, short: "RAB.", name: "Rabu", hours: "09–17", off: false },
  { key: 4, short: "KAM.", name: "Kamis", hours: "09–17", off: false },
  { key: 5, short: "JUM.", name: "Jumat", hours: "09–17", off: false },
  { key: 6, short: "SAB.", name: "Sabtu", hours: "LIBUR", off: true },
  { key: 0, short: "MIN.", name: "Minggu", hours: "LIBUR", off: true },
];

const todayKey = computed(() => {
  const wd = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "Asia/Makassar",
  }).format(new Date());
  const map: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return map[wd] ?? -1;
});

const todayStatus = computed(() =>
  todayKey.value === 0 || todayKey.value === 6
    ? "Hari ini libur operasional"
    : "Buka hari ini · 09.00 - 17.00 WITA",
);
</script>

<template>
  <section class="wb-cal-wrap" aria-labelledby="hours-cal-title">
    <div class="spread wb-band-head">
      <div>
        <p class="wb-section-kicker">Jadwal layanan</p>
        <h2 id="hours-cal-title">Jam operasional Wirabuana</h2>
      </div>
      <span class="wb-cal-today-pill">{{ todayStatus }}</span>
    </div>

    <div
      class="wb-cal-board"
      role="region"
      aria-label="Kalender jam operasional"
    >
      <div class="wb-cal-grid">
        <div
          v-for="d in days"
          :key="d.name"
          :class="['wb-cal-cell', { off: d.off, today: d.key === todayKey }]"
        >
          <div class="wb-cal-cell-head">
            <span>{{ d.short }}</span>
            <small v-if="d.key === todayKey" class="wb-cal-now">Hari ini</small>
          </div>
          <div class="wb-cal-cell-body">
            <strong class="tabular">{{ d.hours }}</strong>
            <span>{{ d.off ? "Tutup / Libur" : "WITA · Buka" }}</span>
          </div>
        </div>

        <div class="wb-cal-cell wb-cal-info">
          <div class="wb-cal-stripes" aria-hidden="true"></div>
          <div class="wb-cal-info-body">
            <strong>Senin - Jumat</strong>
            <span>09.00 - 17.00 WITA</span>
            <small>Sabtu &amp; Minggu Libur</small>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
