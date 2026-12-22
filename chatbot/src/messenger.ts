/** Facebook Messenger: webhook-ийн гарын үсэг шалгах, мессеж илгээх. */

export const BOT_METADATA = 'hauslab-bot';

export interface MessagingEvent {
  sender: { id: string };
  recipient: { id: string };
  timestamp: number;
  message?: {
    mid: string;
    text?: string;
    is_echo?: boolean;
    app_id?: number;
    metadata?: string;
    attachments?: { type: string; payload?: { url?: string } }[];
    quick_reply?: { payload: string };
  };
  postback?: { title?: string; payload?: string; mid?: string };
}

export interface WebhookBody {
  object: string;
  entry?: { id: string; time: number; messaging?: MessagingEvent[] }[];
}

const enc = new TextEncoder();

/** X-Hub-Signature-256: "sha256=<hex HMAC(app_secret, raw body)>" */
export async function verifySignature(rawBody: string, header: string | null, appSecret: string): Promise<boolean> {
  if (!header?.startsWith('sha256=')) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(appSecret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(rawBody)));
  const expected = [...mac].map((b) => b.toString(16).padStart(2, '0')).join('');
  const given = header.slice(7).toLowerCase();
  if (given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) diff |= expected.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

/** Messenger нэг мессежид 2000 тэмдэгт. Догол мөр, өгүүлбэрээр хуваана. */
export function splitText(text: string, max = 1900): string[] {
  const parts: string[] = [];
  let rest = text.trim();
  while (rest.length > max) {
    let cut = rest.lastIndexOf('\n', max);
    if (cut < max / 2) cut = rest.lastIndexOf('. ', max) + 1;
    if (cut < max / 2) cut = max;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

export class Messenger {
  constructor(private pageToken: string, private graphVersion: string) {}

  private async call(body: unknown): Promise<void> {
    const url = `https://graph.facebook.com/${this.graphVersion}/me/messages?access_token=${encodeURIComponent(this.pageToken)}`;
    const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error(`Messenger ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }

  typing(psid: string, on = true) {
    return this.call({ recipient: { id: psid }, sender_action: on ? 'typing_on' : 'typing_off' });
  }

  async send(psid: string, text: string) {
    for (const part of splitText(text)) {
      await this.call({
        recipient: { id: psid },
        messaging_type: 'RESPONSE',
        message: { text: part, metadata: BOT_METADATA },
      });
    }
  }
}
