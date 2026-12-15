# Settings UI repair checklist

Final Chromium audit: 149 passed in 2.2 minutes (49 routes at 2560×1300, 1280×800, and 900×700, plus two shared-Select behavior tests). Every settings route asserts that exactly its selected card is visible. Dropdown screenshots intentionally show the first Select open; the audit verifies all Selects are closed before opening the popup. Top/bottom and popup contact sheets were reviewed at all three widths, and the translated popup was checked separately. Screenshot captures are in `ui-audit/after/`. The 900 px viewport is below the settings shell's 1024 px minimum, so horizontal scrolling is expected there.

| Page | Route | Priority | Final screenshot verdict |
|---|---|---|---|
| Pages | `#pages` | P0 | Page cards and grouped actions remain aligned; no overlap in the reviewed captures. |
| Shortcuts | `#shortcuts` | P4 | Presets, Arguments, and Working folder controls are visible and separated; no overlap. |
| Rules | `#rules` | P5 | Rule rows and option controls remain distinct and aligned; no overlap. |
| Phones | `#s/phone/phones` | P6 | Phone headers and three setting controls remain aligned; no overlap. |
| Wi-Fi and Tailscale | `#s/phone/wifi` | P7 | Pairing actions and helper text remain readable; no overlap. |
| Night mode | `#s/appearance/night` | P7 | Time and brightness controls remain readable and separated. |
| Display | `#s/appearance/display` | P7 | Language and display controls remain aligned; Select menu opens and closes cleanly. |
| Kiosk | `#s/appearance/kiosk` | P7 | Checkbox labels wrap without colliding with adjacent controls. |
| Weather | `#s/computer/weather` | P7 | Search, location, and forecast controls remain separated. |
| Ping | `#s/computer/ping` | P2 | Ping helper text sits above the adapter list; Wi-Fi row is unobstructed. |
| Stock watchlist | `#s/computer/stocks` | P7 | Watchlist input remains contained and readable. |
| Computer time | `#s/computer/computerTime` | P7 | Timing fields and helper copy remain separated. |
| Hardware sensors | `#s/computer/hardwareSensors` | P7 | Sensor status and advanced disclosure remain readable. |
| Device batteries | `#s/computer/deviceBatteries` | P7 | Battery settings remain readable without control collisions. |
| Calendars | `#s/integrations/calendars` | P7 | Add-calendar action and guidance remain distinct. |
| MQTT | `#s/integrations/mqtt` | P7 | Connection fields remain vertically separated and readable. |
| Discord | `#s/integrations/discord` | P7 | Credential fields and helper text remain distinct. |
| Steam | `#s/integrations/steam` | P7 | Account fields remain aligned and readable. |
| Slack | `#s/integrations/slack` | P7 | Token field remains separated from its supporting text. |
| Trello | `#s/integrations/trello` | P7 | Credential fields remain distinct with no visible crowding. |
| Updates | `#s/updates/updates` | P7 | Status details and actions remain readable; wrapped text does not overlap. |
| Appearance | `#s/specialist/appearance` | P7 | Appearance controls remain aligned in the long settings card. |
| Control Deck | `#s/specialist/control` | P7 | Dense groups and disclosures remain readable without collisions. |
| Photo frame | `#s/specialist/photos` | P7 | Folder controls and include-subfolders option remain separated. |
| News feeds | `#s/specialist/feeds` | P7 | Feed actions share a consistent row and remain readable. |
| Cameras | `#s/specialist/camera` | P7 | Camera fields and actions remain in normal flow. |
| App console | `#s/specialist/console` | P7 | Add-app control remains distinct from the help text. |
| Home Assistant | `#s/specialist/ha` | P7 | Address and token fields remain aligned. |
| Klipper printers | `#s/specialist/klipper` | P7 | Printer rows and their controls remain distinct. |
| Bambu Lab printers | `#s/specialist/bambu` | P7 | Printer setup guidance and action remain readable. |
| OctoPrint printers | `#s/specialist/octoprint` | P7 | Printer rows and their controls remain distinct. |
| Website status | `#s/specialist/websites` | P7 | URL and interval fields remain readable in the status list. |
| OBS Studio | `#s/specialist/obs` | P7 | Address and password fields remain separate. |
| Phone mic | `#s/specialist/phoneMic` | P7 | Setup and mute controls remain distinct from instructions. |
| OLED burn-in protection | `#s/specialist/oled` | P7 | Pixel-shift and dimming controls remain readable and aligned. |
| Page switching | `#s/specialist/pageSwitch` | P7 | Timing fields and page-selection controls remain readable. |
| Battery care | `#s/specialist/battery` | P7 | Threshold controls and actions remain distinct. |
| Cursor sessions | `#s/specialist/cursor` | P7 | Session options remain readable and uncluttered. |
| Pi sessions | `#s/specialist/pi` | P7 | Session option remains distinct from its description. |
| Gentle Shell sessions | `#s/specialist/gentleShell` | P7 | Session option remains distinct from its description. |
| Antigravity sessions | `#s/specialist/antigravity` | P7 | Session option remains distinct from its description. |
| Vibe sessions | `#s/specialist/vibe` | P7 | Session option remains distinct from its description. |
| Phone bridge | `#s/specialist/bridge` | P7 | Page list and controls remain readable without overlap. |
| llama-swap stats | `#s/specialist/llamaswap` | P7 | Server and refresh controls remain separate and readable. |
| AI coding agent permission prompts | `#s/specialist/approvals` | P7 | Permission options remain distinct in the long settings card. |
| AI quotas and CodexBar | `#s/specialist/quotas` | P7 | Provider and quota controls remain separated. |
| Phone connection | `#s/phone/conn` | P3 | The single kept card shows connection settings in normal flow; no overlap. |
| Phone connection (legacy Specialist URL) | `#s/specialist/conn` → `#s/phone/conn` | P3 | Browser check resolves to the same kept card; no second Specialist card exists. |
| Webhooks | `#webhooks` | P7 | Examples and test actions remain readable in the long page. |
| Advanced | `#advanced` | P7 | Raw settings editor and navigation remain readable without overlap. |
