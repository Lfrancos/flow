## Workflow Adapter

<!-- flow adapter v1. Written by /flow:setup from what it found in this
repository. Edit any line by hand; the workflow skills read this section
first and follow it over their own defaults. A line marked (assumed) was
not found in the code: check it. -->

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
  Commit trailer: <lines every commit ends with, or "none">.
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
  are BLOCKED until a safe environment exists"; never production unless
  the Test database line below says the owner accepted it>.
- **Signed-in checks:** <how Claude signs in as a test user BY ITSELF from
  each place it runs, never seeing the password and never asking the
  owner: a login helper script that reads the test credentials (where
  the env file is present), and from a cloud session the CI job that
  signs in on a preview and prints `CHECK PASS|FAIL` lines (its file, how
  to start it by API, how to read its log); or "missing: /prepare sets it
  up">. The owner is asked to look only at how something looks or reads
  before it goes live, never to sign in for a check.
- **Test database:** <one of: `separate: <name of the development
  database or project>`; `real database, own risk: accepted by <owner>
  on <date>, "<their words>"`; `missing`>. Only the owner's dated
  words make the real database usable for checks. On the real database
  Claude reads, and adds only rows marked as tests (a `flow-test`
  prefix or the project's own marker); never changes or deletes
  existing rows; never changes the schema without that plan's dated
  approval; and removes its own test rows when the piece is done.
- **Evidence:** `docs/testing/reports/<date>-<slug>-<step>.md`.
- **Previews:** <how a preview deployment of a branch is built and
  found, for example "every push builds one; its URL is in the hosting
  check on the PR's head commit", or "only for a commit whose first line
  contains `[preview]`: when none serves the head's code, Claude pushes
  one empty commit `chore(preview): build the preview for <step>
  [preview]`", or "none">. Where previews cost money, one preview
  serves a batch of changes ready to look at together, inside a phase
  or in a chat, never one per small change.
- **CI:** <what runs on a PR and the check a merge waits for; whether a
  draft PR runs nothing (then ship marks the PR ready before waiting);
  what runs on a change to docs only; or "none: the local runs stand
  in">.
- **Automated review:** <a bot that reviews a PR once when it is marked
  ready, triaged once with the review loop's rules; or "none">.
- **Paid runs:** <what costs money each time it runs here, and any free
  monthly allowance: for example "each preview build is billed by build
  minutes; CI minutes beyond the plan's free allowance are billed"; or
  "none">. Claude runs a paid thing only when a check needs it: one
  preview per batch of changes, a ready PR's commits pushed together,
  once, small fixes from the same chat in one PR, and no run repeated on
  code that already passed it.
- **Tester:** <"the `tester` agent (`.claude/agents/tester.md`), after
  the review loop", or "none: verify runs again after a review fix">.
- **Design rules:** <the file every visual change follows, or "none">.
- **Shared pieces:** <where the list of the parts every screen reuses
  lives (menus, pickers, dialogs, forms), and the check that stops a
  second version if there is one; or "none yet: search the components
  folder">. Look here before making a new one.
- **Branch scan:** <the command `/resume` runs, or "the bundled
  script">.
- **Deleting merged branches:** <how branches the base already has are
  deleted on the owner's yes, for example "the `Delete merged branches`
  workflow, which Claude starts", or "the owner runs the command
  `/resume` gives">.
- **Living docs:** `context/<area>.md` say how each area works today.
  A change that makes a line there or in this file false fixes that line
  in the same PR.
- **Decision log:** `docs/decisions/DECISIONS.md`, append-only, one entry
  per durable decision.
- **Review triage log:** `REVIEW_TRIAGE_LOG.md`.
- **Merging:** Claude merges. Three things stop a merge and nothing
  else: a red gate (tests, verify, review, CI), which Claude fixes
  without asking; something only the owner can do or see that is still
  open (a key to add, an unanswered question, a "Before it goes live"
  check the plan names); and no go-ahead yet. The go-ahead is the plan's
  `**Merge:**` line, set in the interview, or the owner saying "merge"
  in the chat.
- **What a merge does here:** <for example "merging into `main` puts the
  change live for every user within minutes", or "nothing is deployed
  automatically">.
- **Production approval gate:** <how a change to the real database's
  structure reaches production without the owner's computer: for example
  "the `Production schema push` GitHub workflow; Claude starts it on the
  owner's written go, environment `production-database`, master only";
  or "none: `/prepare` can set one up">.
- **Production check:** <how to tell the live site is healthy after a
  merge: the deployment to watch and a URL that must answer, for Vercel
  the team and project ids the `ship` skill's check reads; or "none">.
- **Undo after a broken merge:** <"a revert PR", or "instant rollback
  through the <hosting> tools, then a revert PR">.
- **Small fixes:** <when a fix asked for in a chat, with no plan,
  merges without the owner: for example "CI green on the final commit,
  a test for the change, and a preview check; never in a sensitive
  area"; or "its PR waits for the owner's go">.
- **Unattended runs:** <"none: `/drive` starts only from a chat with
  the owner", or the wake-up check command, the claim command, and what
  must be done before an unattended run may take a piece>.
- **Questions to the owner:** only where the answer changes something
  and the owner can judge it: what users see, a business rule, money,
  risk to real data, a sensitive area, a look before something goes
  live. Never a technical choice. Each one says in plain words what is
  being decided, what could go wrong, and what Claude recommends.

### Sensitive areas

Places where a mistake costs money, locks people out or loses data. The
interview asks about them once, in plain words, before anything is
built: what will be touched, what could go wrong, whether Claude may
build it, and whether Claude may merge it alone or the owner looks
first. The answer is a dated Decision in the plan. Nothing here is built
without that Decision, and nobody is asked a second time at the merge.

<one line per area found, with its paths, why it is sensitive, and its
tier: Claude builds and merges it alone (for example a schema change
that only adds); Claude builds it with the owner's dated approval and
merges it; or Claude builds it with that approval and the PR waits for
the owner's go. For example authentication, payments, email sending,
webhooks, the database schema, scheduled jobs, secrets>

### What the agent decides alone, and where it stops

A plan's own interview can add to these lists, never remove a stop.

**Decides alone and writes down the reason**

- Every technical choice: how to build it, file layout, naming, test
  structure and seams, which fix after a failed verify.
- The phase list. The owner can change it afterwards.
- Branch names, commit messages, one commit per phase.
- Merging a piece once its gates pass and its go-ahead exists.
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
- Building in a sensitive area without the owner's dated approval in the plan.
- A "Before it goes live" check the plan names: the owner looks, then
  Claude merges.

### Ready for /drive

What Claude needs to do the whole job alone with `/drive`.

<filled by /flow:setup: one line per item, "ready" with where it was found,
or "missing" with what to do>

Each line says where it was checked: on the computer, in the cloud, or
both. `/prepare` walks the owner through any line that is missing.

- GitHub access: push and pull requests from the computer, and from
  cloud sessions (the Claude GitHub App installed on the account or
  organization that owns the repository):
- A test database separate from production, reachable from every place
  Claude runs (local env, cloud environment, preview deployments):
- A way for the agent to log in without real credentials (test accounts),
  by itself from every place it runs, the cloud included (a CI job that
  signs in when the password lives only in CI secrets):
- A safe place to run the app (a local test server or preview deployments):
- CI that runs tests, lint and build on every PR:
- Paid runs kept to what a check needs: CI skips draft PRs, cancels a
  run when a newer push to the same PR arrives, caches dependencies and
  the build, runs the docs check alone for a docs-only change, and on a
  merge runs in full only when the code differs from what its PR passed
  (flow's `ci-scope.mjs`; the base's run is never dropped or made
  nightly); previews build only when asked for (on Vercel, flow's
  `vercel-build.mjs` as the `ignoreCommand` in `vercel.json`):
- A production approval gate, if the product changes its database's
  structure (Claude starts it once the owner approves from his phone):
