# PhoneBox redesign inventory

## Landing and live demo

### Keep

- The three build placeholders: `{{widgets}}`, `{{templates}}`, and `{{version}}`.
- Element id `panel`, with the fixed 780 x 360 iframe scaling behavior.
- Element ids `prev`, `next`, `overview`, `notify`, and `approval`.
- The live demo controls that call `onAndroidKey`, `openOverview`, `PhoneBoxDemo.emit`, and `PhoneBoxDemo.ask`.
- Existing README-derived links for GitHub, privacy, quick start, releases, changelog, and license.
- Catalog loading for `templates.json` and `widgets.json`.
- The landing page has no search by decision.
- Template preview navigation and widget search/filter behavior are behavior worth retaining from v1.

### Throw away

- Every existing landing style rule, layout, copy treatment, gradient, glow, card, icon, radius, shadow, and search markup.
- The v1 icon rail and bottom install bar markup.
- The v1 landing template/widget markup and `landing-*.spec.js` selectors tied to that markup.
- The v1 corporate-palette and generated visual treatment.
- The code-signing section and `#code-signing-policy`.
- Platform support table, Platforms navigation, and supported-system proof copy.
- Install bar, install commands, OS switcher, Copy controls, FAQ, and install placeholders.

## Settings and layout editor

### Keep

- The embedded page structure and injection before the first `<script>`.
- All `data-bind`, `data-i18n*`, and element ids.
- Existing save/revert, live preview, language, page, phone, update, and layout behavior.
- `#idxFilter`, `#idxList`, and `#crumb`; preserve settings order and documented paths.
- Dynamic data must use `textContent`, not `innerHTML`.
- Existing Playwright specs that cover settings behavior, RTL, i18n, saving, layout, and each settings section.

### Throw away

- Every settings CSS rule and old visual layout, except behavior hooks and test assertions.
- Old settings card, header, nav, control, modal, and preset markup only when prompt-by-prompt implementation replaces it.

## Pair page

### Keep

- Pairing validation for host, port, fingerprint, and code fields.
- Intent/phonebox deep links and the Android store fallback.
- Element ids `pc`, `hosts`, `check`, `open`, `plainWrap`, `plain`, `bad`, `cannotOpen`, and `ok`.
- Fragment cleanup and privacy behavior.

### Throw away

- Every pair-page style rule, card layout, copy presentation, and old color treatment.

## Existing relevant tests

- `tools/ui-tests/panel.spec.js`, `integration.spec.js`, `settings-index.spec.js`, `settings-save.spec.js`, `settings-live-stage.spec.js`, `i18n.spec.js`, `arabic-settings.spec.js`, `syntax-level.spec.js`, `old-engine-fallbacks.spec.js`, `white-theme.spec.js`, and `white-theme-contrast.spec.js`.
- V1 landing chips and widget catalog behavior may be reused only in later catalog sections; the landing search spec is removed.
