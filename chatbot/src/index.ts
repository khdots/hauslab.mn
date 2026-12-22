/**
 * HausLab Messenger чатбот — Cloudflare Worker.
 *
 *  GET  /webhook  — Meta-ийн webhook баталгаажуулалт
 *  POST /webhook  — Messenger-ийн үйл явдал. Гарын үсгийг шалгаад, хэрэглэгч бүрийн
 *                   Durable Object руу дамжуулж, 200-г шууд буцаана.
 *  GET  /health   — тохиргоо бүрэн эсэх
 *
 * Хэрэглэгч бүр (PSID) нэг Conversation Durable Object-той: түүх нь тэнд хадгалагдаж,
 * мессежүүд дарааллаар (alarm-аар) боловсрогдоно — зэрэг ирсэн мессеж түүхийг дарахгүй.
 */
import Anthropic from '@anthropic-ai/sdk';
import { DurableObject } from 'cloudflare:workers';
import { runTurn } from './claude';
import { BOT_METADATA, Messenger, verifySignature, type MessagingEvent, type WebhookBody } from './messenger';
import { leadHtml, ownerHtml, sheet, telegram, type Lead } from './notify';

export interface Env {
  CONVERSATION: DurableObjectNamespace<Conversation>;
  ANTHROPIC_API_KEY: string;
  FB_PAGE_TOKEN: string;
  FB_APP_SECRET: string;
  FB_VERIFY_TOKEN: string;
  GRAPH_VERSION: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  SHEET_WEBHOOK_URL?: string;
  SHEET_SECRET?: string;
}

type Msg = Anthropic.Beta.Messages.BetaMessageParam;
type Block = Anthropic.Beta.Messages.BetaContentBlockParam;

/** Хүн Page Inbox-оос хариулсны дараа бот хэдэн цаг зогсох */
const HUMAN_PAUSE_MS = 12 * 60 * 60 * 1000;
/** Түүх ингээс урт болбол шинэ яриа эхэлнэ (append-only тул тайрахгүй) */
const MAX_HISTORY_MESSAGES = 80;
const MAX_HISTORY_BYTES = 800_000;
/** Хэрэглэгч хэд хэдэн мессеж дараалан бичихэд хүлээх хугацаа — нэг хариултаар хариулна */
const DEBOUNCE_MS = 2500;
/** Ийм хугацаанд бичээгүй хэрэглэгчийн ярианы түүхийг бүхэлд нь устгана (нууцлалын бодлого: 30 хоног) */
export const RETAIN_MS = 30 * 24 * 60 * 60 * 1000;

interface InboxItem { mid: string; at: number; content: Block[] }

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);

    if (url.pathname === '/health') {
      const missing = ['ANTHROPIC_API_KEY', 'FB_PAGE_TOKEN', 'FB_APP_SECRET', 'FB_VERIFY_TOKEN', 'TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID']
        .filter((k) => !env[k as keyof Env]);
      return Response.json({ ok: missing.length === 0, missing });
    }

    if (url.pathname !== '/webhook') return new Response('Not found', { status: 404 });

    if (req.method === 'GET') {
      const ok = url.searchParams.get('hub.mode') === 'subscribe' && url.searchParams.get('hub.verify_token') === env.FB_VERIFY_TOKEN;
      return ok ? new Response(url.searchParams.get('hub.challenge') ?? '') : new Response('Forbidden', { status: 403 });
    }

    if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

    const raw = await req.text();
    if (!(await verifySignature(raw, req.headers.get('x-hub-signature-256'), env.FB_APP_SECRET))) {
      return new Response('Bad signature', { status: 401 });
    }

    const body = JSON.parse(raw) as WebhookBody;
    if (body.object !== 'page') return new Response('ignored');

    const tasks: Promise<unknown>[] = [];
    for (const entry of body.entry ?? []) {
      for (const ev of entry.messaging ?? []) {
        const echo = ev.message?.is_echo === true;
        const psid = echo ? ev.recipient.id : ev.sender.id; // echo: илгээгч нь Page өөрөө
        const stub = env.CONVERSATION.get(env.CONVERSATION.idFromName(psid));
        tasks.push(stub.receive(psid, ev));
      }
    }
    // DO нь мессежийг хадгалаад шууд буцна; Claude-ийн ажил DO-ийн alarm дотор явна.
    await Promise.all(tasks);
    return new Response('EVENT_RECEIVED');
  },
};

/** Messenger-ийн үйл явдлыг Claude-ийн content блок болгоно. */
function toContent(ev: MessagingEvent): Block[] {
  const blocks: Block[] = [];
  const m = ev.message;
  if (ev.postback) blocks.push({ type: 'text', text: ev.postback.title || ev.postback.payload || 'Сайн байна уу' });
  if (m?.text) blocks.push({ type: 'text', text: m.text });
  for (const a of m?.attachments ?? []) {
    if (a.type === 'image' && a.payload?.url) blocks.push({ type: 'image', source: { type: 'url', url: a.payload.url } });
    else blocks.push({ type: 'text', text: `[Хэрэглэгч ${a.type} илгээсэн — бот үүнийг нээж чадахгүй]` });
  }
  return blocks;
}

export class Conversation extends DurableObject<Env> {
  /** Webhook-оос дуудагдана: хурдан буцах ёстой. */
  async receive(psid: string, ev: MessagingEvent): Promise<void> {
    const s = this.ctx.storage;
    await s.put('psid', psid);
    await s.put('lastActive', Date.now());

    if (ev.message?.is_echo) {
      // Page-ээс илгээсэн мессеж: ботынх биш бол хүн хариулсан гэсэн үг → бот түр зогсоно
      if (ev.message.metadata !== BOT_METADATA) await s.put('pausedUntil', Date.now() + HUMAN_PAUSE_MS);
      return;
    }

    const mid = ev.message?.mid ?? ev.postback?.mid ?? `${ev.timestamp}`;
    const seen = ((await s.get<string[]>('seen')) ?? []);
    if (seen.includes(mid)) return; // Meta дахин илгээсэн
    await s.put('seen', [...seen.slice(-49), mid]);

    const content = toContent(ev);
    if (!content.length) return;

    const inbox = ((await s.get<InboxItem[]>('inbox')) ?? []);
    inbox.push({ mid, at: Date.now(), content });
    await s.put('inbox', inbox);
    await s.setAlarm(Date.now() + DEBOUNCE_MS);
  }

  /** Дарааллаар боловсруулна. Alarm нэг объектод нэг зэрэг л ажиллана. */
  async alarm(): Promise<void> {
    const s = this.ctx.storage;
    const env = this.env;
    const psid = (await s.get<string>('psid'))!;
    const inbox = ((await s.get<InboxItem[]>('inbox')) ?? []);
    if (!inbox.length) {
      // Хадгалах хугацааны шалгалт: 30 хоног бичээгүй бол бүх өгөгдлийг устгана
      const last = (await s.get<number>('lastActive')) ?? 0;
      if (Date.now() - last >= RETAIN_MS) await s.deleteAll();
      else await s.setAlarm(last + RETAIN_MS);
      return;
    }
    await s.put('inbox', []);

    const paused = ((await s.get<number>('pausedUntil')) ?? 0) > Date.now();
    let history = ((await s.get<Msg[]>('history')) ?? []);
    const userContent = inbox.flatMap((i) => i.content);

    if (paused) {
      // Хүн ярьж байгаа үед бот хариулахгүй, гэхдээ түүхэнд нэмнэ (дараа нь контекст болно)
      await s.put('history', [...history, { role: 'user', content: userContent }]);
      await s.setAlarm(Date.now() + RETAIN_MS);
      return;
    }

    if (history.length > MAX_HISTORY_MESSAGES || JSON.stringify(history).length > MAX_HISTORY_BYTES) history = [];

    const messenger = new Messenger(env.FB_PAGE_TOKEN, env.GRAPH_VERSION);
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    await messenger.typing(psid).catch(() => {});

    let wipe = false; // мэдээлэл устгах хүсэлт: хариу илгээсний дараа бүх түүхийг устгана
    const onTool = async (name: string, input: Record<string, string>): Promise<string> => {
      if (name === 'save_lead') {
        const lead = input as unknown as Lead;
        const results = await Promise.allSettled([
          telegram(env, leadHtml(lead, psid)),
          sheet(env, { source: 'Messenger', psid, ...lead }),
        ]);
        const [tg, sh] = results;
        if (sh.status === 'rejected') {
          console.error('sheet', sh.reason);
          await telegram(env, `⚠️ Google Sheet-д бичиж чадсангүй (${psid}): ${String(sh.reason).slice(0, 300)}`).catch(() => {});
        }
        if (tg.status === 'rejected' && sh.status === 'rejected') throw new Error('Хүсэлт хадгалж чадсангүй');
        await s.put('lead', lead);
        return 'Хүсэлт бүртгэгдлээ. Мэргэжилтэн холбогдоно.';
      }
      if (name === 'notify_owner') {
        if (input.reason === 'data_deletion') wipe = true;
        await telegram(env, ownerHtml(input as { reason: string; summary: string; phone: string }, psid));
        return 'Эзэнд мэдэгдлээ.';
      }
      throw new Error(`Тодорхойгүй хэрэгсэл: ${name}`);
    };

    let reply: string;
    try {
      const turn = await runTurn(client, history, userContent, onTool);
      await s.put('history', [...history, ...turn.appended]);
      reply = turn.reply;
    } catch (err) {
      console.error('claude', err);
      // Түүхэнд хэрэглэгчийн мессежийг л нэмнэ — дараагийн удаа контекст алдагдахгүй
      await s.put('history', [...history, { role: 'user', content: userContent }]);
      reply = 'Уучлаарай, түр саатал гарлаа. Хэсэг хугацааны дараа дахин бичнэ үү, эсвэл 9017-8887 руу залгаарай.';
      await telegram(env, `⚠️ Чатбот алдаа (${psid}): ${String(err).slice(0, 300)}`).catch(() => {});
    }

    if (reply) await messenger.send(psid, reply).catch((e) => console.error('send', e));

    if (wipe) {
      await s.deleteAll();
      return;
    }

    // боловсруулж байх хооронд шинэ мессеж ирсэн бол дахин ажиллана, үгүй бол хадгалах хугацааны шалгалт
    const pending = ((await s.get<InboxItem[]>('inbox')) ?? []).length;
    await s.setAlarm(Date.now() + (pending ? 500 : RETAIN_MS));
  }
}
