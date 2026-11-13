# DESIGN.md — TAC TAC вэб

> Энэ файл нь Claude Code (болон бусад хөгжүүлэгч) TAC TAC вэбийг үргэлжлүүлэн хөгжүүлэхэд мөрдөх дизайны дүрэм юм.
> Шинэ хуудас, компонент нэмэхдээ эндхийн токен, загвар, хэллэгийг яг хэвээр нь ашигла. Шинэ өнгө, фонт, радиус **зохиож болохгүй**.
> Эх код: Astro static сайт (`src/`), build → `dist/`. JS framework client-д ачаалахгүй.

---

## 1. Брэнд

| | |
|---|---|
| Нэр | **TAC TAC** — хоёр үг үргэлж хамт, нэг мөрөнд. «TAC»-г дангаар бичихгүй. |
| Уриа | **Илүү чанарыг илүү хямдаар.** (EN: *More quality for less*) — өөрчлөхгүй, товчлохгүй. |
| Чиглэл | Амины орон сууц (АОС), зуслангийн байшинд зориулсан **нарны эрчим хүч, агааржуулалт, АОС-ын шинэлэг шийдлүүдийг цаг алдалгүй нийлүүлэх**. |
| Одоогийн бүтээгдэхүүн | Airwoods нэг өрөөний агааржуулагч: ECO-Comfort Plus, ECO-PAIR 1.2, ECO-LINK, ECO-PAIR. Нарны эрчим хүч, АОС-ын шийдэл — «удахгүй». |
| Өнгө аяс | Цэвэр, албан ёсны, орчин үеийн. Apple маягийн том typography, их зай, гүйлгэхэд аажмаар гарч ирэх хөдөлгөөн. |
| Ирээдүй | Бүтээгдэхүүн, шийдлийн тоо **олширно** — бүтэц бүр шинэ карт/хуудас нэмэхэд бэлэн байх ёстой. |

---

## 2. Өнгө

Цөөн өнгө = албан ёсны. **Хоёр брэнд өнгө + саармаг.** Шинэ өнгө нэмэхгүй.

```css
:root {
  /* брэнд */
  --brand:        #12302A; /* Ойн ногоон — лого, үндсэн товч, бараан хэсгүүд */
  --brand-hover:  #1D4A40;
  --brand-tint:   #DCE7E1; /* "Борлуулж байна" badge, зургийн placeholder */
  --sun:          #E9A23B; /* Нарны шар — ЗӨВХӨН accent дүүргэлт */
  --sun-ink:      #8A5208; /* шар өнгөтэй ТЕКСТ (overline) цайвар дэвсгэр дээр */

  /* саармаг */
  --paper:        #F6F4EE; /* хуудасны дэвсгэр */
  --surface:      #FFFFFF; /* карт */
  --surface-sunk: #ECE8DF; /* placeholder, "удахгүй" badge */
  --line:         #D9D4C7; /* хуваах шугам */
  --line-soft:    #E6E1D6; /* картын хүрээ */
  --line-strong:  #C9C4B8; /* hover хүрээ, dashed карт */
  --ink:          #13201C; /* үндсэн текст */
  --ink-muted:    #55625C; /* туслах текст */

  /* бараан (brand) дэвсгэр дээрх текст */
  --on-brand:        #FFFFFF;
  --on-brand-muted:  #C8D6D0;
  --on-brand-subtle: #A9BDB5;
}
```

**Дүрэм**
- Харьцаа: ~75% `paper`/`surface`, ~20% `ink`/`brand`, ≤5% `sun`.
- `--sun` нь цагаан дээр **текст болохгүй** (2.2:1). Шар текст хэрэгтэй бол `--sun-ink`. Бараан `--brand` дэвсгэр дээр `--sun` текст/тоо болно (6.5:1).
- `--sun` хэрэглэх газар: лого дахь А-ийн гэрэл, бараан хэсгийн том тоо (01, 75 сек, 97%), CTA доторх «Одоо залгах» товч, жижиг цэг/badge. Нэг дэлгэцэнд 1–2 удаа.
- Бүтээгдэхүүний ангиллыг өнгөөр биш **текстээр** (overline, badge) ялгана.
- Градиент, сүүдэр ихтэй "AI" маяг, цэнхэр-ягаан холимог хэрэглэхгүй. Цорын ганц градиент: зураг дээрх текстийн доорх бараан scrim (`linear-gradient(180deg, rgba(10,20,17,0) 35%, rgba(10,20,17,.75) 100%)`).
- Онцгой тохиолдол: ECO-Comfort Plus-ийн 5 горимын гэрлийн өнгө (`#2E9D5A` ногоон, `#2F6FD0` цэнхэр, `#E9A23B` шар, `#7B4FC9` ягаан, `#C8362B` улаан) — зөвхөн 12px цэг хэлбэрээр, бүтээгдэхүүний бодит LED-ийг илэрхийлнэ.

---

## 3. Үсгийн хэв маяг

Фонтууд `public/assets/fonts/` дотор (Latin + Кирилл subset, woff2). Google Fonts-оос **татахгүй**.

```css
@font-face{font-family:"Inter";src:url("../fonts/Inter-Regular.woff2") format("woff2");font-weight:400}
@font-face{font-family:"Inter";src:url("../fonts/Inter-Medium.woff2") format("woff2");font-weight:500}
@font-face{font-family:"Inter";src:url("../fonts/Inter-SemiBold.woff2") format("woff2");font-weight:600}
@font-face{font-family:"Inter Display";src:url("../fonts/InterDisplay-SemiBold.woff2") format("woff2");font-weight:600}
@font-face{font-family:"Inter Display";src:url("../fonts/InterDisplay-Bold.woff2") format("woff2");font-weight:700}

--font-display: "Inter Display", Inter, sans-serif;  /* гарчиг, том тоо */
--font-sans:    Inter, "Segoe UI", Arial, sans-serif; /* бусад бүх текст */
```

| Нэр | Хэмжээ | Жин | Мөр хоорондын зай | letter-spacing | Хэрэглээ |
|---|---|---|---|---|---|
| `hero` | `clamp(52px, 8.6vw, 124px)` | Display 700 | .95 | -.045em | Нүүрний гол уриа (H1) |
| `product-hero` | `clamp(52px, 9vw, 128px)` | Display 700 | .96 | -.04em | Бүтээгдэхүүний нэр (H1) |
| `giant` | `clamp(96px, 14vw, 200px)`–`300px` | Display 700 | .9 | -.05em | Аварга тоо: −30°C, 97%, 18.9 дБ |
| `h2` | `clamp(36px, 5vw, 68px)` | Display 700 | 1.02–1.04 | -.035em | Хэсгийн гарчиг |
| `statement` | `clamp(32px, 4.6vw, 68px)` | Display 600 | 1.1 | -.03em | Том өгүүлбэр (dim→ink хөдөлгөөнтэй) |
| `h3` | 24–32px | Display 700 | 1.2 | -.02em | Карт, алхмын гарчиг |
| `stat` | 40px (жижиг) / 76px (том) | Display 700 | 1 | -.03 / -.045em | Тоон үзүүлэлт |
| `lead` | `clamp(18px, 1.6vw, 22px)` | 400 | 1.55 | — | Гарчгийн доорх тайлбар |
| `body` | 16–19px | 400 | 1.55–1.65 | — | Үндсэн текст |
| `small` | 14–15px | 400/500 | 1.5 | — | Картын тайлбар, nav |
| `overline` | 13px | 600 | — | .16–.18em, ТОМ ҮСЭГ | Хэсгийн шошго, `--sun-ink` (бараан дээр `--sun`) |
| `badge` | 11–12px | 600 | — | .08em, ТОМ ҮСЭГ | Статус шошго |

**Дүрэм**
- Гарчиг өгүүлбэрийн дүрмээр (эхний үсэг том). ТОМ ҮСЭГ зөвхөн overline/badge-д.
- Гарчгийн 2-р мөрийг `--ink-muted` өнгөөр хийж болно (нүүрний H1: «илүү хямдаар.»).
- Тоо + нэгж хооронд зай: `20 м³/цаг`, `300 Вт`. Хасах тэмдэг `−` (U+2212): `−30°C`.

---

## 4. Зай, радиус, сүүдэр

```css
--container: 1280px;      /* үндсэн өргөн; зураг/hero frame 1360px; spec хүснэгт 960–1080px */
--gutter: 24px;           /* хажуугийн padding, бүх өргөнд */
--section-y: 160px;       /* хэсэг хоорондын зай (120–168px) */
--gap-card: 20px;         /* картуудын grid gap (stat-д 16px) */

--radius-pill: 999px;     /* бүх товч, badge, chip */
--radius-sm: 18px;        /* hero дээрх glass шошго */
--radius-md: 24px;        /* hero/зургийн frame, жижиг карт */
--radius-lg: 28px;        /* стандарт карт, stat, tile */
--radius-xl: 32px;        /* том зураг tile, CTA блок (36px) */

--shadow-hover: 0 24px 48px -24px rgba(19,32,28,.35);  /* зөвхөн hover */
```

- Картыг **сүүдрээр биш** 1px `--line-soft` хүрээгээр ялгана. Сүүдэр зөвхөн hover үед.
- Анхаар: брэнд системийн (`TAC TAC` Design System) радиус 2/4/8px — хэвлэмэл, албан бичигт. **Вэб** илүү зөөлөн, орчин үеийн 24–32px радиус ашиглана. Вэб дээр энэ файлын утгыг мөрд.

---

## 5. Layout

- Хуудас бүр: `max-width: 1280px; margin: 0 auto; padding: 0 24px`.
- Responsive: media query-ээс илүү **`flex-wrap` + `flex: 1 1 <basis>px; min-width: 0`** болон `grid-template-columns: repeat(auto-fit, minmax(<min>px, 1fr))` ашигла.
- Fluid хэмжээ: `clamp()`. `vw`-г зөвхөн `clamp` дотор.
- Ганц media query: `@media (max-width: 860px) { .navlinks{display:none} .stick{position:static} }`.
- Хэвтээ гүйлгэх мөр (`.rail`): `scroll-snap-type: x mandatory`, scrollbar нуух, карт `flex: 0 0 360px`, зүүн padding контейнертэй тэгшлэх: `padding-left: max(24px, calc((100% - 1232px) / 2))`.
- Утасны өргөн (390px) дээр хэвтээ scroll **гарах ёсгүй** (`.rail` болон хүснэгтийн `overflow-x:auto` хайрцагнаас бусад).

---

## 6. Компонентууд

Бүгдийг одоогийн HTML-ээс хуулж ашигла. Доорх нь заавал хадгалах шинжүүд.

### Header
- `position: sticky; top: 0; z-index: 20`; дэвсгэр `rgba(246,244,238,.78)` + `backdrop-filter: saturate(1.5) blur(18px)`; доод хүрээ `rgba(19,32,28,.08)`.
- Зүүнд лого (`assets/img/tac-primary.svg`, өндөр 22px) → nav линкүүд (14px/500, `--ink-muted`, hover `--ink`) → баруун талд pill товч.
- Бүтээгдэхүүний хуудсанд доор нь 2-р мөр (sub-nav): бүтээгдэхүүний нэр (Display 700, 17px) + `#features · #modes · #specs`.
- Нүүр хуудсанд header-ийн дээр мэдэгдлийн мөр (`--brand` дэвсгэр, 13px, линк нь `--sun`).

### Товч
| Төрөл | Загвар |
|---|---|
| Primary | `background:--brand; color:#fff; font:600 16px; padding:16px 28px; radius:999px` |
| Secondary | `background:#fff; color:--brand; border:1px solid --line` |
| Text link | `color:--brand; 600`, ард нь `→` (hover үед 4px баруун тийш) |
| Accent (зөвхөн бараан CTA дотор) | `background:--sun; color:--brand` |
| Nav товч | 14px, `padding:10px 18px` |

Товчийн текст үйл үгээр, богино: «Үнийн санал авах», «Зөвлөгөө авах», «Одоо залгах», «Дэлгэрэнгүй үзэх».

### Карт (`.lift`)
- `background:#fff; border:1px solid --line-soft; radius:28px; overflow:hidden`.
- Hover: `translateY(-6px)` + `--shadow-hover` + хүрээ `--line-strong`; доторх зураг `.cimg` `scale(1.05)` (1s ease).
- Бүтэц: зураг (4/3 эсвэл 280px) → padding 26–28px → [model overline + badge] → нэр (Display 26–30px) → 1 мөр тайлбар → «Дэлгэрэнгүй →».
- "Удахгүй" бүтээгдэхүүн: бараан (`--brand`) карт эсвэл `--surface-sunk` placeholder + шугаман SVG дүрслэл.
- Ирээдүйн бүтээгдэхүүнд: dashed карт (`1.5px dashed --line-strong`) «Шинэ шийдлүүд удахгүй».

### Badge / chip
- Badge: pill, 11–12px/600, ТОМ ҮСЭГ. «БОРЛУУЛЖ БАЙНА» = `--brand-tint` + `--brand`; «ТУН УДАХГҮЙ» = `--sun` + `--brand`; «УДАХГҮЙ» = `--surface-sunk` + `--ink-muted`; «ШИНЭ» = хүрээтэй `--sun-ink`.
- Chip (онцлог жагсаалт): `border:1px solid --line; radius:999px; padding:8px 14px; 14px/500`.

### Stat tile
- Цагаан карт (radius 28, padding 44px 32px) + том тоо (Display 76px) + 16px тайлбар.
- Мөрийн сүүлийнх нь бараан (`--brand` дэвсгэр, тоо `--sun`).

### Бараан хэсэг (dark band)
- `background:--brand; padding:150–160px 24px`. Overline `--sun`, текст `--on-brand-muted`, том тоо `--sun` эсвэл цагаан.
- Жагсаалт: мөр бүр `border-bottom:1px solid rgba(255,255,255,.14)`, эхэнд нь `--sun` өнгийн богино үг.

### Split section (тоо + зураг)
- Хоёр багана `flex:1 1 440px`, gap 72px. Нэг талд overline → giant тоо → h2 → тайлбар → chip-үүд. Нөгөө талд цагаан (эсвэл `--ink`) дөрвөлжин tile (`aspect-ratio:1/1; radius:32px`) дотор бүтээгдэхүүний хэсгийн зураг.
- Ээлжлэн солих: дараагийн хэсэгт `flex-wrap: wrap-reverse`.

### Sticky scrollytelling
- Зүүн талд `.stick` (`position:sticky; top:120–140px`) зураг эсвэл гарчиг, баруун талд 3–5 алхам (gap 140–150px), алхам бүр `.rv`.

### Тоон алхам (process)
- Дээр нь 1px `--ink` шугам, доор нь 4 багана: `01` (14px `--sun-ink`) → h3 26px → 16px тайлбар.

### Үзүүлэлтийн хүснэгт
- `<table class="tbl">` `overflow-x:auto` хайрцаг дотор. Эхний багана зүүн тийш `--ink-muted`, утгууд баруун тийш 600. Толгой мөр доороо 1px `--ink`, бусад мөр `--line`.
- Доор нь эх сурвалж: «Эх сурвалж: Airwoods бүтээгдэхүүний каталог · ErP 2018 стандарт хангасан.»

### CTA блок
- `--brand` дэвсгэр, radius 32–36px, padding `clamp(48px, 7vw, 104px)`. Зүүнд гарчиг + тайлбар, баруунд «УТАС» overline → `9911-4929` (Display 40–44px, `tel:+97699114929`) → accent товч.

### Footer
- Дээд хүрээ `--line`. 4 багана (Лого+уриа · Шийдлүүд · Компани · Холбоо барих), доор нь © мөр.

---

## 7. Хөдөлгөөн (motion)

CSS **scroll-driven animation** (`animation-timeline: view()`) + Safari-д зориулсан IntersectionObserver fallback (`public/assets/js/motion.js`). JS framework хэрэглэхгүй.

| Класс | Үйлдэл | animation-range |
|---|---|---|
| `.rv` / `.rv2` / `.rv3` | доороос 48px дээш + fade (шатлан) | entry 0/8/16% → cover 28/36/44% |
| `.reveal-frame` | `clip-path: inset(6% 8% round 48px)` → бүтэн, scale .97→1 | entry 0% → cover 50% |
| `.zoom` | зураг `scale(1.22)` → 1 | cover 0% → 100% |
| `.dim` | текст `#CFCABE` → `--ink` | entry 30% → cover 55% |
| `.stat` | fade + 40px + scale .95→1 | entry 0% → cover 35% |
| `.giant` | scale .7→1, letter-spacing .04em→-.05em | entry 0% → cover 50% |
| `.spin` | rotate -25°→20°, scale .85→1.05 | cover 0–100% |
| `.float` | translateY 80px → -80px | entry 0% → exit 100% |
| `.line` | `scaleX(0→1)`, origin left | entry 20% → cover 50% |

**Дүрэм**
- Бүх keyframe-ийг `@supports (animation-timeline: view()) { .motion .xxx {…} }` дотор бич. Root элементэд `class="motion"`.
- Fallback: `motion.js` дэмжлэггүй хөтөч дээр `<html class="io">` нэмж, `.rv,.rv2,.rv3,.stat,.giant` дээр `.in` класс тавина (transition .9s `cubic-bezier(.2,.7,.2,1)`).
- Hover easing: `cubic-bezier(.2,.7,.2,1)`, 0.3–0.5s.
- Хөдөлгөөн агуулгыг нуух ёсгүй: JS/animation ажиллахгүй бол бүх зүйл харагдах ёстой.
- `prefers-reduced-motion: reduce` үед `.motion` классыг авах (шинэ код бичихдээ нэм).
- **Задардаг харагдац** (`explode` хэсэг, `src/components/product/Explode.astro`): гүйлгэхэд угсарсан зураг → эд ангиуд салж гарна → алхам бүрт нэг эд анги томорч тайлбартайгаа гарна. Эх сурвалж нь нэг задалсан render-ийг (тунгалаг фонтой) эд анги бүрээр нь хайчилсан WebP-үүд. Хуудас бүрт **нэг** удаа, гол бүтээгдэхүүнд л хэрэглэ. JS-гүй/reduced-motion үед статик задалсан зураг + бүх тайлбар харагдана.

---

## 8. Зураг ба icon

- Бүтээгдэхүүний зургууд `src/assets/products/<slug>/`, нүүрнийх `src/assets/home/`. Astro `<Image>` нь WebP + srcset автоматаар үүсгэнэ. Эх зургийг урт талаар нь ≤2400px болгож оруулна (цагаан фонтойг тунгалаг WebP, интерьерийг JPG). `public/assets/img/`-д зөвхөн лого болон og:image үлдэнэ. Нэршил: `hero-*` (lifestyle том), `life-*` (бүтээгдэхүүний орчин), `c-*` / `p2-*` / `p3-*` / `p4-*` (бүтээгдэхүүний эд анги — цагаан дэвсгэртэй).
- Одоогийн зургууд Airwoods каталогоос — бага нягтралтай. Бодит production-д нийлүүлэгчийн өндөр нягтралтай (≥2400px) зургаар солих. WebP/AVIF + `srcset` нэм.
- Lifestyle зураг: `object-fit: cover` + `object-position`-оор нүүр/бүтээгдэхүүнийг төвд байлга.
- Эд ангийн зураг: цагаан (эсвэл `--ink`) дөрвөлжин tile дотор 60–80% өргөнтэй, голлуулж.
- Icon: inline SVG, stroke 1.6–1.75, `stroke-linecap/linejoin: round`, өнгө `--brand`. Emoji хэрэглэхгүй.
- Placeholder дүрслэл (нарны хавтан, байшин): шугаман SVG — stroke `#7CC2A8` (бараан дээр) эсвэл `--brand`, нэг `--sun` дүүргэлттэй хэлбэр.
- Лого: зөвхөн `tac-primary.svg` (цайвар дэвсгэр), `tac-reversed.svg` (ногоон дэвсгэртэй). Логог дахин зурж, өнгийг нь өөрчлөхгүй.

---

## 9. Хэл, хэллэг (Монгол)

Орчуулгын маягийн биш, **ярианы, утгачилсан Монгол хэллэг**. «Та» гэж хүндэтгэлтэй, богино өгүүлбэр.

| ✗ Бүү бич | ✓ Ингэж бич |
|---|---|
| гэр хороолол | **амины орон сууц (АОС)** |
| дулаан сэргээлт / regeneration | **дулаан хэмнэлт**, «дулаанаа хэмнэнэ» |
| сэргээх горим | **дулаан хэмнэх горим** |
| температурын өсөлт | **агаарыг дулаацуулах хэмжээ** |
| диаметр | **голч** |
| тэжээл | **тэжээлийн хүчдэл** |
| IP зэрэглэл | **чийгнээс хамгаалах зэрэг** |
| SEC анги | **эрчим хүчний анги (SEC)** |
| Хүйтэнд ч зогсохгүй | **Хахир хүйтэнд ч зогсохгүй** |
| W, dB, CMH, V, Hz | **Вт, дБ, м³/цаг, В, Гц** |
| L/M/H | **бага/дунд/их** |

**Хэв маягийн жишээ (энэ түвшинд бич)**
- «Өвөлдөө цонх онгойлгох хэрэггүй.»
- «Хананд ганц нүх. Агаар ээлжлэн орж гарна. Дулаан нь гэртээ үлдэнэ.»
- «Өөрөө халаагууртай тул Монголын хахир өвөлд ч зогсолтгүй ажиллана.»
- «Гэртээ тохирох шийдлээ хамт сонгоё.»

**Дүрэм**
- Ашиг тусыг айлын амьдралаар илэрхийл, тоог баталгаа болгон дагуул.
- Тоо баримт зөвхөн нийлүүлэгчийн каталогоос. **Таамаг тоо, «хамгийн шилдэг», «№1» бичихгүй.**
- Батлагдаагүй мэдээллийг `[батлах]` гэж тэмдэглэ (одоогоор: «Airwoods албан ёсны борлуулагч», «хосоор ажиллуулах» зөвлөмж). `info@tactac.mn` — түр хаяг.
- Холбоо барих утас: **9911-4929** (`tel:+97699114929`).

---

## 10. Хуудасны бүтэц, файл

Төсөл **Astro** (static build) дээр. `npm run dev` → http://localhost:4321, `npm run build` → `dist/`.

```
/
├─ src/
│  ├─ pages/index.astro             нүүр
│  ├─ pages/[slug].astro            бүтээгдэхүүний template (JSON бүрээс нэг хуудас)
│  ├─ content/products/*.json       бүтээгдэхүүн бүрийн агуулга (файлын нэр = URL)
│  ├─ content.config.ts             бүтээгдэхүүний schema (хэсгийн төрлүүд)
│  ├─ components/                   Header, Footer, ContactCta, ProductCard
│  ├─ components/product/           ProductHero, Band, Split, Tiles, StickyList, Facts, Specs
│  ├─ layouts/Base.astro            <head>, .motion root, motion.js
│  ├─ styles/site.css               бүх токен (:root), класс, keyframe
│  └─ data/site.ts                  утас, имэйл, уриа
├─ public/                          favicon-ууд + assets/{fonts,img,js/motion.js} (өөрчлөлтгүй хуулагдана)
└─ legacy/                          хуучин static HTML (харьцуулах зорилгоор; дараа нь устгана)
```

**Нүүр хуудасны дараалал:** мэдэгдлийн мөр → header → hero (overline pill · H1 уриа · lead · 2 товч) → `.reveal-frame` том зураг + glass шошго → statement (3 мөр `.dim`) → **Шийдлүүд** (01 Агааржуулалт · 02 Нарны эрчим хүч · 03 АОС-ын шийдэл) → **Хэрхэн ажилладаг** (бараан, sticky) → онцлох бүтээгдэхүүн + 4 stat → **Бүтээгдэхүүн** (`.rail`) → байгалийн зураг band → **Үйлчилгээ** (4 алхам) → CTA → footer.

**Бүтээгдэхүүний хуудасны дараалал (template):** header + sub-nav → hero (`AIRWOODS · MODEL` overline · нэр · 2 мөр тайлбар · 2 товч) → `.reveal-frame` зураг + 4 stat мөр → бараан giant-тоо хэсэг → 2× split section (ээлжлэн) → «Нарийн шийдлүүд» tile grid → горим/загварын sticky жагсаалт → `#specs` хүснэгт → CTA («<Нэр>-ийн үнийн санал аваарай») → «Бусад бүтээгдэхүүн» → footer.

### Шинэ бүтээгдэхүүн нэмэх
1. `src/content/products/` дотор одоогийн JSON-оос хуулж `eco-xxx.json` үүсгэ (файлын нэр = `/eco-xxx/` URL). `order`-оор дараалал тогтооно.
2. `sections` массивт хэсгүүдээ template дарааллаар өг: `band` · `split` (2 удаа, хоёр дахь нь `"reverse": true`) · `tiles` · `list` · `facts`. Sub-nav-д гарах хэсэгт `"nav": { "id": "features", "label": "Онцлог" }`.
3. Нүүрний `.rail` карт, бусад хуудасны «Бусад бүтээгдэхүүн» **автоматаар** нэмэгдэнэ — гараар засах зүйлгүй.
4. Үзүүлэлтийг каталогоос яг хуулж (`specs.rows`), нэгжийг §9-ийн дагуу Монголчил. Schema алдаатай бол `npm run build` зогсож, аль талбар буруу байгааг хэлнэ.
5. Шинэ **шийдэл** (жишээ нь Нарны эрчим хүч) нээгдэхэд: «Шийдлүүд» картын badge-ийг «БОРЛУУЛЖ БАЙНА» болгож, линк өг; footer-ийн «(удахгүй)»-г ав.

---

## 11. Хүртээмж

- Текстийн контраст ≥ 4.5:1 (том текст ≥ 3:1). `--ink-muted` цайвар дээр 5.8:1, `--on-brand-muted` бараан дээр ~9:1.
- Бодит `<a href>`, `<button>`; div дээр onClick хийхгүй. Focus: `outline:2px solid --brand; outline-offset:3px`.
- Зураг бүрт Монгол `alt`; гоёлын SVG-д `aria-hidden="true"`.
- `<html lang="mn">`. Touch target ≥ 44px.

---

## 12. Шалгах жагсаалт (commit-оос өмнө)

- [ ] Шинэ өнгө/фонт/радиус нэмээгүй, зөвхөн §2–4-ийн утга.
- [ ] «TAC TAC» хоёр үгээрээ, уриа өөрчлөгдөөгүй.
- [ ] «Гэр хороолол», «сэргээлт», англи нэгж (W, dB) үлдээгүй.
- [ ] 1440px ба 390px өргөнд эвдрэлгүй, хэвтээ scroll байхгүй.
- [ ] Animation унтарсан үед бүх контент харагдана.
- [ ] Тоо баримт каталогтой таарна; батлагдаагүй зүйл `[батлах]`.
- [ ] Console алдаа, 404 (зураг/фонт) байхгүй.
