---
name: setup
description: Prepare a repository for the flow workflow by reading the codebase instead of interviewing the owner. Copies the workflow commands (/resume, /ux-audit, /align, /slice, /build, /verify, /review-loop, /ship, /drive, /wrap, /park, /prepare) into the project so they also work in cloud sessions, finds the stack, commands, tests, base branch, CI, hosting, database and sensitive areas, then writes the Workflow Adapter into AGENTS.md, the plans board, the decision log, the review triage log and first living docs, and reports in plain language what is missing for the autonomous level (GitHub access from the computer and the cloud, a development database, a test user, a safe place to run the app), which /prepare then sets up with the owner. Use when the user runs /flow:setup, asks to install or set up the workflow in a project ("instala flow", "prepara el proyecto"), or when another flow skill finds no Workflow Adapter. Safe to run again; it updates what it wrote and keeps hand edits.
---

# Setup

Run once per repository, before any other flow skill. The answers come
from the code. The owner is asked nothing the repository can answer, and
at most one message of questions at the end.

**Who you are talking to.** Assume the owner is not a programmer. Every
message to them uses everyday words: say "the list of what to do next",
not "the board"; "a safe copy of your data to test on", not "a test
database". No file paths, commands or jargon in the message unless they
ask for the technical detail, and then give it. The files you write stay
precise and technical: agents read those.

The templates are in `${CLAUDE_SKILL_DIR}/templates/`: `adapter.md`,
`board.md`, `decisions.md`, `triage-log.md`, `flow-update.yml`.

**Where flow is.** `${CLAUDE_PLUGIN_ROOT}` below is the folder of the
installed plugin. In a cloud session, where marketplace plugins do not
load, clone the plugin instead (`git clone --depth 1
https://github.com/Lfrancos/flow <scratch>/flow`), read this file from
there, and use that folder wherever this file says
`${CLAUDE_PLUGIN_ROOT}` (and its `skills/setup` folder for
`${CLAUDE_SKILL_DIR}`).

## 0. Check the ground

- The folder is a git repository with at least one commit. If not, say so
  and stop: the workflow lives on branches and pull requests.
- GitHub access, checked, not assumed: the remote and the account or
  organization that owns it; `gh` installed and logged in; the logged-in
  user can push (`gh api repos/<owner>/<repo> --jq .permissions`, and
  `git push --dry-run origin HEAD`). In a cloud session, whether the
  session's GitHub access reaches this repository: a repository owned by
  an organization or a second account needs the Claude GitHub App
  installed there too. Without access the skills still write plans and
  commits, but cannot open PRs or merge. Report each gap as a readiness
  item (step 2.8) with the exact fix; do not stop.
- The working tree: if it has uncommitted changes, leave them alone and
  say so. Setup stages only the files it writes.
- If `AGENTS.md` already has a `## Workflow Adapter` section, this is a
  rerun: read it first, keep every line the owner edited, and change only
  what the code now contradicts. List each change in the final message.

## 1. Read the codebase, without asking

Read until each line below has an answer with a file path as its source,
or is marked "not found". Use sub-agents for a large repository, one per
group, and keep only their conclusions. Never open or print the values in
env files, key files or secrets: read variable **names** only (from
`.env.example`, from code that reads `process.env` or its equivalent, or
with a command that prints the part before `=`).

**What it is**
- What the product does and for whom (README, landing copy, the main
  routes or commands).
- The stack: languages, framework, package manager, runtime version.
- The directory layout and where each kind of code lives.
- The data model: database engine, ORM or schema files, migration approach.

**How it is worked on**
- The base branch (`git symbolic-ref refs/remotes/origin/HEAD`), branch
  names in use, and the commit message style of the last 30 commits.
- The commands: install, dev server, tests (all, and one file), lint,
  typecheck, build. Take them from the manifest's scripts, a Makefile, CI
  files. Run the test command once and record the result and the time. A
  red or missing suite is reported, never fixed here.
- Tests: the framework, where test files live, what they are written
  against, and whether any test reaches a real database or the network.
- CI: workflow files, what runs on a PR, required checks if `gh` can read
  them.
- What costs money per run: preview builds, CI minutes (a private
  repository has a monthly free allowance; `gh` can show this month's
  use), scheduled jobs that run every few minutes. For CI, note which of
  these it already does: skips draft PRs, cancels a run when a newer
  push arrives, caches dependencies and the build, runs the docs check
  alone for a docs-only change, does not repeat the tests on a merge
  whose code its PR already passed. Write the adapter's "Paid runs" line
  from this, and the "Ready for /drive" line on paid runs with what is
  missing. Report, never change CI here: `/prepare` offers the fixes.
- The language the existing docs, comments and commits are written in.
- The owner: `git config user.name`, and the top author of `git shortlog -sn`.

**Where it runs**
- Hosting and deploys (config files for Vercel, Netlify, Fly, Docker,
  cloud provider files), whether every push builds a preview (on Vercel:
  no `ignoreCommand` in `vercel.json`; that costs build minutes, so name
  it as missing in the "Ready for /drive" line on paid runs), and which branch
  deploys to production. Settle what a merge into the base branch does
  (goes live for every user at once, or nothing until someone deploys)
  and how to tell the live site is healthy afterwards (a deployment
  status to read, a public URL that must answer).
- Env variable names, grouped by what they are for.
- Which database a local dev server would use. If the local env file
  points at production, or you cannot tell, write "not safe: assume
  production" for real-app checks. Never start the app to find out.
- Whether a development database separate from the real one exists, and
  whether every place Claude runs reaches it: the local env, the cloud
  session's environment, preview deployments, CI. Compare only the
  non-secret part (a URL's host, a project id), never a key or password. Two places on the same
  project are one database. Set the adapter's "Test database" line from
  this; never write "own risk" here: only the owner can accept that.
- Any existing test environment: a second env file, a seed script, test
  accounts, a test login route.

**What is sensitive**
- Paths that handle authentication and sessions, payments and billing,
  email and notifications, webhooks and other callbacks from external
  services, the database schema and migrations, scheduled jobs, admin or
  cross-tenant code, secrets, and any script that writes to a database or
  calls an external service.
- Rules the code already follows that a newcomer would break (an
  authorization helper every route uses, a date helper, a naming rule).
  Cite two or three call sites each.

**What is in flight**
- Open branches and PRs, TODO and FIXME counts by area, any existing
  plans, roadmap or issue list, and existing `AGENTS.md`, `CLAUDE.md`,
  `README.md`, `docs/` and `context/` content.

## 2. Write the files

Work on a new branch `docs/flow-setup` from the base branch. Write in the
language found in step 1. Never overwrite a file that exists: add to it,
or leave it and say why.

0. **The workflow commands.** Run, from the repository root:
   `node "${CLAUDE_PLUGIN_ROOT}/scripts/install-skills.mjs"`.
   It copies the workflow skills into `.claude/skills/` and the `tester`
   agent into `.claude/agents/`, and records them in
   `.claude/skills/.flow.json`. They are part of the repository from
   then on, so a cloud session, a teammate or a scheduled run gets them
   with the clone and nobody installs anything. It never overwrites a
   skill the project already had under the same name: it prints those as
   skipped, and you report each one. If `.gitignore` ignores `.claude/`
   (`git check-ignore .claude/skills`), stage these files with
   `git add -f` and say so in the report. On a rerun the same command
   updates the copies to the installed plugin's version.

   **A project that copied the workflow by hand earlier** (skipped names
   that are flow's own commands, such as `build` or `ship`, often with
   project rules written inside them): those copies stop it from ever
   getting flow's updates. Compare each with flow's version. Everything
   in them that belongs to this project only (its commands, paths,
   decision numbers, hosting ids, preview rules, extra steps) moves into
   the adapter's lines, so nothing the project relies on is lost; a
   general improvement flow lacks goes in the report as something to
   add to flow itself. Then rerun the installer with
   `--adopt <those names>`: flow's copies replace them and are managed
   by flow from then on. Do this only with the owner's yes, given after
   the report names each copy and what moved where.

   **Updates.** Copy `templates/flow-update.yml` to
   `.github/workflows/flow-update.yml`, unless the project has it. It is
   flow's own updater, not the project's CI: once a week it opens a pull
   request when flow has a new version, so a change made to the workflow
   for one project reaches every project. If `.gitignore` ignores
   `.github/`, stage it with `git add -f`. Say in the report that it
   needs the repository setting "Allow GitHub Actions to create and
   approve pull requests" to open that pull request.

1. **`AGENTS.md`.** If missing, create it with short sections: The Stack,
   Commands, Critical rules (the rules found under "What is sensitive"),
   Environment variables (names only), Tests, Deployment, Sensitive areas,
   and a task-based reading guide pointing at the `context/` files. If it
   exists, keep its content and add only what is missing. Then add the
   `## Workflow Adapter` section from `templates/adapter.md`, every
   `<placeholder>` replaced with what was found. Mark a line `(assumed)`
   when the code did not settle it. Fill "Ready for /drive"
   from step 1: "ready" with the path that proves it, or "missing" with
   one line on what to do.
2. **`CLAUDE.md`.** If missing, create it with the single line `@AGENTS.md`
   so Claude Code loads the rules. If it exists and does not mention
   `AGENTS.md`, add that line at the top and keep the rest.
3. **`docs/plans/README.md`** from `templates/board.md`, and an empty
   `docs/plans/done/` (with a `.gitkeep`). Seed the board from "What is in
   flight": each existing plan or roadmap item gets a row under Next, each
   open branch with unmerged work a row under Now, small TODOs worth
   keeping go to Loose ends with today's date. Invent no work.
4. **`docs/decisions/DECISIONS.md`** from `templates/decisions.md`. Add
   one entry for each deliberate inconsistency found in step 1 only when
   the code or a commit message states the reason; never guess a reason.
5. **`REVIEW_TRIAGE_LOG.md`** from `templates/triage-log.md`.
6. **`docs/testing/reports/.gitkeep`**.
7. **`context/`**, the living docs, when the folder does not exist:
   `project-overview.md` (what the product is, its main areas, the live
   URL if found) and `architecture.md` (stack, directory layout, data
   model, how a request flows). Facts with file paths, one or two pages
   each. Add one more file per large area only when step 1 found rules
   specific to it. Where the project already keeps such docs elsewhere,
   point the adapter's "Living docs" line at them instead of copying.
8. **`docs/plans/drive-readiness.md`**, only when at least one
   readiness item is missing: a plan in the template's shape, status
   `📋 Next — written by setup; next: /prepare`, whose Current State
   lists each missing item with what was found and where (on the
   computer, in the cloud), and whose Overview says what each one buys
   (the test database lets the agent try things without touching real
   data, GitHub access lets it publish without the owner pressing
   anything, and so on). Add its row at the top of Now: until it is
   closed, every other plan stops short of what it needs. The `prepare`
   skill closes it with the owner, step by step.

## 3. Check and commit

- Every path cited in the files exists (`git ls-files` or a file read).
- No secret value, token or connection string is in any written file.
- The adapter's commands are the ones that ran in step 1.
- Commit only the files written: `docs(workflow): set up the flow
  workflow`. Do not push yet: the owner reads the report first (step 4),
  and step 5 publishes it when they accept.

## 4. Report

One message, short:

- **What was found**, in five or six lines: the product, the stack, the
  test result, where it deploys, the sensitive areas.
- **What was written**: the files, and the branch.
- **Assumed, check these**: each `(assumed)` line of the adapter.
- **Risks seen**, at most three (a dev server that points at production,
  no tests, secrets committed to git). Facts only; fix nothing here.
- **Letting Claude do the whole job (`/drive`)**: ready, or what is
  missing, each item in one everyday sentence that says what it is and
  what it is for. When something is missing, say that Claude will walk
  them through it, step by step, with `/prepare`, and that until then
  Claude will not try to work on their real database: it asks first.
- **How publishing works here**: one sentence on what happens when a
  change is merged (for example "it goes live for your users within
  minutes"), and that Claude merges once its checks pass unless the plan
  says the owner looks first.
- **Using it from the cloud**: say that the commands now live inside the
  project, so as soon as they accept, the commands work in a cloud
  session with nothing to install.
- Then at most one message of questions, only for what the code could not
  answer and the workflow cannot run without. Each has a default the
  adapter already holds, so no answer is needed to continue.
- Last line: the one thing to do next, in plain words: say "accept it"
  and you will save it into the project; they press nothing on GitHub.

## 5. When the owner accepts

"Accept it", "yes", "ok" or any plain yes is the go-ahead. Setup then
publishes its own change, start to finish. The owner is never sent to
GitHub to press a button.

1. **With a GitHub remote and `gh`:** push `docs/flow-setup`, open a pull
   request titled `docs(workflow): set up the flow workflow` with the
   report of step 4 as its body, and wait for its checks. When they
   pass, or the repository has none, squash-merge it and delete the
   branch (`gh pr merge --squash --delete-branch`), then switch to the
   base branch and pull.
2. **Without a remote or without `gh`:** switch to the base branch and
   merge `docs/flow-setup` into it (`git merge --ff-only`, or a normal
   merge when the base moved), then delete the branch. If there is a
   remote, push the base branch.
3. **If a check fails or GitHub refuses the merge** (a required review,
   a protected branch): do not force it. A failing check on a change
   that only adds documents is almost always a problem that was already
   there: say so in plain words, with what failed. For a required
   review, tell the owner in one sentence that this project asks a
   person to approve each change, give the link, and say what to press.
   That is the only case in which they go to GitHub.

Then one short message: it is saved, the commands are ready here and in
the cloud, and the next thing to do. When a readiness item is missing,
that is `/prepare` (in this chat or a new one): Claude sets up with them
what is missing, doing itself everything it can. Otherwise, open a new
chat and type `/resume`. If the adapter says a merge puts the site live, add that this
change only added documents, so nothing the users see has changed.

If the owner asks for changes instead of accepting, make them on the
branch, commit, and report again.

## Rules

- Read values of secrets never; names only.
- Never start the app, run a migration, a seed, or any script that writes
  to a database or calls an external service.
- Never change application code, CI or settings. Setup writes docs, the
  workflow commands and flow's own updater only.
- A fact not found is written as "not found", never guessed.
