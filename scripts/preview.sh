#!/usr/bin/env bash
# Preview the site locally at http://localhost:4000
# Nothing leaves your machine: this serves the site from this working copy,
# including changes you have not committed.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

# gems installed with --user-install are not on PATH by default
if command -v ruby >/dev/null 2>&1; then
  PATH="$(ruby -e 'print Gem.user_dir')/bin:$PATH"
fi

if ! command -v bundle >/dev/null 2>&1; then
  cat >&2 <<'MSG'
Bundler is not installed. One-time setup (Debian/Ubuntu/WSL):

  sudo apt install ruby-full ruby-dev build-essential
  gem install --user-install bundler
  bundle install

Then run this script again.
MSG
  exit 1
fi

exec bundle exec jekyll serve --host 0.0.0.0 --port 4000 "$@"
