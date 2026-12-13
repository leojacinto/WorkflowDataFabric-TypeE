#!/bin/sh
# Clab extras after the package install: Otto, sn_aia and ERP roles, S4D, public page and ERP property, as a small update set; then the MCP approval property.
cd "$PKG" && ONLY_DIRS=selected_clab,selected_erproles SET_SUFFIX="X$RUN_TAG" python3 scripts/make_update_set.py || exit 1
cd "$DRV" && SET_SUFFIX="X$RUN_TAG" RS_ID=x node us_import.cjs || exit 1
RS=$(node -e "
const H=require('./human_clab.cjs');(async()=>{for(let i=0;i<30;i++){const r=(await H.rows('sys_remote_update_set','nameLIKEX'+process.env.RUN_TAG+'^ORDERBYDESCsys_created_on','sys_id,state',1))[0];if(r&&r.state==='loaded'){console.log('RSID:'+r.sys_id);await new Promise(s=>setTimeout(s,21000));process.exit(0);}await new Promise(s=>setTimeout(s,20000));}process.exit(1);})();" 2>/dev/null | grep -a "RSID:" | tail -1 | sed 's/RSID://')
[ -z "$RS" ] && exit 1
export RS_ID="$RS"; node us_preview.cjs || exit 1
sh "$LAB_RUN/stages/resume_set.sh" || exit 1
node "$LAB_RUN/tools/instance.cjs" set-prop sn_ai_governance.approval_required_for_mcp_servers false
