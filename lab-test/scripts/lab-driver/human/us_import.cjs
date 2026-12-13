// Update set deliverable test: System Update Sets > Retrieved Update Sets > Import Update Set from XML (upload only; preview and commit are separate steps).
const H = require('./human.cjs');
const XML = require('path').join(process.env.LAB_ROOT || process.cwd(), 'update-set/Forecast_Variance_Lab_Update_Set') + (process.env.SET_SUFFIX || '') + '.xml';
(async () => {
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys_remote_update_set_list.do`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(8000); await H.shot(page, 'us_1_list');
  await page.getByText('Import Update Set from XML', { exact: false }).first().click({ timeout: 20000 }); await page.waitForTimeout(8000); await H.shot(page, 'us_2_import');
  await page.locator('input[type=file]').first().setInputFiles(XML); await page.waitForTimeout(5000); await H.shot(page, 'us_3_chosen');
  await page.getByRole('button', { name: 'Upload' }).or(page.locator('input[value=Upload], #submit_button')).first().click({ timeout: 900000, noWaitAfter: true });
  for (let i = 0; i < 40; i++) { await page.waitForTimeout(15000); const t = await page.evaluate(() => document.body.innerText.slice(0, 300)); if (!/Upload/.test(t) || i > 38) { H.log('after upload: ' + t.replace(/\n+/g, ' | ')); break; } }
  await H.shot(page, 'us_4_after'); await browser.close();
})();
