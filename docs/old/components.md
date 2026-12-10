# Components

All 21 component sets in the "Claude" frame, plus the repeated non-component patterns that should become shared components. Sizes are Figma px. Node IDs link into the file as `…?node-id=<id with - for :>`.

No application code exists yet, so nothing here maps to an existing React component. See [README §3](README.md#3-existing-project-code-and-tokens).

**State note:** Figma variants named `Hover`, `Active` or `Disabled` define *appearance only*. No prototype interactions are wired in the file. Mapping them to `:hover`, `aria-current`, `:disabled` and so on is **[Inferred]**.

## Reuse map

| Shared component (suggested) | Built from | Used by |
|---|---|---|
| `SiteHeader` / nav | Main Navigation (`Minimal` \| `Full`) | Homepage (Minimal, below countdown), all Past Years pages (Full, top) |
| `NavTile` | Main Nav Buttons | Main Navigation |
| `FeatureBox` (title + icon + blurb header, scrollable body, footer bar) | Homepage "Testimony Box" `337:5359` = Past Years "Testimony Box" `417:11471` (same padding, gaps, radius, header) | Homepage Testimonies, Past Years Memories |
| `ScrollBar` | Scroll Button Bar → Scroll Buttons | Both FeatureBox uses |
| `SiteFooter` | Footer Banner + Footer (identical on all 4 pages) | All pages |
| `EmailReminderForm` | Email Bar → Email Text Input, Email Button, Email Feedback Text | Footer |
| `PastYearPage` template + theme object | Past Years frames | `/past-years/2024`, `/2025`, `/2026` [Inferred routes] |
| `ArchiveNav` | 4 × HSC Archive Buttons | Past Years hero |
| `AudioPlayerBar` | Play Bar → Button + Progress Indicator | Past Years music section |
| Small button primitives | Action Banner Buttons, Register Nav Button, hero "REGISTER NOW" button, Footer Nav Buttons | — |

---

## Action Banner
`420:12278` (single component) · used: Homepage top `420:12292` · 1728 × 41

| Part | Spec |
|---|---|
| Container | Horizontal, centered, gap 4, pad 4 0, bg `#0055FF`, clips |
| Ticker strip | **Absolutely positioned** behind the buttons, gap 8, 6 × "HSC/27 IS UNDER WAY!" in Bacalar Ultra Expanded 28 UPPER, cycling colors `#27D7FF` → `#FFD437` → `#FF4DE7`. The strip is wider than the banner, so **[Inferred]** it is a marquee. ⚠ Q-5 |
| Buttons | 2 × [Action Banner Buttons](#action-banner-buttons), centered, gap 4. Labels on the page: "Submit a photo", "Text" ⚠ Q-10 |

## Action Banner Buttons
`420:12323` · props: `State` = Default \| Hover

| State | Bg | Text |
|---|---|---|
| Default | `#000000` | `#FFFFFF` |
| Hover | `#131313` | `#D8D8D8` |

Hug size, pad 8 16, radius 4. Label Ubuntu Sans Mono SemiBold 14, UPPER.

---

## Main Navigation
`403:10934` · props: `Type` = Minimal \| Full · width = fill (1728), height 61

| Type | Children (left → right) | Used on |
|---|---|---|
| Minimal | 3 × [Main Nav Buttons](#main-nav-buttons), each `FILL` (≈ 576 at 1728) | Homepage (below countdown) |
| Full | Logo Button (hug, 122) · 3 × Main Nav Buttons `FILL` · [Register Nav Button](#register-nav-button) (hug, 209) | Past Years pages (top of page) |

**Logo Button** (not a component): pad 16 24 16 28, bg `#002A7D`, white logo vector 70 × 22. No hover state. **[Inferred]** It links home. ⚠ Q-6, Q-8

**Active page:** Past Years pages show "Past Years" in the **`Hover`** variant, not `Active`. ⚠ Q-26

## Main Nav Buttons
`335:4810` · props: `State` = Default \| Hover \| Active · `Text` = Past Years \| Fun Things \| About HSC

| Text | Default bg / text | Hover bg / text | Active bg / text |
|---|---|---|---|
| Past Years | `#27D7FF` / `#000000` | `#7A0800` / `#FFFFFF` | `#7A0800` / `#FFFFFF` |
| Fun Things | `#FFD437` / `#000000` | `#3F00AE` / `#FFFFFF` | `#3F00AE` / `#FFFFFF` |
| About HSC | `#FF4DE7` / `#000000` | `#244209` / `#FFFFFF` | `#244209` / `#FFFFFF` |

Layout: horizontal, `justify-between`, align center, pad 16 24, height 61 (hug), clips. Label: Ubuntu Sans Mono Medium 24, UPPER. Trailing "→": Inter Medium 24. Hover and Active are visually identical. ⚠ Q-26

## Register Nav Button
`420:12334` (single component) · 209 × 61

Pad 16 24, bg `#000000`, "REGISTER" in Bacalar Ultra Expanded 20 UPPER white. No variants (no hover). ⚠ Q-8

---

## Hero "REGISTER NOW" button (not a component)
`334:4758` · pad 16 32, bg `#27D7FF`, radius 4, Bacalar Ultra Expanded 24 UPPER black. No variants. ⚠ Q-8

## Countdown cell (not a component)
See [layout.md → Timer Banner](layout.md#3--timer-banner-div--3344800). The four cells share one structure and should be one component with `label`, `value`, `unit` and `bg` props.

## Perk Card (not a component)
`335:5051` (×3, Homepage Perks)

| Part | Spec |
|---|---|
| Card | Vertical, bg `#0038A8`, radius 8, clips, `FILL` width, 300 tall (from the row) |
| Image area | `FILL` (176 tall), bg `#FFFFFF`, centered 36 × 36 image-placeholder icon (stroke `#E0E0E0`, 3 px) ⚠ Q-13 |
| Label area | 124 fixed tall, pad 28 56, centered · Ubuntu Sans SemiBold 24/150% white, centered |
| Labels | "Free Food & Lodging!" · "Activities & Worship!" · "Fellowship with  Young Saints!" ⚠ Q-14 |

---

## When Box / Where Box
When `364:8195` · Where `364:8201` · props: `State` = Default \| Hover · 854 × 253 in set, `FILL` (864 × 260) on page

The two sets share one structure. Build them as **one component with color and content props**.

| Part | Spec |
|---|---|
| Container | Vertical, centered, clips |
| Background word | Full-width vector (When: "WHEN" 854 × 180.87 at y 36; Where: "WHERE" 854 × 147.3 at y 52.85), tone-on-tone. See [assets](assets.md#vectors--icons) |
| Label | **Absolutely positioned**, centered. Bacalar Extra Expanded 36 UPPER white, centered. In When, the ordinals "TH" are **24 px** (mixed sizes in one text: "JUNE 30**TH** – JULY 4**TH** 2027") |

| Box | State | Bg | Word vector |
|---|---|---|---|
| When | Default | `#FF3C00` | `#EE3800` |
| When | Hover | `#469BFF` | `#FF00DD` |
| Where | Default | `#5D00FF` | `#5400E9` |
| Where | Hover | `#54D316` | `#469BFF` |

Copy: When = "JUNE 30TH – JULY 4TH 2027", Where = "TO BE ANNOUNCED". ⚠ Q-15, Q-16

---

## Testimony Frame
`338:5524` · props: `Color` = White (only option) · **464 × 272 fixed**

```
Card (vertical, justify-between, pad 48 56, bg #FFFFFF, radius 8)
├─ Quote row (horizontal, gap 24)
│  ├─ Quote-mark vector 64×38 #FFD942
│  └─ Quote  Ubuntu Sans Medium Italic 16/150% #000000 (fill width)
└─ Person row (horizontal, gap 16, align center)
   ├─ Headshot 72×72 circle, image cover (crop)
   └─ Text (vertical, gap 0)
      ├─ Name  Ubuntu Sans SemiBold 16/150% #5D00FF
      └─ Meta (2 lines)  Ubuntu Sans Mono Regular 12/150% UPPER #000000 @80%
```

Content is placeholder: name "Jimmy Johns", meta "HIGH SCHOOLER" / "BLOOMINGTON, IN". ⚠ Q-17. Fixed height with variable-length quotes ⚠ Q-17

---

## Scroll Buttons
`362:7977` · props: `Type` = Submit \| Left Arrow \| Right Arrow · `State` = Default \| Hover

| Type | Size (hug) | Pad | Radius (TL TR BR BL) | Default bg / fg | Hover bg / fg | Content |
|---|---|---|---|---|---|---|
| Left Arrow | 135 × 61 | 16 56 | 0 0 0 **8** | `#27D7FF` / `#000` | `#00C0EB` / `#000` | "←" Inter Medium 24 |
| Right Arrow | 135 × 61 | 16 56 | 0 | `#00D0FF` / `#000` | `#00C0EB` / `#000` | "→" Inter Medium 24 |
| Submit | 156 × 46 (stretches to 61 in bar) | 16 24 | 0 0 **8** 0 | `#FF4DE7` / `#000` | `#244209` / `#FFF` | "SUBMIT YOUR OWN!" Ubuntu Sans Mono SemiBold 12 UPPER |

No disabled state (e.g. at carousel ends). ⚠ Q-19

## Scroll Button Bar
`380:9407` · props: `Text` = None \| True · `Type` = Homepage \| 2024 \| 2025 \| 2026 · width `FILL`, height 61

| Part | Spec |
|---|---|
| Container | Horizontal, `justify-between`, align center, radius **0 0 8 8** (sits at the bottom of a FeatureBox) |
| Left | "Arrows" group: Left Arrow + Right Arrow, 0 gap |
| Right (`Text=None`) | Submit button only, full bar height |
| Right (`Text=True`) | "CTA" group, horizontal, gap 24: message text + Submit button |
| CTA text | Ubuntu Sans Medium 14/150%, **blend: difference**. Page copy: "Got memories? Share them with us, and they'll eventually show up here!" |

| Type | Bar bg | CTA text fill (before blend) |
|---|---|---|
| Homepage | `#F3C300` | `#FFFFFF` |
| 2024 | `#3F05A3` | `#FFFFFF` |
| 2025 | `#C0B08C` | `#EEEEEE` |
| 2026 | `#C07C1B` | `#888888` |

Usage: Homepage = `Text=None, Type=Homepage`; Past Years = `Text=True, Type={year}`. Submit action ⚠ Q-24

---

## HSC Archive Buttons
`380:9767` · props: `Type` = 2024 \| 2025 \| 2026 \| 2027 · `State` = Default \| Hover \| Active \| Disabled · on page: 424 × 142.5 (`FILL` in a 424 × 570 column)

Layout: vertical, gap 4, pad 0 36, vertically centered, left aligned.
Line 1: "HSC/{YY}" Bacalar Expanded 16 UPPER · Line 2: subtitle Ubuntu Sans Mono Regular 16 UPPER.

| State | Bg | Text |
|---|---|---|
| Default | `#1E0051` | `#FFFFFF` |
| Hover | `#2E0080` | `#FFFFFF` |
| Active | 2024 `#FFD437` · 2025 `#002459` · 2026 `#0058CA` · 2027 `#000000` | 2024 `#000000`, others `#FFFFFF` |
| Disabled | `#827993` | `#505050` |

| Type | Subtitle |
|---|---|
| 2024 | ALL THINGS NEW |
| 2025 | MORE PRECIOUS THAN GOLD |
| 2026 | EYEWITNESSES OF HIS MAJESTY |
| 2027 | COMING SOON! ⚠ Q-25 |

**[Inferred]** Default/Hover/Active map to links to the year pages, with `Active` marking the current page.

---

## Play Bar
`380:9733` (single component) · width `FILL`, height 60

Horizontal, 0 gap: [Button](#button-playpause) (60 × 60) + [Progress Indicator](#progress-indicator) (`FILL` × 60). The page instance swaps the Progress Indicator to the page's year. ⚠ Q-22

## Button (Play/Pause)
`380:9704` · props: `Action` = Play \| Pause · `State` = Default \| Hover \| Disabled · 60 × 60 fixed, radius **4 0 0 4**, clips

| Action | State | Bg | Icon |
|---|---|---|---|
| Play | Default | `#FF4DE7` | Triangle 30 × 30.6 (polygon rotated −90°) `#E000C2` |
| Play | Hover | `#E927CE` | `#C700AC` |
| Play | Disabled | `#84557D` | `#683D63` |
| Pause | Default | `#000000` | 2 bars 8 × 20, gap 8, `#FFFFFF` |
| Pause | Hover | `#131313` | `#D8D8D8` |
| Pause | Disabled | `#6C6C6C` | `#898989` |

## Progress Indicator
`384:10281` · props: `Type` = 2024 \| 2025 \| 2026 · width `FILL`, 60 tall, radius **0 4 4 0**, clips

| Layer | Spec |
|---|---|
| Track | Container bg (per year) |
| Time | "0:52" · Bacalar Ultra Expanded **88.02** px UPPER, right-aligned, absolute (324 wide, right edge flush). The text is taller than the bar (62 vs 60), so it is **intentionally cropped** |
| Progress fill | Rectangle, absolute, from the left edge, 256 wide in the sample, full height, **blend: difference** |

| Type | Track bg | Time color | Fill |
|---|---|---|---|
| 2024 | `#3F00AE` | `#591EC2` | `#FFD437` |
| 2025 | `#C0B08C` | `#D1C4A7` | `#002459` |
| 2026 | `#C07C1B` | `#D99534` | `#0058CA` |

Fill width is sample data. **[Inferred]** It reflects playback progress. ⚠ Q-22

---

## Footer Banner
`136:12283` · props: `Mode` = Dark (only option) · width `FILL`, 47 tall, clips

| Row | Spec |
|---|---|
| HSC Strip (22 tall) | Bg `#FF3AE5`, horizontal, gap 8, 5 × "HIGH SCHOOL CAMP " in Bacalar Ultra Expanded **32/100%** `#EF00CF` UPPER. The 32 px text sits in a 22 px row and is **cropped** on purpose |
| Banner Strip (25 tall) | Horizontal, 0 gap: sequence `/24 · /25 · /26 · /27(current)` repeated ×2 using [Footer Banner Segment](#footer-banner-segment) |

Both strips are much wider than the viewport. **[Inferred]** They are marquees. ⚠ Q-5

## Footer Banner Segment
`124:7782` · props: `Date` = Past \| Current · `Mode` = Dark · hug × 25

```
Segment (horizontal, 0 gap)
├─ Tag (pad 4 4 4 6): Logo 38×11 white + "/YY" Comba Bold Ultra Wide 14/120% white
└─ Text (pad 0 12, gap 12): label Ubuntu Sans Mono Regular 14 white @90% + trailing glyph
```

| Date | Tag bg | Text bg | Trailing glyph |
|---|---|---|---|
| Past | `#5D00FF` | `#3F00AE` | "➤" |
| Current | `#00A1C5` | `#006F88` | "//" |

Labels: /24 ALL THINGS NEW · /25 MORE PRECIOUS THAN GOLD · /26 EYEWITNESSES OF HIS MAJESTY · /27 TO BE ANNOUNCED (current).

## Footer Nav Buttons
`344:7305` · props: `Property 1` = Default \| Hover

Hug, pad 8 0, Ubuntu Sans Medium 14. Default text `#FFFFFF`, Hover `#D4D4D4`. Used for every footer link (column links and the bottom row).

---

## Email Bar
`366:8301` (single component) · on page `FILL` (464) × 82

```
Email Bar (vertical)
├─ Top (horizontal, justify-between)
│  ├─ Email Text Input  FILL (338)
│  └─ Email Button      hug (166)
└─ Email Feedback Text  FILL, pad-top 8
```

Note: the main component shows `Feedback=Success`. The page instances show `Feedback=None`. ⚠ Q-27

## Email Text Input
`366:8264` · props: `State` = Default \| Hover \| Active \| Disabled · 57 tall, radius **4 0 0 4**, clips

| State | Bg | Border | Padding | Text |
|---|---|---|---|---|
| Default | `#5D00FF` | none | 20 24 | placeholder `#FFFFFF` @60% |
| Hover | `#5200E2` | none | 20 24 | `#FFFFFF` @60% |
| Active (focus [Inferred]) | `#5200E2` | **2 px inside `#8B49FF`** | **18 22** (compensates for the border) | `#FFFFFF` 100% |
| Disabled | `#5200E2` @40% | 2 px `#8B49FF` @40% | 18 22 | `#FFFFFF` @40% |

Text: Ubuntu Sans Regular 14. Placeholder: "your@email.com". No error state on the input itself (errors show in Feedback Text). ⚠ Q-27

## Email Button
`366:8267` · props: `State` = Default \| Hover \| Disabled · hug (156) × 57, radius **0 4 4 0**, pad 20 28, clips

| State | Bg | Text |
|---|---|---|
| Default | `#FFFFFF` | `#000000` |
| Hover | `#D4D4D4` | `#000000` |
| Disabled | `#D4D4D4` @40% | `#000000` @40% |

Label "GET A REMINDER" in Ubuntu Sans Mono SemiBold 14 UPPER. No loading state. ⚠ Q-27

## Email Feedback Text
`366:8272` · props: `Feedback` = None \| Success \| Failure · `FILL` × 25, pad-top 8

| Feedback | Text | Color |
|---|---|---|
| None | "Hello." **with no fill** (invisible); reserves the row's height | — |
| Success | "It worked! You'll receive an email 2 weeks before the next HSC!" | `#00FF5E` |
| Failure | "Are you sure this is a valid email? Ya sure?" | `#FF3C00` |

Ubuntu Sans Regular 14. **[Inferred]** This should be announced to screen readers (live region).
