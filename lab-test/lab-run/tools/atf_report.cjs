// Newest ATF suite result per test; exit 0 only if every test passes except Baseline and the tests named in SKIP_TESTS (comma separated).
const H = require('../../scripts/lab-driver/clab/human_clab.cjs');
(async () => {
  const skip = (process.env.SKIP_TESTS || '').split(',').filter(Boolean);
  const sr = (await H.rows('sys_atf_test_suite_result', 'ORDERBYDESCsys_created_on', 'sys_id', 1))[0]; let bad = 0;
  for (const r of await H.rows('sys_atf_test_result', 'parent=' + sr.sys_id, 'test.name,status', 30)) { const n = r['test.name']; const ok = /^success$/i.test(r.status); console.log(`${n.padEnd(28)} ${ok ? 'PASS' : 'FAIL'}`); if (!ok && !/^Baseline/.test(n) && !skip.includes(n)) bad++; }
  await new Promise(r => setTimeout(r, 21000)); process.exit(bad ? 1 : 0);
})();
