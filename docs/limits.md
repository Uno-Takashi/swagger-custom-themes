# Limits

What the themes do not do, and what was decided on purpose.

## A stylesheet only

- The markup stays that of Swagger UI. Parts a library draws with extra elements are missing: the floating labels of Beer CSS,
  the menus of the selects of Ant Design, Basecoat and Element Plus. Selects and files are the browser's own.
- What assistive technology hears is that of Swagger UI, too.
- A font a library names (Geist, Roboto, Inter) is used where it is installed; the system's font otherwise.
- The words in code have colours that Swagger UI writes into the page for a dark background. Code is therefore dark in both
  schemes.
- The logo in the bar on top is a picture with white letters, so the bar is dark in both schemes.
- Checkboxes are the real ones. Swagger UI hides them and paints a square, which no library could give its look.
- The background of the page follows the theme if `.swagger-ui` is in it. Swagger UI as a part of a page brings its background
  along: set `body { background: … }` after the theme to keep yours.

## Differences from the libraries

The comparison (`tests/e2e/fidelity.spec.ts`) covers buttons, fields, selects, checkboxes, badges, tables and messages, as far
as a library has them. On purpose, these differ:

| Theme        | Difference                                                                                                                                                                                                                                      |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ant Design   | The main button is a little darker in the light scheme, and darker under the mouse, not lighter. "Cancel", links, and the tags of POST and PUT are darker, or lighter in the dark scheme.                                                       |
| Basecoat     | The red of "Cancel" is darker: Basecoat's is too faint on its own tint. Links in the description have a line.                                                                                                                                   |
| Beer CSS     | The frame of a field belongs to the element around it in Beer CSS. Swagger UI has no such element, so the field has it.                                                                                                                         |
| Bootstrap    | Outline buttons have the colour of the page behind them, and lighter words in the dark scheme, so that they can be read.                                                                                                                        |
| Bulma        | "Cancel" has Bulma's red for words. The arrow of a select is a picture of Bulma's.                                                                                                                                                              |
| daisyUI      | The words on the main button are white in the dark scheme instead of a very light blue. "Cancel" is darker.                                                                                                                                     |
| Element Plus | The main button is darker, and darker still under the mouse, not lighter. In the light scheme, "Cancel", links, tags, messages and the heads of tables have darker words. PATCH has a mix of two of its colours, for it has five kinds of tags. |
| Oat          | The red text of a message is a little darker.                                                                                                                                                                                                   |
| Primer       | Primer CSS 22 has no classes for labels and messages any more. They are written here, with Primer's variables. The main button is darker under the mouse in the dark scheme, not lighter.                                                       |
| Tabler       | The gloss of the main button ends above its words.                                                                                                                                                                                              |

## Contrast

Text has at least 4.5:1 on every tested page, also on links and buttons under the mouse. For that, hints in empty fields
have the quiet text colour of the theme, which is stronger than the hints of Ant Design, Beer CSS, Bulma, daisyUI, Element Plus and Oat. Icons have at
least 3:1, so open padlocks are not dimmed as in Swagger UI.
