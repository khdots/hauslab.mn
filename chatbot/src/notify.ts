/** Хүсэлт, мэдэгдлийг эзний Telegram болон Google Sheet рүү илгээх. */

export interface NotifyEnv {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  SHEET_WEBHOOK_URL?: string;
  SHEET_SECRET?: string;
}

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!);

export async function telegram(env: NotifyEnv, html: string): Promise<void> {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) throw new Error('Telegram тохируулагдаагүй');
  const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: html, parse_mode: 'HTML', disable_web_page_preview: true }),
  });
  if (!res.ok) throw new Error(`Telegram ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

export async function sheet(env: NotifyEnv, row: Record<string, string>): Promise<void> {
  if (!env.SHEET_WEBHOOK_URL) return; // Sheet заавал биш
  const res = await fetch(env.SHEET_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ secret: env.SHEET_SECRET ?? '', ...row }),
    redirect: 'follow',
  });
  const text = (await res.text()).trim();
  if (!res.ok || text !== 'ok') throw new Error(`Sheet ${res.status}: ${text.slice(0, 100)}`);
}

export interface Lead {
  name: string; phone: string; location: string; room: string; interest: string; notes: string;
}

export function leadHtml(lead: Lead, psid: string): string {
  const line = (k: string, v: string) => (v ? `<b>${k}:</b> ${esc(v)}\n` : '');
  return (
    '🟢 <b>Шинэ хүсэлт — Messenger</b>\n\n' +
    line('Нэр', lead.name) +
    line('Утас', lead.phone) +
    line('Байршил', lead.location) +
    line('Өрөө', lead.room) +
    line('Сонирхол', lead.interest) +
    line('Тэмдэглэл', lead.notes) +
    `\n<i>Messenger ID: ${esc(psid)}</i>`
  );
}

const reasons: Record<string, string> = {
  complaint: 'Гомдол',
  warranty: 'Баталгаа, засвар',
  large_order: 'Том захиалга',
  wants_human: 'Хүнтэй ярихыг хүссэн',
  data_deletion: 'Мэдээллээ устгуулах хүсэлт — Sheet, Telegram-аас энэ хүний мэдээллийг 7 хоногт устгана уу',
  other: 'Бусад',
};

export function ownerHtml(input: { reason: string; summary: string; phone: string }, psid: string): string {
  return (
    `🔴 <b>Анхаарах: ${esc(reasons[input.reason] ?? input.reason)}</b>\n\n` +
    `${esc(input.summary)}\n` +
    (input.phone ? `<b>Утас:</b> ${esc(input.phone)}\n` : '') +
    `\n<i>Messenger ID: ${esc(psid)} — Page Inbox-оос хариулбал бот 12 цаг зогсоно.</i>`
  );
}
