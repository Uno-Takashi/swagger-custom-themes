# swagger-custom-themes

[![CI](https://github.com/Uno-Takashi/swagger-custom-themes/actions/workflows/ci.yml/badge.svg)](https://github.com/Uno-Takashi/swagger-custom-themes/actions/workflows/ci.yml)
[![PyPI](https://img.shields.io/pypi/v/swagger-custom-themes)](https://pypi.org/project/swagger-custom-themes/)
[![npm](https://img.shields.io/npm/v/swagger-custom-themes)](https://www.npmjs.com/package/swagger-custom-themes)

Themes for [Swagger UI](https://swagger.io/tools/swagger-ui/), each made from the CSS of a real component library. A
theme is one stylesheet, for FastAPI, Django, Express, NestJS and any other page with Swagger UI.

![An operation in all themes, light](docs/images/overview-light.png)

**[Try them in the preview](https://uno-takashi.github.io/swagger-custom-themes/)**, with Swagger UI itself.

| Theme          | Library                                           | Preview                                                                                                                                                                                     |
| -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `antd`         | [Ant Design](https://ant.design/)                 | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=antd&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=antd&scheme=dark)                 |
| `basecoat`     | [Basecoat](https://basecoatui.com/) (shadcn/ui)   | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=basecoat&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=basecoat&scheme=dark)         |
| `beercss`      | [Beer CSS](https://www.beercss.com/) (Material 3) | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=beercss&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=beercss&scheme=dark)           |
| `bootstrap`    | [Bootstrap](https://getbootstrap.com/)            | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=bootstrap&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=bootstrap&scheme=dark)       |
| `bulma`        | [Bulma](https://bulma.io/)                        | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=bulma&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=bulma&scheme=dark)               |
| `daisyui`      | [daisyUI](https://daisyui.com/)                   | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=daisyui&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=daisyui&scheme=dark)           |
| `element-plus` | [Element Plus](https://element-plus.org/)         | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=element-plus&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=element-plus&scheme=dark) |
| `oat`          | [Oat UI](https://oat.ink/)                        | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=oat&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=oat&scheme=dark)                   |
| `primer`       | [Primer CSS](https://primer.style/) (GitHub)      | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=primer&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=primer&scheme=dark)             |
| `tabler`       | [Tabler](https://tabler.io/)                      | [light](https://uno-takashi.github.io/swagger-custom-themes/?theme=tabler&scheme=light) · [dark](https://uno-takashi.github.io/swagger-custom-themes/?theme=tabler&scheme=dark)             |

- **The library's own rules, not a likeness.** The build takes the stylesheet a library publishes and rewrites its selectors to
  the elements of Swagger UI. A test compares the result with the library in a browser, property by property.
- **All of Swagger UI**: operations, "Try it out", answers, schemas of OpenAPI 3.0 and 3.1, the dialog to sign in, messages.
- **Light and dark**, readable in both: the contrast of all text is checked, and every page fits a phone.
- **Nothing else changes.** No script, no font, picture or request to another server, and no rule for the page around it.

## FastAPI

```bash
pip install swagger-custom-themes
```

```python
from fastapi import FastAPI
from swagger_custom_themes.fastapi import setup

app = FastAPI(docs_url=None)
setup(app, "bootstrap")
```

## Django

With [drf-spectacular](https://drf-spectacular.readthedocs.io/): add `"swagger_custom_themes"` to `INSTALLED_APPS`, and one
small template with the tag `{% swagger_ui_theme "basecoat" %}`. [docs/django.md](docs/django.md) has it.

## Node.js and plain pages

```bash
npm install swagger-custom-themes
```

```js
import "swagger-ui-dist/swagger-ui.css";
import "swagger-custom-themes/bootstrap.css";
```

[docs/node.md](docs/node.md) shows Express, NestJS and a page without a package manager.

## Documentation

- [FastAPI and other Python servers](docs/fastapi.md)
- [Django](docs/django.md)
- [Node.js and plain pages](docs/node.md)
- [Configuration](docs/configuration.md): light and dark, colours, fonts, corners
- [Compatibility](docs/compatibility.md) and [limits](docs/limits.md)
- [Development](docs/development.md) and [versions](docs/versioning.md)
- [Changelog](CHANGELOG.md)

![An operation in all themes, dark](docs/images/overview-dark.png)

![The list of operations on a phone in all themes](docs/images/phone.png)

## Licence

[MIT](LICENSE). The stylesheets contain parts of the libraries, under their own licences:
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

This project is not affiliated with, endorsed by or supported by SmartBear Software, GitHub or the projects behind the
libraries.
