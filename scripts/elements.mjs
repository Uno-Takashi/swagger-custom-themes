/**
 * The parts of Swagger UI that a library has a component for. The maps in themes/ send the classes of a library to these
 * selectors.
 */

/** Swagger UI's buttons that look like buttons; the others are icons and rows. */
export const primary = [
    ".swagger-ui .btn.execute",
    ".swagger-ui .auth-btn-wrapper .btn.authorize",
    ".swagger-ui .download-url-button"
];
export const danger = [".swagger-ui .btn.cancel", ".swagger-ui .btn.json-schema-form-item-remove"];
export const secondary =
    ".swagger-ui .btn:not(.execute, .cancel, .json-schema-form-item-remove, .auth-btn-wrapper .authorize)";
export const button = [".swagger-ui .btn", ".swagger-ui .download-url-button"];
export const smallButton = ".swagger-ui .btn-sm";

export const input = ".swagger-ui input:not([type=checkbox], [type=radio], [type=file])";
export const file = ".swagger-ui input[type=file]";
export const textarea = ".swagger-ui textarea";
export const select = ".swagger-ui select";
export const checkbox = ".swagger-ui input[type=checkbox]";
export const invalid = [
    ".swagger-ui input.invalid",
    ".swagger-ui textarea.invalid",
    ".swagger-ui select.invalid"
];
export const label = [".swagger-ui .auth-container .wrapper > label", ".swagger-ui .servers > label"];

export const alert = [".swagger-ui .errors-wrapper", ".swagger-ui .auth-container .errors"];
export const card = [".swagger-ui .opblock", ".swagger-ui section.models"];
export const dialog = ".swagger-ui .modal-ux";

/** The word in front of a path: GET, POST ... */
export const badge = ".swagger-ui .opblock-summary-method";
const method = (...names) =>
    names.map(name => `.swagger-ui .opblock-${name}:not(.opblock-deprecated) .opblock-summary-method`);
export const get = method("get");
export const post = method("post");
export const put = method("put");
export const patch = method("patch");
export const remove = method("delete");
export const otherMethods = [
    ...method("head", "options", "query", "custom", "trace"),
    ".swagger-ui .opblock-deprecated .opblock-summary-method"
];

export const table = [
    ".swagger-ui table.parameters",
    ".swagger-ui table.responses-table",
    ".swagger-ui table.headers",
    ".swagger-ui .renderedMarkdown table"
];
const inTables = tag => table.map(selector => `${selector} ${tag}`);
export const thead = inTables("thead");
export const tbody = inTables("tbody");
export const tr = inTables("tr");
export const th = inTables("th");
export const td = inTables("td");

/** What a rule for "every element" of a library may reach. Not the cards, whose frames it would take away. */
export const all = [...button, ".swagger-ui input", textarea, select, ...label, ...alert, badge, ...table];
