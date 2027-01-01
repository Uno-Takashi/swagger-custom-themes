# Research

## Which kits

| Kit          | Used by                                | Stylesheet in its package     | Dark scheme         | Decision          |
| ------------ | -------------------------------------- | ----------------------------- | ------------------- | ----------------- |
| Ant Design   | knife4j (for Vue)                      | `antd/dist/antd.css`          | An algorithm        | Made              |
| Element Plus | The model of swagger-ui-theme-sloop    | `element-plus/dist/index.css` | `dark/css-vars.css` | Made              |
| Layui        | swagger-ui-layer, last changed in 2019 | `layui/dist/css/layui.css`    | Hardly any          | Not made          |
| Material     | Several colour themes                  |                               |                     | There is Beer CSS |

Most other projects have colour schemes (Dracula, Nord ...), which are not UI kits.

## Parts of several elements

**Decision**: `merge`, a list of replacements in the library's selectors before they are mapped.

**Why**: `.el-checkbox__input.is-checked .el-checkbox__inner` asks for an element in another. Swagger UI has one element, whose
state the browser knows: `.el-checkbox__inner:checked`. A map from single classes cannot say that.

**Not taken**: changing the library's stylesheet before the comparison as well. The comparison would then use the changed rules
on both sides.

## The dark values of Ant Design

**Decision**: `antd` with `theme.darkAlgorithm`, drawn once on the server with empty components; only the variables are taken.

**Why**: The published stylesheet holds the light values of the same variables. Those of the algorithm have the same names, so
they take their place in the dark scheme.

**Not taken**: a copy of the values. It would be out of date with the next version.
