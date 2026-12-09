---
name: ship
description: Close a built, verified and reviewed phase - check every gate on the head commit, write the "To try" steps for the owner, mark the PR ready and hand it to the owner to merge. After the merge, records it and moves the plan forward. Use when the user runs /flow:ship, after the review loop ends clean, or when a plan's next step says "ship". At the basic level it never merges.
---

# Ship

The last step of the workflow: align → slice → build → verify → review →
**ship**. It decides nothing new. It checks that every earlier step
really passed on the commit about to merge, and leaves the owner a PR he
can merge in a minute.

## 0. Read

1. `AGENTS.md`: the `## Workflow Adapter` (level, merge rule, commands,
   board, evidence folder).
2. The plan: the phase, its criteria, the `**Merge:**` line, the Phase
   Log entries of build, verify and review for this phase.
3. The PR for the branch (`gh pr view`), its checks and its head commit.

## 1. Check the gates, on the head commit

Each gate cites its evidence. A gate that is not met stops the step: say
which, and what the next step is (build, verify or review again).

- **Tests:** the full suite, run now on the head. Lint and typecheck as
  the adapter names them.
- **Verify:** a report in the evidence folder with verdict PASS for this
  phase, and no code commit after the commit it tested. A change after
  it (a review fix) means verify runs again first.
- **Review:** the triage log has this branch's last round, ending with no
  Must-fix open.
- **Docs:** the adapter's docs check passes, and every line the diff made
  false in `AGENTS.md` or the living docs is fixed.
- **CI:** every check on the PR's head commit has finished green. With
  no CI in the repository, say so; the local runs above stand in.
- **Nothing parked:** no unanswered parked question for this phase, and
  no BLOCKED criterion without the owner's written yes in the plan.

## 2. Write what the owner needs

In one commit on the branch (`docs(plans): <plan> phase N ready to ship`):

- **A "To try" entry on the board:** the plan, the phase, and numbered
  steps a person follows in the real app to see what changed, taken from
  the phase's demo line and the plan's Owner checks.
- **The plan:** a Phase Log line (date, gates passed with their evidence,
  "ships as PR #N"). If this was the plan's last phase, set the status
  line to `✅ Done (<date>)`, `git mv` the plan into the `done/` folder
  keeping its filename, and move its board row to Done. Otherwise the
  status line and board row name the next phase: "Phase N shipped;
  next: build Phase N+1".

Push, then mark the PR ready (`gh pr ready`). Rewrite its description:
what the user gets, the criteria with their verify results, the report
path, the triage summary, and the "To try" steps.

## 3. The merge

Follow the adapter's merge rule and the plan's `**Merge:**` line.

- **The owner merges** (the basic level, and any piece in a fragile
  area): do not merge. Final message: the PR link, the gates with their
  evidence in one line each, the "To try" steps, and "Waiting on you:
  merge PR #N". The piece is not parked; `/flow:resume` lists it under
  PRs waiting.
- **The adapter and the plan both grant the agent the merge:** that is
  the autonomous level. This version of the skill does not merge. Leave
  the PR ready and say so.

## 4. After the owner merges

When a later chat (usually `/flow:resume`) finds the PR merged, nothing
more is owed for the phase: its log line and board row were written
before the merge. If the PR was closed without merging, add a dated Phase
Log line with the reason the owner gave, and set the status line and
board row back to the step he names.

## Rules

- Never merge, never push to the base branch, never force-push.
- A gate without evidence is not met. "It passed earlier" is not
  evidence for the head commit.
- Never mark a PR ready with a red or missing gate to "let CI decide".
