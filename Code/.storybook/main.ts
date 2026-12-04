import { vue } from "@storybook-astro/framework/integrations";
import type { StorybookConfig } from "@storybook-astro/framework";

/**
 * Storybook for the UI catalog. Dev mode only: served at /dev/ on the Astro
 * dev server (proxied). No deploy builds it.
 */
const config: StorybookConfig = {
  stories: ["../src/**/*.stories.ts"],
  framework: {
    name: "@storybook-astro/framework",
    options: {
      integrations: [vue()],
    },
  },
  core: {
    disableTelemetry: true,
  },
  async viteFinal(viteConfig) {
    const { mergeConfig } = await import("vite");

    return mergeConfig(viteConfig, {
      base: "/dev/",
      // Astro's dev server optimizes dependencies into the default Vite cache.
      // Sharing it makes Storybook serve a hash Vite has already replaced, so
      // the preview never finishes loading.
      cacheDir: "node_modules/.vite-storybook",
      server: {
        allowedHosts: true,
      },
      resolve: {
        alias: {
          // Vue stories render with inline templates, which the runtime-only
          // build cannot compile.
          vue: "vue/dist/vue.esm-bundler.js",
        },
      },
      // Draft notes and other includeDraftContent UI should be visible in the
      // catalog, which only runs locally.
      define: {
        "import.meta.env.FEATURE_PREVIEW": "true",
      },
    });
  },
};

export default config;
