# PhoneBox Design Brief

## What the screenshots do well

The references establish a strong reading order: compact navigation, a clear current title, primary content, and quieter metadata. Density comes from consistent row height and spacing, not from shrinking type or removing separation.

PhoneBox should use 12 px/16 px structure around controls and 24 px/32 px structure between sections. Headings remain prominent while live data and settings stay scannable.

### Search and overlays

Search is a direct CommandBar input with a focused Flyout below it. Recent and result rows use a history/search icon, title, muted context, and a restrained remove or overflow action. The overlay keeps the page behind it visible but subordinate.

For PhoneBox, this applies to templates and widgets and to settings filtering. Acrylic is limited to this dropdown and fixed command surfaces, with a solid fallback.

### Settings

The settings reference uses a two-pane layout: a narrow searchable NavigationView and a wider content pane with breadcrumb context. Selection uses one fill and a small accent indicator, not a pill around every row.

PhoneBox keeps `#idxFilter`, `#idxList`, and `#crumb`, preserves setting paths, and extends the existing indexed navigation.

### Cards, lists, and selection

Cards separate a preview or live value from a title and muted metadata. Hover changes fill or reveals an action without scaling or lifting. A selected card gets a single visible outline/check state.

Dense list rows pair a compact leading tile with title, category/meta line, and overflow control. This maps to the widget catalog and settings rows.

### Live and focus states

Running or waiting items use a compact status cue. One large primary item can receive focus while neighbors recede through type and fill contrast. The panel should not use an ambient gradient or glow.

### Bottom actions

The reference's persistent bottom bar is useful for a primary command. It is not a media player concept. PhoneBox can use it for install commands and OS selection, reserving bottom space so it does not cover the footer or code-signing policy.

## Fluent and Mica for a website

Real Mica is a desktop compositor treatment that samples the wallpaper and responds to the host surface. A website cannot sample the desktop behind it, so PhoneBox imitates Mica with a flat tinted base and a slightly lighter Layer. No gradient or glow stands between them.

- **Mica base:** `#1c1c1c` dark or `#f3f3f3` light.
- **Layer:** `#202020` dark or `#ffffff` light.
- **Card:** a low-opacity translucent fill plus a 1 px stroke and Fluent 2 elevation.
- **Acrylic:** limited to search Flyouts, menus, and fixed install surfaces. Unsupported browsers receive a solid tinted surface.
- **Smoke:** overlays use a 30 to 40 percent scrim, a solid 8 px dialog surface, and Fluent 64 elevation.

## Page layouts

### Landing

- Mica app background with a slim 48 px top app bar.
- A 64 px compact left NavigationView rail on wide screens, with a 3 px accent indicator.
- Below 780 px, the rail becomes a bottom tab bar.
- The content area is a Layer with an 8 px top corner at the rail boundary.
- A left-aligned two-column hero: live product copy and actions on the left, the 780 x 360 panel on a flat Layer with a stroke and Fluent 8 elevation on the right.
- Template card carousels, dense widget list, Acrylic install bar, and full-width platform/security/install/FAQ sections.

### Settings

- Searchable compact NavigationView on the left.
- Breadcrumb/content pane on the right.
- SettingsCard and Expander patterns for controls.
- Theme and template galleries with a visible check/outline state.

### Pair page

- Narrow Layer surface on Mica.
- Direct pairing code and PC name hierarchy.
- Warning and fallback actions use restrained borders and InfoBar/dialog patterns.

## Reference-to-PhoneBox mapping

| Reference idea | Landing | Settings | Phone panel |
|---|---|---|---|
| Search with recents | Template/widget search with local recents | Existing setting filter and indexed navigation | Existing widget surfaces only |
| Chips | Widget category filters | Compact setting filters/modes | Optional focus/filter controls in Studio |
| Card carousel | Template preview cards | Template/preset gallery | Opt-in Studio card layout |
| Dense list grid | Widget catalog | Indexed setting and content rows | Process/list widgets |
| Bottom bar | Install command and OS switcher | Existing save/action patterns | Existing page/navigation bar only |
| Icon rail | Landing NavigationView | Existing settings navigation | Existing page navigation |
| Two-pane settings | Not a marketing card layout | Navigation pane plus breadcrumb/content | Not a website pattern |
| Theme gallery | Template appearance choices | Theme/preset/appearance pickers | Opt-in theme/preset chooser |
| Focus view | Emphasize the live demo or one reading only if useful | Selected settings pane | Quota/metric/countdown/approval focus |
| Live state | Active demo page/control | Saved, selected, disabled, hover states | Working/waiting/live readings |

## Frozen token set

### Light palette

| Token | Value | Approximate contrast |
|---|---|---|
| Mica base | `#f3f3f3` | - |
| Layer | `#ffffff` | - |
| Stroke | `rgba(0,0,0,.058)` | - |
| Primary text | `rgba(0,0,0,.90)` | about 12.9:1 on `#ffffff` |
| Secondary text | `rgba(0,0,0,.61)` | about 6.4:1 on `#ffffff` |
| Tertiary text | `rgba(0,0,0,.45)` | about 4.6:1 on `#ffffff` |
| Accent | `#0067c0` | about 5.9:1 on `#ffffff` |

### Dark palette

| Token | Value | Approximate contrast |
|---|---|---|
| Mica base | `#1c1c1c` | - |
| Layer | `#202020` | - |
| Card fill | `rgba(255,255,255,.05)` | - |
| Stroke | `rgba(255,255,255,.07)` | - |
| Primary text | `rgba(255,255,255,1)` | about 17.7:1 on `#1c1c1c` |
| Secondary text | `rgba(255,255,255,.79)` | about 12.8:1 on `#1c1c1c` |
| Tertiary text | `rgba(255,255,255,.55)` | about 7.4:1 on `#1c1c1c` |
| Accent | `#60cdff` | about 12.0:1 on `#1c1c1c` |

Status colors remain semantic and are not used for category decoration.

### Typography

Use `"Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", sans-serif`. Use `"Cascadia Mono", Consolas, ui-monospace, monospace` for code.

| Role | Size / line height | Weight |
|---|---:|---:|
| Caption | 12 / 16 | 400 |
| Body | 14 / 20 | 400 |
| Body Strong | 14 / 20 | 600 |
| Body Large | 18 / 24 | 400 |
| Subtitle | 20 / 28 | 600 |
| Title | 28 / 36 | 600 |
| Title Large | 40 / 52 | 600 |
| Display | 68 / 92 | 600, landing hero only |

### Shape, spacing, and elevation

- 4 px controls
- 8 px cards, Flyouts, and dialogs
- Full radius only for switches, filter chips, and small badges
- 4 px spacing grid: 4, 8, 12, 16, 24, 32, 40, 48, 64 px
- Card elevation 2
- Hovered card/carousel elevation 8
- Flyout elevation 16
- Dialog elevation 64
- Acrylic blur 30 px and saturation 125 percent
- State motion 100 to 150 ms
- Surface motion 200 to 250 ms
- State easing `cubic-bezier(.33,0,.67,1)`
- Enter easing `cubic-bezier(.1,.9,.2,1)`
- Exit easing `cubic-bezier(.9,.1,1,.2)`

All motion becomes instant under `prefers-reduced-motion`.

## Will not look generated

| Avoid item | Specific alternative |
|---|---|
| Gradient/glow/blobs | Flat Mica base and flat Layer surfaces |
| Badge-pill headline | Direct left-aligned Title Large heading |
| Uniform icon feature cards | Real screenshot/feature rows and sparse document sections |
| Everything in a card | Base, Layer, SettingsCard, table, row, and text blocks by content |
| Pill buttons | 4 px controls; full radius only for filters/switches/badges |
| Large corners/heavy shadows | 8 px maximum for surfaces, low strokes, Fluent elevation |
| Colored icon tiles | Outline SVG icons in text color |
| Emoji/Unicode icons | Inline SVG icons on a 20 px grid |
| Hype or invented claims | README/docs copy and build-derived numbers |
| Uniform spacing | 4 px grid with distinct component and section rhythms |
| Teal/purple/indigo default accent | Fluent blue light and cyan dark |

## Open questions

1. Should the landing hero use the light-first or dark-first visual by default?
2. Should search recents be browser-local only, or omitted entirely?
3. Should the fixed install bar remain across the landing page or appear after Install enters view?
4. Should icons be licensed/vendored from Microsoft or drawn locally?
5. Is the opt-in phone panel Studio theme in scope?
6. Should search share one result dropdown for templates and widgets or use separate sections?
