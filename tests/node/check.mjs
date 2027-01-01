/** Runs in the project tests/node/run.sh makes: starts the server of the document and looks at what it sends. */
import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const example = /## swagger-ui-express\n\n```js\n(.+?)```/s.exec(readFileSync("node.md", "utf8"))?.[1];
assert(example, "docs/node.md has no example");
writeFileSync("server.mjs", example);
await import("./server.mjs");

const get = async path => {
    const answer = await fetch(new URL(path, "http://localhost:3000/docs/"));
    assert.equal(answer.status, 200, path);
    return answer.text();
};
const page = await get("");
const sheets = [...page.matchAll(/<link [^>]*rel=["']stylesheet["'][^>]*>/g)].map(
    ([link]) => /href=["']([^"']+)/.exec(link)?.[1]
);
assert.equal(sheets.length, 2, page);
assert.match(sheets[0], /swagger-ui\.css$/, "The theme comes last");
assert.match(await get(sheets[1]), /^\/\*! swagger-custom-themes/);

const files = readdirSync(dirname(fileURLToPath(import.meta.resolve("swagger-custom-themes/bootstrap.css"))));
const themes = readFileSync("themes.txt", "utf8").trim().split("\n");
assert.deepEqual(files.toSorted(), themes.map(name => `${name}.css`).toSorted());
for (const file of files) import.meta.resolve(`swagger-custom-themes/${file}`);
process.stdout.write(`The example works with ${files.join(", ")}\n`);
process.exit();
