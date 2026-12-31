/** What every built stylesheet has to be. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "postcss";
import { describe, expect, it } from "vitest";
import { build, themes } from "../../scripts/build.mjs";
import { root } from "../../scripts/library.mjs";

const documented = [
    ...readFileSync(join(root, "docs/configuration.md"), "utf8").matchAll(/^\| `(--sk-[\w-]+)`/gm)
].map(found => found[1]);

describe.each(themes())("%s", name => {
    it("changes nothing outside of Swagger UI, and is one file", async () => {
        const css: string = await build(name);
        const outside: string[] = [];
        parse(css).walkRules(rule => {
            if (
                rule.parent?.type === "atrule" &&
                ((rule.parent as { name?: string }).name ?? "").endsWith("keyframes")
            )
                return;
            const onlyVariables = rule.nodes.every(
                node => node.type === "decl" && (node.prop.startsWith("--") || node.prop === "color-scheme")
            );
            if (!rule.selector.includes(".swagger-ui") && !onlyVariables) outside.push(rule.selector);
        });
        expect(outside).toEqual([]);
        // It may stand inside of a page.
        expect(css).not.toMatch(/<\/style/i);
    });

    it("sets every documented value", async () => {
        const css: string = await build(name);
        const set = new Set([...css.matchAll(/(--sk-[\w-]+):/g)].map(found => found[1]));
        expect(documented.filter(value => !set.has(value ?? ""))).toEqual([]);
        expect([...set].filter(value => !documented.includes(value) && value !== "--sk-method")).toEqual([]);
    });
});
