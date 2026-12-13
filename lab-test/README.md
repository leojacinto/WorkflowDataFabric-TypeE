# Lab test scripts (demo)

The scripts that run and test the demo lab, kept to the files `lab-run/run.sh` needs (an allow-list, see `ALLOWLIST.txt`). Probes, scratch files, logs and screenshots are not included.

- `lab-run/run.sh`: the lab run, one stage per exercise. `lab-run/lib.sh`, `env.sh`, `stages/`, `tools/`: helpers.
- `scripts/lab-driver/human/`: the browser steps (Playwright, headless) and the hand-over steps for the person running the lab.

Setup you provide, nothing here holds credentials:
- `.env` in `REPO_ROOT` with the instance URL, admin login and the Neon API key; `ENV_FILE` points the scripts at the block for the instance under test.
- `LAB_ROOT` (folder holding `update-set/`) and `REPO_ROOT` when you run from another folder.
- `scripts/notify.sh <subject> <body>`: any script that tells you a hand step is waiting. Set `NO_NOTIFY=1` to skip it.

Hand-over steps print the link and the values and wait; each one is proven by a REST read-back, not by the click.
