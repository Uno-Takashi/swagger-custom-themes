# Contract: a theme's folder

- `theme.mjs` exports the fields of [data-model.md](../data-model.md) as `default`.
- `theme.css` sets all `--sk-*` variables of `docs/configuration.md` that `src/finish.css` has no fallback for. A unit test
  compares the stylesheets with that document.
- The build adds `.swagger-ui` in front of the selectors in `theme.css`. `@dark { … }` holds rules for the dark scheme.
- Every sample is found in the pages of the comparison (`tests/e2e/fidelity.spec.ts`).
- A difference from the library made on purpose is in `differences`, where the comparison covers it, and in `docs/limits.md`.
