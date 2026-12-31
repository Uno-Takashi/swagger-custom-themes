"""The installed package: `uv run --with dist/*.whl pytest`"""

import json
import re
from pathlib import Path

import pytest
import swagger_custom_themes as themes
from fastapi import FastAPI
from fastapi.testclient import TestClient
from swagger_custom_themes.fastapi import setup

ROOT = Path(__file__).parents[2]


def test_there_is_a_stylesheet_for_every_theme() -> None:
    assert sorted(themes.KITS) == sorted(folder.name for folder in (ROOT / "themes").iterdir())
    for kit in themes.KITS:
        assert themes.css(kit).startswith("/*! swagger-custom-themes")


def test_the_version_is_the_one_on_npm() -> None:
    assert themes.__version__ == json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]


def test_mistakes_are_told_with_the_right_names() -> None:
    with pytest.raises(ValueError, match="no theme 'bootstrp'.*bootstrap"):
        themes.path("bootstrp")
    with pytest.raises(ValueError, match="no scheme 'night'.*dark"):
        themes.head("/x.css", "night")  # type: ignore[arg-type]


def test_head_escapes_what_it_is_given() -> None:
    html = themes.head('/a"b.css?x=1&y=2', nonce='"><script>')
    assert 'href="/a&quot;b.css?x=1&amp;y=2"' in html
    assert 'nonce="&quot;&gt;&lt;script&gt;"' in html


@pytest.mark.parametrize(("scheme", "words"), [("auto", "matchMedia"), ("light", "remove"), ("dark", "add")])
def test_head_sets_the_scheme(scheme: themes.Scheme, words: str) -> None:
    assert words in themes.head("/x.css", scheme)


class TestFastAPI:
    def test_the_page_has_the_theme_after_the_stylesheet_of_swagger_ui(self) -> None:
        app = FastAPI(title="Books & more", docs_url=None)
        setup(app, "bootstrap")
        client = TestClient(app)
        html = client.get("/docs").text
        links = re.findall(r'rel="stylesheet" href="([^"]+)"', html)
        assert len(links) == 2
        assert "swagger-ui" in links[0]
        answer = client.get(links[1])
        assert answer.headers["content-type"].startswith("text/css")
        assert answer.text == themes.css("bootstrap")
        assert "url: '/openapi.json'" in html
        assert client.get("/docs/oauth2-redirect").status_code == 200
        assert app.openapi()["paths"] == {}

    def test_behind_a_proxy(self) -> None:
        app = FastAPI(docs_url=None)
        setup(app, "oat", docs_url="/help")
        html = TestClient(app, root_path="/api/v1").get("/api/v1/help").text
        assert 'href="/api/v1/help/theme.css?' in html
        assert "url: '/api/v1/openapi.json'" in html

    def test_options_go_to_fastapi(self) -> None:
        app = FastAPI(docs_url=None, swagger_ui_parameters={"docExpansion": "none"})
        setup(app, "oat", swagger_js_url="/own.js")
        html = TestClient(app).get("/docs").text
        assert 'src="/own.js"' in html
        assert '"docExpansion": "none"' in html

    def test_an_app_with_its_own_page_is_refused(self) -> None:
        with pytest.raises(ValueError, match="docs_url=None"):
            setup(FastAPI(), "oat")
        with pytest.raises(ValueError, match="nothing to show"):
            setup(FastAPI(docs_url=None, openapi_url=None), "oat")
