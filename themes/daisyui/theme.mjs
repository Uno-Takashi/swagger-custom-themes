import * as ui from "../../scripts/elements.mjs";
import { tailwind } from "../../scripts/library.mjs";

const classes =
    "btn btn-primary btn-outline btn-error btn-sm input input-error textarea textarea-error select select-error checkbox checkbox-primary file-input alert alert-error badge badge-info badge-success badge-warning badge-error badge-accent badge-neutral table label".split(
        " "
    );

export default {
    title: "daisyUI",
    package: "daisyui",
    home: "https://daisyui.com/",
    library: () =>
        tailwind(
            '@import "tailwindcss" source(none); @plugin "daisyui" { themes: light --default, dark --prefersdark; logs: false; }',
            classes
        ),
    light: ["html", "[data-theme=light]", "[data-theme]"],
    dark: ["[data-theme=dark]"],
    map: {
        "*": ui.all,
        button: ui.button,
        input: [ui.input, ui.file, ui.checkbox],
        textarea: ui.textarea,
        select: ui.select,
        ".btn": ui.button,
        ".btn-primary": ui.primary,
        ".btn-outline": [ui.secondary, ...ui.danger],
        ".btn-error": ui.danger,
        ".btn-sm": ui.smallButton,
        ".input": ui.input,
        ".file-input": ui.file,
        ".textarea": ui.textarea,
        ".select": ui.select,
        ".input-error": ui.invalid[0],
        ".textarea-error": ui.invalid[1],
        ".select-error": ui.invalid[2],
        ".checkbox": ui.checkbox,
        ".checkbox-primary": ui.checkbox,
        ".alert": ui.alert,
        ".alert-error": ui.alert,
        ".badge": ui.badge,
        ".badge-info": ui.get,
        ".badge-success": ui.post,
        ".badge-warning": ui.put,
        ".badge-accent": ui.patch,
        ".badge-error": ui.remove,
        ".badge-neutral": ui.otherMethods,
        ".table": ui.table,
        thead: ui.thead,
        tbody: ui.tbody,
        th: ui.th,
        td: ui.td,
        tr: ui.tr
    },
    page: { light: 'data-theme="light"', dark: 'data-theme="dark"' },
    samples: {
        primary: '<button class="btn btn-primary">Execute</button>',
        secondary: '<button class="btn btn-outline">Try it out</button>',
        danger: '<button class="btn btn-outline btn-error">Cancel</button>',
        input: '<input class="input" type="text">',
        textarea: '<textarea class="textarea"></textarea>',
        select: '<select class="select"><option>One</option></select>',
        checkbox: '<input class="checkbox checkbox-primary" type="checkbox">',
        badge: '<span class="badge badge-info">GET</span>'
    },
    differences: {
        primary: { dark: { color: "#fff" } },
        danger: { color: "color-mix(in oklab, var(--color-error) 50%, var(--color-base-content))" }
    }
};
