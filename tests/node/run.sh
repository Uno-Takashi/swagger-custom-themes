#!/usr/bin/env bash
# The example of docs/node.md in an empty project: tests/node/run.sh <package.tgz>
set -euo pipefail
package="$(realpath "$1")"
root="$(cd "$(dirname "$0")/../.." && pwd)"
project="$(mktemp -d)"
trap 'rm -rf "$project"' EXIT
cp "$root/tests/node/check.mjs" "$root/docs/node.md" "$project"
cp "$root/tests/api/bookshop.json" "$project/openapi.json"
ls "$root/themes" > "$project/themes.txt"
cd "$project"
npm init --yes > /dev/null
npm install --silent --no-audit --no-fund --ignore-scripts "$package" express swagger-ui-express
node check.mjs
