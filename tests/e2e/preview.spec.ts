/** The preview for GitHub Pages, in the folder scripts/preview.ts makes. */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { root } from "../pages.ts";
import { themes } from "./support.ts";

test("the preview shows every theme, in both schemes", async ({ page }) => {
    const folder = `artifacts/preview-${process.pid}`;
    execFileSync(process.execPath, [join(root, "scripts/preview.ts"), folder]);
    const problems: string[] = [];
    page.on("pageerror", error => problems.push(error.message));
    // In a folder, as on GitHub Pages.
    await page.route("http://preview.test/**", route => {
        const { pathname } = new URL(route.request().url());
        const path = pathname.replace("/swagger-custom-themes/", "") || "index.html";
        const types: Record<string, string> = { html: "text/html", css: "text/css", js: "text/javascript" };
        try {
            const body = readFileSync(join(root, folder, path));
            return route.fulfill({
                body,
                contentType: types[path.split(".").at(-1) ?? ""] ?? "application/json"
            });
        } catch {
            problems.push(`${pathname} is missing`);
            return route.fulfill({ status: 404 });
        }
    });
    await page.goto("http://preview.test/swagger-custom-themes/?theme=bulma&scheme=dark");
    await page.locator(".opblock").first().waitFor();
    const isDark = () => page.evaluate(() => document.documentElement.classList.contains("dark-mode"));
    const look = () => page.evaluate(() => getComputedStyle(document.body).getPropertyValue("--sk-page"));
    await expect(page.getByLabel("Theme")).toHaveValue("bulma");
    await expect.poll(isDark).toBe(true);

    await page.getByLabel("Scheme").selectOption("light");
    expect(await isDark()).toBe(false);
    for (const theme of themes) {
        await page.getByLabel("Theme").selectOption(theme);
        await expect(page.locator("#theme")).toHaveAttribute("href", `themes/${theme}.css`);
        await expect.poll(look).not.toBe("");
    }
    await page.getByLabel("Theme").selectOption("none");
    await expect.poll(look).toBe("");

    await page.locator('[id$="listOrders"] .opblock-summary-control').click();
    await page.locator('[id$="listOrders"] .try-out__btn').click();
    await page.locator('[id$="listOrders"] .execute').click();
    await expect(page.locator(".live-responses-table .response-col_status").nth(1)).toContainText("200");
    expect(problems).toEqual([]);
});
