# Resume publishing

The Resume button on the home page links to `/resume.pdf`. That file is
`Code/public/resume.pdf`, a copy of the PDF published from the
[markdown-resume](https://github.com/morgankeys/markdown-resume) repo.
`Code/vercel.json` adds headers so browsers open it inline instead of
downloading it.

The site used to proxy the PDF straight from `raw.githubusercontent.com`. That
works only while markdown-resume is public, so the site now keeps its own copy,
and markdown-resume can be private.

## How an update reaches the site

1. A new or changed PDF lands in `Published/Design/` on markdown-resume's
   `main`.
2. markdown-resume's **Publish resume to portfolio** workflow picks the newest
   PDF by file name (`mkeys_resume_2027.pdf` beats `mkeys_resume_2026.pdf`)
   and copies it to `Code/public/resume.pdf` here.
3. The workflow opens a pull request from `chore/resume-update` into
   `staging`, titled `Update resume to <file name>`. If one is already open,
   it updates that one instead.
4. Merge that pull request, then promote `staging` to `main` as usual
   ([`github.md`](github.md)). The new resume is live once production
   deploys.

The workflow runs only when a PDF under `Published/Design/` changes, and it
does nothing when the copy here is already up to date. To run it by hand, open
markdown-resume's Actions tab, pick the workflow, and click **Run workflow**.

## Workflow file

The workflow lives in markdown-resume at
`.github/workflows/publish-to-portfolio.yml`. A reference copy is kept here at
[`resume-publishing/publish-to-portfolio.yml`](resume-publishing/publish-to-portfolio.yml).
Keep the two in sync when either changes.

Settings at the top of the file:

| Setting          | Default                         | What it does                       |
| ---------------- | ------------------------------- | ---------------------------------- |
| `PORTFOLIO_REPO` | `morgankeys/morgankeysdotcomv3` | Repo the PDF is copied into        |
| `PORTFOLIO_BASE` | `staging`                       | Branch the pull request targets    |
| `PUBLISHED_DIR`  | `Published/Design`              | Folder searched for the newest PDF |

## One-time setup

The workflow needs a token that can push to this repo and open pull requests.

1. In GitHub, open **Settings > Developer settings > Personal access tokens >
   Fine-grained tokens** and click **Generate new token**.
2. Resource owner: your account. Repository access: **Only select
   repositories**, then `morgankeysdotcomv3`.
3. Repository permissions: **Contents: Read and write** and **Pull requests:
   Read and write**. Leave everything else at No access.
4. Set an expiration you'll remember, and note the date to renew it. When the
   token expires, the workflow fails with an authentication error.
5. In markdown-resume, open **Settings > Secrets and variables > Actions** and
   add a repository secret named `PORTFOLIO_TOKEN` with the token as its value.
6. Add the workflow file to markdown-resume at
   `.github/workflows/publish-to-portfolio.yml` and push it to `main`.
7. Run the workflow once by hand to confirm it works. It reports no changes
   if the PDF here is already current.

Because the pull request is opened with your token rather than the default
Actions token, this repo's CI runs on it like any other pull request.

## Making markdown-resume private

Do this only after the site serves its own copy, that is, once the change that
added `Code/public/resume.pdf` has reached production. Check by opening
`https://<site>/resume.pdf`. After that, changing markdown-resume's visibility
doesn't affect the site.
