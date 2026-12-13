// Australia: the DI use case integrations page says "go to Flow Designer to activate the flows you created". Open each flow in Flow Designer and press Activate.
const H = require('./human.cjs');
const IDS = ['c1ad7d1de15772107f447756abe0cb2e', '6facf999e15772107f447756abe0cb65'];
(async () => {
  const { browser, page } = await H.openBrowser();
  for (const id of IDS) {
    await page.goto(`${H.BASE}/sys_hub_flow.do?sys_id=${id}`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(25000); await page.getByRole('button', { name: 'Edit flow' }).first().click({ timeout: 30000 }).catch(e => H.log('no Edit flow: ' + e.message.split('\n')[0])); await page.waitForTimeout(15000); await H.shot(page, 'act_' + id.slice(0, 4));
    H.log(id.slice(0, 4) + ' buttons: ' + JSON.stringify(await page.evaluate(() => { const walk = (r, a) => { for (const e of r.querySelectorAll('*')) { a.push(e); if (e.shadowRoot) walk(e.shadowRoot, a); } return a; }; return [...new Set(walk(document, []).filter(e => e.tagName === 'BUTTON' && e.offsetParent !== null).map(e => (e.getAttribute('aria-label') || e.textContent || '').trim().slice(0, 30)).filter(Boolean))].slice(0, 25); })));
    const a = page.getByRole('button', { name: 'Activate', exact: true }); if (await a.count()) { await a.first().click({ timeout: 20000 }); await page.waitForTimeout(8000); await H.shot(page, 'act2_' + id.slice(0, 4)); const ok = page.getByRole('button', { name: /^(Activate|OK|Yes|Confirm)$/ }); if (await ok.count()) await ok.last().click({ timeout: 10000 }).catch(() => {}); await page.waitForTimeout(15000); } else H.log('no Activate button');
    H.log('active now: ' + JSON.stringify(await H.rows('sys_hub_flow', 'sys_id=' + id, 'name,active', 1)));
  }
  await browser.close();
  const left = (await H.rows('sys_hub_flow', 'sys_idIN' + IDS.join(','), 'name,active')).filter(r => r.active !== 'true');
  if (left.length) { H.log('ERROR: flows still inactive, activate them by hand in Workflow Studio: ' + left.map(r => r.name).join(' | ')); process.exit(1); }
})();
