/**
 * Moves the rules of a component library to Swagger UI's elements.
 *
 * A stylesheet cannot change the markup of Swagger UI, so the classes of a library cannot be put on it. The other way
 * round works: `.btn-primary:hover { ... }` becomes `.swagger-ui .btn.execute:hover { ... }`. The declarations stay the
 * library's own, to the letter; only selectors are rewritten.
 *
 *  - A selector that asks for something the map does not name is dropped, and with it a rule that has no selector left.
 *  - Every selector keeps the specificity it had among the library's rules, and all of them get one id's worth on top:
 *    the order inside the library stays, and all of it wins over the rules of swagger-ui.css, wherever it is loaded.
 *  - Cascade layers are dissolved into source order, because the rules of swagger-ui.css are in no layer and would win
 *    over any that is.
 *  - The dark scheme of the library follows Swagger UI's (`dark-mode` on `<html>`).
 */
import { Features, transform } from "lightningcss";
import { parse } from "postcss";
import parser from "postcss-selector-parser";

/** Matches everything and weighs one id: no element has it. */
const BOOST = ":not(#_)";
/** Matches everything and weighs one class. */
const CLASS_WEIGHT = ":not(._)";

export const DARK_ROOT = "html.dark-mode";

/** Attributes that mean the same in every document. Others have to be in the map. */
const NATIVE_ATTRIBUTES =
    /^(type|disabled|readonly|required|multiple|size|open|checked|hidden|dir|href|aria-[a-z]+)$/;
/** Elements that may stand beside a mapped class (`input.form-control`). Alone they have to be in the map. */
const NATIVE_ELEMENTS = new Set([
    "input",
    "textarea",
    "select",
    "button",
    "a",
    "label",
    "option",
    "fieldset",
    "legend",
    "img",
    "svg"
]);
const LISTS = new Set([":is", ":where", ":-webkit-any", ":-moz-any"]);

/** `[data-x='a']` and `[data-x="a"]` are the same key; so are `BUTTON` and `button`. */
function keyOf(node) {
    if (node.type === "universal") return "*";
    if (node.type === "class") return `.${node.value}`;
    if (node.type === "tag") return node.value.toLowerCase();
    if (node.type === "attribute")
        return node.operator ? `[${node.attribute}${node.operator}${node.value}]` : `[${node.attribute}]`;
    return node.toString().trim();
}

function normaliseMap(map) {
    return new Map(
        Object.entries(map).map(([from, to]) => {
            const node = parser().astSync(from).first.first;
            return [keyOf(node), [to].flat()];
        })
    );
}

/** The text that takes the place of one simple selector, with the specificity `weight`. */
function replacement(targets, weight) {
    const [only] = targets;
    const pad = { class: CLASS_WEIGHT, element: ":not(_)", none: "" }[weight];

    if (targets.length === 1 && weight === "class") {
        // `.a.b` -> `:where(.a).b`: the weight of one class, without a filler.
        const compound = /^((?:\.[\w-]+)*)(\.[\w-]+)$/.exec(only);
        if (compound) return compound[1] === "" ? compound[2] : `:where(${compound[1]})${compound[2]}`;
    }

    return `:where(${targets.join(", ")})${pad}`;
}

/**
 * Rewrites one complex selector. `undefined`: it asks for something Swagger UI does not have.
 *
 * `isAnchored` of the result: it names an element. States, native attributes and pseudo-elements alone (`:disabled`,
 * `[type="submit"]`, `::before`) do not; they count inside of `:is()` beside something that does, and otherwise stand for
 * `*`, which has to be in the map like everything else, or a rule meant for one part would reach the whole page.
 */
function rewrite(selector, scheme, isNested = false) {
    const { map, dark, light } = scheme;
    let isDark = false;
    let isScheme = false;

    const compounds = [[]];
    for (const node of selector.nodes) {
        if (node.type === "combinator") compounds.push(node, []);
        else compounds.at(-1).push(node);
    }

    const out = [];
    let isAnchored = false;

    for (const compound of compounds) {
        if (!Array.isArray(compound)) {
            out.push({ combinator: compound.value.trim() || " " });
            continue;
        }

        const named = node => node.type !== "universal" && map.has(keyOf(node));
        const isOnlyScheme = compound.every(node => dark.has(keyOf(node)) || light.has(keyOf(node)));
        const isNamed = compound.some(named);
        let isAnchor = isNamed;
        let text = "";
        let tag = "";

        for (const node of compound) {
            const key = keyOf(node);

            if (dark.has(key)) {
                isDark = true;
                isScheme = true;
            } else if (light.has(key)) {
                isScheme = true;
            } else if (node.type === "universal") {
                // Stands for itself beside something that has a name; see below.
            } else if (named(node)) {
                text += replacement(
                    map.get(key),
                    node.type === "class" || node.type === "attribute" ? "class" : "element"
                );
            } else if (node.type === "pseudo" && node.nodes.length > 0) {
                const name = node.value.toLowerCase();
                // `:nth-child(2n + 1)` and `::picker(select)` hold no selector.
                if (/^:(:|nth-|dir|lang|host)/.test(name)) {
                    if (name.startsWith(":host")) return undefined;
                    text += node.toString();
                    continue;
                }

                // `.btn:is(.dark *)`: another way to ask for the scheme.
                if (LISTS.has(name) && node.nodes.every(inner => asksForDark(inner, scheme))) {
                    isDark = true;
                    continue;
                }

                const results = node.nodes
                    .map(inner => rewrite(inner, scheme, true))
                    .filter(result => result !== undefined && !result.isDark);
                const kept =
                    !LISTS.has(name) || isNamed ? results : results.filter(result => result.isAnchored);

                if (kept.length > 0) text += `${node.value}(${kept.map(result => result.text).join(", ")})`;
                // `:not(.something Swagger UI does not have)` is always true.
                else if (name !== ":not") return undefined;
                if (LISTS.has(name) && kept.length > 0) isAnchor = true;
            } else if (node.type === "pseudo") {
                if (node.value === ":root" || node.value === ":host") return undefined;
                text += node.value;
            } else if (node.type === "attribute" && NATIVE_ATTRIBUTES.test(node.attribute)) {
                text += node.toString().trim();
            } else if (node.type === "tag" && isNamed && NATIVE_ELEMENTS.has(key)) {
                tag = key;
            } else if (node.type === "comment") {
                // Nothing to keep.
            } else {
                return undefined;
            }
        }

        isAnchored ||= isAnchor;
        out.push({ text: tag + text || (isOnlyScheme ? "" : "*") });
    }

    // Nothing in it has a name: `*`, `::before`, `:disabled`. (`.dark` alone is the root element.)
    if (!isAnchored && !isNested && out.some(part => part.text)) {
        if (out.length > 1 || !map.has("*")) return undefined;
        out[0].text = replacement(map.get("*"), "none") + out[0].text.replace(/^\*/, "");
    }

    // `.dark .card`: the scheme is asked once, in front; the compound that held only it goes away.
    if (isScheme) while (out.length > 1 && out[0].text === "") out.splice(0, 2);

    return {
        isDark,
        isAnchored,
        text: out
            .map(part => part.text ?? (part.combinator === " " ? " " : ` ${part.combinator} `))
            .join("")
            .trim()
    };
}

/** `.dark *`, `html.dark *` */
function asksForDark(selector, { dark, light }) {
    const [last, space, ...rest] = selector.nodes.toReversed();
    return (
        last.type === "universal" &&
        space?.type === "combinator" &&
        rest.some(node => dark.has(keyOf(node))) &&
        rest.every(node => dark.has(keyOf(node)) || light.has(keyOf(node)))
    );
}

/** The selectors of a grafted rule: with the weight on top, and once per place the scheme is written at. */
function finish({ text, isDark }) {
    if (text === "" || text === ":root") return [isDark ? DARK_ROOT : ":root"];

    // The weight goes to the first compound, in front of any pseudo-element.
    const boosted = text.replace(/^(\*|[a-z]+)?/, (_, tag = "") => (tag === "*" ? BOOST : tag + BOOST));

    return [isDark ? `${DARK_ROOT} ${boosted}` : boosted];
}

/** Dissolves `@layer`: rules in the order of their layers, those in none last. */
function dissolveLayers(root) {
    const order = [];
    const rank = name => {
        if (!order.includes(name)) order.push(name);
        return order.indexOf(name);
    };
    const buckets = [];
    const loose = [];

    const visit = (nodes, layer) => {
        for (const node of nodes) {
            if (node.type === "atrule" && node.name === "layer") {
                const names = node.params.split(",").map(name => (layer ? `${layer}.` : "") + name.trim());
                if (node.nodes) visit(node.nodes, names[0]);
                names.forEach(rank);
            } else if (layer === undefined) {
                loose.push(node);
            } else {
                (buckets[rank(layer)] ??= []).push(node);
            }
        }
    };

    visit([...root.nodes], undefined);
    const nodes = [...buckets.flatMap(bucket => bucket ?? []), ...loose].map(node => node.clone());
    root.removeAll();
    root.append(nodes);
}

const keys = list => new Set(list.map(text => keyOf(parser().astSync(text).first.first)));

/**
 * @param {string} css The library's stylesheet.
 * @param {{ map: Record<string, string | string[]>, dark?: string[], light?: string[],
 *   skip?: RegExp }} options `map`: a class, element or attribute of the library -> what it is in Swagger UI. `dark` and
 *   `light`: how the library writes its schemes. `skip`: selectors that are left out although the map has them.
 * @returns {{ css: string, unused: string[] }} `unused`: entries of the map that no rule asked for.
 */
export function graft(css, { map: entries, dark = [], light = [], skip }) {
    const flat = transform({
        filename: "library.css",
        code: Buffer.from(css),
        include: Features.Nesting,
        errorRecovery: true
    }).code.toString();

    const root = parse(flat);
    const map = normaliseMap(entries);
    const scheme = { map, dark: keys(dark), light: keys(light) };
    const seen = new Set();

    dissolveLayers(root);

    root.walkAtRules(rule => {
        // The class on <html> decides the scheme, not the system.
        if (rule.name === "media" && /prefers-color-scheme/.test(rule.params)) rule.remove();
        if (["font-face", "charset", "import"].includes(rule.name)) rule.remove();
    });

    root.walkComments(comment => comment.remove());

    root.walkRules(rule => {
        if (rule.parent.type === "atrule" && rule.parent.name.endsWith("keyframes")) return;

        const selectors = parser()
            .astSync(rule.selector)
            .nodes.filter(selector => skip === undefined || !skip.test(selector.toString().trim()))
            .map(selector => {
                const text = selector.toString().trim();
                if (/^(:root|:host|:where\(:root\))$/.test(text)) return { text: ":root", isDark: false };
                const result = rewrite(selector, scheme);
                if (result) selector.walk(node => void (map.has(keyOf(node)) && seen.add(keyOf(node))));
                return result;
            })
            .filter(result => result !== undefined);

        if (selectors.length === 0) rule.remove();
        else {
            rule.selectors = [...new Set(selectors.flatMap(finish))];
            // Swagger UI can be a part of a page: of what is meant for all of it only the variables are taken.
            if (selectors.every(({ text }) => text === "" || text === ":root")) {
                rule.each(node => {
                    if (node.type === "decl" && !/^(--|color-scheme$)/.test(node.prop)) node.remove();
                });
                if (rule.nodes.length === 0) rule.remove();
            }
        }
    });

    removeEmpty(root);

    return { css: root.toString(), unused: [...map.keys()].filter(key => !seen.has(key)) };
}

function removeEmpty(root) {
    root.walkAtRules(rule => {
        if (rule.nodes && !rule.nodes.some(node => node.type !== "comment")) rule.remove();
    });
}

/** Drops custom properties nobody reads, `@property` and `@keyframes` nobody uses. */
export function prune(css, keep = /^--(sk|sui)-/) {
    const root = parse(css);

    for (let removed = 1; removed > 0;) {
        removed = 0;
        const read = new Set();
        root.walkDecls(({ value }) => {
            for (const [name] of value.matchAll(/--[\w-]+/g)) read.add(name);
        });
        root.walkDecls(/^--/, declaration => {
            if (read.has(declaration.prop) || keep.test(declaration.prop)) return;
            declaration.remove();
            removed++;
        });
        root.walkAtRules("property", rule => {
            if (read.has(rule.params.trim())) return;
            rule.remove();
            removed++;
        });
        root.walkRules(rule => void (rule.nodes.length === 0 && rule.remove()));
        removeEmpty(root);
    }

    let animations = "";
    root.walkDecls(/^(animation|animation-name|--.*)$/, ({ value }) => void (animations += ` ${value}`));
    root.walkAtRules(/keyframes$/, rule => void (animations.includes(rule.params.trim()) || rule.remove()));

    return root.toString();
}

/**
 * The project's own CSS, one id's worth above the grafted rules.
 *
 * Selectors are meant inside of `.swagger-ui`, unless they begin with it, `:root` or `body`. `@dark { ... }` holds rules
 * for the dark scheme.
 * `weightless`: below them instead, so that every rule of the library wins.
 */
export function own(css, { weightless = false } = {}) {
    const root = parse(css);

    const heavy = selector => {
        if (/^(:root|body)/.test(selector)) return selector;
        const [, main, pseudo] = /^(.*?)(::[\w-]+(?:\([^)]*\))?)?$/s.exec(selector);
        const inside = main.startsWith(".swagger-ui") ? main : `.swagger-ui ${main}`;
        if (weightless) return `${BOOST}:where(${inside})${pseudo ?? ""}`;
        return `${BOOST}${BOOST}${inside}${pseudo ?? ""}`;
    };
    root.walkRules(rule => {
        if (rule.parent.type === "atrule" && rule.parent.name.endsWith("keyframes")) return;
        let holder = rule.parent;
        while (holder && !(holder.type === "atrule" && holder.name === "dark")) holder = holder.parent;
        rule.selectors = rule.selectors.flatMap(selector => {
            const text = heavy(selector);
            if (!holder) return [text];
            return selector === ":root" ? [DARK_ROOT] : [`${DARK_ROOT} ${text}`];
        });
    });

    root.walkAtRules("dark", rule => void rule.replaceWith(rule.nodes));
    root.walkComments(comment => comment.remove());

    return root.toString();
}
