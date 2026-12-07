# Resume

The Resume button on the home page links to `/resume.pdf`. That file is
`Code/public/resume.pdf`, a copy of the PDF published from the markdown-resume
repo. `Code/vercel.json` adds headers so browsers open it inline instead of
downloading it, under the filename `mkeys_resume.pdf`.

The site doesn't fetch anything from markdown-resume, so that repo can be
private. The resume on the site changes only when a new copy is committed here.

## Updating the resume

1. Publish the resume in markdown-resume as usual.
2. Copy the published PDF over `Code/public/resume.pdf`. Keep that filename,
   whatever the published file is called.
3. Commit it on a feature branch, open a pull request into `staging`, then
   promote `staging` to `main` as usual ([`github.md`](github.md)).
4. Check `/resume.pdf` on the preview or the live site.

## Resume check

The **Resume check** workflow (`.github/workflows/resume-check.yml`) compares
`Code/public/resume.pdf` with the newest PDF in markdown-resume's
`Published/Design/` on `main`. "Newest" is the last file name in version
order, so `mkeys_resume_2027.pdf` beats `mkeys_resume_2026.pdf`. It compares
git hashes through the GitHub API, so it works while markdown-resume is
private and downloads nothing.

| When it runs                     | If the copy is outdated               |
| -------------------------------- | ------------------------------------- |
| Pull requests, pushes to staging | A warning on the run; CI still passes |
| Daily, and when run by hand      | The run fails, and GitHub emails you  |

The scheduled run uses the workflow on `main`, so it starts once this
workflow reaches `main`. To run it by hand: **Actions > Resume check > Run
workflow**.

### Setup

The check reads markdown-resume with a token stored in this repo.

1. In GitHub, open **Settings > Developer settings > Personal access tokens >
   Fine-grained tokens > Generate new token**.
2. Repository access: **Only select repositories**, then `markdown-resume`.
3. Repository permissions: **Contents: Read-only**. Leave everything else at
   No access.
4. Set an expiration and note the date to renew it.
5. In this repo, open **Settings > Secrets and variables > Actions** and add a
   repository secret named `RESUME_REPO_TOKEN` with the token as its value.

Until the secret exists, or after the token expires, pull request runs warn
that the check was skipped, and the daily run fails.
