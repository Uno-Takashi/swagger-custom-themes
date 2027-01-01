# Quickstart: checking the feature

Open the Dev Container, or install Node.js 22.18 or later, pnpm, uv and the browsers of Playwright
(`pnpm exec playwright install --with-deps`).

```bash
pnpm install
pnpm check
```

`pnpm check` ends with a stylesheet for each theme in `dist/`.

| Story                     | Check                                                                 |
| ------------------------- | --------------------------------------------------------------------- |
| 1: the look of a library  | `pnpm test:e2e fidelity`                                              |
| 2: readable for everybody | `pnpm test:e2e pages keyboard`                                        |
| 3: Python                 | `pnpm test:python`                                                    |
| 4: the preview            | `pnpm preview && npx serve build/preview`, or `pnpm test:e2e preview` |
| 5: adapting               | Add the example of `docs/configuration.md` to a page                  |

The npm package with Express: `pnpm test:node`.
