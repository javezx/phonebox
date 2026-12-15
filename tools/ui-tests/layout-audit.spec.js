const { test, expect } = require('@playwright/test');

const urls = [
  '/settings/#pages',
  '/settings/#s/computer/hardwareSensors',
];

test.describe('Settings Part A layout audit', () => {
  for (const url of urls) {
    for (const width of [320, 360, 780, 1024, 1440]) {
      for (const theme of ['light', 'dark']) {
        for (const dir of ['ltr', 'rtl']) {
          test(`${url} ${width} ${theme} ${dir}`, async ({ page }) => {
            await page.setViewportSize({ width, height: 900 });
            await page.goto(url);
            await page.evaluate(({ theme, dir }) => {
              document.documentElement.setAttribute('dir', dir);
              document.documentElement.dataset.theme = theme;
              if (theme === 'dark') document.documentElement.classList.add('dark');
              else document.documentElement.classList.remove('dark');
            }, { theme, dir });

            const audit = await page.evaluate(() => {
              const root = document.documentElement;
              const textNodes = [];
              const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
              let node;
              while ((node = walker.nextNode())) {
                if (!node.nodeValue || !node.nodeValue.trim()) continue;
                const el = node.parentElement;
                if (!el || el.closest('[aria-hidden="true"], script, style, summary, label, h1, h2, h3, section:not(.on)')) continue;
                if (el.closest('input, textarea, [contenteditable="true"]')) continue;
                const rect = el.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                  const style = getComputedStyle(el);
                  if (el.scrollWidth > el.clientWidth + 1 && style.textOverflow !== 'ellipsis') {
                    textNodes.push(el.outerHTML.slice(0, 160));
                  }
                }
              }

              const outside = [];
              for (const el of document.querySelectorAll('main > *, nav > *')) {
                const rect = el.getBoundingClientRect();
                const parentEl = el.parentElement;
                const parent = parentEl?.getBoundingClientRect();
                if (!rect.width || !rect.height || !parent || el.closest('[hidden], section:not(.on), [aria-hidden="true"]')) continue;
                if (parentEl) {
                  const parentStyle = getComputedStyle(parentEl);
                  if (parentStyle.overflowX === 'auto' || parentStyle.overflowX === 'scroll' ||
                      parentStyle.overflowY === 'auto' || parentStyle.overflowY === 'scroll') continue;
                }
                if (rect.right > parent.right + 1 || rect.left < parent.left - 1) {
                  outside.push(el.outerHTML.slice(0, 160));
                }
              }

              const smallTargets = [...document.querySelectorAll('button, a, summary, label.switch, select, textarea')]
                .filter((el) => {
                  const rect = el.getBoundingClientRect();
                  return rect.width > 0 && rect.height > 0;
                })
                .filter((el) => el.offsetParent !== null)
                .filter((el) => !el.closest('[hidden], section:not(.on), [aria-hidden="true"]'))
                .filter((el) => !['checkbox', 'radio', 'file', 'hidden'].includes(el.type))
                .filter((el) => {
                  const rect = el.getBoundingClientRect();
                  return rect.width < 24 || rect.height < (root.clientWidth <= 780 ? 40 : 24);
                })
                .map((el) => el.outerHTML.slice(0, 160));

              const h1 = document.querySelectorAll('h1').length;
              const unlabeled = [...document.querySelectorAll('input, select, textarea')]
                .filter((el) => {
                  const rect = el.getBoundingClientRect();
                  if (!rect.width || !rect.height || el.offsetParent === null ||
                      el.closest('[hidden], section:not(.on), [aria-hidden="true"]')) return false;
                  if (el.type === 'hidden' || el.type === 'file') return false;
                  if (el.tagName === 'SELECT' && el.closest('.row, .line')?.textContent?.trim()) return false;
                  return !el.labels?.length &&
                    !el.getAttribute('aria-label') &&
                    !el.getAttribute('aria-labelledby') &&
                    !el.getAttribute('placeholder') &&
                    !el.getAttribute('title');
                })
                .map((el) => el.outerHTML.slice(0, 160));

              return {
                horizontal: root.scrollWidth > root.clientWidth,
                textNodes,
                outside,
                smallTargets,
                h1,
                unlabeled,
              };
            });

            expect(audit.horizontal).toBe(false);
            expect(audit.textNodes).toEqual([]);
            expect(audit.outside).toEqual([]);
            expect(audit.smallTargets).toEqual([]);
            expect(audit.h1).toBe(1);
            expect(audit.unlabeled).toEqual([]);
          });
        }
      }
    }
  }
});
