Read AGENTS.md first and follow it strictly. Rebuild the shell of the settings page to match the attached settings reference, in the Windows 11 Settings idiom. Replace the page's whole style block with a new one built on the shared tokens (run `tools/sync-design-tokens.py`), deleting every old rule. Edit markup and script with small targeted edits only; never rewrite the whole 500 KB file.

Before coding, list the CSS classes and ids the existing markup and script depend on (`INVENTORY.md` has the hooks) and plan which class names you keep so the script keeps working.

**Layout.** One window-like surface on the Mica base: a NavigationView pane on the left and a Layer content area on the right with an 8 px corner where they meet.

- **Pane.** At the top the existing filter (`#idxFilter`) styled as a search box ("Find a setting") with a Ctrl+K (Cmd+K on macOS) hint; that shortcut focuses it from anywhere. Add no single-character shortcut (WCAG 2.1.4). Below it the existing list (`#idxList`) grouped under small Caption group labels (Layout, Connections, Integrations, Look, App, or whatever the real nav supports), each item an icon plus label. The selected item has a 3 px accent indicator on the leading edge and a soft fill, as in Windows 11. Keep the "No setting matches" state, restyled as an InfoBar.
- **Header.** The existing breadcrumb (`#crumb`) becomes the page header: parent crumbs in secondary text, the current page as a Title, using the same path wording the docs use ("Settings > Pages").
- **Phone status.** Remove the header "phone" status pill (`#phone`) from view, as AGENTS.md describes. Replace it with one quiet status line at the bottom of the navigation pane (small phone icon plus the existing label with the transport after a middle dot, secondary text, no capsule, no glowing dot), and add a warning InfoBar at the top of the content area only when no phone is connected, built from the existing problem messages as AGENTS.md describes. Keep `#phone` in the DOM, hidden, and drive both from the `i.connected` and `i.via` values `loadInfo()` already reads. No new polling, no new strings, a fixed-height status line, `role="status"`, and never color alone.
- **Command bar.** Save and Restart stay working and move into a sticky bottom command bar on the Layer (accent Save, standard Restart), with any unsaved or restart-needed state shown as a small InfoBar, not a banner. Set `scroll-padding-bottom` to the bar's height so it never covers a focused control.
- **Desktop only.** The settings page is a PC tool: no phone or tablet layout, no drawer, no compact or icon-only pane, no touch-size controls. The pane is 280 px wide at 1280 px and above and 240 px from 1024 to 1279 px. The shell has `min-width: 1024px`; below that the page simply scrolls horizontally.

Do not reorder settings in a way that changes a documented path. Add new group labels to the English strings and sync every locale with `tools/sync-locales.py`. Keep the demo build's script injection working (run `python tools/pages/build.py _site`).

Run the screenshot loop at 1920, 1440, 1280 and 1024 px in both themes and with Arabic (RTL), then the Playwright specs that cover settings.

Reference screenshots (attach these images to the chat before sending):
- `redesign-prompts/prompt_material/02-settings-themes-modal.jpg`
