import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes, createHash } from "node:crypto";
import sharp from "sharp";
import { seed, seedPartnersAndInterns } from "./seed.ts";
import { lineage, kinds, type Row } from "./shared.ts";
export const dir =
  process.argv[2] === "test"
    ? ".test" + process.pid + "-" + randomBytes(6).toString("hex")
    : "data";
mkdirSync(dir, { recursive: true });
export const db = new DatabaseSync(dir + "/site.db");
db.exec(readFileSync("001.sql", "utf8"));
export const now = () => new Date().toISOString(),
  token = () => randomBytes(24).toString("base64url"),
  hash = (s: string | Buffer) => createHash("sha256").update(s).digest("hex");
export function ensure(
  ok: any,
  message = "Periksa kembali isian Anda.",
  status = 400,
): asserts ok {
  if (!ok) throw Object.assign(Error(message), { status });
}
export function all(kind?: string): Row[] {
  return (
    kind
      ? db.prepare("SELECT body FROM records WHERE kind=?").all(kind)
      : db.prepare("SELECT body FROM records").all()
  ).map((r) => JSON.parse(String(r.body)));
}
export function get(id: string): Row {
  return JSON.parse(
    String(
      db.prepare("SELECT body FROM records WHERE id=?").get(id || "")?.body ||
        "null",
    ),
  );
}
export function save(r: Row, actor = "Admin", action = "Simpan") {
  r.id ||= randomBytes(10).toString("hex");
  r.updated = now();
  r.created ||= r.updated;
  db.prepare(
    "INSERT INTO records VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body",
  ).run(r.id, r.kind, JSON.stringify(r));
  db.prepare("INSERT INTO audit VALUES(?,?,?,?)").run(
    now(),
    actor,
    action + " " + r.kind,
    r.id,
  );
  return r.id as string;
}
export function visible(r: Row): boolean {
  return !!(
    r &&
    kinds.includes(r.kind) &&
    r.published &&
    !r.archived &&
    (r.kind !== "Foto" || r.web === true) &&
    (!r.parent || visible(get(r.parent)))
  );
}
export function permitted(id: string) {
  let f = get(id);
  return (
    f?.kind === "Foto" &&
    f.ig === true &&
    lineage(all(), f).every((x) => !x.archived)
  );
}
export function revoke(id: string) {
  for (const j of all("Jadwal"))
    if (
      j.photos.some((p: string) =>
        lineage(all(), get(p)).some((i) => i.id === id),
      ) ||
      j.source === id
    ) {
      j.status =
        j.external || ["Mengirim", "Periksa Meta"].includes(j.status)
          ? "Hapus di Instagram"
          : "Dibatalkan";
      j.key = "";
      save(j, "Sistem", "Izin ditarik");
    }
}
export async function upload(
  input: string,
  evidence = false,
  originalName = "",
) {
  if (
    evidence &&
    typeof input === "string" &&
    input.startsWith("data:application/pdf;base64,")
  ) {
    const bytes = Buffer.from(input.split(",")[1], "base64");
    ensure(
      bytes.length > 4 && bytes.length <= 6 * 1024 ** 2,
      "Ukuran berkas PDF maksimum 6 MB.",
    );
    ensure(
      bytes.subarray(0, 5).toString("ascii") === "%PDF-",
      "Berkas PDF tidak valid.",
    );
    const file = token();
    writeFileSync(dir + "/" + file + ".pdf", bytes);
    const safeName =
      originalName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80) ||
      "surat-pengantar.pdf";
    return {
      file,
      digest: hash(bytes),
      fileMime: "application/pdf",
      fileName: safeName,
    };
  }
  ensure(
    typeof input === "string" &&
      /^data:image\/(jpeg|png|webp);base64,/.test(input),
    evidence
      ? "Pilih berkas PDF atau gambar JPEG, PNG, WebP."
      : "Pilih gambar JPEG, PNG atau WebP.",
  );
  const bytes = Buffer.from(input.split(",")[1], "base64"),
    digest = hash(bytes);
  ensure(
    !all("Foto").some((f) => f.digest === digest) || evidence,
    "Foto yang sama sudah tersimpan. Periksa pustaka media.",
  );
  ensure(bytes.length <= 6 * 1024 ** 2, "Ukuran maksimum 6 MB.");
  try {
    const img = sharp(bytes, { limitInputPixels: 32000000, failOn: "warning" });
    const m = await img.metadata();
    ensure(
      ["jpeg", "png", "webp"].includes(m.format) &&
        input.startsWith("data:image/" + m.format + ";") &&
        !m.pages,
      "Format foto tidak didukung.",
    );
    const file = token();
    await img
      .rotate()
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 92 })
      .toFile(dir + "/" + file + ".webp");
    if (!evidence) {
      await img
        .rotate()
        .resize({ width: 560, withoutEnlargement: true })
        .webp()
        .toFile(dir + "/" + file + ".small.webp");
      writeFileSync(dir + "/" + file, bytes);
    }
    const safeName = originalName
      ? originalName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 80)
      : undefined;
    return {
      file,
      digest,
      ...(evidence ? { fileMime: "image/webp", fileName: safeName } : {}),
    };
  } catch {
    ensure(
      false,
      "Gambar tidak terbaca. Pilih JPEG, PNG atau WebP hingga 32 megapiksel.",
    );
  }
}
export async function seedInstitutionCovers() {
  const byName = (kind: string, name: string) =>
    all(kind).find((r) => r.title === name);
  const add = async (parent: Row | undefined, name: string, title: string) => {
    if (
      !parent ||
      all("Foto").some(
        (f) =>
          f.parent === parent.id && (f.orgCover || parent.kind === "Sekolah"),
      )
    )
      return;
    const bytes = readFileSync("media/" + name + ".jpg");
    if (all("Foto").some((f) => f.digest === hash(bytes))) return;
    save(
      {
        kind: "Foto",
        parent: parent.id,
        title,
        creditKey: name,
        web: true,
        published: true,
        cover: parent.kind === "Sekolah",
        orgCover: parent.kind !== "Sekolah",
        ...(await upload("data:image/jpeg;base64," + bytes.toString("base64"))),
      },
      "Sistem",
      "Sampul lokasi",
    );
  };
  await add(
    byName("Proyek", "Infrastruktur pusat data Universitas Mulawarman"),
    "unmul",
    "Gedung Rektorat Universitas Mulawarman, Samarinda",
  );
}
if (!all().length) {
  db.exec("BEGIN");
  seed((r) => save(r, "Sistem"));
  await seedInstitutionCovers();
  db.exec("COMMIT");
} else if (!all("Kemitraan").length && !all("Sekolah").length) {
  db.exec("BEGIN");
  seedPartnersAndInterns((r) => save(r, "Sistem"));
  db.exec("COMMIT");
}
