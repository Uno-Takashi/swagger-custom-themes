"""The template tag, in the page of drf-spectacular as docs/django.md has it."""

import re
from pathlib import Path

import django
import pytest
from django.conf import settings
from django.contrib.staticfiles import finders
from django.template.loader import render_to_string

DOCUMENT = Path(__file__).parents[2] / "docs/django.md"


@pytest.fixture(scope="module", autouse=True)
def project(tmp_path_factory: pytest.TempPathFactory) -> None:
    templates = tmp_path_factory.mktemp("templates")
    [example] = re.findall(r"```html\+django\n(.+?)```", DOCUMENT.read_text(encoding="utf-8"), re.DOTALL)
    (templates / "drf_spectacular").mkdir()
    (templates / "drf_spectacular/swagger_ui.html").write_text(example, encoding="utf-8")
    settings.configure(
        INSTALLED_APPS=["django.contrib.staticfiles", "drf_spectacular", "swagger_custom_themes"],
        STATIC_URL="/static/",
        TEMPLATES=[
            {"BACKEND": "django.template.backends.django.DjangoTemplates", "DIRS": [templates], "APP_DIRS": True}
        ],
    )
    django.setup()


def test_the_page_of_drf_spectacular() -> None:
    html = render_to_string(
        "drf_spectacular/swagger_ui.html", {"swagger_ui_css": "/swagger-ui.css", "script_url": "/x"}
    )
    assert re.findall(r'rel="stylesheet" href="([^"]+)"', html) == [
        "/swagger-ui.css",
        "/static/swagger_custom_themes/basecoat.css",
    ]
    assert '<div id="swagger-ui">' in html


def test_the_stylesheet_is_a_static_file() -> None:
    assert finders.find("swagger_custom_themes/basecoat.css")
