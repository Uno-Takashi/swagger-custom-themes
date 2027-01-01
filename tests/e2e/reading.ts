/** What a visitor can read on a page. */
import { join } from "node:path";
import { AxeBuilder } from "@axe-core/playwright";
import type { Page } from "@playwright/test";

interface Box {
    x: number;
    y: number;
    width: number;
    height: number;
}
/** What reading.js adds to the page. */
declare const reading: {
    place(selector: string): Box | null;
    faint(values: [selector: string, pseudo: string, picture: string]): Promise<string>;
    drawn(picture: string): Promise<number>;
    kinds(selectors: string[]): string[];
    hints(): string[];
    texts(): [text: string, trouble: string][];
    fields(): [name: string, trouble: string][];
    spills(): boolean;
};

const still = `
*, ::before, ::after { transition: none !important; animation: none !important }
* { pointer-events: auto !important }
[data-measured] option { color: transparent !important }
[data-measured], [data-measured]::placeholder {
    -webkit-text-fill-color: transparent !important;
    text-shadow: none !important;
}`;

async function prepare(page: Page) {
    if (await page.evaluate(() => "reading" in globalThis)) return;
    await page.addStyleTag({ content: still });
    await page.addScriptTag({ path: join(import.meta.dirname, "reading.js") });
}

/** Measures the text of an element on a picture of what is behind it. */
async function faint(page: Page, selector: string, pseudo = ""): Promise<string[]> {
    const place = await page.evaluate(name => reading.place(name), selector);
    if (!place) return [];
    const picture = (await page.screenshot({ clip: place })).toString("base64");
    const problem = await page.evaluate(values => reading.faint(values), [selector, pseudo, picture] as [
        string,
        string,
        string
    ]);
    return problem ? [problem] : [];
}

/** What axe finds. Contrasts that it cannot tell, as on a gradient, and those of hints are measured here. */
export async function problems(page: Page, within?: string): Promise<string[]> {
    await prepare(page);
    const axe = new AxeBuilder({ page }).withRules(["color-contrast", "link-in-text-block"]);
    const { violations, incomplete } = await (within ? axe.include(within) : axe).analyze();
    const found = violations.flatMap(({ id, nodes }) =>
        nodes.map(node => `${id}: ${node.target.join(" ")} ${node.any[0]?.message ?? ""}`)
    );
    const unsure = incomplete
        .filter(({ id }) => id === "color-contrast")
        .flatMap(({ nodes }) => nodes.map(({ target }) => String(target[0])));
    for (const selector of await page.evaluate(names => reading.kinds(names), unsure))
        found.push(...(await faint(page, selector)));
    for (const selector of within ? [] : await page.evaluate(() => reading.hints()))
        found.push(...(await faint(page, selector, "::placeholder")));
    return found;
}

/** Which icons are there without pointing at anything, in the order of the page. */
export async function shown(page: Page, selector: string): Promise<boolean[]> {
    await prepare(page);
    await page.mouse.move(0, 0);
    const icons = await page.locator(selector).all();
    return Promise.all(icons.map(icon => icon.isVisible()));
}

/** Icons that are missing, or that cannot be told from what is behind them. `expected`: what `shown` tells. */
export async function undrawn(page: Page, selector: string, expected: boolean[]): Promise<string[]> {
    await prepare(page);
    await page.mouse.move(0, 0);
    const found: string[] = [];
    const icons = await page.locator(selector).all();
    if (icons.length !== expected.length) return [`${icons.length} icons and not ${expected.length}`];
    for (const [index, icon] of icons.entries()) {
        if (!expected[index]) continue;
        let contrast = 0;
        if (await icon.isVisible()) {
            await icon.scrollIntoViewIfNeeded();
            const picture = (await icon.screenshot()).toString("base64");
            contrast = await page.evaluate(image => reading.drawn(image), picture);
        }
        if (contrast < 3)
            found.push(
                `${contrast.toFixed(2)}: ${await icon.evaluate(node => node.outerHTML.slice(0, 120))}`
            );
    }
    return found;
}

/** Every text in the order of the page, and why it cannot be seen: empty for one that can. */
export async function texts(page: Page): Promise<[text: string, trouble: string][]> {
    await prepare(page);
    return page.evaluate(() => reading.texts());
}

/** Whether something reaches over the left or the right edge of the window. */
export async function spills(page: Page): Promise<boolean> {
    await prepare(page);
    return page.evaluate(() => reading.spills());
}

/** Fields that cannot be seen, and why. */
export async function lostFields(page: Page): Promise<string[]> {
    await prepare(page);
    const fields = await page.evaluate(() => reading.fields());
    return fields.filter(([, trouble]) => trouble).map(pair => pair.join(": "));
}
