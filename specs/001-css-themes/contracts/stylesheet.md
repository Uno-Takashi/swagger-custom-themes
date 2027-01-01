# Contract: the stylesheets

- Names: `antd.css`, `basecoat.css`, `beercss.css`, `bootstrap.css`, `bulma.css`, `daisyui.css`, `element-plus.css`, `oat.css`,
  `primer.css`, `tabler.css`; in
  npm as `swagger-custom-themes/<name>.css` and `dist/<name>.css`, in Python as the static file `swagger_custom_themes/<name>.css`.
- It stands after the stylesheet of Swagger UI, in the page or in a `<style>`.
- It is light, and dark while `<html>` has the class `dark-mode`.
- Every rule is for elements in `.swagger-ui`, except for variables on `:root` and the background of a page that has it.
- It refers to no file and no server.
- The variables in `docs/configuration.md` can be set after it.
- The first line has the version of the theme and of the library.
