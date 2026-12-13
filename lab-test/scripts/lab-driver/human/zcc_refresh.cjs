const H = require('./human.cjs');
(async () => {
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/now/wdf/connections/77c3ed5d4714db54037d0fadf26d4389?tabId=data-assets`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(20000);
  await page.getByRole('button', { name: /Refresh assets/ }).first().click({ timeout: 20000 }).catch(e => H.log('no refresh: ' + e.message.split('\n')[0])); 
  for (let i = 0; i < 12; i++) { await page.waitForTimeout(10000); if (await page.getByText('public', { exact: true }).count()) break; }
  H.log('public visible: ' + (await page.getByText('public', { exact: true }).count())); await H.shot(page, 'zcc_refresh');
  await browser.close();
})();
