#!/usr/bin/env node
/**
 * draft-check.mjs
 *
 * Lists draft content and experiments in Code/src and grades them by where
 * the pull request is going.
 *
 * Draft content (Agents/context/draft-content.md):
 *   --base main      error: drafts must be finished or removed before they
 *                    reach production. Exits 1.
 *   --base staging   warning: allowed, but it is clean-up to do before the
 *                    next promotion to main.
 *
 * Experiments (Agents/context/experiments.md):
 *   --base main or --base staging
 *                    error: experiments never merge. Delete them, or promote
 *                    what is worth keeping into real components, first.
 *                    Exits 1.
 *
 * With any other base, or none, everything is reported and it exits 0.
 *
 * Draft content is:
 *   - any file in a `drafts/` folder under src/
 *   - any use of <DraftNote> or <DraftContent>
 *   - any import of the placeholder images, outside Storybook
 *
 * Experiments are:
 *   - any file in src/experiments/ but its README
 *   - any import from src/experiments/ by a file outside it
 *
 * Story files (`*.stories.ts`, `src/components/story-samples.ts`) are not
 * counted as drafts. They only render inside Storybook, which only the dev
 * server runs. A page that imported one would still be counted.
 *
 * Usage: node scripts/draft-check.mjs [--base <branch>]
 */
import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { EXPERIMENTS_DIR, EXPERIMENTS_KEEP } from "../src/lib/experiments.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const srcDir = join(root, "src");

const baseIndex = process.argv.indexOf("--base");
const base = baseIndex === -1 ? "" : (process.argv[baseIndex + 1] ?? "");

const SOURCE_EXTENSIONS = [".astro", ".vue", ".ts", ".js", ".mjs"];
const PLACEHOLDER_IMPORT = /assets\/placeholder(-raster)?\.(jpg|svg)["']/;
const EXPERIMENT_IMPORT =
  /from\s+["'][^"']*\/experiments\/|import\(\s*["'][^"']*\/experiments\//;
const DRAFT_COMPONENTS = [
  "src/components/case-study/DraftNote.astro",
  "src/components/case-study/DraftContent.astro",
];

/** @param {string} dir @returns {AsyncGenerator<string>} */
async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

/** @type {string[]} */
const drafts = [];
/** @type {string[]} */
const experiments = [];

for await (const file of walk(srcDir)) {
  const rel = relative(root, file).split(sep).join("/");

  if (rel.startsWith(`${EXPERIMENTS_DIR}/`)) {
    const inner = rel.slice(EXPERIMENTS_DIR.length + 1);
    if (!EXPERIMENTS_KEEP.includes(inner)) {
      experiments.push(`${rel}: experiment`);
    }
    continue;
  }

  if (!SOURCE_EXTENSIONS.some((ext) => file.endsWith(ext))) continue;

  const text = await readFile(file, "utf8");
  if (EXPERIMENT_IMPORT.test(text)) {
    experiments.push(`${rel}: imports from ${EXPERIMENTS_DIR}/`);
  }

  if (rel.endsWith(".stories.ts")) continue;
  if (rel === "src/components/story-samples.ts") continue;
  if (DRAFT_COMPONENTS.includes(rel)) continue;

  if (rel.split("/").includes("drafts")) {
    drafts.push(`${rel}: draft file`);
    continue;
  }

  if (text.includes("<DraftNote")) {
    drafts.push(`${rel}: uses <DraftNote>`);
  }
  if (text.includes("<DraftContent")) {
    drafts.push(`${rel}: uses <DraftContent>`);
  }
  if (PLACEHOLDER_IMPORT.test(text)) {
    drafts.push(`${rel}: imports a placeholder image`);
  }
}

const inCi = Boolean(process.env.GITHUB_ACTIONS);
const protectedBase = base === "main" || base === "staging";
let failed = false;

/** @param {string[]} lines */
const list = (lines) => lines.map((line) => `  - ${line}`).join("\n");

/**
 * @param {"error" | "warning"} level
 * @param {string} title
 * @param {string} message
 * @param {string[]} lines
 */
function report(level, title, message, lines) {
  const log = level === "error" ? console.error : console.warn;
  log(`${message}\n${list(lines)}`);
  if (inCi) console.log(`::${level} title=${title}::${message}`);
}

if (experiments.length > 0) {
  if (protectedBase) {
    report(
      "error",
      "Experiments",
      `Experiments cannot merge into ${base}. Delete them, or promote what is ` +
        "worth keeping into real components, before this branch merges " +
        "(Agents/context/experiments.md).",
      experiments,
    );
    failed = true;
  } else {
    console.log(
      `Experiments (clean up before merging into staging):\n${list(experiments)}`,
    );
  }
}

if (drafts.length > 0) {
  if (base === "main") {
    report(
      "error",
      "Draft content",
      "Draft content cannot merge into main. Finish or remove it on staging " +
        "first (Agents/context/draft-content.md).",
      drafts,
    );
    failed = true;
  } else if (base === "staging") {
    report(
      "warning",
      "Draft content",
      "Draft content is merging into staging. It stays hidden there, but must " +
        "be finished or removed before staging is promoted to main " +
        "(Agents/context/draft-content.md).",
      drafts,
    );
  } else {
    console.log(
      `Draft content (allowed on feature branches):\n${list(drafts)}`,
    );
  }
}

if (drafts.length === 0 && experiments.length === 0) {
  console.log("No draft content or experiments.");
}

process.exit(failed ? 1 : 0);
