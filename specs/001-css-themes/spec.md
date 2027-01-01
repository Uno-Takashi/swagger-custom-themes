# Feature Specification: Themes for Swagger UI from CSS libraries

**Feature Branch**: `001-css-themes`

**Created**: 2027-01-01

**Status**: Implemented

**Input**: "Make themes for Swagger UI with each of the CSS libraries, like the themes that exist for Django's admin, authentik
and Keycloak, and publish them on npm and PyPI. Use Basecoat, Beer CSS, Bootstrap, Bulma, daisyUI, Oat UI, Primer CSS and
Tabler. Nothing that can only be made to look alike. Show them in a preview on GitHub Pages."

## Why

The documentation of an API is a page of the product, but Swagger UI looks the same everywhere. Themes that exist change its
colours. A team whose application is built with Bootstrap or shadcn's look wants the documentation to belong to it, with the
buttons and fields its users know.

## User Scenarios & Testing

### User Story 1 - A developer gives the documentation the look of a library (Priority: P1)

A developer adds one stylesheet after that of Swagger UI. The documentation then looks like the library.

**Why this priority**: It is the product. Without it, nothing else has a use.

**Independent Test**: Open Swagger UI with a theme and compare its parts with the library's own.

**Acceptance Scenarios**:

1. **Given** a page with a theme, **When** it is opened, **Then** buttons, fields, selects, checkboxes, badges, tables and
   messages look as the library draws them.
2. **Given** a page with a theme, **When** an operation is tried out, **Then** the form, the answer and mistakes are themed too.
3. **Given** Swagger UI as a part of a page, **When** a theme is added, **Then** the rest of the page stays as it was.
4. **Given** a server without access to the internet, **When** a page is opened, **Then** the theme asks no server for anything.

---

### User Story 2 - A reader uses the page their way (Priority: P1)

A reader in dark mode, on a phone, with the keyboard or with weak eyesight can read and use every page.

**Why this priority**: Documentation that cannot be read has no use, however well it matches.

**Independent Test**: Open every state in both schemes and at 375 px, and check it with an accessibility tool.

**Acceptance Scenarios**:

1. **Given** the dark scheme, **When** a page is opened, **Then** it has the library's dark scheme.
2. **Given** a phone, **When** a page is opened, **Then** the page needs no sideways scrolling.
3. **Given** any state in any scheme, **When** its text is measured, **Then** the contrast is 4.5:1 or more (3:1 for large text).
4. **Given** the keyboard, **When** something has the focus, **Then** it shows.

---

### User Story 3 - A Python developer adds a theme with one line (Priority: P1)

A developer with FastAPI or Django installs a package from PyPI and needs neither Node.js nor a copy of a file.

**Why this priority**: FastAPI shows Swagger UI by default and is where most would use a theme.

**Independent Test**: Install the wheel in an empty environment, follow the document, and open the page.

**Acceptance Scenarios**:

1. **Given** a FastAPI app, **When** `setup(app, "bootstrap")` is called, **Then** `/docs` has the theme and follows the scheme
   of the system.
2. **Given** an app behind a proxy with a path, **When** the page is opened, **Then** the stylesheet and the document are found.
3. **Given** a Django project with drf-spectacular, **When** the template of the document is added, **Then** its page has the
   theme.
4. **Given** a name that does not exist, **When** the app starts, **Then** the message lists the names that do.

---

### User Story 4 - Somebody chooses a theme (Priority: P2)

Before installing anything, a visitor sees all themes on a page, in both schemes, with the real Swagger UI.

**Why this priority**: Eight names say little. The themes work without it.

**Independent Test**: Open the preview and go through the choices.

**Acceptance Scenarios**:

1. **Given** the preview, **When** a theme or a scheme is chosen, **Then** the page changes at once, and its address opens the
   same choice again.

---

### User Story 5 - A developer adapts or adds a theme (Priority: P3)

A developer changes colours with a few variables, or makes a theme from another library.

**Why this priority**: The default colours are a good start for most.

**Independent Test**: Follow `docs/configuration.md`, or copy a folder in `themes/` and build.

**Acceptance Scenarios**:

1. **Given** a theme, **When** a documented variable is set after it, **Then** the page follows.
2. **Given** a map from a library's classes to the elements of Swagger UI, **When** the theme is built, **Then** one stylesheet
   comes out.

### Edge Cases

- A page without the bar on top, as in FastAPI, never sets the dark scheme by itself: the helpers and the document do.
- Swagger UI writes colours into the words of code: code stays dark in both schemes.
- Swagger UI hides its checkboxes and paints squares: the real ones are shown instead.
- A library has dropped the classes for a part (labels and messages in Primer CSS 22): the part is written with its variables,
  and the documentation says so.
- A library's own colours are too faint: the theme departs from them as little as needed, in writing.
- A document cannot be loaded or has mistakes: the message has the theme.

## Requirements

### Functional Requirements

- **FR-001**: There MUST be a theme for each of Basecoat, Beer CSS, Bootstrap, Bulma, daisyUI, Oat UI, Primer CSS and Tabler.
- **FR-002**: A theme MUST be one stylesheet that refers to no other file or server and has no rule for elements outside of
  Swagger UI.
- **FR-003**: The rules MUST come from the stylesheet the library publishes. Only what a library lacks may be written by hand.
- **FR-004**: A theme MUST have a light and a dark scheme, switched the way Swagger UI does it.
- **FR-005**: A theme MUST cover the states in `tests/pages.ts`, with OpenAPI 3.0 and 3.1.
- **FR-006**: npm and PyPI MUST have the same stylesheets under the same version.
- **FR-007**: The Python package MUST have helpers for FastAPI and Django, and MUST NOT depend on either.
- **FR-008**: The examples in the documents for FastAPI, Django and Express MUST be tested.
- **FR-009**: Every difference from a library made on purpose MUST be listed in `docs/limits.md`.
- **FR-010**: There MUST be a preview of all themes on GitHub Pages, from the same files as the packages.
- **FR-011**: The licence of every library MUST come with the stylesheets.
- **FR-012**: Everything in the repository MUST be written in English.

### Key Entities

- **Library**: a published stylesheet with a version, a licence, and its way to write light and dark.
- **Theme**: a library, the map to Swagger UI, and the few additions by hand. Built into one stylesheet.
- **Element**: a part of Swagger UI, such as the main button or an operation, known by its selector.
- **State**: a page of Swagger UI in a certain condition, such as a form with a missing value.

[data-model.md](data-model.md) has the details.

## Success Criteria

### Measurable Outcomes

- **SC-001**: For all eight themes and both schemes, the compared parts have the computed style of the library, except for the
  differences written down.
- **SC-002**: The contrast check of all states in all themes and both schemes finds nothing, in three browser engines.
- **SC-003**: No state is wider than its window, from 320 to 1920 px, and each text that Swagger UI shows can be seen.
- **SC-004**: A FastAPI developer needs one package, one import and one call.
- **SC-005**: The packages work in empty projects, with the oldest and the newest versions they are said to support.

## Assumptions

- Swagger UI 5.0 or later. Its class names are no public interface, so the tests run on releases from 5.0 to the newest one.
- Browsers know `:has()`, `:where()` and `color-mix()`.
- Out of scope: ReDoc, Scalar and other viewers; changes to the markup of Swagger UI; libraries that need their JavaScript or
  React for their look.
