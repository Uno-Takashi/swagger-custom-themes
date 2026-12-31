import { readdirSync } from "node:fs";
import { join } from "node:path";
import { root } from "../pages.ts";

export { root };
/** THEMES=bootstrap,oat runs the tests for those only. */
export const themes = process.env["THEMES"]?.split(",").filter(Boolean) ?? [];
if (themes.length === 0) themes.push(...readdirSync(join(root, "themes")).toSorted());
export const schemes = ["light", "dark"] as const;
