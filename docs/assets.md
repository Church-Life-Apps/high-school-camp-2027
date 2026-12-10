# Assets

Export status: **photos** (except the 2025 photos) are in `assets/images/`. **Vectors were not exported** because the Figma MCP plan's call limit was reached during this pass. Their node IDs are listed below so a designer or developer can export them from Figma (select the layer → Export → SVG).

## Fonts

| Family | Styles used | Where | Source / notes |
|---|---|---|---|
| **Bacalar** Ultra Expanded | Regular | Display, headings, banners, nav CTA, countdown numbers | Not a Google Font. ⚠ Confirm licence and supply web font files (woff2) |
| **Bacalar** Extra Expanded | Regular | When/Where box labels | Same family; separate width |
| **Bacalar** Expanded | Regular | Archive button titles "HSC/24" | Same family; separate width |
| **Ubuntu Sans** | Regular, Medium, Medium Italic, SemiBold, SemiBold Italic | Body copy | Google Fonts. Usable via `next/font/google` |
| **Ubuntu Sans Mono** | Regular, Medium, SemiBold | Labels, nav tiles, buttons, legal | Google Fonts |
| **Inter** | Medium, Semi Bold | Arrow glyphs (→ ← ↓), Perks lead text, Spotify placeholder | Google Fonts. ⚠ Q-12 |
| **Comba** Bold Ultra Wide | Bold | "/24" tag in Footer Banner Segment only | Not a Google Font. ⚠ Confirm licence/files, or replace the tag text with an SVG |

Bacalar is used at three widths (Ultra Expanded, Extra Expanded, Expanded). Each width needs its own font file or a variable font with a width axis. Check which the licence provides.

## Photos (raster)

Paths are relative to `design-specs/`. Figma image hashes are shortened.

| Use | Node | Display size | Fit | File | Native size |
|---|---|---|---|---|---|
| Homepage hero background | `334:4755` | 1728 × 798 | cover | `assets/images/home-hero.png` | 3428 × 1920 |
| Homepage details picture | `336:5249` | 864 × 520 | cover | `assets/images/home-details-picture.jpg` | 900 × 600 ⚠ low-res for 2× screens |
| Testimony headshot (placeholder, same on all cards) | `Testimony Frame › Headshot` | 72 × 72 circle | crop | `assets/images/testimony-headshot-placeholder.jpg` | 5712 × 4284 (oversized; resize) ⚠ Q-17 |
| 2024 cover (Camp Cover + Life Sidebar) | `366:8647`, `384:10859` | 1304 × 570 / 972 × 973 | crop | `assets/images/2024-cover.png` | 1560 × 1562 |
| 2024 album cover | Album Cover in `384:10860` | 392 × 392 | cover | `assets/images/2024-album-cover.png` | 1560 × 1562 |
| 2025 cover | `380:9913`, `380:9920` | as 2024 | crop | **not exported**: hash `16c8fed4…` | — |
| 2025 album cover | in `380:9920` | 392 × 392 | cover | **not exported**: hash `38dd122b…` | — |
| 2026 cover | `384:10336`, `384:10343` | as 2024 | crop | `assets/images/2026-cover.png` | 1438 × 1440 |
| 2026 album cover | in `384:10343` | 392 × 392 | cover | `assets/images/2026-album-cover.png` | 1438 × 1440 |

**Cover images are composited, not shown raw:**
- Camp Cover: theme color + image at **40% opacity, multiply**.
- Life Sidebar: theme color + image with **luminosity** blend at **70% (2024) / 20% (2025, 2026)** opacity.
- Figma uses "crop" fit for these, so the exact crop rectangle was not captured. Match the screenshots, or export the composited frames as images if blend fidelity matters.

**Placeholders still needing real images:** 3 perk cards (⚠ Q-13), 14 memory tiles per year (⚠ Q-24), real testimony headshots (⚠ Q-17).

## Vectors / icons (to export as SVG)

| Asset | Size | Color | Node | Used in |
|---|---|---|---|---|
| HSC logo | 70 × 22 | `#FFFFFF` | `403:10937` (in Main Navigation Full) | Nav logo button |
| HSC logo | 79 × 23 | `#5D00FF` | `343:7255` | Footer |
| HSC logo | 38 × 11 | `#FFFFFF` | `343:6794` | Footer Banner Segment tag |
| HSC logo | 127 × 37 | `#FFFFFF` | `366:8340` | Hero badge |
| "HIGH SCHOOL CAMP" wordmark | 1480 × 68.19 | `#2E0080` | `362:8185` | Footer bottom |
| "WHEN" background word | 854 × 180.87 | `#EE3800` / hover `#FF00DD` | `364:8187` | When Box |
| "WHERE" background word | 854 × 147.3 | `#5400E9` / hover `#469BFF` | `364:8191` | Where Box |
| Quote mark "“" | 64 × 38 | `#FFD942` | `340:6081` (in Testimony Frame) | Testimony card |
| Star + figure icon | 48 × 48 | star per context, figure `#FFFFFF` (difference blend) | `418:12213` | FeatureBox headers |
| Image placeholder icon | 36 × 36 | stroke `#E0E0E0` / `#D8D8D8`, 3 px | `344:7277` | Perk cards, memory tiles (temporary) |
| Play triangle | 30 × 30.6 | per state | `380:9702` | Play button |

Pause bars (two 8 × 20 rectangles) and arrow glyphs (text characters) need no assets.

### Composite decorative graphics

These combine gradients, texture effects, blend modes and **text on a circular path**. **Recommendation:** export each one as a single SVG or PNG (2×) rather than rebuild it in CSS. ⚠ Q-9

| Graphic | Node | Size | Contents |
|---|---|---|---|
| Hero badge | `366:8455` | 282 × 282, rotated −15° | Gradient circle (see README §4.2), texture effect, "✺" star `#3F00AE` (difference), white logo, two circular texts in `#1E0051`: "THE BEST CAMP IN THE ENTIRE WORLD PROBABLY ———…" and "HSC HSC HSC…" |
| Details badge | `369:8804` | 205 × 205, rotated +15° | Same gradient and texture, "✹" `#3F00AE` (difference), circular text "WOW! ASHLAND WOODS! WOW!" `#1E0051`, three white figure glyphs |
| Vinyl disc + circular text | `384:10861` (2024; equivalents inside `380:9920` (2025) and `384:10343` (2026)) | 504 × 513 | `#161616` disc + "HSC/24 MUSIC LIST" circular text (difference). ⚠ Q-20 (wrong year on 2025/2026) |

If these elements animate (⚠ Q-5), export the disc and the circular text as separate layers so the developer can rotate them independently.

## Screenshots (reference only, not for production)

| File | Frame |
|---|---|
| `screenshots/page-homepage.png` | `332:2185` |
| `screenshots/page-past-years-2024.png` | `341:6245` |
| `screenshots/page-past-years-2025.png` | `380:9897` |
| `screenshots/page-past-years-2026.png` | `384:10320` |

Component-sheet screenshots were not captured (plan call limit). The component sets are inside the "Claude" frame at the node IDs given in [components.md](components.md).

## Not defined in the design (needed for launch)

Favicon / app icons · Open Graph / social share image · alt text for photos · 404 page. ⚠ Ask designer if these are in scope.
