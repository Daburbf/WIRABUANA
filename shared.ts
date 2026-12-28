export type Row = Record<string, any>;
export const units = [
  "Wirabuana Computer",
  "Wirabuana Network Solution",
  "Kedua unit",
  "Belum tahu",
];
export const flows: Record<string, string[]> = {
  Servis: [
    "Servis diajukan",
    "Pemeriksaan",
    "Sedang diperbaiki",
    "Siap diambil",
  ],
  Survei: ["Survei diajukan", "Survei dijadwalkan", "Pemasangan"],
  Pesanan: ["Pesanan diterima", "Disiapkan", "Dikirim"],
  Penawaran: ["Permintaan diterima", "Penawaran disusun"],
  Keluhan: ["Keluhan diterima", "Ditanggapi", "Ditinjau kembali"],
  Saran: ["Saran diterima", "Ditanggapi"],
  "Kerja sama": ["Usulan diterima", "Dibahas"],
  "Magang / PKL": [
    "Lamaran diterima",
    "Seleksi berkas",
    "Konfirmasi jadwal",
    "Diterima",
  ],
};
export const parents: Record<string, string> = {
  Angkatan: "Sekolah",
  Gelombang: "Angkatan",
  Album: "Gelombang",
};
export const mediaKinds = [
  "Sekolah",
  "Album",
  "Proyek",
  "Produk",
  "Layanan",
  "Kemitraan",
  "Berita",
  "Identitas",
];
export const kinds = [
  "Profil",
  "Identitas",
  "Layanan",
  "Produk",
  "Proyek",
  "Kemitraan",
  "Berita",
  "Panduan",
  "Sekolah",
  "Angkatan",
  "Gelombang",
  "Album",
  "Foto",
];
export const money = (n: any) =>
  n
    ? new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(n)
    : "Minta Penawaran";
export const date = (s: string) =>
  s
    ? new Date(s).toLocaleString("id-ID", {
        timeZone: "Asia/Makassar",
        dateStyle: "long",
        ...(s.includes("T") ? { timeStyle: "short" } : {}),
      })
    : "";
export function lineage(rows: Row[], item?: Row): Row[] {
  return item
    ? [
        ...lineage(
          rows,
          rows.find((r) => r.id === item.parent),
        ),
        item,
      ]
    : [];
}
export const localTime = (iso: string) =>
  new Date(Date.parse(iso) + 28800000).toISOString().slice(0, 16);
export const editorial = {
  version: 1,
  review:
    "Periksa izin foto, harga, tanggal, dan informasi pribadi sebelum terbit.",
};
export function draft(rows: Row[], r: Row) {
  const context = lineage(rows, r)
    .map((i) => i.title)
    .join(" - ");
  return {
    version: editorial.version,
    title: r.title,
    caption: [context, r.text, r.unit].filter(Boolean).join("\n"),
    summary: r.text || context,
    alt: context,
    tags: "#Wirabuana #Balikpapan",
    template:
      r.kind === "Album" ? "Magang" : r.kind === "Layanan" ? "Servis" : r.kind,
    unit: r.unit || units[0],
    photos: [],
    x: 50,
    y: 50,
    repeat: "Sekali",
  };
}
