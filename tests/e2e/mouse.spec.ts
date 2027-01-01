/** Links and buttons can be read while the mouse is on them. */
import { expect, test } from "@playwright/test";
import { open, states } from "../pages.ts";
import { problems } from "./reading.ts";
import { schemes, themes } from "./support.ts";

const names = process.env["ALL"] ? states.map(({ name }) => name) : ["list", "try-it-out", "authorize"];

for (const theme of themes) {
    for (const scheme of schemes) {
        for (const state of states.filter(({ name }) => names.includes(name))) {
            test(`${theme} ${scheme} ${state.name} under the mouse`, async ({ page }) => {
                test.slow();
                await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
                await open(page, theme, scheme, state);
                await page.addStyleTag({ content: "*, ::before, ::after { transition: none !important }" });
                const kinds = new Map<string, number>();
                const stops = page.locator("#swagger-ui :is(a, button):visible:enabled");
                for (const [index, stop] of (await stops.all()).entries()) {
                    const kind = await stop.evaluate(node => {
                        const above = node.closest(
                            ".opblock, .scheme-container, .topbar, .dialog-ux, section"
                        );
                        return [
                            above?.className,
                            node.parentElement?.className,
                            node.tagName,
                            node.className
                        ].join(" < ");
                    });
                    if (!kinds.has(kind)) kinds.set(kind, index);
                }
                expect(kinds.size).toBeGreaterThan(2);
                for (const [kind, index] of kinds) {
                    const stop = stops.nth(index);
                    await expect(() => stop.hover({ force: true })).toPass({ timeout: 10_000 });
                    await stop.evaluate(node => node.setAttribute("data-stop", ""));
                    const found = await problems(page, "[data-stop]");
                    await stop.evaluate(node => node.removeAttribute("data-stop"));
                    expect.soft(found, kind).toEqual([]);
                }
            });
        }
    }
}
