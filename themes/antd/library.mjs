/** Ant Design's stylesheet. The published one is light; the values of the dark scheme come from the library's algorithm. */
import { realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readPackage, root } from "../../scripts/library.mjs";

const ours = createRequire(join(root, "package.json"));
const antd = ours("antd");
/** The copy Ant Design itself writes its styles with. */
const { createCache, extractStyle, StyleProvider } = createRequire(realpathSync(ours.resolve("antd")))(
    "@ant-design/cssinjs"
);

const KEY = "antd-dark";

function darkValues() {
    const { Alert, Button, Card, Checkbox, ConfigProvider, Form, Input, Modal, Select, Table, Tag, theme } =
        antd;
    const cache = createCache();
    renderToStaticMarkup(
        createElement(
            StyleProvider,
            { cache },
            createElement(
                ConfigProvider,
                { theme: { algorithm: theme.darkAlgorithm, cssVar: { key: KEY }, hashed: false } },
                ...[Alert, Button, Card, Checkbox, Form, Input, Modal, Select, Table, Tag].map((part, key) =>
                    createElement(part, { key })
                )
            )
        )
    );
    return extractStyle(cache, { plain: true, types: ["cssVar", "token"] });
}

export const library = () =>
    readPackage("antd/dist/antd.css")
        .replace(/\.css-var-_R_\w+_(?=\{)/g, ":root")
        .replace(/\.css-var-_R_\w+_(?=\.)/g, "") +
    darkValues().replaceAll(`.${KEY}{`, ".dark{").replaceAll(`.${KEY}.`, ".dark .");
