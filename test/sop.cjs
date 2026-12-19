const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { chromium } = require('playwright');

async function check(browser, url, viewport) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.setDefaultTimeout(10000);
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  // The film is opt-in. A complete build should work without internet access.
  await page.route('**/*', (route) => {
    const request = route.request().url();
    if (request.startsWith(url)) return route.continue();
    errors.push(request);
    return route.abort();
  });

  await page.goto(url);
  await page.waitForSelector('#demo');
  assert(await page.isVisible('#bigplay'));
  assert.equal(await page.locator('[data-chap]').count(), 14);
  assert(await page.isDisabled('#start'));
  await page.click('#docopen');
  assert.match(await page.innerText('#doc'), /control plan/i);
  await page.click('#docclose');
  await page.click('#demo');

  for (let step = 1; step <= 10; step++) {
    await page.waitForFunction((id) => {
      const v = document.querySelector('#vid');
      return v.src.endsWith('/clips/s' + id + '.mp4') && v.videoWidth === 1920 && v.currentTime > 0;
    }, step);
    const images = page.locator('#lf img');
    assert.equal(await images.count(), step === 10 ? 1 : 2);
    await images.evaluateAll((elements) =>
      Promise.all(
        elements.map((img) => {
          img.loading = 'eager';
          return img.decode();
        }),
      ),
    );
    if (step === 1) {
      await page.fill('[data-num="C02"]', '9');
      assert(await page.isVisible('#stop'));
      assert(await page.isDisabled('#next'));
      await page.fill('#ncnote', 'Retest with a replacement part');
      await page.fill('#nclead', 'Demo lead');
      await page.click('#lognc');
      assert(await page.isDisabled('#next'));
      await page.fill('[data-num="C02"]', '1.24');
    }
    await page.click('#next');
  }

  assert.equal(await page.innerText('.verdict'), 'PASS');
  await page.fill('#sign', 'Demo operator');
  await page.click('#dosign');
  await page.reload();
  await page.getByText('Demo operator', { exact: true }).waitFor();
  const download = page.waitForEvent('download');
  await page.click('#csv');
  const csv = await readFile(await (await download).path(), 'utf8');
  assert.equal(new Set(csv.match(/"C\d\d"/g)).size, 22);
  assert(!csv.includes('"FAIL"'));
  assert.deepEqual(errors, []);
  await page.click('#new');
  await page.click('[data-chap="s4"]');
  await page.getByText(/Retry film online/).waitFor();
  assert.deepEqual(errors, ['https://bbelllabs.com/visual-work-instruction/training.mp4']);
  await page.click('#demo');
  await page.waitForFunction(() => document.querySelector('#vid').currentTime > 0);
  await page.close();
  console.log('Passed at ' + viewport.width + 'px');
}

(async () => {
  const { preview } = await import('vite');
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  try {
    const url = server.resolvedUrls.local[0];
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
    ]) {
      await check(browser, url, viewport);
    }
  } finally {
    await browser.close();
    await server.close();
  }
})();
