# PhoneBox UI guidelines

The rulebook for every page, component and state in the redesign. It is not background reading: **re-read the section that matches what you are building before you build it, and cite the rule ids (for example L3, T2) in your gate log.** If a rule here and an instinct disagree, the rule wins. If a rule and an official source disagree, say so and follow the source for the platform this site imitates (Windows 11 and Fluent).

Rules marked **house** are PhoneBox's own numbers, derived from the cited guidance but not stated by it. Everything else comes straight from the sources in section 9.

**Surfaces.** The landing and pair pages are responsive. **The settings page is a desktop tool**: it is used on the PC that runs the agent, so it supports 1024 px and wider only (design and test at 1024, 1280, 1440 and 1920) and gets no phone or tablet layout. Where a rule below mentions narrow widths or touch, it applies to the landing, pair and panel surfaces, not to settings.

The test for every screen: **a person who has never seen it can name the page, find the group they want, and point at the control that changes the thing, in about two seconds, with nothing overlapping, clipped or competing.**

---

## 1. Layout and hierarchy (L)

- **L1. One column.** Settings content is a single scrolling column with a constrained maximum width of about 1000 to 1100 px so lines stay readable on wide screens (Microsoft, Guidelines for app settings). Forms in one column outperform multi-column forms (Nielsen Norman Group, Smashing Magazine). Two columns are allowed only where the content is genuinely two things side by side (the Pages editor canvas next to its pane).
- **L2. Fixed order of a page.** Page header (title, one-line description, header actions) then groups. Nothing floats between them without a heading.
- **L3. Group related settings under a section header** in Body Strong (Microsoft). Use one-word, noun labels for headers and settings where possible ("Accounts", not "Account settings"; Microsoft). Sentence case everywhere.
- **L4. At most three levels:** page, group, row. An expander may open one more level of rows, never a second expander inside it (Microsoft's two-level limit; **house** extension).
- **L5. Budget.** **house:** at most 5 groups visible on a page before the rest sit behind expanders or on another page (Microsoft: keep top-level groups to about 4 or 5); at most 7 rows in a group before splitting it into labelled subgroups or moving rare rows into an Expander; one primary (accent) button per view.
- **L6. Proximity carries meaning** (Gestalt; Nielsen Norman Group): space inside a group is always smaller than space between groups. **house** values on the 4 px grid: row padding 12 px vertical and 16 px horizontal, 0 gap between rows in a group (hairline separators), 8 px between a group header and its card, 24 px between groups, 40 px page side padding wide and 16 px narrow.
- **L7. Hierarchy comes from size, weight, color and position, in that order** (Nielsen Norman Group; Microsoft type ramp): page title Title, group header Body Strong, row title Body, descriptions Caption in secondary color. Never more than three text styles in one group.
- **L8. Commands that belong to the workflow are not settings.** Do not put workflow actions in a settings list (Microsoft). Page-level commands sit in the page header or a More menu, never mixed into setting rows.
- **L9. Reading order equals DOM order equals visual order.** No CSS reordering that makes the focus order jump.
- **L10. No decoration without a job.** Every visible element must be able to answer "what does this tell or let the person do?" If it cannot, delete it.

## 2. Where to grab: affordance and signifiers (A)

- **A1. Everything clickable looks clickable, and nothing else does** (Don Norman's signifiers; Nielsen Norman Group). Buttons have a fill or a border; links are underlined or clearly colored; plain text is never interactive.
- **A2. The control sits at the trailing edge of its row,** vertically centered, right edge shared by every row in the group (Microsoft SettingsCard: header, description and icon on the left, the action control on the right). Rows with one control may make the whole row the hit target; a row with several controls never does.
- **A3. Every control has all of these states, and they are visibly different:** default, hover, pressed, focus-visible, disabled, selected or checked, error. Hover is a fill change (no scale or lift). Disabled controls that can explain themselves stay focusable with `aria-disabled` (WAI-ARIA Authoring Practices).
- **A4. Target sizes.** Pointer targets at least 24 x 24 CSS px (WCAG 2.2, 2.5.8, Level AA); controls are 32 px tall on desktop (Windows) and, on the landing, pair and panel surfaces only, at least 40 px on touch widths (Microsoft Fluent states 40 epx; Apple recommends 44 pt; Google Material 48 dp). Undersized targets need 24 px of clear space around them.
- **A5. Visible focus** on every interactive element: a two-tone ring that works on any background, system colors under `forced-colors`. A sticky header or bar never hides the focused element (WCAG 2.2, 2.4.11).
- **A6. Labels are always visible.** Never a placeholder as the only label. Label above the field, or on the leading side in a SettingsCard row (Google UX research via Smashing Magazine; Microsoft).
- **A7. Switch or checkbox by when it takes effect.** A switch for a setting that applies immediately when flipped; a checkbox for a choice that applies after Save or Submit (Microsoft toggle guidance; Nielsen Norman Group; SAP Fiori; Fluent 2 Switch). Do not mix instant and staged controls in one form without separating them.
- **A8. Icons never carry meaning alone.** Icon-only buttons have an accessible name and a tooltip. One icon family, one weight.

## 3. Text must never overlap or clip (T)

Overlap is a bug in the layout, not a styling choice. The cause is almost always one of the rules below.

- **T1. Flex and grid children that contain text get `min-width: 0`.** A flex item's automatic minimum width is its content width, so it refuses to shrink and pushes siblings out (CSS Flexbox spec, automatic minimum size; the explanation is in the WebKit bug 94584 discussion). Put `min-width: 0` on **every** flex item on the path from the row to the text, not only the innermost. In grids use `minmax(0, 1fr)`, not `1fr`.
- **T2. Long strings wrap on purpose.** Text containers get `overflow-wrap: anywhere` (paths, hostnames, tokens, translations). Never a fixed `height` or `max-height` on a text container; never `white-space: nowrap` on anything that is not an intentional single-line truncation.
- **T3. Truncation is deliberate and recoverable.** A single-line ellipsis needs `overflow: hidden; text-overflow: ellipsis; white-space: nowrap` **and** a `min-width: 0` parent, and the full text must be available (tooltip and accessible name). Multi-line descriptions may use `line-clamp` with the full text available. Never clip a control's label.
- **T4. Icons and controls do not shrink:** `flex: none` on icons, checkboxes and switches; controls have a `min-width` and, when the row is too narrow, the control wraps **below** the text (a container query or `flex-wrap`), never on top of it.
- **T5. No absolute positioning for layout.** Absolute positioning is only for overlays, badges on an avatar, and the focus ring. Use flex or grid with `gap`.
- **T6. Plan for text growth:** other languages run 30 to 40 percent longer (German, Finnish, Russian) and Arabic mirrors. Test with strings lengthened 40 percent, in RTL, at 200 percent text size, and with WCAG 1.4.12 text spacing (line-height 1.5, paragraph spacing 2 x font size, letter spacing 0.12 em, word spacing 0.16 em): nothing may clip or overlap (WCAG 1.4.10 Reflow and 1.4.12).
- **T7. Reflow:** on the landing and pair pages, no horizontal scrolling at a 320 px wide viewport (except data that is two-dimensional, such as the canvas). The settings page is exempt: it is a desktop tool with a 1024 px floor (`min-width: 1024px` on its shell), a deliberate departure from WCAG 1.4.10's 320 px reflow for a local administration tool, recorded in `DECISIONS.md`. It must still survive 200 percent text size at 1024 px.

## 4. Less going on (D)

- **D1. Progressive disclosure.** Show what most people need; put the rest behind an Expander, a More menu or a detail pane (Nielsen Norman Group; Microsoft). Advanced settings are collapsed by default.
- **D2. A row is a title, at most one line of description, and at most one control** (plus an optional secondary icon button). A row that needs more is two rows or an Expander.
- **D3. One purpose per screen.** If a view mixes identity, state, commands, settings and view controls at the same visual weight, split them into a header, a menu, a toolbar and a side pane (this is the "fourteen controls" problem).
- **D4. Remove, then merge, then hide.** Delete what is not needed; merge duplicates (no setting appears twice); only then collapse what remains.
- **D5. State goes where it can be seen once.** Connection and save state are one quiet line each, not repeated in several places.
- **D6. Empty, loading and error states exist** for every list and panel and use the same patterns (InfoBar, empty-state text with one action).

## 5. Forms and saving (F)

- **F1. Explicit save for configuration:** one Save per form, never mixed with autosave in the same form, do not hide Save when unchanged (GitHub Primer, Grafana). The status is text ("All changes saved", "Unsaved changes"), never color alone. Keep the user's values when a save fails, and warn before leaving with unsaved changes.
- **F2. Errors are next to the field** with text, an icon and `aria-describedby`, not only a banner and not only color.
- **F3. Specific confirmations or undo.** Prefer an Undo toast for reversible actions; use a dialog with a specific title and verb buttons ("Delete page", "Keep page") only for what cannot be undone (Nielsen Norman Group; Fluent).
- **F4. Native first.** Use `button`, `input`, `select`, `details`, `dialog` before any ARIA widget (the first rule of ARIA, W3C). Radio group for a single choice, checkbox for staged on/off, switch only for instant on/off.

## 6. Interaction, motion and feedback (M)

- **M1.** State changes 100 to 150 ms, surfaces 200 to 250 ms, with the Fluent easing tokens; all instant under `prefers-reduced-motion`.
- **M2.** Every action gives feedback within 100 ms (pressed state) and a result the person can perceive (status text, toast, state change).
- **M3.** No layout shift when text changes (fixed-height status lines, reserved space for toasts and InfoBars).
- **M4.** Every drag has a non-drag alternative (WCAG 2.2, 2.5.7). Every single-character shortcut can be turned off or remapped, or is avoided (WCAG 2.1.4); PhoneBox uses Ctrl+K.

## 7. Accessibility and platform (X)

- **X1.** Contrast at least 4.5:1 for text, 3:1 for UI boundaries and focus rings, in light, dark and forced-colors.
- **X2.** Keyboard: everything reachable and operable; menus, tabs, comboboxes, dialogs and radio groups follow the WAI-ARIA Authoring Practices patterns.
- **X3.** Works in Chromium, Firefox and WebKit; no bare `100vh`; `-webkit-backdrop-filter` beside `backdrop-filter`; solid fallbacks.
- **X4.** Right-to-left: logical properties, mirrored icons where direction matters.

## 8. Code quality (C)

- **C1.** All colors, sizes, radii, shadows and durations come from the shared tokens. No raw hex, no one-off radii, no `!important`.
- **C2.** One component, one implementation. The same row looks identical on every page. Define the pattern once in CSS and reuse it.
- **C3.** Delete dead CSS and old markup as you replace it. No commented-out code.
- **C4.** Comments say why, not what. Names say what the thing is, not how it looks.

---

## 9. Reference library (use these; cite them in `DECISIONS.md`)

`[read]` = opened and read during this project's research. `[listed]` = the canonical page for this topic that I know exists but did not open in that research: read it before relying on a specific number from it.

### Microsoft (the platform this design imitates; first source for conflicts)
- [read] Guidelines for app settings: https://learn.microsoft.com/en-us/windows/apps/design/app-settings/guidelines-for-app-settings (single column, 1000 to 1100 px max width, Body Strong group headers, SettingsCard, one-word labels, group related settings, keep groups to about 4 or 5, no workflow commands in settings)
- [read] Toggle switch vs check box: https://learn.microsoft.com/en-us/windows/apps/design/controls/toggles
- [read] Typography in Windows 11: https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography
- [read] Color in Windows 11: https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/color
- [read] Mica: https://learn.microsoft.com/windows/apps/design/style/mica
- [read] Spacing: https://learn.microsoft.com/windows/apps/design/style/spacing
- [read] XAML theme resources (color values): https://learn.microsoft.com/windows/apps/design/style/xaml-theme-resources
- [read] High contrast themes: https://learn.microsoft.com/windows/apps/design/accessibility/high-contrast-themes
- [read] Fluent 2 typography: https://fluent2.microsoft.design/typography
- [read] Fluent 2 Switch usage: https://fluent2.microsoft.design/components/web/react/switch/usage
- [listed] Fluent 2 components (Dialog, Drawer, Toolbar, MessageBar, Tabs, Badge): https://fluent2.microsoft.design/ (same URL pattern as the Switch page: /components/web/react/<component>/usage)
- [listed] WinUI Gallery, the reference app that implements these patterns: https://github.com/microsoft/WinUI-Gallery
- [listed] Windows Community Toolkit, SettingsCard and SettingsExpander: https://github.com/CommunityToolkit/Windows
- [listed] Fluent System Icons (MIT): https://github.com/microsoft/fluentui-system-icons
- Real apps to open and compare against, not copy: the Windows 11 Settings app, and Microsoft Edge's `edge://settings`.

### Mozilla (CSS and browser behavior)
- [listed] min-width: https://developer.mozilla.org/en-US/docs/Web/CSS/min-width
- [listed] overflow-wrap: https://developer.mozilla.org/en-US/docs/Web/CSS/overflow-wrap
- [listed] text-overflow: https://developer.mozilla.org/en-US/docs/Web/CSS/text-overflow
- [listed] minmax(): https://developer.mozilla.org/en-US/docs/Web/CSS/minmax
- [listed] :focus-visible: https://developer.mozilla.org/en-US/docs/Web/CSS/:focus-visible
- [listed] forced-colors media query: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors
- [listed] backdrop-filter and its compatibility table: https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter
- [read] The explanation of why flex items do not shrink (spec-correct behavior, with the Chromium and WebKit engineers' discussion): https://bugs.webkit.org/show_bug.cgi?id=94584
- [listed] CSS Flexbox spec, automatic minimum size: https://www.w3.org/TR/css-flexbox-1/#min-size-auto

### W3C (the standards)
- [read] WCAG 2.2, 2.5.8 Target Size (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- [read] WCAG 2.1, 2.1.4 Character Key Shortcuts: https://www.w3.org/WAI/WCAG21/Understanding/character-key-shortcuts.html
- [read] WAI-ARIA Authoring Practices, Combobox: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
- [listed] WAI-ARIA Authoring Practices, all patterns (Menu Button, Tabs, Dialog, Radio Group, Disclosure): https://www.w3.org/WAI/ARIA/apg/patterns/
- [listed] WCAG 2.2 quick reference: https://www.w3.org/WAI/WCAG22/quickref/
- [listed] 1.4.10 Reflow: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
- [listed] 1.4.12 Text Spacing: https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html
- [listed] 2.4.11 Focus Not Obscured (Minimum): https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html
- [listed] 2.5.7 Dragging Movements: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html

### Apple
- [listed] Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/ (typography, layout, toggles, accessibility; 44 pt minimum hit target)

### Google
- [listed] Material Design 3: https://m3.material.io/ (48 dp touch targets, states, layout)
- [listed] Android accessibility principles (touch target size): https://developer.android.com/guide/topics/ui/accessibility/principles
- [listed] web.dev Learn Forms: https://web.dev/learn/forms
- [listed] web.dev Learn CSS: https://web.dev/learn/css
- [listed] web.dev Learn Accessibility: https://web.dev/learn/accessibility
- [listed] Lighthouse accessibility audits: https://developer.chrome.com/docs/lighthouse/accessibility/

### UX research
- [read] Nielsen Norman Group, toggle switch guidelines: https://www.nngroup.com/articles/toggle-switch-guidelines/
- [read] Nielsen Norman Group, 4 principles to reduce cognitive load in forms (group fields, visual hierarchy, single column, progressive disclosure): https://www.nngroup.com/articles/4-principles-reduce-cognitive-load/
- [listed] Nielsen Norman Group, visual hierarchy: https://www.nngroup.com/articles/visual-hierarchy-ux-definition/
- [listed] Nielsen Norman Group, progressive disclosure: https://www.nngroup.com/articles/progressive-disclosure/
- [read] Smashing Magazine, designing efficient web forms: https://www.smashingmagazine.com/2017/06/designing-efficient-web-forms

### Major design systems and products to inspect (open them, do not copy them)
- [read] SAP Fiori, switch usage: https://www.sap.com/design-system/fiori-design-web/v1-38/ui-elements/switch/usage
- [listed] GitHub Primer (saving patterns, settings pages; also open github.com/settings): https://primer.style/
- [listed] GOV.UK Design System (the best-researched form patterns): https://design-system.service.gov.uk/
- [listed] Atlassian Design System: https://atlassian.design/
- [listed] Shopify Polaris: https://polaris.shopify.com/
- [listed] IBM Carbon: https://carbondesignsystem.com/
- [listed] Red Hat PatternFly: https://www.patternfly.org/
- Settings pages worth opening side by side: Windows 11 Settings, Google Chrome `chrome://settings`, macOS System Settings, GitHub Settings, Slack Preferences.

### Tutorial sites (syntax lookup only)
- W3Schools CSS reference: https://www.w3schools.com/css/ and GeeksforGeeks CSS: https://www.geeksforgeeks.org/css/. These are tutorials, not specifications. Use them to look up syntax and quick examples. When they disagree with MDN, the W3C specs or the sources above, the sources above win.

### Known conflict, already decided
Windows' own older guidance says to save settings automatically and not to use a button to commit changes; GitHub Primer says to use an explicit Save for configuration. PhoneBox follows the explicit-save model (F1), because its settings are written to disk and restart services, and says so in `DECISIONS.md`.
