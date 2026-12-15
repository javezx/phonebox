const { test, expect } = require('@playwright/test');

const pages = [
  { path: '/', surface: 'landing' },
  { path: '/pair/', surface: 'pair' },
  { path: '/settings/', surface: 'settings' },
  { path: '/redesign/gallery.html', surface: 'gallery' },
  { path: '/redesign/icons.html', surface: 'icons' }
];

test.describe('cross-browser landing surfaces', () => {
  for (const pageConfig of pages) {
    test(`${pageConfig.surface} has no console or request failures`, async ({ page }) => {
      const consoleErrors = [];
      const failedRequests = [];
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text());
      });
      page.on('response', (response) => {
        if (response.status() >= 400) failedRequests.push(`${response.status()} ${response.url()}`);
      });
      page.on('requestfailed', (request) => failedRequests.push(request.url()));

      await page.setViewportSize({ width: pageConfig.surface === 'settings' ? 1024 : 360, height: 800 });
      await page.goto(pageConfig.path);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);

      const iconSizes = await page.locator('svg use').evaluateAll((uses) =>
        uses.map((use) => {
          const svg = use.parentElement;
          const rect = svg.getBoundingClientRect();
          const style = getComputedStyle(svg);
          return {
            width: rect.width || parseFloat(style.width) || svg.clientWidth,
            height: rect.height || parseFloat(style.height) || svg.clientHeight
          };
        }));
      for (const size of iconSizes) {
        expect(size.width).toBeGreaterThan(0);
        expect(size.height).toBeGreaterThan(0);
      }

      const favicon = await page.locator('link[rel="icon"]').getAttribute('href');
      expect(favicon).toBeTruthy();
      const faviconUrl = new URL(favicon, page.url()).href;
      const faviconResponse = await page.request.get(faviconUrl);
      expect(faviconResponse.status()).toBe(200);
      const dimensions = await page.evaluate(async (url) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        return { width: image.naturalWidth, height: image.naturalHeight };
      }, faviconUrl);
      expect(dimensions.width).toBeGreaterThan(0);
      expect(dimensions.height).toBeGreaterThan(0);

      expect(consoleErrors).toEqual([]);
      expect(failedRequests).toEqual([]);
    });
  }
});
