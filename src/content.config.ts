import { defineCollection } from 'astro:content';
import type { SchemaContext } from 'astro/content/config';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/*
 * Бүтээгдэхүүн бүр = src/content/products/<slug>.json
 * Файлын нэр → URL (/eco-comfort-plus/). Шинэ бүтээгдэхүүн нэмэхэд зөвхөн JSON нэмнэ:
 * нүүрний .rail карт, «Бусад бүтээгдэхүүн», хуудас өөрөө автоматаар үүснэ.
 * `sections` массивын дараалал = хуудсан дээрх дараалал (DESIGN.md §10 template).
 */

type ImageFn = SchemaContext['image'];

function productSchema(image: ImageFn) {
  const img = z.object({
    /** JSON файлаас харьцангуй зам: "../../assets/products/<slug>/hero.jpg" */
    src: image(),
    alt: z.string(),
    /** object-position, жишээ нь "50% 30%" */
    position: z.string().optional(),
    /** contain — бүтээгдэхүүний зураг/схемийг тайрахгүй, бүтнээр нь харуулна */
    fit: z.enum(['cover', 'contain']).default('cover'),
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

  /**
   * Гүйлгэхэд задардаг харагдац (Apple маяг). Угсарсан зураг → эд ангиуд салж гарна →
   * алхам бүрт нэг эд анги томорч тайлбартайгаа гарна.
   * Байрлал бүгд stage-ийн %-иар (stage = задалсан render-ийн хүрээ, `aspect` = өргөн/өндөр).
   */
  const explode = z.object({
    type: z.literal('explode'),
    overline: z.string(),
    title: z.string(),
    aspect: z.number(),
    assembled: z.object({ src: image(), alt: z.string(), x: z.number(), y: z.number(), w: z.number() }),
    layers: z.array(z.object({
      id: z.string(),
      src: image(),
      alt: z.string(),
      x: z.number(),
      y: z.number(),
      w: z.number(),
      /** угсарсан үеийн хэвтээ шилжилт (stage-ийн %) */
      dx: z.number().default(0),
    })),
    steps: z.array(z.object({
      /** томруулах эд анги (layers[].id) */
      layer: z.string(),
      key: z.string(),
      title: z.string(),
      text: z.string(),
    })).min(1),
    nav: navAnchor.optional(),
  });

  /**
   * «Энэ юу вэ?» — энгийн хэлээр товч тайлбар (ахмад настан ч ойлгохоор).
   * 3–4 том тоо + хэнд тохирох + анхаарах зүйл.
   */
  const intro = z.object({
    type: z.literal('intro'),
    title: z.string(),
    text: z.string(),
    points: z.array(z.object({
      /** src/components/product/Icon.astro доторх нэр */
      icon: z.string(),
      value: z.string(),
      label: z.string(),
    })).min(2).max(4),
    goodFor: z.array(z.string()).min(1),
    note: z.object({ title: z.string(), text: z.string() }).optional(),
    nav: navAnchor.optional(),
  });

  /**
   * Агаарын зам (гүйлгэлтээр): хажуугаас харсан зураг дээр агаар гаднаас орж,
   * шүүгдэж, халж, өрөөнд орохыг алхам алхмаар харуулна.
   * x, y нь зургийн %. Агаар `from`-оос `to` руу урсана.
   */
  const flow = z.object({
    type: z.literal('flow'),
    overline: z.string(),
    title: z.string(),
    image: z.object({ src: image(), alt: z.string() }),
    duct: z.object({ y: z.number(), from: z.number(), to: z.number() }),
    stations: z.array(z.object({
      x: z.number(),
      tone: z.enum(['cold', 'clean', 'warm', 'room']),
      key: z.string(),
      title: z.string(),
      text: z.string(),
    })).min(2),
    nav: navAnchor.optional(),
  });

  /** 3D шүүгээ (CSS): гүйлгэхэд эргэж, хаалга нээгдэж, шүүлтүүрүүд нэг нэгээрээ гарна */
  const cabinet = z.object({
    type: z.literal('cabinet'),
    overline: z.string(),
    title: z.string(),
    steps: z.array(z.object({
      part: z.enum(['display', 'primary', 'carbon', 'hepa', 'heater', 'air']),
      key: z.string(),
      title: z.string(),
      text: z.string(),
    })).min(2),
    nav: navAnchor.optional(),
  });

  /** Гурван төхөөрөмжийн харьцуулалт (өгөгдөл: src/data/compare.ts) */
  const compare = z.object({
    type: z.literal('compare'),
    title: z.string().default('Аль нь танд тохирох вэ?'),
    text: z.string().optional(),
    nav: navAnchor.optional(),
  });

  /** Түгээмэл асуулт */
  const faq = z.object({
    type: z.literal('faq'),
    title: z.string().default('Түгээмэл асуулт'),
    items: z.array(z.object({ q: z.string(), a: z.string() })).min(1),
    nav: navAnchor.optional(),
  });

  /** «Цонх цантах, чийгшил» — 3 төхөөрөмжөөс алийг нь сонгох зөвлөгөө (HumidityGuide.astro) */
  const humidity = z.object({ type: z.literal('humidity'), nav: navAnchor.optional() });

  /** «Танд юу хэрэгтэй вэ?» — асуудлаа сонгож тохирох төхөөрөмж авах (ProblemFinder.astro, src/data/problems.ts) */
  const finder = z.object({ type: z.literal('finder'), title: z.string().optional(), nav: navAnchor.optional() });

  const section = z.discriminatedUnion('type', [band, split, tiles, list, facts, explode, intro, flow, cabinet, compare, faq, humidity, finder]);

  return z.object({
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
      /**
       * Албан ёсны сертификатууд (Certificates.astro). Эх PDF-ийг сайтад байршуулахгүй —
       * агуулгыг нь энгийн хэлээр тайлбарлана. Хоосон бол хэсэг гарахгүй.
       */
      certificates: z.array(z.object({
        /** тэмдэг: "CE", "RoHS" … */
        mark: z.string(),
        /** удирдамж/стандартын товч нэр: "Радио төхөөрөмжийн удирдамж (RED 2014/53/EU)" */
        scheme: z.string(),
        /** нэг өгүүлбэрээр — энэ сертификат юуг баталдаг вэ */
        summary: z.string(),
        number: z.string(),
        /** ISO огноо: 2026-07-10 */
        issued: z.string(),
        lab: z.string(),
        /** лабораторийн сайт — дугаараар шалгах боломжтой бол */
        verify: z.string().optional(),
        models: z.string(),
        /** шалгасан зүйл бүр: энгийн тайлбар + стандартын дугаарууд */
        checks: z.array(z.object({
          icon: z.enum(['bolt', 'heart', 'signal', 'wave']),
          title: z.string(),
          text: z.string(),
          standards: z.array(z.string()),
        })),
      })).default([]),
      specs: z.object({
        /** хүснэгтийн толгой (загварын нэрс); мөр бүр = [үзүүлэлт, утга1, утга2…] */
        columns: z.array(z.string()).min(1),
        rows: z.array(z.array(z.string()).min(2)),
        note: z.string().default('Эх сурвалж: үйлдвэрийн каталог · ErP 2018 стандарт хангасан.'),
        /** true бол хүснэгтийн оронд 2 баганат dl жагсаалт (ганц загвартай бүтээгдэхүүнд) */
        asList: z.boolean().default(false),
      }),
    });
}

const products = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/products' }),
  schema: ({ image }) => productSchema(image),
});

export const collections = { products };
