import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/*
 * Бүтээгдэхүүн бүр = src/content/products/<slug>.json
 * Файлын нэр → URL (/eco-comfort-plus/). Шинэ бүтээгдэхүүн нэмэхэд зөвхөн JSON нэмнэ:
 * нүүрний .rail карт, «Бусад бүтээгдэхүүн», хуудас өөрөө автоматаар үүснэ.
 * `sections` массивын дараалал = хуудсан дээрх дараалал (DESIGN.md §10 template).
 */

const img = z.object({
  src: z.string(),
  alt: z.string(),
  /** object-position, жишээ нь "50% 30%" */
  position: z.string().optional(),
});

const navAnchor = z.object({ id: z.string(), label: z.string() });

/** Бараан хэсэг: аварга тоо + гарчиг + зураг + шар түлхүүр үгтэй жагсаалт */
const band = z.object({
  type: z.literal('band'),
  giant: z.string(),
  title: z.string(),
  text: z.string(),
  image: img.extend({
    /** "width" = зургийн өргөн %, "height" = өндөр % (босоо зурагт) */
    fit: z.enum(['width', 'height']).default('width'),
    size: z.number().default(82),
  }).optional(),
  list: z.array(z.object({ key: z.string(), text: z.string() })),
  nav: navAnchor.optional(),
});

/** Split section: overline → giant тоо → h2 → текст → chip | дөрвөлжин зураг */
const split = z.object({
  type: z.literal('split'),
  overline: z.string(),
  giant: z.string(),
  title: z.string(),
  text: z.string(),
  chips: z.array(z.string()).default([]),
  image: img.extend({
    size: z.number().default(72),
    dark: z.boolean().default(false),
    motion: z.enum(['float', 'spin']).default('float'),
  }),
  /** зургийг зүүн талд (wrap-reverse) */
  reverse: z.boolean().default(false),
  nav: navAnchor.optional(),
});

/** «Нарийн шийдлүүд» tile grid */
const tiles = z.object({
  type: z.literal('tiles'),
  title: z.string(),
  items: z.array(z.object({
    title: z.string(),
    text: z.string(),
    image: img.optional(),
    /** бүтэн мөр эзлэх */
    wide: z.boolean().default(false),
  })),
  nav: navAnchor.optional(),
});

/** Sticky гарчиг + горим/загварын жагсаалт (цагаан дэвсгэр) */
const list = z.object({
  type: z.literal('list'),
  overline: z.string(),
  title: z.string(),
  text: z.string(),
  items: z.array(z.object({
    title: z.string(),
    sub: z.string(),
    /** өгвөл өнгөт цэг (төхөөрөмжийн гэрлийн өнгө), үгүй бол 01, 02… */
    dot: z.string().optional(),
  })),
  nav: navAnchor.optional(),
});

/** Тоон картын мөр (жишээ нь «Суурилуулалт»). Сүүлийн карт бараан. */
const facts = z.object({
  type: z.literal('facts'),
  title: z.string(),
  items: z.array(z.object({ value: z.string(), label: z.string() })),
  nav: navAnchor.optional(),
});

const section = z.discriminatedUnion('type', [band, split, tiles, list, facts]);

const products = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/products' }),
  schema: z.object({
    name: z.string(),
    /** жагсаалтын дараалал (бага нь түрүүнд) */
    order: z.number(),
    description: z.string(),
    /** нүүрний .rail ба «Бусад бүтээгдэхүүн» карт */
    card: z.object({
      model: z.string(),
      badge: z.string().optional(),
      image: img,
      tagline: z.string(),
      short: z.string(),
    }),
    hero: z.object({
      eyebrow: z.string(),
      lead: z.array(z.string()).min(1),
      image: img,
      stats: z.array(z.object({ value: z.string(), label: z.string() })),
    }),
    sections: z.array(section),
    specs: z.object({
      /** хүснэгтийн толгой (загварын нэрс); мөр бүр = [үзүүлэлт, утга1, утга2…] */
      columns: z.array(z.string()).min(1),
      rows: z.array(z.array(z.string()).min(2)),
      note: z.string().default('Эх сурвалж: Airwoods бүтээгдэхүүний каталог · ErP 2018 стандарт хангасан.'),
      /** true бол хүснэгтийн оронд 2 баганат dl жагсаалт (ганц загвартай бүтээгдэхүүнд) */
      asList: z.boolean().default(false),
    }),
  }),
});

export const collections = { products };
