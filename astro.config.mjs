import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import { site } from './src/site.js';

// Pages are static; only /api/inquiry runs on the server (it sends inquiry emails).
export default defineConfig({
  site: site.url,
  adapter: vercel(),
  // Astro's built-in origin check compares against Vercel's internal URL and rejects real visitors,
  // so /api/inquiry checks the Origin header itself against the forwarded host.
  security: { checkOrigin: false },
  integrations: [sitemap({ filter: (page) => !page.includes('/thanks') })],
});
