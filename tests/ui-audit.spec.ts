import { test, expect, Page } from '../tools/ui-tests/node_modules/@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const pages = [
  ['Pages', '#pages'],
  ['Shortcuts', '#shortcuts'],
  ['Rules', '#rules'],
  ['Phones', '#s/phone/phones'],
  ['Wi-Fi and Tailscale', '#s/phone/wifi'],
  ['Night mode', '#s/appearance/night'],
  ['Display', '#s/appearance/display'],
  ['Kiosk', '#s/appearance/kiosk'],
  ['Weather', '#s/computer/weather'],
  ['Ping', '#s/computer/ping'],
  ['Stock watchlist', '#s/computer/stocks'],
  ['Computer time', '#s/computer/computerTime'],
  ['Hardware sensors', '#s/computer/hardwareSensors'],
  ['Device batteries', '#s/computer/deviceBatteries'],
  ['Calendars', '#s/integrations/calendars'],
  ['MQTT', '#s/integrations/mqtt'],
  ['Discord', '#s/integrations/discord'],
  ['Steam', '#s/integrations/steam'],
  ['Slack', '#s/integrations/slack'],
  ['Trello', '#s/integrations/trello'],
  ['Updates', '#s/updates/updates'],
  ['Control Deck', '#s/specialist/control'],
  ['News feeds', '#s/specialist/feeds'],
  ['Cameras', '#s/specialist/camera'],
  ['Home Assistant', '#s/specialist/ha'],
  ['Klipper printers', '#s/specialist/klipper'],
  ['Bambu Lab printers', '#s/specialist/bambu'],
  ['OctoPrint printers', '#s/specialist/octoprint'],
  ['Website status', '#s/specialist/websites'],
  ['OBS Studio', '#s/specialist/obs'],
  ['OLED burn-in protection', '#s/specialist/oled'],
  ['Page switching', '#s/specialist/pageSwitch'],
  ['Battery care', '#s/specialist/battery'],
  ['AI quotas and CodexBar', '#s/specialist/quotas'],
  ['Phone connection', '#s/specialist/conn'],
  ['Webhooks', '#webhooks'],
  ['Advanced', '#advanced'],
] as const;

async function overlap(page: Page) {
  return page.evaluate(() => {
    const sel = 'label,p,span,h1,h2,h3,h4,legend,small,input,textarea,button,[role="combobox"],[role="checkbox"],[role="switch"]';
    const visible = (e: Element) => {
      const r = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      return r.width > 1 && r.height > 1 && s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0';
    };
    const els = [...document.querySelectorAll(sel)].filter(visible).filter((e) => !e.closest('[data-allow-overlap]'));
    const bad: string[] = [];
    for (let i = 0; i < els.length; i++) {
      for (let j = i + 1; j < els.length; j++) {
        const a = els[i], b = els[j];
        if (a.contains(b) || b.contains(a)) continue;
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
        const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
        if (w > 2 && h > 2) bad.push(`${a.tagName.toLowerCase()} overlaps ${b.tagName.toLowerCase()}`);
      }
    }
    return bad;
  });
}

for (const width of [1280, 900]) {
  for (const [name, hash] of pages) {
    test(`${name} at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/settings/${hash}`);
      await page.waitForLoadState('networkidle');
      await expect(page.locator('select')).toHaveCount(0);
      const customSelect = page.locator('.custom-select').first();
      if (await customSelect.count()) {
        await customSelect.click();
        await expect(page.locator('.custom-select-menu:visible').first()).toBeVisible();
        const popupText = await page.locator('.custom-select-option').first().textContent();
        expect((popupText || '').trim().length).toBeGreaterThan(0);
        await page.keyboard.press('Escape');
        await expect(page.locator('.custom-select-menu:visible')).toHaveCount(0);
      }
      const offenders = await overlap(page);
      expect(offenders, offenders.join('\n')).toEqual([]);
      const out = path.resolve('ui-audit', 'after', `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${width}.png`);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      await page.screenshot({ path: out, fullPage: true });
    });
  }
}
