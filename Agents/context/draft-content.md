# Draft content, dev mode, and experiments

Three kinds of not-for-visitors material, each with its own rules:

| Kind              | What it is                                                       | Where it shows                                   | Before merging                                |
| ----------------- | ---------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------- |
| **Draft content** | Real site content not signed off yet                             | Dev server and feature previews, behind a toggle | Warning into `staging`, error into `main`     |
| **Dev mode**      | Tools for building the site: Storybook at `/dev/`, Figma capture | The dev server (`npm run dev`) only              | Nothing to clean up: no deploy has it         |
| **Experiments**   | Throwaway pages never meant to ship, at `/experiments/<name>/`   | Dev server and feature previews                  | Error into `staging` and `main`: delete first |

Experiments have their own guide: [`experiments.md`](experiments.md). The rest
of this file covers draft content and dev mode.

## Draft content

Draft content is real site content that is not ready for visitors:

- a case study still being written (its body in a `drafts/` folder)
- a case study hidden with `draft: true` in its registry entry
- placeholder images
- `DraftNote` open items
- a `DraftContent` block and the published fallback it swaps in
- fictional sample material in a real page: invented companies, metrics,
  quotes, lorem ipsum

Read this before adding any of it, or when a pull request's draft check warns or fails.

### Where it is built

| Build                                    | Branch           | Drafts                   |
| ---------------------------------------- | ---------------- | ------------------------ |
| `npm run dev`                            | any              | Built, behind the toggle |
| Vercel preview                           | a feature branch | Built, behind the toggle |
| Vercel preview, `staging.morgankeys.com` | `staging`        | Not built                |
| Vercel production, `morgankeys.com`      | `main`           | Not built                |
| Local `npm run build`                    | any              | Not built                |

Draft content is built in the `development` and `preview` deploy stages
(`deployStage` in `Code/src/lib/env.ts`, which also drives the environment badge).
`Code/src/lib/deploy-stage.mjs` tells a feature preview from staging at build time,
from Vercel's `VERCEL_ENV` and `VERCEL_GIT_COMMIT_REF` and the site's `PUBLIC_ENV`.
Every condition has to hold, so a missing or unexpected variable makes the build
staging and leaves drafts out. Components read `includeDraftContent` from `env.ts`.

### The drafts toggle

Where drafts are built, the environment badge in the top-right corner holds a
**Drafts** switch. It is on by default. Turn it off to see the page as staging
and production will render it: draft studies, `DraftNote`s, and draft bodies
disappear, and their published fallbacks take their place. The choice is kept
in `localStorage` (key `drafts`) and the page reloads to apply it.

How it works:

- `includeDraftContent` decides at build time whether draft markup is in the
  page at all. Staging and production never contain it, whatever the toggle says.
- In the browser, `DraftsInit.astro` sets `data-drafts="shown"` or `"hidden"`
  on `<html>` before first paint. Global rules in `Code/src/styles/global.css`
  hide `[data-draft-only]` while drafts are hidden, and `[data-published-only]`
  while they are shown.
- `EnvironmentBadge.astro` renders the switch. The carousel skips cards that are
  not displayed, and `case-study-overlay.ts` will not open a hidden draft
  study's overlay, so its `/work/<id>/` route lands on the home page.

Anything new that is draft-only needs `data-draft-only` on its outermost element
(or to sit inside `DraftContent`). Gating on `includeDraftContent` alone keeps it
off staging and production, but the toggle cannot hide it.

### Where it can merge

| Pull request into | Draft content                     | Draft check            |
| ----------------- | --------------------------------- | ---------------------- |
| `staging`         | Allowed, but it is clean-up to do | Warning                |
| `main`            | Not allowed                       | Error, the check fails |

Finish or remove drafts on the feature branch where possible. A draft merged into
`staging` stays out of the build there, but it blocks the next `staging` → `main`
promotion until it is finished or removed.

CI runs the check on every pull request. Run it locally with:

```bash
cd Code
npm run draft:check                    # list draft content and experiments
npm run draft:check -- --base main     # what a PR into main would see
```

It counts files in a `drafts/` folder, `<DraftNote>` and `<DraftContent>` uses,
and placeholder-image imports. It skips Storybook stories and
`src/components/story-samples.ts`, which only render in the catalog.

### The patterns

#### A case study in progress

- Put the long-form body in `Code/src/components/case-studies/drafts/<slug>.astro`.
- In the study's fragment, wrap it in `DraftContent`
  (`Code/src/components/case-study/DraftContent.astro`): the draft body in the
  default slot, and the minimal variant (lead plus a "Case study in progress"
  banner) in the `published` slot. Staging and production build only
  `published`; the drafts toggle switches between the two elsewhere.
- Mark open items with `Code/src/components/case-study/DraftNote.astro`. It
  checks `includeDraftContent` itself, so a note left in shipped markup still
  renders nothing on staging or production.
- Use `Code/src/assets/placeholder-raster.jpg` for images not made yet. Give
  each one its planned final caption, and say in its alt text what the real
  image will show.
- To ship, swap in real images, drop the `DraftNote`s, move the body into the
  fragment, delete the draft file, and remove the `DraftContent` wrapper,
  including any header fields (standfirst, role, highlights) the published
  variant left out. `npm run draft:check` then lists nothing.

The AI Prototyping Kit study went through this whole cycle: drafted in #81,
published in the pull request that followed. The history of
`Code/src/components/case-studies/ai-prototyping-kit.astro` shows both states.

#### A hidden case study

Set `draft: true` on a study's registry entry (`Code/src/lib/case-studies/<slug>.ts`)
to take the whole study off staging and production: no carousel card, no overlay,
and no `/work/<id>/` page or sitemap entry. On the dev server and feature-branch
previews it is built, its card and overlay carry `data-draft-only`, and the
drafts toggle shows or hides them. Remove the flag to publish it again.

This is safe to merge into `main`, so the draft check does not flag it: the study
is gated by `includeDraftContent` (through `isStudyVisible` in the registry), so
nothing of it reaches a production build. A link to the study's route from
elsewhere would 404 on production while it is hidden.

## Dev mode

Dev mode is the dev server (`npm run dev`), `isDevMode` in `Code/src/lib/env.ts`.
Only it has the tools for building the site:

- **Storybook**, the component catalog, proxied at `/dev/`. The environment
  badge links to it. `npm run storybook` also runs it alone on port 6006.
- **The Figma capture button** (`Code/src/scripts/figma-capture.ts`).

No deploy has them, feature previews included, and no static build writes
anything to `/dev/`. Review a component change on the dev server, or in the
pages that use it on the preview.

### The component catalog (Storybook)

- **Add a component to the catalog** by adding `Component.stories.ts` beside
  the component. `npm run lint` runs `scripts/stories-check.mjs`, which fails
  when a file in `src/components/` has no sibling story.
- **Exempt** a file only by adding it, with a reason, to `EXEMPT` in that
  script. Case-study bodies, `HomePage.astro`, `GoogleAnalytics.astro`, and
  `DraftsInit.astro` are the current exemptions.
- **Never add a static page** such as `src/pages/dev/sandbox.astro`. It would
  build in every environment, and the `/dev/` guard fails the build. A page of
  components side by side is an experiment: see [`experiments.md`](experiments.md).
- **Keep sample copy in the story files** (and `src/components/story-samples.ts`).
  Real pages never import them. Placeholder-image imports in those files are
  not draft content; an import from a page still is.

A new dev tool follows the same rule: gate it on `isDevMode` (or
`import.meta.env.DEV` in a client script), never on `includeDraftContent`.

## Enforcement

- **The draft check** (`Code/scripts/draft-check.mjs`) runs in CI on every pull
  request: drafts warn into `staging` and fail into `main`; experiments fail
  into both.
- **The page guard** (`devOnlyPagesGuard` in `Code/astro.config.mjs`) fails any
  build that emits a page under `/dev/`, and any build other than a
  feature-branch preview that emits one under `/experiments/`.
- **The sitemap** leaves out `/dev/` and `/experiments/` pages.

Never remove or weaken these checks. When one fires, fix the content or the
route so it follows the patterns above. Never move a page out of `dev/` or
`experiments/` to get past the guard.

## Why staging is not a preview

- **Staging is public.** `staging.morgankeys.com` is reachable by anyone. Its
  noindex tag keeps it out of search, not away from people.
- **A Vercel build is a production build.** `import.meta.env.DEV` is `false` on
  every Vercel deploy, previews included. That is why previews need the
  branch-based check rather than the dev flag.
- **A folder does not hide a page.** Astro builds every file in `src/pages/`. A
  fictional sample case study once shipped to production and the sitemap this way.
- **The toggle is not a gate.** It only hides markup that is already in the
  page. What keeps drafts off staging and production is that they are never
  built there.

## Checking your work

Simulate each environment locally:

```bash
cd Code
npm run build    # local: no drafts, no dev/ or experiments/ in dist/
VERCEL_ENV=preview VERCEL_GIT_COMMIT_REF=feat/my-change PUBLIC_ENV=staging \
  npm run build  # feature preview: drafts built behind the toggle, experiments built
VERCEL_ENV=preview VERCEL_GIT_COMMIT_REF=staging PUBLIC_ENV=staging \
  npm run build  # staging: no drafts, no experiments
```
