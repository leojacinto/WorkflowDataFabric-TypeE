const H = require('./human.cjs'); const ID = (process.env.RS_ID || 'c172b1e243ada22eaf0a9575a396a086');
(async () => {
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys_remote_update_set.do?sys_id=${ID}`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(10000);
  await page.getByText('Commit Update Set', { exact: false }).first().click({ timeout: 30000 }); await page.waitForTimeout(8000); await H.shot(page, 'us_c1');
  await page.waitForTimeout(3000); await page.getByRole('button', { name: /Proceed|Commit|OK/i }).first().click({ timeout: 10000 }).catch(() => H.log('no confirm button'));
  for (let i = 0; i < 80; i++) { await page.waitForTimeout(15000); const st = (await H.rows('sys_remote_update_set', 'sys_id=' + ID, 'state', 1))[0]?.state; H.log('state ' + st); if (st === 'committed') break; }
  H.log('dialog: ' + (await page.evaluate(() => document.body.innerText)).replace(/\n+/g, ' | ').slice(0, 700));
  await browser.close();
})();
