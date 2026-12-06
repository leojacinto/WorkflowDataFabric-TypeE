# AGENTS.md

Guidance for AI coding agents working in **WDF Lab**.

IN THIS WORKSPACE ALWAYS REMEMBER THAT LAB USERS HAVE NO PATIENCE FOR BULLSHIT AND EXCAVATION. REMEMBER THAT. EVERY ACTION IS ALWAYS: THIS IS FOR A HUMAN BEING WITH NO TOLERANCE FOR BULLSHIT.

BEFORE ANY LAB RUN OR LAB DEBUGGING: read `Forecast-Variance-Lab-Update-Set/lab-run/README.md` and the Known Fixes below, and run the lab only through `lab-run/run.sh`, and follow them step by step. Do not investigate a symptom before checking them. Check `OPEN_ITEMS.md` and the deviations files for the same symptom.

## Start Here

Use `AGENTS.md` as the canonical guidance file for coding agents such as Claude Code, Gemini CLI, Codex, Cascade, and other repository-aware assistants. Tool-specific files such as `CLAUDE.md` and `GEMINI.md` should point back here instead of duplicating project rules.

## Mandatory UI Edit Checklist

For any request that involves building or updating UI:

1. Invoke the `ui-discovery` skill first — before writing code or making a plan.
2. Evaluate reusable components and instance widgets together. If a candidate exists, use the best match and proceed without asking for confirmation.

Use the ServiceNow AIUX skills before changing app code:

- `ui-discovery` — see Mandatory UI Edit Checklist above
- `aiux:aiux-build` for pages, routes, layouts, widgets, server scripts, `AIUXElement` lifecycle/decorators/loaders/context patterns, and deploy pipeline work
- `accessibility:accessibility` for accessibility audits and fixes

The ServiceNow agent packs are declared in `package.json` dev dependencies, so they install with the project. A `postinstall` script copies the packs' skills from `node_modules/@servicenow/agent-pack-*` into `.claude/skills`, then symlinks `.claude/skills` into `.agents/skills` so any agent can read them — automatically on every `pnpm install`, no manual step, and it works for any agent rather than relying on a Claude-specific hook. Run `pnpm agent:skills` to force a re-copy (e.g. after editing a skill, or if you installed with `--ignore-scripts`).

## Known Fixes (read before debugging, never rediscover)

- ERP Clone says "You don't have permission to clone this model": the property `sn_erp_integration.enableModelModification` must be true (the update set carries it) and admin needs the role `sn_erp_integration.erp_admin` in a fresh session (assign it, log out and in). Details in `demoalectriallwfaa158399_deviations.md` lines 94 to 126 and `Forecast-Variance-Lab-Update-Set/scripts/README.md`.
- MCP tool dialog says "This MCP server has not been approved" or shows no tools: set `sn_ai_governance.approval_required_for_mcp_servers` to false (the update set carries it since 2026-12-06).
- Agent plan Execution Failed after saving an agent in the studio: the Integration Hub Build Agent prompt must ask for Script tools for the two search tools (Record Operation tools lose their inputs on save).
- Typing the MCP tool name and description in the new studio: use `page.getByRole('textbox', { name: /^Name/ }).first().fill(...)` and `getByRole('textbox', { name: /Description/ })`, the same way the agent name is filled (`aiax_edit.cjs`); never type into the `aia-input` web components by coordinates.
- MCP tool dialog says "Unable to fetch tools from this MCP server" after a redeploy: the old "Neon MCP Lab" server survives deleting the app and points at the deleted scope; delete that server record by exact sys_id (sn_mcp_server) and create it again in the new scope.
- Agent plan stalls "in progress" at the MCP tool: the MCP agent tool must be Autonomous (execution_mode autopilot), Supervised waits for a user confirmation forever.
- erp_clone.cjs must not delete its clone before the ATF run (CLEANUP=1 only).
- Build Agent ihub1 stalls with a long answer about removing the HTTP connection definition (install fails "invalid scope"): reply in that conversation "Do not change or remove the connection definition and do not touch the Fluent source. Continue with the instance records only, then run the subflow test" (`ba_reply.cjs`).
- Unassigning roles on an instance (even when Leo asks for it) can lock admin out: do every other change first, remove the roles last, keep the platform admin role, and never touch lef-nov-9290-0001 (the clab target) without Leo's explicit instruction for that exact action. On 2026-11-23 removing the sn_aia roles from admin on lef-nov-9871-0001 locked admin out of that instance.
- lab.service-now.com instances answer 401 to basic-auth REST and repeated 401s probably lock the admin account (both lef-nov-9871 and 9290 locked on 2026-11-23). Use browser-session REST only (human.cjs does this now), keep calls few, and do nothing destructive on them without Leo asking for that exact action.
- Build Agent does not work on clab (lab.service-now.com) instances, Leo said so repeatedly: on clab never start Build Agent prompts, use the guide's manual route for Integration Hub.
- Build Agent prompts (Integration Hub ihub1, ihub2, ihub3) are handed to Leo: Playwright failed on Build Agent 8 times (froze, cut-off waits, missed approvals). `lab-run/run.sh` stage ih_build runs `ih_handoff.cjs`, which copies each prompt to the clipboard, emails Leo and waits until the objects exist by REST. `IH_AUTO=1` restores the scripted `ih_all.cjs`. The same hand-over applies to the DocIntel flow activation (`di_flows`), the MCP instruction bullet (`mcp_bullet`) and the MCP test (`mcp_test`) through `human_handoff.cjs`, with `DI_AUTO=1` and `MCP_AUTO=1` as the scripted fallbacks (see `lab-run/README.md`).
- Leo's rule (2026-11-27): do instance work by REST when it makes sense and use Playwright only to validate the user experience; wait for his go-signal before building, installing or rerunning.
- Leo's rule: no announcing and no pausing, when a next step is known run it immediately and report only the result.
- Clab (lab.service-now.com) instances: do not use ATF, judge each chapter by its Playwright stage result; ATF needs Build Agent, SDK install and the data fabric engine, which clab lacks.
- The lab is for users with no technical background. When a scripted step fails, find the root cause once and add a human step to the guide or the run (for example a pause that emails Leo). Do not dig into internals, do not create workarounds that a user would never do, and do not open a visible browser on Leo's screen more than once without asking (it interrupts his work). Workflow Studio only renders in a visible browser, so its steps are human steps on clab.
- Never run pkill on browser names (Chrome): it closes Leo's own browser windows. Stop only the node process I started, by its PID.
- Before writing any file, check that the name is free (`test -e`, or `set -o noclobber`). Clab scripts get a clab_ or t_/p_ prefix and live under the clab folders; never reuse a demo filename (bg11.js, the demo MCP bullet script, was overwritten this way and is lost).
- Delete application fails with "deletedMetadata is null" or "null": delete the sys_aix_widget rows and orphan sys_metadata rows first (`demoalectriallwfaa167829_deviations.md`).
- Zero Copy SQL "Reference key" empty: the ERP target table must exist (S4D configured, ERP remote table); see `OPEN_ITEMS.md`.

## When Blocked

When you hit a ServiceNow problem you cannot solve in a few steps, ask Build Agent in ServiceNow Studio on that instance (scripts in `Forecast-Variance-Lab-Update-Set/scripts/lab-driver/human/mcp_ba.cjs` and `ba_read.cjs`) before spending more time. Deleting the Forecast Variance app failed until Build Agent found that the 16 `sys_aix_widget` guide page records had to be removed first (see `demoalectriallwfaa167829_deviations.md`).

## When Waiting On Leo

When you are blocked on an action only Leo can do, run `scripts/notify-leo.sh "<short subject>" "<what you are waiting for>"` first. It emails Leo through the running Microsoft Outlook (tested 2026-11-22).

## Project Rules

- Components extend `AIUXElement` from `@servicenow/aiux/aiux-components-core`, never `LitElement`
- Guard browser globals with `isServer` from `lit`
- Use Tailwind + DaisyUI for styling; no `--now-*` CSS tokens
- Keep `aiux.json#basename` and `package.json#aiux.basename` aligned
- Prefer `pnpm build` before deploy

## Commands

```bash
pnpm dev
pnpm build
pnpm lint
pnpm deploy
```
