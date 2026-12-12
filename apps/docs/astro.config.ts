import path from "node:path";
import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import svelte from "@astrojs/svelte";
import vue from "@astrojs/vue";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { kimakSourceAliases } from "../../vitest.shared";
import { demoTypes } from "./integrations/demo-types";
import { refreshGlobals } from "./integrations/refresh-globals";
import { docsShikiThemes } from "./src/lib/shiki";

const repoRoot = path.resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const pkg = (...segments: string[]) => path.join(repoRoot, "packages", ...segments);
const docsSrc = (...segments: string[]) =>
  fileURLToPath(new URL(path.posix.join("src", ...segments), import.meta.url));

export default defineConfig({
  output: "static",
  markdown: {
    shikiConfig: {
      themes: docsShikiThemes,
    },
  },
  integrations: [
    react({
      include: ["**/demos/**/*.tsx", "**/components/**/*.tsx"],
    }),
    vue(),
    svelte(),
    mdx(),
    demoTypes(),
    refreshGlobals(),
  ],
  server: {
    port: 5176,
  },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      // Workspace packages resolve to source (root and `/<component>` subpaths) so the docs
      // never need a package build. The theme CSS is not code and has no shared alias.
      alias: [
        { find: "@kimak/tailwind/theme.css", replacement: pkg("tailwind/src/theme.css") },
        ...kimakSourceAliases,
        // `@remixicon/vue` is one 2.7 MB module that does not tree-shake. The Vue icon examples
        // keep the real import (the Code tab shows it); the preview gets the same glyphs from a
        // local copy. See src/lib/remix-vue.ts.
        { find: /^@remixicon\/vue$/, replacement: docsSrc("lib/remix-vue.ts") },
      ],
    },
    ssr: {
      noExternal: [/^@kimak\//],
    },
    optimizeDeps: {
      exclude: [
        "@kimak/ui-react",
        "@kimak/ui-vue",
        "@kimak/ui-svelte",
        "@kimak/headless-react",
        "@kimak/headless-vue",
        "@kimak/headless-svelte",
        "@kimak/core",
        "@kimak/spec",
      ],
    },
  },
});
