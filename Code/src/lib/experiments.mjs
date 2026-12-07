// @ts-check
/**
 * experiments.mjs
 *
 * Experiments are throwaway pages: components side by side, a layout tried
 * three ways, a spike. They are never meant to ship.
 *
 * Each `.astro` file directly in src/experiments/ is served at
 * `/experiments/<name>/`, on the dev server and on feature-branch previews
 * only. astro.config.mjs injects those routes; nothing in src/pages/ points
 * at them, so staging, production, and local builds never build them.
 * Subfolders of src/experiments/ hold an experiment's own parts and are not
 * routed.
 *
 * The draft check (scripts/draft-check.mjs) fails a pull request into
 * `staging` or `main` while src/experiments/ holds anything but its README:
 * an experiment is deleted, or promoted into real components, before the
 * branch merges. See Agents/context/experiments.md.
 *
 * Plain .mjs so astro.config.mjs and the draft check can import it.
 */
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** Relative to Code/. */
export const EXPERIMENTS_DIR = "src/experiments";

/** Files src/experiments/ may keep when it holds no experiments. */
export const EXPERIMENTS_KEEP = ["README.md"];

/**
 * The routed experiments under `root` (Code/), sorted by name.
 *
 * @param {string} root absolute path to Code/
 * @returns {{ name: string, pattern: string, entrypoint: string }[]}
 */
export function listExperiments(root) {
  const dir = join(root, EXPERIMENTS_DIR);
  if (!existsSync(dir)) return [];

  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".astro"))
    .map((entry) => {
      const name = entry.name.slice(0, -".astro".length);
      return {
        name,
        pattern: `/experiments/${name}`,
        entrypoint: join(dir, entry.name),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
