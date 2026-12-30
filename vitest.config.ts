import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  // data/ is a separate private repository; its tests run when it is present.
  test: { include: ["tests/**/*.test.ts", "data/**/*.test.ts"] },
})
