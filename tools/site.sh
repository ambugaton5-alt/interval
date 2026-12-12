#!/usr/bin/env bash
# Builds the folder Cloudflare Pages serves: every published file of the app, without the dev/ tree,
# the repository's own notes or its tooling. Run from the repository root; output goes to public/.
set -euo pipefail
rm -rf public
mkdir public
for f in * .[!.]*; do
  case "$f" in
    dev|public|tools|README.md|CLAUDE.md|AGENTS.md|Interval.exe|*.zip|.github|.git|.gitignore|.[!.]*) ;;
    *) cp -R "$f" public/ ;;
  esac
done
echo "site: $(find public -type f | wc -l) files, $(du -sh public | cut -f1)"
