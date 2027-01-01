/** Everything the keyboard reaches shows it, and checkboxes work. */
import { expect, test } from "@playwright/test";
import { open, states } from "../pages.ts";
import { schemes, themes } from "./support.ts";

const state = (name: string) => {
    const found = states.find(item => item.name === name);
    if (!found) throw new Error(`There is no state "${name}"`);
    return found;
};

/** Runs in the page: everything a library may show the keyboard with. */
function look(node: Element) {
    const { outlineStyle, outlineWidth, outlineColor, boxShadow, borderColor, clip } = getComputedStyle(node);
    return [outlineStyle === "none" ? "" : outlineWidth + outlineColor, boxShadow, borderColor, clip].join();
}

for (const theme of themes) {
    for (const scheme of schemes) {
        test(`${theme} ${scheme} shows what has the keyboard`, async ({ page, browserName }) => {
            test.skip(
                browserName === "webkit",
                "Tab skips links and buttons there, as in Safari's default settings"
            );
            await open(page, theme, scheme, state("try-it-out"));
            await page.addStyleTag({ content: "*, ::before, ::after { transition: none !important }" });
            await page.addScriptTag({ content: `window.look = ${look.toString()}` });
            await page.evaluate(() => window.scrollTo(0, 0));
            const missing: string[] = [];
            let reached = 0;
            for (let step = 0; step < 45; step++) {
                await page.keyboard.press("Tab");
                const name = await page.evaluate(() => {
                    const { look: lookAt } = window as unknown as { look: (node: Element) => string };
                    const node = document.activeElement;
                    if (!(node instanceof HTMLElement) || node === document.body || node.tagName === "MAIN")
                        return null;
                    const places = [node, ...(node.parentElement ? [node.parentElement] : [])];
                    const after = places.map(lookAt).join();
                    node.blur();
                    const before = places.map(lookAt).join();
                    node.focus();
                    return before === after ? `${node.tagName}.${node.className}` : "";
                });
                if (name !== null) reached++;
                if (name) missing.push(name);
            }
            expect(reached).toBeGreaterThan(20);
            expect([...new Set(missing)]).toEqual([]);
        });
    }

    test(`${theme} has checkboxes that can be used`, async ({ page }) => {
        await open(page, theme, "light", state("authorize"));
        const box = page.getByRole("checkbox", { name: /read:books/ }).first();
        await box.focus();
        await page.keyboard.press("Space");
        await expect(box).toBeChecked();
        await page.locator(".scopes label", { hasText: "write:books" }).first().click();
        await expect(page.getByRole("checkbox", { name: /write:books/ }).first()).toBeChecked();
    });
}
