import { defineConfig } from "@playwright/test";

// Tests run against the production export under a sub-path, as GitHub Pages serves it.
const BASE_PATH = "/JaimieEngineeringPortfolio";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  use: { baseURL: `http://localhost:4173${BASE_PATH}/` },
  webServer: {
    command: "npm run build && npm run preview",
    env: { BASE_PATH },
    url: `http://localhost:4173${BASE_PATH}/`,
    reuseExistingServer: false,
  },
});
