/** Every state in every theme: it fits, everything can be seen and read, and the page has no errors. */
import { expect, test } from "@playwright/test";
import { open, type Scheme, states } from "../pages.ts";
import { lostFields, problems, shown, spills, texts, undrawn } from "./reading.ts";
import { schemes, themes } from "./support.ts";

const windows = { wide: { width: 1280, height: 720 }, phone: { width: 375, height: 740 } };
const widths = [320, 480, 640, 768, 900, 1024, 1280, 1920];

for (const theme of themes) {
    for (const scheme of schemes) {
        for (const state of states) {
            test(`${theme} ${scheme} ${state.name}`, async ({ page }) => {
                const errors: string[] = [];
                page.on("pageerror", error => errors.push(error.message));
                await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
                await open(page, theme, scheme, state);
                expect.soft(await problems(page)).toEqual([]);
                expect(errors).toEqual([]);
            });
        }

        test(`${theme} ${scheme} has icons`, async ({ page }) => {
            await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
            for (const state of states.filter(({ name }) => ["operation", "authorize"].includes(name))) {
                const icons =
                    state.name === "authorize" ? ".dialog-ux svg" : "#swagger-ui svg:not(:has(defs))";
                await open(page, "none", scheme, state);
                const expected = await shown(page, icons);
                expect(expected).toContain(true);
                await open(page, theme, scheme, state);
                expect.soft(await undrawn(page, icons, expected), state.name).toEqual([]);
            }
        });
    }

    test(`${theme} is dark when Swagger UI is, whatever the system is`, async ({ page }) => {
        const state = states.find(({ name }) => name === "try-it-out");
        if (!state) throw new Error("There is no state to look at");
        const look = async (system: Scheme, scheme: Scheme) => {
            await page.emulateMedia({ colorScheme: system, reducedMotion: "reduce" });
            await open(page, theme, scheme, state);
            await page.addStyleTag({ content: "* { transition: none !important }" });
            return page.evaluate(isDark => {
                document.documentElement.classList.toggle("dark-mode", isDark);
                return ["body", ".opblock", ".btn.try-out__btn", "input[type=text]", ".info .title"].map(
                    name => {
                        const node = document.querySelector(name);
                        if (!node) throw new Error(`There is no ${name}`);
                        const { color, backgroundColor, borderTopColor } = getComputedStyle(node);
                        return [name, color, backgroundColor, borderTopColor].join(" ");
                    }
                );
            }, scheme === "dark");
        };
        const [light, dark] = [await look("light", "light"), await look("dark", "dark")];
        expect(light).not.toEqual(dark);
        expect(await look("dark", "light")).toEqual(light);
        expect(await look("light", "dark")).toEqual(dark);
    });

    for (const state of states) {
        test(`${theme} shows what Swagger UI shows: ${state.name}`, async ({ page }) => {
            await page.emulateMedia({ reducedMotion: "reduce" });
            for (const [name, size] of Object.entries(windows)) {
                await page.setViewportSize(size);
                await open(page, "none", "light", state);
                const theirs = await texts(page);
                const theirLost = await lostFields(page);
                await open(page, theme, "light", state);
                const ours = await texts(page);
                const lost = (await lostFields(page)).filter(field => !theirLost.includes(field));
                expect.soft(lost, name).toEqual([]);
                const words = (list: typeof ours) => list.map(([text]) => text.replace(/^\d+$/, "number"));
                expect(words(ours)).toEqual(words(theirs));
                const different = ours.filter(([, trouble], index) => {
                    const other = theirs[index]?.[1] ?? "";
                    return (trouble && !other) || (other === "hidden" && trouble !== "hidden");
                });
                expect.soft(different, name).toEqual([]);
            }
        });

        test(`${theme} fits every window: ${state.name}`, async ({ page }) => {
            await open(page, theme, "light", state);
            const wider: number[] = [];
            for (const width of widths) {
                await page.setViewportSize({ width, height: 800 });
                if (await spills(page)) wider.push(width);
                const bars = await page.locator(".topbar").all();
                for (const bar of bars) {
                    const height = await bar.evaluate(node => node.getBoundingClientRect().height);
                    expect.soft(height, `height of the bar at ${width}`).toBeLessThan(140);
                }
            }
            expect(wider).toEqual([]);
        });
    }
}
