/**
 * The pages the tests, the pictures and the preview look at: the real Swagger UI with an API that uses everything it can
 * show.
 */
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join, normalize } from "node:path";
import type { Page } from "@playwright/test";

export const root = join(import.meta.dirname, "..");
/** SWAGGER_UI: the folder of another release, seen from the root of the repository. */
const swagger = join(root, process.env["SWAGGER_UI"] ?? "node_modules/swagger-ui-dist");

export type Scheme = "light" | "dark";
export interface State {
    name: string;
    /** In tests/api. */
    api?: string;
    /** `false`: without the bar on top, as in FastAPI. */
    bar?: boolean;
    /** Operations to open. */
    open?: string[];
    /** What to do then. */
    act?: (page: Page) => Promise<void>;
}

const tryOut = async (page: Page, operation: string) => {
    await page.locator(`[id$="${operation}"] .try-out__btn`).click();
    await page.locator(`[id$="${operation}"] .execute`).waitFor();
};
const openDialog = async (page: Page) => {
    await page.locator(".scheme-container .btn.authorize").click();
    await page.locator(".modal-ux").waitFor();
};

export const states: State[] = [
    { name: "list" },
    { name: "without-bar", bar: false },
    { name: "operation", open: ["listBooks"] },
    { name: "try-it-out", open: ["listBooks"], act: page => tryOut(page, "listBooks") },
    {
        name: "missing-value",
        open: ["listBooks"],
        act: async page => {
            await tryOut(page, "listBooks");
            await page.locator('[id$="listBooks"] .execute').click();
            await page.locator(".validation-errors li").first().waitFor();
        }
    },
    {
        name: "response",
        open: ["listBooks"],
        act: async page => {
            await tryOut(page, "listBooks");
            await page
                .locator('tr[data-param-name="X-Request-ID"] input')
                .fill("7a0e4b52-3a5c-4a0e-9d3b-0f6f1c2d3e4a");
            await page.locator('[id$="listBooks"] .execute').click();
            await page.locator(".live-responses-table tbody tr").first().waitFor();
        }
    },
    {
        name: "body",
        open: ["addBook"],
        act: async page => {
            await tryOut(page, "addBook");
            await page.locator('.responses-wrapper .tablinks[data-name="model"]').first().click();
        }
    },
    { name: "form", open: ["sendOrder"], act: page => tryOut(page, "sendOrder") },
    { name: "deprecated", open: ["listOrders"] },
    {
        name: "schemas",
        act: async page => {
            const toggles = page.locator(
                "section.models .model-container .model-box-control[aria-expanded=false]"
            );
            do {
                while ((await toggles.count()) > 0) await toggles.first().click();
                await page.waitForTimeout(100);
            } while ((await toggles.count()) > 0);
        }
    },
    {
        name: "schemas-3.1",
        api: "bookshop-3.1",
        act: async page => {
            await page.locator(".models .json-schema-2020-12-expand-deep-button").first().click();
        }
    },
    { name: "authorize", act: openDialog },
    {
        name: "authorized",
        act: async page => {
            await openDialog(page);
            const form = page.locator(".auth-container").first();
            await form.locator("input").first().fill("test");
            await form.locator(".btn.authorize").click();
            await form.locator(".btn", { hasText: "Logout" }).waitFor();
        }
    },
    { name: "problem", api: "broken" },
    { name: "missing-document", api: "none" }
];

const html = (options: URLSearchParams) => {
    const [theme, scheme, api, bar] = ["theme", "scheme", "api", "bar"].map(name => options.get(name));
    return `<!doctype html>
<html lang="en"${scheme === "dark" ? ' class="dark-mode"' : ""}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bookshop</title><link rel="icon" href="data:,">
<link rel="stylesheet" href="/swagger-ui.css">${theme === "none" ? "" : `<link rel="stylesheet" href="/dist/${theme}.css">`}
<style>body { margin: 0 }</style></head>
<body><div id="swagger-ui"></div>
<script src="/swagger-ui-bundle.js"></script><script src="/swagger-ui-standalone-preset.js"></script>
<script>SwaggerUIBundle({ url: "/api/${api}.json", dom_id: "#swagger-ui", deepLinking: true, filter: ${bar !== null}, displayRequestDuration: true, validatorUrl: null,
presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset], layout: "${bar ? "StandaloneLayout" : "BaseLayout"}" })</script></body></html>`;
};

const types: Record<string, string> = {
    css: "text/css",
    js: "text/javascript",
    json: "application/json"
};
const files = new Map<string, Buffer>();
/** Swagger UI, `dist/` and `tests/api/`. */
function file(path: string) {
    let content = files.get(path);
    if (content === undefined) {
        const folder = path.startsWith("/dist/")
            ? root
            : path.startsWith("/api/")
              ? join(root, "tests")
              : swagger;
        files.set(path, (content = readFileSync(join(folder, normalize(path)))));
    }
    return content;
}

/** Starts with the first page and ends with the process. */
let address: Promise<string> | undefined;
const serve = () =>
    new Promise<string>(resolve => {
        const server = createServer((request, response) => {
            const { pathname: path, searchParams } = new URL(request.url ?? "/", "http://localhost");
            try {
                const body = path === "/" ? html(searchParams) : file(path);
                const type = path === "/" ? "text/html" : types[path.split(".").at(-1) ?? ""];
                response.writeHead(200, { "content-type": type ?? "application/octet-stream" }).end(body);
            } catch {
                response.writeHead(404).end();
            }
        });
        server.listen(0, "127.0.0.1", () => {
            resolve(`http://127.0.0.1:${(server.address() as AddressInfo).port}/`);
        });
        server.unref();
    });

/** Opens a state. `theme`: a file in dist/, or "none" for Swagger UI as it is. */
export async function open(page: Page, theme: string, scheme: Scheme, state: State) {
    address ??= serve();
    const url = await address;
    // The API of the bookshop.
    await page.unrouteAll();
    await page.route("http://example.test/**", route =>
        route.fulfill({
            json: [{ id: 9, title: "Frankenstein", price: 18.5, sold: false, isbn: null }],
            headers: {
                "access-control-allow-origin": "*",
                "access-control-allow-headers": "*",
                "x-total": "1"
            }
        })
    );
    const { api = "bookshop", bar = true } = state;
    await page.goto(`${url}?${new URLSearchParams({ theme, scheme, api, ...(bar && { bar: "yes" }) })}`);
    const isBroken = state.api === "broken" || state.api === "none";
    await page
        .locator(isBroken ? ".errors-wrapper, .loading-container, .opblock" : ".opblock")
        .first()
        .waitFor();
    for (const operation of state.open ?? []) {
        await page.locator(`[id$="${operation}"] .opblock-summary-control`).click();
        await page.locator(`[id$="${operation}"] .opblock-body`).waitFor();
    }
    await state.act?.(page);
    await page.mouse.move(0, 0);
}
