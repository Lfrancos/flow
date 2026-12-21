---
name: ship
description: Close a built, verified, reviewed and tested phase and merge it - check every gate on the head commit, make the docs true, put together the before-and-after evidence, mark the PR ready, merge when nothing real stands in the way and the go-ahead exists (the plan grants it, or the owner says "merge"), then check that production is healthy and undo its own merge if it is not. Use when the user runs /ship, says "merge", "merge it", "publish it" or "ship it", "haz el merge", "publícalo", after the tester passes (or the review loop ends clean, with no tester), or when a plan's next step says "ship".
---

# Ship

The last step of the workflow: align → slice → build → verify → review →
tester → **ship**. Claude merges. The owner is not asked to judge code he
cannot judge: Claude checked it, and says so with evidence. The owner is
asked only where his answer changes something.

## What stops a merge, and what does not

Three things, and nothing else:

1. **A gate is red** (sections 1 and 4). That is Claude's to fix, not
   the owner's to approve. Send the piece back to the step that fixes
   it.
2. **Something only the owner can do or see is still open** for this
   piece: an owner step (a key to add, an action in an account), an
   unanswered parked question, a "Before it goes live" check the plan
   names, or a sensitive area whose merge the adapter reserves for him
   (his go, in writing, is the thing that is open). Say in plain words
   what it is, why Claude cannot do it for him, and exactly what he
   does. When he says it is done, go on.
   A change to the real database's structure (a new table, column or
   index that a migration or a schema push must apply on production) is
   not a command for the owner to run: when the adapter names a
   production approval gate, tell the owner in plain words what it adds
   and why (one notification; the PR stays open meanwhile, not parked),
   and start it for the PR's branch once he approves (his tap in GitHub
   where the gate has required reviewers, otherwise his written "go",
   quoted in the run). Go on once the run has passed, after reading its
   log for the database it named and what it changed, and tell the owner
   both in one line. One go may cover both the push and the merge when
   he says so. A failed run leaves the PR open, with the reason in its
   body. Without a gate, say once that `/prepare` can set one up so this
   never needs his computer again.
   When two open pull requests each add an entry at the bottom of an
   append-only log (decisions, triage) and one merges first, merging
   the base into the other conflicts there: keep both entries, the
   lower-numbered one first, and change neither.
3. **No go-ahead yet.** The go-ahead is the plan's `**Merge:**` line
   granting it, or the owner saying "merge" (in any words) in the chat.

The owner saying "merge" always settles 3. It never settles 1, and it
settles 2 only when it is the thing that was open (his go for a reserved
area): answer with what is still open in one or two plain sentences and
what you are doing about it, never with a bare refusal. A sensitive area
was already asked about in the plan's interview; do not ask again here.

## 0. Read

1. `AGENTS.md`: the `## Workflow Adapter` (merging, sensitive areas and
   their tiers, what a merge does here, the production check, undo after
   a broken merge, CI, automated review, previews, commands, board,
   evidence folder, how to talk to the owner).
2. The plan: the phase, its criteria and `Size:`, the `**Merge:**` line,
   "Before it goes live", Open questions, and the Phase Log entries of
   build, verify, review and the tester for this phase.
3. The branch and its PR: `git log <base>..HEAD`, `git diff
   <base>...HEAD --stat`, a clean tree, the PR (`gh pr view`), its checks
   and its head commit. The base is the base branch, or the branch this
   one is stacked on (then that one ships first).

## 1. Check the gates, on the head commit

Each gate is a file or a command, never a memory of the session. A red
gate sends the piece back to the step that fixes it (build, verify, the
review loop or the tester); in a chat, say so in one plain sentence and
do it, without asking.

| Gate | Passes when |
|---|---|
| Tests | the full suite, run now on the head, is green; lint and typecheck as the adapter names them |
| Docs | the adapter's docs check passes |
| Verify | the newest verify report for this phase says PASS. With a tester, the only code commits after it are the review loop's fix rounds, which the triage log names. With no tester, no code commit comes after it. A phase sized `small` has no verify report and needs none |
| Review | the triage log has this branch's rounds, with no Must-fix left open |
| Tester | where the adapter names one: the newest tester report for this phase says PASS, on the final code commit |
| Open questions | none unanswered in the plan that this phase depends on (an entry marked *Answered* is closed) |

A BLOCKED report counts as not passed unless the plan's Phase Log quotes
the owner's written yes for it; without that yes, or with an open
question this phase depends on, call the `park` skill and stop.

## 2. Make the docs true, and put the evidence together

Read the diff and fix only what it made false:

- `AGENTS.md` and the area's living doc: one-line, surgical edits. If
  the area has no living doc and the diff adds behaviour a later agent
  needs to know, say so in the PR as a follow-up; do not write a whole
  file here.
- The decision log: one entry at the bottom if the piece made a durable
  decision that is not there yet.
- The plan's **Owner checks** for this phase: what the owner looks at
  after the merge, and how, in two or three lines.

Then the evidence. The owner should see that it works without reading
code.

- **Pictures:** for every criterion a person can see, the "before"
  picture build saved and the "after" picture verify or the tester
  saved, side by side, from the phase's evidence folder. If one is
  missing and a safe place to run the app exists, take it now.
- **User-facing task:** beside the pictures, say what the person can
  accomplish now, the observed before and after path or effort, and
  what remains untested. Distinguish guided checks, independent agent
  attempts and human evidence. Never infer ease of use from a screenshot.

- **What changed that cannot be photographed:** one plain sentence each
  ("the monthly report now adds up hours past midnight correctly; I
  checked it with three cases").
- **What I checked:** tests run and passed (the count), each criterion
  with its result, the review rounds and what they fixed. Short.

## 3. Write it down and mark the PR ready

If `build` opened no PR, open it now; before its first push, carry any
passing production check no plan has logged (step 6d). Then one commit
on the branch, `docs(plans): <plan> phase N ships as PR #N`:

- **A "To try" entry on the board:** the plan, the phase, the PR, and
  numbered steps a person follows in the real app without working
  anything out (where to go, what to click, what he should see), taken
  from the phase's demo line and the Owner checks. Flag it "worth your
  eyes" when Claude could not check something itself, or when a person
  judges the change better than a test.
- **The plan:** a dated Phase Log line (the gates passed with their
  evidence, "Phase N ships as PR #N"). The status line and board row
  written as they should read once the PR is merged ("Phase N shipped
  (PR #N); next: build Phase N+1", keeping any "Phase K parked on
  <owner>" note), never "waiting for <owner>", which would reach the
  base branch with the merge. If this was the plan's last phase, set the
  status line to `✅ Done (<date>)`, `git mv` the plan into the `done/`
  folder keeping its filename, and move its board row to Done. The line
  is true before the merge, and the squash merge puts it on the base,
  so no follow-up PR is ever needed to log a merge.
- **Queued plans the diff touches** (3a, below).

Run the docs check, push, then mark the PR ready (`gh pr ready`).
From here on every push to the PR runs CI again, which costs minutes
where the adapter's "Paid runs" line says so: commit the docs, triage
and description fixes that come later, then push them together, once,
not commit by commit. A push while a run is still going cancels it and
pays for both: wait for CI and the automated review to finish, then
answer everything they found in one push.
Rewrite its description, following the repository's PR template if it
has one: what the user gets, the before and after pictures (as image
links to the files at the head commit), the criteria with their results,
the report paths, the triage summary, the "To try" steps, the queued
plans touched, the merge order for a stacked PR, and whether this PR can
merge without the owner and why (the plan's `**Merge:**` line, the
sensitive-area check). In a cloud session, subscribe to the PR's activity
so CI results and review comments come back here.

Never add the adapter's preview marker to ship's own commits: the
reports already name the preview the evidence came from. Check that
claim: the commit the tester (or verify) report names and the head
differ in no file outside the docs folders (`git diff --name-only
<report commit> HEAD`); a code difference sends the piece back to the
tester (or verify).

### 3a. Queued plans the diff touches

A plan waiting in the queue goes stale when another piece changes the
code it describes. The diff is final by this commit, so check it here:

1. List what the diff changes: `git diff <base>...HEAD --stat` for the
   files, and the exported functions, components, routes, models and
   fields it adds, changes or removes.
2. For every other plan in the board's Now queue, grep its newest copy
   for each changed path, file name and symbol, and read every hit. A
   plan is touched when the diff changes a fact it states (a path, how
   the code behaves today, a criterion that now passes) or code one of
   its phases will change.
3. A touched plan whose newest copy is on the base branch gets one Phase
   Log line in this commit: `**<date>, touched by PR #N (<this plan>
   phase K).** <what changed for this plan, and what its next phase
   must take into account>.` A Current State line the diff made false
   is fixed too, marked with the date.
4. A touched plan whose newest copy is on another branch in flight is
   not edited here, because two branches writing the same Phase Log
   conflict. Name it in the PR body under "Queued plans touched", with
   what changed for it. The `drive` skill's re-read before that plan's
   next step reads the PR body and records it, or parks the plan.
5. A change that affects something the owner decided in a touched plan
   on the base branch (a criterion that was the point of its next phase
   now passes, a page or flow it names is gone, a behaviour he chose now
   works differently) parks that plan: the `park` skill's step 1 writes
   it in this commit, and its step 3 sends the notification or hands its
   line up. Skip `park`'s steps 2 and 4: this commit saves it, and this
   piece still ships.
6. Nothing touched: one line in the PR body, `Queued plans touched:
   none`, with the reason (the paths and symbols checked and the plans
   read).

## 4. Watch CI and the automated review

Wait for every check on the final commit, the hosting's preview check
included. A red check is fixed on the branch (the smallest change, a
test first if it is a bug), then the gates of section 1 are re-checked
for what changed. With no CI in the repository, the local runs of
section 1 stand in; say so.

Where CI and the automated review skip draft PRs (the adapter's "CI"
and "Automated review" lines), both start when section 3 marks the PR
ready. Check that both started: the checks list a run of each that is
not `skipped`, started after the PR was marked ready. GitHub starts
neither while the PR conflicts with its base, and a push that resolves
the conflict may start CI but not the review. When one is missing,
resolve any conflict, then turn the PR back into a draft and mark it
ready again (`gh pr ready <PR> --undo`, then `gh pr ready <PR>`).

An automated review that runs once per PR: wait for its comment and
triage it once, with the review loop's classes, logged in the same
triage log. Fix its Must-fix and Should-fix items test first, and push
all the fixes and the log entry in one push. A push
after it gets no new pass, so do not wait for one. Do not wait for it on
a PR the adapter says it skips.

## 5. Merge

Go through "What stops a merge" in order. Every condition must hold on
the final commit:

- every gate in section 1 passes;
- every check is green. For CI that means a finished run with the
  conclusion `success` (the adapter names the check). A `skipped` run is
  what a draft leaves behind and proves nothing, and for a few seconds
  after the PR is marked ready it is the only run listed. A preview
  check the hosting skipped because the commit did not ask for a
  preview counts as passing when CI's build passed on it, or on the last
  commit that changed code;
- a stacked base has already merged;
- the production approval gate's run passed, when the piece changes the
  real database's structure.

Then:

- **Something of the owner's is open:** do not merge. Tell him what, in
  plain words, with the evidence of section 2, and end with the one
  thing he does. A PR waiting only for him is not parked; `/resume`
  lists it under PRs waiting. Result: WAITING.
- **The go-ahead exists** (the plan grants it, or he already said
  "merge"): merge.
- **No go-ahead, and the owner is in the chat:** show the evidence of
  section 2 and ask one question in plain words, for example "Everything
  passed and here is how it looks. Shall I publish it?", with what
  publishing does here (the adapter's "what a merge does" line). On a
  yes, merge.
- **No go-ahead, and nobody is in the chat** (a drive run): leave the PR
  ready. Result: WAITING.

To merge: squash-merge the PR (one commit per piece on the base), with
the PR title as the commit subject and `Merged-by: agent` as the last
line of the commit message: that line is how later steps find Claude's
own merges (section 6). Delete the branch unless the repository does it
on merge. A merge the owner asked for in words quotes his words in the
commit body. Never merge with a red or pending check, never force
anything, never push to the base branch directly. The merged branch is
finished: never commit to it again. Then run section 6 at once.

## 6. After the merge: the production check

**First, the base's own CI run**, where the project has CI. Read the
run the merge commit started on the base branch. When the base did not
move after the PR's last run, the job skips its steps ("PR #N passed CI
on exactly this code") and is green in seconds. When another PR merged
in between, it runs everything on the two together. Wait for it. A red
run means the base is broken by the mix of both changes: fix it now, in
a new PR that goes ahead of every other piece, and tell the owner in
one line which two PRs collided. Do not start or merge anything else on
a red base.

Only for a merge this step made (the `Merged-by: agent` line). A merge
the owner made himself gets no check and no undo from Claude. With no
production check in the adapter, say that the change is merged and how
to try it, and stop.

### 6a. Run the check

Reading only:

1. **The deployment** of the merge commit, as the adapter names it.
   Wait until it is ready (check every two or three minutes). Failed,
   canceled, or not ready 20 minutes after the merge fails the check. A
   later run (6d) asks whether the deployment ever became ready, not its
   state now: a newer deployment or a rollback may have replaced it.
2. **The site answers.** Any URL the adapter names answers as it did
   before the merge.
3. **The errors**, where the hosting reports runtime errors. Once the
   deployment is ready and at least 15 minutes have passed since the
   merge, read them twice: from one hour before the merge to the merge,
   and from the merge to now. Write both times as ISO dates in UTC, so a
   later run of the same check reads the same "before" window.
4. **The verdict.** The check fails when the deployment failed, a URL
   stopped answering, or the "after" window has an error group the
   "before" window lacks and whose first-seen time is after the merge (a
   new error). It also fails when a group from before shows at least
   five times in the "after" window and at more than three times its
   rate before. A rate is the group's count divided by its window's
   length in minutes (60 for "before"; the minutes from the merge to the
   end of "after"). Anything else passes, including errors that were
   already there: name them in the line so the owner sees them, without
   failing the check.

**On Vercel**, through the Vercel tools and the team and project ids in
the adapter: `list_deployments` with `target: production` and the merge
commit's SHA, until its state is `READY` (`ERROR` or `CANCELED` fails);
a later run reads its `ready` time or `READY` in its events.
`get_runtime_errors` for the two windows.

The line the check produces, one Phase Log entry of the merged plan:

`- **<date>, PR #N production check: passed.** Deployment <id>
(commit <short sha>) ready at <HH:MM> UTC. Runtime errors, <HH:MM> to
<HH:MM> before the merge: <none | N groups: name, count>. After the
merge, to <HH:MM>: <none | N groups, and which are new>.`

### 6b. A passing check

Tell the owner in one plain sentence that it is live, and give him the
"To try" steps. Nothing to commit now: the merged branch is finished.
Put the line in the final message. The next PR Claude opens, for any
plan, carries it in its first commit (6d). Until then `/resume` reports
it.

### 6c. A failing check: undo, notify, revert

Do it at once, in this order:

1. **Can Claude undo it alone?** Not in two cases. The merge already
   changed data or the schema on production: the diff touches the
   schema or migrations, or the piece ran a script or a job that wrote
   data in a new shape. Or it is no longer the newest commit on the base
   branch: undoing it would also drop the later merge, and the revert may
   conflict. In either case undo nothing: notify (step 3) with "undo not
   attempted" and the reason, open the revert PR (step 4) without merging
   it, with the plan's status line and board row saying "undo not
   attempted; waiting on <owner>", and stop. The owner decides.
2. **Instant rollback**, only where the adapter's "Undo after a broken
   merge" line allows it. On Vercel: take the production deployment
   just before the merge's own (`list_deployments` with `target:
   production`: the newest one created before the merge whose
   `isRollbackCandidate` is true; do not pass the `rollbackCandidate`
   filter, which the tools may refuse) and call `request_rollback` with
   its id and a one-line reason ("PR #N production check failed:
   <what>"). Confirm that production serves it. This is the only action
   Claude takes in the hosting account, and only for its own most recent
   merge and the promotion of its revert.
3. **Notify once,** as the `park` skill's step 3 sends its line:
   `Undid PR #N on production: <what failed>. Revert PR #M merges when CI is green.`
   Without an instant rollback, say "Revert PR #M is fixing PR #N on
   production" instead.
4. **Revert by PR.** From an up-to-date base, on a new branch
   `fix/revert-pr-<N>` (or the branch the session must use), `git
   revert` the merge commit, and add to the merged plan's Phase Log the
   failed check's line (6a, with `failed` and what failed) and one line
   on the rollback, if any. Title `revert: <the merged PR's title>
   (#N)`; the body says what failed, with the two error windows. Open it
   ready, not draft.
5. **Merge the revert** when every check on it is green, squash, with
   `Merged-by: agent`. The tests, verify, review and tester gates do not
   apply: it restores code the base already had. A red check stops here:
   the status line and board row say "revert stopped; waiting on
   <owner>", and the owner is notified once more.
6. **Promote it**, after an instant rollback: the hosting may stop
   moving production to new deployments after a rollback (Vercel does),
   so once the revert's production deployment is ready, promote it (on
   Vercel, `request_promote` with its id). Then run 6a on the revert. If
   it fails too, notify the owner once and stop, with the status line
   and board row saying "revert stopped; waiting on <owner>".
7. **The piece goes back to build** on a new branch, with the failure in
   its plan's Phase Log (the revert PR carried it) and the status line
   and board row saying "reverted; next: build". Tell the owner in plain
   words what happened and that the site is back as it was. Result:
   REVERTED.

### 6d. Carrying a passing check (any step that opens a PR)

`build`, `park`, `wrap`, `drive` (a replacement PR) and this step open
PRs. Before the first push of a branch that has no PR yet, look for
passing checks no plan has logged yet:

1. `git log origin/<base> --since="7 days ago" --grep="^Merged-by: agent"
   --format="%h %cI %s"` lists Claude's merges. The PR number is the
   `(#N)` at the end of the subject.
2. Skip a merge whose plan already has a `PR #N production check` line
   (`grep -rn "PR #N production check" <plans folder>`), or that already
   has a revert PR (`revert: ... (#N)`, open or merged): 6c handled it.
3. For each one left, run 6a again with the merge time from the log
   (the "after" window ends one hour after the merge, or now if that is
   sooner), and add its line to the Phase Log of the plan whose "ships
   as PR #N" line names it, on this branch. One commit, `docs(plans):
   production check for PR #N`, before the branch's own commits are
   pushed. A check that now fails goes to 6c, and only the revert PR
   records it; a merge with later commits on the base gets a revert PR
   left for the owner, never a rollback.

Without the hosting tools in this session, write no line: the check
waits for the next PR opened in a session that has them, and `/resume`
keeps reporting it.

## Result line

End the final message with `RESULT: MERGED | WAITING | BACK <step> |
REVERTED`, the PR link and the commit, so a drive run can route on it.
REVERTED means any failed production check, whatever 6c could do.

## Rules

- A gate without evidence is not met. "It passed earlier" is not
  evidence for the head commit.
- Never ask the owner to approve something he cannot judge. Decide it,
  and write the reason in the Phase Log.
- Never treat a question as a guardrail. A guardrail is a gate Claude
  checks, or a thing only the owner can do or see.
- One go-ahead covers one merge. A "merge" said for this PR does not
  carry to the next.
- Never open a PR only to log a merge or a production check.
