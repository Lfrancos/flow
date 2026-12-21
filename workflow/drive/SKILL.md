---
name: drive
description: Hand Claude the whole job. Takes the top plan of the board's Now queue that it can take and runs every step for it - slice, build, verify, review, tester and ship, merge and production check included - each step in a fresh sub-agent, without the owner in the chat. Runs ONE phase per chat, then stops and hands over to a new chat for the next phase, so no chat grows past one phase. Also stops when something needs the owner (a question only they can answer, a key, a look before it goes live), or a phase gets stuck or is reverted. Use when the user runs /drive, says "run the queue", "do it all", "take it from here" or "drive <plan>", "corre la cola", "hazlo todo", "encárgate desde aquí". "/drive dry run" names the piece it would take and why, then stops.
---

# Drive

The driver of the workflow. The owner aligns once, in writing; this skill
does everything after that: slice → build → verify → review → tester →
ship, for one phase per chat. It writes no code itself. Each step runs
in a fresh sub-agent with its own context, and drive keeps only each
step's result. The step skills do the work and keep their own gates;
ship alone merges, under its own rules.

**One phase per chat.** A run takes one phase of one plan, from that
phase's next step to its end (merged, waiting on the owner, parked,
stuck or reverted), and stops. Every step result, review round and fix
round stays in the chat that ran it, so a chat that went on to a second
phase would carry the first one's whole history into every later step
and spend far more tokens. The next phase always starts in a new chat
(the handoff of step 6), or in the next unattended run. Fix rounds of
the same phase stay in its chat. A plan with no phase list yet is sliced
in the same run as its Phase 1. A drive chat the owner started still
ends with `/wrap` (step 6).

**The owner's time.** Drive never stops to ask something the owner
cannot judge. A technical choice is decided and logged. Only three
things reach the owner: a product question, a step only he can do, and
a look before something goes live that the plan asks for. Each parks
the piece with one plain-language notification.

**Who may start it.** The owner, in a chat. A drive the owner did not
start (a scheduled wake-up, or a session an agent started without his
asking) is an unattended run. It runs only where the adapter's
"Unattended runs" line names a wake-up check and everything that line
says must be done first is done. Otherwise it says so and stops. A dry
run is allowed from any start: it writes nothing.

## Unattended start

Only for an unattended run. Before step 0 it runs the adapter's wake-up
check, so only one piece moves at a time. The check reads GitHub (open
pull requests and recent commits on branches other than the base) and
answers START, SKIP or an error:

- **START:** go on to step 0.
- **SKIP:** another piece is moving (a branch got a commit recently, an
  open PR was updated, or Claude merged a piece whose production check
  may still undo it). Write, commit and push nothing, and end with the
  check's line as the whole final message.
- **An error** (a fetch failed, a list could not be read): the run cannot
  tell whether another piece is moving, so it does not start one. End as
  on SKIP, with the error.

**The claim.** On START the run's own branch holds nothing, so the next
check cannot see it. Once step 2 has put a piece on its branch, and
before step 4, the run claims the queue as the adapter says (usually an
empty commit pushed on that branch, `chore(workflow): unattended run
takes <plan> Phase N`). A claim that fails stops the run, with the
error. A run takes one phase, so it claims once.

An unattended run asks nobody anything: what would be a question to the
owner parks the piece. It skips step 0b, runs no `/wrap`, and its final
message is what the owner reads in the run's notification. When the run
has no push notification tool, every "Notification to send" line goes
first in that final message, unchanged.

## 0. Read

1. The project's `AGENTS.md`: the `## Workflow Adapter` (board, branches
   and commits, merging, real-app checks, previews, the tester, the
   branch scan, sensitive areas, the production check).
2. The state, as `/resume` gathers it (its step 1), without the
   briefing: `git fetch origin --prune`, the branch scan, the open PRs,
   and the newest copy of each Now plan and of the board. A park made on
   a branch may not be on the base branch yet. A production check that
   now fails is not handled here: drive starts a `ship` sub-agent for its
   step 6c at once, and stops the run after it.

## 0b. Pre-flight: check before starting, never fail halfway

The owner is in the chat now; in an hour they will not be. Everything
the run will need from them is asked here, once, before the first step.
Check, do not trust the adapter's lines:

1. **GitHub.** From this session: `git push --dry-run origin HEAD`
   works and the session can open pull requests on the repository
   (`gh api repos/<owner>/<repo> --jq .permissions.push`, or the
   session's GitHub tools). In a cloud session, a refusal that names the
   GitHub App or an organization means the app is not installed on the
   account that owns the repository.
2. **The database.** The adapter's "Test database" line, checked
   against this session: the development database's settings exist here
   (the env names are present, and the non-secret part, the URL's host
   or project id, differs from production's; keys and passwords are
   never read).
3. **A test user and a safe place to run the app**, as the adapter's
   "Real-app checks" and "Signed-in checks" lines name them (a way to
   sign in from this session without the owner), when the plan's phases have
   something to check on screen.
4. **The hosting tools**, where the adapter names a production check
   that needs them (for example the Vercel tools): present in this
   session.

When all hold, say so in one line and go on. When one fails, do not
start the steps and find out later. Tell the owner in plain words what
is missing and what it stops, then one question with the option picker:

- **Set it up now with me (recommended).** Run the `prepare` skill for
  the missing items, in this chat, then come back to step 1.
- **Use my project's real database, at my own risk.** Only for a
  missing test database. Say once what could go wrong (test rows their
  users might see, real data damaged by a mistake) and what Claude does
  to avoid it (the adapter's "Test database" rules). On a yes, write the
  dated line in the owner's words into the adapter's "Test database"
  line, commit it with the plan notes of step 3, and go on.
- **Go on without it.** Drive runs the phases that do not need the
  missing item and stops each other one before it, saying why. Without
  GitHub access nothing can be published: the run builds and verifies
  on local branches only. Without the hosting tools, ship leaves its
  merge's production check for a later session (ship step 6d).

An earlier "own risk" line in the adapter is the owner's standing
answer: do not ask again. Its rules still hold in every step.

## 1. Pick the piece

Walk the board's Now rows in order. With `/drive <plan>`, look at that
plan's row only, with the same checks. The run takes the first piece it
can, one phase, and no other: the rows below it and the plan's later
phases wait for a new chat. A named plan keeps every blocker, including
one another plan's phase puts on it.

For each row read the newest copy of its plan: the status line, the
phases not done with their "Blocked by" lines, the Open questions and
the Phase Log. The row's next phase is the first one not done that none
of the conditions below holds for. A phase already built on a branch
continues at the step its status line names. Skip the row when every
phase left meets one of these:

- **Parked.** The row or the status line says `⏸️ Parked`, or an Open
  questions entry marked *Parked* with no *Answered* line blocks the
  phase. A "Phase K parked" note rules out Phase K and the phases
  blocked by it, not the earlier ones.
- **Blocked.** Its "Blocked by" names a phase of this plan or of another
  plan that is not done. A plan without "Blocked by" lines takes its
  phases in order.
- **Waiting on the owner.** The next step is an align interview, an
  owner step, or a finished PR that waits for something of his.
- **Stuck, or waiting after a failed check.** The status line says
  `stuck after three fix rounds`, or `waiting on <owner>` after a failed
  production check (ship step 6c: undo not attempted, or the revert
  stopped). It stays so until a chat with the owner changes the status
  line; `/wrap` keeps it. A row that says `reverted; next: build` is not
  skipped: Claude fixes the piece.
- **A condition this session cannot meet.** The phase needs a tool the
  session lacks (a browser, a connector, the hosting tools), or a time
  window the plan sets that is not now. Name it. When the window cannot
  be checked at all because a fact only the owner has is written nowhere
  (his time zone for a quiet hour), the phase is an owner step: outside
  a dry run, take it as the piece and park it.

The first row left is the piece. Say in one line per row, in order,
what was taken or skipped and why, for example:

`#1 Reports: Phase 2 skipped (blocked by Phase 1's PR waiting on you); taken, Phase 3 build.`

**Dry run** (`/drive dry run`, or "which piece would you take"): stop
here with those lines. Write nothing, commit nothing, park nothing; say
which phase would park and why.

No row left: go to step 6.

## 2. The branch

The piece's branch is the one its plan or the branch scan names, else
the branch the adapter names from an up-to-date base. Every sub-agent
works on this branch and nowhere else.

A cloud session that may push to one assigned branch only uses that
branch, whatever the plan names, and it holds one piece at a time:

- When the assigned branch already holds work the base lacks at the
  start of the run, that piece is the only one this run may take. Step 1
  takes it if it can; otherwise the run stops (step 6).
- A piece already on another branch comes onto the assigned branch
  (fast-forward, or its commits brought over). Drive pushes, opens a
  draft PR with the old PR's title and body plus "Replaces #N", and only
  then closes the old PR with a comment naming the new one, so the work
  always has an open PR. Ship's step 6d runs before that push.
- The run ends after its one piece (step 6), so a merged piece's branch
  is never reused for the next phase in this chat. The next chat's run
  starts from its own branch (or, when it is handed the same assigned
  branch, resets it to the base first: a force-with-lease push is fine,
  it holds only merged history).

Once the piece is on its branch, an unattended run claims the queue from
it before step 4 (the claim, above).

## 3. Re-read the plan against today's code

A plan can wait in the queue while other pieces merge. Before each
piece's first step in this run, a piece already in flight included,
check the plan's facts against the code on the base branch (a run takes
one piece, so this runs once per chat):

- every path in Current State and in the next phase still exists, or
  git history shows where it moved;
- the behaviour Current State describes is still what the code does;
- each criterion of the next phase still fails today;
- no merged PR names the plan under "Queued plans touched" (ship step
  3a leaves those to this re-read) without a note in the plan yet.
  Search the merged PRs' bodies for the plan's file name, and drop those
  its Phase Log already names in a "touched by" or "re-read before"
  line.

A fact that changed gets a dated note: one Phase Log line,
`**<date>, re-read before Phase N.** <what changed, since which commit
or PR>.`, and the same fix in Current State marked with the date. A
change that affects something the owner decided is a product question:
a page or flow the plan names is gone, the behaviour he chose now works
differently, or a criterion that was the point of the phase already
passes. Park the piece (step 4, **Owner step**).

A plan with no acceptance criteria or test seams yet (one older than the
plan template) is first brought into the template's shape from what it
already says, with no new product decision. If the shape needs a
decision the plan does not hold, that is a product question: park it.

Commit these notes on the piece's branch as `docs(plans): <plan> re-read
before phase N`, and push.

## 4. Run the steps

Start at the plan's next step, then follow this order:

| Step | Who runs it | Next |
|---|---|---|
| slice | a sub-agent with the `slice` skill, when the plan has no phase list for the work | build Phase 1 |
| build | a sub-agent with the `build` skill on phase N | verify, or the review loop when the plan sizes the phase `small` |
| verify | a sub-agent with the `verify` skill, once per build | PASS: the review loop. FAIL: build, with the report |
| review loop | drive and sub-agents together, below | DONE: the tester (with no tester: verify again if a round changed code, else ship) |
| tester | the `tester` agent, given only the plan path, the branch and a report path | PASS: ship. FAIL: build, with the report. BLOCKED: below |
| ship | a sub-agent with the `ship` skill | below |

Each step is one sub-agent, run in the foreground, because the next step
needs its result. Note the time each step starts. The brief names the
skill (`.claude/skills/<name>/SKILL.md`), the plan path, the phase, the
branch, and ends with this:

> Nobody is in this chat: ask no questions. Work only on branch
> `<branch>`. Push before you finish. If you park this piece, stop after
> the `park` skill's step 3: do not take another row or plan; drive does
> that. (Parking another plan inside ship's step 3a does not stop ship.)
> End your final message with one line `RESULT: <PASS | FAIL | BLOCKED |
> PARKED | DONE | ROUND | MERGED | WAITING | BACK <step> | REVERTED>`,
> the commit, the PR link, the report path if any, and any "Notification
> to send" line, unchanged.

A build brief after a FAIL says it is a fix round and names the report.
Criteria that this branch's own commits already meet are not plan drift,
and the fix commit is `fix(<area>): <plan> phase N, <what>`.

**First use.** If the project or plan calls for an independent
discoverability check, coordinate it here at the required stage, even
on a small phase. Reuse an equivalent local check on the same UI. A
worker cannot start another agent. Give a fresh session only the safe
test access allowed by the adapter, role, starting state and neutral
outcome. No plan, source or suggested clicks. Record first action,
wrong turns, help and outcome as agent evidence in the phase's test
record. If unavailable, report that gap under the existing check rules.
The regular tester still gets its usual brief.

**The review loop.** Sub-agents cannot start sub-agents, so drive runs
the `review-loop` skill's step 1 itself: it starts the two reviewers
(standards and spec) in parallel, with the briefs that skill gives. Then
one sub-agent runs its steps 2 to 4 for that round with both reports in
its brief. Its result is ROUND when another round is due (drive then
starts the reviewers again on the new commit's diff), or DONE when the
loop ends, saying whether any round changed code. ROUND is not a FAIL.
The sub-agent of the last round also makes sure a preview serves the
final code before the tester (that skill's step 4).

**Size.** A small phase skips verify: build, the review loop, the
tester, ship. A phase with no size line is full. If build reports that a
small phase outgrew its size, it is full from then on, and verify runs
before the review loop.

**The tester** gets only its three inputs, never the build or verify
reports or a hint, as its agent file says. Drive reads the verdict from
the tester's final message and the report's Verdict section.

Route on the result, and check it against the repository before acting:
the commit is on the remote branch, the report says what the result
says. A sub-agent that ends without a result, or whose result does not
match the files, runs once more with the same brief. A second failure
stops the piece as stuck.

- **PARKED** from any step: the park skill already wrote the question
  and pushed. Send its notification (step 5), then step 6.
- **Owner step** found by drive itself (step 1 or 3): drive runs the
  `park` skill on the piece's branch. The piece ends PARKED; then step
  6.
- **BLOCKED** from verify: the verify skill closes a gap Claude can
  close itself and runs again; anything else it parks. **BLOCKED** from
  the tester: the tester may not fix anything, so drive starts a
  sub-agent that closes the gap as `verify`'s step 4 says or parks, then
  runs the tester again with the same three inputs and no hint. BLOCKED
  again after that: park the piece (closing with a BLOCKED criterion
  needs the owner's written yes).
- **FAIL** goes back to build with the report, then the steps after
  build again in order.
- **BACK `<step>`** from ship: a gate sent the piece back. Run that
  step, then the steps after it in order.
- **Stuck.** Count every return to an earlier step on the same phase: a
  FAIL or a BACK. After the third, or a sub-agent that fails twice, stop
  the piece: a Phase Log line naming the reports, the status line and
  board row saying `stuck after three fix rounds at <step>; next: <the
  step that failed>`, pushed, then step 6. No notification: a stuck
  piece needs no answer from the owner, and `/resume` shows it.
- **MERGED:** ship merged and its check after the merge passed. The
  phase is done, and so is this run (step 6).
- **REVERTED:** the production check failed. Ship put it back, or left
  the revert for the owner. Send its notification and stop the run: the
  owner sees it before the next merge. The next run takes a reverted
  piece back to build.
- **WAITING:** the PR is finished and waits for something of the
  owner's. The piece is done for now.

## 5. Notifications

Send every "Notification to send" line a sub-agent returns with the
session's push notification tool (`PushNotification`), unchanged, one
call per line. Sub-agents have no such tool (`park` hands the line up
instead). Without such a tool here either, put each line under
"Notification to send" in the final message, unchanged; an unattended
run puts them first. Routine progress sends nothing.

## 6. Stop and hand over

The run always stops after its one piece, whatever the result: MERGED,
WAITING, PARKED, stuck or REVERTED, or no row left in step 1. Never go
back to step 1 in this chat, not even for the same plan's next phase.

**The handoff.** After a MERGED or WAITING piece, `git fetch origin
--prune` and read the newest copy of the plan and the board, as step 1
does, to name what the next run would take. The handoff is one line,
the last of the final message:

`Next: open a new chat and type /drive (<plan>: Phase N+1 <step>)`

When nothing is left to take: `Next: open a new chat and type /resume`.

Where the session itself can start a new chat or thread for the owner
(for example a project coordinator that opens threads, or a tool that
starts a new session), it may ask for one that starts with `/drive` and
the handoff line, and nothing else from this chat. It never continues
the next phase in this chat, and never by a sub-agent of this chat.

Final message, short, in the adapter's plain language for the owner:

- each piece driven: what the user gets now, and how it ended (live,
  with its production check and how to try it; waiting on him, and for
  what; a question for him; stuck; reverted);
- anything he needs to do, most blocking first, at most three;
- notifications sent, or the lines still to send;
- the handoff line (above), last;
- when the plan asks for it (a run measured for a retro): for each
  piece, the number of sub-agents and the wall time.

Then, in a chat the owner started, run `/wrap`; an unattended run does
not. Each piece's Phase Log already holds its steps, so wrap writes only
what the run left unrecorded, on a branch that still holds this run's
unmerged work, and never commits to a merged piece's branch.

## Rules

- Drive never edits code and never skips a gate.
- Drive writes only the plan notes of step 3, the stuck lines of step 4,
  the owner's "own risk" line of step 0b, and what `park` and `prepare`
  write. Its own PR actions are the replacement draft PR and the
  superseded PR's close of step 2.
- A product question is never answered here. It parks the piece and the
  run stops.
- When the owner joins the chat mid-run and asks for something, finish
  the running step, then follow `/resume`'s step 3 for his request.
- Never put `/drive` on a schedule without a wake-up check: two runs at
  once would build on top of each other.
