# swagger-custom-themes Constitution

## Core Principles

### I. The Library's Own Rules

A theme is made from the stylesheet its library publishes. The build moves the rules to the elements of Swagger UI; nobody copies
values by hand or draws something that only looks alike. A library may be made for a JavaScript framework if the stylesheet
it publishes holds its look; otherwise it is not made into a theme. A part that it draws with several elements is written for the
one Swagger UI has. Where a library has no part for something, its variables are used, and the documentation says so.

### II. One Stylesheet

A theme is one file that stands after the stylesheet of Swagger UI. It needs no script of its own, loads nothing from anywhere,
changes nothing outside of Swagger UI, and leaving it out gives Swagger UI back as it was. The packages for npm and PyPI only
bring that file to the page.

### III. Proven, Not Claimed

A theme is compared with its library in a browser, property by property. A browser, a version of Swagger UI or a
framework is called supported only while a test runs against it, with the real thing. A difference from the library made on purpose is written
down, with the reason.

### IV. Usable by Everyone

Text has the contrast of WCAG 2.2 AA in both schemes, focus can be seen, and pages fit a phone. Where a library falls short of
that on the pages of Swagger UI, the theme departs from the library, as little as needed.

### V. Nothing Shared Is Written Twice

What all themes need is in `src/` and `scripts/`. A theme's folder holds only what is particular to its library.

## Technology Constraints

- Node.js and pnpm; Lightning CSS and PostCSS for the build, Tailwind CSS where a library is made with it.
- Lint with oxlint, format with oxfmt; Vitest and Playwright with axe.
- Python 3.10 or later for the helpers, which depend on nothing; uv, Ruff and pytest.
- The libraries are development dependencies with exact versions.

## Development Workflow

- Specifications live in `specs/` (Spec Kit). GitHub Flow with small pull requests; pictures of a visual change are attached.
- Code and comments say what something is. Reasons, alternatives and history stand in the pull request and in `specs/`.
- Gates before a change is done: `pnpm check`, and for changes to a stylesheet or a map `pnpm test:e2e`, to a package `pnpm test:python` and
  `pnpm test:node`.
- Every pull request adds its entry under `## Unreleased` in `CHANGELOG.md`.

## Governance

This constitution takes precedence over other conventions in the repository. Amendments are made in this file with a version
bump (major: a principle is removed or redefined; minor: one is added; patch: wording).

**Version**: 1.2.0 | **Ratified**: 2027-01-01 | **Last Amended**: 2027-01-01
