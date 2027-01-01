import * as ui from "../../scripts/elements.mjs";
import { library } from "./library.mjs";

const fields = [ui.input, ui.file, ui.textarea];

export default {
    title: "Ant Design",
    package: "antd",
    home: "https://ant.design/",
    library,
    dark: [".dark"],
    merge: [
        [/\.ant-checkbox:has\(\.ant-checkbox-input:focus-visible\)/g, ".ant-checkbox:focus-visible"],
        [/\.ant-checkbox-(checked|disabled)/g, ".ant-checkbox:$1"],
        [
            /\.ant-checkbox-wrapper:not\(\.ant-checkbox-wrapper-disabled\):hover \.ant-checkbox/g,
            ".ant-checkbox:hover"
        ],
        [/\.ant-select-focused/g, ":focus"],
        [/\.ant-select-disabled/g, ":disabled"],
        [/\.ant-form-item(-vertical)? \.ant-form-item-label > label/g, ".ant-form-item-label"],
        [/\.ant-table-wrapper /g, ""]
    ],
    map: {
        ".ant-btn": ui.button,
        ".ant-btn-color-primary": ui.primary,
        ".ant-btn-variant-solid": ui.primary,
        ".ant-btn-color-default": ui.secondary,
        ".ant-btn-color-dangerous": ui.danger,
        ".ant-btn-variant-outlined": [ui.secondary, ...ui.danger],
        ".ant-btn-sm": ui.smallButton,
        ".ant-input": fields,
        ".ant-input-css-var": fields,
        ".ant-input-outlined": fields,
        ".ant-input-status-error": ui.invalid,
        ".ant-select": ui.select,
        ".ant-select-css-var": ui.select,
        ".ant-select-outlined": ui.select,
        ".ant-select-status-error": ui.invalid,
        ".ant-checkbox": ui.checkbox,
        ".ant-form-item-label": ui.label,
        ".ant-form-css-var": ui.label,
        ".ant-tag": ui.badge,
        ".ant-tag-filled": ui.badge,
        ".ant-tag-blue": ui.get,
        ".ant-tag-green": ui.post,
        ".ant-tag-orange": ui.put,
        ".ant-tag-purple": ui.patch,
        ".ant-tag-red": ui.remove,
        ".ant-alert": ui.alert,
        ".ant-alert-error": ui.alert,
        ".ant-card": ui.card,
        ".ant-card-bordered": ui.card,
        ".ant-table": ui.table,
        ".ant-table-css-var": ui.table,
        ".ant-table-thead": ui.thead,
        ".ant-table-tbody": ui.tbody,
        ".ant-table-cell": [...ui.th, ...ui.td],
        table: ui.table,
        tr: ui.tr,
        th: ui.th,
        td: ui.td
    },
    skip: /\.ant-form-item-label:{1,2}(before|after)/,
    page: { light: "", dark: 'class="dark"' },
    samples: {
        primary:
            '<button class="ant-btn ant-btn-primary ant-btn-color-primary ant-btn-variant-solid">Execute</button>',
        secondary:
            '<button class="ant-btn ant-btn-default ant-btn-color-default ant-btn-variant-outlined">Try it out</button>',
        danger: '<button class="ant-btn ant-btn-default ant-btn-dangerous ant-btn-color-dangerous ant-btn-variant-outlined">Cancel</button>',
        input: '<input class="ant-input ant-input-outlined ant-input-css-var" type="text">',
        textarea: '<textarea class="ant-input ant-input-outlined ant-input-css-var"></textarea>',
        select: '<div class="ant-select ant-select-outlined ant-select-css-var ant-select-single ant-select-show-arrow" data-frame><div class="ant-select-content ant-select-content-has-value"><span>One</span></div></div>',
        label: '<form class="ant-form ant-form-vertical ant-form-css-var"><div class="ant-form-item ant-form-item-vertical ant-form-css-var"><div class="ant-form-item-label"><label>Name</label></div></div></form>',
        checkbox:
            '<label class="ant-checkbox-wrapper ant-checkbox-css-var"><span class="ant-checkbox" data-frame><input class="ant-checkbox-input" type="checkbox"></span></label>',
        badge: '<span class="ant-tag ant-tag-filled ant-tag-blue">GET</span>'
    },
    differences: {
        primary: { light: { "background-color": "color-mix(in srgb, var(--ant-color-primary) 90%, #000)" } },
        danger: {
            light: {
                color: "color-mix(in srgb, var(--ant-color-error) 78%, #000)",
                "border-top-color": "color-mix(in srgb, var(--ant-color-error) 78%, #000)"
            },
            dark: {
                color: "color-mix(in srgb, var(--ant-color-error) 80%, #fff)",
                "border-top-color": "color-mix(in srgb, var(--ant-color-error) 80%, #fff)"
            }
        },
        select: { "background-image": null, "line-height": null }
    }
};
