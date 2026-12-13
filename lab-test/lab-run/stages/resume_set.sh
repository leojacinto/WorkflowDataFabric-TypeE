#!/bin/sh
# Resume an imported and previewed update set (RS_ID): try the commit first (no problems left); only when Commit is not offered, accept the problems page by page and commit again.
cd "$DRV"
node us_commit.cjs > "$LOGS/commit_try1.log" 2>&1 && exit 0
for i in 1 2 3 4 5 6; do node us_accept.cjs > "$LOGS/accept_$i.log" 2>&1; grep -aq "problems left: 0" "$LOGS/accept_$i.log" && break; done
node us_commit.cjs
