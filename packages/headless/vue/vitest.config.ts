import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";
import { kimakSourceAliases, kimakTestDefaults } from "../../../vitest.shared";

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: kimakSourceAliases,
  },
  test: {
    ...kimakTestDefaults,
    name: "headless-vue",
    environment: "jsdom",
    setupFiles: ["./src/setup.ts"],
    include: ["src/**/*.test.ts"],
  },
});
