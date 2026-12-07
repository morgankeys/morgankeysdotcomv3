# Experiments

An experiment is a page that is never meant to ship: components placed side by
side to compare them, a layout tried three ways, a spike to answer a question.
It is different from draft content, which is real content on its way to
visitors (see [`draft-content.md`](draft-content.md)).

Read this before making a scratch or comparison page, or when a pull request
fails the draft check for experiments.

## Where they go

Put each experiment in `Code/src/experiments/`:

- `Code/src/experiments/<name>.astro` is served at `/experiments/<name>/`.
  Use a short, hyphenated name that says what it compares, such as
  `card-density.astro`.
- An experiment's own parts go in a subfolder named after it
  (`Code/src/experiments/card-density/`). Subfolders are not routed.
- Wrap the page in `BaseLayout` so it gets the site's styles and the
  environment badge.
- Import real components freely. Nothing outside `src/experiments/` may import
  from it: the draft check flags that.

Never put an experiment in `src/pages/`. Astro builds every file there, in
every environment, so it would ship. Never put one under `/dev/` either: that
path belongs to Storybook.

## Where they show

`astro.config.mjs` (`experimentRoutes`) injects a route for each experiment
on the dev server and on Vercel previews of feature branches, so a pull
request's preview can show one to a reviewer. Staging, production, local
builds, and CI builds leave them out. The page guard fails any build other
than a feature preview that emits a page under `/experiments/`, and the
sitemap leaves them out.

Mention the experiment's path in the pull request so a reviewer can find it on
the preview.

## Clean up before merging

Experiments never merge. A pull request into `staging` or `main` fails the
draft check while `src/experiments/` holds anything but its README, or while
any file outside it imports from it.

Before the branch merges:

- **Promote** what is worth keeping: move the winning variant into a real
  component in `src/components/` with a story beside it, and use it where it
  belongs.
- **Delete** the experiment file and its subfolder.
- Run `npm run draft:check -- --base staging` and confirm it lists no
  experiments.

If the experiment needs to outlive the branch, keep it on its own branch that
is never merged, rather than merging it.

Never weaken the check or move an experiment out of `src/experiments/` to get
past it.
