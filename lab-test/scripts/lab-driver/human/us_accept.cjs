const H = require('./human.cjs'); const ID = (process.env.RS_ID || 'c172b1e243ada22eaf0a9575a396a086');
(async () => {
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys_update_preview_problem_list.do?sysparm_query=remote_update_set=${ID}`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(10000); await H.shot(page, 'us_s1');
  await page.locator('input[id$="check_all"], th input[type=checkbox], #allcheck_sys_update_preview_problem').first().check({ timeout: 20000, force: true }).catch(e => H.log('check all: ' + e.message.split('\n')[0]));
  await page.waitForTimeout(2000);
  const sels = page.locator('select'); const n = await sels.count(); let done = false;
  for (let k = 0; k < n; k++) { const opts = await sels.nth(k).locator('option').allTextContents(); if (opts.some(o => /Accept/i.test(o))) { H.log('options: ' + JSON.stringify(opts)); await sels.nth(k).selectOption({ label: opts.find(o => /Accept/i.test(o)) }); done = true; break; } }
  H.log('action selected: ' + done); await page.waitForTimeout(15000); await H.shot(page, 'us_s3');
  H.log('problems left: ' + await H.count('sys_update_preview_problem', 'remote_update_set=' + ID + '^status!=skipped')); await browser.close();
})();
