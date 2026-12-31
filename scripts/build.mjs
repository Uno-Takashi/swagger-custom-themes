/**
 * Builds the themes: node scripts/build.mjs [theme ...]
 *
 * dist/<theme>.css is loaded after swagger-ui.css. In this order: the blank sheet (src/base.css), the rules of the library
 * on Swagger UI's elements, and what is added by hand (src/finish.css, themes/<name>/theme.css).
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { transform } from "lightningcss";
import { graft, own, prune } from "./graft.mjs";
import { root, versionOf } from "./library.mjs";

const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const read = path => readFileSync(join(root, path), "utf8");

/** Some servers write the stylesheet into the page itself, where a `<` in a picture could end it. */
const escapePictures = css =>
    css.replace(/url\("data:(?:[^"\\]|\\.)*"\)/g, url => url.replaceAll("<", "%3C").replaceAll(">", "%3E"));

export async function build(name) {
    const { default: theme } = await import(`../themes/${name}/theme.mjs`);
    const { css, unused } = graft(await theme.library(), theme);
    if (unused.length > 0) throw new Error(`${name}: the library has no rule for ${unused.join(", ")}`);

    const source = prune(
        [
            own(read("src/base.css"), { weightless: true }),
            css,
            own(read("src/finish.css")),
            theme.softBadges ? own(read("src/soft-badges.css")) : "",
            own(read(`themes/${name}/theme.css`)),
            theme.fonts?.() ?? ""
        ].join("\n")
    );
    let text;
    try {
        text = transform({
            filename: `${name}.css`,
            code: Buffer.from(source),
            minify: true
        }).code.toString();
    } catch (error) {
        const line = source.split("\n")[(error.loc?.line ?? 1) - 1] ?? "";
        const at = error.loc?.column ?? 0;
        throw new Error(`${name}: ${error.message} at: ${line.slice(Math.max(0, at - 80), at + 40)}`, {
            cause: error
        });
    }
    text = escapePictures(text);

    // One file is all there is to load, also where the network is closed.
    const outside = text.match(/url\((?!["']?(data:|#|%23))[^)]*\)|@import[^;]*/);
    if (outside) throw new Error(`${name}: the stylesheet asks for another file: ${outside[0]}`);
    return `/*! swagger-custom-themes ${version} | ${theme.title} ${versionOf(theme.package)}; licences: THIRD_PARTY_NOTICES.md | https://github.com/Uno-Takashi/swagger-custom-themes */\n${text}\n`;
}

export const themes = () => readdirSync(join(root, "themes")).toSorted();

if (process.argv[1] === import.meta.filename) {
    mkdirSync(join(root, "dist"), { recursive: true });
    const results = await Promise.allSettled(
        (process.argv.length > 2 ? process.argv.slice(2) : themes()).map(async name => {
            const css = await build(name);
            writeFileSync(join(root, "dist", `${name}.css`), css);
            process.stdout.write(`dist/${name}.css ${(css.length / 1024).toFixed(1)} kB\n`);
        })
    );
    for (const { reason } of results) {
        if (reason === undefined) continue;
        process.stderr.write(`${reason.message}\n`);
        process.exitCode = 1;
    }
}
