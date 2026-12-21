// @ts-check
import { defineConfig } from 'astro/config';

// Static site: `npm run build` → dist/ (any static host: Cloudflare Pages, Netlify, Vercel…)
export default defineConfig({
  // site: 'https://hauslab.mn', // домэйн тодорхой болмогц идэвхжүүлнэ (og:image, sitemap-д хэрэгтэй)
  // GitHub Pages-ийн дэд зам (жишээ нь /tactac.mn). Өөрийн домэйн дээр хоосон үлдээнэ.
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'ignore',
});
