import { defineConfig } from "vitest/config";
import { kimakSourceAliases, kimakTestDefaults } from "../../vitest.shared";

export default defineConfig({
  resolve: {
    alias: kimakSourceAliases,
  },
  test: {
    ...kimakTestDefaults,
    name: "tailwind",
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
