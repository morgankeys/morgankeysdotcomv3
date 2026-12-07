# Resume

The Resume button on the home page links to `/resume.pdf`. That file is
`Code/public/resume.pdf`, a copy of the PDF published from the markdown-resume
repo. `Code/vercel.json` adds headers so browsers open it inline instead of
downloading it, under the filename `mkeys_resume.pdf`.

The site doesn't fetch anything from markdown-resume, so that repo can be
private. The resume on the site changes only when a new copy is committed here.

## Keeping it current

Agents keep the copy current. Before opening any pull request, the agent runs
`Agents/skills/pr/resume-check.sh --update` (step 2 of
[`Agents/skills/pr/SKILL.md`](../Agents/skills/pr/SKILL.md)). The script
compares `Code/public/resume.pdf` with the newest PDF in markdown-resume's
`Published/Design/` on `main`, where newest means the last file name in
version order, so `mkeys_resume_2027.pdf` beats `mkeys_resume_2026.pdf`. If
the copy is outdated, the script downloads the newest PDF, and the agent
commits it on its own as `Update resume to <file name>`. The pull request's
Resume section says what happened.

The script uses the `gh` CLI's own login, so no token or CI is involved. On
your machine, `gh` reaches markdown-resume with your account even when it's
private. A cloud session needs markdown-resume added to the session first; the
agent does that when the check can't reach it.

To check or update by hand, run from anywhere in this repo:

```bash
bash Agents/skills/pr/resume-check.sh            # check only
bash Agents/skills/pr/resume-check.sh --update   # copy the newest PDF in
```

To ship only a new resume, ask an agent to open a pull request, or run the
script yourself, commit the PDF on a feature branch, and open a pull request
into `staging`. Then promote `staging` to `main` as usual
([`github.md`](github.md)).
