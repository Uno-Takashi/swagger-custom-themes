"""Themes for Swagger UI from CSS libraries, for Python servers.

`swagger_custom_themes.fastapi.setup()` themes the page of FastAPI, the template tag `swagger_ui_theme` one of Django.
For any other server, `head()` gives the HTML to put after the stylesheet of Swagger UI.
"""

from html import escape
from importlib.metadata import version
from pathlib import Path
from typing import Literal

__all__ = ["KITS", "Scheme", "css", "head", "path"]
__version__ = version("swagger-custom-themes")

Scheme = Literal["auto", "light", "dark"]
KITS = ("basecoat", "beercss", "bootstrap", "bulma", "daisyui", "oat", "primer", "tabler")

# Swagger UI is dark while <html> has this class. Its own script sets it only where the page has the bar on top.
_SCRIPTS = {
    "auto": (
        'let q=matchMedia("(prefers-color-scheme: dark)"),'
        's=()=>document.documentElement.classList.toggle("dark-mode",q.matches);s();q.addEventListener("change",s)'
    ),
    "light": 'document.documentElement.classList.remove("dark-mode")',
    "dark": 'document.documentElement.classList.add("dark-mode")',
}


def path(kit: str) -> Path:
    """The stylesheet of a theme."""
    if kit not in KITS:
        raise ValueError(f"There is no theme {kit!r}. The themes are: {', '.join(KITS)}.")
    return Path(__file__).parent / "static" / "swagger_custom_themes" / f"{kit}.css"


def css(kit: str) -> str:
    """The text of the stylesheet of a theme."""
    return path(kit).read_text(encoding="utf-8")


def head(href: str, scheme: Scheme = "auto", *, nonce: str = "") -> str:
    """The HTML for a theme, to stand in `<head>` after the stylesheet of Swagger UI.

    `href` is the address your server has the stylesheet at. `scheme` follows the system of the visitor or is fixed.
    `nonce` is for the script that sets it, if the page has a Content Security Policy.
    """
    if scheme not in _SCRIPTS:
        raise ValueError(f"There is no scheme {scheme!r}. The schemes are: {', '.join(_SCRIPTS)}.")
    attribute = f' nonce="{escape(nonce)}"' if nonce else ""
    # In a block of its own, so that its names do not meet those of the page.
    return f'<link rel="stylesheet" href="{escape(href)}"><script{attribute}>{{{_SCRIPTS[scheme]}}}</script>'
