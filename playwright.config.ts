import { defineConfig } from "@playwright/test";

// Tests run against the production export under a sub-path, as GitHub Pages serves it.
const BASE_PATH = "/JaimieEngineeringPortfolio";

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  // Software rendering, so the 3D view can be tested on machines without a GPU.
  use: { baseURL: `http://localhost:4173${BASE_PATH}/`, launchOptions: { args: ["--enable-unsafe-swiftshader"] } },
  webServer: {
    command: "npm run build && npm run preview",
    env: { BASE_PATH },
    url: `http://localhost:4173${BASE_PATH}/`,
    reuseExistingServer: false,
  },
});
