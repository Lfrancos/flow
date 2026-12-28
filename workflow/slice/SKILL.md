---
name: slice
description: "Cut an aligned plan into phases that each fit one fresh session, can be demoed on their own and declare what blocks them, then write them into the plan's Implementation Plan without waiting for approval. Use when the user runs /slice, asks to slice or break up a plan (\"divide el plan\"), or when a board item says \"next: slice\". Writes the phase list only; never builds."
---

# Slice

The second step of the workflow: align → **slice** → build → verify →
review → tester → ship. The align step left a plan with decisions, acceptance
criteria and test seams. This step turns it into phases a build session
can pick up cold, one at a time. The phases live in the plan file, not in
an issue tracker.

## 0. Read, without asking

1. The project's `AGENTS.md` and its `## Workflow Adapter` section: where
   plans and the board live, the plan template, branch and commit rules,
   test rules, the merge rule. Follow it over anything below.
2. The plan named in the argument, or the one the board says is next for
   slicing. All of it: decisions, "decides alone / stops", acceptance
   criteria, test seams, open questions.
3. The code the plan touches, and the living doc for that area. Read
   until you know where each criterion would be implemented and tested.

If the plan is not aligned (no acceptance criteria, or its status line
says aligning), stop and say it needs `align` first. If it has open
questions that a phase depends on, say which phase they block; if that is
Phase 1, the plan is parked (the `park` skill) until they are answered.

## 1. Look for prefactoring

"Make the change easy, then make the easy change." Note any refactor that
would make the phases simpler (a function that needs a seam, a component
too big to test, a shared helper to extract). A prefactor changes no
behaviour and is checked by the existing tests still passing plus any new
test at the seam it creates. When it needs a session of its own it becomes
the first phase; when it is small it opens the phase that needs it, and
that phase says so. Skip this when nothing earns it; say so.

A piece the app already has that does not quite fit is the usual case:
changing it so both screens can use it is the prefactor. "This screen gets
its own" is never settled here in passing. It needs a Decision in the plan
that says why the shared piece cannot be changed.

## 2. Draft the phases

Each phase is a **vertical slice**:

- It cuts a narrow but complete path through every layer it needs (data,
  server, UI, tests), not one layer of the whole feature.
- When it is done, something can be shown or checked on its own: the
  **demo**, in one or two lines a person can follow.
- It fits one fresh session: the build step reads only the plan and the
  area's living doc, so a phase that needs more than that is too big.
- It names the acceptance criteria it satisfies (`AC-n`). Every criterion
  belongs to exactly one phase; a criterion spread over two phases is a
  sign to re-cut.
- It names what blocks it: earlier phases, an owner step, or "nothing".
- Each criterion it satisfies must fail at the commit the phase starts
  from. If one already passes, the phase or the criterion is wrong.
- It has a **size**, `small` or `full`, which decides the steps it runs.
  A full phase runs build, verify, the review loop, the tester and ship.
  A small phase skips verify, and the tester is its real-app check. A
  phase is small only when all of these hold; any doubt makes it full:
  - it changes no data model and adds no route, endpoint, server action
    or scheduled job;
  - it changes nothing about who can see or do what;
  - it touches no sensitive area the adapter lists, nothing the merge
    rule reserves for the owner, and no money or time arithmetic;
  - it satisfies at most three criteria, and its code change should stay
    under about 150 lines outside tests.

For a user-facing phase use the task and end result as the demo. Assign
its usability checks to the phase, including the way back or the handoff
to another role where relevant. Keep them on small phases too.

Do not cut finer than the work needs. Every phase pays a fixed cost
whatever its size: a PR, a full CI run, a review round, a tester run, a
production build and the wait for its check. Two changes to the same
screen that share their criteria and their risk are one phase. In a
low-risk area (layout, copy, styling) prefer one larger phase to several
small ones, as long as it still fits one session and one demo.

A **wide refactor** (one mechanical change that breaks many call sites)
is the exception: sequence it expand → migrate in batches → contract, each
its own phase, green between batches.

Keep within the plan. A phase must not decide anything the plan left to
the owner. If slicing reveals such a decision, it is a product question:
write the phases anyway, mark the phase it blocks, and park that phase
with the `park` skill. Phases before it can still be built, and the
plan's next step stays the first of them (the `park` skill says how).

## 3. Decide the list

The phase list is the agent's choice: no approval round. Check it once
against the rules in step 2 (every criterion in exactly one phase, each
phase demoable and one session long, blockers named, a size on each, no
phase cut finer than it needs), then write it. The
owner can change it afterwards, and his change is a dated decision in the
plan.

## 4. Write it

Replace the plan's `## Implementation Plan` section with the phases, in
the template's shape:

```markdown
### Phase N: <name>
Blocked by: <phase, owner step, or nothing>.
Size: <small | full> (<the reason, in a few words>).
Demo: <what can be shown when it is done>.
- <what it delivers, from the user's side; files only when they encode a decision>
- Satisfies AC-n.
```

No line-by-line implementation lists and few file paths: they go stale.
A path is fine where the plan already names it or where it is the
decision (the seam a test sits at).

Then:
- Status line: `📋 Next — sliced <date> into N phases; next: build Phase 1`.
- The board row: next step "Build Phase 1".
- A Phase Log line: date, number of phases, the reason for any cut that
  was not obvious, anything parked.

## 5. Stop

Do not branch for code, build or open a PR. Commit the plan and board
change on the plan's `docs/<slug>` branch. Final message, short: the phase
list in one line each, anything parked, and the next step (build Phase 1,
in a fresh session). Never offer to build in this chat, and do not end
with a question: in a chat the owner started, run the `wrap` skill and
end with its closing line.
