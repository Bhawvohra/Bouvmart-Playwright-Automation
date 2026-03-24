/// <reference types="node" />
import { defineConfig, devices, expect } from '@playwright/test';
import { devConfig } from "./config/dev.env";
import { uatConfig } from "./config/uat.env";

const devEnv = "DEV";
const uatEnv = "UAT";
const environment = process.env.ENVIRONMENT || devEnv; // Default to 'DEV'
const resultFile = environment === "DEV" ? "e2e-results-dev.xml" : "e2e-results-uat.xml";

let envConfig;

switch (environment) {
  case devEnv:
    envConfig = devConfig;
    break;
  case uatEnv:
    envConfig = uatConfig;
    break;
  default:
    throw new Error(`Unknown environment: ${environment}`);
}

// @ts-check
//const { defineConfig, devices } = require("@playwright/test");
//import { defineConfig } from '@playwright/test';
//import { expect } from "@playwright/test";

import { matchers } from "playwright-expect";

// Add custom matchers
expect.extend(matchers);

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  timeout: 120000,
  testDir: "./tests",
  // Folder for test artifacts such as screenshots, videos, traces, etc.
  outputDir: "test-results",
  /* Run tests in files in parallel */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 3 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ["junit", { outputFile: resultFile }], // Dynamic file name based on the environment
    ["allure-playwright", { resultsDir: "allure-results" }],
  ],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    browserName: "chromium",
    viewport: { width: 1280, height: 720 },
    ...envConfig,
    headless: true,
    screenshot: "only-on-failure", // Capture screenshot after each test failure.
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
    /* Set baseURL here to be able to use only relative path in tests */
    baseURL: envConfig.baseURL,
    gqlBaseURL: envConfig.gqlBaseURL,
  },
  projects: [
    {
      name: "Desktop Chrome",
      use: { ...devices["Desktop Chrome"] },
    },

    // Add other devices or configurations as needed

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
    // ],

    /* Run your local dev server before starting the tests */
    // webServer: {
    //   command: 'npm run start',
    //   url: 'http://127.0.0.1:3000',
    //   reuseExistingServer: !process.env.CI,
    // },
  ],
});

export const gqlBaseURL = envConfig.gqlBaseURL;

