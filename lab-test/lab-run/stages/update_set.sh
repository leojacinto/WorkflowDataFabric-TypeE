#!/bin/sh
# Generate, import, preview, accept and commit the update set. Needs env.sh variables. Tag = RUN_TAG so a rerun never collides with an earlier import.
set -e
export SET_SUFFIX="R$RUN_TAG"
cd "$PKG" && python3 scripts/make_update_set.py
cd "$DRV"
# the upload navigates away and the driver exits with a page error although the upload succeeds, so the result is checked below
SET_SUFFIX="$SET_SUFFIX" RS_ID=x node us_import.cjs || true
case "$INSTANCE" in
http*) RS=$(cd "$DRV" && node -e "
const H=require('./human.cjs');(async()=>{for(let i=0;i<60;i++){const r=(await H.rows('sys_remote_update_set','nameLIKE'+process.env.SET_SUFFIX+'^ORDERBYDESCsys_created_on','sys_id,state',1))[0];if(r&&r.state==='loaded'){console.log(r.sys_id);await new Promise(s=>setTimeout(s,21000));process.exit(0);}await new Promise(s=>setTimeout(s,20000));}process.exit(1);})();" 2>/dev/null | tail -1) ;;
*) RS=$(python3 - <<PY
import json,os,time,urllib.request,base64,urllib.parse
l=open(os.environ['ENV_FILE']).read().split('\n'); host,user,pw=l[0],l[1],l[2]
H={'Authorization':'Basic '+base64.b64encode(f'{user}:{pw}'.encode()).decode(),'Accept':'application/json'}
q=urllib.parse.quote('nameLIKE'+os.environ['SET_SUFFIX']+'^ORDERBYDESCsys_created_on')
end=time.time()+1200
while time.time()<end:
    r=json.load(urllib.request.urlopen(urllib.request.Request(f'https://{host}.service-now.com/api/now/table/sys_remote_update_set?sysparm_fields=sys_id,state&sysparm_query='+q,headers=H),timeout=120))['result']
    if r and r[0]['state']=='loaded': print(r[0]['sys_id']); break
    time.sleep(20)
else: raise SystemExit('update set did not load')
PY
)
 ;;
esac
export RS_ID="$RS"; echo "remote update set $RS_ID"
node us_preview.cjs
for i in $(seq 1 40); do node us_accept.cjs > "$LOGS/accept_$i.log" 2>&1; grep -aq "problems left: 0" "$LOGS/accept_$i.log" && break; done   # the list shows 20 rows per page, accept until none are left
node us_commit.cjs
