#!/bin/sh
# Add the Neon Run SQL tool to the agent in the new studio. Fails when no tool row was created (the dialog is timing sensitive, the stage retries). Demo route (and run_complete.sh) only: the clab branch of run.sh skips the mcp block and uses stages mcp_clab / p_mcp_chain.sh; the REST proof at the end uses tools/instance.py, which instance.cjs (clab) does not have.
set -e   # without this only the last line decided PASS and a missing tool passed silently
cd "$DRV"
AGENT_NAME="${AGENT:-Forecast Variance QC}" node scope_pick.cjs
AGENT_NAME="${AGENT:-Forecast Variance QC}" node aiax_add.cjs | tee "$LOGS/aiax_add.raw"
grep -q "tool rows" "$LOGS/aiax_add.raw"
if grep -q "FETCH ERROR shown: true" "$LOGS/aiax_add.raw"; then exit 1; fi   # the dialog said "Unable to fetch tools": the server is stale, the tool saved without a selected MCP tool
case "$INSTANCE" in http*) ;; *) python3 "$LAB_RUN/tools/instance.py" tool-on-agent "${AGENT:-Forecast Variance QC}" "Get Details via Neon MCP";; esac   # REST proof that the tool row is on the agent, so a printed PASS is never trusted alone
