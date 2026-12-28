import type { Row } from "./shared.ts";

export interface WaDraftFields {
  name?: string;
  institution?: string;
  location?: string;
  device?: string;
  schedule?: string;
  detail?: string;
  category?: string;
  major?: string;
  program?: string;
  participants?: number;
}

export function buildWaUrl(baseWa: string, text: string) {
  const cleanBase = (baseWa || "https://wa.me/6287878422221").split("?")[0];
  return cleanBase + "?text=" + encodeURIComponent(text.trim());
}

function line(label: string, value?: string | number) {
  const clean =
    value !== undefined && value !== null ? String(value).trim() : "";
  return `${label}: ${clean || "[isi di sini]"}`;
}

export function serviceWaMessage(
  serviceTitle: string,
  unit: string,
  f: WaDraftFields = {},
) {
  const title = serviceTitle || "Konsultasi Layanan";
  const q = title.toLowerCase();

  if (q.includes("printer")) {
    return [
      "Halo Admin Wirabuana Computer,",
      `Saya ingin mengajukan layanan *${title}*.`,
      "",
      line("Nama", f.name),
      line("Instansi / Alamat", f.institution || f.location),
      line("Model Printer", f.device),
      line("Keluhan / Gejala", f.detail),
      "",
      "Mohon informasi estimasi pemeriksaan dan jadwalnya. Terima kasih.",
    ].join("\n");
  }

  if (q.includes("cctv")) {
    return [
      "Halo Admin Wirabuana Network Solution,",
      `Saya ingin mengajukan *${title}*.`,
      "",
      line("Nama", f.name),
      line("Instansi / Lokasi", f.institution || f.location || f.device),
      line("Area & Jumlah Titik Kamera", f.detail),
      line("Rencana Jadwal Survei", f.schedule),
      "",
      "Mohon informasi jadwal survei dan penawarannya. Terima kasih.",
    ].join("\n");
  }

  if (
    q.includes("survei") ||
    q.includes("jaringan") ||
    q.includes("wi-fi") ||
    q.includes("kabel") ||
    q.includes("router") ||
    q.includes("server") ||
    unit === "Wirabuana Network Solution"
  ) {
    return [
      "Halo Admin Wirabuana Network Solution,",
      `Saya ingin mengajukan layanan *${title}*.`,
      "",
      line("Nama", f.name),
      line(
        "Instansi / Lokasi Pemasangan",
        f.institution || f.location || f.device,
      ),
      line("Kebutuhan / Jumlah Titik", f.detail),
      line("Rencana Jadwal", f.schedule),
      "",
      "Mohon arahan untuk survei lokasi dan penawaran biayanya. Terima kasih.",
    ].join("\n");
  }

  if (q.includes("pengadaan")) {
    return [
      "Halo Admin Wirabuana Computer,",
      `Saya ingin menanyakan *${title}* (PO / Penawaran).`,
      "",
      line("Nama", f.name),
      line("Instansi / Perusahaan", f.institution || f.location),
      line("Daftar Perangkat & Jumlah", f.detail || f.device),
      "",
      "Mohon informasi ketersediaan stok dan penawaran harganya. Terima kasih.",
    ].join("\n");
  }

  return [
    `Halo Admin ${unit || "Wirabuana"},`,
    `Saya ingin mengajukan layanan *${title}*.`,
    "",
    line("Nama", f.name),
    line("Lokasi / Alamat", f.location || f.institution),
    line("Jenis & Model Perangkat", f.device),
    line("Kendala / Kebutuhan", f.detail),
    "",
    "Mohon informasi langkah selanjutnya dan estimasi pengerjaan. Terima kasih.",
  ].join("\n");
}

export function productWaMessage(
  products: Array<{ title: string; qty?: number; category?: string }>,
  f: WaDraftFields = {},
) {
  const listText = products.length
    ? products
        .map((p, i) => `${i + 1}. ${p.title} (${p.qty || 1} unit)`)
        .join("\n")
    : "1. [Nama perangkat & jumlah]";

  return [
    "Halo Admin Wirabuana Computer,",
    "Saya ingin menanyakan ketersediaan dan penawaran harga (PO) untuk perangkat berikut:",
    "",
    listText,
    "",
    line("Nama", f.name),
    line("Instansi / Perusahaan", f.institution || f.location),
    line("Catatan Tambahan", f.detail),
    "",
    "Mohon kirimkan rincian spesifikasi dan penawaran resminya. Terima kasih.",
  ].join("\n");
}

export function complaintWaMessage(category: string, f: WaDraftFields = {}) {
  const cat = category || "Kendala Teknis";
  const detailLabel =
    cat === "Gangguan Jaringan / Wi-Fi"
      ? "Kendala Jaringan (misal: mati total, lambat, putus-putus)"
      : cat === "Kendala CCTV"
        ? "Kendala CCTV (misal: kamera mati, rekaman tidak tersimpan)"
        : cat === "Kerusakan Perangkat / Komputer"
          ? "Kendala Perangkat (misal: laptop mati, printer macet)"
          : "Uraian Keluhan / Bantuan";

  return [
    "Halo Tim Support Wirabuana,",
    `Saya ingin melaporkan *${cat}* untuk ditindaklanjuti.`,
    "",
    line("Nama", f.name),
    line("Nama Instansi / Tempat", f.institution),
    line("Lokasi / Alamat", f.location),
    line(detailLabel, f.detail),
    "",
    "Mohon bantuannya untuk pengecekan lebih lanjut. Terima kasih.",
  ].join("\n");
}

export function internshipWaMessage(f: WaDraftFields = {}) {
  return [
    "Halo Admin Wirabuana Balikpapan,",
    "Saya ingin menanyakan dan mengajukan pendaftaran *Magang / PKL*.",
    "",
    line("Nama Pemohon / Ketua", f.name),
    line("Asal Sekolah / Kampus", f.institution),
    line("Jurusan / Prodi", f.major),
    line("Program", f.program || "PKL / Prakerin SMK"),
    line("Jumlah Peserta", f.participants ? `${f.participants} orang` : ""),
    line("Minat Bidang / Catatan", f.detail),
    "",
    "Surat pengantar siap kami lampirkan. Mohon informasi ketersediaan kuota dan jadwalnya. Terima kasih.",
  ].join("\n");
}

export function feedbackWaMessage(f: WaDraftFields = {}) {
  return [
    "Halo Admin Wirabuana,",
    "Saya ingin menyampaikan *Kritik & Saran* untuk layanan CV. Wirabuana Network Solution.",
    "",
    line("Nama", f.name),
    line("Instansi / Area", f.institution || f.location),
    line("Kritik & Saran", f.detail),
    "",
    "Terima kasih atas perhatiannya.",
  ].join("\n");
}

export function chatbotHandoverMessage(summary: string) {
  return [
    "Halo Admin Wirabuana,",
    "Saya melanjutkan konsultasi dari Asisten Wirabuana di website.",
    "",
    "Ringkasan pertanyaan:",
    summary || "[tulis kebutuhan Anda di sini]",
    "",
    "Mohon bantuannya untuk penjelasan lebih lanjut. Terima kasih.",
  ].join("\n");
}

export function productRowToWa(prod: Row) {
  return productWaMessage([{ title: prod.title, qty: 1 }]);
}
