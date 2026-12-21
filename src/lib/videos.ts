/**
 * data/product-videos.xlsx-ээс бүтээгдэхүүний бичлэгүүдийг build хийх үед уншина.
 * (ASP.NET-ийн wwwroot-оос уншдагтай адил санаа — гэхдээ хуудас үүсгэх үед нэг удаа уншиж, HTML-д шууд оруулна.)
 */
import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';

export type Video = {
  title: string;
  note: string;
  url: string;
  kind: 'youtube' | 'facebook' | 'file' | 'link';
  /** YouTube-ийн id */
  id?: string;
};

const FILE = path.join(process.cwd(), 'data', 'product-videos.xlsx');
let cache: Promise<Map<string, Video[]>> | null = null;

function youtubeId(u: URL): string | undefined {
  if (u.hostname === 'youtu.be') return u.pathname.slice(1).split('/')[0] || undefined;
  if (u.hostname.endsWith('youtube.com') || u.hostname.endsWith('youtube-nocookie.com')) {
    if (u.searchParams.get('v')) return u.searchParams.get('v')!;
    const m = u.pathname.match(/^\/(shorts|embed|live)\/([\w-]{6,})/);
    if (m) return m[2];
  }
  return undefined;
}

export function classify(raw: string): Pick<Video, 'kind' | 'id' | 'url'> | null {
  const s = raw.trim();
  if (!s) return null;
  if (s.startsWith('/')) return { kind: /\.(mp4|webm)$/i.test(s) ? 'file' : 'link', url: s };
  let u: URL;
  try { u = new URL(s); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const id = youtubeId(u);
  if (id && /^[\w-]{6,20}$/.test(id)) return { kind: 'youtube', id, url: s };
  if (/(^|\.)facebook\.com$|(^|\.)fb\.watch$/.test(u.hostname)) return { kind: 'facebook', url: s };
  if (/\.(mp4|webm)$/i.test(u.pathname)) return { kind: 'file', url: s };
  return { kind: 'link', url: s };
}

async function load(): Promise<Map<string, Video[]>> {
  const map = new Map<string, Video[]>();
  if (!fs.existsSync(FILE)) return map;
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(FILE);
  const ws = wb.getWorksheet('Бичлэг') ?? wb.worksheets[0];
  const rows: (Video & { slug: string; order: number })[] = [];
  ws?.eachRow((row, n) => {
    if (n === 1) return;
    const v = (i: number) => {
      const c = row.getCell(i).value as unknown;
      if (c && typeof c === 'object') return String((c as { text?: string; hyperlink?: string }).text ?? (c as { hyperlink?: string }).hyperlink ?? '');
      return c == null ? '' : String(c);
    };
    const slug = v(1).trim();
    const show = v(6).trim().toLowerCase();
    if (!slug || show === 'үгүй' || show === 'no') return;
    const c = classify(v(4));
    if (!c) return;
    rows.push({ slug, title: v(3).trim(), note: v(5).trim(), order: Number(v(7)) || 99, ...c });
  });
  rows.sort((a, b) => a.order - b.order);
  for (const { slug, order: _o, ...video } of rows) {
    if (!map.has(slug)) map.set(slug, []);
    map.get(slug)!.push(video);
  }
  return map;
}

export async function videosFor(slug: string): Promise<Video[]> {
  cache ??= load();
  return (await cache).get(slug) ?? [];
}
