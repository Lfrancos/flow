---
name: ux-audit
description: Walk through a product as a first-time and returning user. Use /ux-audit for a whole app, role, screen or journey, or when asked to find hidden actions, crowded pages, confusing navigation or unnecessary steps. Report evidence and compare clickable alternatives before implementation. Audit only.
---

# Usability review

Read the project's AGENTS.md, Workflow Adapter, design rules and relevant
decisions. Follow them first. Use the owner's language. Reuse the local
design review and its evidence. This method adds questions to investigate,
not a second design system.

**Standalone:** review only. Keep reports and sketches in the project's
approved evidence location or private scratch. No product edits, commits,
tickets, publication or external messages. Follow the adapter's safe test,
sign-in and data rules. Use synthetic fixtures. Do not expose credentials,
session files or personal data in artifacts. Without a safe run, continue
with source evidence and label the missing checks. A screenshot alone
cannot prove the interaction works.

**During planning:** for a single change apply only the relevant checks
below to the affected task and its neighbors. Reuse the plan, picture and
Testing Checklist. Don't start a whole-product review for a small change.

## 1. Find the first useful result

Start from a need in the person's words. “I need to know whether my order
will arrive before Friday” leaves room to discover the path. “Open Orders
and select Tracking” gives away the answer.

- Identify roles, their access, entry points and the earliest result worth
  coming back for. Test an empty account and an established one. Can someone
  experience that result before doing unrelated setup? Count mandatory
  inputs, dependencies on other people and work outside the app.
- For a whole app, inventory reachable pages, alternate views, dialogs,
  deep links and role-specific paths from navigation, routes and docs.
  Group by outcome across screens. Include the moments work passes from
  one person to another. Pick the most consequential paths first using
  available usage, support or research evidence. Label assumed frequency.
- Keep a coverage table by role, surface, state and device. Mark each
  walked, source only, blocked (why), or pending. Work in batches until
  covered or blocked. For a session boundary save the exact next task,
  fixture and entry point. Never extrapolate one sample to the whole app.

## 2. Give each screen a job

Finish “When ___, a ___ comes here to ___ and leaves knowing ___.”
Name the main decision, rank up to three tasks, and identify what must be
visible to choose correctly. A useful answer can be the whole job.

If the purpose is unclear, record the competing jobs, who loses under
each and what evidence would decide. Ask one concrete product question
with a recommendation when the answer changes the structure. Continue
independent paths. Leave that design open until resolved.

- At rest, what draws the eye first? Can someone tell where they are,
  what needs attention, what they can do, and what will happen? Check
  headings, contrast, order, grouping, labels and real content density.
- For each block or action decide **keep visible / reveal on demand /
  move / combine / remove / unresolved**. Give a reason and destination.
  Protect comparisons, frequent shortcuts and information needed to act.
  Test dense data and long names before hiding anything.
- Map where people expect to find each object versus where it lives.
  Check duplicate destinations, inconsistent names, dead ends, deep links,
  Back, selected item, scroll and filters on return. If several screens
  compete, sketch the current and proposed navigation. Test with neutral
  “where would you go?” tasks before moving items.

## 3. Watch the work, then inspect the implementation

Give a fresh participant or independent session only a safe starting
state, role and outcome. No control labels, source, solution or hints.
Record the first action before helping. If using an agent, ask it to use
the visible UI first, without searching code or hidden elements. Label
human observations, agent attempts, guided walkthroughs, source evidence
and hypotheses separately. A reviewer who read the solution is guided.
Never invent hesitation, times, user counts or success rates.

1. Record the path actually taken, wrong turns, backtracking, requests
   for help, waiting, repeated entry, lost context and the final visible
   confirmation. Reopen to check persistence or verify the receiving
   role sees the result where relevant. Try cancel, undo and recovery.
2. Trace the shortest *safe* path separately. Count intentional activations
   (click, tap, key command or drag) once per action. List fields filled,
   screen changes, searches, scrolls and decisions separately. Distinguish
   required work, protective checks and avoidable effort. Never optimize
   away comprehension, consent or safeguards to win a click count.
3. Inspect the implementation for alternatives a newcomer missed. Inventory
   controls including hover, icon-only, overflow, right click, selection,
   scrolling, gestures, shortcuts, drag and collapsed panels. Record the
   trigger, visible clue, label, eligibility and equivalent routes. Separate
   unavailable by permission, disabled by state, hidden and broken.
4. Check phone touch, desktop pointer and keyboard alone. Check focus
   visibility and order, accessible names, reading order, contrast, zoom,
   target spacing, color-independent meaning and alternatives to dragging.
   Use project breakpoints and themes. Keep overlays in the initial test.
   Exercise empty, busy, loading, error, interrupted, denied and success
   states where relevant. Test a plausible mistake and recovery without
   losing work. A scripted happy path cannot settle discoverability.

## 4. Decide what to fix

Use [report.md](report.md) for a compact record. Lead with the three most
important outcomes at risk and the evidence. Preserve the parts that
worked. Group repeated symptoms by cause. Respect project priorities.
If none exist, start with blocked access, unsafe mistakes or lost work,
then repeated confusion or expensive detours, then minor friction. Explain
reach, frequency, consequence, recovery, confidence and effort separately.
A serious unverified risk deserves a test before a redesign.

## 5. Compare before building

For the highest-impact unresolved structure, create two genuinely
different clickable low-fidelity paths alongside the current baseline.
For instance, try acting inline versus working from a queue. Change the
organization or sequence. Keep data, task, permissions, fidelity and
starting point equivalent. Include a wrong turn, back and completion.
Use the project's sketch format or a self-contained local HTML file with
fake data. Open and exercise each option. A static fallback only tests
hierarchy. For a clear local fix, show the smallest change instead.

- Write what would disprove each idea before testing. Use the same neutral
  goal, equivalent fixtures and comparable devices. Use fresh people for
  first-use claims. Rotate order for repeat trials and flag learning.
- Compare independent completion, correct first action, errors, help,
  effort, recognition of success and impact on a frequent adjacent task.
  Show observed results separately from predictions. Report denominators
  and unknowns. No users available? Give the owner the runnable sketches
  and a neutral test script. Label the recommendation provisional.
- Keep the current path if alternatives add confusion. Explain the tradeoff,
  show the recommendation and what still needs a decision. Send the
  selected direction to /align only when requested. An audit grants no
  permission to build or ship.
