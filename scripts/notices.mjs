/** Writes THIRD_PARTY_NOTICES.md from the licence files of the libraries: node scripts/notices.mjs */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { root, versionOf } from "./library.mjs";

const tabler = `MIT License

Copyright (c) 2018-2026 The Tabler Authors

`;
const parts = {
    "basecoat-css": "basecoat.css",
    beercss: "beercss.css",
    bootstrap: "bootstrap.css and, as part of Tabler, tabler.css",
    bulma: "bulma.css",
    daisyui: "daisyui.css",
    "@knadh/oat": "oat.css",
    "@primer/css": "primer.css",
    "@primer/primitives": "primer.css",
    "@tabler/core": "tabler.css",
    tailwindcss: "basecoat.css and daisyui.css"
};

const modules = join(root, "node_modules");
const terms = readFileSync(join(modules, "bootstrap/LICENSE"), "utf8");
const text = Object.entries(parts).map(([name, file]) => {
    const folder = join(modules, name);
    const licence = readdirSync(folder).find(entry => /^licen[cs]e/i.test(entry));
    // Tabler's package has no licence file; its repository has this one.
    const words =
        licence && existsSync(join(folder, licence))
            ? readFileSync(join(folder, licence), "utf8")
            : tabler + terms.slice(terms.indexOf("Permission is hereby granted"));
    return `## ${name} ${versionOf(name)}\n\nParts of it are in ${file}.\n\n\`\`\`text\n${words.trim()}\n\`\`\`\n`;
});

writeFileSync(
    join(root, "THIRD_PARTY_NOTICES.md"),
    `# Third-party notices

The stylesheets contain code of these projects. Written by scripts/notices.mjs.

${text.join("\n")}
## Material Symbols

beercss.css contains the few icons Beer CSS takes from Google's
[Material Symbols](https://github.com/google/material-design-icons), under the
[Apache License 2.0](https://www.apache.org/licenses/LICENSE-2.0).
`
);
