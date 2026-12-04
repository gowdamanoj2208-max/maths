import { defineConfig } from "@playwright/test";

const productionPreview = process.env.CRIMEMATRIX_PREVIEW === "1";

export default defineConfig({
  testDir: "./e2e",
  outputDir: "./.playwright-results",
  use: {
    baseURL: "http://127.0.0.1:4173",
  },
  webServer: {
    command: productionPreview
      ? "npm run preview -- --host 127.0.0.1 --port 4173 --strictPort"
      : "npm run dev -- --host 127.0.0.1 --port 4173 --strictPort --bypass-lock",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !productionPreview && !process.env.CI,
    timeout: 30_000,
  },
});
