#!/usr/bin/env python3
"""Print the newest ATF suite result per test and exit 0 only when every chapter test passed (Baseline is excluded, it only holds before the chapters)."""
import base64, json, os, sys, urllib.parse, urllib.request
l = open(os.environ['ENV_FILE']).read().split('\n'); host, user, pw = l[0], l[1], l[2]
BASE = host.rstrip('/') if host.startswith('http') else f'https://{host}.service-now.com'
H = {'Authorization': 'Basic ' + base64.b64encode(f'{user}:{pw}'.encode()).decode(), 'Accept': 'application/json'}
def get(p): return json.load(urllib.request.urlopen(urllib.request.Request(f'{BASE}/api/now/{p}', headers=H), timeout=120))['result']
sr = get('table/sys_atf_test_suite_result?sysparm_fields=sys_id&sysparm_limit=1&sysparm_query=ORDERBYDESCsys_created_on')[0]['sys_id']
bad = 0
for r in get('table/sys_atf_test_result?sysparm_display_value=true&sysparm_fields=test,status&sysparm_query=' + urllib.parse.quote('parent=' + sr)):
    name = r['test']['display_value']; ok = r['status'] == 'Success'
    print(f'{name:28} {"PASS" if ok else "FAIL"}')
    if not ok and not name.startswith('Baseline'): bad += 1
sys.exit(1 if bad else 0)
