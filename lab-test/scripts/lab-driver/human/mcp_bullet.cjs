// MCP exercise step 4 (guide): in the agent, Definitions > How-to instructions, Step 2, add the Neon bullet, Save. Skips when the published instructions already hold it; exits 1 unless the saved instructions contain it afterwards.
const H = require('./human.cjs');
const NAME = process.env.AGENT_NAME || 'Forecast Variance QC';
const BULLET = '- Also run the MCP tool "Get Details via Neon MCP" as a secondary check. Only return one entry (limit = 1). Columns should be ["COST_CENTER", "ACTUAL_AMOUNT_USD", "BASELINE_AMOUNT_USD", "VARIANCE", "VARIANCE_PCT"]';
const has = async id => (await H.rows('sn_aia_version', 'target_id=' + id + '^state=published^ORDERBYDESCsys_updated_on', 'instructions', 3)).some(v => /Get Details via Neon MCP/.test(v.instructions || ''));
(async () => {
  const ag = (await H.rows('sn_aia_agent', 'name=' + NAME, 'sys_id', 1))[0]; if (!ag) throw new Error('FAILED: agent not found: ' + NAME);
  if (await has(ag.sys_id)) { H.log('MCPB agent=' + ag.sys_id + ' bullet already present'); return; }
  const { browser, page } = await H.openBrowser();
  try {
    await page.goto(`${H.BASE}/aiux/aia/agent/${ag.sys_id}/visualize`, { waitUntil: 'domcontentloaded', timeout: 90000 }); await page.waitForTimeout(40000); await H.shot(page, 'mb_1_agent');
    await page.getByRole('button', { name: 'Edit' }).first().click({ timeout: 25000 }); await page.waitForTimeout(10000); await H.shot(page, 'mb_2_edit');
    const box = page.locator('#aia-textarea-input-agent-instructions').first(); await box.scrollIntoViewIfNeeded({ timeout: 20000 });
    const cur = await box.inputValue({ timeout: 20000 }); let at = cur.indexOf('Step 3:'); const numbered = /^2\.\s/m.test(cur) && /^3\.\s/m.test(cur); if (at < 0 && numbered) at = cur.search(/^3\.\s/m);  // Build Agent writes the steps as numbered lines (1. 2. 3.), older text used 'Step 2:' and 'Step 3:'
    if ((!/Step 2:/.test(cur) && !numbered) || at < 0) throw new Error('FAILED: How-to instructions do not hold Step 2 and Step 3');
    await box.fill(cur.slice(0, at) + BULLET + '\n' + cur.slice(at), { timeout: 20000 });
    await page.waitForTimeout(2000); await H.shot(page, 'mb_3_bullet_added');
    await page.getByRole('button', { name: 'Save', exact: true }).first().click({ timeout: 15000 }); await page.waitForTimeout(15000); await H.shot(page, 'mb_4_saved');
  } finally { await browser.close(); }
  const ok = await has(ag.sys_id); H.log('MCPB agent=' + ag.sys_id + ' saved=' + ok);
  if (!ok) { H.log('FAILED: bullet not in the saved instructions'); process.exit(1); }
})();
