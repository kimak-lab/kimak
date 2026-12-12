import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { kimakSourceAliases, kimakTestDefaults } from "../../../vitest.shared";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: kimakSourceAliases,
  },
  test: {
    ...kimakTestDefaults,
    name: "headless-react",
    environment: "jsdom",
    setupFiles: ["./src/setup.ts"],
    include: ["src/**/*.test.tsx"],
  },
});
