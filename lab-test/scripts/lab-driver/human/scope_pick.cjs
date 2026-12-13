const H = require('./human.cjs');
(async () => {
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/now/nav/ui/home`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(25000);
  await page.getByRole('button', { name: 'Scope selectors' }).first().click({ timeout: 20000 }); await page.waitForTimeout(4000); await H.shot(page, 'pick_a');
  await page.mouse.click(1456, 77); await page.waitForTimeout(8000); await H.shot(page, 'pick_b');
  await page.getByPlaceholder('Filter').first().fill('Forecast Variance'); await page.waitForTimeout(4000); await H.shot(page, 'pick_c');
  await page.getByText('Forecast Variance', { exact: true }).last().click({ timeout: 15000, force: true }); await page.waitForTimeout(8000); await H.shot(page, 'pick_d');
  await browser.close();
})();
