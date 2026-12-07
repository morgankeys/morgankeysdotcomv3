# Experiments

Throwaway pages that are never meant to ship: components side by side, a
layout tried three ways, a spike to answer a question.

- Each `.astro` file directly in this folder is served at
  `/experiments/<name>/` on the dev server and on feature-branch Vercel
  previews. Staging, production, and local builds leave them out.
- Put an experiment's own parts in a subfolder named after it. Subfolders are
  not routed.
- Nothing outside this folder may import from it.
- A pull request into `staging` or `main` fails the draft check while this
  folder holds anything but this README. Delete the experiment, or promote
  what is worth keeping into real components, before the branch merges.

Full guidance: [`Agents/context/experiments.md`](../../../Agents/context/experiments.md).
