/**
 * Pictures of states for looking at: node scripts/sheet.ts <theme,...> <light|dark> [state,...] [width]
 * They go to artifacts/sheet/<theme>-<scheme>-<state>.png.
 */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { open, root, type Scheme, states } from "../tests/pages.ts";

const [themes = "", scheme = "light", names = "", width = "1100"] = process.argv.slice(2);
const folder = join(root, "artifacts/sheet");
mkdirSync(folder, { recursive: true });
const browser = await chromium.launch();
await Promise.all(
    themes.split(",").map(async theme => {
        const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
        page.setDefaultTimeout(8000);
        for (const state of states) {
            if (names && !names.split(",").includes(state.name)) continue;
            try {
                await open(page, theme, scheme as Scheme, state);
                await page.waitForTimeout(400);
                const fullPage = !state.name.startsWith("auth");
                await page.screenshot({
                    path: join(folder, `${theme}-${scheme}-${state.name}.png`),
                    fullPage
                });
            } catch (error) {
                process.stderr.write(`${theme} ${state.name}: ${String(error).slice(0, 400)}\n`);
            }
        }
    })
);
await browser.close();
