/**
 * A component written the way the library's own documentation has it, on an empty page with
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

/** What the text has of these. `data-frame` in a sample marks the element around it that has the rest. */
const ofText = new Set([
    "color",
    "font-size",
    "font-weight",
    "line-height",
    "letter-spacing",
    "text-transform"
]);

/** Where each component is found in Swagger UI, and what is Swagger UI's there. */
const places: Record<string, { state: string; target: string; without?: string[]; also?: string[] }> = {
    primary: { state: "try-it-out", target: ".btn.execute" },
    secondary: { state: "operation", target: ".try-out__btn" },
    danger: { state: "try-it-out", target: ".try-out__btn.cancel" },
    input: { state: "try-it-out", target: 'tr[data-param-name="search"] input' },
    select: { state: "try-it-out", target: 'tr[data-param-name="status"] select' },
    textarea: { state: "body", target: "textarea.body-param__text", without: ["height"] },
    label: { state: "authorize", target: ".auth-container .wrapper > label" },
    checkbox: {
        state: "form",
        target: ".parameter__empty_value_toggle:not(.disabled) input",
        without: ["color", "font-size", "font-weight", "line-height"],
        also: ["width"]
    },
    badge: { state: "list", target: ".opblock-get .opblock-summary-method", without: ["font-weight"] }
};

/** Runs in the page. */
const styles = (node: Element, list: string[]) => {
    const style = getComputedStyle(node);
    return Object.fromEntries(
        list.map(name => {
            if (name === "height" || name === "width")
                return [name, Math.round(node.getBoundingClientRect()[name])];
            if (name === "border-top-color" && style.borderTopWidth === "0px") return [name, "none"];
            const value = style.getPropertyValue(name).replace(/%(3C|3E|26)/g, decodeURIComponent);
            return [name, value.replace(/[\d.]+(?=px)/g, size => String(Number(Number(size).toFixed(2))))];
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
                    "<style>*, ::before, ::after { transition: none !important }</style>" +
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
                    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
                    opened = place.state;
                }
                const target = page.locator(place.target).first();
                if (name === "checkbox") {
                    await target.uncheck();
                    await target.blur();
                    await page.mouse.move(0, 0);
                }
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

                const { light, dark, ...both } = definition.differences?.[name] ?? {};
                const different: Record<string, string | null> = { ...both, ...{ light, dark }[scheme] };
                const except = new Set([
                    ...(place.without ?? []),
                    ...Object.keys(different).filter(property => different[property] === null)
                ]);
                const wanted = [...properties, ...(place.also ?? [])].filter(
                    property => !except.has(property)
                );
                const text = box.locator(":not(:has(*)):not(option), select").first();
                const frame =
                    (await box.locator("[data-frame]").count()) > 0 ? box.locator("[data-frame]") : text;
                const pick = (isText: boolean) => wanted.filter(item => ofText.has(item) === isText);
                for (const [property, value] of Object.entries(different))
                    await (ofText.has(property) ? text : frame).evaluate(
                        (node, [key, wish]) =>
                            (node as HTMLElement).style.setProperty(key, wish, "important"),
                        [property, value ?? ""] as const
                    );
                expect.soft(await target.evaluate(styles, wanted), name).toEqual({
                    ...(await frame.evaluate(styles, pick(false))),
                    ...(await text.evaluate(styles, pick(true)))
                });
            }
            await context.close();
        });
    }
}
