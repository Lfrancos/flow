---
name: align
description: Interview the owner about a new piece of work, one question at a time, and write the result into the project's plan file so later sessions build without asking again. Use when the user runs /flow:align, asks to align or grill on a feature, bug or idea before building, or when a board item has no plan yet. Writes the plan; never builds.
---

# Align

The first step of the workflow: align once, in writing, then build without
the owner in the chat. What this skill produces is the written record: the
decisions, what the agent may decide alone, where it must stop, criteria a
tester can observe, and the merge permission. Anything that stays only in
the chat is lost to the next session.

## 0. Read the project adapter

Read the project's `AGENTS.md` and find the `## Workflow Adapter` section.
It says where plans live, the plan template, the board, the standing
"decides alone / stops" lists, the fragile areas, the merge rule, the test
setup and the language. Follow it over anything below. If the project has
no adapter, say it needs `/flow:setup` first and stop.

Then read, without asking anything yet:
- the board, and any existing plan for this item (if one exists, this is an
  update: ask only what changed or is missing);
- the standing lists in the adapter;
- the code and the living docs for the area this touches. Find the files,
  the current behaviour and the gaps. These are facts: never ask the owner a
  question the code can answer.

## 1. Start the plan file early

Before the first question, create the plan file from the template with the
status line `📋 Aligning — interview in progress (<date>)`, the Overview in a
line or two, and Current State filled from what you read. After each answer,
add it to `## Decisions` at once. An interrupted session then loses nothing.

## 2. The interview

- **One question per message.** Number them ("Question 4"). No total: you do
  not know how many there will be.
- **No question limit.** The interview runs as long as it takes for both
  sides to be sure what is being built. Asking now is cheap; a product
  question found mid-build parks the piece and costs the owner a day.
- **Each question has the same shape:** what needs deciding, in one line; why
  it matters and for whom; two or three options, one line each; "I recommend
  X because Y"; and "If you don't answer, I'll do X." Use the option picker
  (AskUserQuestion in Claude Code) with the recommendation as the first
  option, or plain numbered text when there is none.
- **Ask decisions, look up facts.** Ask what only the owner can decide: the
  problem and who has it, what users see, business rules, money, risk, data,
  what is out of scope, merge permission. Ask a technical choice only when it
  has a real trade-off the owner should weigh (a data model with migration
  cost, a new dependency, a paid service). Decide routine technical choices
  yourself and record them with a one-line reason.
- **Walk the tree.** Resolve a decision before asking what depends on it.
- **Summarise every five questions** ("So far: ...") and offer "say *enough*
  and I'll write the plan."

Cover all of these before playing it back, skipping what the plan or code
already answers:

1. The problem: what happens today, who it hurts, the last time it happened.
2. What success looks like from outside. These become the acceptance
   criteria, so push until each is something a person can see or do.
3. What is out of scope, even if someone asks for it.
4. The decisions the work forces (rules, permissions, failure behaviour,
   where it sits relative to other work on the board).
5. Additions to the standing "decides alone" and "stops" lists for this
   piece. Never remove a standing stop.
6. Fragile areas and the merge. Work out from the files the piece will
   touch whether it enters a fragile area the adapter lists. If it does,
   ask whether the agent may build it at all, and record a yes as a dated
   Decision in the owner's words: build accepts nothing else as approval.
   On a no, that part goes to Non-Goals, or the plan is re-scoped around
   it. Then write the plan's `**Merge:**` line from the adapter's merge
   rule. Where the adapter lets the agent merge some pieces alone, ask
   whether it may merge this one when every gate passes.
7. What the owner wants to check after merge.

## 3. Play it back

One paragraph: the problem, who it is for, what success looks like, what is
out, the key decisions, the merge permission. End with "Is that it?" If the
owner corrects something, ask about the correction, then play it back again.
The interview ends only when the owner confirms.

## 4. Write the plan

Fill every template section. Write "None" for an empty one; never delete a
section.

- **Decisions**, dated, in the owner's words where exact, each with a reason.
- **Acceptance criteria** `AC-1`, `AC-2`...: observable from outside by
  someone who did not build it. For each one, check the code and confirm it
  fails today; if one already passes, it is not a criterion, so drop or
  rewrite it.
- **Test seams**: where automated tests go, following the adapter's test
  rules.
- **Implementation Plan**: leave the line "To be sliced." The slice step
  fills it.
- **Owner checks**, short.
- **Open questions**: "None at alignment" or the dated list. A question
  that comes up later parks the piece through the `park` skill.

Then set the status line to `📋 Next — aligned <date>; next: slice` and add or
update the item's row on the board.

## 5. Stop

Do not slice, build, branch for code or open a PR. Commit the plan and the
board row on a `docs/<slug>` branch; do not push (the `wrap` skill does).
Final message, short: where the plan is, the number of decisions and
criteria, anything parked in Open questions, and the next step (slice).
