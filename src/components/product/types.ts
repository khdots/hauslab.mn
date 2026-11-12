import type { CollectionEntry } from 'astro:content';

export type Product = CollectionEntry<'products'>;
export type Section = Product['data']['sections'][number];
export type SectionOf<T extends Section['type']> = Extract<Section, { type: T }>;

/** Картуудыг шатлан гаргах класс: rv, rv2, rv3, rv, … */
export const stagger = (i: number) => ['rv', 'rv2', 'rv3'][i % 3];
