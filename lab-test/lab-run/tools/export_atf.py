#!/usr/bin/env python3
"""Export the ATF suite records of the Forecast Variance app (newest payload per record) into selected_atf/update/<name>.xml so make_update_set.py ships them.
Run once after Build Agent has built and fixed the suite; the lab run then imports the suite from the update set instead of asking Build Agent every time."""
import base64, json, os, urllib.parse, urllib.request
l = open(os.environ['ENV_FILE']).read().split('\n'); host, user, pw = l[0], l[1], l[2]
BASE = host.rstrip('/') if host.startswith('http') else f'https://{host}.service-now.com'
H = {'Authorization': 'Basic ' + base64.b64encode(f'{user}:{pw}'.encode()).decode(), 'Accept': 'application/json'}
def get(p): return json.load(urllib.request.urlopen(urllib.request.Request(f'{BASE}/api/now/{p}', headers=H), timeout=300))['result']
SC = 'a4fd2da13bf8be5062f31831a3e45ac9'
rows = get('table/sys_update_xml?sysparm_limit=2000&sysparm_fields=name,payload,sys_created_on&sysparm_query=' + urllib.parse.quote(f'nameSTARTSWITHsys_atf_^application={SC}^ORDERBYsys_created_on'))
live = set()
for t in ('sys_atf_test_suite', 'sys_atf_test_suite_test', 'sys_atf_test', 'sys_atf_step'):
    live |= {t + '_' + x['sys_id'] for x in get(f'table/{t}?sysparm_fields=sys_id&sysparm_query=sys_scope={SC}')}
newest = {}
for r in rows:
    if r['name'] in live: newest[r['name']] = r['payload']
out = os.path.join(os.environ['PKG'], 'selected_atf', 'update'); os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
for n, p in newest.items(): open(os.path.join(out, n + '.xml'), 'w', encoding='utf-8').write(p)
print('exported', len(newest), 'ATF records to', out)
