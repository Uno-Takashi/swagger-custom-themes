import * as ui from "../../scripts/elements.mjs";
import { embedFont, readPackage } from "../../scripts/library.mjs";

export default {
    title: "Beer CSS",
    package: "beercss",
    home: "https://www.beercss.com/",
    library: () => readPackage("beercss/dist/cdn/beer.css"),
    /** The marks of its checkboxes; the full icon font has 460 kB. */
    fonts: () => embedFont("Material Symbols Subset", "beercss/dist/cdn/material-symbols-subset.woff2"),
    light: ["body", ".light"],
    dark: [".dark"],
    softBadges: true,
    map: {
        button: ui.button,
        ".button": ui.button,
        ".border": [ui.secondary, ...ui.danger],
        ".small": ui.smallButton,
        article: ui.alert,
        ".error-container": ui.alert,
        table: ui.table,
        th: ui.th,
        td: ui.td,
        tr: ui.tr,
        thead: ui.thead,
        tbody: ui.tbody
    },
    skip: /^body$|^table\.|article > /,
    page: { light: 'class="light"', dark: 'class="dark"' },
    samples: {
        primary: "<button>Execute</button>",
        secondary: '<button class="border">Try it out</button>'
    }
};
