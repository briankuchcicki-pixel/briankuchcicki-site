import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import sitemap from '@astrojs/sitemap';
import { site } from './src/site.js';

// Pages are static; only /api/inquiry runs on the server (it sends inquiry emails).
export default defineConfig({
  site: site.url,
  adapter: vercel(),
  integrations: [sitemap({ filter: (page) => !page.includes('/thanks') })],
});
