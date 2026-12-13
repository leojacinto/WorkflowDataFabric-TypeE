# Lab test scripts: allow-listed copy in `lab-test/`

`lab-test/` holds only the scripts `lab-run/run.sh` needs (list in `lab-test/ALLOWLIST.txt`), with local paths and names removed. The rest of the author's folder stays local, as described below.

The full set of scripts that build, install, import and test the lab is not in this repository.

They live in the folder `Forecast-Variance-Lab-Update-Set/` next to this repository on the author's machine, which `.gitignore` excludes.

Why they are not uploaded:
- The scripts name the author's own ServiceNow instances and read credentials from local, untracked `.env` files.
- The folder also holds test logs, run screenshots and scratch files, several GB in total.
- The update sets are published as release assets, not as files in git.

What is in the folder:
- `lab-run/README.md`: how to run and how to test properly.
- `lab-run/run.sh` and `lab-run/stages/`: the lab run, one stage per exercise.
- `lab-run/tools/`: REST update set import, ATF report and instance helpers.
- `scripts/lab-driver/human/`: the browser steps and the hand-over steps for the person running the lab.
- `update-set/`: the update sets built for the release.

To use the scripts on another machine, ask the author for the folder.
