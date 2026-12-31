import * as ui from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

export default {
    title: "Oat UI",
    package: "@knadh/oat",
    home: "https://oat.ink/",
    library: () => readPackage("@knadh/oat/oat.min.css"),
    // Oat has `light-dark()` in its variables; src/finish.css sets the scheme they ask for.
    softBadges: true,
    map: {
        "*": ui.all,
        button: ui.button,
        ".outline": ui.secondary,
        ".small": ui.smallButton,
        input: [ui.input, ui.checkbox],
        textarea: ui.textarea,
        select: ui.select,
        label: ui.label,
        '[role="alert"]': ui.alert,
        "[data-variant]": [...ui.alert, ...ui.danger],
        '[data-variant="danger"]': [...ui.alert, ...ui.danger],
        ".badge": ui.badge,
        table: ui.table,
        th: ui.th,
        td: ui.td,
        tr: ui.tr,
        thead: ui.thead,
        tbody: ui.tbody
    },
    skip: /file-selector-button[:.[]/,
    page: { light: 'style="color-scheme: light"', dark: 'style="color-scheme: dark"' },
    samples: {
        primary: "<button>Execute</button>",
        secondary: '<button class="outline">Try it out</button>',
        danger: '<button data-variant="danger">Cancel</button>',
        input: '<input type="text">',
        textarea: "<textarea></textarea>",
        select: "<select><option>One</option></select>",
        checkbox: '<label><input type="checkbox"></label>'
    }
};
