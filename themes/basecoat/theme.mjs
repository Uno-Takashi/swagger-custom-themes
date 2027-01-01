import * as ui from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

export default {
    title: "Basecoat",
    package: "basecoat-css",
    home: "https://basecoatui.com/",
    library: () => readPackage("basecoat-css/dist/basecoat.cdn.css"),
    light: ["html"],
    dark: [".dark"],
    softBadges: true,
    map: {
        "*": ui.all,
        button: ui.button,
        input: [ui.input, ui.checkbox],
        textarea: ui.textarea,
        select: ui.select,
        ".btn": ui.button,
        "[data-variant]": [ui.secondary, ...ui.danger],
        "[data-variant=primary]": ui.primary,
        "[data-variant=outline]": ui.secondary,
        "[data-variant=destructive]": [...ui.danger, ...ui.alert],
        "[data-size]": ui.smallButton,
        "[data-size=sm]": ui.smallButton,
        "[aria-invalid=true]": ui.invalid,
        ".input": [ui.input, ui.checkbox],
        ".textarea": ui.textarea,
        ".select": ui.select,
        ".label": ui.label,
        ".alert": ui.alert,
        ".badge": ui.badge,
        ".table": ui.table,
        th: ui.th,
        td: ui.td,
        tr: ui.tr,
        thead: ui.thead,
        tbody: ui.tbody
    },
    page: { light: "", dark: 'class="dark"' },
    samples: {
        primary: '<button class="btn">Execute</button>',
        secondary: '<button class="btn" data-variant="outline">Try it out</button>',
        danger: '<button class="btn" data-variant="destructive">Cancel</button>',
        input: '<input class="input" type="text">',
        textarea: '<textarea class="textarea"></textarea>',
        select: '<select class="select"><option>One</option></select>',
        checkbox: '<input class="input" type="checkbox">',
        label: '<label class="label">Name</label>'
    },
    differences: { danger: { color: "color-mix(in oklab, var(--destructive) 70%, var(--foreground))" } }
};
