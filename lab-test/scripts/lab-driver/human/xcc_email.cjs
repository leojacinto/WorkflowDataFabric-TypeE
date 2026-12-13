const H = require('./human.cjs');
(async () => {
  const u = (await H.rows('sys_user', 'user_name=admin', 'sys_id,email', 1))[0]; H.log('email before: ' + (u.email ? 'set' : 'empty')); if (u.email === 'demouser@wdfdemo.onmicrosoft.com') { H.log('email already correct'); return; }
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys_user.do?sys_id=${u.sys_id}`, { waitUntil: 'load', timeout: 90000 }); await page.waitForTimeout(10000);
  let fr = null; for (let i = 0; i < 12 && !fr; i++) { for (const f of page.frames()) { if (await f.evaluate(() => typeof g_form !== 'undefined').catch(() => false)) { fr = f; break; } } if (!fr) await page.waitForTimeout(5000); } if (!fr) throw new Error('FAILED: user form (g_form) not found in any frame'); await fr.evaluate(() => g_form.setValue('email', 'demouser@wdfdemo.onmicrosoft.com')); await fr.locator('#sysverb_update').first().click({ timeout: 20000 }); await page.waitForTimeout(10000);
  H.log('email after set: ' + ((await H.rows('sys_user', 'sys_id=' + u.sys_id, 'email', 1))[0].email === 'demouser@wdfdemo.onmicrosoft.com'));
  await browser.close();
})();
