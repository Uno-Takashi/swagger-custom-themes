# Django

[drf-spectacular](https://drf-spectacular.readthedocs.io/) has a page with Swagger UI, and its template can be extended.

```bash
pip install swagger-custom-themes
```

```python
INSTALLED_APPS = [
    # ...
    "drf_spectacular",
    "swagger_custom_themes",
]
```

Put this file into a template folder of your project (`DIRS` in `TEMPLATES`) as `drf_spectacular/swagger_ui.html`:

```html+django
{% extends "drf_spectacular/swagger_ui.html" %}
{% load swagger_custom_themes %}
{% block head %}{{ block.super }}{% swagger_ui_theme "basecoat" %}{% endblock %}
```

## The tag

`{% swagger_ui_theme kit scheme nonce %}` writes a link to the stylesheet, which is a static file of the package, and a small
script for the colour scheme. It has to stand after the stylesheet of Swagger UI.

| Argument |                                                                                                             |
| -------- | ----------------------------------------------------------------------------------------------------------- |
| `kit`    | `antd`, `basecoat`, `beercss`, `bootstrap`, `bulma`, `daisyui`, `element-plus`, `oat`, `primer` or `tabler` |
| `scheme` | `auto` follows the system of the visitor (the default); `light` and `dark` are fixed                        |
| `nonce`  | For the script, if your site has a Content Security Policy: `{% swagger_ui_theme "oat" nonce=csp_nonce %}`  |

Another page with Swagger UI, of another package or your own, takes the tag in the same way.
