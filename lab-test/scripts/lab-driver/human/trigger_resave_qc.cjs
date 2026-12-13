// Known gap (prerequisite 8): after Build Agent creates the agent, open the trigger in the Forecast Variance scope and press Update so trigger_flow gets linked.
const H = require('./human.cjs');
(async () => {
  const tr = await H.rows('sn_aia_trigger_configuration', 'target_table=x_snc_forecast_v_0_expense_transaction_event^nameLIKEQC', 'sys_id,name,trigger_flow', 5);
  H.log('triggers: ' + JSON.stringify(tr)); if (tr.length !== 1) throw new Error('expected exactly one trigger');
  const { browser, page } = await H.openBrowser(); const url = `${H.BASE}/sn_aia_trigger_configuration.do?sys_id=${tr[0].sys_id}`;
  await page.goto(url, { timeout: 90000 }).catch(() => {}); await page.waitForTimeout(10000);
  await page.locator('a').filter({ hasText: /^\s*here\.?\s*$/ }).first().click({ timeout: 15000 }).catch(e => H.log('no switch link: ' + e.message.split('\n')[0])); await page.waitForTimeout(12000);
  H.log('before: trigger_flow=' + await page.evaluate(() => g_form.getValue('trigger_flow')));
  await page.evaluate(() => { g_form.save(); }); await page.waitForTimeout(12000);
  H.log('after (REST): ' + JSON.stringify(await H.rows('sn_aia_trigger_configuration', 'sys_id=' + tr[0].sys_id, 'trigger_flow,active,run_as_user', 1)));
  await H.shot(page, 'trigger_resave'); await browser.close();
})();
