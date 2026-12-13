#!/bin/sh
# Shared setup. Source this file. Builds lab-run/.instance.env (host, user, password; mode 600) from the repo .env block whose first line is $INSTANCE.
LAB_RUN="$(cd "$(dirname "$0")" && pwd)"
PKG="$(cd "$LAB_RUN/.." && pwd)"
DRV="$PKG/scripts/lab-driver/human"
REPO="$(cd "$PKG/.." && pwd)"
INSTANCE="${INSTANCE:-demoalectriallwfaa167829}"
SDK_ALIAS="${SDK_ALIAS:-au167829}"
RUN_TAG="${RUN_TAG:-$(date +%Y%m%d-%H%M%S)}"
LOGS="$LAB_RUN/logs/$RUN_TAG"; mkdir -p "$LOGS"
case "$INSTANCE" in http*) ENV_FILE="$LAB_RUN/.instance.env";; *) ENV_FILE="$LAB_RUN/.instance.$INSTANCE.env";; esac
if [ ! -s "$ENV_FILE" ] || ! head -1 "$ENV_FILE" | grep -qx "$INSTANCE"; then
  awk -v inst="$INSTANCE" 'BEGIN{n=0} $0==inst{f=1} f&&n<3{print; n++} n==3{exit}' "$REPO/.env" > "$ENV_FILE"
  chmod 600 "$ENV_FILE"
fi
[ "$(wc -l < "$ENV_FILE")" -eq 3 ] || { echo "cannot build $ENV_FILE for $INSTANCE from $REPO/.env"; exit 2; }
export ENV_FILE LAB_RUN PKG DRV REPO INSTANCE SDK_ALIAS RUN_TAG LOGS
