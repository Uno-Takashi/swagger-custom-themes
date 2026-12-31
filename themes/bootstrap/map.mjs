/** Bootstrap's classes on Swagger UI's elements; Tabler builds on Bootstrap and shares them. */
import * as ui from "../../scripts/elements.mjs";

export const map = {
    ".btn": ui.button,
    ".btn-primary": ui.primary,
    ".btn-outline-secondary": ui.secondary,
    ".btn-outline-danger": ui.danger,
    ".btn-sm": ui.smallButton,
    ".form-control": [ui.input, ui.file, ui.textarea],
    ".form-select": ui.select,
    ".form-check-input": ui.checkbox,
    ".is-invalid": ui.invalid,
    ".form-label": ui.label,
    ".alert": ui.alert,
    ".alert-danger": ui.alert,
    ".badge": ui.badge,
    ".table": ui.table
};

/** Parts for things Swagger UI does not have, or arranges itself. */
export const skip = /\.form-check |\.was-validated|\.input-group|\.btn-group|\.alert-dismissible/;

export const samples = {
    primary: '<button class="btn btn-primary">Execute</button>',
    secondary: '<button class="btn btn-outline-secondary">Try it out</button>',
    danger: '<button class="btn btn-outline-danger">Cancel</button>',
    input: '<input class="form-control" type="text">',
    textarea: '<textarea class="form-control"></textarea>',
    select: '<select class="form-select"><option>One</option></select>',
    checkbox: '<input class="form-check-input" type="checkbox">'
};
