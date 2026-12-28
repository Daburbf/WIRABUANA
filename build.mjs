import { build } from "vite";
import { parse, compileScript } from "vue/compiler-sfc";
import ts from "typescript";
await build({
  resolve: { preserveSymlinks: true },
  configFile: false,
  esbuild: false,
  plugins: [
    {
      name: "vue-local",
      enforce: "pre",
      transform(code, id) {
        if (id.endsWith(".vue")) {
          const { descriptor } = parse(code, { filename: id });
          code = compileScript(descriptor, {
            id,
            inlineTemplate: true,
          }).content;
        }
        if (/\.(vue|ts)$/.test(id))
          code = ts.transpileModule(code, {
            compilerOptions: {
              module: ts.ModuleKind.ESNext,
              target: ts.ScriptTarget.ES2020,
            },
          }).outputText;
        return code
          .replaceAll("process.env.NODE_ENV", '"production"')
          .replaceAll("__VUE_OPTIONS_API__", "true")
          .replaceAll("__VUE_PROD_DEVTOOLS__", "false")
          .replaceAll("__VUE_PROD_HYDRATION_MISMATCH_DETAILS__", "false");
      },
    },
  ],
  build: {
    assetsInlineLimit: 36000,
    minify: false,
    target: "esnext",
    cssMinify: false,
  },
});
