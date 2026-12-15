# briankuchcicki.com

The website for Brian Kuchcicki's coaching and speaking business. Built with [Astro](https://astro.build) as a static site and hosted on Vercel. Every push to `main` deploys automatically.

## Quick edits

| What | Where |
| --- | --- |
| Contact email, LinkedIn, site URL | `src/site.js` |
| Homepage copy, talks, offers, audiences | `src/pages/index.astro` (lists at the top, sections below) |
| Photos | Put files in `public/images/`, then set the paths in `photos` at the top of `src/pages/index.astro` |
| Client testimonial | Set `testimonial` at the top of `src/pages/index.astro`. The section stays hidden until you do |
| Colors, type, buttons | `src/styles/global.css` (values match the brand design system) |
| Header and footer | `src/components/Header.astro`, `src/components/Footer.astro` |
| Logos and favicon | `public/logos/`, `public/favicon.svg` |
| Social share image | `public/og.png` (1200×630) |

## Run it locally

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # outputs to dist/
```

## Brand

Navy `#0B1D3A`, Spark coral `#FF5B3A` (one spark moment per screen), Volt blue `#2F6BFF` for small AI/tech accents, Paper `#F6F4EF` background. Headlines in Sora, body in DM Sans (both self-hosted via Fontsource).
