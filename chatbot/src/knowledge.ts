/**
 * Чатботын мэдлэг — сайтын өгөгдлөөс (src/content, src/data) шууд уншина.
 * Сайт дээр засвал чатбот дараагийн deploy-оор автоматаар шинэчлэгдэнэ.
 * Энд бичигдсэнээс өөр тоо, үзүүлэлтийг чатбот хэлэхгүй (prompt.ts).
 */
import { compareProducts, compareRows } from '../../src/data/compare';
import { problems } from '../../src/data/problems';
import { site } from '../../src/data/site';
import comfort from '../../src/content/products/eco-comfort-plus.json';
import ew8 from '../../src/content/products/av-ew8.json';
import ew15 from '../../src/content/products/av-ew15.json';
import holtop from '../../src/content/products/holtop-wall-erv.json';
import ecoPair12 from '../../src/content/products/eco-pair-1-2.json';
import ecoLink from '../../src/content/products/eco-link.json';
import ecoPair from '../../src/content/products/eco-pair.json';
import { prices, business } from './business';

type AnyProduct = {
  name: string;
  description: string;
  card: { model: string; tagline: string };
  hero: { lead: string[]; stats: { value: string; label: string }[] };
  sections: Array<Record<string, unknown>>;
  specs: { columns: string[]; rows: string[][]; note?: string };
  certificates?: Array<{ mark: string; scheme: string; number: string; issued: string; lab: string; checks: { title: string }[] }>;
};

const products: [string, AnyProduct][] = [
  ['eco-comfort-plus', comfort as AnyProduct],
  ['av-ew8', ew8 as AnyProduct],
  ['av-ew15', ew15 as AnyProduct],
  ['holtop-wall-erv', holtop as AnyProduct],
  ['eco-pair-1-2', ecoPair12 as AnyProduct],
  ['eco-link', ecoLink as AnyProduct],
  ['eco-pair', ecoPair as AnyProduct],
];

function faqOf(p: AnyProduct): string[] {
  return p.sections
    .filter((s) => s.type === 'faq')
    .flatMap((s) => (s.items as { q: string; a: string }[]).map((it) => `  - А: ${it.q}\n    Х: ${it.a}`));
}

function productBlock([slug, p]: [string, AnyProduct]): string {
  const price = prices[slug];
  const lines = [
    `### ${p.name} (${p.card.model})`,
    `Сайт: ${business.siteUrl}/${slug}/`,
    `Үнэ: ${price ? price : 'үнийн санал мэргэжилтнээс (сайтад үнэ бичигдээгүй)'}`,
    `Товч: ${p.card.tagline}. ${p.hero.lead.join(' ')}`,
    `Гол тоо: ${p.hero.stats.map((s) => `${s.value} ${s.label}`).join('; ')}`,
    `Техникийн үзүүлэлт (${p.specs.columns.join(' / ')}):`,
    ...p.specs.rows.map((r) => `  - ${r[0]}: ${r.slice(1).join(' / ')}`),
  ];
  const faq = faqOf(p);
  if (faq.length) lines.push('Түгээмэл асуулт:', ...faq);
  for (const c of p.certificates ?? []) {
    lines.push(`Гэрчилгээ: ${c.mark} — ${c.scheme}, №${c.number}, ${c.issued}, ${c.lab}. Шалгасан: ${c.checks.map((k) => k.title).join(', ')}.`);
  }
  return lines.join('\n');
}

const compareText = [
  '## Гол 3 төхөөрөмжийн харьцуулалт',
  ...compareProducts.map((p) => `- ${p.name} (${p.kind}) — хэнд: ${p.bestFor} Давуу тал: ${p.why.join('; ')}.`),
  '',
  ...compareRows.map((r) => `- ${r.label}: ${compareProducts.map((p) => `${p.name} — ${r.values[p.slug]}`).join(' | ')}`),
].join('\n');

const problemText = [
  '## Асуудлаар нь төхөөрөмж сонгох',
  ...problems.map((pr) => {
    const picks = pr.picks.map((k) => `${compareProducts.find((c) => c.slug === k.slug)?.name ?? k.slug} (${k.level === 'best' ? 'хамгийн тохиромжтой' : 'бас тохирно'}: ${k.why})`);
    return `- ${pr.title}. Хэрэгтэй: ${pr.need} → ${picks.join('; ')}`;
  }),
].join('\n');

export const knowledge = [
  `# ${site.name} (${business.legalName})`,
  site.description,
  `Уриа: ${site.slogan}`,
  `Утас: ${site.phone}. Хот: ${site.city}. Сайт: ${business.siteUrl}`,
  '',
  '## Компанийн нөхцөл',
  ...business.facts.map((f) => `- ${f}`),
  '',
  compareText,
  '',
  problemText,
  '',
  '## Бүтээгдэхүүн тус бүр',
  ...products.map(productBlock),
].join('\n');
