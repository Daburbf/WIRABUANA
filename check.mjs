import ts from "typescript";
import fs from "node:fs";
import { parse, compileScript } from "vue/compiler-sfc";
const files = fs
  .readdirSync(".")
  .filter((x) => x.endsWith(".ts") && !x.endsWith("check.ts"));
for (const file of fs.readdirSync(".").filter((x) => x.endsWith(".vue"))) {
  const { descriptor } = parse(fs.readFileSync(file, "utf8"), {
    filename: file,
  });
  compileScript(descriptor, { id: file, inlineTemplate: true });
  fs.writeFileSync(
    file + ".check.ts",
    descriptor.scriptSetup.content + "\nexport {}",
  );
  files.push(file + ".check.ts");
}
try {
  const opts = ts.convertCompilerOptionsFromJson(
    JSON.parse(fs.readFileSync("tsconfig.json")).compilerOptions,
    process.cwd(),
  ).options;
  const diagnostics = ts.getPreEmitDiagnostics(ts.createProgram(files, opts));
  console.log(
    ts.formatDiagnostics(diagnostics, {
      getCanonicalFileName: (x) => x,
      getCurrentDirectory: process.cwd,
      getNewLine: () => "\n",
    }),
  );
  if (diagnostics.length) process.exitCode = 1;
} finally {
  for (const file of files.filter((x) => x.endsWith(".vue.check.ts")))
    fs.unlinkSync(file);
}
