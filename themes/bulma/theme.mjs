import * as ui from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

export default {
    title: "Bulma",
    package: "bulma",
    home: "https://bulma.io/",
    library: () => readPackage("bulma/css/bulma.css"),
    light: ["[data-theme=light]", ".theme-light"],
    dark: ["[data-theme=dark]", ".theme-dark"],
    map: {
        ".button": ui.button,
        ".is-primary": ui.primary,
        ".is-small": ui.smallButton,
        ".is-outlined": ui.danger,
        ".input": ui.input,
        ".textarea": ui.textarea,
        // Bulma draws a select in a box of its own; whatever holds the field takes its place.
        ".select": ".swagger-ui :has(> select)",
        ".control": ".swagger-ui :has(> select)",
        select: ui.select,
        "[multiple]": ".swagger-ui select[multiple]",
        ".label": ui.label,
        ".notification": ui.alert,
        ".tag": ui.badge,
        ".is-link": ui.get,
        ".is-success": ui.post,
        ".is-warning": ui.put,
        ".is-info": ui.patch,
        ".is-danger": [...ui.remove, ...ui.danger, ...ui.alert, ...ui.invalid],
        ".table": ui.table,
        thead: ui.thead,
        tbody: ui.tbody,
        th: ui.th,
        td: ui.td,
        tr: ui.tr
    },
    // The arrow and the size of the select's box have no element here.
    skip: /:not\(:last-child\)|\.select(:[^ ]*)?$|\.field|\.buttons|\.control\.|\.is-light|\.tags/,
    page: { light: 'data-theme="light"', dark: 'data-theme="dark" style="color-scheme: dark"' },
    samples: {
        primary: '<button class="button is-primary">Execute</button>',
        secondary: '<button class="button">Try it out</button>',
        danger: '<button class="button is-danger is-outlined">Cancel</button>',
        input: '<input class="input" type="text">',
        textarea: '<textarea class="textarea"></textarea>',
        select: '<div class="select"><select><option>One</option></select></div>',
        label: '<label class="label">Name</label>',
        badge: '<span class="tag is-link">GET</span>'
    },
    /** Said in theme.css, with the reason. */
    differences: { danger: ["color"], select: ["background-image"] }
};
