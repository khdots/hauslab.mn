/**
 * Claude API-гүйгээр туршина: хуурамч client tool_use → end_turn буцаана.
 * Ажиллуулах: npm test   (esbuild-ээр bundle хийгээд node-оор ажиллуулна)
 */
import assert from 'node:assert/strict';
import { runTurn } from '../src/claude';
import { verifySignature, splitText } from '../src/messenger';
import { leadHtml } from '../src/notify';
import { SYSTEM_PROMPT } from '../src/prompt';

let calls = 0;
const sent: any[] = [];
const fake = {
  beta: { messages: { create: async (req: any) => {
    sent.push(req);
    calls++;
    if (calls === 1) return { stop_reason: 'tool_use', content: [
      { type: 'text', text: 'Бүртгэе.' },
      { type: 'tool_use', id: 'tu1', name: 'save_lead', input: { name: 'Бат', phone: '99112233', location: 'БЗД', room: '20 м²', interest: 'ECO-Comfort Plus', notes: 'Цонх цантдаг' } },
    ] };
    return { stop_reason: 'end_turn', content: [{ type: 'text', text: 'Баярлалаа, мэргэжилтэн удахгүй залгана.' }] };
  } } },
} as any;

const tools: string[] = [];
const history = [{ role: 'user', content: 'Сайн уу' }, { role: 'assistant', content: [{ type: 'text', text: 'Сайн байна уу!' }] }] as any;
const r = await runTurn(fake, history, [{ type: 'text', text: 'Утас 99112233' }], async (name, input) => { tools.push(`${name}:${input.phone}`); return 'ok'; });

assert.equal(r.reply, 'Баярлалаа, мэргэжилтэн удахгүй залгана.');
assert.deepEqual(tools, ['save_lead:99112233']);
assert.equal(r.appended.length, 4); // user, assistant(tool_use), user(tool_result), assistant
// append-only: 2-р хүсэлтийн messages нь 1-рийнхийг яг эхэндээ агуулна
assert.deepEqual(sent[1].messages.slice(0, sent[0].messages.length), sent[0].messages);
assert.equal(sent[0].messages.length, 3);
assert.equal(sent[0].model, 'claude-opus-5-6');
assert.equal(sent[0].fallbacks, 'default');

// хэрэгсэл алдаа шидвэл is_error tool_result болно
calls = 0;
const r2 = await runTurn(fake, [], [{ type: 'text', text: 'x' }], async () => { throw new Error('down'); });
const tr = (r2.appended[2].content as any[])[0];
assert.equal(tr.is_error, true);

// гарын үсэг
const secret = 'abc', body = '{"object":"page"}';
const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
const hex = [...new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body)))].map((b) => b.toString(16).padStart(2, '0')).join('');
assert.equal(await verifySignature(body, `sha256=${hex}`, secret), true);
assert.equal(await verifySignature(body + ' ', `sha256=${hex}`, secret), false);
assert.equal(await verifySignature(body, null, secret), false);

// урт текст хуваах
const parts = splitText('Өгүүлбэр. '.repeat(500));
assert.ok(parts.length > 1 && parts.every((p) => p.length <= 1900));

assert.ok(!leadHtml({ name: '<b>x', phone: '1', location: '', room: '', interest: '', notes: '' }, 'p').includes('<b>x'));

// мэдлэг: үнэ орсон, нийлүүлэгчийн нэр ороогүй
for (const s of ['950,000₮', '1,200,000₮', '1,650,000₮', 'H13', 'Аргүнт', '9017-8887']) assert.ok(SYSTEM_PROMPT.includes(s), s);
assert.ok(!/airwoods|holtop group|bluesun/i.test(SYSTEM_PROMPT.replace(/Holtop Wall ERV/g, '')), 'supplier name leaked');

console.log(`OK — system prompt ${SYSTEM_PROMPT.length} тэмдэгт`);
