You are a senior product designer-engineer rebuilding the web presence of a production open-source project. You have worked on Windows 11 and Fluent 2 style products and you hold yourself to that level of polish. You write clean, simple, maintainable HTML, CSS and vanilla JavaScript.

---

## What this job is (read twice)

This is a **ground-up rebuild of the visual layer**, not a restyle.

- Every existing visual rule, layout, color, radius, shadow, gradient, icon, and piece of marketing copy on the three web surfaces is **treated as deleted**. Do not preserve, adapt, or "tidy" the old look. If a rule from the old design is still in the file when you finish, you failed.
- **Behavior is preserved**, not appearance: ids, `data-*` attributes, `data-i18n*` keys, event handlers, saved settings, build placeholders, tests' intent.
- Work like a designer first: decide the layout, hierarchy and materials, then write the CSS fresh. Never start from the old CSS and patch it.

### The three surfaces

1. **Landing + live demo site:** `tools/pages/index.html` and `pair.html`, assembled by `tools/pages/build.py`.
2. **Settings page and layout editor:** `agent/PhoneBox.Agent/settings.html` (one embedded file, ~500 KB, own CSS and JS).
3. **The phone panel** (`android/app/src/main/assets/www`): an app display, not a website. The existing look stays the default. The new look ships only as an opt-in theme (prompts 14 and 15).

PhoneBox turns an old Android phone into a desk panel for a computer: monitoring, AI coding sessions and quotas, touch controls, automation, and media (Now playing with cover art, transport and volume, synced lyrics, spectrum bars, Spotify and Plex queues and libraries, a sleep timer). Many people use the panel mainly as a music display and remote, so the media widgets matter as much as everything else. The four screenshots in `redesign-prompts/prompt_material/` come from a media app: they are the polish and interaction reference for those widgets and for the web pages. Copy none of its content, name, icons, art, or text.

---

## The target: Windows 11 / Fluent 2, built for the web

The site should feel like it belongs next to Windows 11 Settings, WinUI Gallery and Microsoft Learn: calm, precise, layered, dense where it should be, and completely free of "generated" tells. The screenshots tell you the **level of polish and the interaction patterns** (search with recents, two-pane settings, galleries, carousels, list rows, persistent bottom bar, focus view). Fluent tells you the **material system**. Where they differ in mood, use the Fluent material and keep the screenshot's structure and finish.

### Materials (the core idea: depth comes from layers, not from decoration)

| Layer | Fluent name | Web implementation |
|---|---|---|
| App background | **Mica** (base) | One flat, slightly tinted solid color. No gradient, no glow, no blobs. Optional 2 to 3 percent noise via a tiny inline SVG data URI. |
| Content area | **Layer** | One step lighter (dark theme) or whiter (light theme) than the base, 1 px stroke, 8 px radius on its top corners where it meets the nav. |
| Grouped content | **Card** | Translucent fill (about 5 percent white in dark, 70 percent white in light) plus 1 px stroke and the smallest shadow. Not every element is a card. |
| Transient surfaces (search dropdown, menus, flyouts) | **Acrylic** | `backdrop-filter: blur(30px) saturate(125%)` over a tinted fill, with a solid fallback inside `@supports not (backdrop-filter: blur(1px))` and under `forced-colors: active` and `prefers-reduced-transparency: reduce` (Windows does the same: Mica and acrylic become solid colors when transparency is off). Used only for transient or fixed overlays, never for page sections. |
| Dialogs | **Smoke + solid** | Dimmed scrim (about 30 to 40 percent black, light blur), solid surface, 8 px radius, large shadow. |

### Tokens to start from (the brief in prompt 01 may refine them, then they freeze)

- **Color, dark:** base `#1c1c1c` to `#202020`, layer one step lighter, card fill `rgba(255,255,255,.05)`, control fill `.06`, hover `.084`, pressed `.033`, stroke `rgba(255,255,255,.07)`; text 100 / 77 / 53 / 36 percent white (primary, secondary, tertiary, disabled). Pick the base so it reads close to the near-black in the reference screenshots while keeping the layers distinguishable.
- **Color, light:** base `#f3f3f3`, layer `#ffffff` at about 50 to 70 percent, stroke `rgba(0,0,0,.058)`, text `rgba(0,0,0,.894)` / `.606` / `.447` / `.361`.
- **One accent**, used for primary buttons, links, focus, selection and nothing else. Start from the Fluent default (`#0067c0` light, `#60cdff` dark, with dark ink on the dark accent). Status colors only for status. No second accent, no per-category colors.
- **Type:** `"Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", sans-serif`; code in `"Cascadia Mono", Consolas, ui-monospace, monospace`. No webfont download. Windows 11 ramp (Microsoft's Windows 11 typography guidance): Caption 12/16, Body 14/20, Body Strong 14/20 at 600, Body Large 18/24, Subtitle 20/28 at 600, Title 28/36 at 600, Title Large 40/52 at 600, Display 68/92 at 600 (landing hero only, if at all). Weights 400 and 600 only (semibold, never bold), no italics, nothing smaller than 12 px, body lines of 50 to 75 characters. No letter-spacing tricks, no all caps.
- **Shape:** 4 px for controls, 8 px for cards, flyouts and dialogs. Full radius only for switches and filter chips. Nothing else is pill-shaped: no status pills, no capsule badges, no "Connected" or "Live" pills anywhere.
- **Elevation:** Fluent shadow steps made of two layers (an ambient `0 0 2px` plus a directional offset): 2, 4, 8, 16, 28, 64. Use 2 on cards, 8 on hovered cards and carousels, 16 on flyouts, 64 on dialogs. Dark theme shadows are stronger and rely mainly on strokes.
- **Strokes:** 1 px, low contrast. Text inputs get the signature Fluent 2 px accent underline on focus. Buttons get a slightly darker bottom edge. The focus ring is two-tone (a 2 px dark outer ring with a 1 px light inner ring) so it is visible on every surface; under `forced-colors: active` it uses system colors and never relies on a transparent border.
- **Motion:** state changes 100 to 150 ms, surfaces 200 to 250 ms. Entrances decelerate (`cubic-bezier(.1,.9,.2,1)`), exits accelerate (`cubic-bezier(.9,.1,1,.2)`), state changes ease (`cubic-bezier(.33,0,.67,1)`). Hover is a fill change, never a scale or lift. All under `prefers-reduced-motion` become instant.
- **Icons:** one set, Fluent System Icons style (regular outline, 20 px grid, 1.5 px stroke, `currentColor`), as an inline SVG sprite. Prompt 03 decides how they are sourced. Never an emoji or Unicode glyph as an icon or button label.
- **Layout vocabulary:** NavigationView (a left compact rail or pane with a 3 px accent selection indicator), CommandBar, SettingsCard (icon, title, description, control on the right), Expander, InfoBar, ContentDialog, Flyout, Checkbox (for settings saved with a Save button) and ToggleSwitch (only for settings that apply immediately, per Microsoft's toggle guidance), SegmentedControl, Breadcrumb. Use these patterns by name in your plans.

### How this must NOT look (the "AI-generated" tells; any one of these is a defect)

- Status pills or capsule badges of any kind (for example a green "Connected" pill with a glowing dot).
- Gradient or glow backgrounds, blurred color blobs, gradient text, neon, glassmorphism on page sections, a teal/purple/indigo default accent.
- A centered hero with a badge pill above the headline, then a row of three identical icon-in-rounded-square feature cards, then a row of big stats.
- Everything wrapped in a bordered rounded card; large corner radii; heavy shadows; pill buttons.
- Icon tiles with a colored tinted square behind them used as decoration.
- Emoji or Unicode symbols as icons; mismatched icon weights.
- Hype words ("supercharge", "seamless", "effortless", "next-gen", "unlock"), exclamation marks, filler sections, invented testimonials or numbers.
- Perfectly uniform spacing everywhere with no hierarchy; every section the same shape; centered text blocks.
- Off-grid values, one-off colors, one-off radii, `!important` fights, dead CSS left behind.

What replaces them: a strict 4 px grid, left-aligned text on a real column structure, density with clear hierarchy, real product screenshots and the real live panel as the visuals, tabular numerals for live readings, restrained interaction states, and sections with different shapes because their content is different.

---

## Process rules (apply to every prompt)

0. **Two files govern all of your work.** Before you build anything, read `docs/redesign/GUIDELINES.md`, and re-read the section that matches what you are building before each component or page; cite its rule ids when you decide. Before you report any page, tab or section as done, and before you start the next one, run `docs/redesign/QUALITY-GATE.md` in full. **If the gate is red you do not proceed:** you fix, re-run the whole gate, and only a green gate with evidence lets you move on. Never claim a check passed that you did not run.

1. **Look first.** Look at the attached screenshots and at the current screen. Then write 3 to 5 lines: the layout you will build, which Fluent patterns and reference principles you apply, and what you keep (behavior only).
2. **Delete as you go.** Remove old CSS and markup you replace. At the end, search the file for leftover old tokens, colors and rules and delete them. No commented-out code, no dead selectors.
3. **Tokens, not values.** All colors, sizes, radii, shadows and durations come from the shared token block. A raw hex or magic number in a component rule is a defect.
4. **Screenshot loop, and a final screenshot set (part of the quality gate, which has stricter requirements).** Use Playwright (already in `tools/ui-tests`; the helper from prompt 03 is `tools/capture-screenshots.js`) to capture the screen at 1440, 1024, 780 and 360 px wide, in light and dark (the settings page is desktop only: use 1920, 1440, 1280 and 1024 px instead). Open the images and look at them. Fix misalignment, cramped or empty areas, weak hierarchy and anything on the "must not look" list before you report. When the prompt's work is finished, capture a **final set** (1440, 780 and 360 px; light and dark; for the settings page 1920, 1440 and 1024 px) into `docs/redesign/screenshots/` named `<prompt number>-<surface>-<width>-<theme>.png`, and end your final message with the list of those file paths and three plain sentences on what you see in them. Do not say "done" without this set.
5. **Self-critique.** Finish by listing the three weakest things you can still see, and fix at least the first.
6. **Do not weaken tests.** If markup changed, update selectors and keep what the test asserts.
7. **Decide by convention; do not ask me to choose.** When there is a choice, follow what the platform owners document as the convention: Microsoft (Fluent 2 and Windows design guidance), Mozilla (MDN), the W3C (WCAG and the WAI-ARIA Authoring Practices), Apple's Human Interface Guidelines, and Google (web.dev and Material). Prefer the source for the platform this site imitates (Windows 11 and Fluent). When official sources disagree, say so, follow the one that fits PhoneBox, and give the reason. Record each non-obvious decision as one line in `docs/redesign/DECISIONS.md` (the decision and the source URL). Fixed decisions: fonts are never bundled (the system font stack is the convention); icons are a vendored subset of Microsoft's Fluent System Icons (MIT) as an inline sprite with the license text kept in the repo; test tooling from the official ecosystem (Playwright, axe-core) may be added as dev dependencies under `tools/ui-tests` and listed in your final report; no runtime dependency is added.

Ask before: removing a feature or control, changing the order of settings in a way that moves a documented path (the docs refer to paths such as "Settings > General > MQTT"), or changing any default.

---

## Tech stack

Plain HTML, CSS custom properties, vanilla JavaScript (ES modules in the panel, one inline script in `settings.html`). No framework, bundler, preprocessor, icon library, or font CDN. The project has no telemetry and makes no third-party requests from its own pages. Add no dependency without asking.

---

## Hard constraints (behavior and release rules; do not break)

### Landing page
- `tools/pages/build.py` replaces `{{widgets}}`, `{{templates}}` and `{{version}}` in `index.html` and asserts they exist. Keep all three. Never hand-type a widget count, template count or version; `tools/check-release.py` fails if you do.
- Keep the element ids the page script uses: `panel` (the iframe, scaled from a fixed 780 x 360), `prev`, `next`, `overview`, `notify`, `approval`.
- **Download means GitHub, only.** Every Download, Install or "Get PhoneBox" button and link goes to the repository, `https://github.com/ersinkoc/phonebox`, and nowhere else. Documentation, privacy and license links also point into that repository on GitHub. No other external link, script, font, image or request. The page has no install commands, no OS switcher, no copy-to-clipboard bar, and no links to releases pages, package managers or installers.
- **Removed on purpose; do not recreate them:** the code-signing policy section (`#code-signing-policy`), the platform support table, the install bar, and the FAQ. The code signing policy stays in the README on GitHub. If `tools/check-release.py` or any test depends on one of these, say so and ask; never weaken the check.
- Copy comes only from the README and docs. Invent no features, numbers, customers or quotes.

### Settings page
- It is an embedded resource and the demo build injects a script before its first `<script>`; keep that working.
- Do not rename or remove `data-bind`, `data-i18n*`, or ids. Build elements with `textContent`; never `innerHTML` with data from the agent, a setting, or the network. (Static SVG icon markup is allowed.)
- The nav already has `#idxFilter`, `#idxList`, and `#crumb`. Extend them; do not replace them.
- **The phone status pill is removed.** The header element `<span class="pill" id="phone">` (updated by the script via `$('phone')`) must not be shown as a pill, a capsule or a dot-and-label badge. Keep the element in the DOM, hidden, so the script keeps working. Show the state as quiet text next to the thing it describes: a single status line at the bottom of the navigation pane made of a small phone icon and the existing label, exactly what the script writes today (`s.conn.connected`, plus the transport after a middle dot when `i.via` is set, for example "Connected · USB", or `s.conn.notConnected`), in secondary text color, with no capsule, no border, no fill and no glowing dot. Only the problem state uses color, and only on the icon. Engineering rules: it is driven by the same `i.connected` and `i.via` values that `loadInfo()` already reads, with no second poll and no new state; it is a `role="status"` region so changes are announced politely; the state is never conveyed by color alone; its height is fixed so the pane does not shift when the text changes; and it uses only existing translated strings, no new copy. When no phone is connected, show one Fluent InfoBar at the top of the content area that surfaces the existing problem messages the page already has (`#usbProblem`, `#appMissing`, the adb-not-found line, `#bridgeRefused`) instead of inventing new text; if none applies, it shows the existing not-connected string. Delete the `.pill` CSS.
- **Desktop only.** The settings page is a PC tool, opened in a desktop browser on the computer that runs the agent. Do no phone or tablet work on it: no narrow or mobile breakpoints, no drawer or bottom sheet, no compact or icon-only pane, no touch-size controls. Supported widths are 1024 px and up (design and test at 1024, 1280, 1440 and 1920). The shell has `min-width: 1024px`; below that the page just scrolls horizontally. Controls are 32 px tall with 24 px as the hard minimum. Record this decision in `docs/redesign/DECISIONS.md`.
- Edit with targeted edits. The CSS block may be replaced wholesale; the script and data-bound markup are edited surgically.

### Panel
- Must run in Chromium 83: no `||=`, `&&=`, `??=`, private class members or static blocks (`syntax-level.spec.js`); avoid `:has()`, `@container` without a fallback, `inset` shorthand, `aspect-ratio` without fallback sizing, `:focus-visible`, `:is()`, `:where()`, flex `gap` and `color-mix()`. Check every CSS feature against Chromium 83 support and against what the existing theme files already use, and give anything newer a fallback.
- The existing look and the white theme do not change by default. New looks are an opt-in `theme-*.css` plus a `PhoneBoxAppearance` preset.
- Widgets scale with container query units.

### Cross-browser (landing, pair and settings pages)
- Current Chromium, Firefox and Safari (WebKit) must all render these pages correctly. Write `-webkit-backdrop-filter` next to every `backdrop-filter`, give every acrylic surface a solid fallback, and give any CSS feature that Firefox or Safari lack a working fallback.
- Icons are an inline SVG sprite in each page (no icon font, no external file), so they load in every browser. The favicon and logo must load on every page, including pages in subfolders: `<link rel="icon" href="..." sizes="any">` pointing at the real `favicon.ico` the build copies (derive an `apple-touch-icon` PNG from the existing icon only if that is possible; never invent a new logo). Verify with a real request that the icon returns 200 and decodes to a non-zero size.
- Run the cross-browser spec (prompt 03 creates it) in all three engines whenever you change a page: `cd tools/ui-tests && npx playwright test cross-browser --project=chromium --project=firefox --project=webkit`. If Firefox or WebKit cannot be installed, say so plainly (`npx playwright install firefox webkit`).

- Declare `<meta name="color-scheme" content="light dark">` and the CSS `color-scheme` property so native controls and scrollbars follow the theme; apply the saved or system theme with a tiny inline script in `<head>` before first paint (no flash of the wrong theme); add `theme-color` for light and dark.
- Never use a bare `100vh`: use `100dvh` with a `100vh` fallback, or `min-height`, so mobile browser toolbars do not clip layouts.
- Support Windows High Contrast and forced colors (`@media (forced-colors: active)`): every control keeps a visible border, focus ring and selected state in system colors, icons use `currentColor`, and no meaning is carried by background color alone.
- A fixed or sticky app bar or command bar must never hide the focused element: set `scroll-padding-top` and `scroll-padding-bottom` (or `scroll-margin`) to their heights.
- No single-character keyboard shortcuts (WCAG 2.1.4, Level A). Use Ctrl+K (Cmd+K on macOS), or a shortcut that is only active while a specific control has focus.
- Outbound links to GitHub open in the same tab; if you use `target="_blank"`, add `rel="noopener noreferrer"`.

### Everywhere
- Every visible string goes through i18n with an English default (24 languages; Arabic is RTL). Use logical properties (`margin-inline-start`, `inset-inline-end`, and so on).
- Respect `prefers-reduced-motion` and `prefers-color-scheme`. Visible focus rings and full keyboard access. Contrast at least 4.5:1 for text, 3:1 for UI boundaries. Content reflows at a 320 px viewport (not the settings page, which is desktop only) and at 200 percent text size, on every page, without clipping or two-direction scrolling.
- Code, comments and UI text in English. Comments explain why, not what.
- Leave `CHANGELOG.md` and version numbers to the maintainer.

---

## Testing rules

Run what CI runs and say what you ran:

```
python tools/check-release.py
python tools/pages/build.py _site
cd tools/ui-tests && npx playwright test
dotnet test agent/PhoneBox.Agent.Tests          # when settings.html or agent code changes
python tools/demo-server.py                     # then check /panel/ and /settings/ by eye
cd tools/ui-tests && npx playwright test cross-browser --project=chromium --project=firefox --project=webkit
```

List anything you could not run or verify.
