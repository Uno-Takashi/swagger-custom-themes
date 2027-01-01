import { describe, expect, it } from "vitest";
import { graft, own, prune } from "../../scripts/graft.mjs";

const flat = (css: string) => css.replace(/\s+/g, " ").trim();
const map = {
    ".btn": ".swagger-ui .btn",
    ".btn-primary": ".swagger-ui .btn.execute",
    ".field": [".swagger-ui input", ".swagger-ui textarea"],
    button: ".swagger-ui .btn"
};
const run = (css: string, options = {}) => flat(graft(css, { map, ...options }).css);

describe("graft", () => {
    it("moves a rule to Swagger UI's element and leaves its declarations alone", () => {
        expect(run(".btn { padding: 1px 2px }")).toBe(
            ":not(#_):where(.swagger-ui .btn):not(._) { padding: 1px 2px; }"
        );
    });

    it("keeps states, pseudo-elements and combinators", () => {
        expect(run(".btn:hover:not(:disabled)::before { color: red }")).toContain(
            ":where(.swagger-ui .btn):not(._):hover:not(:disabled):before"
        );
        expect(run(".btn > .field { color: red }")).toContain(
            ":where(.swagger-ui .btn):not(._) > :where(.swagger-ui input, .swagger-ui textarea):not(._)"
        );
    });

    it("gives an element of the library less weight than a class", () => {
        expect(run("button { color: red }")).toContain(":where(.swagger-ui .btn):not(_) {");
    });

    it("drops what Swagger UI has no element for", () => {
        expect(run(".navbar { color: red } .btn .icon { color: red } .btn, .navbar { color: blue }")).toBe(
            ":not(#_):where(.swagger-ui .btn):not(._) { color: #00f; }"
        );
    });

    it("drops a selector that only holds inside something unknown, and keeps one that only excludes it", () => {
        expect(run(".btn:is(.navbar) { color: red }")).toBe("");
        expect(run(".btn:not(.navbar) { color: red }")).toContain(":where(.swagger-ui .btn):not(._) {");
    });

    it("writes a part of several elements for the one Swagger UI has", () => {
        const merge: [RegExp, string][] = [[/\.box\.is-on \.mark/g, ".mark:checked"]];
        const options = { map: { ".mark": ".swagger-ui input" }, merge };
        expect(run(".box.is-on .mark::after { top: 0 } .box .mark { top: 1px }", options)).toBe(
            ":not(#_):where(.swagger-ui input):not(._):checked:after { top: 0; }"
        );
        expect(graft(".mark { top: 0 }", options).unused).toEqual([String(merge[0]?.[0])]);
    });

    it("writes the dark scheme the way Swagger UI does", () => {
        const dark = { dark: ["[data-t=dark]"] };
        const css = run("[data-t=dark] { --x: 1 } [data-t=dark] .btn { color: red }", dark);
        expect(css).toContain("html.dark-mode { --x: 1; }");
        expect(css).toContain("html.dark-mode :not(#_):where(.swagger-ui .btn):not(._) {");
        expect(run(".btn:is(html.dark *):hover { top: 0 }", { dark: [".dark"], light: ["html"] })).toContain(
            "html.dark-mode :not(#_):where(.swagger-ui .btn):not(._):hover"
        );
    });

    it("takes the light scheme for the normal one, and leaves out what follows the system", () => {
        const light = { light: ["[data-t=light]"] };
        expect(run(":where(:root), [data-t=light] { --x: 1 }", light)).toBe(":root { --x: 1; }");
        expect(run(":root, [data-t=light] { --x: 1; font-size: 20px }", light)).toBe(":root { --x: 1; }");
        expect(run("@media (prefers-color-scheme: dark) { .btn { color: red } }")).toBe("");
    });

    it("never lets a rule without an element out into the whole page", () => {
        const css =
            "*, ::before, :disabled, [type=submit] { margin: 0 } :is(button, [type=submit]) { top: 0 }";
        expect(run(css)).toBe(":not(#_):is(:where(.swagger-ui .btn):not(_)) { top: 0; }");
        expect(run(css, { map: { ...map, "*": [".swagger-ui a", ".swagger-ui b"] } })).toContain(
            ":not(#_):where(.swagger-ui a, .swagger-ui b), :not(#_):where(.swagger-ui a, .swagger-ui b):before"
        );
    });

    it("dissolves layers into their order", () => {
        const css = run(
            "@layer a, b; .btn { order: 3 } @layer b { .btn { order: 2 } } @layer a { .btn { order: 1 } }"
        );
        expect(css).not.toContain("@layer");
        expect([...css.matchAll(/order: (\d)/g)].map(found => found[1])).toEqual(["1", "2", "3"]);
    });

    it("tells which entries of the map found nothing", () => {
        expect(graft(".btn { color: red }", { map }).unused).toEqual([".btn-primary", ".field", "button"]);
    });
});

describe("prune", () => {
    it("drops variables and animations nobody uses, in a chain, but none of the documented ones", () => {
        const css = flat(
            prune(
                ":root { --a: 1; --b: var(--a); --c: 2; --sk-x: 3 } p { order: var(--c); animation: spin 1s } @keyframes spin { to { rotate: 1turn } } @keyframes other { to { top: 0 } }"
            )
        );
        expect(css).not.toMatch(/--a:|--b|other/);
        expect(css).toMatch(/--c: 2; --sk-x: 3/);
        expect(css).toContain("@keyframes spin { to");
    });
});

describe("own", () => {
    it("stays inside of Swagger UI, above the library or, for the blank sheet, below it", () => {
        expect(flat(own(".a .b, .c::after { top: 0 }"))).toBe(
            ":not(#_):not(#_).swagger-ui .a .b, :not(#_):not(#_).swagger-ui .c::after { top: 0 }"
        );
        expect(flat(own(".a .b, .c::after { top: 0 }", { weightless: true }))).toBe(
            ":not(#_):where(.swagger-ui .a .b), :not(#_):where(.swagger-ui .c)::after { top: 0 }"
        );
        expect(flat(own(":root { --x: 1 } .swagger-ui { top: 0 }"))).toBe(
            ":root { --x: 1 } :not(#_):not(#_).swagger-ui { top: 0 }"
        );
    });

    it("writes the dark scheme", () => {
        expect(flat(own("@dark { :root { --x: 1 } .a { top: 0 } }"))).toBe(
            "html.dark-mode { --x: 1 } html.dark-mode :not(#_):not(#_).swagger-ui .a { top: 0 }"
        );
    });
});
