#!/usr/bin/env bash
# Builds the folder Cloudflare serves using the positive publish allowlist (dev/tools/publish_manifest.mjs).
set -euo pipefail
node dev/tools/publish_manifest.mjs --check
node dev/tools/publish_manifest.mjs --build
echo "site: $(find public -type f | wc -l) files, $(du -sh public | cut -f1)"
