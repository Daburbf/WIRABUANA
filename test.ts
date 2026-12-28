import assert from "node:assert/strict";
import sharp from "sharp";
import { rmSync } from "node:fs";
import { units, draft, lineage, localTime, type Row } from "./shared.ts";

process.argv[2] = "test";
const { server, bootstrap } = await import("./server.ts");
const { db, dir, save, get } = await import("./store.ts");
const { tick } = await import("./social.ts");

await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + (server.address() as any).port;
let cookie = "";

async function request(path: string, data?: Row, admin = false, status = 200) {
  const response = await fetch(url + path, {
    method: data ? "POST" : "GET",
    redirect: "manual",
    headers: {
      origin: "http://127.0.0.1:3030",
      "X-WB": "1",
      cookie: admin ? cookie : "",
    },
    body: JSON.stringify(data),
  });
  if (path === "/api/login" && response.ok)
    cookie = response.headers.get("set-cookie")!.split(";")[0];
  if (response.status !== status)
    throw Error(
      path +
        " " +
        response.status +
        " " +
        (await response.text()).slice(0, 160),
    );
  return response.headers.get("content-type")?.includes("json")
    ? ((await response.json()) as Row)
    : (Buffer.from(await response.arrayBuffer()) as Row);
}

const post = (path: string, b: Row, status = 200) =>
  request("/api/manage/" + path, b, true, status);
const publicRows = async () => (await request("/api/public")).rows as Row[];

try {
  await request("/api/admin", undefined, false, 401);
  await request("/api/manage/save", {}, false, 401);
  await request("/api/login", { password: "" }, false, 401);
  await request("/api/login", { password: bootstrap() });

  const createdProduct = await post("save", {
    kind: "Produk",
    title: "Monitor 24 inci",
    text: "Panel IPS",
    price: 1200000,
    stock: "Tersedia",
    published: true,
  });
  const product = get(createdProduct.id);

  for (const type of [
    "Pesanan",
    "Servis",
    "Survei",
    "Keluhan",
    "Penawaran",
    "Saran",
    "Kerja sama",
  ]) {
    const t = await request("/api/submit", {
      type,
      name: "Uji",
      contact: "uji@example.org",
      device: "Laptop",
      text: "Laporan pengujian",
      category: "Pelayanan",
      unit: units[+(type === "Survei")],
      items: [{ id: product.id, qty: 2, price: 1 }],
    });
    const access = { id: t.id, code: t.code };
    assert(!t.secret);
    await request("/api/lookup", { ...access, code: "salah" }, false, 403);
    const r = await post("ticket", {
      ...t,
      action: type === "Servis" ? "Tawarkan" : "Simpan",
      price: 150000,
      message: "Tanggapan admin",
    });
    const result = await request("/api/lookup", access);
    assert.equal(result.history.at(-1).message, "Tanggapan admin");
    if (type === "Pesanan") assert.equal(result.items[0].price, product.price);
    if (type === "Servis") {
      assert.equal(
        (
          await request("/api/lookup", {
            ...access,
            action: "Setuju",
            offer: r.offer,
          })
        ).status,
        "Disetujui",
      );
      await request(
        "/api/lookup",
        { ...access, action: "Tolak", offer: r.offer },
        false,
        400,
      );
    }
    if (type === "Keluhan") {
      await post("ticket", {
        ...t,
        status: "Selesai",
        action: "Simpan",
        resolution: "Tuntas",
      });
      assert.equal(
        (await request("/api/lookup", { ...access, action: "Buka kembali" }))
          .status,
        "Ditinjau kembali",
      );
    }
  }
  console.log(
    "Lulus - akses admin, tujuh alur tamu, harga server, tanggapan, keputusan, dan pembukaan kembali",
  );

  const samplePdf =
    "data:application/pdf;base64," +
    Buffer.from("%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF").toString(
      "base64",
    );
  const pkl = await request("/api/submit", {
    type: "Magang / PKL",
    name: "Ketua Kelompok Uji",
    contact: "081234567890",
    institution: "SMK Negeri 1 Balikpapan",
    major: "Teknik Komputer dan Jaringan",
    program: "PKL / Prakerin SMK",
    participants: 3,
    startDate: "2026-07-01",
    endDate: "2026-11-30",
    unit: units[2],
    text: "Permohonan PKL bidang jaringan dan servis perangkat.",
    image: samplePdf,
    fileName: "surat-pengantar-smkn1.pdf",
  });
  assert.equal(pkl.institution, "SMK Negeri 1 Balikpapan");
  assert.equal(pkl.evidence, true);
  assert.equal(pkl.fileName, "surat-pengantar-smkn1.pdf");
  const pdfDownload = await request("/bukti/" + pkl.id, undefined, true, 200);
  assert(String(pdfDownload).startsWith("%PDF-"));
  await request("/daftar-magang", undefined, false, 200);
  console.log(
    "Lulus - pendaftaran Magang / PKL dengan unggah surat pengantar PDF",
  );

  const sitemap = String(await request("/sitemap.xml"));
  assert(!sitemap.includes("/chatbot"));
  const redirectRes = await fetch(url + "/chatbot", { redirect: "manual" });
  assert.equal(redirectRes.status, 301);
  assert.equal(redirectRes.headers.get("location"), "/bantuan");
  for (const page of ["/galeri", "/produk", "/kontak"]) {
    await request(page, undefined, false, 404);
    assert(!sitemap.includes(page));
  }

  await post(
    "save",
    { kind: "Proyek", title: "Proyek uji", year: "2020", start: "2022-01-01" },
    400,
  );

  const school = await post("save", {
    kind: "Sekolah",
    title: "SMK Uji",
    published: true,
  });
  const cohort = await post("save", {
    kind: "Angkatan",
    title: "2024",
    parent: school.id,
    cohortNo: 1,
    academic: "2024/2025",
    published: true,
  });
  await post(
    "save",
    {
      kind: "Angkatan",
      title: "2024",
      parent: school.id,
      cohortNo: 1,
      published: false,
    },
    400,
  );
  await post(
    "save",
    {
      kind: "Angkatan",
      title: "2024",
      parent: school.id,
      cohortNo: 0,
      published: false,
    },
    400,
  );
  await post("save", {
    kind: "Angkatan",
    title: "2024",
    parent: school.id,
    cohortNo: 2,
    published: true,
  });

  const intake = await post("save", {
    kind: "Gelombang",
    title: "Gelombang 2",
    parent: cohort.id,
    start: "2024-12-01",
    end: "2025-01-31",
    published: true,
  });
  const albumSaved = await post("save", {
    kind: "Album",
    title: "Praktik jaringan",
    parent: intake.id,
    unit: units[1],
    published: true,
  });
  const album = get(albumSaved.id);
  const rows = await publicRows();
  assert.equal(lineage(rows, album)[1].title, "2024");

  const image =
    "data:image/png;base64," +
    (
      await sharp({
        create: { width: 350, height: 440, channels: 3, background: "#254476" },
      })
        .png()
        .toBuffer()
    ).toString("base64");
  const payload = {
    kind: "Foto",
    title: "Gambar uji",
    parent: album.id,
    image,
  };
  await post("save", { ...payload, image: "data:image/png;base64,YWJj" }, 400);
  const { id } = await post("save", payload);
  await post("save", payload, 400);
  for (const p of ["/foto/", "/mini/", "/asli/"])
    await request(p + id, undefined, false, 401);
  assert(!(await publicRows()).some((f) => f.id === id));

  const j: Row = {
    ...draft(rows, album),
    source: album.id,
    review: true,
    photos: [id],
    time: "2035-02-02T00:15",
  };
  await post("job", j, 400);
  await post("save", { ...get(id), web: true, published: true, ig: true });
  await request("/mini/" + id);
  await post("save", { ...album, published: false });
  await request("/foto/" + id, undefined, false, 401);
  await post("save", album);
  assert(
    (await publicRows()).some((f) => f.id === id && f.parent === album.id),
  );

  const art = await post("art", j);
  const m = await sharp(art as Buffer).metadata();
  assert.equal(m.width, 1080);
  assert.equal(m.height, 1350);
  assert.equal(m.format, "jpeg");

  const job = await post("job", j);
  assert.equal(job.due, "2035-02-01T16:15:00.000Z");
  assert.equal(localTime(job.due), j.time);
  await post("job", j, 400);

  save({ ...job, due: "2000-01-01T00:00:00Z" });
  await tick(async () => {
    throw Error("Uji gangguan");
  });
  assert.equal(get(job.id).tries, 1);

  save({ ...get(job.id), retry: null });
  let runs = 0;
  await Promise.all([
    tick(async () => {
      runs++;
    }),
    tick(async () => {
      runs++;
    }),
  ]);
  assert.equal(runs, 1);
  assert.equal(get(job.id).status, "Simulasi selesai");

  const pending = await post("job", { ...j, time: "2035-02-03T00:15" });
  await post("save", { ...get(id), web: false, ig: false });
  assert.equal(get(pending.id).status, "Dibatalkan");
  await request("/mini/" + id, undefined, false, 401);

  console.log(
    "Lulus - arsip lintas tahun, validasi angkatan, duplikat, privasi, JPEG, WITA, percobaan ulang, dan pencabutan izin",
  );
} finally {
  server.close();
  db.close();
  if (dir.startsWith(".test" + process.pid + "-"))
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      console.warn("Berkas uji tertinggal di " + dir);
    }
}
