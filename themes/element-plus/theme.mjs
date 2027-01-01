import * as ui from "../../scripts/elements.mjs";
import { readPackage } from "../../scripts/library.mjs";

const label = '<label class="el-form-item__label">Name</label>';

/** In the dark scheme, a card has other fields than the page. */
const inCard = html => `<div class="el-card">${html}</div>`;

export default {
    title: "Element Plus",
    package: "element-plus",
    home: "https://element-plus.org/",
    library: () =>
        readPackage("element-plus/dist/index.css") +
        readPackage("element-plus/theme-chalk/dark/css-vars.css"),
    light: ["html"],
    dark: [".dark"],
    merge: [
        [/\.el-button\.is-disabled/g, ".el-button:disabled"],
        [/\.el-input__wrapper\.is-focus/g, ".el-input__wrapper:focus"],
        [/\.el-input\.is-disabled \.el-input__wrapper/g, ".el-input__wrapper:disabled"],
        [/\.el-textarea\.is-disabled \.el-textarea__inner/g, ".el-textarea__inner:disabled"],
        [/\.el-select__wrapper\.is-focused/g, ".el-select__wrapper:focus"],
        [/\.is-hovering:not\(\.is-focused\)/g, ":hover:not(:focus)"],
        [/\.el-select__wrapper\.is-disabled/g, ".el-select__wrapper:disabled"],
        [/\.el-form-item\.is-error \.el-form-item__content (\.[\w-]+)/g, "$1.is-error"],
        [/\.el-form-item--label-top \.el-form-item__label/g, ".el-form-item__label.el-form-item--label-top"],
        [/\.el-checkbox input:focus-visible \+ \.el-checkbox__inner/g, ".el-checkbox__inner:focus-visible"],
        [
            /\.el-checkbox__input\.is-disabled\.is-checked \.el-checkbox__inner/g,
            ".el-checkbox__inner:disabled:checked"
        ],
        [/\.el-checkbox__input\.is-(disabled|checked) \.el-checkbox__inner/g, ".el-checkbox__inner:$1"]
    ],
    map: {
        ".el-button": ui.button,
        ".el-button--primary": ui.primary,
        ".el-button--danger": ui.danger,
        ".is-plain": ui.danger,
        ".el-button--small": ui.smallButton,
        ".el-input": [ui.input, ui.file],
        ".el-input__wrapper": [ui.input, ui.file],
        ".el-textarea": ui.textarea,
        ".el-textarea__inner": ui.textarea,
        ".el-select": ui.select,
        ".el-select__wrapper": ui.select,
        ".is-error": ui.invalid,
        ".el-checkbox": ui.checkbox,
        ".el-checkbox__inner": ui.checkbox,
        ".el-form-item__label": ui.label,
        ".el-form-item--label-top": ui.label,
        ".el-tag": ui.badge,
        ".el-tag--primary": ui.get,
        ".el-tag--success": ui.post,
        ".el-tag--warning": ui.put,
        ".el-tag--danger": ui.remove,
        ".el-tag--info": ui.otherMethods,
        ".el-alert": ui.alert,
        ".el-alert--error": ui.alert,
        ".is-light": ui.alert,
        ".el-card": ui.card,
        ".is-always-shadow": ui.card,
        ".el-table": ui.table,
        ".el-table__cell": [...ui.th, ...ui.td],
        ".is-leaf": ui.th,
        thead: ui.thead,
        tr: ui.tr,
        th: ui.th,
        td: ui.td
    },
    skip: /^\.el-(input|textarea|select|checkbox|table)(\.|--)|input\[type/,
    page: { light: "", dark: 'class="dark"' },
    samples: {
        primary: '<button class="el-button el-button--primary">Execute</button>',
        secondary: inCard('<button class="el-button">Try it out</button>'),
        danger: '<button class="el-button el-button--danger is-plain">Cancel</button>',
        input: inCard(
            '<div class="el-input"><div class="el-input__wrapper" data-frame><input class="el-input__inner" type="text"></div></div>'
        ),
        textarea: inCard('<div class="el-textarea"><textarea class="el-textarea__inner"></textarea></div>'),
        select: inCard(
            '<div class="el-select"><div class="el-select__wrapper" data-frame><div class="el-select__selected-item el-select__placeholder"><span>One</span></div></div></div>'
        ),
        label: `<form class="el-form el-form--label-top"><div class="el-form-item el-form-item--default el-form-item--label-top">${label}</div></form>`,
        checkbox: inCard(
            '<label class="el-checkbox"><span class="el-checkbox__input"><span class="el-checkbox__inner"></span></span></label>'
        ),
        badge: '<span class="el-tag el-tag--primary el-tag--light" data-frame><span class="el-tag__content">GET</span></span>'
    },
    differences: {
        primary: {
            "background-color": "color-mix(in srgb, var(--el-color-primary) 75%, #000)",
            "border-top-color": "color-mix(in srgb, var(--el-color-primary) 75%, #000)"
        },
        danger: { light: { color: "color-mix(in srgb, var(--el-color-danger) 70%, #000)" } },
        select: { "background-image": null, "line-height": null },
        badge: { light: { color: "color-mix(in srgb, var(--el-color-primary) 70%, #000)" } }
    }
};
