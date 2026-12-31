# Research

## Where a theme can be put in

**Decision**: a stylesheet after `swagger-ui.css`, without a copy of it.

**Why**: Every integration can add a stylesheet (`customCssUrl` in swagger-ui-express and NestJS, a template in drf-spectacular,
HTML in FastAPI). A stylesheet that contains that of Swagger UI, as most themes do, would tie a theme to one version of it.

**Not taken**: a plugin for Swagger UI. It could change the markup, but needs JavaScript that every integration loads in
another way.

## Winning over Swagger UI's rules

**Decision**: `:not(#_)` in front of every rule, and `:where()` around the elements.

**Why**: Swagger UI has selectors with several classes. The weight of an id wins over all of them, and `:where()` keeps the
weight the library's own selector has, so its rules stay in their order. `!important` would turn the order of the rules around.

## Light and dark

**Decision**: the class `dark-mode` on `<html>`.

**Why**: Swagger UI 5 sets it, and has a button for it, where the page has the bar on top. Where there is no bar, nobody sets it.
A media query in the themes would be right there but would fight the button elsewhere, so a line of script sets the class. The
helpers write it.

## One repository, two packages

**Decision**: `swagger-custom-themes` on npm and on PyPI, with one version, from one repository.

**Why**: The product is the same file. A package per theme would mean sixteen packages that change together.

## FastAPI

**Decision**: `setup(app, kit)` for an app made with `docs_url=None`, on top of `get_swagger_ui_html()`.

**Why**: FastAPI has no setting for another stylesheet after its own, and its page cannot be changed once the app exists. Taking
its function keeps everything the app sets for Swagger UI. The stylesheet has an address of its own, so that browsers keep it.

## Code in light pages

**Decision**: dark code in both schemes.

**Why**: Swagger UI writes the colours of words in code into the elements, for a dark background. Changing them would need
`!important` on every one, by their position only.
