# Contract: the Python package

- `KITS`: the names of the themes.
- `path(kit)`, `css(kit)`: the file and its text. `ValueError` with the right names for a wrong one.
- `head(href, scheme="auto", *, nonce="")`: HTML with the link and the script for the scheme. Everything given is escaped.
- `fastapi.setup(app, kit, *, scheme="auto", docs_url="/docs", **options)`: adds the page, `<docs_url>/theme.css` and the page
  for OAuth. `ValueError` if the app has its own page or no document. Nothing of it is in the app's own document.
- `{% swagger_ui_theme kit scheme nonce %}` after `{% load swagger_custom_themes %}`, with the app in `INSTALLED_APPS`.
- No dependencies. FastAPI and Django are imported by their helpers only.
