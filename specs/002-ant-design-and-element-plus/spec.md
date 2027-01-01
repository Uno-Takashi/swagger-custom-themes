# Feature Specification: Themes from Ant Design and Element Plus

**Feature Branch**: `002-ant-design-and-element-plus`

**Created**: 2027-01-01

**Status**: In progress

**Input**: "Also make themes for the UI kits that competing projects use."

## Why

The competing projects bring these looks to API documentation: knife4j has an interface of its own, built with Ant Design for Vue,
and swagger-ui-theme-sloop is modelled on Art Design Pro, a template for administration pages built with Element Plus. Teams with
products in React or Vue know both. No theme carries the libraries' own rules over to Swagger UI.

## User Scenarios & Testing

### User Story 1 - A team with Ant Design gives its documentation that look (Priority: P1)

A developer chooses `antd`, and the documentation has the buttons, fields and tables of the product beside it.

**Independent Test**: Open Swagger UI with the theme and compare its parts with Ant Design's own, in both schemes.

**Acceptance Scenarios**:

1. **Given** the theme `antd`, **When** a page is opened, **Then** buttons, fields, selects, checkboxes, labels and tags
   have the computed styles of Ant Design, and tables, cards and messages follow its rules.
2. **Given** the dark scheme, **When** a page is opened, **Then** the values are those of Ant Design's dark algorithm.

---

### User Story 2 - A team with Element Plus gives its documentation that look (Priority: P1)

The same with `element-plus`.

**Independent Test**: Open Swagger UI with the theme and compare its parts with Element Plus's own, in both schemes.

**Acceptance Scenarios**:

1. **Given** the theme `element-plus`, **When** a page is opened, **Then** the same parts have the computed styles of Element
   Plus.
2. **Given** the dark scheme, **When** a page is opened, **Then** it has the library's dark variables.

---

### User Story 3 - Nobody needs React or Vue for it (Priority: P1)

A developer installs the package as before. Nothing of the two libraries but CSS reaches the page or the packages.

**Independent Test**: Install the packages in empty projects and look at what they contain.

**Acceptance Scenarios**:

1. **Given** the packages for npm and PyPI, **When** they are installed, **Then** they bring no dependency.

### Edge Cases

- A library draws one field with several elements: the frame is on the outer one, the text in the inner one. Swagger UI has one
  element, which gets both.
- A library marks a state with a class that its JavaScript sets (`is-focus`, `ant-checkbox-checked`): the browser's own state
  takes its place.
- Ant Design publishes only its light values: the dark ones are computed when the theme is built.
- White on the blue of both libraries, and some of their tags, are too faint: the theme makes them darker or lighter, in
  writing.

## Requirements

### Functional Requirements

- **FR-001**: There MUST be the themes `antd` and `element-plus`. All requirements of
  [001-css-themes](../001-css-themes/spec.md) hold for them, too.
- **FR-002**: The rules MUST come from the stylesheets in the packages `antd` and `element-plus`.
- **FR-003**: The dark values of Ant Design MUST come from the algorithm in its package, in the same version.
- **FR-004**: The build MUST fail if a rule that joins elements matches nothing any more.
- **FR-005**: The comparison MUST take the frame and the text from the elements the library gives them to.

## Success Criteria

- **SC-001**: For both themes and both schemes, the compared parts have the computed style of the library, except for the
  differences in `docs/limits.md`.
- **SC-002**: The checks for contrast, width, focus and lost text find nothing in all states, in three browser engines.
- **SC-003**: The packages have the same dependencies as before: none.
