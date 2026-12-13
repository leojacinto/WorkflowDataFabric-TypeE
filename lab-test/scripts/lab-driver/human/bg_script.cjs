// Run a background script through sys.scripts.do (global scope) and print the output.
const fs = require('fs'); const H = require('./human.cjs');
(async () => {
  const code = fs.readFileSync(process.env.SCRIPT_FILE, 'utf8');
  const { browser, page } = await H.openBrowser();
  await page.goto(`${H.BASE}/sys.scripts.do`, { waitUntil: 'load', timeout: 90000 }); await page.waitForTimeout(8000);
  await H.shot(page, 'bg_0');
  await page.evaluate(c => { const ta = document.querySelector('textarea[name=script], #runscript, textarea'); ta.value = c; const cm = document.querySelector('.CodeMirror'); if (cm && cm.CodeMirror) cm.CodeMirror.setValue(c); }, code);
  await page.locator('input[type=submit][value*="Run script"], #runscript_button, button:has-text("Run script")').first().click({ timeout: 20000 }); await page.waitForTimeout(20000);
  const txt = (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' '); H.log('MATCHES: ' + JSON.stringify((txt.match(new RegExp(process.env.TAG + ' [^*]{0,520}', 'g')) || []))); H.log('LEN ' + txt.length + ' HEAD ' + txt.slice(480, 1500)); for (const k of ['LT status','LT threw','UTIL code','UTIL threw','Error','error_message']) { const i = txt.indexOf(k); if (i >= 0) H.log(k + ' @' + i + ': ' + txt.slice(Math.max(0, i - 60), i + 260)); } await H.shot(page, 'bg_1');
  await browser.close();
})();
