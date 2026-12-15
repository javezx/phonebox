# 13b root causes and round 2 result

| Root cause | Files and selectors | Images |
|---|---|---|
| Narrow or mismatched grid tracks pushed labels and controls | `settings.html` `.field`, `.field-inline`, `.grid2`, `.phone-device-fields`, `.ed-cols`, `.widget-position-row` | 01, 02, 03, 05, 10, 11, 12, r2-02, r2-05, r2-06, r2-08, r2-10 |
| Breadcrumb separators were text nodes and the title was stacked | `settings.html` `#crumb`, `.crumb-parent`, `.crumb-separator`, `.crumb-current` | r2-01, r2-05 |
| Hint text was placed after grid controls instead of in the description track | `settings.html` `.field > .hint`, `.field > .row`, Ping and AI quota markup | 08, 12, r2-01, r2-10 |
| Native select popups inherited browser colors | `settings.html` `select`, `option`, `optgroup`, `:root[data-theme]` | r2-07 |
| Settings bootstrap stopped before navigation initialized | `settings.html` tried to replace `PhoneBoxI18n.applyDom`, but the exported i18n API is frozen; the resulting exception aborted the initializer | current 2560px capture |
| The fixed command bar covered page content at the viewport edge | `main` flowed with the document while `.command-bar` was fixed over it, so content and resize affordances could occupy the same viewport rectangle | current 2560px and 1280px captures |
| Existing custom Select option labels stayed in the old language | The shared Select detaches its native `<select>`, so `I18n.applyDom()` cannot reach `data-i18n` options; the component only refreshed them on option mutation or popup open | language-change regression test |
| Shortcut fields overflowed into the adjacent column | Fields are nested under wrapper divs inside `.grid2`, so the direct-child stacking rule did not match; the 280 px label track, 240 px control minimum and 24 px gap exceeded each half-width column | 2560px overlap audit |
| Wi-Fi pairing labels and inputs overlapped | The pairing address and pairing code were two label/input pairs inside one `.field`, which assigns every label and control to the same CSS grid areas | Phone connection screenshots at 2560px, 1280px and 900px |
| Updates spans were reported as overlapping when their text wrapped | The checker used one union rectangle for a multi-line inline span, which can include empty space between separate line fragments | Updates screenshots at 1280px and 900px |
| Checkboxes, switches and rules used inconsistent sizes or pill radii | `settings.html` `.check input`, `.switch`, `.rule .day` | 07, 11, r2-04, r2-08 |
| Buttons and page action groups had no shared 32 px anatomy | `settings.html` `.btn`, `.action-row`, `.page-action-primary`, `.page-action-home`, News feed markup | 02, 06, 09, r2-03, r2-09 |
| Long descriptions stayed visible in dense cards | `settings.html` `condenseLongDescriptions()`, `.pb-short`, `.pb-condensed`; long Description markup | r2-05, r2-06, r2-08 |
| The General route duplicated dedicated nav cards | `settings.html` `LEGACY_ROWS`, `AREAS`, `buildIndex()`; `SETTINGS-TABS.md` | r2-01 to r2-10 |

## Twenty-two screenshot results

1. 01: Metric tile fields now share a stable 2-row/4-column position grid without crossing labels or card edges.
2. 02: Page actions are split into primary, home/back, and destructive groups.
3. 03: The shortcut selects and icon-size segmented control have stable, readable widths.
4. 04: Rule options use one control-aligned row pattern and square 4 px day chips.
5. 05: Phone rows use equal control tracks and uninterrupted hairlines.
6. 06: Wi-Fi and Tailscale action buttons share one height and the paragraph is no longer crowded.
7. 07: Kiosk checkboxes share the 20 px checkbox size and first-line baseline.
8. 08: Ping hint text stays below and separate from adapter checkbox rows.
9. 09: News feed actions share one 32 px height.
10. 10: OLED pixel shift and idle-dim labels retain enough width beside their controls.
11. 11: Battery care select text and checkbox rows align in the shared grid.
12. 12: AI quota hints and fields no longer overlap.
13. r2-01: Ping hint separation and the lone breadcrumb separator are fixed.
14. r2-02: CPU load now stays in the widget inspector, outside the palette list.
15. r2-03: Page options are grouped into primary actions and a separate home/destructive area.
16. r2-04: Rule summaries, labels, controls and day chips are aligned and unclipped.
17. r2-05: Phones introduction text is condensed and phone controls align without lone separators or default scrollbars.
18. r2-06: Wallpaper controls align, Power standby text is condensed, and scrollbars use tokens.
19. r2-07: Native select popups use theme-aware option colors in dark and light themes.
20. r2-08: Control Deck headings, binding controls and action rows use the shared type and row patterns.
21. r2-09: News feed buttons remain equal-height and aligned.
22. r2-10: AI quota paragraphs are separated and long text is held in disclosures.
