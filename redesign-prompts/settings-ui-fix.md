# Settings UI repair — TOP PRIORITY

**Priority:** This task outranks every other redesign prompt. Finish it before continuing the numbered prompt pack.
**Why:** The settings screens have overlapping text, unreadable dropdowns and cramped layouts. The network/ping overlap has already been "fixed" 7 times and is still broken, so earlier fixes were patching symptoms.

## Goal

Every settings screen is readable, aligned, well spaced and easy for a non-technical person to use. No text overlaps anything. Every dropdown is dark and readable. This is proven by an automated Playwright audit **and** by you looking at each screenshot.

## Read first

- AGENTS.md rules still apply. This file only sets order and scope.
- The user's screenshots may be attached. If they are not, the screen descriptions below are authoritative.
- Treat the ping/network-adapters overlap as unsolved. Do not trust earlier attempts. Find the root cause (see Rule 2).

## Rules (each has a reason)

1. **Fix shared components first, then screens.** The same bugs (white dropdowns, overlaps, cramped spacing) repeat across many screens. One shared fix covers all of them and cannot drift apart.
2. **Find the root cause of every overlap before editing.** Look for `position: absolute`, negative margins, fixed heights/`min-height` on rows, grid areas or rows that collide, transforms, floats, or labels placed in rows too short for their text. Write the cause in one sentence in your notes. Patching the symptom is why this failed 7 times.
3. **Use layout flow, not positioning.** Rows are flex or grid with gaps. Spacing comes from `gap` and the spacing tokens, not from margins stacked on individual elements.
4. **Reuse existing design tokens.** If a token is missing, define it once in the central tokens file and use it everywhere.
5. **Never mark something fixed from reading code.** "Fixed" means the Playwright check is green **and** you viewed the screenshot and wrote a one-line verdict.
6. **Do not stop to ask questions** except for the Ask-first list below. Make a decision, note the assumption in the final report, keep going.

## Workflow (follow in order)

1. **Fix P0 first, before anything else.** Rebuild the Home page card (see P0). Take one quick screenshot with a throwaway Playwright script, open it, and confirm it looks clean. Do not start the inventory or the audit until this card is done.
2. **Inventory (no edits).** List every settings category and sub-page from the navigation (there are many). Create `ui-audit/CHECKLIST.md` with one row per page. Include both pages named "Phone connection".
3. **Build the audit.** Create `tests/ui-audit.spec.ts` (spec below). Run it once to capture the baseline. The failures are your to-do list.
4. **Fix the rest in priority order (P1 onward).** After each item, run only that page: `npx playwright test tests/ui-audit.spec.ts -g "<page name>"`.
5. **Full pass check.** After all items, run the full suite once. If a page that was green is now red, fix it before anything else. Fixing one page often breaks another.
6. **Repeat full passes** until the suite is fully green. Maximum 3 passes. If still failing, stop and report exactly what fails and why.
7. **Final run, then report.** One last full run, save screenshots to `ui-audit/after/`, and write the report (format at the bottom).

### Time budget

The user will not wait more than 10 minutes for a verification run. Target under 5.

- Run against the dev server or static build through Playwright's `webServer` with `reuseExistingServer: true`. Do not rebuild the app between runs.
- `npx playwright test tests/ui-audit.spec.ts --reporter=list --workers=4`, headless, Chromium only.
- Three viewport widths: 2560×1300 (the user's real, wide window; the last run only tested narrower widths, so the wide-window overlaps were never caught), 1280×800 and 900×700. Layout rules behave differently above and below 1440px.
- Run the full suite once per pass, not after every small edit.

## Screens to fix (priority order)

### P0 — Pages › "Home" page card (fix this first)

**Seen:** Header row with page icon, name field, "Shown" checkbox and up/down arrows. Below it a loose row of text links (Replace with template…, Duplicate page, Export page, Clear). Then a second row with a house icon, "Home page", "Back home after", a dropdown, and a red "Delete page" crammed on the same line. "Photo background" sits alone underneath. Nothing is grouped, widths and baselines are inconsistent, and it reads as clutter.

**Required:** Rebuild as one clean card with three clear zones, and apply the same card to every page in the list.

```
+--------------------------------------------------------------+
| [icon] [ Page name ........................ ]  [x] Shown  ^ v |
|--------------------------------------------------------------|
| Page actions                                                 |
| [Replace with template] [Duplicate] [Export] [Clear]         |
|--------------------------------------------------------------|
| Home page                                  (toggle or tick)  |
| Back home after          [ default (never)           v ]     |
| Photo background                           (toggle or tick)  |
|--------------------------------------------------------------|
|                                              [Delete page]   |
+--------------------------------------------------------------+
```

- Page actions are real secondary buttons with equal height, not bare text.
- Settings use the label-left, control-right row pattern from "Shared design rules".
- "Delete page" is separated (own row or footer), red, and visually distinct from normal actions.
- Header controls align on one baseline with equal heights.
- Remove anything that repeats itself. The house icon currently appears twice (beside the name and beside "Home page"); keep one clear indicator of which page is home. "Shown" gets a plain-language helper line saying what it controls, and sits in the header as a proper labelled toggle or tick.
- The same card layout applies to every page in the list, so it must also work for pages that are not the home page.

### P1 — Dropdowns are white and unreadable (everywhere)

**Seen:** Pixel shift on the Phones page opens a white popup with two readable options and a **blank third row** (likely "Off" drawn white on white). Shortcuts › Command opens a huge empty white popup showing only "Pick a preset…". Native popups ignore the app theme.

**Required:**

- Replace every native `<select>` with one shared `Select` component. Native popups are drawn by the OS, ignore theming, and **cannot be captured by Playwright**, so they cannot be verified.
- The popup uses the dark surface color, readable text (contrast at least 4.5:1), a visible hover state, and a selected state that stays readable (accent tint plus text, not pale blue on white).
- Popup width is at least the trigger width. Max height with scroll. It flips upward if there is no room below. It closes on outside click and Esc.
- Keyboard works: arrows, Enter, Esc, type-ahead. Use `aria-haspopup="listbox"` and visible focus ring.
- No empty rows. Every option shows its label.
- An open popup never permanently hides other fields' labels or inputs.

### P2 — Network: ping host and network adapters (failed 7 times)

**Seen:** The line "Tick only the adapter used for this traffic." is drawn on top of the Wi-Fi adapter row, so the Wi-Fi text and the helper text collide. The "Learn more" row and chevron float at the right, out of place. The ping label is a long sentence jammed next to a greyed "Off" field.

**Required:**

- Ping row: short label **"Ping host"**, helper text below it ("Pinged every 5 seconds for the ping metric and the 'ping high' rule. Leave empty to turn off."), input on the right.
- Adapters section: heading, then the helper sentence **in normal flow above the list**, then one row per adapter (checkbox, name, driver text) with a fixed gap between rows.
- "Learn more" is a normal disclosure row, aligned like the other disclosures in the app.
- Root cause must be written down (Rule 2). The page's overlap test must pass at both viewport widths.

### P3 — Two "Phone connection" pages: DELETE the one under Specialist

**DELETE:** `Settings › Specialist › Phone connection`.
**KEEP:** the other phone connection page, the one that is NOT under Specialist (in the Phone and connection section).

Rule of thumb: anything under Specialist is the page that goes.

**Seen:** The Specialist page is the one in the screenshot (breadcrumb: Settings › Specialist › Phone connection). It has the ADB path, Wi-Fi ADB pairing and connect fields, and "Ignored USB devices". It is visibly broken: the "Pairing code" label is drawn on top of "IP address and port", the pairing input shows ghosted overlapping text, the "Ignored USB devices" dropdown and button sit inside a textarea, and dropdowns cannot be used.

**Required:**

1. Compare both pages (route, file, fields, stored setting keys). Write the comparison into the report.
2. **Before deleting, move every setting that exists only on the Specialist page into the kept page** (for example ADB path, Wi-Fi pairing and connect, ignored USB devices, if the kept page lacks them). Keep the stored setting keys and saved values working.
3. Then delete the Specialist "Phone connection" page: nav entry, route, component, styles, unused strings, tests, and any dead links to it. If the Specialist section is left empty, leave it and say so in the report. Do not remove it.
4. The kept page, including everything moved into it, must have none of the defects above: no overlapping labels, one input per field, the ignored-devices control is a proper row (dropdown + "Ignore device" button, then a list of ignored devices with a remove button each), and all dropdowns use the shared `Select`.
5. If you cannot find a second Phone connection page outside Specialist, delete nothing and report it.

### P4 — Shortcuts

**Seen:** In Command, the "Pick a preset…" text is drawn twice on top of itself. The Arguments and Working folder rows show a label but no usable input. The preset popup is white and empty. Checkboxes and "Long press runs" rows have no consistent spacing.

**Required:** Each field is a label + helper + visible input row. Command uses the shared `Select` plus a text input where free text is allowed. All inputs are visible, aligned and the same height. Checkbox rows have consistent spacing and helper text on its own line.

### P5 — Rules

**Seen:** Rule cards (for example "Claude needs me") pack the title row, "When", "Then", the checkbox and the Options block with almost no vertical space. Day buttons, "Wait", "Page" and their number fields run together. It looks unorganized.

**Required:**

- Rule card padding and row gaps from the spacing tokens, and at least 24px between cards.
- A fixed label column (When, Then, Only, Wait, Page) so controls line up in one vertical edge.
- Group Options into a clearly labelled block with sentence-style rows. Day buttons are a single compact group.
- "Test" and "Delete" sit together in the card header, with Delete visually separate.

### P6 — Phone and connection › Phones

**Seen:** Each phone card has Home page, "Dim when idle" and Pixel shift in three columns, but the controls start at different heights (the Dim field sits lower because it has helper text above it) and widths differ. The device name boxes look disabled. Status text sits loose beside them. It is confusing.

**Required:**

- Card header: device name (clearly editable or plain text, never a grey disabled-looking box), a status chip (for example "USB · connected" or "Wi-Fi · seen 2 min ago"), and WebView version as small muted text.
- "Shows all pages" is a labelled row, then a 3-column grid for Home page / Dim when idle / Pixel shift.
- Every column reserves the same label and helper lines so all three controls share one top edge and one height.
- At narrow width the grid stacks to one column.

### P7 — Everything else (one by one)

Go through every other category from your inventory. Run the five checks below on each page, fix what fails, then recheck it. Pages that were never shown to you are the likely hiding place for the same bugs.

## Five checks for every page

| # | Check | Pass condition |
|---|-------|----------------|
| 1 | Spacing | Row gaps ≥ 12px, card gaps ≥ 24px, control gaps ≥ 8px, consistent padding from tokens |
| 2 | Overlap | No two text or control elements intersect (automated) |
| 3 | Senior-developer quality | Shared components, tokens only, no layout via absolute positioning, no `!important` or magic z-index, no duplicated CSS, labels bound to inputs, visible focus |
| 4 | User-friendly | Plain short labels, helper text one short line, related settings grouped under headings, destructive actions separated and red, disabled looks disabled |
| 5 | Not crowded | One clear primary action per card, whitespace around groups, no walls of text, long sentences moved into helper text or "Learn more" |

## Shared design rules (use existing tokens first; these are fallbacks)

- Spacing scale: 4 / 8 / 12 / 16 / 24 / 32.
- Card: padding 20–24, background one step above the page, 24px between cards.
- Setting row: min-height 48, label (14px) with optional helper (12px, muted) on the left, control on the right in a column 280–360px wide. Stacks below 720px.
- All inputs, selects and buttons in a row share one height (36px).
- Labels are short nouns ("Ping host"). Put explanations in helper text.
- Dark theme text contrast ≥ 4.5:1, including placeholders and disabled states.

## Playwright audit spec (`tests/ui-audit.spec.ts`)

Loop over every page in the checklist at both viewport widths. For each page run:

1. **Overlap:** no two visible text or control elements (that are not ancestor/descendant) intersect by more than 2px in both axes.
2. **Spacing:** sibling rows, cards and controls meet the minimum gaps in check 1.
3. **Clipping:** no text container where `scrollWidth > clientWidth` unless it is meant to ellipsize.
4. **Row alignment:** controls in the same row share the same top (±1px) and height.
5. **Contrast:** text color vs. nearest opaque ancestor background ≥ 4.5:1.
6. **Dropdowns:** open every `Select`, assert the popup background is dark, every option has text, and screenshot it.
7. **Native select ban:** fail if any `<select>` remains in the settings UI.
7b. **Closed dropdowns:** every `.custom-select` has exactly two children (trigger and menu), its menu is not visible while closed, and no option text appears outside the menu. Open one with `I18n.populateSelect` run twice and assert there are no duplicate options.
8. **Screenshot** the page to `ui-audit/<state>/<page>-<width>.png`, then open and look at it yourself.

Starter for the overlap check (adapt, do not weaken):

```ts
const offenders = await page.evaluate(() => {
  const sel = 'label, p, span, h1, h2, h3, h4, legend, small, input, select, textarea, button, [role="combobox"], [role="checkbox"], [role="switch"]';
  const describe = (e: Element) =>
    `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}[${(e.textContent || (e as HTMLInputElement).value || '').trim().slice(0, 30)}]`;
  const visible = (e: Element) => {
    const r = e.getBoundingClientRect(), s = getComputedStyle(e);
    return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
  };
  const els = [...document.querySelectorAll(sel)].filter(visible).filter(e => !e.closest('[data-allow-overlap]'));
  const bad: string[] = [];
  for (let i = 0; i < els.length; i++) {
    for (let j = i + 1; j < els.length; j++) {
      const a = els[i], b = els[j];
      if (a.contains(b) || b.contains(a)) continue;
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (w > 2 && h > 2) bad.push(`${describe(a)} overlaps ${describe(b)}`);
    }
  }
  return bad;
});
expect(offenders, offenders.join('\n')).toEqual([]);
```

If any settings screen is not rendered as web content and Playwright cannot reach it, say so in the report. Do not skip it silently.

## Definition of done (per screen)

- Playwright checks for that page are green at both widths.
- You viewed the screenshot and wrote a one-line verdict in `ui-audit/CHECKLIST.md`.
- The page was rechecked after the final pass (a later fix did not break it).

## Boundaries

**Always**
- Fix shared components before individual screens.
- Rerun the full suite after each pass.
- Keep all existing setting keys and saved values working.

**Ask first**
- Removing any setting or page other than the redundant Phone connection page.
- Adding a dependency other than `@playwright/test`.

**Never**
- Silence a failing check: no deleted assertions, no loosened thresholds, no `data-allow-overlap` on real content. `data-allow-overlap` is only for the internals of a custom control (for example a visually hidden native checkbox), each with a code comment, and the report must list how many exist.
- Hide an overlap with `z-index`, `overflow: hidden`, `!important` or absolute positioning.
- Declare a screen done without a green test and a viewed screenshot.
- Touch files unrelated to the settings UI.

## Final report format

Keep it short. One table:

| Page | Problem before | Root cause | Fixed | Test | Screenshot verdict |
|------|----------------|------------|-------|------|--------------------|

Then list: assumptions you made, `data-allow-overlap` count, files deleted (the redundant Phone connection page), and anything still failing.
