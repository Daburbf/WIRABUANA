import {
  all,
  ensure,
  get,
  save,
  hash,
  token,
  now,
  upload,
  visible,
} from "./store.ts";
import { flows, units, type Row } from "./shared.ts";
export function clean(t: Row) {
  const { secret, file, digest, ...rest } = t;
  return { ...rest, evidence: !!file };
}
export async function submit(b: Row) {
  const {
    type,
    name,
    contact,
    text,
    category,
    related,
    device,
    schedule,
    unit,
    service,
    location,
    institution,
    major,
    program,
    participants,
    startDate,
    endDate,
    fileName,
  } = b;
  ensure(
    Object.hasOwn(flows, type) &&
      [name, contact].every((x) => typeof x === "string" && x.trim()) &&
      contact.length >= 5,
    "Isi nama dan kontak yang dapat dihubungi.",
  );
  ensure(units.includes(unit));
  let items: Row[] = [];
  if (["Pesanan", "Penawaran"].includes(type)) {
    ensure(
      Array.isArray(b.items) && b.items.length > 0,
      "Pilih produk dahulu.",
    );
    items = b.items.map(({ id, qty }: Row) => {
      const p = get(id);
      ensure(
        p?.kind === "Produk" &&
          visible(p) &&
          p.stock !== "Habis" &&
          Number.isInteger(qty) &&
          qty > 0 &&
          qty <= 999,
        "Periksa ketersediaan dan jumlah produk.",
      );
      return { id, qty, title: p.title, price: p.price || null };
    });
    ensure(
      type !== "Pesanan" || items.every((p) => p.price),
      "Minta penawaran untuk produk tanpa harga.",
    );
  } else
    ensure(typeof text === "string" && text.trim(), "Jelaskan kebutuhan Anda.");
  if (type === "Keluhan") ensure(category, "Pilih kategori keluhan.");
  if (["Servis", "Survei"].includes(type))
    ensure(device?.trim(), "Isi perangkat atau lokasi.");
  if (type === "Magang / PKL") {
    ensure(
      typeof institution === "string" && institution.trim(),
      "Isi nama sekolah atau perguruan tinggi.",
    );
    ensure(
      typeof major === "string" && major.trim(),
      "Isi jurusan atau program studi.",
    );
    ensure(
      !startDate || !endDate || endDate >= startDate,
      "Tanggal selesai harus setelah tanggal mulai.",
    );
  }
  const code = token(),
    status = flows[type][0];
  const t: Row = {
    kind: "Tiket",
    type,
    name,
    contact,
    text,
    category,
    related,
    device,
    schedule: schedule
      ? new Date(schedule + ":00+08:00").toISOString()
      : undefined,
    unit,
    service,
    location,
    institution: institution?.trim() || undefined,
    major: major?.trim() || undefined,
    program: program?.trim() || undefined,
    participants:
      participants && Number.isInteger(Number(participants))
        ? Math.min(20, Math.max(1, Number(participants)))
        : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    items,
    status,
    secret: hash(code),
    history: [{ status, time: now(), actor: "Pengunjung" }],
    ...(b.image
      ? await upload(
          b.image,
          true,
          typeof fileName === "string" ? fileName : "",
        )
      : {}),
  };
  t.id = "WB-" + token().slice(0, 13);
  save(t, "Pengunjung", "Ajukan");
  return { code, ...clean(t) };
}
export function ticket(b: Row, admin = false) {
  const t = get(b.id);
  ensure(
    t?.kind === "Tiket" && (admin || hash(String(b.code)) === t.secret),
    "Periksa nomor dan kode akses.",
    403,
  );
  if (b.action) {
    ensure(
      [
        "Simpan",
        "Tawarkan",
        "Balas",
        "Setuju",
        "Tolak",
        "Buka kembali",
      ].includes(b.action),
    );
    const { message, action } = b;
    if (admin) {
      ensure(units.includes(b.unit));
      t.unit = b.unit;
      t.diagnosis = b.diagnosis;
      t.assigned = b.assigned;
      t.resolution = b.resolution;
      t.archived = !!b.archived;
      if (action === "Tawarkan") {
        ensure(
          Number.isSafeInteger(b.price) && b.price > 0,
          "Isi biaya dalam rupiah.",
        );
        t.price = b.price;
        t.status = "Menunggu persetujuan";
        t.offer = token();
      } else {
        ensure(
          [...flows[t.type], "Selesai", "Dibatalkan", t.status].includes(
            b.status,
          ),
        );
        t.status = b.status;
      }
    } else if (["Setuju", "Tolak"].includes(action)) {
      ensure(
        t.status === "Menunggu persetujuan" && b.offer === t.offer,
        "Penawaran berubah. Periksa status kembali.",
      );
      t.status = action === "Setuju" ? "Disetujui" : "Ditolak";
    } else if (action === "Buka kembali") {
      ensure(
        t.type === "Keluhan" && ["Selesai", "Dibatalkan"].includes(t.status),
      );
      t.status = "Ditinjau kembali";
      t.archived = false;
    } else ensure(action === "Balas" && message?.trim(), "Tulis pesan Anda.");
    const actor = admin ? "Admin" : "Pengunjung";
    t.history.push({
      time: now(),
      actor,
      message,
      status: t.status,
      price: t.price,
      action,
    });
    save(t, actor, action);
  }
  return clean(t);
}
