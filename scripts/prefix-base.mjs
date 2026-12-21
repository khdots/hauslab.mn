// Сайт дэд замд (жишээ нь khdots.github.io/tactac.mn/) байрлах үед dist/ доторх
// "/assets/…", "/compare/" гэх мэт үндсэн замуудыг "/tactac.mn/assets/…" болгоно.
// BASE_PATH хоосон бол (өөрийн домэйн дээр) юу ч хийхгүй.
// Ашиглах: BASE_PATH=/tactac.mn node scripts/prefix-base.mjs
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const base = (process.env.BASE_PATH || '').replace(/\/+$/, '');
if (!base) process.exit(0);

const dist = new URL('../dist/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const esc = base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// "/x" эхэлсэн боловч "//" (протоколгүй URL) эсвэл аль хэдийн base-тэй биш
const notDone = `(?!/|${esc.slice(1)}/)`;

const rules = [
  // href="/…", src="/…", poster, action, content (og:image)
  [new RegExp(`(\\s(?:href|src|poster|action|content)=["'])/${notDone}`, 'g'), `$1${base}/`],
  // srcset-ийн бүх хэсэг
  [/(\ssrcset=["'])([^"']*)/g, (_, a, list) => a + list.replace(new RegExp(`(^|,\\s*)/${notDone}`, 'g'), `$1${base}/`)],
  // CSS url(/…)
  [new RegExp(`url\\((["']?)/${notDone}`, 'g'), `url($1${base}/`],
];

let files = 0;
async function walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) await walk(p);
    else if (/\.(html|css)$/.test(e.name)) {
      const src = await readFile(p, 'utf8');
      let out = src;
      for (const [re, to] of rules) out = out.replace(re, to);
      if (out !== src) { await writeFile(p, out); files++; }
    }
  }
}
await walk(dist);
console.log(`prefix-base: ${base} → ${files} файл`);
