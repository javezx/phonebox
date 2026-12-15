const { test, expect } = require('@playwright/test');

test('widget catalog and page icon choices render as inline SVGs', async ({ page }) => {
  await page.goto('/settings/#pages');
  const widgetButtons = page.locator('#palette .pal');
  await expect(widgetButtons.first()).toBeVisible();
  await expect.poll(async () => page.locator('#palette .pal-ico > svg').count())
    .toBe(await widgetButtons.count());
  const iconAudit = await page.evaluate(() => ({
    unmapped: catalog.widgets.filter((widget) => !WIDGET_ICON_BY_TYPE[widget.type]).map((widget) => widget.type),
    unavailable: catalog.widgets.filter((widget) => !Object.hasOwn(ICONS, WIDGET_ICON_BY_TYPE[widget.type])).map((widget) => widget.type),
  }));
  expect(iconAudit).toEqual({ unmapped: [], unavailable: [] });
  const pickerIconMismatches = await page.evaluate(() => catalog.widgets
    .filter((widget) => {
      const row = [...document.querySelectorAll('#palette .pal')].find((entry) => entry.dataset.type === widget.type);
      return row?.querySelector('.pal-ico svg')?.dataset.icon !== widgetIconName(widget.type);
    })
    .map((widget) => widget.type));
  expect(pickerIconMismatches).toEqual([]);

  const picker = page.locator('#peHead .icon-picker');
  const storedIcon = await page.evaluate(() => cfg.pages[selPage].icon);
  await expect(picker.locator('.icon-input')).toHaveValue(storedIcon);
  await expect(picker.locator('.icon-picker-trigger > svg')).toBeVisible();
  await picker.locator('.icon-picker-trigger').click();
  const laptop = picker.locator('.icon-picker-options button[data-icon="laptop"]');
  await expect(laptop.locator('svg')).toBeVisible();
  await laptop.click();
  await expect(picker.locator('.icon-picker-trigger > svg')).toHaveAttribute('data-icon', 'laptop');
  await expect.poll(() => page.evaluate(() => cfg.pages[selPage].icon)).toBe('laptop');
});

test('rich settings icons use the matched emoji and retain the unknown-icon fallback', async ({ page }) => {
  await page.goto('/settings/#pages');
  const result = await page.evaluate(() => {
    const mapped = rich('⏲️ Timer');
    const unknown = rich('🦄 Text');
    return {
      mapped: {
        icon: mapped.querySelector('svg')?.dataset.icon,
        margin: mapped.querySelector('svg')?.classList.contains('m'),
        text: mapped.textContent,
      },
      unknown: {
        icon: unknown.querySelector('svg')?.dataset.icon,
        text: unknown.textContent,
      },
    };
  });
  expect(result).toEqual({
    mapped: { icon: 'timer', margin: true, text: ' Timer' },
    unknown: { icon: 'circle-dot', text: ' Text' },
  });
});

test('the settings UI contains no emoji or pictograph outside user-typed values', async ({ page }) => {
  await page.goto('/settings/#pages');
  const pictographs = await page.evaluate(() => {
    const re = /(?:\p{Regional_Indicator}{2}|[0-9#*]\uFE0F?\u20E3|\p{Extended_Pictographic}(?:\uFE0E|\uFE0F)?(?:[\u{1F3FB}-\u{1F3FF}])?(?:\u200D\p{Extended_Pictographic}(?:\uFE0E|\uFE0F)?(?:[\u{1F3FB}-\u{1F3FF}])?)*)/gu;
    const matches = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest('input, textarea, [contenteditable="true"], script, style')) continue;
      if (re.test(node.nodeValue || '')) matches.push(node.parentElement?.outerHTML?.slice(0, 160) || '');
      re.lastIndex = 0;
    }
    return matches;
  });
  expect(pictographs).toEqual([]);
});
