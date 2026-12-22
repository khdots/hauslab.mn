# HausLab Messenger чатбот

Facebook Page руу бичсэн мессежид Claude автоматаар монголоор хариулна, тохирох төхөөрөмж санал болгоно, хүсэлтийг **Telegram** болон **Google Sheet** рүү илгээнэ.

```
Facebook Messenger ──webhook──▶ Cloudflare Worker (hauslab-bot)
                                   │  хэрэглэгч бүрт Durable Object (түүх, дараалал)
                                   ├─▶ Claude API (claude-opus-5-6)
                                   ├─▶ Telegram — шинэ хүсэлт 🟢, анхаарах 🔴, алдаа ⚠️
                                   └─▶ Google Sheet — хүсэлтийн жагсаалт
```

## Юу хийдэг вэ

- **Мэдлэг** сайтын өгөгдлөөс шууд авна (`src/content/products/*.json`, `src/data/compare.ts`, `problems.ts`). Сайт дээр засаад chatbot-ыг дахин deploy хийхэд шинэчлэгдэнэ.
- **Үнэ**: `src/business.ts`. Тэнд байхгүй үнэ, хямдрал, хугацааг бот амлахгүй.
- **save_lead** — утасны дугаар авмагц хүсэлтийг Telegram + Sheet рүү илгээнэ.
- **notify_owner** — гомдол, баталгаа, том захиалга, «хүнтэй ярих» үед танд 🔴 мэдэгдэнэ.
- **Хүн хариулбал бот зогсоно**: та Page Inbox-оос тухайн хүнд өөрөө бичвэл бот 12 цаг тэр хүнд хариулахгүй.
- Хэрэглэгч хэд хэдэн мессеж дараалан бичвэл 2.5 секунд хүлээгээд нэг хариултаар хариулна.
- Зураг илгээвэл (цонх, хана) харж тайлбарлана.

## Тохируулах (нэг удаа)

### 1. Claude API түлхүүр
1. https://platform.claude.com → **API Keys** → **Create Key** (Console бүртгэл claude.ai-ийн захиалгаас тусдаа; **Billing** хэсэгт кредит нэмнэ).
2. Түлхүүрийг доорх 5-р алхамд `ANTHROPIC_API_KEY` болгож оруулна. **Чатад, файлд бичихгүй.**

### 2. Telegram бот
1. Telegram-д **@BotFather** → `/newbot` → нэр өгнө → **token** авна.
2. Ботоо өөрийн Telegram-аас нээгээд `/start` гэж бичнэ.
3. Хөтөч дээр `https://api.telegram.org/bot<TOKEN>/getUpdates` нээгээд `"chat":{"id": ...}` дугаарыг авна → `TELEGRAM_CHAT_ID`.
   (Хувийн channel руу илгээх бол ботыг channel-д админ болгоод channel-ийн `-100…` ID-г ашиглана.)

### 3. Google Sheet (заавал биш)
`google-sheet/Code.gs` файлын тайлбарыг дагана. Гарсан `/exec` хаяг → `SHEET_WEBHOOK_URL`, скрипт дэх `SECRET` → `SHEET_SECRET`.

### 4. Cloudflare-д deploy
```powershell
cd D:\Project\solar.erv\chatbot
npx wrangler login
npx wrangler deploy
```
Гарсан хаяг жишээ нь `https://hauslab-bot.kh-dots.workers.dev` — Meta-д `…/webhook` болгож өгнө.

### 5. Нууц утгууд
Тус бүрийг ажиллуулахад утгыг асууна — тэнд paste хийнэ:
```powershell
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put FB_VERIFY_TOKEN
npx wrangler secret put FB_APP_SECRET
npx wrangler secret put FB_PAGE_TOKEN
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_ID
npx wrangler secret put SHEET_WEBHOOK_URL
npx wrangler secret put SHEET_SECRET
```
`FB_VERIFY_TOKEN` — өөрөө зохиосон санамсаргүй үг (6-р алхамд Meta-д ижлээр нь бичнэ).

### 6. Facebook (Meta) апп
1. https://developers.facebook.com → **My Apps → Create App** → төрөл: **Business** (эсвэл «Other → Business»).
2. Апп дотор **Add product → Messenger → Set up**.
3. **App settings → Basic** → **App Secret** → `FB_APP_SECRET`.
4. Messenger → **Access Tokens** → HausLab page-ээ холбоод **Generate token** → `FB_PAGE_TOKEN`.
5. Messenger → **Webhooks → Add Callback URL**:
   - Callback URL: `https://hauslab-bot.<таны-subdomain>.workers.dev/webhook`
   - Verify token: `FB_VERIFY_TOKEN`-тэй ижил үг
   - Page-ээ сонгоод **subscriptions**: `messages`, `messaging_postbacks`, `message_echoes`
6. Шалгах: `https://hauslab-bot.<…>.workers.dev/health` → `"ok": true`.
7. **Анхаар:** апп «Development» горимд байхад зөвхөн апп-ын админ/тестерүүд ботоос хариу авна. Олон нийтэд нээхийн тулд **App Review**-д `pages_messaging` эрхийг хүсэж, апп-аа **Live** болгоно (Meta хэдэн хоног шалгана; нууцлалын бодлогын хуудас шаардана).

## Өдөр тутам

- **Үнэ солих**: `src/business.ts` → `npx wrangler deploy`.
- **Логийг харах**: `npx wrangler tail` эсвэл Cloudflare → Workers → hauslab-bot → Logs.
- **Тест** (Claude API дуудахгүй): `npm test`.

## Зардал

Claude API-ийн төлбөр ярианы урттай пропорциональ. System prompt (~20 мянган тэмдэгт мэдлэг) кэшлэгддэг тул давтагдсан хэсэг нь хямд. `src/claude.ts`-ийн `effort: 'low'` нь чатад хангалттай, хурдан. Cloudflare Workers + Durable Objects үнэгүй багцад багтана.
