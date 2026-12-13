// Integration Hub, Build Agent hand-over: Playwright cannot drive Build Agent reliably (8 failed runs), so the operator pastes each prompt himself.
// For each of the three prompts: if its objects exist (REST) skip it, else write the prompt to a file, copy it to the clipboard, email the operator and wait until the objects exist.
const fs = require('fs'), path = require('path'), cp = require('child_process');
const H = require('./human.cjs');
// The prompts come straight from the guide source (the first three code blocks after "### Build with Build Agent"). No other copy exists.
const GUIDE = path.join(process.env.REPO || path.join(__dirname, '..', '..', '..', '..'), 'lab-guide', 'main-exercises', 'lab-exercise-integration-hub.md');
const GUIDE_PROMPTS = (() => { const t = fs.readFileSync(GUIDE, 'utf8'); const i = t.indexOf('### Build with Build Agent'); if (i < 0) throw new Error('guide section not found'); const b = [...t.slice(i).matchAll(/^[ \t]*```[ \t]*\n([\s\S]*?)\n[ \t]*```/gm)].map(m => m[1].split('\n').map(l => l.replace(/^ {4}/, '')).join('\n')); if (b.length < 3) throw new Error('guide has fewer than 3 prompts'); return b.slice(0, 3); })();
const P = n => GUIDE_PROMPTS[{ ihub1: 0, ihub2: 1, ihub3_script: 2 }[n]].replace(/<your initials>/g, 'QC');
const EVT = 'x_snc_forecast_v_0_expense_transaction_event'; const AGENT = 'Forecast Variance QC';
const LOGS = process.env.LOGS || __dirname; const NOTIFY = path.join(process.env.REPO || path.join(__dirname, '..', '..', '..', '..'), 'scripts', 'notify.sh');
const flows = n => H.count('sys_hub_flow', `name=${n}`); const acts = n => H.count('sys_hub_action_type_definition', `name=${n}`);
const agentTools = async () => { const a = await H.rows('sn_aia_agent', `name=${AGENT}`, 'sys_id'); return a.length ? await H.count('sn_aia_agent_tool_m2m', `agent=${a[0].sys_id}`) : 0; };
const STEPS = [
  ['ihub1', 'alias, action, subflow "Get Expense Event" + test', async () => (await acts('Get Expense Event')) >= 1 && (await flows('Get Expense Event')) >= 1 && (await H.count(EVT, 'event_id=EXP-2025-IT-002-1007-01')) >= 1],
  ['ihub2', 'Extract Cost Center, Compute Budget Totals, Budget Variance Analysis + test', async () => (await flows('Extract Cost Center')) >= 1 && (await flows('Budget Variance Analysis')) >= 1 && (await acts('Compute Budget Totals')) >= 1],
  ['ihub3_script', `agent "${AGENT}", 4 tools, trigger`, async () => (await agentTools()) >= 4 && (await H.count('sn_aia_trigger_configuration', 'target_table=' + EVT + '^nameLIKEQC')) >= 1],
];
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const studio = `${H.BASE}/sn_glider_app/servicenow_studio.do?table=sys_app&sysId=a4fd2da13bf8be5062f31831a3e45ac9`;
  for (const [file, label, built] of STEPS) {
    if (await built()) { H.log(`${file}: already built, skipped`); continue; }
    const f = path.join(LOGS, `prompt_${file}.txt`); fs.writeFileSync(f, P(file));
    try { cp.execSync(`pbcopy < "${f}"`); H.log(`${file}: prompt copied to the clipboard`); } catch (e) { H.log('clipboard copy failed: ' + e.message); }
    H.log(`>>> ${file}: ${label} - waiting for the operator to paste the prompt in Build Agent (${f})`);
    try { cp.execFileSync(NOTIFY, [`paste Build Agent prompt ${file} on ${H.BASE.replace('https://', '')}`, `Open ${studio}, start a new Build Agent conversation, paste the prompt (already on your clipboard, also in ${f}), send it and approve. I continue by myself when the objects exist.`], { stdio: 'ignore' }); } catch (e) { /* mail is best effort */ }
    const t0 = Date.now(); let ok = false;
    while (Date.now() - t0 < 4 * 3600 * 1000) { if (await built()) { ok = true; break; } await sleep(30000); }
    if (!ok) { H.log('ERROR: ' + file + ' objects did not appear within 4 hours'); process.exit(1); }
    H.log(`<<< ${file} built after ${Math.round((Date.now() - t0) / 60000)} min`);
  }
  const tr = await H.rows('sn_aia_trigger_configuration', 'target_table=' + EVT + '^nameLIKEQC', 'name,active,run_as,trigger_flow', 5); H.log('trigger: ' + JSON.stringify(tr));
  if (tr.length !== 1 || tr[0].active !== 'true') { H.log('ERROR: trigger check failed'); process.exit(1); }
  H.log('######## INTEGRATION HUB (hand-over) DONE');
})();
