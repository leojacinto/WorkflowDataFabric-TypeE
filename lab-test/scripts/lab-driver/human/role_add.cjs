// Assign a role to admin through the sys_user_has_role form (ROLE env). The slushbucket script is layout-dependent on this build.
const H = require('./human.cjs'); const ROLE = process.env.ROLE || 'sn_erp_integration.erp_admin';
(async () => {
  const role = (await H.rows('sys_user_role', 'name=' + ROLE, 'sys_id', 1))[0]; const usr = (await H.rows('sys_user', 'user_name=admin', 'sys_id', 1))[0];
  if (!role || !usr) throw new Error('role or user not found');
  if (await H.count('sys_user_has_role', `user=${usr.sys_id}^role=${role.sys_id}`)) { H.log('already has ' + ROLE); return; }
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys_user_has_role.do?sys_id=-1`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(10000);
  await page.evaluate(([u, r]) => { g_form.setValue('user', u); g_form.setValue('role', r); }, [usr.sys_id, role.sys_id]); await page.waitForTimeout(3000);
  await H.shot(page, 'role_add_form'); await page.locator('#sysverb_insert').click({ timeout: 20000 }); await page.waitForTimeout(10000);
  H.log('role rows now: ' + await H.count('sys_user_has_role', `user=${usr.sys_id}^role=${role.sys_id}`));
  await browser.close();
})();
