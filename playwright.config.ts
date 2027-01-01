import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
    testDir: "tests/e2e",
    outputDir: "artifacts/tests",
    fullyParallel: true,
    forbidOnly: Boolean(process.env["CI"]),
    retries: process.env["CI"] ? 1 : 0,
    workers: process.env["CI"] ? 3 : 6,
    timeout: 90_000,
    reporter: process.env["CI"] ? [["github"], ["list"]] : [["dot"]],
    use: { locale: "en-US", trace: "retain-on-failure" },
    projects: [
        { name: "chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "firefox", use: { ...devices["Desktop Firefox"] } },
        { name: "webkit", use: { ...devices["Desktop Safari"] } }
    ]
});
