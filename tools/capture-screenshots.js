let chromium;
try {
  ({ chromium } = require('playwright'));
} catch (_) {
  ({ chromium } = require('./ui-tests/node_modules/playwright'));
}
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'docs', 'redesign', 'screenshots');
const widths = [1440, 1024, 780, 700, 360];
const themes = ['light', 'dark'];
const pages = [
  ['06', 'landing', '/'],
  ['06b', 'landing-catch-up', '/'],
  ['06c', 'landing-no-old-screenshots', '/'],
  ['07a', 'landing-clean-shell', '/'],
  ['07b', 'landing-polish', '/'],
  ['07c', 'landing-appbar-work-facts', '/'],
  ['07c', 'appbar-closeup', '/'],
  ['09', 'landing', '/'],
  ['09', 'pair', '/pair/'],
  ['11', 'settings-shell', '/settings/#s/appearance/display'],
  ['11', 'settings-shell-arabic', '/settings/#s/appearance/display'],
  ['10', 'settings-pages', '/settings/#pages'],
  ['10', 'settings-general', '/settings/#general'],
  ['10', 'settings-integrations', '/settings/#s/integrations/mqtt'],
  ['10', 'settings-advanced', '/settings/#advanced'],
  ['09', 'landing', '/'],
  ['09', 'pair', '/pair/'],
  ['06b', 'pair', '/pair/'],
  ['03', 'gallery', '/redesign/gallery.html'],
  ['04', 'icons', '/redesign/icons.html']
];

fs.mkdirSync(out, { recursive: true });
const server = spawn('python', ['tools/demo-server.py', '8790'], {
  cwd: root,
  stdio: 'ignore'
});

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const response = await fetch('http://127.0.0.1:8790/');
      if (response.ok) return;
    } catch (_) {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Demo server did not start');
}

(async () => {
  await waitForServer();
  const browser = await chromium.launch();
  for (const [prompt, surface, route] of pages) {
    for (const width of widths) {
      for (const theme of themes) {
        if (surface === 'appbar-closeup' && (width !== 1440 || theme !== 'dark')) continue;
        const context = await browser.newContext({
          viewport: { width, height: 900 },
          colorScheme: theme
        });
        const page = await context.newPage();
        await page.goto(`http://127.0.0.1:8790${route}`);
        await page.waitForTimeout(500);
        if (surface === 'landing-search-recents') {
          await page.evaluate(() => localStorage.setItem(
            'phonebox-redesign-search-recents',
            JSON.stringify(['Clock', 'Metric tile', 'AI sessions'])
          ));
          await page.reload();
          await page.waitForTimeout(300);
          await page.getByRole('combobox', { name: 'Search templates and widgets' }).focus();
        } else if (surface === 'landing-search-results') {
          await page.getByRole('combobox', { name: 'Search templates and widgets' }).fill('clock');
          await page.waitForTimeout(300);
        }
        if (surface === 'appbar-closeup') {
          await page.screenshot({
            path: path.join(out, `${prompt}-${surface}-${width}-${theme}.png`),
            clip: { x: 0, y: 0, width, height: 64 }
          });
        } else {
          await page.screenshot({
            path: path.join(out, `${prompt}-${surface}-${width}-${theme}.png`),
            fullPage: true
          });
        }
        await context.close();
      }
    }
  }
  await browser.close();
  server.kill();
})().catch((error) => {
  server.kill();
  console.error(error);
  process.exit(1);
});
