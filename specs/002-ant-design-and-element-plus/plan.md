# Implementation Plan: Themes from Ant Design and Element Plus

**Branch**: `002-ant-design-and-element-plus` | **Date**: 2027-01-01 | **Spec**: [spec.md](./spec.md)

## Summary

Two more folders in `themes/`. The build learns one thing: to write selectors of several elements for the one Swagger UI has
(`merge`). The technical context is that of [001-css-themes](../001-css-themes/plan.md).

**New development dependencies**: `antd` and `element-plus` with exact versions; `react` and `react-dom`, which Ant Design needs to
compute its dark values.

## Constitution Check

| Principle                          | How it is kept                                                                     |
| ---------------------------------- | ---------------------------------------------------------------------------------- |
| I. The Library's Own Rules         | The published stylesheets; the dark values from Ant Design's own algorithm         |
| II. One Stylesheet                 | React and Vue take part in the build and the tests only                            |
| III. Proven, Not Claimed           | `fidelity` compares both with their libraries, with the frame and the text apart   |
| IV. Usable by Everyone             | All page tests run for both; the changed colours are in `docs/limits.md`           |
| V. Nothing Shared Is Written Twice | `merge` is in `scripts/graft.mjs`; only Ant Design's dark values are in its folder |

Principle I is amended: a library may be made for a JavaScript framework if the stylesheet it publishes holds its look.

## Project Structure

```text
scripts/graft.mjs              # merge
tests/e2e/fidelity.spec.ts     # data-frame
themes/antd/
├── library.mjs                # the published stylesheet and the dark values
├── theme.mjs
└── theme.css
themes/element-plus/
├── theme.mjs
└── theme.css
```
