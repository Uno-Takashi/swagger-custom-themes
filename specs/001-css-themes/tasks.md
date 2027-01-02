# Tasks: Themes for Swagger UI from CSS libraries

**Input**: Design documents from `/specs/001-css-themes/`

**Format**: `[ID] [P?] [Story] Description`. [P] tasks touch different files and can be done at the same time.

## Phase 1: Setup

- [x] T001 Package, types, lint and format in `package.json`, `tsconfig.json`, `.oxlintrc.json`, `.oxfmtrc.json`
- [x] T002 [P] Documents that use everything Swagger UI can show in `tests/api/`
- [x] T003 The 15 states in `tests/pages.ts`

## Phase 2: Foundation

- [x] T004 Rewriting of selectors in `scripts/graft.mjs`, with `tests/unit/graft.test.ts`
- [x] T005 The elements of Swagger UI in `scripts/elements.mjs`
- [x] T006 Shared layers in `src/`
- [x] T007 Build with its checks in `scripts/build.mjs`

## Phase 3: User Story 1 - The look of a library (P1)

- [x] T008 [US1] Comparison with the library in `tests/e2e/fidelity.spec.ts`
- [x] T009 [P] [US1] Basecoat, Beer CSS, Bootstrap, Bulma, daisyUI, Oat UI, Primer CSS and Tabler in `themes/`
- [x] T010 [US1] No rule outside of Swagger UI, in `tests/unit/themes.test.ts`

## Phase 4: User Story 2 - Readable for everybody (P1)

- [x] T011 [US2] Contrast and phone width in `tests/e2e/pages.spec.ts`
- [x] T012 [US2] Visible focus and usable checkboxes in `tests/e2e/keyboard.spec.ts`
- [x] T013 [US2] Colours that were too faint, in `themes/*/theme.css`, with reasons in `docs/limits.md`

## Phase 5: User Story 3 - Python (P1)

- [x] T014 [US3] `path()`, `css()`, `head()` and the FastAPI helper in `python/swagger_custom_themes/`
- [x] T015 [US3] The template tag for Django
- [x] T016 [US3] Tests with the built wheel in `tests/python/`

## Phase 6: User Story 4 - The preview (P2)

- [x] T017 [US4] `scripts/preview.ts`, with `tests/e2e/preview.spec.ts`

## Phase 7: User Story 5 - Adapting (P3)

- [x] T018 [US5] `docs/configuration.md`, compared with the stylesheets by a unit test

## Phase 8: Publishing

- [x] T019 The npm package with the example for Express in `tests/node/`
- [x] T020 README, documents, pictures and licences
- [x] T021 CI, release workflow, Dependabot and Dev Container
- [x] T022 Swagger UI 5.0 to 5.36, Python 3.10 to 3.15 and Node.js 20 to 26 in CI
- [x] T023 The first version on PyPI and npm

## Phase 9: Review of the tests

- [x] T024 [US2] What a visitor can see and read, in `tests/e2e/reading.ts` and `tests/e2e/reading.js`
- [x] T025 The jobs of CI with act, in `.devcontainer/`, `.actrc` and `scripts/act.sh`
