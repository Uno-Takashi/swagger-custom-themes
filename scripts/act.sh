#!/usr/bin/env bash
# Runs the jobs of CI in the Dev Container: scripts/act.sh [options of act]
set -euo pipefail
cd "$(dirname "$0")/.."

# Releases of these actions that the storage of act understands
actions=(
  "actions/upload-artifact ea165f8d65b6e75b540449e92b4886f43607fa02" # v4.6.2
  "actions/download-artifact d3f86a106a0bac45b974a628896c90dbdf5c8093" # v4.3.0
)
options=(--network bridge --artifact-server-path "${TMPDIR:-/tmp}/act-artifacts" --concurrent-jobs 1)
for action in "${actions[@]}"; do
  read -r name commit <<<"$action"
  folder="$HOME/.cache/act-actions/$commit"
  if [[ ! -e "$folder/action.yml" ]]; then
    git init --quiet "$folder"
    git -C "$folder" fetch --quiet --depth 1 "https://github.com/$name" "$commit"
    git -C "$folder" checkout --quiet FETCH_HEAD
  fi
  for used in $(grep -rhoE "$name@[0-9a-f]{40}" .github/workflows | sort -u); do
    options+=(--local-repository "$used=$folder")
  done
done

exec act pull_request "${options[@]}" "$@"
