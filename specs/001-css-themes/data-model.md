# Data model

## Theme (`themes/<name>/theme.mjs`)

| Field                      | Meaning                                                                                                                 |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `title`, `package`, `home` | The library, for the documents and the first line of the stylesheet                                                     |
| `library()`                | Its stylesheet as text                                                                                                  |
| `light`, `dark`            | The selectors it writes the schemes with                                                                                |
| `map`                      | From its selectors to one or more elements                                                                              |
| `merge`                    | Its selectors of several elements, written for the one Swagger UI has                                                   |
| `skip`                     | Its selectors that are left out although the map knows them                                                             |
| `softBadges`               | Whether the methods get the shared badges, because it has none that fit                                                 |
| `page`                     | The attributes its own page has in each scheme, for the comparison                                                      |
| `samples`                  | Its markup for each compared part; `data-frame` on the element that has the frame, if that is not the one with the text |
| `differences`              | Properties that differ on purpose, for a part, in one scheme or both, with the value they have; `null`: not compared    |

`theme.css` beside it sets every `--sk-*` variable, in terms of the library's own.

## Element (`scripts/elements.mjs`)

A name and a selector inside `.swagger-ui`. Themes use the names, so that a new class name in Swagger UI is changed in one place.

## State (`tests/pages.ts`)

| Field         | Meaning                                     |
| ------------- | ------------------------------------------- |
| `name`        | Used in the tests and for pictures          |
| `api`         | The document in `tests/api`                 |
| `bar`         | With or without the bar on top              |
| `open`, `act` | The operations to open, and what to do then |
