import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { scryptSync, timingSafeEqual } from "node:crypto";
import {
  all,
  db,
  get,
  save,
  ensure,
  dir,
  visible,
  upload,
  revoke,
  token,
} from "./store.ts";
import { submit, ticket, clean } from "./tickets.ts";
import { kinds, parents, mediaKinds, type Row } from "./shared.ts";
import { live, tick, schedule, render } from "./social.ts";
const port = Number(process.env.PORT || 3030),
  origin = process.env.ORIGIN || "http://127.0.0.1:" + port;
const sessions = new Map<string, number>(),
  limits = new Map<string, number>();
export function bootstrap() {
  const password = token(),
    salt = token();
  db.prepare("INSERT OR REPLACE INTO admin VALUES(1,?,?)").run(
    salt,
    scryptSync(password, salt, 64).toString("hex"),
  );
  return password;
}
function limit(ip: string, n: number) {
  const count = (limits.get(ip) || 0) + 1;
  limits.set(ip, count);
  ensure(count <= n, "Terlalu banyak percobaan. Tunggu satu menit.", 429);
}
setInterval(() => {
  limits.clear();
  const now = Date.now();
  for (const [id, exp] of sessions) if (exp <= now) sessions.delete(id);
}, 60000).unref();
async function edit(b: Row) {
  const old = get(b.id),
    kind = b.kind;
  ensure(
    kinds.includes(kind) && (!b.id || old?.kind === kind) && b.title?.trim(),
    "Lengkapi judul atau nama.",
  );
  if (kind === "Profil" || kind === "Identitas")
    ensure(
      old && b.published && !b.archived,
      "Identitas utama harus tetap aktif.",
    );
  if (kind === "Proyek" && b.year) {
    ensure(/^\d{4}$/.test(b.year), "Isi tahun instalasi dengan empat digit.");
    ensure(
      !b.start || b.start.slice(0, 4) === String(b.year),
      "Tahun instalasi harus sesuai dengan tanggal mulai.",
    );
  }
  if (kind === "Angkatan") {
    if (b.cohortNo !== undefined && b.cohortNo !== "")
      ensure(
        Number.isSafeInteger(b.cohortNo) && b.cohortNo > 0,
        "Nomor angkatan harus bilangan bulat positif.",
      );
    ensure(
      /^\d{4}$/.test(b.title) &&
        !all(kind).some(
          (x) =>
            x.parent === b.parent &&
            x.title === b.title &&
            (x.cohortNo || null) === (b.cohortNo || null) &&
            x.id !== b.id &&
            !x.archived,
        ),
      "Periksa tahun dan nomor angkatan. Kombinasi ini harus unik per sekolah.",
    );
  }
  if (kind === "Gelombang")
    ensure(b.start && b.end >= b.start, "Periksa tanggal mulai dan berakhir.");
  if (kind === "Layanan")
    ensure(
      ["Wirabuana Computer", "Wirabuana Network Solution"].includes(b.unit),
      "Pilih unit layanan.",
    );
  if (kind === "Kemitraan" && b.published)
    ensure(
      /^\d{4}$/.test(b.year) && b.text && b.unit,
      "Lengkapi tahun, lingkup kerja sama dan unit.",
    );
  if (kind === "Profil")
    ensure(
      !b.wa || /^https:\/\/(wa\.me|wa\.link)\/[a-z0-9]+$/i.test(b.wa),
      "Isi tautan WhatsApp terverifikasi.",
    );
  if (kind === "Produk")
    ensure(
      !b.price || (Number.isSafeInteger(b.price) && b.price > 0),
      "Periksa harga.",
    );
  if (parents[kind])
    ensure(get(b.parent)?.kind === parents[kind], "Pilih induk arsip.");
  else if (kind !== "Foto") delete b.parent;
  delete b.file;
  delete b.digest;
  delete b.secret;
  if (kind === "Foto") {
    const source = get(b.parent);
    ensure(mediaKinds.includes(source?.kind));
    if (!["Proyek", "Kemitraan"].includes(source.kind)) delete b.orgCover;
    if (b.orgCover) {
      b.cover = false;
      b.hero = false;
    }
    if (old?.creditKey) b.creditKey = old.creditKey;
    else delete b.creditKey;
    if (old) {
      b.file = old.file;
      b.digest = old.digest;
    } else {
      const data = await upload(b.image);
      ensure(
        !all("Foto").some((f) => f.digest === data.digest),
        "Foto yang sama sudah tersimpan. Periksa pustaka media.",
      );
      Object.assign(b, data);
    }
    if (get(b.parent)?.kind === "Identitas") {
      const { default: sharp } = await import("sharp");
      const info = await sharp(dir + "/" + b.file + ".webp").metadata();
      ensure(
        info.width >= 420,
        "Gunakan logo asli selebar minimal 420 piksel untuk tampilan 2×.",
      );
    }
    if (b.cover || b.hero)
      for (const f of all(kind))
        if (
          f.id !== b.id &&
          ((b.hero && f.hero) || (b.cover && f.parent === b.parent && f.cover))
        ) {
          if (b.hero) f.hero = false;
          if (b.cover && f.parent === b.parent) f.cover = false;
          save(f);
        }
  }
  delete b.image;
  if (
    old &&
    (b.archived ||
      (old.ig && !b.ig) ||
      (old.web && !b.web) ||
      old.parent !== b.parent)
  )
    revoke(b.id);
  return { id: save(b) };
}
export const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
  );
  function send(data: any, type = "application/json") {
    res.setHeader("Content-Type", type);
    res.end(type === "application/json" ? JSON.stringify(data) : data);
  }
  try {
    const path = new URL(req.url!, "http://localhost").pathname,
      ip = req.socket.remoteAddress || "",
      sid = req.headers.cookie?.match(/(?:^|; )wb=([\w-]+)/)?.[1] || "",
      admin = (sessions.get(sid) || 0) > Date.now();
    const guard = () => ensure(admin, "Masuk kembali sebagai admin.", 401);
    if (path.startsWith("/api/")) {
      const route = path.slice(5);
      if (route === "public")
        return send({ rows: all().filter(visible).map(clean) });
      if (route === "admin") {
        guard();
        return send({
          live,
          rows: all().map(clean),
          audit: db
            .prepare("SELECT * FROM audit ORDER BY rowid DESC LIMIT 250")
            .all(),
        });
      }
      ensure(
        req.method === "POST" &&
          req.headers["x-wb"] === "1" &&
          req.headers.origin === origin,
        "Muat ulang dari alamat situs yang benar.",
        403,
      );
      if (route.startsWith("manage/")) guard();
      else
        limit(ip + route, route === "login" ? 6 : route === "submit" ? 10 : 25);
      let raw = "",
        b: Row;
      req.setEncoding("utf8");
      for await (const data of req) {
        raw += data;
        ensure(raw.length < 9000000, "Ukuran lampiran melebihi batas.");
      }
      try {
        b = JSON.parse(raw);
      } catch {
        ensure(false);
      }
      ensure(
        JSON.stringify({ ...b, image: undefined }).length < 48000,
        "Ringkas isian Anda.",
      );
      if (route === "login") {
        ensure(
          typeof b.password === "string" && b.password.length > 0,
          "Isi kata sandi admin.",
          401,
        );
        const user = db.prepare("SELECT * FROM admin").get();
        ensure(
          user &&
            timingSafeEqual(
              scryptSync(b.password, String(user.salt), 64),
              Buffer.from(String(user.digest), "hex"),
            ),
          "Periksa kata sandi admin.",
          401,
        );
        const id = token();
        sessions.set(id, Date.now() + 28800000);
        res.setHeader(
          "Set-Cookie",
          "wb=" +
            id +
            "; Path=/; HttpOnly; SameSite=Strict; Max-Age=28800" +
            (origin.startsWith("https:") ? "; Secure" : ""),
        );
        return send({ ok: true });
      }
      if (route === "logout") {
        sessions.delete(sid);
        res.setHeader(
          "Set-Cookie",
          "wb=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0",
        );
        return send({ ok: true });
      }
      if (route === "submit") return send(await submit(b));
      if (route === "lookup" || route === "manage/ticket")
        return send(ticket(b, route === "manage/ticket"));
      if (route === "manage/save") return send(await edit(b));
      if (route === "manage/art") return send(await render(b), "image/jpeg");
      if (route === "manage/job") {
        if (!b.command) await render(b);
        return send(schedule(b));
      }
      ensure(false, "Alamat tidak ditemukan.", 404);
    }
    const [, type, id] = path.split("/");
    if (["foto", "mini", "asli", "bukti"].includes(type)) {
      const f = get(id);
      if (type === "bukti") {
        guard();
        ensure(f?.kind === "Tiket" && f.file);
      } else {
        ensure(f?.kind === "Foto", "Foto tidak ditemukan.", 404);
        if (!visible(f) || type === "asli") guard();
      }
      if (type === "asli") {
        res.setHeader("Content-Disposition", "attachment");
        return send(
          readFileSync(dir + "/" + f.file),
          "application/octet-stream",
        );
      }
      if (type === "bukti" && f.fileMime === "application/pdf") {
        res.setHeader(
          "Content-Disposition",
          'inline; filename="' + (f.fileName || "surat-pengantar.pdf") + '"',
        );
        return send(
          readFileSync(dir + "/" + f.file + ".pdf"),
          "application/pdf",
        );
      }
      return send(
        readFileSync(
          dir + "/" + f.file + (type === "mini" ? ".small" : "") + ".webp",
        ),
        "image/webp",
      );
    }
    if (type === "feed") {
      const j = all("Jadwal").find(
        (j) =>
          live &&
          id &&
          j.key === id &&
          ["Mengirim", "Menunggu"].includes(j.status),
      );
      ensure(j, "Tidak tersedia.", 404);
      const img = await render(j);
      ensure(get(j.id).key === id);
      return send(img, "image/jpeg");
    }
    if (path === "/sampul.jpg")
      return send(
        await render({
          title: "Servis komputer dan jaringan di Balikpapan",
          template: "Servis",
          photos: [],
        }),
        "image/jpeg",
      );
    if (path === "/sitemap.xml")
      return send(
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          [
            "",
            "tentang",
            "layanan",
            "magang",
            "daftar-magang",
            "asisten",
            "proyek",
            "bantuan",
            "kemitraan",
          ]
            .map((s) => "<url><loc>" + origin + "/" + s + "</loc></url>")
            .join("") +
          "</urlset>",
        "application/xml",
      );
    if (
      /^\/assets\/[\w.-]+\.(js|css|svg|jpg|png|ttf)$/.test(path) &&
      existsSync("dist" + path)
    )
      return send(
        readFileSync("dist" + path),
        path.endsWith(".css")
          ? "text/css"
          : path.endsWith(".svg")
            ? "image/svg+xml"
            : path.endsWith(".jpg")
              ? "image/jpeg"
              : path.endsWith(".png")
                ? "image/png"
                : path.endsWith(".ttf")
                  ? "font/ttf"
                  : "text/javascript",
      );
    if (path === "/favicon.ico") {
      res.statusCode = 204;
      return res.end();
    }
    if (path === "/chatbot") {
      res.statusCode = 301;
      res.setHeader("Location", "/bantuan");
      return res.end();
    }
    if (
      !/^\/(tentang|layanan|proyek|magang|daftar-magang|asisten|kemitraan|bantuan|status|keluhan|saran|servis|survei|keranjang|admin(?:\/masuk)?)?$/.test(
        path,
      )
    )
      res.statusCode = 404;
    if (path.startsWith("/admin") || path === "/status")
      res.setHeader("X-Robots-Tag", "noindex");
    send(
      readFileSync("dist/index.html", "utf8").replace(
        'content="/sampul.jpg',
        'content="' + origin + "/sampul.jpg",
      ),
      "text/html; charset=utf-8",
    );
  } catch (e: any) {
    res.statusCode = e.status || 500;
    if (!e.status)
      console.error(process.argv[2] === "test" ? e : e.code || e.name);
    send({
      error: e.status
        ? e.message
        : "Gagal memproses data. Periksa isian dan coba lagi.",
    });
  }
});
if (process.argv[2] === "admin")
  console.log("Simpan kata sandi di pengelola sandi.", bootstrap());
else if (process.argv[2] !== "test") {
  for (const j of all("Jadwal"))
    if (j.status === "Mengirim") {
      j.status = "Periksa Meta";
      save(j, "Sistem");
    }
  server.listen(port, "127.0.0.1", () =>
    console.log("Wirabuana berjalan di " + origin),
  );
  setInterval(
    () => tick().catch(() => console.error("Periksa antrean Instagram.")),
    30000,
  );
}
