// Creates the test event row via the guide's step-4 Build Agent prompt. Does not delete anything.
const path = require('path'), fs = require('fs');
const H = require('./human.cjs'), B = require('./buildagent.cjs');
const EVT = 'x_snc_forecast_v_0_expense_transaction_event';
// The prompt comes straight from the guide (Hands-on: Flow Execution), no other copy exists.
const PROMPT = (() => { const t = fs.readFileSync(path.join(process.env.REPO || path.join(__dirname, '..', '..', '..', '..'), 'lab-guide', 'main-exercises', 'lab-exercise-integration-hub.md'), 'utf8'); const i = t.indexOf('#### Hands-on: Flow Execution'); const m = t.slice(i).match(/^[ \t]*```[ \t]*\n([\s\S]*?)\n[ \t]*```/m); if (i < 0 || !m) throw new Error('guide prompt not found'); return m[1].split('\n').map(l => l.replace(/^ {4}/, '')).join('\n').trim(); })();
(async () => {
  const { browser, page } = await H.openBrowser();
  try {
    if ((await H.count(EVT, '')) !== 0) throw new Error('event list is not empty, stopping');
    await B.runPrompt(page, PROMPT, async () => (await H.count(EVT, '')) >= 1, { timeoutMs: 1500000 });
    H.log('rows now: ' + await H.count(EVT, ''));
  } catch (e) { H.log('FAIL ' + e.message); }
  await browser.close();
})();
