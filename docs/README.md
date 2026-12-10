# HSC Hype Site: Design Implementation Specs

Implementation specs for the **High School Camp (HSC)** marketing site, taken from Figma. The target stack is **Next.js + Tailwind CSS**.

| File | Contents |
|---|---|
| [README.md](README.md) | Scope, sources, conventions, design tokens, **open questions** |
| [layout.md](layout.md) | Page structure, section dimensions, spacing and positioning for every page |
| [components.md](components.md) | Every component set: anatomy, variants, states and where it is used |
| [responsive.md](responsive.md) | What the design defines about resizing, and what it does not |
| [assets.md](assets.md) | Fonts, photos, vectors and icons, with export status |
| `screenshots/` | Full-page renders of each in-scope frame (1× scale, 1728 px wide) |
| `assets/images/` | Source photos exported from Figma (see assets.md) |

---

## 1. Scope

**Source file:** [HSC Hype Site](https://www.figma.com/design/n9UhKIQ9lMyYH2O8P5BLja/HSC-Hype-Site?node-id=0-1), page **"HSC"**
**In scope:** everything inside the frame **"Claude"** ([`420:12377`](https://www.figma.com/design/n9UhKIQ9lMyYH2O8P5BLja/HSC-Hype-Site?node-id=420-12377)). Nothing outside that frame is documented, including the "Drink Bar" page.

### Pages

| Page | Figma frame | Node | Size | Screenshot |
|---|---|---|---|---|
| Homepage | HSC Homepage (1728 x H) | [`332:2185`](https://www.figma.com/design/n9UhKIQ9lMyYH2O8P5BLja/HSC-Hype-Site?node-id=332-2185) | 1728 × 3810 | [page-homepage.png](screenshots/page-homepage.png) |
| Past Years: 2024 | HSC Past Years 2024 (1728 x H) | [`341:6245`](https://www.figma.com/design/n9UhKIQ9lMyYH2O8P5BLja/HSC-Hype-Site?node-id=341-6245) | 1728 × 3332 | [page-past-years-2024.png](screenshots/page-past-years-2024.png) |
| Past Years: 2025 | HSC Past Years 2025 (1728 x H) | [`380:9897`](https://www.figma.com/design/n9UhKIQ9lMyYH2O8P5BLja/HSC-Hype-Site?node-id=380-9897) | 1728 × 3374 | [page-past-years-2025.png](screenshots/page-past-years-2025.png) |
| Past Years: 2026 | HSC Past Years 2026 (1728 x H) | [`384:10320`](https://www.figma.com/design/n9UhKIQ9lMyYH2O8P5BLja/HSC-Hype-Site?node-id=384-10320) | 1728 × 3359 | [page-past-years-2026.png](screenshots/page-past-years-2026.png) |

The three Past Years pages have **identical structure**: all 76 layers match one for one. Only colors, images, copy and three font sizes differ. Build them as **one route template plus a per-year theme/content object**. The full diff is in [layout.md → Past Years theme table](layout.md#past-years-per-year-theme).

### Components (21 sets, all inside the "Claude" frame)

Action Banner · Action Banner Buttons · Main Navigation · Main Nav Buttons · Register Nav Button · Footer Banner · Footer Banner Segment · Footer Nav Buttons · When Box · Where Box · Testimony Frame · Scroll Buttons · Scroll Button Bar · Email Bar · Email Text Input · Email Button · Email Feedback Text · HSC Archive Buttons · Play Bar · Button (Play/Pause) · Progress Indicator. See [components.md](components.md).

---

## 2. Conventions in these docs

| Marker | Meaning |
|---|---|
| (no marker) | **Explicit.** Read directly from Figma layer properties |
| **[Inferred]** | Implied by layer names, layout or screenshots, but not defined as data in Figma. Confirm before building |
| **⚠ Q-n** | **Open question.** Needs a designer decision. Numbered to match [§5](#5-open-questions-for-the-designer) |

- **Units:** Figma px at a 1728 px design width. Convert with `rem = px / 16`. Spacing and type tables list px; rem is given where it matters.
- **Figma auto-layout → CSS:** `FILL` = `flex: 1` / `w-full`; `HUG` = size to content; `FIXED` = explicit size; `SPACE_BETWEEN` = `justify-between`; `main=MAX` = content aligned to the end of the main axis (`justify-end`).
- **Node IDs** like `334:4755` open in Figma as `…?node-id=334-4755`.
- **Blend modes** are explicit Figma properties and change how colors render. Where one is used, the doc lists the rendered result.

---

## 3. Existing project code and tokens

- **No application code exists yet.** The working directory only contains these specs, so there are no existing React components or Tailwind config to reuse. Every component in [components.md](components.md) is net-new, and the reuse notes there are about reuse *within* this design.
- **Figma variables:** none. The file has 0 variable collections.
- **Figma styles:** the file defines 11 paint styles (e.g. `Main #D4FF00`, `Background #0F121B`), 6 text styles (e.g. `Nav`, `Button`, `Banner`) and 1 effect style (`Ink Bleed`). **None of them are applied to any layer in scope.** The colors in these pages are all raw hex values, and none match those paint styles. **Do not use the file's styles as tokens.** ⚠ Q-1

---

## 4. Proposed design tokens [Inferred]

Figma does not define these as tokens. They are the raw values the design actually uses, grouped and named here to help with Tailwind theme setup. Final names and structure are up to the developers.

### 4.1 Typography

| Role | Family | Weight/style | Size (px / rem) | Line height | Letter spacing | Case | Used in |
|---|---|---|---|---|---|---|---|
| Display XL | Bacalar Ultra Expanded | Regular | 96 / 6 | 100% | 0 | UPPER | Homepage hero title, 2024 cover title |
| Display L | Bacalar Ultra Expanded | Regular | 72 / 4.5 | 100% | 0 | UPPER | 2025 / 2026 cover title |
| Display M | Bacalar Ultra Expanded | Regular | 56 / 3.5 | auto | 0 | UPPER | "WHAT IS HSC?" |
| Display S | Bacalar Ultra Expanded | Regular | 48 / 3 | auto | 0 | — | Countdown numbers |
| Heading L | Bacalar Ultra Expanded | Regular | 36 / 2.25 | auto | 0 | UPPER | "Testimonies", "Lil' Memories", Soundtrack title (32 on 2026, ⚠ Q-14) |
| Banner | Bacalar Ultra Expanded | Regular | 28 / 1.75 | auto | 0 | UPPER | Action Banner ticker |
| Heading S | Bacalar Ultra Expanded | Regular | 24 / 1.5 | auto | 0 | UPPER | "REGISTER NOW" button |
| Nav CTA | Bacalar Ultra Expanded | Regular | 20 / 1.25 | auto | 0 | UPPER | "REGISTER" nav button |
| Footer heading | Bacalar Ultra Expanded | Regular | 14 / 0.875 | auto | 0 | — | Footer column headings |
| Box title | Bacalar Extra Expanded | Regular | 36 / 2.25 (ordinal "TH": 24) | auto | 0 | UPPER | When / Where boxes |
| Archive title | Bacalar Expanded | Regular | 16 / 1 | auto | 0 | UPPER | "HSC/24" in archive buttons |
| Body L semibold | Ubuntu Sans | SemiBold | 24 / 1.5 | 150% | 0 | — | Perk card labels |
| Quote | Ubuntu Sans | SemiBold Italic | 24 / 1.5 | 150% | 0 | — | Past Years verse |
| Playlist title | Ubuntu Sans | SemiBold | 24 / 1.5 | auto | 0 | — | "HSC/24 Playlist" |
| Body | Ubuntu Sans | Regular | 16 / 1 | 150% | 0 | — | Section descriptions |
| Body semibold | Ubuntu Sans | SemiBold | 16 / 1 | 150% / auto | 0 | — | Testimony name, countdown units |
| Testimony quote | Ubuntu Sans | Medium Italic | 16 / 1 | 150% | 0 | — | Testimony cards |
| Body S | Ubuntu Sans | Regular | 14 / 0.875 | 150% / auto | 0 | — | Footer blurb, email placeholder, feedback |
| Link S | Ubuntu Sans | Medium | 14 / 0.875 | auto / 150% | 0 | — | Footer links, scroll-bar CTA text |
| Caption | Ubuntu Sans | Regular | 12 / 0.75 | 150% | 0 | — | Spotify legal |
| Mono nav | Ubuntu Sans Mono | Medium | 24 / 1.5 | auto | 0 | UPPER | Main nav labels |
| Mono M | Ubuntu Sans Mono | Regular | 16 / 1 | auto | 0 | UPPER* | Archive eyebrow / subtitle, verse reference |
| Mono button | Ubuntu Sans Mono | SemiBold | 14 / 0.875 | auto | 0 | UPPER | "GET A REMINDER", banner buttons |
| Mono S | Ubuntu Sans Mono | Regular / Medium | 14 / 0.875 | auto | 0 | — | Footer banner text, legal line |
| Mono XS button | Ubuntu Sans Mono | SemiBold | 12 / 0.75 | auto | 0 | UPPER | "SUBMIT YOUR OWN!" |
| Mono XS label | Ubuntu Sans Mono | Medium | 12 / 0.75 | auto | **20%** | — | Countdown labels ("THE", "COUNTDOWN"…) |
| Mono XS | Ubuntu Sans Mono | Regular | 12 / 0.75 | 150% / auto | 0 | UPPER* | Testimony meta, "PLAY :" |
| Glyph | Inter | Medium | 24 / 36 | auto | 0 | — | "→" "←" "↓" arrow glyphs |
| Lead | Inter | Medium | 20 / 1.25 | auto | 0 | — | "It is simply good for the soul…" ⚠ Q-12 |
| Banner tag | Comba | Bold Ultra Wide | 14 | 120% | 0 | — | "/24" in footer banner tag |

\* UPPER on some instances only. The per-component tables give exact values.

### 4.2 Color palette (all hex values used in scope)

| Group | Values (usage) |
|---|---|
| Neutrals | `#000000` (text, buttons) · `#131313` (black hover) · `#161616` (vinyl disc) · `#FFFFFF` · `#EEEEEE` (image placeholder, homepage canvas) · `#F5F5F5` · `#D4D4D4` (light hover) · `#D5D5D5` (Spotify placeholder) · `#D8D8D8` / `#E0E0E0` (placeholder icon stroke) · `#B0B0B0` · `#505050` / `#827993` (disabled archive) · `#6C6C6C` / `#898989` (disabled pause) |
| Electric blue | `#0055FF` (Action Banner, Perks bg) · `#0038A8` (perk card) · `#002A7D` (nav logo button) |
| Deep purple | `#1E0051` (footer, testimony box, archive default) · `#2E0080` (archive hover, footer wordmark) · `#3F00AE` (badge star, nav hover, segment text) · `#3F05A3` (2024 scroll bar) · `#5D00FF` (Where box, email input, logo, testimony name) · `#5200E2` / `#5400E9` / `#591EC2` · `#8B49FF` (input focus ring) |
| Cyan | `#27D7FF` (hero title/button, nav "Past Years", left arrow) · `#00D0FF` (right arrow) · `#00C0EB` (arrow hover) · `#77FFFA` · `#469BFF` · `#00A1C5` / `#006F88` (current-year banner segment) |
| Yellow | `#FFD437` (Testimony bg, nav "Fun Things", 2024 theme) · `#F2C925` · `#F3C300` (homepage scroll bar) · `#FFD942` (quote mark) |
| Pink | `#FF4DE7` (nav "About HSC", submit, play) · `#FF3AE5` / `#EF00CF` (footer marquee) · `#E927CE` / `#E000C2` / `#C700AC` (play states) · `#FF00DD` |
| Orange / red | `#FF3C00` (countdown 1, When box, error text) · `#E63600` · `#CD3000` · `#B42A00` · `#EE3800` · `#7A0800` (nav "Past Years" hover/active) |
| Green | `#244209` (nav "About" hover, submit hover) · `#54D316` · `#00FF5E` (success text) · `#E1FFAE` (badge) |
| Year themes | See [layout.md → Past Years theme table](layout.md#past-years-per-year-theme) |

**Badge gradient** (Homepage badges; the gradient angle was not captured, so match the screenshot or export the badge as an asset): `#1E0051 0% → #FFF9E3 25% → #27D7FF 30% → #5100E0 50% → #FF85EF 70% → #FFC2F7 100%`.

### 4.3 Spacing, radius, effects

- **Spacing values used (px):** 4, 8, 12, 16, 20, 24, 28, 32, 36, 48, 56, 64, 72, 84, 100, 124, 164, 172, 184, 224. Most are on the Tailwind 4 px scale (e.g. 36 = `9`, 124 = `31`). Non-default steps such as 84, 164, 172, 184 and 224 need dynamic spacing (Tailwind v4) or arbitrary values. ⚠ Q-2 (Tailwind version)
- **Radius:** `4` (buttons, inputs, nav CTA), `8` (cards, boxes, image tiles, album cover), full circle (headshots, badges). Some buttons round only specific corners (see components).
- **Shadow:** Album cover only: `0 12px 12px` in the year's shadow color at 25% opacity.
- **Texture effect:** Badges use a Figma "TEXTURE" effect (radius 2), which has no direct CSS equivalent. Use an exported asset. ⚠ Q-9

---

## 5. Open questions for the designer

Numbered so the other docs can reference them.

### Global / system
1. **Styles and tokens:** the file's paint and text styles (`Main #D4FF00` etc.) are unused in these pages. Should the build ignore them, or will the design be re-linked to styles/variables?
2. **Tailwind version:** which major version (v3 or v4) is the project on? This changes how the non-default spacing values are expressed. (Developer question, listed here for completeness.)
3. **Responsive:** only 1728 px desktop frames exist. Are tablet/mobile designs coming? If not, what are the breakpoints and expected behavior? See [responsive.md](responsive.md).
4. **Max width:** should layouts scale fluidly above 1728 px, or should content cap at 1728 px (or at the 1280 px content width) and center?
5. **Motion:** layers are named "Arrow Animation", "Badge Animation" and "Disc Animation", and the Action Banner and Footer Banner look like marquees. **No motion, keyframes or prototype interactions are defined in Figma.** Please specify the animations (direction, speed, easing, loop, pause-on-hover, `prefers-reduced-motion` behavior).
6. **Interactions / links:** no prototype links exist. Please give destinations for every nav item, footer link, "REGISTER NOW", "REGISTER", "Submit a photo", "SUBMIT YOUR OWN!", the logo button, and When/Where boxes. Several link targets (Fun Things, About HSC, Bible Trivia, Digital Stickers, FAQ, For Serving Ones, Contact Us) have no designed page.
7. **Focus states:** only the email input has a focus ("Active") state. What should keyboard focus look like on buttons and links?
8. **Missing hover states:** "REGISTER NOW", "REGISTER", the nav logo button and the Footer Banner have no hover variant. Are they intentionally static?
9. **Badges:** should the two circular badges (with circular text and texture) be shipped as exported images/SVGs? They can't be reproduced faithfully in CSS.

### Homepage
10. **Action Banner** second button reads **"Text"** (placeholder). What is its label and action? The component's buttons also reference an old `Type=Photo` variant that no longer exists in the set.
11. **Countdown:** what is the target date/time and timezone (camp starts June 30, 2027)? What shows after it passes? Should seconds tick live?
12. **Fonts:** the "What is HSC?" lead text uses **Inter Medium 20**, where all other body copy uses Ubuntu Sans. Is that intentional?
13. **Perk cards:** the three image areas are empty placeholders. Please supply the images.
14. **Copy:** the hero title is `HIGH  SCHOOL  CAMP 2027` and a perk label is `Fellowship with  Young Saints!`, both with double spaces. Is the extra space intentional, or does the hero need a forced line break? Also, the 2026 soundtrack title is **32 px** where 2024/2025 use 36 px; is that intentional (fit) or an error?
15. **Location conflict:** the details badge says "WOW! ASHLAND WOODS! WOW!" but the Where box says "TO BE ANNOUNCED". Which is right?
16. **When/Where boxes:** they have hover states. Are they clickable (e.g. add to calendar / map)? If not, should hover still apply?
17. **Testimonies:** all cards use placeholder names ("Jimmy Johns") and the same headshot. Where does the real content come from (hard-coded, CMS, form)? Cards are a fixed 464 × 272; what happens when a quote is longer (truncate or grow)?
18. **Testimonies header** reuses the Memories copy ("Memories last for eternity…"). Is that placeholder?
19. **Carousels:** how many cards/images move per arrow click? Should arrows disable at the ends, or loop? Should swipe/drag be supported?

### Past Years pages
20. **Vinyl text** on the 2025 and 2026 pages still reads **"HSC/24 MUSIC LIST"**. Should it show each page's year?
21. **Verse reference:** the 2026 quote ("For we did not follow cleverly devised myths…") is labeled **2 Peter 1:15**. Please confirm the reference; this text is usually cited as 2 Peter 1:16.
22. **Play Bar vs Spotify embed:** what does the Play button play? Does it control the Spotify iframe, a 30-second preview, or a separate audio file? What does "0:52" represent (elapsed, remaining, track length)? Is the progress bar scrubbable?
23. **Spotify embed:** which playlist/URL per year, and what is the "Open in Spotify" link?
24. **Memories grid:** 14 placeholder tiles per page. Where do photos come from, and what does "SUBMIT YOUR OWN!" do (form, upload, email)?
25. **2027 archive button** says "COMING SOON!" and is disabled, but the footer banner says "/27 TO BE ANNOUNCED". Which copy is right? When does 2027 become active?
26. **Nav state:** on Past Years pages the "Past Years" nav button uses the **Hover** variant, not **Active**. The two variants look identical. Should there be a distinct active style?

### Footer / email
27. **Email reminder:** which service/API handles it? What are the validation rules? Is a loading state needed while submitting? "None" feedback reserves a 25 px empty row, so should that space stay reserved?
28. **Footer legal line:** confirm "Site V1.0" and "© HSC 2027" (should the year be dynamic?).
