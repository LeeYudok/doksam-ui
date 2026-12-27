import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { baseOverlayPlugin } from "./scripts/registry/vitest-base-overlay";

export default defineConfig({
  plugins: [baseOverlayPlugin("radix", __dirname), react()],
  test: {
    environment: "jsdom",
    environmentOptions: { jsdom: { url: "http://localhost/" } },
    setupFiles: ["./vitest.setup.ts"],
    include: ["test/multi-base-smoke.radix.test.tsx"],
  },
});
