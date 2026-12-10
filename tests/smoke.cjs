const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = (process.env.SITE_URL || 'http://127.0.0.1:3000/dml/').replace(/\/?$/, '/');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    headless: true,
    args: ['--no-sandbox'],
  });
  try {
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => {
        if (response.status() >= 400 && response.url().startsWith(base)) {
          errors.push(`${response.status()} ${response.url()}`);
        }
      });
      for (const route of ['', 'distant-stories/', 'mag/', 'ethos/']) {
        const response = await page.goto(base + route, { waitUntil: 'networkidle' });
        assert.equal(response.status(), 200, route || 'home');
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.locator('h1').count(), 1);
        assert(await page.locator('h1').innerText());
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow');
        const menu = page.locator('#general-menu');
        const toggle = page.locator('.general-menu-toggle');
        assert.equal(await menu.isVisible(), false);
        await toggle.click();
        assert.equal(await menu.isVisible(), true);
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
        await page.keyboard.press('Escape');
        assert.equal(await menu.isVisible(), false);
        assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        await toggle.focus();
        await page.keyboard.press('ArrowDown');
        assert.equal(await menu.isVisible(), true);
        await menu.getByRole('link', { name: 'Home', exact: true }).click();
        await page.waitForURL(base + '#home');
        assert.equal(await menu.isVisible(), false);
        console.log(`PASS ${viewport.width}px /${route}: page, layout, menu, home navigation`);
      }
      await page.goto(base, { waitUntil: 'networkidle' });
      const categories = await page.locator('#projects .project-card').evaluateAll(cards => cards.map(card => card.dataset.category));
      const filters = await page.locator('.filter').evaluateAll(buttons => buttons.map(button => button.dataset.filter));
      for (const category of filters) {
        await page.locator(`.filter[data-filter="${category}"]`).click();
        const expected = category === 'all' ? categories.length : categories.filter(value => value === category).length;
        assert.equal(await page.locator('#projects .project-card:visible').count(), expected, category);
        assert.equal(await page.locator(`.filter[data-filter="${category}"]`).getAttribute('aria-pressed'), 'true');
        assert.equal(await page.locator('#filter-status').innerText(), `${expected} ${expected === 1 ? 'project' : 'projects'} shown.`);
      }
      await page.evaluate(() => { location.hash = 'supersound'; });
      await page.waitForURL(base + '#wavelenghts');
      assert.equal(await page.locator('#wavelenghts').isVisible(), true);
      await page.evaluate(() => { location.hash = 'creative-tools'; });
      await page.waitForURL(base + '#relativity-render');
      assert.equal(await page.locator('#relativity-render').isVisible(), true);
      await page.locator('.filter[data-filter="all"]').click();
      await page.locator('.spirit-video').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const video = document.querySelector('.spirit-video');
        return video.readyState >= 2 && video.videoWidth > 0 && !video.paused;
      });
      await page.waitForFunction(() => [...document.images].every(image => image.complete && image.naturalWidth > 0));
      assert.deepEqual(errors, [], 'browser errors or missing resources');
      console.log(`PASS ${viewport.width}px filters, legacy anchors, images, fonts, video; no browser errors`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
