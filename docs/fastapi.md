# FastAPI

```bash
pip install swagger-custom-themes
```

```python
from fastapi import FastAPI
from swagger_custom_themes.fastapi import setup

app = FastAPI(docs_url=None)
setup(app, "bootstrap")
```

`docs_url=None` leaves out FastAPI's own page; `setup()` adds one with the theme at the same address, `/docs`.

| Argument   |                                                                                                                                                                                        |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `kit`      | `antd`, `basecoat`, `beercss`, `bootstrap`, `bulma`, `daisyui`, `element-plus`, `oat`, `primer` or `tabler`                                                                            |
| `scheme`   | `auto` follows the system of the visitor (the default); `light` and `dark` are fixed                                                                                                   |
| `docs_url` | The address of the page, if it is not `/docs`. The stylesheet is at `/theme.css` below it                                                                                              |
| others     | Go to `get_swagger_ui_html()` of FastAPI, such as `swagger_js_url` and `swagger_css_url` for [your own copy of Swagger UI](https://fastapi.tiangolo.com/how-to/custom-docs-ui-assets/) |

What is set at the app stays: `swagger_ui_parameters`, `swagger_ui_init_oauth`, `swagger_ui_oauth2_redirect_url`, and the path
of a proxy (`--root-path`).

## Another server

For Starlette, Flask, Litestar and others:

```python
from swagger_custom_themes import css, head, path

path("bootstrap")  # The file, to serve it as you like
css("bootstrap")  # Its text
head("/static/bootstrap.css", "auto")  # HTML to put after the stylesheet of Swagger UI
```
