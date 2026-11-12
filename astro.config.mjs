// @ts-check
import { defineConfig } from 'astro/config';

// Static site: `npm run build` → dist/ (any static host: Cloudflare Pages, Netlify, Vercel…)
export default defineConfig({
  // site: 'https://tactac.mn', // [батлах] домэйн тодорхой болмогц идэвхжүүлнэ (og:image, sitemap-д хэрэгтэй)
  trailingSlash: 'ignore',
});
