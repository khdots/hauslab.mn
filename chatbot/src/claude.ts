/**
 * Нэг хэрэглэгчийн мессежид хариулах — Claude Messages API + 2 хэрэгсэл (save_lead, notify_owner).
 * Түүхийг өөрчлөхгүй, зөвхөн ард нь нэмнэ (append-only): Claude-ийн thinking блокууд түүнийгээ шаарддаг.
 */
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from './prompt';

type Msg = Anthropic.Beta.Messages.BetaMessageParam;
type Tool = Anthropic.Beta.Messages.BetaTool;

export const MODEL = 'claude-opus-5-6';
const MAX_TOOL_ROUNDS = 4;

export const tools: Tool[] = [
  {
    name: 'save_lead',
    description:
      'Хэрэглэгч үнийн санал, худалдан авалт, суурилуулалт, үзлэг сонирхож утасны дугаараа өгсөн үед хүсэлтийг бүртгэнэ. Нэг ярианд нэг удаа дуудна (мэдээлэл нэмэгдвэл дахин дуудаж болно).',
    strict: true,
    input_schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        name: { type: 'string', description: 'Хэрэглэгчийн нэр (мэдэгдэхгүй бол хоосон)' },
        phone: { type: 'string', description: 'Утасны дугаар' },
        location: { type: 'string', description: 'Дүүрэг, сум, зуслангийн газар (мэдэгдэхгүй бол хоосон)' },
        room: { type: 'string', description: 'Өрөөний хэмжээ, тоо (мэдэгдэхгүй бол хоосон)' },
        interest: { type: 'string', description: 'Сонирхсон бүтээгдэхүүн, шийдэл' },
        notes: { type: 'string', description: 'Асуудал, хүсэлтийн товч тэмдэглэл (1–2 өгүүлбэр)' },
      },
      required: ['name', 'phone', 'location', 'room', 'interest', 'notes'],
    },
  },
  {
    name: 'notify_owner',
    description:
      'Гомдол, буцаалт, баталгааны засвар, том захиалга, эсвэл хэрэглэгч хүнтэй ярихыг хүссэн үед компанийн эзэнд шууд мэдэгдэнэ.',
    strict: true,
    input_schema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        reason: { type: 'string', enum: ['complaint', 'warranty', 'large_order', 'wants_human', 'data_deletion', 'other'] },
        summary: { type: 'string', description: 'Юу болсныг 1–3 өгүүлбэрээр' },
        phone: { type: 'string', description: 'Мэдэгдэж байгаа бол утас, үгүй бол хоосон' },
      },
      required: ['reason', 'summary', 'phone'],
    },
  },
];

export type ToolHandler = (name: string, input: Record<string, string>) => Promise<string>;

export interface TurnResult {
  /** хэрэглэгчид илгээх текст (хоосон байж болно) */
  reply: string;
  /** түүхэнд шинээр нэмэгдсэн мессежүүд (хэрэглэгчийн мессежийг оруулаад) */
  appended: Msg[];
}

/**
 * history — өмнөх бүх мессеж (өөрчлөхгүй). userContent — шинэ мессеж.
 */
export async function runTurn(
  client: Anthropic,
  history: Msg[],
  userContent: Anthropic.Beta.Messages.BetaContentBlockParam[],
  onTool: ToolHandler,
): Promise<TurnResult> {
  const appended: Msg[] = [{ role: 'user', content: userContent }];
  let reply = '';

  for (let round = 0; round <= MAX_TOOL_ROUNDS; round++) {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 4000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low' },
      // систем + хэрэгслүүд тогтмол → кэшлэгдэнэ
      cache_control: { type: 'ephemeral' },
      system: SYSTEM_PROMPT,
      tools,
      messages: [...history, ...appended],
    });

    appended.push({ role: 'assistant', content: response.content });
    reply = response.content
      .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim() || reply;

    if (response.stop_reason === 'tool_use') {
      const calls = response.content.filter(
        (b): b is Anthropic.Beta.Messages.BetaToolUseBlock => b.type === 'tool_use',
      );
      const results: Anthropic.Beta.Messages.BetaToolResultBlockParam[] = [];
      for (const call of calls) {
        try {
          const out = await onTool(call.name, call.input as Record<string, string>);
          results.push({ type: 'tool_result', tool_use_id: call.id, content: out });
        } catch (err) {
          results.push({
            type: 'tool_result',
            tool_use_id: call.id,
            is_error: true,
            content: `Алдаа: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      }
      appended.push({ role: 'user', content: results });
      continue;
    }

    if (response.stop_reason === 'refusal') {
      reply = 'Уучлаарай, энэ асуултад хариулж чадахгүй байна. Дэлгэрэнгүйг 8900-3317 утсаар лавлана уу.';
    } else if (response.stop_reason !== 'end_turn' && !reply) {
      // max_tokens, schema_enforcement_failed г.м. — хэрэглэгчийг хоосон орхихгүй
      reply = 'Уучлаарай, түр саатал гарлаа. Дахин бичнэ үү, эсвэл 8900-3317 руу залгаарай.';
    }
    return { reply, appended };
  }

  // хэрэгслийн давталт хэтэрсэн: сүүлийн tool_result-ийн дараа хэрэглэгчид хариулна
  return { reply: reply || 'Мэдээллийг тань хүлээн авлаа. Мэргэжилтэн удахгүй холбогдоно.', appended };
}
