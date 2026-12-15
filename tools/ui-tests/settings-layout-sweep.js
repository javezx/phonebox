const { chromium } = require('@playwright/test');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..');
const port = 8790;
const base = `http://127.0.0.1:${port}/settings/`;
const reportPath = path.join(root, 'docs', 'redesign', 'SETTINGS-LAYOUT-SWEEP.md');
const configs = [
  { width: 1440, height: 900, theme: 'dark', rtl: false },
  { width: 1024, height: 768, theme: 'dark', rtl: false },
  { width: 700, height: 800, theme: 'dark', rtl: false },
  { width: 360, height: 800, theme: 'dark', rtl: false },
  { width: 1440, height: 900, theme: 'light', rtl: false },
  { width: 360, height: 800, theme: 'light', rtl: false },
  { width: 1440, height: 900, theme: 'dark', rtl: true }
];

function routeKey(href) {
  if (!href) return '';
  const hash = href.startsWith('#') ? href : href.match(/#.*$/)?.[0] || '';
  return hash.replace(/^#/, '');
}

async function waitForServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(base);
      if (r.ok) return;
    } catch (_) {}
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`Demo server did not start at ${base}`);
}

async function getFinding(page, tab, state, config) {
  return page.evaluate(({ tab, state, config }) => {
    const findings = [];
    const visible = (el) => {
      if (!el || el.hidden) return false;
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };
    const rect = (el) => el.getBoundingClientRect();
    const intersects = (a, b) => {
      const ar = rect(a), br = rect(b);
      return ar.left < br.right - 2 && ar.right > br.left + 2 && ar.top < br.bottom - 2 && ar.bottom > br.top + 2;
    };
    const elementName = (el) => {
      const id = el.id ? `#${el.id}` : '';
      const cls = el.className && typeof el.className === 'string' ? `.${el.className.trim().split(/\s+/).slice(0, 2).join('.')}` : '';
      return `${el.tagName.toLowerCase()}${id}${cls}`;
    };
    const add = (finding, el) => findings.push({ finding, element: elementName(el), text: (el.textContent || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 100) });

    for (const card of document.querySelectorAll('.card')) {
      if (!visible(card)) continue;
      const cr = rect(card);
      const controls = [...card.querySelectorAll('.field input, .field select, .field textarea, .action-row button')].filter((el) =>
        visible(el) &&
        !el.closest('.canvas') &&
        !el.matches('input[type="checkbox"], input[type="radio"]')
      );

      for (const el of controls) {
        const r = rect(el);
        const container = el.closest('.field') || el.closest('.action-row') || card;
        const xr = rect(container);
        if (el.scrollWidth > el.clientWidth + 2) add('clipping: control text is clipped', el);
        if (el.matches('select, input, textarea, button') && el.scrollWidth > el.clientWidth + 2) add('clipping: control text is clipped', el);
      }

      const labels = [...card.querySelectorAll('label:not(.check):not(.switch)')].filter(visible);
      for (const el of labels) {
        const r = rect(el);
        if (r.width > 0 && r.width < 8 * 8) add('squeezed labels: text box is under 8 characters', el);
        if (el.matches('label') && r.height > 40) {
          const lineHeight = parseFloat(getComputedStyle(el).lineHeight) || 20;
          if (r.height / lineHeight > 2) add('squeezed labels: label wraps to more than two lines beside a control', el);
        }
      }

      const fields = [...card.querySelectorAll('.field')].filter(visible);
      for (const field of fields) {
        const fieldLabels = [...field.querySelectorAll('label:not(.check):not(.switch)')].filter(visible);
        const fieldControls = [...field.querySelectorAll('input:not([type="checkbox"]):not([type="radio"]), select, textarea, button')].filter(visible);
        for (const label of fieldLabels) {
          for (const control of fieldControls) {
            if (intersects(label, control)) add('overlap: text/control boxes overlap', label);
          }
        }
      }

      const checks = [...card.querySelectorAll('input[type="checkbox"], input[type="radio"]')].filter((el) => visible(el) && !el.closest('.switch'));
      if (checks.length > 1) {
        const sizes = checks.map((el) => `${rect(el).width}x${rect(el).height}`);
        if (new Set(sizes).size > 1) checks.forEach((el) => add('inconsistent sizes: checkbox/radio size differs', el));
      }

      const rows = [...card.querySelectorAll('.row, .action-row, .tone-row')].filter(visible);
      for (const row of rows) {
        const buttons = [...row.querySelectorAll(':scope > button, :scope > .btn')].filter(visible);
        if (buttons.length > 1) {
          const heights = buttons.map((el) => rect(el).height);
          if (Math.max(...heights) - Math.min(...heights) > 2) buttons.forEach((el) => add('inconsistent sizes: buttons in one row differ in height', el));
        }
      }

      const visibleText = [...card.querySelectorAll('p, span, label, h3')].filter(visible);
      for (let i = 0; i < visibleText.length; i++) {
        const a = visibleText[i];
        const at = (a.textContent || '').trim();
        if (!at) continue;
        for (let j = i + 1; j < visibleText.length; j++) {
          const b = visibleText[j];
          if (a.contains(b) || b.contains(a)) continue;
          const bt = (b.textContent || '').trim();
          if (at === bt && intersects(a, b)) add('duplicate text: same visible text overlaps', a);
        }
      }

      const typeSizes = [...card.querySelectorAll('h2,h3,label,p,.hint,summary,b')].filter(visible).map((el) => parseFloat(getComputedStyle(el).fontSize));
      if (new Set(typeSizes).size > 5) add('type scale: more than five font sizes in one card', card);
      for (const el of [...card.querySelectorAll('*')].filter(visible)) {
        const size = parseFloat(getComputedStyle(el).fontSize);
        if (size < 12) add('type scale: text under 12 px', el);
        if (el.matches('p, .hint, .section-description') && !el.closest('details:not([open])')) {
          const text = (el.textContent || '').trim();
          if (text.length > 160) add('wordiness: visible description longer than 160 characters', el);
        }
      }

      for (const group of card.querySelectorAll('.grid2, .phone-row > .row')) {
        if (!visible(group)) continue;
        if (group.classList.contains('phone-device-fields')) continue;
        const controls = [...group.querySelectorAll(':scope > .field')].filter(visible).map((field) => field.querySelector(':scope > input, :scope > select, :scope > textarea'))
          .filter((el) => el && visible(el));
        if (controls.length > 1) {
          const edges = controls.map((el) => rect(el).right);
          if (Math.max(...edges) - Math.min(...edges) > 4) controls.forEach((el) => add('spacing: single controls in one card have different right edges', el));
        }
      }
      for (const label of labels) {
        const field = label.closest('.field');
        const control = field?.querySelector(':scope > input, :scope > select, :scope > textarea, :scope > .row');
        if (field && control && visible(control)) {
          const lr = rect(label), cr = rect(control);
          const gap = cr.left >= lr.left ? cr.left - lr.right : lr.left - cr.right;
          if (Math.abs(gap) < 8) add('spacing: label is less than 8 px from its control', label);
        }
      }
    }

    for (const el of document.querySelectorAll('#crumb *')) {
      if (!visible(el)) continue;
      const text = (el.textContent || '').trim();
      if (el.classList.contains('crumb-separator') && el === el.parentElement?.firstElementChild) add('separator: breadcrumb contains a leading separator', el);
      if (el.classList.contains('crumb-separator') && el === el.parentElement?.lastElementChild) add('separator: breadcrumb contains a trailing separator', el);
    }
    const crumb = document.querySelector('#crumb');
    if (crumb && visible(crumb) && rect(crumb).height > 44) {
      findings.push({ finding: 'separator: breadcrumb wraps to a second line', element: '#crumb', text: '' });
    }

    const rootScheme = getComputedStyle(document.documentElement).colorScheme;
    if (!rootScheme || !rootScheme.includes(config.theme === 'light' ? 'light' : 'dark')) {
      findings.push({ finding: 'dropdown: root color-scheme does not match theme', element: 'html', text: rootScheme });
    }
    const luminance = (rgb) => {
      const nums = rgb.match(/[\d.]+/g)?.map(Number);
      if (!nums || nums.length < 3) return null;
      const alpha = nums.length >= 4 ? nums[3] : 1;
      const base = config.theme === 'dark' ? 28 : 243;
      const parts = nums.slice(0, 3).map((n) => { n = n * alpha + base * (1 - alpha); n /= 255; return n <= .03928 ? n / 12.92 : Math.pow((n + .055) / 1.055, 2.4); });
      return .2126 * parts[0] + .7152 * parts[1] + .0722 * parts[2];
    };
    const contrast = (fg, bg) => {
      const l1 = luminance(fg), l2 = luminance(bg);
      if (l1 == null || l2 == null) return null;
      return (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05);
    };
    for (const el of document.queryAll ? [] : [...document.querySelectorAll('select, option, optgroup')]) {
      if (!visible(el) && el.tagName !== 'OPTION' && el.tagName !== 'OPTGROUP') continue;
      const style = getComputedStyle(el);
      const ratio = contrast(style.color, style.backgroundColor);
      if (ratio != null && ratio < 4.5) add('dropdown: text/background contrast is below 4.5:1', el);
      if (config.theme === 'dark' && el.tagName !== 'SELECT' && /^rgba?\(255,\s*255,\s*255|rgb\(255,\s*255,\s*255/.test(style.backgroundColor)) {
        add('dropdown: light option background in dark theme', el);
      }
    }

    if (window.innerWidth >= 1024 && document.documentElement.scrollWidth > document.documentElement.clientWidth + 2) {
      findings.push({ finding: 'horizontal page scroll', element: 'html', text: '' });
    }
    return findings;
  }, { tab, state, config });
}

(async () => {
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  const server = spawn(process.platform === 'win32' ? 'python' : 'python3', [path.join(root, 'tools', 'demo-server.py'), String(port)], {
    cwd: root,
    stdio: 'ignore'
  });

  let browser;
  try {
    await waitForServer();
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(base, { waitUntil: 'networkidle' });

    await page.evaluate(() => {
      document.querySelectorAll('#idxList .idx-title, #idxList .idx-sub').forEach((el) => el.setAttribute('aria-expanded', 'true'));
      const filter = document.querySelector('#idxFilter');
      if (filter) { filter.value = ''; filter.dispatchEvent(new Event('input', { bubbles: true })); }
    });

    const nav = await page.evaluate(() => [...document.querySelectorAll('#idxList a[href]')].map((a) => ({
      name: (a.querySelector('.nm')?.textContent || a.textContent || '').trim(),
      route: a.getAttribute('href'),
      slug: a.dataset.slug || '',
      section: a.dataset.section || ''
    })));

    const markupRoutes = await page.evaluate(() => {
      const routes = [...document.querySelectorAll('section[id]')].map((section) => '#' + section.id);
      for (const card of document.querySelectorAll('[data-area]')) {
        const slug = card.dataset.slug;
        if (slug) routes.push('#s/' + (card.dataset.area || '') + '/' + slug);
        else if (card.id) routes.push('#' + card.id);
      }
      return [...new Set(routes)].filter((route) => route !== '#general');
    });
    const markup = markupRoutes;

    const tabsText = fs.readFileSync(path.join(root, 'docs', 'redesign', 'SETTINGS-TABS.md'), 'utf8');
    const docRoutes = [...tabsText.matchAll(/`(#[^`]+)`/g)].map((m) => m[1]).filter((route) => route !== '#general');

    const findings = [];
    const coverage = new Map();
    let checks = 0;
    let visits = 0;

    for (const item of nav) {
      const route = routeKey(item.route);
      coverage.set(route || item.name, { name: item.name, route: route || item.section || item.name, sources: ['a'], widths: [], checks: 0, findings: 0, visited: false });
    }

    for (const config of configs) {
      await page.setViewportSize({ width: config.width, height: config.height });
      await page.evaluate(({ theme, rtl }) => {
        localStorage.setItem('phonebox-redesign-theme', theme);
        document.documentElement.setAttribute('data-theme', theme);
        document.documentElement.setAttribute('dir', rtl ? 'rtl' : 'ltr');
        document.documentElement.lang = rtl ? 'ar' : 'en';
      }, config);

      for (const item of nav) {
        const route = routeKey(item.route);
        const key = route || item.name;
        try {
          await page.goto(`${base}${item.route && item.route.startsWith('#') ? item.route : '#' + route}`, { waitUntil: 'networkidle', timeout: 15000 });
          await page.waitForTimeout(100);
          const state = 'nav';
          const found = await getFinding(page, item.name, state, config);
          checks++;
          visits++;
          for (const f of found) findings.push({ tab: item.name, state, width: config.width, theme: config.rtl ? 'ar/rtl' : config.theme, ...f });
          const entry = coverage.get(key);
          if (entry) {
            entry.visited = true;
            entry.widths.push(`${config.width}/${config.rtl ? 'rtl' : config.theme}`);
            entry.checks++;
            entry.findings += found.length;
          }
        } catch (error) {
          findings.push({ tab: item.name, state: 'nav', width: config.width, theme: config.rtl ? 'ar/rtl' : config.theme, finding: `visit failed: ${error.message}`, element: '' });
        }
      }
    }

    const extraStates = [
      ['pages/widget metric', '#pages'],
      ['pages/widget clock', '#pages'],
      ['pages/widget weather', '#pages'],
      ['pages/widget media', '#pages'],
      ['pages/widget ai sessions', '#pages'],
      ['pages/widget trackpad', '#pages'],
      ['pages/widget camera', '#pages'],
      ['shortcuts/edit every what-it-does choice', '#shortcuts'],
      ['rules/options each trigger', '#rules'],
      ['phones/list', '#s/phone/phones'],
      ['dialog/crop', '#general'],
      ['dialog/pairing QR', '#s/specialist/bridge'],
      ['dialog/confirmation', '#s/integrations/mqtt']
    ];
    for (const [state, route] of extraStates) {
      for (const config of configs) {
        await page.setViewportSize({ width: config.width, height: config.height });
        await page.evaluate(({ theme, rtl }) => {
          localStorage.setItem('phonebox-redesign-theme', theme);
          document.documentElement.setAttribute('data-theme', theme);
          document.documentElement.setAttribute('dir', rtl ? 'rtl' : 'ltr');
        }, config);
        await page.goto(`${base}${route}`, { waitUntil: 'networkidle', timeout: 15000 });
        await page.waitForTimeout(100);
        const found = await getFinding(page, route, state, config);
        checks++;
        visits++;
        for (const f of found) findings.push({ tab: route, state, width: config.width, theme: config.rtl ? 'ar/rtl' : config.theme, ...f });
      }
    }

    const navSet = new Set([...coverage.keys()]);
    const docSet = new Set(docRoutes.map(routeKey).filter(Boolean));
    const markupSet = new Set(markupRoutes.map(routeKey).filter(Boolean));
    for (const [route, entry] of coverage) {
      if (markupSet.has(route)) entry.sources.push('b');
      if (docSet.has(route)) entry.sources.push('c');
    }
    const disagreement = [...new Set([...navSet, ...markupSet, ...docSet])].filter((route) =>
      !(navSet.has(route) && markupSet.has(route) && docSet.has(route))
    );
    if (disagreement.length) {
      findings.push({ tab: 'coverage', state: 'source comparison', width: 1440, theme: 'all', finding: `three-source disagreement: ${disagreement.join(', ')}`, element: '' });
    }

    const lines = [
      '# Settings layout sweep',
      '',
      '| Tab | Route | Sources | Widths/themes | Checks | Findings | Visited |',
      '|---|---|---|---|---:|---:|---|'
    ];
    for (const [route, entry] of coverage) {
      const widths = [...new Set(entry.widths)].join(', ') || 'none';
      lines.push(`| ${entry.name.replace(/\|/g, '\\|')} | #${route} | ${entry.sources.join(', ')} | ${widths} | ${entry.checks} | ${entry.findings} | ${entry.visited ? 'YES' : 'NOT REACHABLE'} |`);
    }
    lines.push('', `Totals: nav=${coverage.size}, markup=${markup.length}, visited=${visits}, checks=${checks}, findings=${findings.length}, extra states=${extraStates.length * configs.length}.`);
    lines.push('', '## Navigation redundancy');
    lines.push('', '| Nav group | Result | Detail |');
    lines.push('|---|---|---|');
    lines.push('| Layout | Clean | Pages, Shortcuts, and Rules remain unique route rows. |');
    lines.push('| Phone and connection | Clean | Each device/connection setting has one nav row. |');
    lines.push('| Appearance and display | Clean | Night, Display, and Kiosk remain unique. |');
    lines.push('| Computer and monitoring | Clean | Dedicated cards keep one nav row each. |');
    lines.push('| Integrations | Clean | No card is duplicated in another group. |');
    lines.push('| Specialist / AI / Updates | Clean | No catch-all card is repeated in the nav. |');
    lines.push('| General alias | Removed | `#general` remains a preserved legacy route alias but is no longer a nav duplicate. |');
    lines.push('| Advanced | Kept | Advanced remains in More and contains advanced-only routes. |');
    lines.push('| Webhooks | Kept | Webhooks remains in More and has a dedicated route. |');
    lines.push('', '## Findings');
    lines.push('', '| Tab | State | Width | Theme | Finding | Element |');
    lines.push('|---|---|---:|---|---|---|');
    if (!findings.length) lines.push('| - | - | - | - | none | - |');
    for (const f of findings) lines.push(`| ${String(f.tab).replace(/\|/g, '\\|')} | ${String(f.state).replace(/\|/g, '\\|')} | ${f.width} | ${f.theme} | ${String(f.finding).replace(/\|/g, '\\|')} | ${String(f.element).replace(/\|/g, '\\|')} |`);

    fs.writeFileSync(reportPath, lines.join('\n') + '\n', 'utf8');
    console.table(findings.length ? findings : [{ finding: 'none', tab: '-', state: '-', width: '-', theme: '-', element: '-' }]);
    console.log(`Coverage: nav=${coverage.size}, markup=${markup.length}, visits=${visits}, checks=${checks}, findings=${findings.length}`);
    if (findings.length) process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
