# Quality gate

Every unit of work passes this gate **before** you start the next one and **before** you say it is done. A unit is one page, one settings tab, one section of the landing page, or one component group. Rules: `docs/redesign/GUIDELINES.md`. The gate exists because earlier output shipped with overlapping text, controls with no clear place to click, and too much on screen.

**The gate is red until every item below has evidence. A red gate means: fix, then run the whole gate again. You do not move on, you do not summarize as finished, and you do not ask me to review a red unit.**

## 0. Ground rules

1. **No claim without evidence.** Each check gets PASS, FAIL or NOT RUN, with the command output or screenshot path beside it. A check you could not run is NOT RUN and keeps the gate red.
2. **Re-run everything after every fix,** not just the failed check. Fixes cause regressions.
3. **Never game the gate.** Do not loosen a threshold, delete or skip a check, shrink the width, theme or language matrix, hide an element with `visibility` or `opacity` to dodge a check, or add an ignore attribute to a real element. An element may carry `data-overlay` only if it is a deliberate overlay (focus ring, badge on an avatar, tooltip, menu, toast) and you list it in the log with the reason.
4. **Root cause, not patches.** When text overlaps or clips, apply GUIDELINES T1 to T5 (the `min-width: 0` chain, wrapping, `flex: none` on icons, the control wrapping below the text). `overflow: hidden` on a container is not a fix.
5. **Read before you change.** Read the markup and CSS involved before editing, and say what you found.

## 1. Set up once (first unit only)

Create `tools/ui-tests/layout-audit.spec.js` and `docs/redesign/gate-log/` and reuse them for every unit. The spec takes a list of URLs and runs, for each URL, every combination of:

- widths: **landing and pair pages** 320, 360, 780, 1024, 1440; **settings pages (desktop only)** 1024, 1280, 1440, 1920. Do not test or adapt the settings page below 1024 px.
- themes light and dark
- direction LTR and RTL (`dir="rtl"` on the root)
- a **long-text mode**: before the checks run, append 40 percent extra characters to every text node's content in the page (a pseudo-localization step) and set the root font size to 200 percent in a second pass

It uses Playwright in Chromium, and the cross-browser spec covers Firefox and WebKit. It reports, per combination, every violation with a selector and the rectangle involved. The checks are:

| # | Check | Fails when | Guideline |
|---|---|---|---|
| 1 | No horizontal scroll | `documentElement.scrollWidth > clientWidth` (except inside a deliberate scroll container) | T7 |
| 2 | No text clipping | any element with text has `scrollWidth > clientWidth` or `scrollHeight > clientHeight` and is neither a scroll container nor a deliberate ellipsis element that exposes its full text via `title` or `aria-label` | T2, T3 |
| 3 | No overlap | two visible text blocks or interactive elements have intersecting rectangles (more than 1 px of overlap) and neither contains the other, excluding `data-overlay` elements | T1, T4, T5 |
| 4 | Nothing outside its parent | a child's rectangle extends beyond its non-scrolling parent's rectangle | T1 |
| 5 | Target size | an interactive element is smaller than 24 x 24 px, or (landing, pair and panel only) at widths of 780 and below smaller than 40 px tall (the 24 px spacing exception must be justified in the log) | A4 |
| 6 | Focus | tabbing through every focusable element: each shows a visible indicator, none is hidden under a sticky or fixed bar, tab order follows visual order | A5, L9 |
| 7 | Accessibility scan | axe-core (`@axe-core/playwright`) reports zero serious or critical violations, including color contrast and accessible names | X1, X2 |
| 8 | Console and network | zero console errors, zero failed requests, no request to a host other than the allowed ones | AGENTS.md |
| 9 | Structure | exactly one `h1`, no skipped heading levels, every form control has a label | L2, L3 |
| 10 | Density report | prints, per group, the number of rows and, per row, the number of controls; flags groups over 7 rows, rows with more than one control, pages with more than 5 groups visible, and more than one accent button in a view | L4, L5, D2 |

Check 10 reports instead of failing, but every flag needs a one-line written justification or a fix. Checks 1 to 9 must show zero violations.

Also add the spec to the cross-browser run (Chromium, Firefox, WebKit) for checks 1, 2, 3, 4 and 8 at widths 360 and 1440 (settings: 1024 and 1440) in both themes.

## 2. The loop for each unit

1. **Plan in five lines:** the layout, the components from GUIDELINES you will use (with rule ids), what you will delete.
2. **Implement.**
3. **Run the automated gate** (section 1) against the unit's URLs. Paste the summary line per check.
4. **Capture screenshots** with `tools/capture-screenshots.js` at the unit's widths from section 1 (settings: 1920, 1440, 1280 and 1024 px) in light and dark, plus one RTL capture at 1440 and one long-text capture (1280 px for settings, 780 px otherwise). Also capture each state that exists on the unit (hover, pressed, focus, disabled, error, empty, loading, dialog or menu open) at 1440 in both themes. Open every image and look at it.
5. **Answer the manual review** (section 3) in writing with specifics.
6. **Fix every FAIL, then go back to step 3.**
7. **Write the gate log** `docs/redesign/gate-log/<unit>.md` and only then report the unit as done.

If the **same defect survives three loops**, stop. Do not keep patching: write the root cause, the three things you tried, and what you need, and wait for me.

## 3. Manual review (answer YES or NO to each, with evidence: the screenshot path and what you see)

**Hierarchy**
1. Squint test: at the narrowest and widest supported width (settings: 1024 and 1920), can you see, in order, the page title, the groups, the rows, the controls? What is the first thing the eye lands on, and is it the right thing?
2. Is there exactly one accent (primary) button, and is it the most important action?
3. Does space between groups clearly exceed the space inside a group (L6)?

**Where to grab**
4. For every row, can you point at the control in two seconds? List any row where you could not.
5. Is everything clickable visibly clickable, and is nothing else styled as clickable (A1)?
6. Do all trailing controls in a group share the same right edge, and all labels the same left edge (A2)? Measure it, do not eyeball it.
7. Do hover, pressed, focus, disabled and error each look different from default (A3)? Name the screenshots.

**Clean text**
8. At every width, in both themes, in RTL and in long-text mode, is every word fully visible and nothing overlapping? Name the worst case you found and what you did about it.
9. Is every truncated text recoverable (tooltip and accessible name) (T3)?

**Less going on**
10. For every visible element: what job does it do (L10)? List anything you removed.
11. Does any row have more than one control, or any group more than seven rows, or any view mix identity, state, commands, settings and view controls at one visual weight (D2, D3, L5)? How did you resolve it?
12. Does any setting appear twice, or any status appear in more than one place (D4, D5)?

**Consistency and platform**
13. Does the same component look identical here and on the previous unit (C2)? Compare two screenshots.
14. Light and dark have equal quality, and RTL mirrors correctly (X4)?
15. Compare with a reference: open the nearest equivalent in the Windows 11 Settings app or WinUI Gallery (or use the screenshots I supplied), or, if you cannot, name the exact Microsoft guideline sections you compared against. What is different, and is the difference deliberate?

## 4. The gate log (`docs/redesign/gate-log/<unit>.md`)

```
# Gate: <unit>   date: <date>   loops: <n>
Guidelines used: L3, L6, A2, T1 ...
Automated: 1 PASS (summary) | 2 PASS | ... | 10 report: <flags and justifications>
Cross-browser: Chromium PASS | Firefox PASS | WebKit PASS (or NOT RUN: reason)
Manual: 1 YES (img path, what I see) | 2 YES | ...
Deliberate overlays (data-overlay): <list with reasons> (empty if none)
Defects found and fixed during loops: <list>
Not verified: <list, or "nothing">
Gate: GREEN / RED
```

A unit is done only when the log says GREEN and every line has evidence. Your final message for the unit contains the log path, the screenshot paths, and three plain sentences describing what you see.
