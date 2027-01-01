# Implementation Plan: Themes for Swagger UI from CSS libraries

**Branch**: `001-css-themes` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

Eight stylesheets that stand after that of Swagger UI. A build takes the CSS a library publishes and rewrites each selector with
a map from the library's classes to the elements of Swagger UI. The result is compared with the library in a browser. The same
files go to npm and, with helpers for FastAPI and Django, to PyPI.

## Technical Context

**Language/Version**: JavaScript (build) and TypeScript 7 (tests), run by Node.js 22.18 or later without compiling; Python 3.10
or later for the helpers

**Primary Dependencies**: Lightning CSS, PostCSS, postcss-selector-parser; Tailwind CSS 4 for Basecoat and daisyUI; the eight
libraries as development dependencies with exact versions. The packages themselves depend on nothing.

**Storage**: N/A

**Testing**: Vitest for the rewriting; Playwright with axe on the real Swagger UI; pytest with FastAPI, Django and
drf-spectacular; an Express server for the npm package

**Target Platform**: Swagger UI 5.0 or later; Chromium, Firefox and WebKit

**Project Type**: Build tool with stylesheets as its product, in two packages

**Performance Goals**: None beyond the size of the files, which are 45 to 132 kB before compression

**Constraints**: One file per theme, no outside references, no rule for the page around Swagger UI

**Scale/Scope**: 8 themes, 2 colour schemes, 15 states

## Constitution Check

| Principle                          | How it is kept                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------------ |
| I. The Library's Own Rules         | `scripts/graft.mjs` moves published rules; `theme.css` holds the exceptions                |
| II. One Stylesheet                 | The build refuses outside references; a unit test looks for rules outside of `.swagger-ui` |
| III. Proven, Not Claimed           | `fidelity`, `pages` and `keyboard` tests; the packages are tested in empty projects        |
| IV. Usable by Everyone             | Contrast in every state, visible focus, and the width of a phone                           |
| V. Nothing Shared Is Written Twice | `src/` and `scripts/` are shared; a theme's folder has what is particular to it            |

No violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-css-themes/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── stylesheet.md         # what a page can rely on
│   ├── python.md             # the helpers
│   └── theme-definition.md   # what a theme's folder has to provide
├── checklists/
│   └── requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
scripts/
├── build.mjs           # puts the parts together, writes dist/
├── graft.mjs           # library CSS + map -> rules on the elements of Swagger UI
├── elements.mjs        # the elements of Swagger UI
├── library.mjs         # reads the packages, runs Tailwind CSS
├── notices.mjs         # THIRD_PARTY_NOTICES.md
├── preview.ts          # the page for GitHub Pages
├── release.py          # version, changelog and notes
└── pictures.ts, sheet.ts
src/
├── base.css            # takes Swagger UI's look off; weightless
├── finish.css          # what all themes share
└── soft-badges.css     # badges for libraries without their own
themes/<name>/
├── theme.mjs           # library, map, samples
└── theme.css           # variables and additions
python/swagger_custom_themes/
├── __init__.py         # path(), css(), head()
├── fastapi.py          # setup()
└── templatetags/       # {% swagger_ui_theme %}
tests/
├── unit/               # the rewriting, and rules for every stylesheet
├── e2e/                # fidelity, pages, keyboard, preview
├── python/, node/      # the packages with real servers
├── api/                # the documents shown
└── pages.ts            # the 15 states
```

**Structure Decision**: One repository for all themes and both packages. They share the build, the tests and the version, and
the themes differ in one file only.

## Complexity Tracking

No violations to justify.
