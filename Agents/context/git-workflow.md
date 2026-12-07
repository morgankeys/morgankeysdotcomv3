# Git workflow

How a track of work becomes commits and a pull request. Read this before creating a branch or committing.

Each track stays recognizable in its branch, its commits, and its pull request. Stay on the current branch when this chat belongs to that track. When the checkout has another conversation's changes, or this chat is a different track, ask before mixing them.

## Creating a branch

- This chat continues the branch already checked out: stay on it.
- `HEAD` is `main` or `staging`: create a feature branch from `staging` before committing. Uncommitted work from this chat comes along with `git switch -c`. This holds even when a session or tool is set up to work on `staging` directly.
- Another conversation's changes are in the checkout, or this chat is a different track: ask first. Separate with a new branch, separate commits, or by leaving the other work untouched.

Read-only chats do not need a branch. Never commit or push to `main` or `staging` directly.

### Base branch: always `staging`

Always branch from an up-to-date `staging`, and always open the pull request into `staging`. This repo deploys through `staging` first, then `main` (see [`Docs/deployment.md`](../../Docs/deployment.md)). Only the `staging` → `main` promotion pull request targets `main`; feature work never branches from or merges into `main` directly.

```bash
git fetch origin
git switch staging && git pull --ff-only
git switch -c feat/case-study-cards
```

Branch names are `<type>/<slug>`, lowercase and hyphenated.

| Type | For |
| -------- | ----------------------------------------------------- |
| `feat` | New pages, components, or capabilities |
| `fix` | Bug fixes and layout/style corrections |
| `docs` | `Docs/`, `Agents/`, and README changes |
| `chore` | Dependencies, config, tooling, housekeeping |
| `tokens` | Token pipeline changes and Figma export regenerations |

## Commit style

One logical change per commit. A token regeneration and an unrelated component tweak are two commits.

Subject line: imperative mood, 72 characters max, no trailing period. Add a body only when the "why" is not obvious, as a few short bullets.

```
Add brand tone overlays to case study cards

- Overlay color comes from the new brand-tone token set
- Cards fall back to the neutral surface when no tone is set
```

Early history in this repo (for example `deb8c1c` and `424afc1`) has multi-sentence run-on subject lines that summarize an entire session. That is the pattern we are moving away from — do not imitate it.

## How pull requests merge

Pull requests into `staging` are squash-merged, so each one becomes a single commit on `staging` named after the PR title. Write the PR title in the commit subject style above. Separate commits on the branch still help review, but they do not survive the merge.

The `staging` → `main` promotion uses a merge commit and is never squashed. Merging and promoting are a person's job; see [`Docs/github.md`](../../Docs/github.md#merge-methods) for the reasoning and how to fix a diverged `main` and `staging`.

## Push the branch, stop before the pull request

The agent creates the feature branch, commits, and pushes it. The human opens the pull request, or asks for one.

```bash
git push -u origin HEAD
```

Push only the feature branch. Never push to `main` or `staging`, and never force-push them. After rebasing your own feature branch onto `staging`, push it with `git push --force-with-lease`.

Do not run `gh pr create` or open a pull request any other way unless the user asks in that turn. Whenever you do open one, by `/pr` or otherwise, run its resume check first (step 2 of the skill): `Code/public/resume.pdf` must match the newest published resume. Invoking `/pr` is that ask — follow [`Agents/skills/pr/SKILL.md`](../skills/pr/SKILL.md). Without `/pr`, report the branch name and the commits so the user can review or open the pull request.

## Two chats editing at once

Use a worktree when two chats must edit this repo at the same time. One checkout has one branch, so those chats would otherwise overwrite each other's files and the dev server.

```bash
git fetch origin
git worktree add ../morgankeysdotcomv3-<slug> -b <type>/<slug> origin/staging
cd ../morgankeysdotcomv3-<slug>/Code && npm install
npm run dev -- --port 4322
```

`node_modules/` is not shared. The main checkout owns port 4321; the next worktree uses 4322, then 4323.

After the branch is merged:

```bash
git worktree remove ../morgankeysdotcomv3-<slug>
git branch -d <type>/<slug>
```

## Rules of thumb

- Rebase onto `staging`. Do not merge the integration branch into a feature branch.
- A branch cut from another unmerged branch keeps that branch's original commits after it is squash-merged. Rebase only your own commits: `git rebase --onto origin/staging <last commit of the other branch>`.
- Never commit generated output. `Code/dist/` and `node_modules/` are ignored in [`.gitignore`](../../.gitignore). If generated files show up in `git status`, fix the ignore rules.
  Exception: `Docs/Design system/Figma tokens/unpacked/` is tracked on purpose, even though
  every `npm run build` regenerates it, so token diffs are reviewable in pull requests.
