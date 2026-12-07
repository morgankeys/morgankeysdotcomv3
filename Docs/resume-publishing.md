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
