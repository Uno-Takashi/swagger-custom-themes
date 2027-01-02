"""Turns "Unreleased" in the changelog into the next version. The workflow "Release" runs it.

`python scripts/release.py minor NOTES.md` writes the version and the date of today into `package.json` and the
changelog, its major version into `docs/node.md`, and the notes for GitHub into `NOTES.md`. It prints the version.
"""

import argparse
import re
import time
from collections.abc import Iterable, Iterator
from pathlib import Path

ROOT = Path(__file__).parents[1]
CHANGELOG = ROOT / "CHANGELOG.md"
PACKAGE = ROOT / "package.json"
NODE = ROOT / "docs" / "node.md"
VERSION = re.compile(r'^( *"version": )"(\d+)\.(\d+)\.(\d+)"', re.MULTILINE)
NOTES = """{entry}

```bash
npm install {name}   # or
pip install {name}
```

The stylesheets are below, too, for pages without a package manager.

[Preview]({Preview}) · [Documentation]({Source}/tree/v{version}/docs)
"""


def with_code(lines: Iterable[str]) -> Iterator[tuple[str, bool]]:
    """Each line, and whether it belongs to a block of code."""
    opened = ""
    for line in lines:
        fence = re.match(r"\s*(`{3,}|~{3,})", line)
        yield line, bool(opened or fence)
        if not opened:
            opened = fence[1] if fence else ""
        elif fence and fence[1].startswith(opened) and line.strip() == fence[1]:
            opened = ""


def next_version(current: Iterable[str], bump: str) -> str:
    major, minor, patch = map(int, current)
    return {
        "major": f"{major + 1}.0.0",
        "minor": f"{major}.{minor + 1}.0",
        "patch": f"{major}.{minor}.{patch + 1}",
    }[bump]


def unreleased(lines: list[str], version: str) -> tuple[int, int]:
    """Where the entry for the next version starts, with its heading, and where it ends."""
    headings = [
        index for index, (line, is_code) in enumerate(with_code(lines)) if line.startswith("## ") and not is_code
    ]
    titles = [lines[index][3:].strip() for index in headings]
    if titles[:1] != ["Unreleased"] or titles.count("Unreleased") > 1:
        raise SystemExit("CHANGELOG.md has no '## Unreleased' as its first version, or more than one.")
    if any(title.partition(" ")[0] == version for title in titles[1:]):
        raise SystemExit(f"CHANGELOG.md has {version} already.")
    start, end = [*headings, len(lines)][:2]
    if not re.sub(r"<!--.*?-->|^#.*?$", "", "\n".join(lines[start:end]), flags=re.DOTALL | re.MULTILINE).strip():
        raise SystemExit("CHANGELOG.md has no changes under '## Unreleased'.")
    return start, end


def unwrap(lines: list[str]) -> str:
    """One line for each paragraph and list item."""
    begins = re.compile(r"\s*([-*+] |\d+[.)] |#+ |[>|<]|$)")
    result: list[str] = []
    is_open = False
    for line, is_code in with_code(lines):
        if is_open and not is_code and not begins.match(line):
            result[-1] += f" {line.strip()}"
        else:
            result.append(line)
        is_open = not is_code and not re.match(r"\s*(#+ |[|<]|$)", line)
    return "\n".join(result).strip()


def project() -> dict[str, str]:
    """The name and the addresses in `pyproject.toml`."""
    text = (ROOT / "pyproject.toml").read_text(encoding="utf-8")
    return dict(re.findall(r'^(name|Preview|Source) = "(.+)"$', text, re.MULTILINE))


def release(bump: str, notes: Path) -> str:
    package = PACKAGE.read_text(encoding="utf-8")
    current = VERSION.search(package)
    if not current:
        raise SystemExit("package.json has no version such as 1.2.3.")
    version = next_version(current.groups()[1:], bump)
    lines = CHANGELOG.read_text(encoding="utf-8").split("\n")
    start, end = unreleased(lines, version)

    text = NOTES.format(entry=unwrap(lines[start + 1 : end]), version=version, **project())
    lines[start] = f"## {version} ({time.strftime('%Y-%m-%d', time.gmtime())})"
    PACKAGE.write_text(VERSION.sub(rf'\g<1>"{version}"', package, count=1), encoding="utf-8")
    major = version.partition(".")[0]
    guide = re.sub(r"(swagger-custom-themes@)\d+", rf"\g<1>{major}", NODE.read_text(encoding="utf-8"))
    NODE.write_text(guide, encoding="utf-8")
    CHANGELOG.write_text("\n".join(lines), encoding="utf-8")
    notes.write_text(text, encoding="utf-8")
    return version


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__.partition("\n")[0])
    parser.add_argument("bump", choices=["patch", "minor", "major"])
    parser.add_argument("notes", type=Path)
    options = parser.parse_args()
    print(release(options.bump, options.notes))
