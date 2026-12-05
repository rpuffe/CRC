#!/usr/bin/env bash
#
# Copy rules Robert has had to correct more than once, checked on the built
# pages so it covers every source (src/data, pages, layouts, components).
#
#   SRC_DIR   directory of built HTML to check   (default: dist)
#
# Fails on:
#   - em dashes (Robert: they make the copy read as AI-generated)
#   - claims the site was built or written by hand (it was built with AI help)
#
set -euo pipefail

SRC_DIR="${SRC_DIR:-dist}"
shopt -s nullglob
html_files=("${SRC_DIR}"/*.html)
[ "${#html_files[@]}" -gt 0 ] || { echo "FAIL: no HTML in ${SRC_DIR}/; run npm run build first" >&2; exit 1; }

status=0

if grep -n -E '—|&mdash;|&#8212;|&#x2014;' "${html_files[@]}"; then
  echo "FAIL: em dash in site copy (above). Rewrite with a comma, colon, parentheses or two sentences; fix the text in src/data/resume.ts or the .astro page." >&2
  status=1
fi

if grep -n -i -E 'built by hand|hand[- ]?(built|made|coded|written|crafted)' "${html_files[@]}"; then
  echo "FAIL: copy claims the site was made by hand (above). It was built with an AI pair programmer; say so instead." >&2
  status=1
fi

[ "${status}" -eq 0 ] && echo "Copy check passed."
exit "${status}"
