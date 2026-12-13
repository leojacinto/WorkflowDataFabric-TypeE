#!/bin/sh
# One reproducible run of the whole Forecast Variance lab on $INSTANCE, ending with the ATF result.
# Usage: ./run.sh            (stops at the first failed stage, emails the operator)
#        CONTINUE=1 ./run.sh (runs every stage and reports at the end)
#        FROM=<stage> ./run.sh (resume at a stage name from the list below)
# Logs and results.tsv: lab-run/logs/<RUN_TAG>/. No /tmp use. Credentials: repo .env block for $INSTANCE -> lab-run/.instance.env (mode 600).
. "$(dirname "$0")/env.sh"; . "$LAB_RUN/lib.sh"
case "$INSTANCE" in http*) INST="node $LAB_RUN/tools/instance.cjs"; ATFREP="node $LAB_RUN/tools/atf_report.cjs";; *) INST="python3 $LAB_RUN/tools/instance.py"; ATFREP="python3 $LAB_RUN/tools/atf_report.py";; esac
NOTIFY="$REPO/scripts/notify.sh"
want() { case " $SKIP_STAGES " in *" $1 "*) return 1;; esac; [ -z "$FROM" ] && return 0; [ "$FROM" = "$1" ] && FROM=""; [ -z "$FROM" ]; }
echo "run $RUN_TAG on $INSTANCE, logs in $LOGS"

# 0. Fresh start: the app must be gone. The Delete click cannot be scripted, so the operator presses it after the cleanup below.
if want delete_app; then
  if $INST app-exists >/dev/null 2>&1; then
    RETRIES=3 stage delete_prep sh -c "TAG=WGT SCRIPT_FILE=$LAB_RUN/bg/bg7.js node bg_script.cjs; TAG=ORPH SCRIPT_FILE=$LAB_RUN/bg/bg9.js node bg_script.cjs; TAG=ORPH3 SCRIPT_FILE=$LAB_RUN/bg/bg10.js node bg_script.cjs"
    "$NOTIFY" "Devin is waiting for you: press Delete on Forecast Variance" "Open the Forecast Variance application record on $INSTANCE and press Delete. The blocking records are removed. The lab run continues by itself once the app is gone." >/dev/null 2>&1
    stage delete_app $INST wait-app-gone 120
  fi
fi
# 1. Package from this folder only (never the main repo).
case "$INSTANCE" in http*) DRV="$PKG/scripts/lab-driver/clab"; export DRV; export ERP_SRC="DP: Cost Center"; export AGENT="Forecast Variance"; export ATF_SUITE="Forecast Variance Lab Verification (clab)"; export ATF_SUITE_ID=0cccbe461c2409d4b4c38761b27148f2; export INCLUDE_DI=1; export CLAB_SRC="$REPO/Forecast-Variance-Clab/dist-metadata/app/update"; SKIP_STAGES="$SKIP_STAGES package_install update_set xcc zcc ih_build ih_scope ih_trigger ih_event mcp atf_baseline atf_run"; export SKIP_TESTS="XCC,Zero Copy SQL,Integration Hub";; esac
want package_install && stage package_install sh -c "cd $PKG && npx @servicenow/sdk build && npx @servicenow/sdk install --source $PKG --auth $SDK_ALIAS"
# 2. Instance preparation that a lab image already has (documented shortcuts, see README).
want prep && { stage prep_erp_property $INST set-prop sn_erp_integration.enableModelModification true; stage prep_mcp_approval $INST set-prop sn_ai_governance.approval_required_for_mcp_servers false; stage prep_atf_runner $INST set-prop sn_atf.runner.enabled true; }
# 3. Update set.
[ -n "$CLAB_SRC" ] && want pkg_clab && { stage pkg_install_clab sh -c "cd $REPO/Forecast-Variance-Clab && npx @servicenow/sdk install --auth clab9290 --demoData false"; stage clab_extras sh "$LAB_RUN/stages/clab_extras.sh"; }   # clab: package install (activates the DocIntel flows) plus the small extras update set
want update_set && stage update_set sh "$LAB_RUN/stages/update_set.sh"
[ -n "$INCLUDE_DI" ] && want di_flows && { if [ -n "$DI_AUTO" ]; then stage di_flows node di_activate.cjs; else stage di_flows node human_handoff.cjs di; fi; }   # clab: DocIntel flows come from the XML as drafts
# 4. ATF suite ships in the update set (selected_atf, exported by tools/export_atf.py). Baseline must pass now, before the chapters.
want atf_baseline && { stage atf_baseline node atf_run.cjs; case "$INSTANCE" in http*) ;; *) stage atf_baseline_report sh -c "$ATFREP | grep -a Baseline | grep -aq PASS";; esac; }
# 5. Integration Hub (three Build Agent prompts), trigger relink, first event.
want ih_build && stage ih_build node ih_handoff.cjs   # the operator pastes the Build Agent prompts, read from the guide prompts (Playwright failed 8 times on Build Agent); IH_AUTO=1 restores the scripted version
want ih_event && { RETRIES=3 stage ih_scope node scope_pick.cjs; RETRIES=3 stage ih_trigger node trigger_resave_qc.cjs; $INST delete-events >/dev/null; stage ih_event node create_event_row.cjs; stage ih_plan $INST wait-plan 25; }
# 6. Document Intelligence.
[ -n "$CLAB_SRC" ] && want ih_clab && { stage clean_leftovers node t_clean_leftovers.cjs; stage ih_connection node p_ih_connection.cjs; RETRIES=3 stage ih_scope_clab node scope_pick.cjs; stage ih_agent_walk node p_ih_walk.cjs; stage ih_strategy_clab node t_mcp_strategy.cjs; stage ih_trigger_clab node t_check_trigger.cjs; stage ih_event_clab node t_ih_event_rest.cjs; }   # clab: manual route first, the trigger it creates is what starts the agent for Document Intelligence and MCP
want di && { stage di_params node di_params.cjs; stage di_runtime node di_runtime.cjs; }
# 7. ERP clone (keeps the clone, the ATF test reads it).
want erp && { stage plat_erp_role sh -c "ROLE=sn_erp_integration.erp_admin node role_add.cjs"; stage erp_clone node erp_clone.cjs; }
# 8. Zero Copy SQL (Postgres), scope first, reference step skipped as in the guide.
[ -n "$CLAB_SRC" ] && want mcp_clab && { RETRIES=3 stage mcp_scope_clab node scope_pick.cjs; stage mcp_clab sh "$DRV/p_mcp_chain.sh"; }
want zcc && { RETRIES=3 stage zcc_scope node scope_pick.cjs; stage zcc_conn node zcc_conn_set.cjs; stage zcc_refresh node zcc_refresh.cjs; stage zcc_wizard sh -c "SKIP_REF=1 INITIALS=QB node zcc_sql_wizard.cjs"; stage zcc_agent sh -c 'AGENT="${AGENT:-Forecast Variance QC}" node zcc_agent_test.cjs'; }
# 9. MCP: server, tool (retries), instruction bullet, event, plan.
want mcp && { RETRIES=3 stage mcp_scope node scope_pick.cjs; for SID in $($INST server-id "Neon MCP Lab"); do stage mcp_server_clean sh -c "SERVER_ID=$SID node mcp_server_delete2.cjs"; done; stage mcp_server node mcp_server.cjs; RETRIES=3 stage mcp_tool sh "$LAB_RUN/stages/mcp_tool.sh"; if [ -n "$MCP_AUTO" ]; then RETRIES=2 stage mcp_bullet node mcp_bullet.cjs; stage mcp_strategy node mcp_strategy.cjs; RETRIES=2 stage mcp_test sh -c 'AGENT_NAME="${AGENT:-Forecast Variance QC}" node aiax_test.cjs'; else stage mcp_bullet node human_handoff.cjs mcp_bullet; stage mcp_strategy node mcp_strategy.cjs; stage mcp_test sh -c 'AGENT_NAME="${AGENT:-Forecast Variance QC}" node human_handoff.cjs mcp_test'; fi; }
# 10. XCC.
want xcc && { stage xcc_email node xcc_email.cjs; stage xcc_role sh -c "ROLE=ais_high_security_admin node role_add.cjs"; stage xcc node xcc_full.cjs; }
# 11. ATF result: every chapter test must pass.
want atf_run && { stage atf_run node atf_run.cjs; stage atf_report sh -c "$ATFREP || { node atf_run.cjs > /dev/null 2>\&1; $ATFREP; }"; }
echo; cat "$LOGS/results.tsv"; cat "$LOGS/atf_report.log" 2>/dev/null
"$NOTIFY" "lab run $RUN_TAG finished" "$(cat "$LOGS/results.tsv" | tr '\n' ';')" >/dev/null 2>&1
