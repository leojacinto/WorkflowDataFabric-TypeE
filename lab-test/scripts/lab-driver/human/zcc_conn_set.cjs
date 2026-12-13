// Post-install step 5: Postgres connection "Forecast Variance Postgres" needs username, password (from .env by label) and URL; the package ships it without secrets.
const fs = require('fs'); const H = require('./human.cjs');
const env = fs.readFileSync(require('path').join(process.env.REPO_ROOT || process.cwd(), '.env'), 'utf8').split('\n');
const PW = env.find(l => /^Neon wdf_lab_reader password/i.test(l)).split(':').slice(1).join(':').trim();
const URL_ = env.find(l => /^jdbc:postgresql:\/\//.test(l)).trim();  // the JDBC URL line of .env, not stored here
(async () => {
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/now/wdf/connections/77c3ed5d4714db54037d0fadf26d4389?tabId=connection-details`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(25000);
  await H.shot(page, 'zcc_conn_0'); const eb = page.getByRole('button', { name: 'Edit' }).first(); H.log('edit disabled? ' + await eb.isDisabled().catch(() => 'n/a'));
  await eb.click({ timeout: 20000 }); await page.waitForTimeout(4000);
  await page.locator('input[aria-label^="Username."]').fill('wdf_lab_reader'); await page.locator('input[type=password]').first().fill(PW); await page.locator('input[aria-label^="Connection URL."]').fill(URL_);
  await page.keyboard.press('Tab'); await page.waitForTimeout(2000);
  await page.getByText('Save and connect').first().click({ timeout: 15000, force: true }); await page.waitForTimeout(4000); await page.getByRole('button', { name: 'Continue' }).first().click({ timeout: 15000 }).catch(() => H.log('no Continue dialog')); await page.waitForTimeout(30000);
  await H.shot(page, 'zcc_conn_result');
  H.log('body: ' + (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 500));
  await browser.close();
})();
