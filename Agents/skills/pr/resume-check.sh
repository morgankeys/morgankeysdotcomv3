#!/usr/bin/env bash
# Checks that Code/public/resume.pdf matches the newest PDF published in the
# markdown-resume repo, and with --update copies that PDF in when it doesn't.
# See Docs/resume-publishing.md.
#
# "Newest" is the last file name in version order in Published/Design/ on
# main, so mkeys_resume_2027.pdf beats mkeys_resume_2026.pdf. Files are
# compared by git blob hash, so the check itself downloads nothing.
#
# Uses the gh CLI's own login, which needs read access to markdown-resume
# (it may be private). Run from anywhere inside this repo.
#
# Exit codes: 0 up to date (or updated with --update), 1 out of date,
# 2 couldn't check.
set -uo pipefail

SOURCE_REPO=morgankeys/markdown-resume
SOURCE_DIR=Published/Design
root=$(git rev-parse --show-toplevel) || exit 2
LOCAL_PDF="$root/Code/public/resume.pdf"

update=false
[ "${1:-}" = "--update" ] && update=true

if ! listing=$(gh api "repos/$SOURCE_REPO/contents/$SOURCE_DIR?ref=main" \
  --jq '.[] | select(.type == "file" and (.name | endswith(".pdf"))) | "\(.name)\t\(.sha)"'); then
  echo "Couldn't read $SOURCE_DIR in $SOURCE_REPO. Check that gh can reach that repo." >&2
  exit 2
fi

newest=$(printf '%s\n' "$listing" | sed '/^$/d' | sort -t $'\t' -k1,1V | tail -n 1)
if [ -z "$newest" ]; then
  echo "No PDF found in $SOURCE_DIR in $SOURCE_REPO." >&2
  exit 2
fi
name=${newest%%$'\t'*}
remote_sha=${newest##*$'\t'}
local_sha=$(git hash-object --no-filters "$LOCAL_PDF" 2>/dev/null)

if [ "$local_sha" = "$remote_sha" ]; then
  echo "Up to date: Code/public/resume.pdf matches $name."
  exit 0
fi

if [ "$update" = false ]; then
  echo "Out of date: Code/public/resume.pdf doesn't match $name. Run with --update to copy it in."
  exit 1
fi

tmp=$(mktemp)
if ! gh api -H "Accept: application/vnd.github.raw" \
  "repos/$SOURCE_REPO/contents/$SOURCE_DIR/${name// /%20}?ref=main" > "$tmp"; then
  rm -f "$tmp"
  echo "Couldn't download $name from $SOURCE_REPO." >&2
  exit 2
fi
if [ "$(git hash-object --no-filters "$tmp")" != "$remote_sha" ]; then
  rm -f "$tmp"
  echo "Downloaded $name doesn't match its published hash; left Code/public/resume.pdf unchanged." >&2
  exit 2
fi
chmod 644 "$tmp"
mv "$tmp" "$LOCAL_PDF"
echo "Updated: Code/public/resume.pdf is now $name."
