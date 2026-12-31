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
      const projects = ['videogames', 'relativity-render', 'antistasis'];
      for (const route of ['', 'distant-stories/', 'mag/', 'ethos/', 'almost-c/', ...projects.map(id => id + '/')]) {
        const response = await page.goto(base + route, { waitUntil: 'networkidle' });
        assert.equal(response.status(), 200, route || 'home');
        await page.evaluate(() => document.fonts.ready);
        assert.equal(await page.locator('h1').count(), 1);
        assert(await page.locator('h1').innerText());
        if (route === 'antistasis/') {
          assert.equal(await page.locator('#ai-question-title').count(), 0);
          const narrow = viewport.width <= 992;
          const posters = page.locator('.manifesto-posters img');
          assert.equal(await posters.count(), 3);
          await posters.evaluateAll(images => Promise.all(images.map(img => img.decode())));
          assert.equal(await page.locator('.manifesto-posters').isVisible(), !narrow);
          assert.equal(await page.locator('.manifesto-index').isVisible(), narrow);
          const reader = page.locator('.antistasis-manifesto .manifesto-text');
          assert.equal(await reader.isVisible(), narrow);
          if (!narrow) await page.locator('.antistasis-manifesto summary').click();
          assert.equal(await reader.locator('section:visible').count(), narrow ? 1 : 3);
          const inserts = page.locator('#essay .essay-insert section:visible');
          assert.deepEqual(await inserts.evaluateAll(sections => sections.map(s => s.id)),
            narrow ? ['remixer-manifesto', 'wayfarer-manifesto'] : []);
          await page.getByRole('link', { name: 'Read the essay' }).click();
          await page.waitForURL(base + route + '#essay');
          assert.equal(await page.locator('#essay-title').innerText(), 'Don’t let me down');
          const references = page.locator('#essay .stanza .footnote-ref');
          assert.equal(await references.count(), 12);
          await references.first().click();
          const note = page.getByRole('dialog', { name: 'Commentary for stanza 1', exact: true });
          assert.equal(await note.isVisible(), true);
          await note.locator('.footnote-close').click();
          assert.equal(await note.isVisible(), false);
          assert(await references.first().evaluate(button => button === document.activeElement));
        }
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'horizontal overflow');
        const menu = page.locator('#general-menu');
        const toggle = page.locator('.general-menu-toggle');
        assert.equal(await menu.isVisible(), false);
        await toggle.click();
        assert.equal(await menu.isVisible(), true);
        assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
        const antistasis = menu.getByRole('link', { name: 'ANTISTASIS', exact: true });
        assert.equal(await antistasis.evaluate(link => link.href), base + 'antistasis/');
        await page.keyboard.press('Escape');
        assert.equal(await menu.isVisible(), false);
        assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
        await toggle.focus();
        await page.keyboard.press('ArrowDown');
        assert.equal(await menu.isVisible(), true);
        await menu.getByRole('link', { name: 'HOME', exact: true }).click();
        await page.waitForURL(base + '#home');
        assert.equal(await menu.isVisible(), false);
        console.log(`PASS ${viewport.width}px /${route}: page, layout, menu, home navigation`);
      }
      await page.goto(base, { waitUntil: 'networkidle' });
      assert.equal(await page.locator('#home #lab-title').isVisible(), true);
      assert.equal(await page.locator('#ai-question-title').count(), 0);
      assert.equal(await page.locator('#projects .filter-bar').count(), 0);
      assert.equal(await page.locator('#projects .project-card:visible').count(), 6);
      assert.equal(await page.locator('#outliner').count(), 0);
      assert.deepEqual(await page.locator('#approach-title > span').allTextContents(),
        ['Create with AI', 'Keep your direction']);
      assert.equal(await page.locator('#wavelengths-title').textContent(), 'SUPERVOID.WAVELENGTHS');
      assert.equal(await page.locator('#wavelengths p').innerText(), 'Frequencies from Supervoids');
      assert.equal(await page.locator('#relativity-render p').innerText(), 'A temerarious project');
      assert.equal(await page.locator('#antistasis p').innerText(), 'Antidote against the stagnation of thought');
      for (const id of projects) {
        await page.locator(`#${id} .project-card-link`).click();
        await page.waitForURL(base + id + '/');
        const canonical = await page.locator('meta[property="og:url"]').getAttribute('content');
        assert.equal(canonical, 'https://distantmindslab.github.io/dml/' + id + '/');
        assert.equal(await page.locator('.project-page').isVisible(), true);
        if (id === 'videogames') {
          await page.getByRole('link', { name: 'View ALMOST-C' }).click();
          await page.waitForURL(base + 'almost-c/');
          const tabs = page.getByRole('tab');
          assert.deepEqual(await tabs.allTextContents(), ['LINAC4', 'Booster', 'PS', 'SPS', 'LHC']);
          await tabs.last().click();
          assert(await page.getByRole('tabpanel', { name: 'LHC' }).isVisible());
          await page.keyboard.press('ArrowRight');
          assert(await page.getByRole('tabpanel', { name: 'LINAC4' }).isVisible());
          await page.getByRole('link', { name: 'Back to Videogames' }).click();
          await page.waitForURL(base + 'videogames/#almost-c');
        }
        await page.getByRole('link', { name: 'Back to the lab' }).click();
        await page.waitForURL(base + '#' + id);
      }
      for (const hash of ['supersound', 'wavelenghts']) {
        await page.evaluate(value => { location.hash = value; }, hash);
        await page.waitForURL(base + '#wavelengths');
        assert.equal(await page.locator('#wavelengths').isVisible(), true);
      }
      await page.evaluate(() => { location.hash = 'creative-tools'; });
      await page.waitForURL(base + '#relativity-render');
      assert.equal(await page.locator('#relativity-render').isVisible(), true);
      await page.locator('.spirit-video').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const video = document.querySelector('.spirit-video');
        return video.readyState >= 2 && video.videoWidth > 0 && !video.paused;
      });
      await page.waitForFunction(() => [...document.images].every(image => image.complete && image.naturalWidth > 0));
      assert.deepEqual(errors, [], 'browser errors or missing resources');
      console.log(`PASS ${viewport.width}px project grid, legacy anchors, images, fonts, video; no browser errors`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
