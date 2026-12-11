import { defineConfig } from "tsup";

export default defineConfig({
  entry: [
    "src/index.ts",
    "src/button/index.ts",
    "src/spinner/index.ts",
    "src/button-group/index.ts",
    "src/popover/index.ts",
  ],
  format: ["esm"],
  dts: { compilerOptions: { ignoreDeprecations: "6.0" } },
  clean: true,
  sourcemap: true,
  treeshake: true,
});
