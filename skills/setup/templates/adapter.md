## Workflow Adapter

<!-- flow adapter v1. Written by /flow:setup from what it found in this
repository. Edit any line by hand; the workflow skills read this section
first and follow it over their own defaults. A line marked (assumed) was
not found in the code: check it. -->

- **Level:** basic. The owner merges every PR. (The autonomous level,
  where the agent merges and runs the queue alone, needs the items under
  "Autonomous level readiness" below.)
- **Talking to the owner:** plain, everyday language in every chat
  message, in the owner's language. No jargon, file paths or commands
  unless they ask for the technical detail. Explain what something is
  for before asking them to decide or do it. Files written into the
  repository stay precise.
- **Language:** <language of everything written into the repo>. Chat is free.
- **Owner:** <name>. Ask business, user-visible, money, risk and data
  questions, by parking; decide technical choices alone and record the reason.
- **Base branch:** `<main|master>`.
- **Board:** `docs/plans/README.md` (Now / To try / Next / Loose ends /
  Parked / Done). Now is the ordered queue. Every plan has a row there and
  a `> **Plan status:**` line kept in sync.
- **Plans:** `docs/plans/<slug>.md`, using the plan template at the bottom
  of the board. Phases inside the plan are the tickets. Finished plans move
  to `docs/plans/done/` keeping their filename.
- **Branches and commits:** `feat/<slug>` or `fix/<slug>` from the base
  branch; one commit per phase; a plan alone goes on `docs/<slug>`.
  Commit style: <what the git history uses, for example conventional commits>.
- **Commands:**
  - Install: `<command>`
  - Tests: `<command>` (single file: `<command>`)
  - Lint: `<command or "none">`
  - Typecheck: `<command or "none">`
  - Build: `<command or "none">`
  - Docs check: `<command or "none: check changed links by hand">`
- **Tests:** <framework>, <where test files live>. Seams: <the kinds of
  things tests are written against in this codebase>. Tests never touch a
  real database or the network.
- **Real-app checks:** <how to start the app for checking, its URL, which
  database it uses and how to log in; or "Not available: real-app criteria
  are BLOCKED until a safe environment exists"; never production>.
- **Evidence:** `docs/testing/reports/<date>-<slug>-<step>.md`.
- **Living docs:** `context/<area>.md` say how each area works today.
  A change that makes a line there or in this file false fixes that line
  in the same PR.
- **Decision log:** `docs/decisions/DECISIONS.md`, append-only, one entry
  per durable decision.
- **Review triage log:** `REVIEW_TRIAGE_LOG.md`.
- **Merge rule:** the owner merges. The agent marks a PR ready when tests,
  verify and review all pass, and never merges.

### Fragile areas

Build here only with a dated Decision in the plan, in the owner's words,
that approves it.

<one line per area found, with its paths and why it is fragile: for example
authentication, payments, email sending, webhooks, the database schema,
scheduled jobs, secrets>

### What the agent decides alone, and where it stops

A plan's own interview can add to these lists, never remove a stop.

**Decides alone and writes down the reason**

- Every technical choice: how to build it, file layout, naming, test
  structure and seams, which fix after a failed verify.
- The phase list. The owner can change it afterwards.
- Branch names, commit messages, one commit per phase.
- The triage class of each review finding.
- Missing test data in the test environment, added through a seed script
  or through the app as a test account.

**Stops: the piece parks and waits for the owner**

- A product question: what users see, a business rule, money, risk, data,
  scope, or a change to something the owner decided in the plan. The agent
  writes its recommendation and never acts on it.
- Any credential, token or env value. The agent never asks for a value in
  chat and never prints one.
- Actions in an external service account (hosting, database, payments,
  email, GitHub settings).
- Anything that deletes or rewrites data, in any database.
- A new dependency the plan did not name (asked once per plan).
- Closing a piece with a BLOCKED criterion: needs the owner's written yes.
- Building in a fragile area without the owner's dated approval in the plan.

### Autonomous level readiness

<filled by /flow:setup: one line per item, "ready" with where it was found,
or "missing" with what to do>

- A test database separate from production:
- A way for the agent to log in without real credentials (test accounts):
- A safe place to run the app (a local test server or preview deployments):
- CI that runs tests, lint and build on every PR:
- A written merge rule naming what the agent may merge alone:
