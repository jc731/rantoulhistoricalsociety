import { defineConfig } from 'astro/config';
import tailwind from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Fully static site: Netlify publishes dist/ as-is (forms, 404.html and headers
// are handled by Netlify itself; see netlify.toml). No adapter needed.
export default defineConfig({
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/thank-you') && !page.includes('/offline'),
    }),
  ],

  vite: {
    plugins: [tailwind()],
  },

  // Bare domain: www 301-redirects here, so canonicals, og:url and the sitemap use it too.
  site: 'https://rantoulhistoricalsociety.org',

  // Astro 7 changed the default to 'jsx' whitespace handling, which drops the
  // space between inline elements on a line break (e.g. "you —give us a call" on
  // /visit). Keep the pre-7 behavior.
  compressHTML: true,

  // Every page is a directory (about/index.html), and Netlify 301s /about to /about/.
  // Links must use the slash form; the dev server 404s the other form so a missed link
  // shows up locally, and scripts/check-links.mjs fails the build on one.
  trailingSlash: 'always',

  // Images use the default sharp service: src/images/ originals are resized to
  // each <RegistryImage> widths list and emitted as WebP under /_astro/ at build time.
});
