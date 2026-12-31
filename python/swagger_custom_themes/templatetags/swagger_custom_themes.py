"""`{% load swagger_custom_themes %}`"""

from django import template
from django.templatetags.static import static
from django.utils.safestring import SafeString, mark_safe

from .. import Scheme, head, path

register = template.Library()


@register.simple_tag
def swagger_ui_theme(kit: str, scheme: Scheme = "auto", nonce: str = "") -> SafeString:
    """The theme for a page with Swagger UI: `{% swagger_ui_theme "basecoat" %}`, after its own stylesheet."""
    # `head()` escapes what it is given.
    return mark_safe(head(static(f"swagger_custom_themes/{path(kit).name}"), scheme, nonce=str(nonce or "")))  # noqa: S308
