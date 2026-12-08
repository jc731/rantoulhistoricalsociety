import { defineConfig, passthroughImageService } from 'astro/config';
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

  site: 'https://www.rantoulhistoricalsociety.org',

  // Astro 7 changed the default to 'jsx' whitespace handling, which drops the
  // space between inline elements on a line break (e.g. "you —give us a call" on
  // /visit). Keep the pre-7 behavior.
  compressHTML: true,

  image: {
    service: passthroughImageService(),
  },
});
