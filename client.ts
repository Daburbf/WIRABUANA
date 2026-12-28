import { ref, computed } from "vue";
import type { Row } from "./shared.ts";
export const rows = ref<Row[]>([]),
  profile = computed(() => list("Profil")[0] || {}),
  error = ref(""),
  notice = ref("");
export const whatsapp = computed(
  () => profile.value.wa || "https://wa.me/6287878422221",
);
export const list = (kind: string) => rows.value.filter((r) => r.kind === kind);
export const find = (id: any) => rows.value.find((r) => r.id === id);
export const photos = (r?: Row) =>
  list("Foto")
    .filter((f) => f.parent === r?.id && !f.orgCover)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
export const cover = (r?: Row) =>
  photos(r).find((f) => f.cover) || photos(r)[0];
export const orgCover = (r?: Row) =>
  list("Foto")
    .filter((f) => f.parent === r?.id && f.orgCover)
    .sort((a, b) => String(b.updated).localeCompare(a.updated))[0];
function readCart(): Record<string, number> {
  try {
    const raw = JSON.parse(localStorage.getItem("cart") || "{}");
    return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}
export const cart = ref<Record<string, number>>(readCart());
export function change(id: string, qty: number) {
  if (qty > 0) cart.value[id] = Math.min(999, qty);
  else delete cart.value[id];
  try {
    localStorage.setItem("cart", JSON.stringify(cart.value));
  } catch {}
}
export const items = computed<Row[]>(() =>
  list("Produk")
    .filter((r) => cart.value[r.id])
    .map((r) => ({ ...r, qty: cart.value[r.id] })),
);
export async function api(route: string, data?: any): Promise<any> {
  error.value = "";
  notice.value = "";
  try {
    const res = await fetch(
      "/api/" + route,
      data
        ? {
            method: "POST",
            headers: { "X-WB": "1", "Content-Type": "application/json" },
            body: JSON.stringify(data),
          }
        : {},
    );
    if (!res.ok) {
      error.value = (await res.json()).error;
      return null;
    }
    return route === "manage/art" ? await res.blob() : await res.json();
  } catch {
    error.value = "Koneksi terputus. Periksa jaringan dan coba lagi.";
    return null;
  }
}
export async function refresh() {
  const r = await api("public");
  if (r) rows.value = r.rows;
}
export function fileData(file: File) {
  return new Promise<string>((resolve, reject) => {
    if (!file || file.size > 6291456)
      return reject(Error("Pilih berkas hingga 6 MB."));
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(Error("Berkas tidak terbaca."));
    reader.readAsDataURL(file);
  });
}
