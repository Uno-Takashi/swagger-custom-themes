"""The page `/docs` of FastAPI with a theme."""

from typing import Any

from fastapi import FastAPI, Request
from fastapi.openapi.docs import get_swagger_ui_html, get_swagger_ui_oauth2_redirect_html
from fastapi.responses import HTMLResponse, Response

from . import Scheme, __version__, css, head

__all__ = ["setup"]


def setup(app: FastAPI, kit: str, *, scheme: Scheme = "auto", docs_url: str = "/docs", **options: Any) -> None:
    """Adds the page with the documentation of `app`, in the design of `kit`.

    The app has to be made with `FastAPI(docs_url=None)`, or it has a page without a theme already. `options` go to
    `get_swagger_ui_html()` of FastAPI, for example `swagger_js_url` for a copy of Swagger UI on your own server.
    """
    if app.docs_url:
        raise ValueError("The app has its own page for the documentation. Make it with FastAPI(docs_url=None).")
    if not app.openapi_url:
        raise ValueError("The app has no openapi_url, so there is nothing to show.")

    stylesheet = css(kit)
    head("", scheme)  # Complains now, and not when somebody opens the page.
    theme_url = f"{docs_url}/theme.css"
    redirect_url = app.swagger_ui_oauth2_redirect_url

    async def docs(request: Request) -> HTMLResponse:
        root = request.scope.get("root_path", "").rstrip("/")
        page = get_swagger_ui_html(
            **{
                "openapi_url": f"{root}{app.openapi_url}",
                "title": f"{app.title} - Swagger UI",
                "oauth2_redirect_url": f"{root}{redirect_url}" if redirect_url else None,
                "init_oauth": app.swagger_ui_init_oauth,
                "swagger_ui_parameters": app.swagger_ui_parameters,
                **options,
            }
        )
        # The version makes browsers fetch the stylesheet again after an update.
        theme = head(f"{root}{theme_url}?{__version__}", scheme)
        html = bytes(page.body).decode().replace("</head>", f"{theme}</head>", 1)
        return HTMLResponse(html)

    async def theme() -> Response:
        return Response(stylesheet, media_type="text/css", headers={"Cache-Control": "public, max-age=86400"})

    app.add_api_route(docs_url, docs, include_in_schema=False)
    app.add_api_route(theme_url, theme, include_in_schema=False)
    if redirect_url:

        async def redirect() -> HTMLResponse:
            return get_swagger_ui_oauth2_redirect_html()

        app.add_api_route(redirect_url, redirect, include_in_schema=False)
