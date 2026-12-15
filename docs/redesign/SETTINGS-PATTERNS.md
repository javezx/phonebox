# Settings form patterns

## Inventory

The settings view contains six routed sections, 43 General settings cards, 129 row groups, 271 labelled fields, 103 checkbox labels, 19 two-column form groups, 30 disclosures, one data table, and several live list editors. The Pages section additionally owns the fixed 12 × 6 canvas, phone frame, widget palette, and scaled live preview.

The styles below are shared across all sections; they describe structure, not navigation or behavior.

## Canonical patterns

1. **SettingsCard row** — a clear label/title and optional secondary description on the leading side, with a 32 px text, number, time, URL, password, or select control aligned to the trailing side. Labels stay associated with their existing controls.
2. **ToggleSwitch row** — a text label and optional description with a native checkbox or switch aligned to the trailing side. State is also stated with localized On/Off text; color is not the only signal.
3. **Grouped form** — related SettingsCard rows separated by hairlines, including paired controls, two-column fields, segmented controls, and small action rows. The group is not nested inside a separate card for each field.
4. **Collection and table** — repeatable calendar, feed, camera, printer, phone, shortcut, rule, webhook, and app rows with their existing add/remove/edit actions. Horizontal tables scroll within their own wrapper.
5. **Instruction and InfoBar** — short descriptions stay near their relevant action; long guidance is disclosed where it does not change a documented route. Warnings use semantic icons and a leading edge, not colored banner fills.
6. **Expander and ContentDialog** — native `details`/`summary` for secondary options and native `dialog` for confirmations, crop, pairing, import, and other modal workflows. Dialog actions are named for their outcomes and retain existing operation semantics.

## Section coverage

| Section | Existing structures covered |
|---|---|
| Pages | SettingsCard rows, toggles, grouped editor controls, template and widget collections, fixed-geometry canvas, phone preview, live-preview controls, disclosures, and dialogs |
| Shortcuts | Shortcut deck, grouped fields, action rows, and confirmation dialog |
| Rules | Repeatable rule rows, grouped controls, day selection, disclosures, and action rows |
| General | SettingsCard rows, toggles, grouped fields, integration and device collections, status and warning messages, and disclosures |
| Webhooks | Instruction blocks, example rows, actions, pushed-value table, and confirmation dialog |
| Advanced | Read-only definition list, JSON text editor, inline validation, and action row |

## Preservation rules

- Keep every route, element id, `data-bind`, and `data-i18n*` key.
- Keep save/revert behavior and the timing at which settings are applied.
- Keep the Pages editor canvas, phone frame, palette, and live preview geometry and positioning.
- Build dynamic labels and descriptions with text nodes / `textContent`; do not interpolate agent, settings, or network data as HTML.
