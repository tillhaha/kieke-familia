// vitest.config.ts — unit tests for the app's pure logic (no database, no network to real services)
import { defineConfig } from "vitest/config"
import path from "node:path"

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
    // The app's dates are local to the family (Europe/Berlin); run tests there too
    env: { TZ: "Europe/Berlin" },
  },
})
