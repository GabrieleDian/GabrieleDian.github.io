#!/usr/bin/env bash
# Copy the compiled CV into the website and remind you to commit it.
#
#   ./scripts/update-cv.sh                 # uses ../CV/eng/cv.pdf
#   ./scripts/update-cv.sh /path/to/cv.pdf
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
src="${1:-$here/../CV/eng/cv.pdf}"
dst="$here/assets/cv/Gabriele_Dian_CV.pdf"

if [[ ! -f "$src" ]]; then
  echo "No CV found at: $src" >&2
  echo "Build it first (latexmk in the CV repo) or pass the path as an argument." >&2
  exit 1
fi

cp "$src" "$dst"
echo "Updated $dst from $src"
echo "Now: git add assets/cv && git commit -m 'Update CV' && git push"
