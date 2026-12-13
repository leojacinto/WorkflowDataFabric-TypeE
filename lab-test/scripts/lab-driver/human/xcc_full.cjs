// XCC: Switch scope to Global, Create, pick SharePoint Online, Next; screenshots only.
const H = require('./human.cjs');
(async () => {
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/now/nav/ui/home`, { waitUntil: 'load', timeout: 120000 }); await page.waitForTimeout(25000);
  await page.mouse.click(1568, 26); await page.waitForTimeout(4000);
  await page.mouse.click(1402, 315); await page.waitForTimeout(6000); await H.shot(page, 'el_2_dialog');
  const rl = page.getByText('ais_high_security_admin', { exact: true }).first(); const ok = await rl.waitFor({ timeout: 25000 }).then(() => true).catch(() => false); H.log('role offered ' + ok); if (!ok) { H.log('FAILED: ais_high_security_admin not offered in Elevate role'); process.exit(1); }
  if (ok) { const bb = await rl.boundingBox(); await page.mouse.click(bb.x - 16, bb.y + bb.height / 2); await page.waitForTimeout(1000); await H.shot(page, 'el_3_ticked'); await page.getByRole('button', { name: 'Update', exact: true }).first().click({ timeout: 10000 }); await page.waitForTimeout(10000); await H.shot(page, 'el_4_done'); }
  await page.goto(`${H.BASE}/now/external-content-connectors/home`, { waitUntil: 'load', timeout: 240000 }); await page.waitForTimeout(60000);
  await page.getByRole('button', { name: 'Switch scope' }).first().click({ timeout: 20000 }).catch(async () => { await page.mouse.click(1109, 278); }); await page.waitForTimeout(20000); await H.shot(page, 'xc_1_scope');
  await page.goto(`${H.BASE}/now/external-content-connectors/home`, { waitUntil: 'load', timeout: 240000 }); await page.waitForTimeout(45000);
  await page.getByRole('button', { name: 'Create', exact: true }).first().click({ timeout: 30000 }); await page.waitForTimeout(15000); await H.shot(page, 'xc_2_source');
  await page.mouse.click(363, 728); await page.waitForTimeout(1500); await page.mouse.click(363, 728); await page.waitForTimeout(2000); await page.getByRole('button', { name: 'Next', exact: true }).last().click({ timeout: 15000 }).catch(async () => { await page.mouse.click(1551, 965); }); await page.waitForTimeout(15000); await H.shot(page, 'xc_3_form');
  const fs = require('fs'); const E = fs.readFileSync(require('path').join(process.env.REPO_ROOT || process.cwd(), '.env'), 'utf8').split(/\r?\n/); const after = re => { const i = E.findIndex(l => re.test(l.trim())); return i >= 0 ? E[i + 1].trim() : ''; };
  const JKSPW = after(/^JKS certificate password/i), THUMB = after(/^JKS certificate thumbprint/i);
  const typeAt = async (x, y, t) => { await page.mouse.click(x, y); await page.keyboard.press('Meta+A'); await page.keyboard.type(t, { delay: 15 }); };
  await typeAt(555, 291, 'SharePoint Online QB'); await typeAt(555, 371, '26ec3997-e7da-4a95-91dd-d19f8c66b849'); await typeAt(555, 438, '53136633-b712-40ba-8c0b-0747745c05be');
  const [fc] = await Promise.all([page.waitForEvent('filechooser', { timeout: 20000 }), page.mouse.click(357, 507)]); await fc.setFiles(require('path').join(process.env.REPO_ROOT || process.cwd(), 'ms-spo-connector-cert.jks')); await page.waitForTimeout(8000);
  await typeAt(555, 584, JKSPW); await typeAt(555, 650, THUMB); await page.waitForTimeout(1500); await H.shot(page, 'xc_4_filled');
  await page.mouse.click(1496, 965); await page.waitForTimeout(50000); await H.shot(page, 'xc_5_validated');
  await page.mouse.click(1551, 965); await page.waitForTimeout(20000); await H.shot(page, 'xc_6_step2'); await page.mouse.click(1551, 965); await page.waitForTimeout(20000); await H.shot(page, 'xc_7_step3');
  await H.shot(page, 'xc_7b_alias_elevated'); await page.mouse.click(1216, 798); await page.waitForTimeout(15000); await H.shot(page, 'xc_7c_alias_test'); await page.mouse.click(1551, 965); await page.waitForTimeout(25000); await H.shot(page, 'xc_8_step4'); H.log('STEP4: ' + (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 600));
  await page.mouse.click(566, 384); await page.waitForTimeout(1500); await page.mouse.click(362, 485); await page.waitForTimeout(1500); await H.shot(page, 'xc_9_crawl_set'); await page.mouse.click(1551, 965); await page.waitForTimeout(40000); await H.shot(page, 'xc_10_step5'); H.log('STEP5: ' + (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 600));
  await page.mouse.click(955, 379); await page.waitForTimeout(2000); await page.keyboard.type('Forecast', { delay: 70 }); await page.waitForTimeout(5000); await H.shot(page, 'xc_11_profile_list');
  await page.mouse.click(955, 420); await page.waitForTimeout(2000); await H.shot(page, 'xc_12_profile_picked'); await page.mouse.click(1210, 378); await page.waitForTimeout(6000); await H.shot(page, 'xc_13_added'); await page.mouse.click(1551, 965); await page.waitForTimeout(30000); await H.shot(page, 'xc_14_saved'); H.log('STEP5 DONE: ' + (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 400));
  H.log('VALIDATE: ' + (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ').slice(0, 700));
  const made = await H.rows('sn_ext_conn_base_connector_configuration', 'nameLIKESharePoint^sys_created_on>' + new Date(Date.now() - 3600000).toISOString().replace('T', ' ').slice(0, 19), 'name', 3);
  H.log('XCCV connectors created in the last hour: ' + JSON.stringify(made.map(x => x.name)));
  await browser.close();
  if (!made.length) { H.log('FAILED: no SharePoint connector was created'); process.exit(1); }
})();
