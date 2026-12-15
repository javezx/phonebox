Read AGENTS.md first and follow it strictly. Build the middle of the landing page, fresh, in the new system.

1. **Proof line.** Not a stats strip of big numbers. One quiet row of plain facts under the hero or inside it: widget count and template count from the build placeholders, and "no account, no telemetry". Body size, separated by hairlines.
2. **Features.** Four to six sections, each a different composition, not a grid of identical cards. Each has a short heading, two plain sentences and a text link to the matching page in the GitHub repository's docs. **Use no screenshots and no image files of the product.** The visual in each section is one of: a live panel (a lazy-loaded `iframe` of the real demo panel, shown through the existing demo API in a window frame: Layer, 1 px stroke, 8 px radius, elevation 8; at most two extra live panels on the page), a drawn diagram or specimen built from the tokens (inline SVG or HTML, using real widgets and templates from `widgets.json` and `templates.json`), or typography alone. Vary the layout (text left, text right, a wide visual with a caption below, two small visuals side by side). `tools/pages/build.py` must not copy any screenshots into the site.
3. **How it works.** A three-step diagram (computer agent, USB or Wi-Fi, phone) as an inline SVG drawn with the tokens (strokes, 8 px radii, one accent), plus one sentence per step. It should read as a technical diagram, not an illustration.
There is no Platforms section and no platform table on this page.

Copy comes only from the README and docs; plain, specific, benefit-led, no hype, no exclamation marks. Run the checks, run the cross-browser spec in all three engines (the live panels must load in each), run the screenshot loop at all four widths in both themes, and save the final screenshot set.

Reference screenshots (attach these images to the chat before sending):
- `redesign-prompts/prompt_material/03-home-carousels-and-bottom-bar.jpg`
