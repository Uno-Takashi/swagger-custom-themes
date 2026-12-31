# Configuration

## Light and dark

Swagger UI is dark while `<html>` has the class `dark-mode`, and so are the themes. The page with the bar on top
(`StandaloneLayout`) sets it by itself and has a button for it. A page without the bar needs one line, before Swagger UI starts:

```html
<script>
    document.documentElement.classList.toggle(
        "dark-mode",
        matchMedia("(prefers-color-scheme: dark)").matches
    );
</script>
```

The helpers for [FastAPI](fastapi.md) and [Django](django.md) do this for you. For a page that is always dark write the class
into the HTML: `<html class="dark-mode">`.

## Colours, fonts and corners

A theme draws the parts its library has no component for with these variables. Set them in a stylesheet of your own after the
theme:

```css
:root {
    --sk-bar: #7c2d12;
    --sk-radius: 0;
}
html.dark-mode {
    --sk-link: #fdba74;
}
```

| Variable       | What it is for                                                                        |
| -------------- | ------------------------------------------------------------------------------------- |
| `--sk-page`    | The page                                                                              |
| `--sk-surface` | Operations, dialogs                                                                   |
| `--sk-raised`  | Headings inside of an operation, code among words, what the mouse is on               |
| `--sk-text`    | Text                                                                                  |
| `--sk-muted`   | Less important text                                                                   |
| `--sk-border`  | Lines and frames                                                                      |
| `--sk-primary` | The line under the open tab                                                           |
| `--sk-link`    | Links and the types of values                                                         |
| `--sk-focus`   | The frame around what has the keyboard, where it is not `--sk-link`                   |
| `--sk-info`    | The colour of GET, if `--sk-get` is not set                                           |
| `--sk-success` | The colour of POST, if `--sk-post` is not set                                         |
| `--sk-warning` | The colour of PUT, if `--sk-put` is not set                                           |
| `--sk-accent`  | The colour of PATCH, if `--sk-patch` is not set                                       |
| `--sk-danger`  | Mistakes, "required", and the colour of DELETE, if `--sk-delete` is not set           |
| `--sk-get`     | GET                                                                                   |
| `--sk-post`    | POST                                                                                  |
| `--sk-put`     | PUT                                                                                   |
| `--sk-patch`   | PATCH                                                                                 |
| `--sk-delete`  | DELETE                                                                                |
| `--sk-bar`     | The bar on top. The logo in it is white, so it has to be dark                         |
| `--sk-on-bar`  | Text and icons in the bar                                                             |
| `--sk-code`    | The background of code. Its words have colours for a dark background, in both schemes |
| `--sk-radius`  | Corners                                                                               |
| `--sk-size`    | The size of the text                                                                  |
| `--sk-line`    | The height of a line                                                                  |
| `--sk-font`    | The font                                                                              |
| `--sk-mono`    | The font of code                                                                      |

Buttons, fields, messages and tables are those of the library and follow **its** variables, for example `--bs-primary` or
`--bulma-primary-h`. In Bootstrap, Bulma and daisyUI the words GET and POST are badges of the library, so these follow its
variables too.
