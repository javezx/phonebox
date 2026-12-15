Read AGENTS.md first and follow it strictly. **Testing rule (saves time and tokens):** run only the tests that cover what you changed, with the shortest output (`--reporter=line`), and show failures only. Run the full suite and the three-browser spec only where this prompt says so, and report anything you did not run. Turn the page-template picker and the appearance-preset picker into galleries, like the attached themes screen, rebuilt in the Fluent system.

- A responsive grid (three columns wide, two medium, one narrow) of preview cards. Each card: a preview area on a Layer, a semibold name, and a muted one-line subtitle (the template's category, or the preset's one-line description).
- Selected state: a 2 px accent outline and a small check badge in the corner. Hover is a fill change plus elevation 8; focus-visible is a clear ring. Each gallery is a single-choice group: build it as a `radiogroup` of cards, each a visually hidden native `input type="radio"` inside a `label`, so the browser provides one tab stop, arrow-key movement and the checked state. Do not use buttons with `aria-pressed` for this (that is for on/off toggles). Each card has an accessible name. Below the gallery, no extra "Apply" step unless one exists today.
- **Templates:** draw the miniature of the template's grid from its widget positions on the 12 x 6 grid, using the same small function as the landing page (copy it; do not add a dependency).
- **Appearance presets** (Original, Rounded cards, Flat, Content only, Seamless panel, and any others `PhoneBoxAppearance.presets` defines): render a small sample card that uses that preset's own values.
- Selection must call exactly the same code paths as today, so saved settings, import and export, and the live preview keep working. Add a Playwright check that picking a card changes the saved setting the same way the old control did, that arrow keys move the selection within the gallery, and that the checked radio matches the saved setting on load.

Run the screenshot loop at 1440, 1024 and 700 px in both themes and in Arabic. This is the end of the settings work: run the full settings Playwright specs once, with `--reporter=line` and showing only failures.

Reference screenshots (attach these images to the chat before sending):
- `redesign-prompts/prompt_material/02-settings-themes-modal.jpg`
