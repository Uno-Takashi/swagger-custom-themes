/**
 * The preview on GitHub Pages: Swagger UI with a choice of the themes. node scripts/preview.ts [folder]
 * `?theme=bulma&scheme=dark` opens one of them. "Execute" gets an example, because there is no server.
 */
import { copyFileSync, cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { themes } from "./build.mjs";
import { root } from "./library.mjs";

const folder = join(root, process.argv[2] ?? "build/preview");
const swagger = join(root, "node_modules/swagger-ui-dist");
const { version } = JSON.parse(readFileSync(join(swagger, "package.json"), "utf8")) as { version: string };

rmSync(folder, { recursive: true, force: true });
mkdirSync(join(folder, "swagger-ui"), { recursive: true });
for (const file of [
    "swagger-ui.css",
    "swagger-ui-bundle.js",
    "swagger-ui-standalone-preset.js",
    "favicon-32x32.png",
    "LICENSE",
    "NOTICE"
]) {
    copyFileSync(join(swagger, file), join(folder, "swagger-ui", file));
}
cpSync(join(root, "dist"), join(folder, "themes"), { recursive: true });
copyFileSync(join(root, "THIRD_PARTY_NOTICES.md"), join(folder, "THIRD_PARTY_NOTICES.md"));
for (const api of ["bookshop", "bookshop-3.1"]) {
    copyFileSync(join(root, "tests/api", `${api}.json`), join(folder, `${api}.json`));
}
writeFileSync(
    join(folder, "answer.json"),
    JSON.stringify([{ id: 9, title: "Frankenstein", price: 18.5, sold: false, isbn: null }])
);

const options = await Promise.all(
    themes().map(async (name: string) => {
        const { default: theme } = (await import(`../themes/${name}/theme.mjs`)) as {
            default: { title: string };
        };
        return `<option value="${name}">${theme.title}</option>`;
    })
);

writeFileSync(
    join(folder, "index.html"),
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>swagger-custom-themes: preview</title>
<link rel="icon" href="swagger-ui/favicon-32x32.png">
<link rel="stylesheet" href="swagger-ui/swagger-ui.css">
<link rel="stylesheet" id="theme">
<style>
body { margin: 0 }
#choice { position: sticky; top: 0; z-index: 10; display: flex; flex-wrap: wrap; gap: .5rem 1rem; align-items: center;
    padding: .5rem 1rem; background: #111; color: #fff; font: 14px/1.5 system-ui, sans-serif }
#choice label { display: flex; gap: .4rem; align-items: center }
#choice select { font: inherit; padding: .2rem .4rem; color: #fff; background: #333; border: 1px solid #888; border-radius: 4px }
#choice a { color: #fff; margin-left: auto }
#choice :focus-visible { outline: 2px solid #7cc4ff; outline-offset: 2px }
</style>
</head>
<body>
<header id="choice">
<label>Theme <select id="kit">${options.join("")}<option value="none">Swagger UI without a theme</option></select></label>
<label>Scheme <select id="scheme"><option value="light">Light</option><option value="dark">Dark</option></select></label>
<label>Document <select id="api"><option value="bookshop">OpenAPI 3.0</option><option value="bookshop-3.1">OpenAPI 3.1</option></select></label>
<a href="https://github.com/Uno-Takashi/swagger-custom-themes">swagger-custom-themes</a>
</header>
<main id="swagger-ui"></main>
<script src="swagger-ui/swagger-ui-bundle.js"></script>
<script src="swagger-ui/swagger-ui-standalone-preset.js"></script>
<script>
// Swagger UI ${version}
const root = document.documentElement;
const wanted = new URLSearchParams(location.search);
const isDark = matchMedia("(prefers-color-scheme: dark)").matches;
const start = { kit: wanted.get("theme"), scheme: wanted.get("scheme") ?? (isDark ? "dark" : "light"), api: wanted.get("api") };
const choice = {};
for (const name of ["kit", "scheme", "api"]) {
    const select = (choice[name] = document.getElementById(name));
    if ([...select.options].some(option => option.value === start[name])) select.value = start[name];
    select.addEventListener("change", () => show(name));
}

function show(changed) {
    const { kit, scheme, api } = choice;
    document.getElementById("theme").href = kit.value === "none" ? "data:text/css," : "themes/" + kit.value + ".css";
    root.classList.toggle("dark-mode", scheme.value === "dark");
    if (changed) {
        const query = new URLSearchParams({ theme: kit.value, scheme: scheme.value, api: api.value });
        history.replaceState(null, "", "?" + query + location.hash);
    }
    if (changed === "api") location.reload();
}

show();
SwaggerUIBundle({
    url: choice.api.value + ".json",
    dom_id: "#swagger-ui",
    deepLinking: true,
    filter: true,
    displayRequestDuration: true,
    validatorUrl: null,
    presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
    layout: "StandaloneLayout",
    requestInterceptor(request) {
        if (request.loadSpec) return request;
        return { ...request, url: new URL("answer.json", location.href).href, method: "GET", body: undefined };
    },
    // It has set the scheme of the system by now.
    onComplete: () => show()
});
// Its own button for the scheme.
new MutationObserver(() => {
    choice.scheme.value = root.classList.contains("dark-mode") ? "dark" : "light";
}).observe(root, { attributeFilter: ["class"] });
</script>
</body>
</html>
`
);
process.stdout.write(`${folder}\n`);
