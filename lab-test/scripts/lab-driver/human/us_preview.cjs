const H = require('./human.cjs'); const ID = (process.env.RS_ID || 'c172b1e243ada22eaf0a9575a396a086');
(async () => {
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys_remote_update_set.do?sys_id=${ID}`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(10000);
  await page.getByText('Preview Update Set', { exact: false }).first().click({ timeout: 30000 }); await page.waitForTimeout(5000); await H.shot(page, 'us_p1');
  for (let i = 0; i < 40; i++) { await page.waitForTimeout(15000); const st = (await H.rows('sys_remote_update_set', 'sys_id=' + ID, 'state', 1))[0]?.state; H.log('state ' + st); if (st === 'previewed') break; }
  H.log('preview problems: ' + await H.count('sys_update_preview_problem', 'remote_update_set=' + ID));
  await browser.close();
})();
