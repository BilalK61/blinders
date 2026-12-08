# Blinders Schoonmaakdiensten — DESIGN.md

Direction: **clean, dependable, premium-local.** A Dutch cleaning company that
looks organised and trustworthy. The brand lives in the logo: a deep navy "B"
with a spray bottle cut out, a gold swoosh, and the wordmark "Blinders" with
"SCHOONMAAKDIENSTEN B.V." between two gold rules.

Logo files (`public/brand/`):
- `wordmark.png` — navy "Blinders" wordmark with gold swoosh, transparent, without the subtitle. Navbar and anything on white.
- `wordmark-light.png` — same with navy turned white. Only on navy bands (footer).
- Always place them through `<Logo>` (`src/components/Logo.tsx`): it sets "Schoonmaakdiensten B.V." underneath as real text between two `gold-light` rules, because in the image it is unreadable at header size. Source files (not served): `brand-source/linders (2).png` (full logo), `brand-source/logo_seffaf.png` (B mark).
- `mark.png` — the navy "B" mark, transparent. Source of the favicon (`src/app/icon.png`, `favicon.ico`, `apple-icon.png` on white).

Light site only; navy is used as *bands* (top bar, hero, footer), not as a dark mode.

Tokens live in `src/app/globals.css` under `@theme`. Use the names, never raw hex.

## Color

| Token | Value | Role |
|---|---|---|
| `ink` | `#0B1424` | Body text, headings |
| `navy` | `#00143C` | Logo navy. Eyebrows, icons on light, secondary headings |
| `navy-deep` | `#000A32` | Dark band background (featured card, footer) |
| `primary` | `#00143C` | Primary buttons and links (white text 17:1) |
| `primary-hover` | `#0D2A66` | Hover/pressed for primary |
| `gold` | `#C9A04E` | Brand gold. Icons, sparkles, check circles, accents on navy. Never as text on white |
| `gold-light` | `#F0D296` | Highlight end of the gold swoosh, small accents on navy |
| `gold-text` | `#8A6420` | Gold when it must be readable on white (≈5:1); link/nav hover |
| `focus` | `#9A6B1F` | Focus outline (≥3:1 on white and on navy) |
| `paper` | `#FFFFFF` | Page background |
| `mist` | `#F2F6FA` | Alternate section background, hero logo panel |
| `line` | `#DCE3EB` | Borders, dividers |
| `muted` | `#4A5668` | Secondary text (7.4:1 on white) |
| `on-dark-muted` | `#B7C3D3` | Secondary text on navy |
| `error` | `#C62828` | Form errors |

The **gold swoosh** (`.swoosh`, dark gold → light gold → gold) echoes the logo.
Use it only as a thin decorative stroke (under the hero heading, top of the
footer) — never as a background fill and never on text.

## Typography

- **Headings:** Archivo, 800 (H1–H2) / 700 (H3–H4). Close to the wordmark's heavy geometric weight. Tight tracking (`-0.02em`).
- **Body & UI:** Plus Jakarta Sans, 400 / 500 / 600.
- **Eyebrow labels:** body font, 600, uppercase, `0.18em` tracking — echoes "SCHOONMAAKDIENSTEN BV" under the logo.

| Name | Size / line-height | Use |
|---|---|---|
| `display` | 56/60 (36/40 mobile) | Hero H1 |
| `h2` | 40/46 (30/36 mobile) | Section titles |
| `h3` | 24/30 | Card / service titles |
| `lead` | 20/30 | Hero subline, intros |
| `body` | 17/28 | Running text, max 68ch |
| `small` | 14/20 | Labels, footnotes |
| `eyebrow` | 13/16 | Section eyebrow |

## Spacing & layout

- 4px base, Tailwind scale. Common steps: 2, 3, 4, 6, 8, 12, 16, 24.
- Section padding: `py-20` desktop, `py-14` mobile.
- Content width: `max-w-7xl` (1280px) with `px-5 sm:px-8`. Text blocks `max-w-2xl`.
- Layouts are left-aligned by default; center only the final CTA.

## Shape & depth

- Radius: `sm` 6px (inputs, tags), `md` 12px (buttons, icon tiles), 16px (cards), 24–28px (hero, CTA band, large photos).
- **Leaf corner** (`rounded-leaf`): top-right `xl` 48px, other corners `sm` 6px. For the form cards, the gold intro panel, sector cards, the service photo and the photo banner. Buttons and inputs keep equal radius.
- One shadow: `card` = `0 1px 2px rgb(11 20 36 / .06), 0 8px 24px rgb(11 20 36 / .06)`. Flat borders preferred; shadow only on hover or floating elements.

## Components

- **Button CTA (offerte):** `gold` bg, `navy-deep` text, 600, radius `md`, arrow icon. Hover `gold-light`. Used for every "Offerte aanvragen".
- **Button primary:** `primary` bg, white text, 600, radius `md`, `px-6 py-3`. Hover `primary-hover`. For secondary actions on light bands. Focus: 3px `focus` outline with 2px offset. Disabled: 50% opacity, no pointer.
- **Button secondary:** white bg, `line` border, `ink` text; hover `mist`.
- **Button on dark:** white bg, `navy-deep` text.
- **Arrow link** (`ArrowLink`): semibold text + 40px round button with an arrow; on hover the circle moves 4px right and the text underlines. Tones: `light` (navy circle, gold arrow), `dark` (gold circle, on navy/photos), `gold` (navy circle, on the gold panel). For "meer over…" and secondary offerte links; the main "Offerte aanvragen" stays a gold button.
- **Link:** `primary`, underline on hover, offset 4px.
- **Input:** white, `line` border, radius `sm`, 48px tall; focus ring like buttons; error border + message in `error`.
- **Card:** only for forms (callback, quote): white, `line` border, radius `lg`. Content is lists and text, not cards.
- **Nav:** white, sticky, bottom `line` border, `<Logo>` left (wordmark 40–48px, subtitle 7–8px), gold CTA right. Mobile: menu button.
- **Diensten mega menu** (`ServicesMenu`, lg+): opens on hover or the chevron as a full-width panel under the header, with the page dimmed behind it (`navy-deep`/45). Three columns: numbered service list (active row: gold left border, `gold-text` number) + "Alle diensten" arrow link; `navy-deep` panel with title, text, up to 3 checked points, "Lees meer" arrow link and "Sluiten"; the service photo cross-fading. Hover or focus picks a service; Escape, Sluiten, click outside or tabbing away closes.
- **Footer:** `navy-deep` band, `<Logo variant="light">` (wordmark 56px, subtitle 9.5px), white / `on-dark-muted` text.

## Motion

Calm and short, like the larger Dutch cleaning companies (CSU, Asito, Gom): nothing that bounces or spins. One easing for everything: `--ease-out` (`cubic-bezier(0.22, 1, 0.36, 1)`). Classes live in `globals.css`.

- **Page load (hero):** `.enter` rises text in order (stagger with `style={stagger(n)}` from `lib/motion.ts`), `.enter-side` slides the callback card in, `.hero-photo` slowly settles the photo from 108% to 100%.
- **On scroll:** add `data-reveal` (fade + rise 24px) or `data-reveal="draw"` (line grows from the left); `<RevealObserver />` on the page triggers them once. Without JavaScript everything is simply visible.
- **Header:** gold reading-progress line and a shadow, both scroll-driven CSS (no JavaScript; absent in browsers without scroll timelines).
- **Hover:** arrows nudge 4px right, nav links get a gold underline growing from the left, footer links shift 4px, service photos cross-fade with a small zoom. Buttons press to 98% on click.
- **Menus:** the Diensten dropdown and the mobile menu fade and slide 8–12px; items follow 30ms apart.
- **Reduced motion:** `prefers-reduced-motion: reduce` switches every animation and transition off and hides the progress line.

## Imagery & icons

- Icons: Lucide-style 1.75px line icons (inline SVG), `navy` or `gold-text` on light, `gold` on navy. No emoji.
- Sparkles (4-point star) from the logo may be reused sparingly as accents.
- Photos: real work photos of the team, preferably — until then, no stock people; use clean placeholders marked `FOTO`.

## Page layout

Plain and factual, like a real Dutch cleaning company's site: contact details
always visible, what Blinders does in the first sentence, services as a
readable list, a short form near the top. No decoration standing in for
content.

1. **Top bar** (`TopBar`, ≥ md): navy-deep, 40px, phone · e-mail · hours left, region right.
2. **Header**: white, sticky, logo + nav + gold "Offerte aanvragen".
3. **Hero**: full-width band with a background photo under a navy overlay. Left: H1 = small gold-light uppercase line with the keywords ("Schoonmaakbedrijf voor kantoren, bouw en gevels") + the slogan "Schoon. Strak. Geregeld." in three large lines; gold "Offerte aanvragen" (+ phone). Right: white "Liever teruggebeld?" card (`rounded-leaf`) with `CallbackForm`.
4. **Intro panel**: gold `rounded-leaf` panel overlapping the bottom of the hero (~64px), ~62% wide on lg, the sentence naming the services and an `ArrowLink` to `#diensten`. Sits at the top of Over ons (`flow-root`).
5. **Over Blinders**: mist band.
6. **Voor wie we werken** (`SectorSlider`): navy-deep band, horizontal scroll-snap row of 4:5 photo cards, the photo darkening to navy-deep at the bottom under a one-line title (no icons), a gold progress line and round prev/next buttons.
7. **Onze diensten** (`ServiceList`): numbered list, not cards — rows `01`–`05` with the display-font title, split by `line` borders; the chosen row turns `ink`, its number and arrow `gold-text`, with a navy underline. Desktop (lg+): a sticky panel on the right shows the photo (cross-fade), title, description and an `ArrowLink` to the service page; hover or click chooses. Below lg: an accordion. `/#<id>` links open that service.
8. **Photo banner**: `rounded-leaf` photo inside the container with a navy gradient from the left, a large heading, one sentence and an `ArrowLink`.
9. **Hoe het werkt**: mist band, three steps under a 2px navy top rule, numbered "1." in `gold-text`.
10. **Offerte aanvragen**: intro, contact details as a label/value list (no icon tiles), `QuoteForm` card.
11. **Footer**, plus **mobile CTA bar** (< md).

## Copy rules

- Only facts Blinders gave. No promises ("vaste contactpersoon", "geen verrassingen") until they confirm them.
- Audience: businesses and organisations only, no private customers (owner, Dec 2026). Copy addresses companies; both forms ask for "Bedrijfsnaam" (required). Never add consumer services such as home cleaning.
- Headings say what the section is ("Onze diensten", "Hoe het werkt"), not slogans.
- No uppercase eyebrow labels above headings. No colored second line in headings.
- One action per place: "Offerte aanvragen" in header, hero, contact and the mobile bar only.

## Photos

Every competitor leads with real photos of their own staff. Until Blinders has
its own, the site uses free Unsplash photos (owner's choice, Dec 2026). They are
stored in the project, in `public/photos/` (max 2000px, JPEG), and listed in
`photos` in `src/lib/site.ts` with their source as a comment. No credit line on
the site: the Unsplash License does not require one (owner's choice).

- **Hero:** full-bleed background under a navy overlay (`bg-navy-deep/80` on
  phones; left-to-right gradient from solid navy to 25% on desktop) so white
  text stays readable.
- **Services:** 3:2 photo in the sticky panel (desktop) or under the open row
  (phones, tablets), see Onze diensten.
- No remote images: `next.config.ts` allows none.

Replace them with Blinders' own photos as soon as there are any: overwrite the
file in `public/photos/` with the same name, or change `src`. Pick photos of
real work; avoid images that look AI-generated or staged.

## Admin panel (/admin)
The admin follows the LMS design rules in `lms-design-system/DESIGN.md`, recoloured to Blinders. Tokens live in `src/app/admin-tokens.css` (scoped to `.admin-ui`), shared classes in `src/components/admin/ui.ts`.
- **Color:** accent navy `#00143c` in light, gold `#f0d296` in dark; gold tint only for things that need attention (open requests). Neutral bg `#f3f5f9`, cards white with a 1px border.
- **Theme:** light/dark chosen in the rail or tab bar, stored in localStorage `admin-theme`, falling back to the device setting.
- **Layout:** icon rail on desktop (4.5rem, opens to 15rem via the logo, stored in `admin-rail`); bottom tab bar on phones. Every page starts with `PageHeader`.
- **Shape:** controls 14px radius, cards 20px; borders instead of shadows; tabs underline with a 3px accent bar.
