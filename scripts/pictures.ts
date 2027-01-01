/** Makes the pictures of the documents, in docs/images: node scripts/pictures.ts */
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { open, root, type Scheme, states } from "../tests/pages.ts";
import { themes } from "./build.mjs";

const images = join(root, "docs/images");
mkdirSync(images, { recursive: true });
const browser = await chromium.launch();

async function picture(theme: string, scheme: Scheme, name: string, width: number, height: number) {
    const state = states.find(item => item.name === name);
    if (!state) throw new Error(`There is no state "${name}"`);
    const page = await browser.newPage({ viewport: { width, height } });
    await open(page, theme, scheme, state);
    if (name === "try-it-out") {
        await page.locator('[id$="listBooks"]').evaluate(node => node.scrollIntoView());
    }
    await page.waitForTimeout(400);
    const result = await page.screenshot();
    await page.close();
    return result;
}

const titles = new Map<string, string>();
for (const theme of themes()) {
    const { default: definition } = (await import(`../themes/${theme}/theme.mjs`)) as {
        default: { title: string };
    };
    titles.set(theme, definition.title);
}

/** Every theme in one picture. */
async function overview(
    file: string,
    scheme: Scheme,
    name: string,
    width: number,
    height: number,
    columns: number
) {
    const taken = await Promise.all(themes().map(theme => picture(theme, scheme, name, width, height)));
    const cells = themes().map(
        (theme, index) =>
            `<figure><figcaption>${titles.get(theme)}</figcaption><img src="data:image/png;base64,${taken[index]?.toString("base64")}"></figure>`
    );
    const cell = 1880 / columns;
    const page = await browser.newPage({ viewport: { width: 1880 + 16 * (columns + 1), height: 100 } });
    await page.setContent(
        `<style>body{margin:16px;display:grid;gap:16px;grid-template-columns:repeat(${columns},${cell}px);background:#fff;font:600 18px sans-serif}` +
            `figure{margin:0}img{display:block;box-sizing:border-box;width:100%;margin-top:6px;border:1px solid #d0d0d0}</style>${cells.join("")}`
    );
    await page.screenshot({ path: join(images, file), fullPage: true });
    await page.close();
}

await Promise.all([
    overview("overview-light.png", "light", "try-it-out", 960, 760, 5),
    overview("overview-dark.png", "dark", "try-it-out", 960, 760, 5),
    overview("phone.png", "light", "list", 390, 780, 10)
]);
await browser.close();
