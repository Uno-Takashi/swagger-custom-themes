import * as ui from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";
import { map, samples, skip } from "../bootstrap/map.mjs";

export default {
    title: "Tabler",
    package: "@tabler/core",
    home: "https://tabler.io/",
    library: () => readPackage("@tabler/core/dist/css/tabler.css"),
    light: ["[data-bs-theme=light]", "[data-theme=light]"],
    dark: ["[data-bs-theme=dark]", "[data-theme=dark]", ".theme-dark"],
    softBadges: true,
    map: { ...map, ".card": [...ui.card, ui.dialog] },
    skip,
    page: { light: 'data-bs-theme="light"', dark: 'data-bs-theme="dark"' },
    samples,
    differences: {
        primary: { "background-image": "linear-gradient(rgb(255 255 255 / 0.12), transparent 30%)" }
    }
};
