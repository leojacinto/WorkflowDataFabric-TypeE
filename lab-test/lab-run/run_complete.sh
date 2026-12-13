#!/bin/sh
# Complete run, human style: every step is a Playwright script that does what a participant does in the UI, following the guide
# (the 3 Build Agent prompts, the Platform Configuration forms, the studio, the wizards). Scripted instance edits (REST, background
# scripts) from run.sh are NOT used here, except test hygiene (deleting the test event between runs) and read-only checks.
# NOT RUN YET. Usage: ./run_complete.sh   (CONTINUE=1 to go on after a failure, FROM=<stage> to resume)
# Logs: lab-run/logs/<RUN_TAG>/. Credentials: repo .env block for $INSTANCE -> lab-run/.instance.env.
. "$(dirname "$0")/env.sh"; . "$LAB_RUN/lib.sh"
INST="python3 $LAB_RUN/tools/instance.py"
NOTIFY="$REPO/scripts/notify.sh"
want() { [ -z "$FROM" ] && return 0; [ "$FROM" = "$1" ] && FROM=""; [ -z "$FROM" ]; }
echo "complete run $RUN_TAG on $INSTANCE, logs in $LOGS"

# 0. Fresh start (the Delete press is the only manual step).
if want delete_app; then
  if $INST app-exists >/dev/null 2>&1; then
    RETRIES=3 stage delete_prep sh -c "TAG=WGT SCRIPT_FILE=$LAB_RUN/bg/bg7.js node bg_script.cjs; TAG=ORPH SCRIPT_FILE=$LAB_RUN/bg/bg9.js node bg_script.cjs; TAG=ORPH3 SCRIPT_FILE=$LAB_RUN/bg/bg10.js node bg_script.cjs"
    "$NOTIFY" "Devin is waiting for you: press Delete on Forecast Variance" "Open the Forecast Variance application record on $INSTANCE and press Delete. The complete run continues by itself once the app is gone." >/dev/null 2>&1
    stage delete_app $INST wait-app-gone 120
  fi
fi
# 1. Install the package and the update set (what the facilitator deploys on a lab image).
want package_install && stage package_install sh -c "cd $PKG && npx @servicenow/sdk build && npx @servicenow/sdk install --source $PKG --auth $SDK_ALIAS"
want update_set && stage update_set sh "$LAB_RUN/stages/update_set.sh"
# 2. Platform Configuration steps of the guide, through the forms (the guide steps a participant does).
want platform && {
  RETRIES=3 stage plat_scope node scope_pick.cjs
  stage plat_erp_role sh -c "ROLE=sn_erp_integration.erp_admin node role_add.cjs"
  stage plat_erp_prop sh -c "PROP=sn_erp_integration.enableModelModification VALUE=true node prop_set.cjs"
  stage plat_mcp_prop sh -c "PROP=sn_ai_governance.approval_required_for_mcp_servers VALUE=false node prop_set.cjs"
  stage plat_xcc_email node xcc_email.cjs
}
# 3. ATF baseline right after install (must pass before any chapter).
want atf_baseline && { stage atf_baseline node atf_run.cjs; stage atf_baseline_report sh -c "python3 $LAB_RUN/tools/atf_report.py | grep -a Baseline | grep -aq PASS"; }
# 4. Integration Hub: the guide's three Build Agent prompts, the trigger open-and-Update step, then the event test.
want ih && {
  RETRIES=2 stage ih_prompts sh -c "START_AT=${IH_START:-ihub1} node ih_all.cjs"
  RETRIES=3 stage ih_scope node scope_pick.cjs
  RETRIES=3 stage ih_trigger node trigger_resave_qc.cjs
  $INST delete-events >/dev/null   # test hygiene
  stage ih_event node create_event_row.cjs
  stage ih_plan $INST wait-plan 25   # read-only check
}
# 5. Document Intelligence: parameters by hand, then the manual runtime path.
want di && { stage di_params node di_params.cjs; stage di_runtime node di_runtime.cjs; }
# 6. Zero Copy for ERP: clone the model through the UI.
want erp && stage erp_clone node erp_clone.cjs
# 7. Zero Copy for SQL: connection, refresh, table wizard (reference skipped as the guide says), agent test.
want zcc && { RETRIES=3 stage zcc_scope node scope_pick.cjs; stage zcc_conn node zcc_conn_set.cjs; stage zcc_refresh node zcc_refresh.cjs; stage zcc_wizard sh -c "SKIP_REF=1 INITIALS=QB node zcc_sql_wizard.cjs"; stage zcc_agent sh -c 'AGENT="Forecast Variance QC" node zcc_agent_test.cjs'; }
# 8. MCP: server in the studio settings, tool in the agent, the bullet typed in the instructions, then the event test.
want mcp && {
  RETRIES=3 stage mcp_scope node scope_pick.cjs
  stage mcp_server node mcp_server.cjs
  RETRIES=3 stage mcp_tool sh "$LAB_RUN/stages/mcp_tool.sh"
  stage mcp_bullet sh -c 'AGENT_NAME="Forecast Variance QC" node aiax_bullet.cjs'
  $INST delete-events >/dev/null   # test hygiene
  stage mcp_event node create_event_row.cjs
  stage mcp_plan $INST wait-plan 30   # read-only check
}
# 9. External Content Connector: elevate role in the same session, five wizard steps, crawls.
want xcc && stage xcc node xcc_full.cjs
# 10. ATF result for every chapter.
want atf_run && { stage atf_run node atf_run.cjs; stage atf_report sh -c "python3 $LAB_RUN/tools/atf_report.py || { node atf_run.cjs > /dev/null 2>\&1; python3 $LAB_RUN/tools/atf_report.py; }"; }
echo; cat "$LOGS/results.tsv"; cat "$LOGS/atf_report.log" 2>/dev/null
"$NOTIFY" "complete lab run $RUN_TAG finished" "$(cat "$LOGS/results.tsv" | tr '\n' ';')" >/dev/null 2>&1
