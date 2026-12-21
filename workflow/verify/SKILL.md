---
name: verify
description: Check a built phase against its plan's acceptance criteria in the real app, and write an evidence report where every pass cites a command, URL, screenshot or output. Use when the user runs /verify, after a build, or when a plan's next step says "verify". Marks a criterion passed only with evidence; anything unproven is BLOCKED.
---

# Verify

The fourth step of the workflow: align → slice → build → **verify** →
review → tester → ship. Build proved the code against unit tests; verify
proves the phase against its acceptance criteria in the running app. It
is done by the building agent, so it checks its own work: the tester
agent later does the same from cold. Verify is honest before it is
green.

Verify runs once per build. When the review loop changes code
afterwards, the tester checks the final code and verify does not run
again (with no tester in the adapter, it does). A phase the plan sizes
`small` skips this step: it goes from build to the review loop, and the
tester is its real-app check.

## 0. Read

1. `AGENTS.md`: the `## Workflow Adapter` (real-app checks, evidence
   folder, commands).
2. The plan: the phase being verified, its criteria (`AC-n`, copied
   verbatim, never paraphrased), its demo line, the Testing Checklist and
   the last Phase Log entry (what build said to check).
3. `git log` and `git status` on the branch: the commits under test, a
   clean tree.

## 1. Where does the real app run?

The adapter's "Real-app checks" line names it: how to start the app, its
URL, which database it uses and how to log in.

- **A safe environment is named** (a local test server on a test
  database, or a preview deployment): start it or find it as the adapter
  says and wait until the page answers. For a deployment, check it
  serves the code under test before using it: no file outside the docs
  folders changed between its commit and the head. When none does, ask
  for one as the adapter's "Previews" line says, once per verify run,
  then wait until it is ready. Previews can cost money: never ask for
  one when a preview already serves the head's code, and check every
  criterion the preview can serve before a fix asks for another one. Send any
  protection bypass secret only to the preview's own host.
- **The adapter's "Test database" line says the owner accepted the real
  database at their own risk** (a dated line in their words): use it
  under that line's rules. Mark every row you add as a test, change and
  delete nothing that was there, and remove your own test rows at the
  end of the run. Name it in the report: "real database, own risk
  accepted <date>".
- **The adapter says "not available"**, or the only way to run the app
  would use production data and no such dated line exists: do not
  improvise another environment. Never point at production, never
  invent credentials. In a chat with the owner, offer the `prepare`
  skill's step 3 choice instead of failing. A criterion that needs
  no running app (a command's output, a generated file, a library
  function called from a script) can still be checked. Every other
  criterion is BLOCKED, with the reason and the exact steps that would
  unblock it.

## 2. Walk every criterion

For each criterion of the phase, in order:

1. Set up the state it needs (seed data, a second account, a throttled
   or offline network in the browser) using only what the adapter names.
   Read credentials inside a tool call; never print them. Sign in as the
   adapter's "Signed-in checks" line says; from a cloud session that is
   usually a CI job you start and whose log you read. Never ask the owner
   to sign in for a check.
2. Do what a user would do, in a real browser (the session's browser
   tools or the project's own browser test install) or a real terminal
   for a command-line tool.
3. Record evidence as you go: the URL, the action, what appeared (a
   DOM text, a console or server log line, a command and its output).
   For each criterion a person can see, save a screenshot of the same
   screen build photographed, as
   `<evidence folder>/<plan-slug>-phase-N/after-AC-n.png` (or `.jpg`),
   and look at it: the picture must show the criterion's words true, and
   match the plan's `## The picture` where the plan has one. A DOM text
   or a log line proves the rest; take no picture for those. Capture the
   viewport or the one element, never the full page, as a JPEG at
   quality 70 or a PNG under 300 KB: every session downloads the
   evidence folder, and it grows with every phase.
4. Mark it:
   - **PASS** only with evidence that shows the criterion's words true.
   - **FAIL** with what happened instead and how to reproduce it.
   - **BLOCKED** when it could not be checked, with why. A unit test is
     supporting evidence, never a PASS for a criterion written as
     something a person sees or does.

Then the plan's Testing Checklist items for this phase, the same way, and
a look at the browser console and server log for errors the phase may
have caused.

For a changed user task, replay the plan's start through the visible
result. Check discoverability at rest, the relevant input methods,
recovery and the neighboring task. Compare the actual sequence and
effort with build's baseline. Explain added steps. Record this in the
Testing Checklist with the evidence, including unavailable comparisons.
Label this guided. Grade the agreed criteria and checks. Keep new ideas
separate from failures.

## 3. Write the report

`<evidence folder>/<YYYY-MM-DD>-<plan-slug>-verify.md`. If one already
exists for today, add a numbered run (`-verify-2.md`); never overwrite
evidence.

```markdown
# Verify — <plan> Phase N — <date>

Branch `<branch>` at `<short sha>`. App: <how it was started>, database <name>.

| Criterion | Result | Evidence |
|---|---|---|
| AC-n <verbatim text> | PASS / FAIL / BLOCKED | <command, URL, screenshot, output> |

## Before and after
<per visible criterion: the before picture and the after picture as image links, and one plain sentence on what changed>

## Testing Checklist
<the same, per item>

## Console and server log
<errors seen, or "none">

## Verdict
PASS only when every criterion passes. Otherwise FAIL or BLOCKED, with the list.
```

## 4. Route the result

- **PASS:** add a Phase Log line (date, report path, verdict) and set the
  status line's next step to the review loop.
- **FAIL:** the phase goes back to build with the report. Do not fix in
  this step: say what failed and stop.
- **BLOCKED:** say exactly what unblocks it. A gap the agent can close
  (missing test data in a test environment, a tool already installed) is
  closed, and verify runs again: through the project's seed script, or
  data made in the app while signed in as a test account. Call the `park` skill and stop for the
  rest: a dependency the plan did not name, a gap only the owner can
  close (a credential, an external account, a safe environment that does
  not exist yet), or closing the piece with a BLOCKED criterion, which
  needs his written yes.

Commit the report and the plan line together (`docs(testing): verify
<plan> phase N`). Push in a cloud session, where the container is
deleted at the end; on the owner's computer, `/wrap` pushes.
