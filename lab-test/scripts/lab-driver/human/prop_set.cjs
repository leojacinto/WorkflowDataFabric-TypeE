// Set one global system property through its form (PROP name, VALUE).
const H = require('./human.cjs');
(async () => {
  const r = (await H.rows('sys_properties', 'name=' + process.env.PROP, 'sys_id,value', 1))[0]; if (!r) throw new Error('property missing'); H.log('before: ' + r.value);
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys_properties.do?sys_id=${r.sys_id}`, { waitUntil: 'load', timeout: 90000 }); await page.waitForTimeout(8000);
  const sw = page.locator('a[onclick*="change_current_app"]'); if (await sw.count()) { await sw.first().evaluate(el => el.click()); await page.waitForTimeout(12000); }
  const f = page.locator('textarea[id="sys_properties.value"]').first(); await f.waitFor({ timeout: 60000 }); await f.fill(process.env.VALUE);
  await page.locator('#sysverb_update').first().click(); await page.waitForLoadState('load', { timeout: 60000 }).catch(() => {}); await page.waitForTimeout(5000);
  H.log('after: ' + (await H.rows('sys_properties', 'name=' + process.env.PROP, 'value', 1))[0].value);
  await browser.close();
})();
