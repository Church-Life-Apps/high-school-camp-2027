# Layout

All measurements are Figma px at a 1728 px page width. Every page frame is a vertical auto-layout stack with 0 gap. Sections stack edge to edge and each one owns its own padding and background. See [README → conventions](README.md#2-conventions-in-these-docs) for markers and auto-layout terms.

## Shared layout rules

| Rule | Value | Source |
|---|---|---|
| Design width | 1728 px | All page frames |
| Standard content column | **1280 px** = 1728 − 2 × **224** px side padding | Homepage hero, Perks, Testimony; Past Years Memories |
| Footer content column | **1480 px** = 1728 − 2 × **124** px | Footer |
| Section stacking | Vertical, gap 0, sections full-bleed | All pages |
| Page clips overflow | Yes. Page frames clip, and decorative elements deliberately bleed past section edges (badges, carousels) | All pages |
| Page canvas color | `#EEEEEE` (Homepage frame fill; covered by sections) | `332:2185` |

**[Inferred]** The page needs `overflow-x: hidden` (or equivalent) because several elements are positioned outside their sections on purpose (see "Overflow / bleed" notes below).

---

## Homepage · `332:2185` · 1728 × 3810

![Homepage](screenshots/page-homepage.png)

| # | Section | Node | Height | Background | Padding (T R B L) | Notes |
|---|---|---|---|---|---|---|
| 1 | Action Banner (component) | `420:12292` | 41 (hug) | `#0055FF` | 4 0 4 0 | [Action Banner](components.md#action-banner) |
| 2 | Hero Div | `334:4755` | **798 fixed** | Photo `home-hero.png`, cover (Figma `FILL`) | 72 224 72 224 (inner "Padding Section") | Content is **bottom-aligned** |
| 3 | Timer Banner Div | `334:4800` | 125 (hug) | per cell | — | 4 equal columns |
| 4 | Main Navigation · Type=Minimal | `415:10971` | 61 (hug) | per button | — | [Main Navigation](components.md#main-navigation) |
| 5 | Perks Div | `335:5015` | 769 (hug) | `#0055FF` | 164 224 164 224 | Clips |
| 6 | Details Div | `336:5247` | **520 fixed** | `#F5F5F5` (covered) | 0 | 2 columns 50/50 |
| 7 | Testimony Div | `337:5308` | 893 (hug) | `#FFD437` | 184 224 184 224 | Clips |
| 8 | Footer Banner (component) | `343:6959` | 47 (hug) | — | — | [Footer Banner](components.md#footer-banner) |
| 9 | Footer | `341:6402` | **556.19 fixed** | `#1E0051` | 124 124 56 124 | Shared by all pages ([Footer](#footer-shared)) |

### 2 · Hero Div · `334:4755`

```
Hero Div (1728×798, bg image cover)
└─ Padding Section (fill, pad 72/224, vertical, justify-end)
   ├─ Main (1280 wide, vertical, gap 56)
   │  ├─ Title          text
   │  └─ Button         "REGISTER NOW"
   ├─ Arrow Animation   ABSOLUTE 76×76
   └─ Badge Animation   ABSOLUTE 282×282, rotated −15°
```

| Element | Spec |
|---|---|
| Title `334:4757` | "HIGH  SCHOOL  CAMP 2027" ⚠ Q-14 · Bacalar Ultra Expanded 96/100%, UPPER, `#27D7FF`, **blend: hard-light** · fills 1280 width, wraps to 3 lines (288 tall) |
| Gap title → button | 56 |
| Button `334:4758` | Hug 356 × 60 · pad 16 32 · bg `#27D7FF` · radius 4 · label Bacalar Ultra Expanded 24 UPPER `#000000`. No hover variant. ⚠ Q-8 |
| Arrow Animation `366:8451` | 76 × 76, absolute, **right 48 / bottom 48** within hero · stroke 4 px inside `#27D7FF`, radius 4 · **blend: hard-light** · glyph "↓" Inter Medium 36 `#77FFFA`, centered. The screenshot renders the stroke as corner brackets; the dash pattern was not captured, so match the screenshot. ⚠ Q-5 (animation) |
| Badge Animation `366:8455` | 282 × 282 circle, rotation −15°, absolute at x 1511.3, y −96.7 relative to hero. **It overflows the top of the hero and overlaps the Action Banner**, so it must sit above the banner in stacking order. See [assets → badges](assets.md#vectors--icons). ⚠ Q-5, Q-9 |

### 3 · Timer Banner Div · `334:4800`

Horizontal row of four cells, each `FILL` (432 at 1728) × 125. Cell: vertical, **pad 12 0 12 0, gap 12**, centered, clips.

| Cell | Node | Background | Label | Value (sample) | Unit |
|---|---|---|---|---|---|
| Days | `334:4780` | `#FF3C00` | THE | 221 | Days |
| Hours | `334:4790` | `#E63600` | COUNTDOWN | 18 | Hrs |
| Minutes | `334:4785` | `#CD3000` | TO | 25 | Mins |
| Seconds | `334:4795` | `#B42A00` | HSC | 45 | Secs |

Type: label Ubuntu Sans Mono Medium 12, letter-spacing 20%, white, centered · value Bacalar Ultra Expanded 48 white · unit Ubuntu Sans SemiBold 16 white. Value and unit are stacked with 0 gap. Values are sample data. **[Inferred]** They are a live countdown. ⚠ Q-11

### 5 · Perks Div · `335:5015`

| Element | Spec |
|---|---|
| Stack | Vertical, centered, **gap 36** between text block and card row |
| Text block `335:5042` | Vertical, gap 16, centered |
| Heading | "WHAT IS HSC?" Bacalar Ultra Expanded 56, UPPER, white, centered |
| Lead | Inter Medium 20, white, centered ⚠ Q-12 |
| Card row `335:5053` | Horizontal, **gap 20**, **height 300 fixed**; 3 cards each `FILL` (413.33 at 1280) |
| Card | See [Perk Card](components.md#perk-card-not-a-component) |

### 6 · Details Div · `336:5247`

| Element | Spec |
|---|---|
| Layout | Horizontal, 2 children each `FILL` → 864 × 520 each |
| Left: Picture `336:5249` | Photo `home-details-picture.jpg`, cover |
| Right: Main `336:5250` | Vertical; [When Box](components.md#when-box--where-box) (`FILL`, 260) over [Where Box](components.md#when-box--where-box) (`FILL`, 260) |
| Badge Animation `369:8804` | 205 × 205 circle, **rotation +15°**, absolute at x −47.04, y 6.02 relative to the section, so it bleeds off the page's left edge. ⚠ Q-5, Q-9, Q-15 |

### 7 · Testimony Div · `337:5308`

```
Testimony Div (bg #FFD437, pad 184/224, clips)
└─ Testimony Box (1280, bg #1E0051, radius 8, vertical, gap 36)
   ├─ Header          (pad 36 124 36 64, horizontal, gap 56, align center)
   │  ├─ Title  "Testimonies"
   │  └─ Text   (fill, horizontal, gap 16): Icon 48×48 + paragraph
   ├─ Carousel        (horizontal, gap 20, hug → 2400 wide)
   └─ Scroll Button Bar (fill width, 61)
```

| Element | Spec |
|---|---|
| Title `418:12211` | Bacalar Ultra Expanded 36 UPPER, fill `#FFFFFF`, **blend: difference** (renders ≈ `#E1FFAE` over `#1E0051`) |
| Icon `418:12213` | 48 × 48 star `#E1FFAE` + white figure glyph (**blend: difference**) |
| Paragraph `418:12216` | Ubuntu Sans Regular 16/150% white, fills remaining width ⚠ Q-18 |
| Carousel `337:5374` | 5 × [Testimony Frame](components.md#testimony-frame) (464 × 272), gap 20. Total 2400 wide, positioned x −560 relative to the 1280 box, so **it overflows both sides of the box** and is clipped by the full-width section (the screenshot shows cards running to the page edges). ⚠ Q-19 |
| Scroll Button Bar `366:8441` | Variant `Text=None, Type=Homepage`. Sits flush to the box's bottom (its bottom corners are radius 8) |

---

## Past Years template · 2024 `341:6245` / 2025 `380:9897` / 2026 `384:10320`

![2024](screenshots/page-past-years-2024.png)

Other years: [2025](screenshots/page-past-years-2025.png) · [2026](screenshots/page-past-years-2026.png)

| # | Section | Node (2024) | Height | Background | Padding (T R B L) |
|---|---|---|---|---|---|
| 1 | Main Navigation · Type=Full | `415:10981` | 61 | per button | — |
| 2 | Hero | `366:8575` | **570 fixed** | — | 0; clips |
| 3 | Music List Div | `384:10858` | hug: **973 / 1015 / 1000** (2024/25/26) | — | 0; clips |
| 4 | Memories Div | `418:11906` | 1125 (hug) | theme `section` | 184 224 184 224 (inner; clips) |
| 5 | Footer Banner | `380:9520` | 47 | — | — |
| 6 | Footer | `380:9468` | 556.19 | `#1E0051` | 124 124 56 124 |

There is **no Action Banner and no countdown** on Past Years pages.

### 2 · Hero · `366:8575`

Horizontal, two columns:

| Column | Node | Width | Spec |
|---|---|---|---|
| HSC Archive Nav | `372:8996` | **424 fixed**, full height | Vertical stack of 4 [HSC Archive Buttons](components.md#hsc-archive-buttons), each `FILL` → 142.5 tall. The current year is `State=Active`, 2027 is `State=Disabled`, and the rest are `Default` |
| Camp Cover | `366:8647` | `FILL` (1304) | Vertical, **pad 72 224 72 84**, **gap 24**, **content bottom-aligned**. Background: theme `cover` solid **+ cover image at 40% opacity, blend multiply** (image crop) |

Camp Cover content:

| Element | Spec |
|---|---|
| Eyebrow | "HSC ARCHIVE — {YEAR}" · Ubuntu Sans Mono Regular 16, white, **blend: difference** |
| Title | {Theme name} · Bacalar Ultra Expanded **96 (2024) / 72 (2025, 2026)** at 100% line height, UPPER, white, **blend: difference** |
| Verse group | Vertical, gap 8: quote (Ubuntu Sans SemiBold Italic 24/150%) + reference (Ubuntu Sans Mono Regular 16, UPPER); color = theme `text` |

### 3 · Music List Div · `384:10858`

| Column | Node | Width | Spec |
|---|---|---|---|
| Life Sidebar | `384:10859` | `FILL` (972) | Vertical, centered, pad 0 124. Background: theme `sidebar` solid **+ cover image, blend luminosity, opacity 0.7 (2024) / 0.2 (2025, 2026)** |
| Main Section | `384:10865` | **756 fixed** | Vertical, **pad 172 124 172 72**, **gap 24**, vertically centered. Background: theme `section` |

**Album group** `384:10860` (504.4 × 522.94, centered in sidebar). Built from absolutely positioned layers:

| Layer | Spec |
|---|---|
| Disc | Circle 378 × 378 `#161616`, at x 63, y 11 within the group |
| Disc text path | "HSC/24 MUSIC LIST" ×2 on a circle (556 × 556), Bacalar Ultra Expanded 56, "HSC/24" `#999999`, "MUSIC LIST" `#C0D4E5`, **blend: difference** ⚠ Q-20 |
| Album Cover | 392 × 392, radius 8, image cover, **shadow 0 12px 12px** theme `shadow` @ 25%. Offset so the disc peeks out above it (cover top at y ≈ 131 within the group) |

Name "Disc Animation" → **[Inferred]** the disc/text rotates. ⚠ Q-5

**Main Section content:**

```
Top (vertical, gap 36)
├─ Header (vertical, gap 16)
│  ├─ "{THEME} SOUNDTRACK"  Bacalar Ultra Expanded 36 (2026: 32) UPPER white, blend difference
│  └─ "Many years of High School Camp…"  Ubuntu Sans Regular 16/150%, theme text
└─ Playlist Bar Frame (vertical, gap 16)
   ├─ Text (vertical, gap 0)
   │  ├─ "PLAY :"  Ubuntu Sans Mono Regular 12, theme text
   │  └─ "HSC/{YY} Playlist"  Ubuntu Sans SemiBold 24, theme text
   └─ Play Bar (fill × 60)
Spotify (vertical, gap 16)
├─ Spotify iFrame placeholder  fill × 284 fixed, radius 8, #D5D5D5
└─ Legal text  Ubuntu Sans 12/150% theme text; "Open in Spotify" SemiBold + underline
```

The gap between **Top** and **Spotify** is 24 (Main Section gap). ⚠ Q-22, Q-23

### 4 · Memories Div · `418:11906`

Same shell as the Homepage Testimony box ([see above](#7--testimony-div--3375308)). The only differences:

| Element | Spec |
|---|---|
| Box bg | theme `box` |
| Title | "LIL' MEMORIES", same type and blend as "Testimonies" |
| Icon star | theme `star` |
| Paragraph color | theme `text` |
| Image Carousel `417:11804` | **CSS-grid-like: 2 rows × 7 columns, 236 × 236 tiles, row and column gap 32.** Total 1844 × 504, positioned x −282 relative to the 1280 box, so it **overflows both sides symmetrically** |
| Tile | `#EEEEEE`, radius 8, clips; centered 36 × 36 image icon (stroke `#D8D8D8`, 3 px). Placeholder for photos ⚠ Q-24 |
| Scroll Button Bar | Variant `Text=True, Type={YEAR}` |

### Past Years per-year theme

Every value below was compared layer by layer. Anything not listed here is identical across years.

| Token (suggested) | Applies to | 2024 | 2025 | 2026 |
|---|---|---|---|---|
| `archive.active` | Active archive button bg / text | `#FFD437` / `#000000` | `#002459` / `#FFFFFF` | `#0058CA` / `#FFFFFF` |
| `cover` | Camp Cover bg | `#FFD437` | `#002459` | `#0058CA` |
| `coverImage` | Camp Cover + Life Sidebar image | `2024-cover.png` | *not exported* (hash `16c8fed4…`) | `2026-cover.png` |
| `title` / size | Cover title | ALL THINGS NEW / 96 | MORE PRECIOUS THAN GOLD / 72 | EYEWITNESSES OF HIS MAJESTY / 72 |
| `verse` | Quote | "Behold, I am making all things new." | "…the tested genuineness of your faith—more precious than gold that perishes though it is tested by fire…" | "For we did not follow cleverly devised myths when we made known to you the power and coming of our Lord Jesus Christ, but we were eyewitnesses of His majesty." |
| `reference` | Verse reference | REVELATION 21:5 | 1 PETER 1:7 | 2 PETER 1:15 ⚠ Q-21 |
| `text` | Verse, descriptions, "PLAY :", playlist title, Spotify legal, Memories paragraph | `#000000` | `#FFFFFF` | `#FFFFFF` |
| `sidebar` | Life Sidebar bg | `#F2C925` | `#001D47` | `#004AA9` |
| `sidebarImageOpacity` | Luminosity image layer | 0.7 | 0.2 | 0.2 |
| `albumCover` | Album Cover image | `2024-album-cover.png` | *not exported* (hash `38dd122b…`) | `2026-album-cover.png` |
| `shadow` | Album Cover shadow color (@25%) | `#453700` | `#002459` | `#002453` |
| `section` | Main Section bg + Memories Div bg | `#FFD437` | `#002459` | `#0058CA` |
| `box` | Memories box bg | `#F2C925` | `#001D47` | `#004AA9` |
| `star` | Memories header star icon | `#0D36DA` | `#FFE2B8` | `#FFB556` |
| Soundtrack title | Text / size | ALL THINGS NEW SOUNDTRACK / 36 | MORE PRECIOUS THAN GOLD SOUNDTRACK / 36 | EYEWITNESSES OF HIS MAJESTY SOUNDTRACK / **32** ⚠ Q-14 |
| Playlist label | | HSC/24 Playlist | HSC/25 Playlist | HSC/26 Playlist |
| Scroll Button Bar | variant `Type=` | 2024 (`#3F05A3`) | 2025 (`#C0B08C`) | 2026 (`#C07C1B`) |
| Progress Indicator | variant `Type=` | 2024 | 2025 | 2026 |
| Music section height | (hug result) | 973 | 1015 | 1000 |

---

## Footer (shared) · Homepage `341:6402` (identical on all pages)

```
Footer (fill × 556.19 fixed, bg #1E0051, pad 124 124 56 124, clips)
└─ Body (1480, vertical, gap 64)
   ├─ Top (horizontal, space-between, pad-right 36)
   │  ├─ Reminder Section (464 fixed, vertical, gap 36)
   │  │  ├─ Logo 79×23 #5D00FF
   │  │  └─ Email Section (vertical, gap 20)
   │  │     ├─ Blurb  272 fixed width, Ubuntu Sans Regular 14/150% white
   │  │     └─ Email Bar (fill = 464)
   │  └─ Footer Nav (horizontal, gap 64)
   │     └─ 3 × column (vertical, gap 36)
   │        ├─ Heading  Bacalar Ultra Expanded 14 white
   │        └─ Links    (vertical, gap 8) Footer Nav Buttons
   └─ Bottom (vertical, gap 8)
      ├─ "HIGH SCHOOL CAMP" wordmark vector, fill width (1480 × 68.19), #2E0080
      └─ Secondary Nav (horizontal, space-between, align center)
         ├─ Links (horizontal, gap 24): Home · For Serving Ones · Contact Us
         └─ Legal (horizontal, gap 36): "Site V1.0" · "© HSC 2027"  Ubuntu Sans Mono Medium 14 #5D00FF
```

| Footer Nav column | Links |
|---|---|
| PAST YEARS | All Things New · More Precious Than Gold · Eyewitnesses of His Majesty |
| FUN THINGS | Bible Trivia · Digital Stickers |
| ABOUT HSC | What is HSC? · FAQ |

Link destinations ⚠ Q-6 · Legal copy ⚠ Q-28

---

## Overflow / bleed summary

| Element | How it bleeds | Node |
|---|---|---|
| Homepage hero badge | 96.7 px above the hero, over the Action Banner | `366:8455` |
| Homepage details badge | 47 px past the page's left edge | `369:8804` |
| Testimony carousel | 560 px past each side of the 1280 box | `337:5374` |
| Memories grid | 282 px past each side of the 1280 box | `417:11804` |
| Action Banner ticker | Text strip is wider than the viewport and starts at x −692 | `420:12278` |
| Footer Banner strips | 2607 / 2296 px wide inside a 1728 frame | `136:12282` |
