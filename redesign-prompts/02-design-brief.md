Read AGENTS.md first and follow it strictly. Do not write any site code in this step.

Study the four attached reference screenshots, the "before" screenshots from step 01, and the target in AGENTS.md (Windows 11 Mica and Fluent 2). Write `docs/redesign/DESIGN-BRIEF.md`:

1. **What the screenshots do well**, as principles: hierarchy, density, spacing rhythm, type scale, how selection, hover, "live" and focus states look, how overlays sit over the page. No pixel measurements and nothing about their media content.
2. **How Fluent and Mica apply to a website.** Be honest about what a browser cannot do: real Mica samples the desktop wallpaper, so state exactly how we imitate it (flat tinted base plus Layer), where acrylic is allowed and why only there, and the fallback when `backdrop-filter` is missing.
3. **A page-by-page layout sketch in words** for the landing page, the settings page, and the pair page: the grid, the navigation pattern (NavigationView rail, top bar, breadcrumb), what sits on the base, what sits on a Layer, what is a card and what deliberately is not. Say what makes each section a different shape. Name every Fluent pattern you use.
4. **A mapping table** from each reference idea to a PhoneBox surface: search with recents (templates and widgets; the settings filter), chips (widget categories), carousel (templates), dense list (widgets), bottom bar (install command), icon rail (landing navigation), two-pane settings, theme gallery (template and appearance-preset pickers), focus view (big-number widgets in the opt-in panel theme).
5. **The frozen token set:** color for light and dark (with measured contrast ratios), type ramp, spacing (4 px grid), radii, strokes, elevation, blur, motion durations and easing. Start from the values in AGENTS.md; change them only with a reason.
6. **A "will not look generated" plan:** for each item in the AGENTS.md avoid-list, the specific alternative you will use.
7. **Open questions for me** (maximum six). Include: dark-first or light-first for the hero, whether to vendor a subset of Fluent System Icons (MIT), and whether the panel theme is in scope.

Stop after writing the brief and wait for my approval.

Reference screenshots (attach these images to the chat before sending):
- `redesign-prompts/prompt_material/01-home-search-recents.jpg`
- `redesign-prompts/prompt_material/02-settings-themes-modal.jpg`
- `redesign-prompts/prompt_material/03-home-carousels-and-bottom-bar.jpg`
- `redesign-prompts/prompt_material/04-focus-view.jpg`
