import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vitest/config";
import { kimakSourceAliases, kimakTestDefaults } from "../../../vitest.shared";

export default defineConfig({
  plugins: [
    svelte({
      compilerOptions: {
        runes: true,
      },
    }),
  ],
  resolve: {
    conditions: ["browser"],
    alias: kimakSourceAliases,
  },
  test: {
    ...kimakTestDefaults,
    name: "headless-svelte",
    environment: "jsdom",
    setupFiles: ["./src/setup.ts"],
    include: ["src/**/*.test.ts"],
  },
});
