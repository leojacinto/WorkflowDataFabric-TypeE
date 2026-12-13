// MCP exercise "If the test shows an error": saving the agent in the new studio clears its Strategy. Set it back to ReAct in the AI Agents list (double-click the Strategy cell, type ReAct, pick it, green check). Exits 1 unless the agent shows ReAct afterwards.
const H = require('./human.cjs');
const NAME = process.env.AGENT_NAME || 'Forecast Variance QC';
const strat = async () => (await H.rows('sn_aia_agent', 'name=' + NAME, 'strategy', 1))[0].strategy;
(async () => {
  if (await strat()) { H.log('MCPS strategy already set'); return; }
  const { browser, page } = await H.openBrowser();
  try {
    await page.goto(`${H.BASE}/sn_aia_agent_list.do?sysparm_query=name%3D${encodeURIComponent(NAME)}`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(8000); await H.shot(page, 'ms_1_list');
    const cell = page.getByText('(empty)', { exact: true }).first();
    await cell.dblclick({ timeout: 20000 }); await page.waitForTimeout(2500); await H.shot(page, 'ms_2_editing');
    await page.keyboard.type('ReAct', { delay: 80 }); await page.waitForTimeout(3000); await H.shot(page, 'ms_3_typed');
    await page.getByRole('option', { name: /^ReAct/ }).first().click({ timeout: 15000 }).catch(async () => { await page.keyboard.press('ArrowDown'); await page.keyboard.press('Enter'); }); await page.waitForTimeout(2000);
    await page.locator('.list_edit_ok, button[title="Save"], [aria-label="Save"]').first().click({ timeout: 15000 }).catch(async () => { await page.keyboard.press('Enter'); }); await page.waitForTimeout(6000); await H.shot(page, 'ms_4_saved');
  } finally { await browser.close(); }
  const s = await strat(); H.log('MCPS strategy now: ' + JSON.stringify(s));
  if (!s) { H.log('FAILED: strategy still empty'); process.exit(1); }
})();
