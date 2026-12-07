#!/usr/bin/env bash
# Checks that LOCAL_PDF matches the newest PDF in SOURCE_REPO's SOURCE_DIR on
# main. "Newest" means last by version sort of the file name, so
# mkeys_resume_2027.pdf beats mkeys_resume_2026.pdf. Files are compared by
# their git blob hash, so nothing is downloaded.
#
# Env: GH_TOKEN (read access to SOURCE_REPO), SOURCE_REPO, SOURCE_DIR,
# LOCAL_PDF, STRICT ("true" makes problems fail the run; otherwise they warn).
set -uo pipefail

summary() { echo "$1" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"; }

problem() {
  summary "$1"
  if [ "$STRICT" = "true" ]; then
    echo "::error::$1"
    exit 1
  fi
  echo "::warning::$1"
  exit 0
}

if [ -z "${GH_TOKEN:-}" ]; then
  problem "RESUME_REPO_TOKEN isn't available, so the resume wasn't checked. See Docs/resume-publishing.md."
fi

if ! listing=$(gh api "repos/$SOURCE_REPO/contents/$SOURCE_DIR?ref=main" \
  --jq '.[] | select(.type == "file" and (.name | endswith(".pdf"))) | "\(.name)\t\(.sha)"'); then
  problem "Couldn't list $SOURCE_DIR in $SOURCE_REPO. RESUME_REPO_TOKEN may have expired or lost access."
fi

newest=$(printf '%s\n' "$listing" | sed '/^$/d' | sort -t $'\t' -k1,1V | tail -n 1)
if [ -z "$newest" ]; then
  problem "No PDF found in $SOURCE_DIR in $SOURCE_REPO."
fi
name=${newest%%$'\t'*}
remote_sha=${newest##*$'\t'}
local_sha=$(git hash-object --no-filters "$LOCAL_PDF")

if [ "$local_sha" = "$remote_sha" ]; then
  echo "$LOCAL_PDF matches $name."
  summary "Resume is up to date with \`$name\`."
  exit 0
fi

problem "$LOCAL_PDF is out of date. Copy $SOURCE_DIR/$name from $SOURCE_REPO over it (see Docs/resume-publishing.md)."
