import { readdirSync, readFileSync } from "node:fs";
import { parse } from "vue/compiler-sfc";
import assert from "node:assert/strict";
function inspect(node, file) {
  if (node.type === 1) {
    const attrs = node.props.map((p) =>
      p.type === 6 ? p.name : p.arg?.content,
    );
    if (node.tag === "img")
      assert(attrs.includes("alt"), file + " memerlukan teks alternatif.");
    assert(
      !node.props.some((p) => p.type === 7 && p.name === "html"),
      file + " tidak boleh menyisipkan HTML mentah.",
    );
  }
  for (const child of node.children || []) inspect(child, file);
}
for (const file of readdirSync(".").filter((f) => f.endsWith(".vue"))) {
  const { descriptor, errors } = parse(readFileSync(file, "utf8"), {
    filename: file,
  });
  assert.equal(errors.length, 0, file);
  inspect(descriptor.template.ast, file);
}
console.log("Pemeriksaan templat Vue lulus.");
