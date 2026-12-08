import { defineConfig, passthroughImageService } from 'astro/config';
import tailwind from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// Fully static site: Netlify publishes dist/ as-is (forms, 404.html and headers
// are handled by Netlify itself; see netlify.toml). No adapter needed.
export default defineConfig({
  integrations: [
    sitemap({
      filter: (page) => !page.includes('/thank-you'),
    }),
  ],

  vite: {
    plugins: [tailwind()],
  },

  site: 'https://www.rantoulhistoricalsociety.org',

  image: {
    service: passthroughImageService(),
  },
});
