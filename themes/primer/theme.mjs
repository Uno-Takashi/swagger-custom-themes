import * as ui from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

export default {
    title: "Primer CSS",
    package: "@primer/css",
    home: "https://primer.style/",
    library: () => readPackage("@primer/css/dist/primer.css"),
    light: ['[data-color-mode="light"]', '[data-light-theme="light"]', '[data-light-theme*="light"]'],
    dark: ['[data-color-mode="dark"]', '[data-dark-theme="dark"]', '[data-dark-theme*="dark"]'],
    map: {
        ".btn": ui.button,
        ".btn-primary": ui.primary,
        ".btn-danger": ui.danger,
        ".btn-sm": ui.smallButton,
        ".form-control": [ui.input, ui.textarea],
        ".form-select": ui.select
    },
    skip: /auto/,
    page: {
        light: 'data-color-mode="light" data-light-theme="light" data-dark-theme="dark"',
        dark: 'data-color-mode="dark" data-light-theme="light" data-dark-theme="dark"'
    },
    samples: {
        primary: '<button class="btn btn-primary" type="button">Execute</button>',
        secondary: '<button class="btn" type="button">Try it out</button>',
        danger: '<button class="btn btn-danger" type="button">Cancel</button>',
        input: '<input class="form-control" type="text">',
        textarea: '<textarea class="form-control"></textarea>',
        select: '<select class="form-select"><option>One</option></select>'
    }
};
