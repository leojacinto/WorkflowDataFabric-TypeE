// Hand-over of the steps Playwright cannot do reliably. the operator does the step by hand, this script emails him what to do, then polls the instance by REST until the result exists.
// Usage: node human_handoff.cjs di | mcp_bullet | mcp_test
const fs = require('fs'), path = require('path'), cp = require('child_process');
const H = require('./human.cjs');
const MODE = process.argv[2]; const AGENT = process.env.AGENT_NAME || 'Forecast Variance QC'; const EVT = 'x_snc_forecast_v_0_expense_transaction_event';
const REPO = process.env.REPO || path.join(__dirname, '..', '..', '..', '..'); const NOTIFY = path.join(REPO, 'scripts', 'notify.sh'); const LOGS = process.env.LOGS || __dirname;
const FLOWS = ['6facf999e15772107f447756abe0cb65', 'c1ad7d1de15772107f447756abe0cb2e'];
const BULLET = '- Also run the MCP tool "Get Details via Neon MCP" as a secondary check. Only return one entry (limit = 1). Columns should be ["COST_CENTER", "ACTUAL_AMOUNT_USD", "BASELINE_AMOUNT_USD", "VARIANCE", "VARIANCE_PCT"]';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mail = (s, b) => { try { cp.execFileSync(NOTIFY, [s, b], { stdio: 'ignore' }); } catch (e) { /* best effort */ } };
const clip = t => { try { cp.execSync('pbcopy', { input: t }); H.log('text copied to the clipboard'); } catch (e) { H.log('clipboard copy failed'); } };
const agentId = async () => { const a = (await H.rows('sn_aia_agent', 'name=' + AGENT, 'sys_id', 1))[0]; if (!a) throw new Error('agent not found: ' + AGENT); return a.sys_id; };
const hasBullet = async () => (await H.rows('sn_aia_version', 'target_id=' + (await agentId()) + '^state=published^ORDERBYDESCsys_updated_on', 'instructions', 3)).some(v => /Get Details via Neon MCP/.test(v.instructions || ''));
async function waitFor(label, check, subject, body, hours = 4) {
  if (await check()) { H.log(label + ': already done, skipped'); return; }
  H.log('>>> ' + label + ' - waiting for the operator'); mail(subject, body);
  const t0 = Date.now(); while (Date.now() - t0 < hours * 3600 * 1000) { if (await check()) { H.log(`<<< ${label} done after ${Math.round((Date.now() - t0) / 60000)} min`); return; } await sleep(30000); }
  H.log('ERROR: ' + label + ' not done within ' + hours + ' hours'); process.exit(1);
}
(async () => {
  if (MODE === 'di') {
    const ok = async () => { const r = await H.rows('sys_hub_flow', 'sys_idIN' + FLOWS.join(','), 'active,status'); return r.length === 2 && r.every(x => x.active === 'true' && String(x.status).toLowerCase() === 'published'); };
    await waitFor('di_flows (activate both DocIntel flows)', ok, 'please activate 2 flows on ' + H.BASE.replace('https://', ''), `Open each flow, click Edit flow, then Activate:\n${FLOWS.map(f => H.BASE + '/sys_hub_flow.do?sys_id=' + f).join('\n')}\nI continue by myself when both show active and published.`);
  } else if (MODE === 'mcp_bullet') {
    clip(BULLET);
    await waitFor('mcp_bullet (add the Neon bullet to step 2 of the agent instructions)', hasBullet, 'add the Neon bullet to the agent on ' + H.BASE.replace('https://', ''), `Open ${H.BASE}/aiux/aia/agent/${await agentId()}/visualize, click Edit, go to Definitions > How-to instructions, add this bullet under step 2 (it is on your clipboard), click Save, then check the Strategy is still ReAct:\n${BULLET}\nI continue by myself when the published instructions hold it.`);
  } else if (MODE === 'mcp_test') {
    if (!(await hasBullet())) throw new Error('PRECONDITION: the published agent instructions do not mention "Get Details via Neon MCP", do mcp_bullet first');
    for (const e of await H.rows(EVT, 'event_id=EXP-2025-IT-002-1007-01', 'sys_id')) await H.rest('DELETE', `table/${EVT}/${e.sys_id}`);
    const c = await H.rest('POST', `table/${EVT}`, { event_id: 'EXP-2025-IT-002-1007-01', cost_center: 'CC_IT_001', amount_usd: '5200.75', owner: '6816f79cc0a8016401c5a33be04be441' }); await H.rest('PATCH', `table/${EVT}/${c.result.sys_id}`, { vendor: 'Amazon Web Services' });
    const t_start = new Date(Date.now() - 60000).toISOString().replace('T', ' ').slice(0, 19); const id = await agentId();
    const ok = async () => { const pl = (await H.rows('sn_aia_execution_plan', `objectiveLIKEEXP-2025-IT-002-1007-01^sys_created_on>${t_start}^ORDERBYDESCsys_created_on`, 'state', 1))[0]; if (!pl || String(pl.state).toLowerCase() !== 'completed') return false; const t = await H.rows('sn_aia_execution_task', `sys_created_on>${t_start}^descriptionLIKENeon`, 'description,status', 10); return t.some(x => /Get Details via Neon MCP/.test(x.description) && x.status === 'success'); };
    await waitFor('mcp_test (run test on the agent)', ok, 'run the MCP test on ' + H.BASE.replace('https://', ''), `Open ${H.BASE}/aiux/aia/agent/${id}/visualize, click Run test, pick "Review expense event EXP-2025-IT-002-1007-01", click Run single test and check the Trace log shows Get Details via Neon MCP with Success. The event already exists. I continue by myself when the plan completed with that task successful.`);
    for (const e of await H.rows(EVT, 'event_id=EXP-2025-IT-002-1007-01', 'sys_id')) await H.rest('DELETE', `table/${EVT}/${e.sys_id}`);
  } else throw new Error('usage: node human_handoff.cjs di|mcp_bullet|mcp_test');
  H.log('######## ' + MODE + ' (hand-over) DONE');
})().catch(e => { H.log('ERROR: ' + e.message); process.exit(1); });
