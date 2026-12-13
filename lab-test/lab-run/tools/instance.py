#!/usr/bin/env python3
"""REST helpers for the lab run. Credentials come from ENV_FILE (host, user, password); never printed.
Usage: instance.py app-exists | wait-app-gone <minutes> | set-prop <name> <value> | delete-events | server-id <name> | wait-plan <minutes> | deactivate-triggers <nameLike> | tool-on-agent <agent> <tool>
"""
import base64, json, os, sys, time, urllib.parse, urllib.request
l = open(os.environ['ENV_FILE']).read().split('\n'); HOST, USER, PW = l[0], l[1], l[2]
BASE = HOST.rstrip('/') if HOST.startswith('http') else f'https://{HOST}.service-now.com'
H = {'Authorization': 'Basic ' + base64.b64encode(f'{USER}:{PW}'.encode()).decode(), 'Accept': 'application/json', 'Content-Type': 'application/json'}
def call(method, path, body=None):
    req = urllib.request.Request(f'{BASE}/api/now/{path}', method=method, headers=H, data=json.dumps(body).encode() if body is not None else None)
    r = urllib.request.urlopen(req, timeout=120); t = r.read()
    return json.loads(t)['result'] if t else None
def get(path): return call('GET', path)
q = urllib.parse.quote
def app_exists(): return bool(get('table/sys_app?sysparm_fields=sys_id&sysparm_query=scope=x_snc_forecast_v_0'))
cmd = sys.argv[1]
if cmd == 'app-exists': print('yes' if app_exists() else 'no'); sys.exit(0 if app_exists() else 1)
elif cmd == 'wait-app-gone':
    end = time.time() + 60 * int(sys.argv[2])
    while app_exists():
        if time.time() > end: print('app still present'); sys.exit(1)
        time.sleep(30)
    print('app gone')
elif cmd == 'set-prop':
    r = get('table/sys_properties?sysparm_fields=sys_id&sysparm_query=name=' + q(sys.argv[2]))
    if not r: print('property missing'); sys.exit(1)
    call('PATCH', 'table/sys_properties/' + r[0]['sys_id'], {'value': sys.argv[3]}); print('set', sys.argv[2], sys.argv[3])
elif cmd == 'delete-events':
    for e in get('table/x_snc_forecast_v_0_expense_transaction_event?sysparm_fields=sys_id'): call('DELETE', 'table/x_snc_forecast_v_0_expense_transaction_event/' + e['sys_id'])
    print('events deleted')
elif cmd == 'deactivate-triggers':
    for t in get('table/sn_aia_trigger_configuration?sysparm_fields=sys_id,name&sysparm_query=' + q('nameLIKE' + sys.argv[2])): call('PATCH', 'table/sn_aia_trigger_configuration/' + t['sys_id'], {'active': 'false'}); print('deactivated', t['name'])
elif cmd == 'server-id':
    for r in get('table/sn_mcp_server?sysparm_fields=sys_id&sysparm_query=name=' + q(sys.argv[2])): print(r['sys_id'])
elif cmd == 'tool-on-agent':
    r = get('table/sn_aia_agent_tool_m2m?sysparm_limit=1&sysparm_fields=sys_id&sysparm_query=' + q('agent.name=' + sys.argv[2] + '^tool.name=' + sys.argv[3]))
    print('tool on agent: ' + ('yes' if r else 'no')); sys.exit(0 if r else 1)
elif cmd == 'wait-plan':
    end = time.time() + 60 * int(sys.argv[2]); st = None
    while time.time() < end:
        p = get('table/sn_aia_execution_plan?sysparm_limit=1&sysparm_fields=state,sys_created_on&sysparm_query=ORDERBYDESCsys_created_on')
        st = p[0]['state'] if p else None
        if st in ('completed', 'Completed'): print('plan completed'); sys.exit(0)
        if st in ('terminated', 'Terminated', 'failed', 'Failed'): print('plan ' + st); sys.exit(1)
        time.sleep(30)
    print('plan not completed, state', st); sys.exit(1)
