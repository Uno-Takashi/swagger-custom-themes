# Versions

The project follows [Semantic Versioning](https://semver.org/) with one number for all themes, on npm and on PyPI. It is not the
number of a library: that one is in the first line of each stylesheet.

What must keep working from one version to the next: the names of the files, the `--sk-*` variables, the functions and the
template tag for Python, and the supported versions of Swagger UI, Python, FastAPI and Django.

| Change                                                                                                 | Number |
| ------------------------------------------------------------------------------------------------------ | ------ |
| A fix, or an update of a library that hardly shows                                                     | patch  |
| Another theme, support for something new, a new major version of a library                             | minor  |
| A theme, a file name, a variable or a function is removed or renamed, support for a version is dropped | major  |
