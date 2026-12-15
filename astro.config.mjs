import { defineConfig } from 'astro/config';
import { site } from './src/site.js';

// Static site: Vercel serves the built `dist/` folder as-is.
export default defineConfig({
  site: site.url,
});
