Read AGENTS.md first and follow it strictly. Create the one icon set used by all three surfaces.

1. List every icon the redesign needs: navigation (Demo, Templates, Widgets, Features, Platforms, Security, Install, Docs, FAQ), actions (search, close, copy, check, more, chevron left/right/down, external link, GitHub), settings groups (layout, connections, integrations, appearance, app, and so on from the real nav items in `settings.html`), states (history, delete, info, warning, error), and widget categories from `widgets.json`.
2. **Sourcing.** Recommend whether to vendor a subset (no more than 60) of Microsoft's Fluent System Icons (MIT licensed) as individual SVG paths, with the license text added to the repo, or to draw them. Explain the trade-off and **ask me before adding anything**. If I approve and you cannot download them, tell me exactly which files to drop in. If I choose to draw them, draw on a 20 px grid, regular weight, 1.5 px stroke, round caps and joins, `currentColor`, and keep optical weight identical across the set.
3. Output a single inline SVG sprite (`<symbol>` per icon) that can be pasted into each page, plus a `docs/redesign/icons.html` preview at 16, 20 and 24 px in light and dark. Icon-only buttons keep an accessible name.
4. No icon appears on a colored tinted tile as decoration.

Do not change any page yet.
