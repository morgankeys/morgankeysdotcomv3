// @ts-check
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import vue from "@astrojs/vue";
import sitemap from "@astrojs/sitemap";
import {
  detectBranch,
  isFeaturePreviewBuild,
  isVercelBuild,
} from "./src/lib/deploy-stage.mjs";
import { listExperiments } from "./src/lib/experiments.mjs";
import { startStorybookProxy } from "./scripts/storybook-dev.mjs";

// Static-first portfolio. Output stays inside Code/ (`dist/`) so Vercel can use
// Root Directory = Code and the default Output Directory = dist.

// Per-environment site URL. Vercel sets PUBLIC_SITE_URL per environment scope
// (Production -> https://morgankeys.com, Preview -> https://staging.morgankeys.com)
// so canonical URLs and the generated sitemap never advertise the wrong host.
const site = process.env.PUBLIC_SITE_URL ?? "https://morgankeys.com";

// Where this build runs: a feature-branch preview (drafts built), the host,
// and the branch. They drive draft content and the environment badge; see
// src/lib/deploy-stage.mjs.
const featurePreview = isFeaturePreviewBuild(process.env);
const deployHost = isVercelBuild(process.env) ? "vercel" : "other";
const deployBranch = detectBranch(process.env);

/**
 * Fails a build that emits pages it must not deploy:
 *
 *  - `/dev/`: the Storybook catalog. Dev mode only, served by `astro dev`;
 *    no static build has it. A page in src/pages/dev/ would build everywhere.
 *  - `/experiments/`: throwaway pages from src/experiments/. Only a
 *    feature-branch preview builds them (experimentRoutes below).
 *
 * See Agents/context/draft-content.md and Agents/context/experiments.md.
 *
 * @returns {import("astro").AstroIntegration}
 */
function devOnlyPagesGuard() {
  return {
    name: "dev-only-pages-guard",
    hooks: {
      "astro:build:done": ({ pages }) => {
        const paths = pages.map(({ pathname }) => `/${pathname}`);
        const under = (/** @type {string} */ prefix) =>
          paths.filter((path) => path.startsWith(prefix));

        const dev = under("/dev/");
        if (dev.length > 0) {
          throw new Error(
            `Dev-mode pages were built for deployment: ${dev.join(", ")}. ` +
              "/dev/ is the Storybook catalog, served by the dev server " +
              "only. Add a story beside the component instead of a page. " +
              "See Agents/context/draft-content.md.",
          );
        }

        const experiments = under("/experiments/");
        if (experiments.length > 0 && !featurePreview) {
          throw new Error(
            `Experiments were built for deployment: ${experiments.join(", ")}. ` +
              "Experiments live in src/experiments/ and build on the dev " +
              "server and feature-branch previews only. " +
              "See Agents/context/experiments.md.",
          );
        }
      },
    },
  };
}

/**
 * Serves each `.astro` file directly in src/experiments/ at
 * `/experiments/<name>/`, under `astro dev` and on feature-branch previews.
 * Every other build leaves them out, so an experiment cannot reach staging
 * or production even before the draft check blocks its pull request.
 *
 * @returns {import("astro").AstroIntegration}
 */
function experimentRoutes() {
  return {
    name: "experiment-routes",
    hooks: {
      "astro:config:setup": ({ command, config, injectRoute }) => {
        if (command !== "dev" && !featurePreview) return;
        for (const { pattern, entrypoint } of listExperiments(
          fileURLToPath(config.root),
        )) {
          injectRoute({ pattern, entrypoint, prerender: true });
        }
      },
    },
  };
}

/**
 * Stops the browser caching optimized images under `astro dev`.
 *
 * The dev image endpoint (/_image) names a rendition by source path and size
 * only, and serves it with a one-year cache. Replace an image with another of
 * the same name and size, and the browser keeps showing the old one, most
 * visibly in the zoom overlay. Builds are unaffected: their filenames carry a
 * hash of the image's contents.
 *
 * @returns {import("astro").AstroIntegration}
 */
function devImageNoCache() {
  return {
    name: "dev-image-no-cache",
    hooks: {
      "astro:server:setup": ({ server }) => {
        server.middlewares.use((req, res, next) => {
          if (req.url?.startsWith("/_image")) {
            const setHeader = res.setHeader.bind(res);
            res.setHeader = (name, value) =>
              setHeader(
                name,
                name.toLowerCase() === "cache-control" ? "no-store" : value,
              );
          }
          next();
        });
      },
    },
  };
}

/**
 * Serves Storybook at /dev/ during `astro dev`: dev mode. No static build
 * publishes it, previews included.
 *
 * @returns {import("astro").AstroIntegration}
 */
function storybookDev() {
  /** @type {"dev" | "build" | "preview" | "sync"} */
  let command = "dev";
  /** @type {(() => void) | undefined} */
  let stop;

  return {
    name: "storybook-dev",
    hooks: {
      "astro:config:setup": ({ command: cmd }) => {
        command = cmd;
      },
      "astro:server:setup": async ({ server }) => {
        // Storybook loads this config while it starts. Without this guard it
        // runs the hook again and launches another Storybook.
        if (
          command !== "dev" ||
          process.env.STORYBOOK_DISABLE_DEV_PROXY === "1"
        ) {
          return;
        }
        stop = await startStorybookProxy(server);
      },
      "astro:server:done": () => {
        stop?.();
      },
    },
  };
}

export default defineConfig({
  site,
  output: "static",
  outDir: "dist",
  integrations: [
    vue(),
    // Feature-branch previews build experiments; they never belong in a sitemap.
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        return (
          !pathname.startsWith("/dev/") && !pathname.startsWith("/experiments/")
        );
      },
    }),
    experimentRoutes(),
    devOnlyPagesGuard(),
    storybookDev(),
    devImageNoCache(),
  ],
  vite: {
    define: {
      "import.meta.env.FEATURE_PREVIEW": JSON.stringify(featurePreview),
      "import.meta.env.DEPLOY_HOST": JSON.stringify(deployHost),
      "import.meta.env.DEPLOY_BRANCH": JSON.stringify(deployBranch),
    },
  },
  image: {
    // Use the sharp image service for high-quality responsive images (astro:assets).
    service: { entrypoint: "astro/assets/services/sharp" },
  },
});
