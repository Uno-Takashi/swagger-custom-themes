import * as ui from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";
import { map, samples, skip } from "./map.mjs";

export default {
    title: "Bootstrap",
    package: "bootstrap",
    home: "https://getbootstrap.com/",
    library: () => readPackage("bootstrap/dist/css/bootstrap.css"),
    light: ["[data-bs-theme=light]"],
    dark: ["[data-bs-theme=dark]"],
    map: {
        ...map,
        ".text-bg-primary": ui.get,
        ".text-bg-success": ui.post,
        ".text-bg-warning": ui.put,
        ".text-bg-info": ui.patch,
        ".text-bg-danger": ui.remove,
        ".text-bg-secondary": ui.otherMethods
    },
    skip,
    page: { light: 'data-bs-theme="light"', dark: 'data-bs-theme="dark"' },
    samples: { ...samples, badge: '<span class="badge text-bg-primary">GET</span>' },
    differences: {
        secondary: {
            "background-color": "var(--bs-body-bg)",
            dark: { color: "var(--bs-secondary-text-emphasis)" }
        },
        danger: {
            "background-color": "var(--bs-body-bg)",
            dark: { color: "var(--bs-danger-text-emphasis)" }
        }
    }
};
