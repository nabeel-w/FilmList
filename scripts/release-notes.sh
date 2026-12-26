#!/usr/bin/env bash
# Prints the CHANGELOG.md section for one version. Fails when there is none.
set -euo pipefail
version="${1:?usage: release-notes.sh <version>}"
notes=$(awk -v version="$version" '
  /^## / { if (found) exit; found = ($2 == version); next }
  found
' CHANGELOG.md)
if [[ -z "${notes//[[:space:]]/}" ]]; then
  echo "CHANGELOG.md has no notes for $version" >&2
  exit 1
fi
printf '%s\n' "$notes"
