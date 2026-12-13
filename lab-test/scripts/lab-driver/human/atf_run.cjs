// Run the ATF suite "Forecast Variance Lab Verification" from the suite form (UI action Run Test Suite) and print the per-test results.
const H = require('./human.cjs');
(async () => {
  const s = (await H.rows('sys_atf_test_suite', 'nameLIKEForecast Variance Lab', 'sys_id', 1))[0]; if (!s) throw new Error('suite not found');
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys_atf_test_suite.do?sys_id=${s.sys_id}`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(12000);
  await page.getByText('Run Test Suite', { exact: false }).first().click({ timeout: 30000 }); await page.waitForTimeout(10000); await H.shot(page, 'atf_run1');
  await browser.close();
  for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 15000)); const r = (await H.rows('sys_atf_test_suite_result', 'test_suite=' + s.sys_id + '^ORDERBYDESCsys_created_on', 'sys_id,status,test_run_count,success_count,failure_count', 1))[0]; H.log('suite result: ' + JSON.stringify(r)); if (r && !/Running|In progress|Pending|Waiting/i.test(r.status || '')) break; }
})();
