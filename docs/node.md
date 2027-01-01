# Node.js and plain pages

```bash
npm install swagger-custom-themes
```

The package has one stylesheet per theme and no code: `swagger-custom-themes/antd.css`, `basecoat.css`, `beercss.css`,
`bootstrap.css`, `bulma.css`, `daisyui.css`, `element-plus.css`, `oat.css`, `primer.css` and `tabler.css`.

## swagger-ui-express

```js
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express from "express";
import swaggerUi from "swagger-ui-express";

const document = JSON.parse(readFileSync("openapi.json", "utf8"));
const theme = fileURLToPath(import.meta.resolve("swagger-custom-themes/bootstrap.css"));

const app = express();
app.get("/theme.css", (request, response) => response.sendFile(theme));
app.use("/docs", swaggerUi.serve, swaggerUi.setup(document, { customCssUrl: "/theme.css" }));
app.listen(3000);
```

In CommonJS the path is `require.resolve("swagger-custom-themes/bootstrap.css")`.

## NestJS

```ts
app.useStaticAssets(dirname(require.resolve("swagger-custom-themes/bootstrap.css")), { prefix: "/themes" });
SwaggerModule.setup("docs", app, document, { customCssUrl: "/themes/bootstrap.css" });
```

## With a bundler

```js
import "swagger-ui-dist/swagger-ui.css";
import "swagger-custom-themes/bootstrap.css";
```

## A page of your own

Put the theme after the stylesheet of Swagger UI:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css" />
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-custom-themes@1/dist/bootstrap.css" />
```

The files are also in every [release](https://github.com/Uno-Takashi/swagger-custom-themes/releases).

A page without the bar on top needs a line for the dark scheme: see [configuration.md](configuration.md#light-and-dark).
