/** Every state in every theme: it can be read, it fits, and the page has no errors. */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { open, states } from "../pages.ts";
import { contrastOf } from "./contrast.ts";
import { schemes, themes } from "./support.ts";

for (const theme of themes) {
    for (const scheme of schemes) {
        for (const state of states) {
            test(`${theme} ${scheme} ${state.name}`, async ({ page }) => {
                const errors: string[] = [];
                page.on("pageerror", error => errors.push(error.message));
                await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
                await open(page, theme, scheme, state);
                // Colours change in small steps.
                await page.addStyleTag({ content: "*, ::before, ::after { transition: none !important }" });

                const { violations } = await new AxeBuilder({ page })
                    .withRules(["color-contrast", "link-in-text-block"])
                    .analyze();
                const found = violations.flatMap(({ id, nodes }) =>
                    nodes.map(node => `${id}: ${node.target.join(" ")} ${node.any[0]?.message ?? ""}`)
                );
                expect.soft(found).toEqual([]);

                // axe has no answer where a gradient or a picture lies on the colour.
                for (const button of await page
                    .locator(".btn:visible:enabled, .opblock-summary-method")
                    .all()) {
                    const name = await button.innerText();
                    expect
                        .soft(await button.evaluate(contrastOf), `contrast of "${name}"`)
                        .toBeGreaterThanOrEqual(4.5);
                }
                expect(errors).toEqual([]);
            });
        }

        test(`${theme} ${scheme} on a phone`, async ({ page }) => {
            await page.setViewportSize({ width: 375, height: 740 });
            for (const state of states.filter(({ name }) =>
                ["list", "try-it-out", "form", "schemas-3.1", "authorize", "missing-value"].includes(name)
            )) {
                await open(page, theme, scheme, state);
                const wide = await page.evaluate(() => {
                    const limit = document.documentElement.clientWidth;
                    if (document.documentElement.scrollWidth <= limit) return [];
                    return [...document.querySelectorAll("#swagger-ui *")]
                        .filter(node => node.getBoundingClientRect().right > limit + 1)
                        .filter(node => {
                            // What scrolls inside of its own box is no problem.
                            for (
                                let box = node.parentElement;
                                box?.id !== "swagger-ui" && box;
                                box = box.parentElement
                            ) {
                                if (getComputedStyle(box).overflowX !== "visible") return false;
                            }
                            return true;
                        })
                        .map(node => `${node.tagName}.${node.className}`)
                        .slice(0, 5);
                });
                expect.soft(wide, state.name).toEqual([]);
                const bar = await page.locator(".topbar").boundingBox();
                expect.soft(bar?.height, "height of the bar").toBeLessThan(140);
            }
        });
    }
}
