#!/bin/sh
# stage <name> <command...>: runs the command in the drivers folder, logs to $LOGS/<name>.log, records PASS or FAIL in $LOGS/results.tsv.
# A stage fails when the command exits non-zero or its log contains a line with FAILED or ERROR: at top level. Retries: RETRIES (default 1).
stage() {
  name="$1"; shift; tries="${RETRIES:-1}"; unset RETRIES; n=1
  while :; do
    echo "[$(date +%H:%M:%S)] >>> $name (try $n of $tries)"
    [ -n "$CLAB_SRC" ] && BASE_URL="${INSTANCE%/}" node "$PKG/scripts/lab-driver/clab/wake_instance.cjs" > /dev/null 2>&1
    ( cd "$DRV" && mkdir -p "$LOGS/shots/$name" && SHOTS_DIR="$LOGS/shots/$name" "$@" ) > "$LOGS/$name.log" 2>&1; rc=$?
    if [ $rc -eq 0 ] && ! grep -aq "FAILED\|^[0-9:]* ERROR" "$LOGS/$name.log"; then
      printf '%s\tPASS\t%s\n' "$name" "$(date +%H:%M:%S)" >> "$LOGS/results.tsv"; echo "[$(date +%H:%M:%S)] <<< $name PASS"; return 0
    fi
    cp "$LOGS/$name.log" "$LOGS/$name.try$n.log" 2>/dev/null; [ -d "$LOGS/shots/$name" ] && cp -R "$LOGS/shots/$name" "$LOGS/shots/$name.try$n" 2>/dev/null; [ $n -ge $tries ] && break; n=$((n+1)); sleep 20
  done
  printf '%s\tFAIL\t%s\n' "$name" "$(date +%H:%M:%S)" >> "$LOGS/results.tsv"; echo "[$(date +%H:%M:%S)] <<< $name FAIL (see $LOGS/$name.log)"
  [ -n "$CONTINUE" ] && return 0
  "$PKG/../scripts/notify.sh" "lab run stopped at $name" "Stage $name failed. Log: $LOGS/$name.log" >/dev/null 2>&1
  exit 1
}
