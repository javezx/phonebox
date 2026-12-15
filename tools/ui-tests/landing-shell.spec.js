const { test, expect } = require('@playwright/test');

test.describe('landing shell and hero', () => {
  test('keeps demo controls, theme selection, and required links', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('#panel')).toBeVisible();
    await expect(page.locator('#prev')).toBeVisible();
    await expect(page.locator('#next')).toBeVisible();
    await expect(page.locator('#overview')).toBeVisible();
    await expect(page.locator('#notify')).toBeVisible();
    await expect(page.locator('#approval')).toBeVisible();
    await expect(page.locator('#code-signing-policy')).toHaveCount(0);
    await expect(page.locator('.hero h1')).toContainText('Turn an old Android phone');
    await expect(page.locator('.app-nav a[href="#security"]')).toBeVisible();
    await expect(page.locator('#security')).toBeAttached();
    await expect(page.locator('.download-section')).toContainText('Download');
    await expect(page.locator('footer')).toContainText('PhoneBox');

    await page.getByRole('button', { name: 'Dark theme' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('uses a mobile navigation dialog below 780 px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');
    await expect(page.locator('#mobileMenuButton')).toBeVisible();
    await expect(page.locator('.app-nav')).toBeHidden();
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await expect(page.locator('#mobileMenu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobileMenu')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Open navigation' })).toBeFocused();
    const overflowsHorizontally = await page.locator('html').evaluate((element) => element.scrollWidth > element.clientWidth);
    expect(overflowsHorizontally).toBe(false);
  });

  test('shows the feature stories and connection steps', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('.proof-line')).toContainText('widgets');
    await expect(page.locator('#features .feature-row')).toHaveCount(3);
    await expect(page.getByText('Automation', { exact: true })).toHaveCount(0);
    await expect(page.locator('#how-it-works .how-step')).toHaveCount(3);
    await expect(page.locator('.platforms')).toHaveCount(0);

    await expect(page.locator('.feature-specimen')).toHaveCount(3);
    await expect(page.locator('img[src="assets/ai-sessions-focuswork.jpg"]')).toHaveCount(1);
    const imageLoaded = await page.locator('.feature-panel img').evaluate((image) =>
      image.complete && image.naturalWidth > 0 && image.naturalHeight > 0);
    expect(imageLoaded).toBe(true);
    await expect(page.locator('.app-nav')).toBeVisible();
    const invalidAnchors = await page.locator('a[href^="#"]').evaluateAll((links) =>
      links.map((link) => link.getAttribute('href')).filter((href) =>
        href.length > 1 && !document.querySelector(href)));
    expect(invalidAnchors).toEqual([]);
  });

  test('aligns app bar controls with the content column', async ({ page }) => {
    for (const width of [1440, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const measurements = await page.evaluate(() => {
        const brandName = document.querySelector('.brand span').getBoundingClientRect();
        const firstLink = document.querySelector('.app-nav a').getBoundingClientRect();
        const links = Array.from(document.querySelectorAll('.app-nav a')).map((link) => link.getBoundingClientRect());
        const download = document.querySelector('.app-actions .accent').getBoundingClientRect();
        const content = document.querySelector('.content-layer').getBoundingClientRect();
        const brand = document.querySelector('.brand').getBoundingClientRect();
        return {
          nameRight: brandName.right,
          firstLinkLeft: firstLink.left,
          linkRects: links.map((rect) => ({ left: rect.left, right: rect.right })),
          downloadRight: download.right,
          contentRight: content.right,
          brandLeft: brand.left,
          contentLeft: content.left
        };
      });

      const gap = measurements.firstLinkLeft - measurements.nameRight;
      expect(gap).toBeGreaterThanOrEqual(24);
      expect(gap).toBeLessThanOrEqual(40);
      for (let index = 1; index < measurements.linkRects.length; index++) {
        const previousGap = measurements.linkRects[index].left - measurements.linkRects[index - 1].right;
        if (index > 1) {
          const priorGap = measurements.linkRects[index - 1].left - measurements.linkRects[index - 2].right;
          expect(Math.abs(previousGap - priorGap)).toBeLessThan(1);
        }
      }
      expect(Math.abs(measurements.downloadRight - measurements.contentRight)).toBeLessThan(1);
      expect(Math.abs(measurements.brandLeft - measurements.contentLeft)).toBeLessThan(1);
    }
  });

  test('keeps app bar content in bounds in Arabic', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'));
    const boxes = await page.evaluate(() => {
      const brand = document.querySelector('.brand').getBoundingClientRect();
      const nav = document.querySelector('.app-nav').getBoundingClientRect();
      const actions = document.querySelector('.app-actions').getBoundingClientRect();
      return { brand, nav, actions };
    });
    expect(boxes.brand.right).toBeGreaterThan(0);
    expect(boxes.nav.left).toBeGreaterThanOrEqual(0);
    expect(boxes.actions.right).toBeLessThanOrEqual(1440);
  });

  test('aligns app bar controls with the content column at existing sizes', async ({ page }) => {
    for (const width of [360, 780, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const bar = await page.locator('.app-bar-inner').evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return { left: rect.left, right: rect.right };
      });
      const content = await page.locator('.content-layer').evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return { left: rect.left, right: rect.right };
      });
      expect(Math.abs(bar.left - content.left)).toBeLessThan(49);
      expect(Math.abs(bar.right - content.right)).toBeLessThan(49);
    }
  });

  test('shows Sessions in the Work visual instead of the hero Home page', async ({ page }) => {
    await page.goto('/');
    const workTemplate = await page.locator('#workMiniature').getAttribute('data-template');
    const workWidgets = await page.locator('#workMiniature .mini-widget').count();
    expect(workTemplate).toBe('work');
    expect(workWidgets).toBeGreaterThanOrEqual(2);
  });

  test('aligns the facts items from the content left edge', async ({ page }) => {
    for (const width of [1440, 780, 360]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const facts = await page.evaluate(() => {
        const content = document.querySelector('.content-layer').getBoundingClientRect();
        const items = Array.from(document.querySelectorAll('.proof-line li')).map((item) => item.getBoundingClientRect());
        return {
          contentLeft: content.left,
          itemLefts: items.map((rect) => rect.left),
          itemRights: items.map((rect) => rect.right),
          itemTops: items.map((rect) => rect.top)
        };
      });
      expect(facts.itemLefts[0]).toBeGreaterThanOrEqual(facts.contentLeft);
      if (facts.itemTops[1] === facts.itemTops[0]) {
        expect(facts.itemLefts[1]).toBeGreaterThan(facts.itemLefts[0]);
      } else {
        expect(facts.itemTops[1]).toBeGreaterThan(facts.itemTops[0]);
      }
    }
  });

  test('keeps live panel frames padded and fully visible at four widths', async ({ page }) => {
    for (const width of [360, 780, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await page.waitForTimeout(300);
      const panels = await page.evaluate(() => {
        const stages = [
          document.querySelector('.phone-screen')
        ].filter(Boolean);
        return stages.map((stage) => {
          const rect = stage.getBoundingClientRect();
          const style = getComputedStyle(stage);
          const left = rect.left + parseFloat(style.borderLeftWidth) + parseFloat(style.paddingLeft);
          const top = rect.top + parseFloat(style.borderTopWidth) + parseFloat(style.paddingTop);
          const right = rect.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
          const bottom = rect.bottom - parseFloat(style.borderBottomWidth) - parseFloat(style.paddingBottom);
          const frame = stage.querySelector('iframe');
          const frameRect = frame.getBoundingClientRect();
          return {
            left, top, right, bottom,
            frameLeft: frameRect.left,
            frameTop: frameRect.top,
            frameRight: frameRect.right,
            frameBottom: frameRect.bottom,
            paddingLeft: parseFloat(style.paddingLeft),
            paddingTop: parseFloat(style.paddingTop),
            paddingRight: parseFloat(style.paddingRight),
            paddingBottom: parseFloat(style.paddingBottom)
          };
        });
      });


      for (const panel of panels) {
        expect(panel.frameLeft).toBeGreaterThanOrEqual(panel.left - 1);
        expect(panel.frameTop).toBeGreaterThanOrEqual(panel.top - 1);
        expect(panel.frameRight).toBeLessThanOrEqual(panel.right + 1);
        expect(panel.frameBottom).toBeLessThanOrEqual(panel.bottom + 1);
        expect(panel.paddingLeft).toBe(panel.paddingRight);
        expect(panel.paddingTop).toBe(panel.paddingBottom);
      }
      for (const selector of ['.phone-screen iframe']) {
        const frame = page.locator(selector).first();
        const dot = await frame.contentFrame().locator('#dots .dot').first().boundingBox();
        const stage = await frame.evaluate((element) => {
          const rect = element.parentElement.getBoundingClientRect();
          return { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
        });
        if (dot) {
          expect(dot.x).toBeGreaterThanOrEqual(stage.left);
          expect(dot.x + dot.width).toBeLessThanOrEqual(stage.right);
          expect(dot.y).toBeGreaterThanOrEqual(stage.top);
          expect(dot.y + dot.height).toBeLessThanOrEqual(stage.bottom);
        }
      }
    }
  });
});

test.describe('pair page', () => {
  test('keeps pairing ids and phone layout', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/pair/');
    await expect(page.locator('#ok')).toBeAttached();
    await expect(page.locator('#bad')).toBeAttached();
    await expect(page.locator('#cannotOpen')).toBeAttached();
    await expect(page.locator('#open')).toBeAttached();
    await expect(page.locator('#plain')).toBeAttached();
    await expect(page.locator('.content-layer')).toBeVisible();
    const overflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflows).toBe(false);
  });
});
