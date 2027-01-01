# Compatibility

Only what a test runs against is listed as supported.

|            | Tested                                                                                                                                         |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Swagger UI | 5.0 or later: 5.0, 5.9, 5.17, 5.25, 5.31 and 5.36, with the bar on top (`StandaloneLayout`) and without it (`BaseLayout`), OpenAPI 3.0 and 3.1 |
| Browsers   | Chromium, Firefox and WebKit in the version of Playwright in `package.json`                                                                    |
| Python     | 3.10, 3.12 and 3.14, with the newest and the oldest versions of the packages in `pyproject.toml`                                               |
| FastAPI    | 0.115 or later                                                                                                                                 |
| Django     | 5.2 or later, with drf-spectacular 0.28 or later                                                                                               |
| Node.js    | The current LTS, with the newest swagger-ui-express                                                                                            |

The Python package itself depends on nothing: FastAPI and Django are only needed for their helpers.

The themes hold on to the class names of Swagger UI, which it does not promise to keep. FastAPI loads the newest Swagger UI 5
from a CDN, so a change there can show before this project knows it; `swagger_css_url` and `swagger_js_url` fix a version.

The stylesheets use `:has()`, `color-mix()` and `:where()`: Chrome 111, Safari 16.4 and Firefox 121 or later. Real Safari and
real phones were not tried.
