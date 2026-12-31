/**
 * The real thing, not a likeness: a component written the way the library's own documentation has it, on an empty page with
 * the library's own stylesheet, and the same component in Swagger UI must come out with the same computed styles.
 */
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { open, states } from "../pages.ts";
import { root, schemes, themes } from "./support.ts";

const properties = [
    "color",
    "background-color",
    "background-image",
    "border-top-width",
    "border-top-style",
    "border-top-color",
    "border-top-left-radius",
    "padding-top",
    "padding-left",
    "font-size",
    "font-weight",
    "line-height",
    "letter-spacing",
    "text-transform",
    "box-shadow",
    "height"
];

/** Where each component is found in Swagger UI, and what is Swagger UI's there. */
const places: Record<string, { state: string; target: string; without?: string[]; also?: string[] }> = {
    primary: { state: "try-it-out", target: ".btn.execute" },
    secondary: { state: "operation", target: ".try-out__btn" },
    danger: { state: "try-it-out", target: ".try-out__btn.cancel" },
    input: { state: "try-it-out", target: 'tr[data-param-name="search"] input' },
    select: { state: "try-it-out", target: 'tr[data-param-name="status"] select' },
    textarea: { state: "body", target: "textarea.body-param__text", without: ["height"] },
    label: { state: "authorize", target: ".auth-container .wrapper > label" },
    // There is no text in it.
    checkbox: {
        state: "form",
        target: ".parameter__empty_value_toggle input",
        without: ["color", "font-size", "font-weight", "line-height"],
        also: ["width"]
    },
    // As wide and heavy as the others in the column.
    badge: { state: "list", target: ".opblock-get .opblock-summary-method", without: ["font-weight"] }
};

/** Runs in the page. */
const styles = (node: Element, list: string[]) => {
    const style = getComputedStyle(node);
    return Object.fromEntries(
        list.map(name => {
            const value = style.getPropertyValue(name);
            // Heights end in fractions of a pixel, and pictures are written with other escapes (scripts/build.mjs).
            if (name === "height" || name === "width") return [name, Math.round(Number.parseFloat(value))];
            return [name, value.replace(/%(3C|3E|26)/g, decodeURIComponent)];
        })
    );
};

for (const theme of themes) {
    const { default: definition } = await import(join(root, "themes", theme, "theme.mjs"));

    for (const scheme of schemes) {
        test(`${theme} ${scheme}`, async ({ browser }) => {
            const context = await browser.newContext({ colorScheme: scheme, reducedMotion: "reduce" });
            const names = Object.keys(definition.samples);
            const page = await context.newPage();
            const model = await context.newPage();
            const attributes = definition.page[scheme];
            await model.setContent(
                `<!doctype html><html lang="en" ${attributes}><style>${await definition.library()}</style>` +
                    `<body ${attributes}>${names.map(name => `<div data-sample="${name}">${definition.samples[name]}</div>`).join("")}`
            );

            let opened = "";
            for (const name of names) {
                const place = places[name];
                if (!place) throw new Error(`"${name}" has no place`);
                if (opened !== place.state) {
                    const state = states.find(item => item.name === place.state);
                    if (!state) throw new Error(`There is no state "${place.state}" in tests/pages.ts`);
                    await open(page, theme, scheme, state);
                    await page.addStyleTag({
                        content: "*, ::before, ::after { transition: none !important }"
                    });
                    // A field has its library's look of being used while the dialog opens on it.
                    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
                    opened = place.state;
                }
                // What a component inherits is the same in both.
                const target = page.locator(place.target).first();
                const inherited = await target.evaluate(node => {
                    const { fontSize, lineHeight, color } = getComputedStyle(node.parentElement ?? node);
                    const line = Number.parseFloat(lineHeight) / Number.parseFloat(fontSize);
                    return { fontSize, lineHeight: String(line), color };
                });
                const box = model.locator(`[data-sample="${name}"]`);
                await box.evaluate(
                    (node, style) => Object.assign((node as HTMLElement).style, style),
                    inherited
                );

                const different = definition.differences?.[name] ?? {};
                const except = new Set([
                    ...(place.without ?? []),
                    ...(Array.isArray(different) ? different : (different[scheme] ?? []))
                ]);
                const wanted = [...properties, ...(place.also ?? [])].filter(
                    property => !except.has(property)
                );
                const sample = box.locator(":not(:has(*)):not(option), select").first();
                expect
                    .soft(await target.evaluate(styles, wanted), name)
                    .toEqual(await sample.evaluate(styles, wanted));
            }
            await context.close();
        });
    }
}
