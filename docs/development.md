# Development

The [Dev Container](https://containers.dev/) has everything. Without it: Node.js 22.18 or later, pnpm and
[uv](https://docs.astral.sh/uv/).

```bash
pnpm install
pnpm check                                   # types, lint, format, unit tests, build
pnpm exec playwright install --with-deps     # once, for the browser tests
pnpm test:e2e
pnpm test:python                             # the wheel with FastAPI and Django
pnpm test:node                               # the npm package with swagger-ui-express
```

## How a theme is built

`scripts/build.mjs` puts these together, in this order, and writes `dist/<theme>.css`:

1. `src/base.css`: takes Swagger UI's own look off the elements a library will draw. It has no weight, so any rule of the
   library wins.
2. **The library**, grafted: `scripts/graft.mjs` rewrites each selector with the theme's `map`. `.btn-primary:hover` becomes
   `.swagger-ui .btn.execute:hover`; a rule for something the map does not know is dropped.
3. `src/finish.css`: what all themes share and no library has, such as operations, with the `--sk-*` variables.
4. `src/soft-badges.css`, for libraries without badges of their own for the methods.
5. `themes/<name>/theme.css`: the variables of this theme, and the few things written by hand.

Things worth knowing:

- The stylesheet stands after `swagger-ui.css`. Rules get the weight of one id (`:not(#_)`), so they win over it. The weight of
  the library's selectors among each other stays as it was; cascade layers are turned into plain order.
- Every rule stays inside `.swagger-ui`. Of what a library says about the whole page only the variables are taken.
- Dark is `html.dark-mode`. In `src/` and `theme.css`, `@dark { … }` stands for it.

## Tests

| Command                                          | What it does                                                                                                                       |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test`                                      | The rewriting of selectors, and what every stylesheet has to be                                                                    |
| `pnpm test:e2e fidelity`                         | Compares each part with the library, drawn from the library's own markup                                                           |
| `pnpm test:e2e pages`                            | Every state in every theme: each text that Swagger UI shows can be seen and read, icons are drawn, and every window is wide enough |
| `pnpm test:e2e mouse`                            | Links and buttons can be read while the mouse is on them                                                                           |
| `pnpm test:e2e keyboard`                         | Everything the keyboard reaches shows it                                                                                           |
| `THEMES=oat pnpm test:e2e --project=chromium`    | One theme in one browser                                                                                                           |
| `node scripts/sheet.ts oat,bulma dark form,body` | Pictures of states in `artifacts/sheet`, to look at                                                                                |

The jobs of CI run in the Dev Container with [act](https://github.com/nektos/act). Run them before a pull request:

```bash
bash scripts/act.sh                                # all jobs
bash scripts/act.sh -j browser --matrix browser:webkit
```

Many instances of Firefox at once sometimes never finish loading a page. Up to ten were reliable on a
machine with 32 cores.

`pnpm preview` writes the page for GitHub Pages into `build/preview`; open it with any web server. `pnpm pictures` makes the
pictures of the README. Make them in Playwright's container image, so that the fonts are the same everywhere:

```bash
docker run --rm --init --ipc host --user "$(id -u):$(id -g)" -e HOME=/tmp -e FONTCONFIG_FILE="$PWD/tests/fonts.conf" \
    -v "$PWD:$PWD" -w "$PWD" mcr.microsoft.com/playwright:v1.66.1-noble node scripts/pictures.ts
```

## Adding a library

1. Install it as a development dependency, with its exact version.
2. Copy a folder in `themes/`. In `theme.mjs`: where the stylesheet is, how it writes light and dark, and the `map` from its
   classes to `scripts/elements.mjs`. `merge` writes selectors of several elements for the one Swagger UI has.
3. In `theme.css`: the `--sk-*` variables from the library's own.
4. `samples`: the library's markup for each part, from its documentation, for the comparison. A difference made on purpose goes
   into `differences` and into [limits.md](limits.md). `data-frame` marks the element with the frame, if that is not the one
   with the text.
5. Add the name to `KITS` in `python/swagger_custom_themes/__init__.py` and to `pyproject.toml`, the package to
   `scripts/notices.mjs`, and the theme to `README.md` and `CHANGELOG.md`.

## Releasing

Run the workflow _Release_ on `main`. It turns "Unreleased" in the changelog into the next version, builds and tests both
packages, tags the commit, and publishes to PyPI, npm and GitHub. PyPI and npm know the workflow as a trusted publisher
(environments `pypi` and `npm`), so there is no token.

npm accepts a trusted publisher only for a package that exists. For the first version choose the target _PyPI_, and publish the
`.tgz` of the GitHub release by hand: `npm publish swagger-custom-themes-<version>.tgz`.
