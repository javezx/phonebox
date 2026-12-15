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
  ['Appearance', '#s/specialist/appearance'],
  ['Control Deck', '#s/specialist/control'],
  ['Photo frame', '#s/specialist/photos'],
  ['News feeds', '#s/specialist/feeds'],
  ['Cameras', '#s/specialist/camera'],
  ['App console', '#s/specialist/console'],
  ['Home Assistant', '#s/specialist/ha'],
  ['Klipper printers', '#s/specialist/klipper'],
  ['Bambu Lab printers', '#s/specialist/bambu'],
  ['OctoPrint printers', '#s/specialist/octoprint'],
  ['Website status', '#s/specialist/websites'],
  ['OBS Studio', '#s/specialist/obs'],
  ['Phone mic', '#s/specialist/phoneMic'],
  ['OLED burn-in protection', '#s/specialist/oled'],
  ['Page switching', '#s/specialist/pageSwitch'],
  ['Battery care', '#s/specialist/battery'],
  ['Cursor sessions', '#s/specialist/cursor'],
  ['Pi sessions', '#s/specialist/pi'],
  ['Gentle Shell sessions', '#s/specialist/gentleShell'],
  ['Antigravity sessions', '#s/specialist/antigravity'],
  ['Vibe sessions', '#s/specialist/vibe'],
  ['Phone bridge', '#s/specialist/bridge'],
  ['llama-swap stats', '#s/specialist/llamaswap'],
  ['AI coding agent permission prompts', '#s/specialist/approvals'],
  ['AI quotas and CodexBar', '#s/specialist/quotas'],
  ['Phone connection', '#s/phone/conn'],
  ['Webhooks', '#webhooks'],
  ['Advanced', '#advanced'],
] as const;

async function overlap(page: Page) {
  return page.evaluate(() => {
    const sel = 'label,p,span,h1,h2,h3,h4,legend,small,input,textarea,button,[role="combobox"],[role="checkbox"],[role="switch"]';
    const visibleRects = (e: Element) => {
      if (typeof e.checkVisibility === 'function' && !e.checkVisibility()) return null;
      const s = getComputedStyle(e);
      if (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0') return null;
      const rects = [...e.getClientRects()].map((bounds) => ({
        left: bounds.left, top: bounds.top, right: bounds.right, bottom: bounds.bottom,
      }));
      if (!rects.length) return null;
      for (let parent = e.parentElement; parent; parent = parent.parentElement) {
        const style = getComputedStyle(parent);
        const clip = parent.getBoundingClientRect();
        for (const rect of rects) {
          if (style.overflowX !== 'visible') {
            rect.left = Math.max(rect.left, clip.left + parent.clientLeft);
            rect.right = Math.min(rect.right, clip.left + parent.clientLeft + parent.clientWidth);
          }
          if (style.overflowY !== 'visible') {
            rect.top = Math.max(rect.top, clip.top + parent.clientTop);
            rect.bottom = Math.min(rect.bottom, clip.top + parent.clientTop + parent.clientHeight);
          }
        }
      }
      const visible = rects.filter((rect) => rect.right - rect.left > 1 && rect.bottom - rect.top > 1);
      return visible.length ? visible : null;
    };
    const els = [...document.querySelectorAll(sel)]
      .filter((e) => !e.closest('[data-allow-overlap]'))
      .filter((e) => e.matches('input,textarea,button,[role="combobox"],[role="checkbox"],[role="switch"]') || (e.textContent || '').trim().length > 0)
      .map((element) => ({ element, rects: visibleRects(element) }))
      .filter((entry): entry is { element: Element; rects: { left: number; top: number; right: number; bottom: number }[] } => !!entry.rects);
    const describe = (e: Element) =>
      `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}[${(e.textContent || (e as HTMLInputElement).value || '').trim().slice(0, 30)}]`;
    const bad: string[] = [];
    for (let i = 0; i < els.length; i++) {
      for (let j = i + 1; j < els.length; j++) {
        const { element: a, rects: ra } = els[i], { element: b, rects: rb } = els[j];
        if (a.contains(b) || b.contains(a)) continue;
        for (const rectA of ra) {
          for (const rectB of rb) {
            const w = Math.min(rectA.right, rectB.right) - Math.max(rectA.left, rectB.left);
            const h = Math.min(rectA.bottom, rectB.bottom) - Math.max(rectA.top, rectB.top);
            if (w > 2 && h > 2) bad.push(`${describe(a)} overlaps ${describe(b)}`);
          }
        }
      }
    }
    return bad;
  });
}

async function auditDropdowns(page: Page, name: string, width: number) {
  const allDropdowns = page.locator('.custom-select');
  const dropdowns = page.locator('.custom-select:visible:not(.disabled)');
  const disabledDropdowns = page.locator('.custom-select:visible.disabled');
  const closedStates = await allDropdowns.evaluateAll((elements) => elements.map((element) => {
    const root = element as HTMLElement;
    const trigger = root.querySelector(':scope > .custom-select-trigger');
    const menu = root.querySelector(':scope > .custom-select-menu') as HTMLElement | null;
    const strayChildren = [...root.children].filter((child) =>
      !child.matches('.custom-select-trigger,.custom-select-menu')).length;
    const optionsOutsideMenu = [...root.querySelectorAll('.custom-select-option')]
      .some((option) => !option.closest('.custom-select-menu'));
    return {
      childCount: root.children.length,
      triggerCount: trigger ? 1 : 0,
      menuHidden: !!menu?.hidden,
      strayChildren,
      optionsOutsideMenu,
    };
  }));
  expect(closedStates.every((state) =>
    state.childCount === 2 && state.triggerCount === 1 && state.menuHidden &&
    state.strayChildren === 0 && !state.optionsOutsideMenu),
  'closed Selects must contain only a trigger and hidden menu').toBe(true);
  const disabledStates = await disabledDropdowns.evaluateAll((elements) => elements.every((element) =>
    element.getAttribute('aria-disabled') === 'true' &&
    (element.querySelector('.custom-select-menu') as HTMLElement | null)?.hidden));
  expect(disabledStates, 'disabled Selects must remain closed and announce their state').toBe(true);

  if (name === 'Pages' && width === 2560) {
    const languageValues = await page.evaluate(() => {
      type CustomSelect = HTMLElement & { options: HTMLOptionsCollection };
      type I18nApi = { populateSelect: (select: HTMLElement, includeAuto: boolean) => void };
      const select = document.querySelector('#langSel') as CustomSelect | null;
      const i18n = (window as Window & { PhoneBoxI18n?: I18nApi }).PhoneBoxI18n;
      if (!select || !i18n) return null;
      i18n.populateSelect(select, true);
      i18n.populateSelect(select, true);
      return [...select.options].map((option) => ({ value: option.value, label: option.textContent?.trim() || '' }));
    });
    expect(languageValues).not.toBeNull();
    expect(new Set(languageValues!.map((option) => option.value)).size).toBe(languageValues!.length);
    expect(languageValues!.every((option) => option.label.length > 0)).toBe(true);
  }

  const safeName = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const screenshotDir = path.resolve(__dirname, '..', 'ui-audit', 'after', 'dropdowns');
  fs.mkdirSync(screenshotDir, { recursive: true });
  for (let index = 0; index < await dropdowns.count(); index++) {
    const dropdown = dropdowns.nth(index);
    const trigger = dropdown.locator(':scope > .custom-select-trigger');
    const menu = dropdown.locator(':scope > .custom-select-menu');
    await expect(dropdown).toHaveAttribute('role', 'combobox');
    await expect(dropdown).toHaveAttribute('aria-haspopup', 'listbox');
    await trigger.click();
    await expect(menu).toBeVisible();
    const popup = await menu.evaluate((element) => {
      const menuStyle = getComputedStyle(element);
      const menuRect = element.getBoundingClientRect();
      const triggerRect = element.parentElement!.querySelector('.custom-select-trigger')!.getBoundingClientRect();
      const parse = (value: string) => (value.match(/[\d.]+/g) || []).map(Number);
      const composite = (foreground: number[], background: number[]) => {
        const alpha = foreground.length > 3 ? foreground[3] : 1;
        return foreground.slice(0, 3).map((channel, i) => channel * alpha + background[i] * (1 - alpha));
      };
      const luminance = (rgb: number[]) => rgb.map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
      }).reduce((sum, channel, i) => sum + channel * [0.2126, 0.7152, 0.0722][i], 0);
      const background = parse(menuStyle.backgroundColor);
      const contrasts = [...element.querySelectorAll<HTMLElement>('.custom-select-option')].map((option) => {
        const style = getComputedStyle(option);
        const rowBackground = parse(style.backgroundColor);
        const paintedBackground = rowBackground.length > 3 && rowBackground[3] > 0
          ? composite(rowBackground, background)
          : background;
        const foreground = composite(parse(style.color), paintedBackground);
        const values = [luminance(paintedBackground), luminance(foreground)].sort((a, b) => b - a);
        return { label: option.textContent?.trim() || '', disabled: option.disabled, ratio: (values[0] + 0.05) / (values[1] + 0.05) };
      });
      return {
        background: menuStyle.backgroundColor,
        widthFits: menuRect.width + 1 >= triggerRect.width,
        options: contrasts,
      };
    });
    expect(popup.widthFits, `${name} Select ${index} popup must be at least its trigger width`).toBe(true);
    expect(popup.options.length, `${name} Select ${index} must have options`).toBeGreaterThan(0);
    expect(popup.options.every((option) => option.label.length > 0), `${name} Select ${index} has a blank option`).toBe(true);
    expect(popup.options.filter((option) => !option.disabled).every((option) => option.ratio >= 4.5),
      `${name} Select ${index} has unreadable option text against ${popup.background}`).toBe(true);
    if (index === 0) {
      const screenshot = path.join(screenshotDir, `${safeName}-${width}.png`);
      await page.screenshot({ path: screenshot });
    }
    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
  }
}

for (const [width, height] of [[2560, 1300], [1280, 800], [900, 700]]) {
  for (const [name, hash] of pages) {
    test(`${name} at ${width}`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto(`/settings/${hash}`);
      await page.waitForLoadState('networkidle');
      if (hash.startsWith('#s/')) {
        const selectedCard = page.locator('#general .card[data-slug]:visible');
        const selectedNavigationItem = page.locator('#nav a[aria-current="page"]');
        await expect(selectedCard, 'a settings route must show exactly its selected card').toHaveCount(1);
        await expect(selectedCard).toHaveAttribute('data-slug', await selectedNavigationItem.getAttribute('data-slug'));
      }
      const out = path.resolve(__dirname, '..', 'ui-audit', 'after', `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${width}-top.png`);
      fs.mkdirSync(path.dirname(out), { recursive: true });
      await page.screenshot({ path: out, fullPage: true });
      await expect(page.locator('select')).toHaveCount(0);
      const offenders = await overlap(page);
      expect(offenders, offenders.join('\n')).toEqual([]);
      await auditDropdowns(page, name, width);
      const main = page.locator('main');
      await main.evaluate((element) => { element.scrollTop = element.scrollHeight; });
      const bottom = path.resolve(__dirname, '..', 'ui-audit', 'after', `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${width}-bottom.png`);
      await page.screenshot({ path: bottom, fullPage: true });
    });
  }
}

test('the shared Select keeps translated option labels in sync', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1300 });
  await page.goto('/settings/#s/appearance/display');
  await page.waitForLoadState('networkidle');
  const monday = page.locator('#weekStart .custom-select-option[data-value="monday"]');
  const english = await monday.textContent();
  const language = page.locator('#langSel');
  await language.locator('.custom-select-trigger').click();
  await language.locator('.custom-select-option[data-value="es"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  const translated = await monday.textContent();
  const expected = await page.evaluate(() =>
    (window as Window & { PhoneBoxI18n: { t: (key: string) => string } }).PhoneBoxI18n.t('s.display.weekStart.monday'));
  expect(translated).not.toBe(english);
  expect(translated).toBe(expected);
  await page.locator('#weekStart .custom-select-trigger').click();
  await expect(monday).toBeVisible();
  const screenshot = path.resolve(__dirname, '..', 'ui-audit', 'after', 'dropdowns', 'display-2560-spanish.png');
  fs.mkdirSync(path.dirname(screenshot), { recursive: true });
  await page.screenshot({ path: screenshot });
});

test('the shared Select supports keyboard navigation and selection', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1300 });
  await page.goto('/settings/#pages');
  await page.waitForLoadState('networkidle');
  const language = page.locator('#langSel');
  await language.evaluate((element) => { (element as HTMLElement & { value: string }).value = 'auto'; });
  await language.locator('.custom-select-trigger').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  const selected = await language.evaluate((element) => (element as HTMLElement & { value: string }).value);
  expect(selected).not.toBe('auto');
  await language.locator('.custom-select-trigger').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Escape');
  await expect(language).toHaveAttribute('aria-expanded', 'false');
});
