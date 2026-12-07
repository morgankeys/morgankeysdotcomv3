# AGENTS.md

Front door for any AI agent working in this prototyping kit. Read this first, then load
what you need from `Agents/`.

## What this repo is

A prototyping kit. Work is organized into four top-level, peer folders:

| Folder     | Purpose                                                                    |
| ---------- | ------------------------------------------------------------------------- |
| `Code/`    | The entire codebase for the prototype being built.                        |
| `Docs/`    | Human-level documentation and resources.                                  |
| `Export/`  | Built versions of the prototype, staged for manual transfer to a server. |
| `Agents/`  | Instructions, skills, context, and prompts for AI agents (this material). |

You may read and manage **all four** folders, not just `Code/`.

## Where to look

- **Skills** — reusable capabilities: `Agents/skills/`
- **Context** — conventions, architecture, background to load before acting: `Agents/context/`
- **Prompts** — task templates and reusable prompts: `Agents/prompts/`
- **Index** — what's available and when to use it: `Agents/README.md`

## Context loading: on-demand vs always

Load deep context **on demand** to reduce token costs. Use this routing table:

| If your task involves... | Read this first |
| --- | --- |
| Creating a branch, committing, or separating tracks of work | `Agents/context/git-workflow.md` |
| `/pr` — commit, push, and open a pull request | `Agents/skills/pr/SKILL.md` |
| Any work in `Code/` (editing, adding, or debugging code) | `Code/ARCHITECTURE.md` |
| Styling components or writing CSS | `Agents/context/design-system.md` |
| Rounded cards or thumbnails with a scrim, gradient, or border over media | `Agents/context/troubleshooting/rounded-clipping.md` |
| A visual glitch, odd build or tooling behavior, or a bug that resists an obvious fix | `Agents/context/troubleshooting/README.md` |
| Implementing a page or feature from Figma | `Agents/context/design-system.md` |
| Regenerating tokens from a new Figma export | `Agents/skills/design-tokens/SKILL.md` |
| Exporting the design system to another platform (DESIGN.md, Lovable, Replit, Bolt.new, v0, Figma Make), or changing `Code/design-export/` | `Agents/skills/design-system-export/SKILL.md` |
| Understanding token conventions or the opacity transform | `Agents/context/design-tokens.md` |
| Quick commands or getting started | `Code/README.md` |
| Deploying, the development/preview/staging/production stages, or the environment badge | `Docs/deployment.md` |
| The resume PDF at `/resume.pdf`, updating it, or the resume check before a pull request | `Docs/resume-publishing.md` |
| Google Analytics, tracking events, or adding interactive UI that should be measured | `Docs/analytics.md` |
| Repo settings, merge methods, promoting `staging` to `main`, a diverged `main` and `staging`, or branch cleanup | `Docs/github.md` |
| A case study in progress, placeholder images, `DraftNote`s, the drafts toggle, Storybook stories, `/dev/`, dev tools, or a draft-check warning | `Agents/context/draft-content.md` |
| A scratch page, components side by side, a spike, `/experiments/`, or a draft-check error about experiments | `Agents/context/experiments.md` |
| Cloud Agent environment, the dev server already running, or environment setup | `Agents/context/cloud-agent.md` |

When a `.cursor/rules/*.mdc` file auto-attaches because you're editing a relevant file, trust it — it has the just-in-time rules you need.

## Non-negotiable rules

These apply across all tasks. They are phrased as portable principles so they survive file moves and kit reuse.

1. **Never hand-edit generated files.** If a file's header says `GENERATED` or `do not edit by hand`, regenerate it with the documented command instead. (Example: design token CSS is generated from Figma exports via `npm run tokens`.) The one carve-out: where a generated file reserves specific fields for human and agent notes, those fields are meant to be edited and are read back on the next run. (Example: the `Rationale:` lines in the design-system deviations backlog.)
2. **Never weaken lint or validation rules to suppress design-system deviations.** If a linter flags a hardcoded value or missing token, fix the root cause or log the deviation to the project's deviation backlog — do not disable the rule or add an ignore comment. When you log one, write your best guess of why on its rationale line; leave the "needs review" sentinel only when the reason is genuinely unclear.
3. **Component styles must be scoped and token-driven.** Use scoped `<style>` blocks and CSS custom properties only. No inline styles, no hardcoded colors/spacing/radii.
4. **Never simplify or remove the opacity/alpha guard in the token color transform.** The color transform in the token pipeline preserves alpha channels for tokens with `alpha < 1`. If the build-time regression guard fails, fix the transform — do not bypass the check.
5. **Build output is generated, not source.** This site's Astro build writes to `Code/dist/` (gitignored). Regenerate with `npm run build` in `Code/`; never hand-edit it. The kit-level `Export/` folder is for other staged artifacts, not this Astro outDir.
6. **Keep tracks of work organized on pushed feature branches.** Each track stays recognizable in its branch, commits, and pull request. Never commit or push to `main` or `staging` directly. Always branch from `staging`, commit there, and push the feature branch. Open pull requests into `staging`, and only when asked (`/pr` counts — `Agents/skills/pr/SKILL.md`). Detail is in `Agents/context/git-workflow.md`.

7. **Draft content stays off staging and production.** Work-in-progress case studies, placeholder images, `DraftNote`s, and any fictional sample material are built on the dev server and on Vercel previews of feature branches, where the Drafts switch in the environment badge shows or hides them, so a pull request can be reviewed both ways. They are never built for staging or production. Merging draft content into `staging` is a warning to clean up; merging it into `main` is an error. Gate it on `includeDraftContent` and mark it `data-draft-only` (or use `DraftContent`), and never weaken the checks that enforce this. See `Agents/context/draft-content.md`.

8. **Dev tools stay in dev mode.** Storybook at `/dev/`, the Figma capture button, and any new tool for building the site run on the dev server only (`isDevMode`). No deploy has them, feature previews included. See `Agents/context/draft-content.md`.

9. **Experiments never merge.** A page that is not meant to ship (components side by side, a layout tried several ways, a spike) goes in `Code/src/experiments/<name>.astro`, served at `/experiments/<name>/` on the dev server and feature previews, never in `src/pages/`. Delete it, or promote what is worth keeping into real components, before the branch merges: a pull request into `staging` or `main` fails while any remain. See `Agents/context/experiments.md`.

## Operating notes

- Keep `Code/` and `Docs/` in sync when a change spans them. Production HTML lives in
  `Code/dist/` after a build, not in `Export/`.
- When you learn a durable convention, record it in `Agents/context/` so the next agent
  inherits it.
