// Same helpers as instance.py, for lab.service-now.com hosts (REST through the browser session via human.cjs).
// Usage: node instance.cjs app-exists | wait-app-gone <minutes> | set-prop <name> <value> | delete-events | wait-plan <minutes>
const H = require('../../scripts/lab-driver/clab/human_clab.cjs');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [cmd, a, b] = process.argv.slice(2); let code = 0;
  const appExists = async () => (await H.rows('sys_app', 'scope=x_snc_forecast_v_0', 'sys_id', 1)).length > 0;
  if (cmd === 'app-exists') { const e = await appExists(); console.log(e ? 'yes' : 'no'); code = e ? 0 : 1; }
  else if (cmd === 'wait-app-gone') { const end = Date.now() + 60000 * Number(a); while (await appExists()) { if (Date.now() > end) { console.log('app still present'); code = 1; break; } await sleep(30000); } if (!code) console.log('app gone'); }
  else if (cmd === 'set-prop') { const r = (await H.rows('sys_properties', 'name=' + a, 'sys_id', 1))[0]; if (!r) { console.log('property missing'); code = 1; } else { await H.rest('PATCH', 'table/sys_properties/' + r.sys_id, { value: b }); console.log('set', a, b); } }
  else if (cmd === 'delete-events') { for (const e of await H.rows('x_snc_forecast_v_0_expense_transaction_event', '', 'sys_id', 100)) await H.rest('DELETE', 'table/x_snc_forecast_v_0_expense_transaction_event/' + e.sys_id); console.log('events deleted'); }
  else if (cmd === 'wait-plan') { const end = Date.now() + 60000 * Number(a); let st = null; code = 1; while (Date.now() < end) { const p = (await H.rows('sn_aia_execution_plan', 'sys_created_on>javascript:gs.minutesAgoStart(' + (process.env.PLAN_WINDOW_MIN || 40) + ')^ORDERBYDESCsys_created_on', 'state', 1))[0]; st = p && p.state; if (/^completed$/i.test(st)) { console.log('plan completed'); code = 0; break; } if (/^(terminated|failed)$/i.test(st)) { console.log('plan ' + st); break; } await sleep(30000); } if (code) console.log('plan state', st); }
  await sleep(21000); process.exit(code);
})();
