// data/product-videos.xlsx-ийг үүсгэнэ / шинэчилнэ.
// Байгаа мөрүүдийг хадгалж, бичлэггүй бүтээгдэхүүнд хоосон мөр нэмнэ, кодын жагсаалтыг шинэчилнэ.
// Ажиллуулах: npm run videos:template
import ExcelJS from 'exceljs';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const FILE = path.join(root, 'data', 'product-videos.xlsx');
const dir = path.join(root, 'src', 'content', 'products');
const products = fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
  .map((f) => ({ slug: f.replace('.json', ''), ...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }))
  .sort((a, b) => a.order - b.order);

// одоо байгаа мөрүүд
const kept = [];
if (fs.existsSync(FILE)) {
  const old = new ExcelJS.Workbook();
  await old.xlsx.readFile(FILE);
  const ws = old.getWorksheet('Бичлэг');
  ws?.eachRow((row, n) => {
    if (n === 1) return;
    const v = (i) => { const c = row.getCell(i).value; return c && typeof c === 'object' ? (c.text ?? c.hyperlink ?? '') : (c ?? ''); };
    if (!v(1)) return;
    kept.push({ slug: String(v(1)), name: String(v(2)), title: String(v(3)), url: String(v(4)), note: String(v(5)), show: String(v(6) || 'Тийм'), order: Number(v(7)) || 1 });
  });
}
for (const p of products) {
  if (!kept.some((r) => r.slug === p.slug)) kept.push({ slug: p.slug, name: p.name, title: `${p.name} — танилцуулга`, url: '', note: '', show: 'Тийм', order: 1 });
}

const wb = new ExcelJS.Workbook();
wb.creator = 'HausLab';
const ws = wb.addWorksheet('Бичлэг', { views: [{ state: 'frozen', ySplit: 1 }] });
ws.columns = [
  { header: 'Бүтээгдэхүүний код', key: 'slug', width: 22 },
  { header: 'Бүтээгдэхүүний нэр (лавлах)', key: 'name', width: 26 },
  { header: 'Бичлэгийн гарчиг', key: 'title', width: 36 },
  { header: 'Бичлэгийн URL', key: 'url', width: 60 },
  { header: 'Тайлбар (заавал биш)', key: 'note', width: 40 },
  { header: 'Харуулах', key: 'show', width: 12 },
  { header: 'Дараалал', key: 'order', width: 11 },
];
kept.forEach((r) => ws.addRow(r));
const head = ws.getRow(1);
head.font = { bold: true, color: { argb: 'FFFFFFFF' } };
head.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF12302A' } };
head.height = 24;
head.alignment = { vertical: 'middle' };
const slugs = products.map((p) => p.slug).join(',');
for (let r = 2; r <= 300; r++) {
  ws.getCell(`A${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: [`"${slugs}"`], showErrorMessage: true, errorTitle: 'Буруу код', error: 'Жагсаалтаас бүтээгдэхүүний кодыг сонгоно уу.' };
  ws.getCell(`F${r}`).dataValidation = { type: 'list', allowBlank: true, formulae: ['"Тийм,Үгүй"'] };
  ws.getCell(`G${r}`).dataValidation = { type: 'whole', allowBlank: true, operator: 'between', formulae: [1, 99] };
}

const help = wb.addWorksheet('Заавар');
help.columns = [{ width: 110 }];
[
  'Бүтээгдэхүүний бичлэг — заавар',
  '',
  '1. «Бичлэг» хуудсанд мөр бүр нэг бичлэг. Нэг бүтээгдэхүүнд олон бичлэг нэмж болно — шинэ мөр нэмээд кодыг нь сонгоно.',
  '2. «Бүтээгдэхүүний код» нь сайтын хаяг: жишээ нь eco-comfort-plus → hauslab.mn/eco-comfort-plus/. Жагсаалтаас сонгоно.',
  '3. «Бичлэгийн URL»: YouTube (youtube.com/watch?v=…, youtu.be/…, youtube.com/shorts/…), Facebook бичлэгийн холбоос, эсвэл .mp4 файлын хаяг.',
  '   Өөрийн .mp4 файлыг public/videos/ хавтсанд хийгээд URL-д /videos/файл.mp4 гэж бичнэ (том файл бол YouTube-д тавих нь дээр).',
  '4. URL хоосон эсвэл «Харуулах» = Үгүй бол сайтад гарахгүй.',
  '5. «Дараалал» — нэг бүтээгдэхүүний бичлэгүүдийн дараалал (1, 2, 3…).',
  '6. «Бүтээгдэхүүний нэр (лавлах)» баганыг сайт уншдаггүй — зөвхөн танд хялбар болгох зорилготой.',
  '7. Хадгалаад GitHub руу push хийхэд сайт дахин build хийгдэж, бичлэг гарна (компьютер дээрээ: npm run build).',
  '',
  'Шинэ бүтээгдэхүүн нэмсэн бол: npm run videos:template — кодын жагсаалтыг шинэчилнэ (одоо байгаа мөрүүд хадгалагдана).',
].forEach((t, i) => {
  const c = help.getCell(`A${i + 1}`);
  c.value = t;
  c.alignment = { wrapText: true };
  if (i === 0) c.font = { bold: true, size: 14 };
});

fs.mkdirSync(path.dirname(FILE), { recursive: true });
await wb.xlsx.writeFile(FILE);
console.log(`data/product-videos.xlsx: ${kept.length} мөр, ${products.length} бүтээгдэхүүн`);
