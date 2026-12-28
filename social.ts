import sharp from "sharp";
import {
  dir,
  save,
  get,
  all,
  now,
  permitted,
  token,
  ensure,
  visible,
} from "./store.ts";
import { localTime, type Row } from "./shared.ts";
const env = process.env;
export const live =
  process.argv[2] !== "test" &&
  env.IG_LIVE === "true" &&
  !!(
    env.IG_VERSION &&
    env.IG_TOKEN &&
    env.IG_ID &&
    env.ORIGIN?.startsWith("https://")
  );
const colors: Row = {
  Proyek: "#0a4053",
  Magang: "#186250",
  Servis: "#23548c",
  Produk: "#983d22",
  "Hari besar": "#703656",
};
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export async function render(j: Row) {
  const { title, template, unit, photos } = j;
  ensure(
    typeof title === "string" &&
      title.trim() &&
      Object.hasOwn(colors, template) &&
      Array.isArray(photos) &&
      photos.length <= 4 &&
      photos.every(permitted),
    "Pilih hingga empat foto berizin Instagram dan isi judul.",
  );
  const lines: string[] = [];
  for (const word of title.match(/\S{1,25}/gu) || []) {
    if (lines.length && lines.at(-1)!.length + word.length < 26)
      lines[lines.length - 1] += " " + word;
    else lines.push(word);
  }
  if (lines.length > 4)
    lines.splice(3, lines.length, lines[3].slice(0, 23) + "…");
  const label = template === "Magang" ? "Magang & PKL" : template;
  const marks: Row = {
    Magang:
      '<path d="M0 0H28V1350H0Z" fill="#e9c175"/><path d="M76 940h220" stroke-width="5" stroke="#e9c175"/>',
    Servis:
      '<path d="M0 1330H1080V1350H0Z" fill="#8af0c9"/><path d="M76 155h80l25-28 28 48 29-20h120" fill="none" stroke="#8af0c9" stroke-width="6"/>',
    Produk:
      '<path d="M0 0h1080v19H0ZM0 1331h1080v19H0Z" fill="#ffbc84"/><rect x="56" y="56" width="968" height="1238" rx="14" stroke="#f8ab89" fill="none"/>',
    Proyek:
      '<path d="M75 188v-34h135M1004 1260v35h-135" stroke="#ffc35c" stroke-width="8" fill="none"/>',
    "Hari besar":
      '<circle cx="995" cy="1100" r="300" fill="none" stroke="#ffcf88" opacity=".35" stroke-width="32"/><path d="M0 1350l420-36 660 36" fill="#ffcf88"/>',
  };
  const svg = Buffer.from(
    `<svg width="1080" height="1350" xmlns="http://www.w3.org/2000/svg"><rect width="1080" height="1350" fill="${colors[template]}"/>${marks[template]}<g font-family="Arial" fill="white"><text x="76" y="106" font-size="38">${escape(unit || "Wirabuana")}</text><path d="M76 155H1004" stroke="white"/><text x="76" y="${photos.length ? 900 : 520}" font-size="36">${escape(label)}</text>${lines.map((line, i) => '<text x="76" y="' + ((photos.length ? 995 : 630) + i * 80) + '" font-size="' + Math.min(54, Math.floor(910 / Array.from(line).reduce((sum, l) => sum + (/[MW@]/.test(l) ? 1 : /[A-Z]/.test(l) ? 0.76 : 0.61), 0))) + '" font-weight="bold" textLength="' + Math.min(920, line.length * 32) + '" lengthAdjust="spacingAndGlyphs">' + escape(line) + "</text>").join("")}</g></svg>`,
  );
  const layers: import("sharp").OverlayOptions[] = [];
  for (const [i, id] of photos.entries()) {
    const w = photos.length === 1 ? 928 : 458,
      h = photos.length <= 2 ? 620 : 304;
    const image = sharp(dir + "/" + get(id).file + ".webp"),
      m = await image.metadata(),
      scale = Math.max(w / m.width, h / m.height),
      width = Math.ceil(m.width * scale),
      height = Math.ceil(m.height * scale);
    ensure(
      width * height <= 50000000,
      "Pilih foto dengan proporsi lebih seimbang.",
    );
    const input = await image
      .resize(width, height, { fit: "fill" })
      .extract({
        width: w,
        height: h,
        left: Math.round(((width - w) * j.x) / 100),
        top: Math.round(((height - h) * j.y) / 100),
      })
      .png()
      .toBuffer();
    layers.push({
      input,
      left: 76 + (i % 2) * 470,
      top: 200 + Math.floor(i / 2) * 316,
    });
  }
  const logo = all("Foto").find(
    (f) =>
      visible(f) &&
      f.ig &&
      get(f.parent)?.kind === "Identitas" &&
      get(f.parent).title === unit &&
      f.cover,
  );
  if (logo) {
    layers.push({
      input: await sharp(dir + "/" + logo.file + ".webp")
        .resize(235, 76, {
          fit: "contain",
          background: "white",
          withoutEnlargement: true,
        })
        .flatten({ background: "white" })
        .png()
        .toBuffer(),
      left: 770,
      top: 48,
    });
  }
  const png = await sharp(svg).composite(layers).png().toBuffer();
  return sharp(png)
    .resize(+(env.IG_WIDTH || 1080), +(env.IG_HEIGHT || 1350), {
      fit: "contain",
      background: colors[template],
    })
    .jpeg({ quality: 92 })
    .toBuffer();
}
export function schedule(b: Row) {
  const old = b.id ? get(b.id) : null;
  ensure(
    !b.id ||
      (old?.kind === "Jadwal" &&
        ["Menunggu", "Jeda", "Gagal", "Draf"].includes(old.status)),
    "Jadwal ini sudah diproses.",
  );
  if (b.command) {
    ensure(old && ["Jeda", "Dibatalkan", "Menunggu"].includes(b.command));
    old.status = b.command;
    old.key = "";
    save(old);
    return old;
  }
  const {
    title,
    template,
    caption,
    tags,
    unit,
    summary,
    alt,
    photos,
    x,
    y,
    source,
    repeat,
    version,
    dates,
  } = b;
  ensure(
    ["Sekali", "Tahunan", "0", "1", "2", "3", "4", "5", "6"].includes(repeat),
    "Pilih pola pengulangan.",
  );
  ensure(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(b.time), "Periksa waktu WITA.");
  ensure(
    typeof caption === "string" &&
      typeof alt === "string" &&
      caption.length + (tags || "").length < 2200,
    "Ringkas keterangan dan tagar.",
  );
  const due = Date.parse(b.time + ":00+08:00");
  ensure(
    b.review &&
      due > Date.now() &&
      caption &&
      alt &&
      photos.every(permitted) &&
      get(source) &&
      !get(source).archived,
    "Tinjau isi dan izin lalu pilih waktu mendatang dalam WITA.",
  );
  if (/^\d$/.test(repeat))
    ensure(
      new Date(due + 28800000).getUTCDay() === Number(repeat),
      "Samakan hari pertama dengan hari pengulangan.",
    );
  if (repeat === "Tahunan")
    ensure(
      template === "Hari besar" &&
        dates?.split(",").includes(b.time.slice(0, 10)),
      "Konfirmasikan tanggal setiap tahun.",
    );
  ensure(
    !all("Jadwal").some(
      (j) =>
        j.id !== old?.id &&
        j.status !== "Dibatalkan" &&
        j.source === source &&
        j.time === b.time,
    ),
    "Jadwal untuk kegiatan ini sudah ada.",
  );
  const j: Row = {
    id: old?.id,
    kind: "Jadwal",
    version,
    title,
    template,
    caption,
    tags,
    unit,
    summary,
    alt,
    photos,
    x,
    y,
    source,
    repeat,
    dates,
    time: b.time,
    due: new Date(due).toISOString(),
    status: "Menunggu",
    tries: 0,
    live,
  };
  save(j);
  return j;
}
async function meta(path: string, data?: Row) {
  const res = await fetch(
    "https://graph.instagram.com/" + env.IG_VERSION + "/" + path,
    {
      headers: { Authorization: "Bearer " + env.IG_TOKEN },
      method: data ? "POST" : "GET",
      body: data ? new URLSearchParams(data) : undefined,
      signal: AbortSignal.timeout(15000),
    },
  );
  if (!res.ok)
    throw Error("Periksa token, izin publikasi dan akses gambar Meta.");
  return (await res.json()) as Row;
}
function complete(j: Row) {
  j.key = "";
  save(j, "Sistem");
  let next = "";
  if (j.repeat === "Tahunan")
    next =
      (j.dates
        .split(",")
        .sort()
        .find((s: string) => s > j.time.slice(0, 10)) || "") + j.time.slice(10);
  else if (j.repeat !== "Sekali") {
    let time = Date.parse(j.due);
    for (let i = 0; i < 7; i++) {
      time += 86400000;
      if (new Date(time + 28800000).getUTCDay() === Number(j.repeat)) {
        next = localTime(new Date(time).toISOString());
        break;
      }
    }
  }
  if (next.length === 16)
    try {
      schedule({ ...j, id: null, time: next, review: true });
    } catch {
      j.note = "Periksa jadwal berikutnya secara manual.";
      save(j, "Sistem");
    }
}
export async function tick(simulate = async () => {}) {
  for (const j of all("Jadwal")) {
    if (j.status === "Periksa Meta" && live && j.container && !j.reconciled) {
      try {
        const r = await meta(j.container + "?fields=status_code");
        j.reconciled = true;
        j.note =
          "Status Meta " +
          r.status_code +
          ". Cocokkan ID unggahan di akun sebelum melanjutkan.";
        save(j, "Sistem");
      } catch {}
      continue;
    }
    if (j.status !== "Menunggu" || j.due > now() || j.retry > now()) continue;
    const valid = () =>
      get(j.id).status === "Mengirim" && j.photos.every(permitted);
    j.status = "Mengirim";
    j.key ||= token();
    save(j, "Sistem");
    let sent = false;
    try {
      if (!valid() || live !== j.live)
        throw Error("Periksa izin atau perubahan mode publikasi.");
      await render(j);
      if (!valid()) continue;
      if (live) {
        const root = env.IG_ID + "/";
        if (!j.container) {
          const r = await meta(root + "media", {
            image_url: env.ORIGIN + "/feed/" + j.key,
            caption: j.caption + "\n" + (j.tags || ""),
            alt_text: j.alt,
          });
          if (!valid()) continue;
          ensure(r.id);
          j.container = r.id;
          save(j, "Sistem");
        }
        const check = await meta(j.container + "?fields=status_code");
        if (!valid()) continue;
        if (check.status_code !== "FINISHED")
          throw Error("Gambar belum siap. Periksa status kontainer Meta.");
        sent = true;
        const result = await meta(root + "media_publish", {
          creation_id: j.container,
        });
        ensure(result.id);
        j.external = result.id;
        j.status = "Terbit";
        if (!valid()) {
          j.status = "Hapus di Instagram";
          save(j, "Sistem");
          continue;
        }
      } else {
        await simulate();
        if (!valid()) continue;
        j.status = "Simulasi selesai";
      }
      complete(j);
    } catch (e) {
      if (get(j.id).status !== "Mengirim") continue;
      if (sent) j.key = "";
      j.status = sent ? "Periksa Meta" : ++j.tries >= 3 ? "Gagal" : "Menunggu";
      j.retry = new Date(Date.now() + 60000 * j.tries).toISOString();
      j.note = sent
        ? "Jangan kirim ulang. Periksa ID unggahan di Meta."
        : (e as Error).message.startsWith("Periksa") ||
            (e as Error).message.startsWith("Gambar")
          ? (e as Error).message
          : "Periksa izin foto, koneksi, dan konfigurasi Meta.";
      save(j, "Sistem");
    }
  }
}
