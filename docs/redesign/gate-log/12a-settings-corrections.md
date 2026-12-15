# Gate: 12a Settings corrections   date: 2026-12-11   loops: 5

Guidelines used: L3, L6, A2, A4, A5, A7, A8, T1, T2, T3, T4, T6, T7, C2, C3, X1, X4.

Automated:
- 1 PASS - layout audit 40/40 combinations: Pages and Hardware sensors, widths 320/360/780/1024/1440, light/dark, LTR/RTL.
- 2 PASS - no text clipping found by the layout audit across 40 combinations.
- 3 PASS - no direct-layout overlap/outside-parent violations in the layout audit.
- 4 PASS - visible direct controls and link targets meet desktop/mobile target checks.
- 5 PASS - target-size check included in the layout audit.
- 6 NOT RUN - full tab-order/focus obscuration audit and axe-core are not available in the existing test dependencies.
- 7 NOT RUN - axe-core is not installed; no dependency was added without approval.
- 8 PASS - cross-browser suite 10/10 across Chromium, Firefox, and WebKit.
- 9 PASS - layout audit structure checks found one h1 and no unlabeled visible controls.
- 10 REPORT - staged checkbox controls: 45 staged, 0 instant switches; 42 static and 3 generated. No role/switch or aria-checked switch markup remains.

Cross-browser: Chromium PASS (10/10 cross-browser surfaces), Firefox PASS (10/10), WebKit PASS (10/10). Layout matrix Chromium PASS 40/40.

Manual:
- 1 YES - Pages 1440: title and lead lead to the page list/editor hierarchy; 360: hierarchy remains visible without overlap.
- 2 YES - Save is the single accented action in the existing command bar.
- 3 YES - Cards and rows use clear spacing, with the group area separated from row controls.
- 4 YES - A2 trailing controls are aligned in existing card rows; the Hardware sensors card uses a leading label and trailing checkbox.
- 5 YES - Sprite icons replace rendered emoji; clickable controls have fills or borders.
- 6 YES - trailing controls share right edges in card rows.
- 7 YES - checked and unchecked checkbox states are visibly distinct; forced-colors rules include checked and indeterminate marks.
- 8 YES - worst 360 px palette wrapping was corrected and recaptured in light and dark.
- 9 YES - existing page and widget values are not displayed as emoji; new choices render inline SVG sprite icons.
- 10 YES - sensor status and advanced controls are in one Hardware sensors card; no duplicate setting moved in Part A.
- 11 YES - staged checkbox controls do not mix instant action controls.
- 12 YES - no setting is duplicated by the sensor move.
- 13 YES - the existing row/card component remains consistent with prior Settings units.
- 14 YES - light/dark and RTL matrix ran; screenshots show equal hierarchy.
- 15 YES - compared with Microsoft SettingsCard, toggle-versus-checkbox, and Fluent 2 spacing guidance.

Deliberate overlays (data-overlay): none.

Defects found and fixed during loops:
- Fixed misplaced inline CSS that caused the original blank Settings page.
- Corrected stale 43/44 card-index expectations.
- Replaced rendered emoji picker choices with inline sprite choices while preserving old stored values.
- Fixed HA and icon test selectors for sprite-based pickers.
- Added visible indeterminate checkbox styling and forced-colors handling.
- Raised narrow touch targets, sensor link, and palette row heights.
- Updated stale nvidia-smi and Home Assistant editor assertions.

Not verified:
- .NET tests: NOT RUN; installed SDK 9.0.321 cannot build the net10.0 test project.
- axe-core and full focus/tab audit: NOT RUN; package is not installed and was not added.
- Full Chromium suite: 1679 PASS / 42 FAIL in a high-concurrency 1721-test run, mostly unrelated timeouts and broad suite failures; relevant sensor tests pass in isolation.

Gate: RED
