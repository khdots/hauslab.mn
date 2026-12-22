# Meta App Review — `pages_messaging`

App Review давсны дараа HausLab page руу бичсэн **хэн ч** ботоос хариу авна. Одоогоор бот зөвхөн апп-ын админ, тестерүүдэд хариулж байна.

Шалгагчид англиар уншдаг тул бөглөх текстүүдийг англиар бэлдсэн. Хаалтанд байгаа утгуудыг өөрчлөхгүйгээр хуулж болно.

## 0. Эхлээд

- [ ] Сайт дээрх нууцлалын бодлого нээгдэж байгааг шалгана: `https://hauslab.kh-dots.workers.dev/privacy/`
- [ ] Хуудсанд бичсэн имэйл (`src/data/site.ts`-ийн `email`) ажиллаж байх ёстой. Шалгагч имэйл илгээж шалгаж магадгүй.
- [ ] Апп-ын дүрс: 1024×1024 PNG. `public/` доторх HausLab логог ашиглаж болно.

## 1. App settings → Basic

| Талбар | Утга |
|---|---|
| Display name | HausLab |
| App domains | `hauslab.kh-dots.workers.dev` |
| Contact email | Таны ажилладаг имэйл |
| Privacy Policy URL | `https://hauslab.kh-dots.workers.dev/privacy/` |
| User data deletion → Data deletion instructions URL | `https://hauslab.kh-dots.workers.dev/privacy/#delete` |
| Category | Business and pages |
| App icon | 1024×1024 лого |

**Save changes** дарна.

## 2. Permission хүсэх

**Messenger API Settings → 3. Complete App Review → Request permission** (эсвэл **App Review → Permissions and features**) → `pages_messaging` → **Request advanced access**.

### «How will your app use this permission?»

```
HausLab is a small Mongolian company that sells and installs home ventilation units (heat-recovery ventilators) and solar power systems. This app powers the automated customer-service assistant for our own Facebook Page, "HausLab Mongolia". The app is used only on our own Page.

When a person sends a message to our Page, the app receives it through the Messenger webhook and replies within the standard 24-hour messaging window (messaging_type RESPONSE). It answers questions about our products, prices, installation and warranty in Mongolian, asks about the customer's room or house, and recommends a suitable device. If the customer chooses to leave a phone number, the request is forwarded to our sales staff so they can call back with a quote.

The assistant identifies itself as a bot. If the customer asks for a person, has a complaint or a warranty issue, our staff are notified and reply from the Page Inbox; the bot stops replying to that person for 12 hours when a staff member writes. We never send promotional or unsolicited messages, and we only message people who have messaged our Page first.

pages_messaging is required to send these replies from our Page to the people who contact us.
```

### «Step-by-step testing instructions»

```
1. Open Messenger and send a message to the Facebook Page "HausLab Mongolia" (https://www.facebook.com/<PAGE-USERNAME>). The tester account must be added as a tester of the app, or the app must be live.
2. Send: "Сайн байна уу" (Hello). The bot replies in Mongolian, introduces itself and asks what problem you have (smoke, window condensation, stuffy room, cold, solar).
3. Send: "Цонх цантах" (window condensation). The bot recommends a suitable ventilation unit with its price and a link to the product page.
4. Send: "20 m2" (room size). The bot confirms the device fits the room and offers a free consultation.
5. Send: "Bat, 99112233, Ulaanbaatar" (name, phone, city). The bot confirms that a specialist will call. Our staff receive the request.
6. Send: "Хүнтэй ярих" (talk to a person). The bot confirms that a staff member will contact you.
The bot replies only in Mongolian; the screencast includes English captions.
```

## 3. Screencast — бичлэгийн хувилбар (1–2 минут)

Утасны дэлгэц бичих функцээр эсвэл компьютерийн Messenger дээр бичнэ. Meta бичлэгт **англи тайлбар** (caption) байхыг шаарддаг. Видео засварлах програмаар (CapCut г.м.) доорх англи текстийг тус бүрийн хэсэгт нэмнэ.

| # | Дэлгэцэнд юу хийх | Англи caption |
|---|---|---|
| 1 | Facebook-ийн HausLab page-ийг нээгээд **Message** товч дарна | A customer opens the HausLab Mongolia Facebook Page and starts a Messenger conversation. |
| 2 | «Сайн байна уу» гэж бичнэ → ботын хариу | The app receives the message via webhook and replies using pages_messaging. The assistant greets the customer and asks about their problem. |
| 3 | «Цонх цантах» → бот төхөөрөмж санал болгоно | The customer describes window condensation. The assistant recommends a suitable ventilation unit with its price. |
| 4 | «20 m2» → хариу | The assistant asks about the room size and confirms the unit fits. |
| 5 | «Бат, 99112233» → бот баталгаажуулна | The customer leaves a phone number. The assistant confirms a specialist will call back. |
| 6 | Telegram channel-д 🟢 мэдэгдэл ирснийг харуулна | Our staff receive the request and call the customer. |
| 7 | Page Inbox-оос өөрөө нэг хариу бичнэ | A staff member can reply from the Page Inbox at any time; the bot then stops replying to this person. |

## 4. Илгээх

**Submit for review** дарна. Шалгалт ихэвчлэн хэдэн хоногоос 2 долоо хоног үргэлжилнэ.

- Meta **Business verification** шаардвал: компани хараахан бүртгэгдээгүй тул Newsonic LLC-ээр эсвэл компани бүртгэгдсэний дараа хийнэ.
- Татгалзвал Meta шалтгааныг бичдэг. Тэр текстийг илгээвэл засварыг бэлдэж өгнө.
- Зөвшөөрсний дараа апп-ын дээд хэсгийн **App Mode**-ийг **Development → Live** болгоно.
