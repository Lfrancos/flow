#!/usr/bin/env node
/**
 * CI: how much of the job does this run need? One script for every project
 * that uses flow, so the rules that keep paid CI minutes down live in one
 * place. It never drops a check: it only skips a repeat, and any doubt (git
 * fails, the GitHub API fails, something looks odd) runs everything.
 *
 * Two things fail the step instead, loudly, so nobody mistakes them for a
 * skip: this file missing from the checkout (a project that removed flow, or
 * a flow version that moved it: fix the path in the workflow), and Node
 * unable to start it (a Node older than 18, which has no `fetch`).
 *
 *   node .claude/skills/prepare/scripts/ci-scope.mjs decide >> "$GITHUB_OUTPUT"
 *   node .claude/skills/prepare/scripts/ci-scope.mjs record [--full]
 *
 * `decide` prints two lines for `$GITHUB_OUTPUT`, with the reason on stderr:
 *
 * - `docs_only=true` on a pull request whose every changed file is docs
 *   (Markdown, text or images under the docs folders, or a root `*.md`).
 *   The job then runs the docs check alone, or nothing.
 * - `already_tested=true` on a push to the base branch whose code is
 *   EXACTLY the code its pull request already passed CI on. The pull
 *   request's run tests the merge of the branch into the base; `record`
 *   saves that merge's tree hash as a commit status on the PR's head. When
 *   the pushed commit has the same tree hash, nothing new exists to test,
 *   so the job skips its steps. When another pull request reached the base
 *   between that run and the merge, the hashes differ and the job runs in
 *   full, at once: two changes that pass alone and break together are
 *   caught on the merge, never a day later.
 *
 * `record` runs as the LAST step of a pull request run, after every check
 * passed. It saves the tree when the run was a full one (`--full`) or when
 * the whole pull request is docs only (its code is the base's, which was
 * tested). A project with its own, wider docs-only rule (for example "this
 * push added docs onto a head that passed") passes `--full` only for a run
 * that really ran everything.
 *
 * The workflow needs `fetch-depth: 2` on checkout (the merge commit and its
 * parents), `permissions:` `pull-requests: read` for `decide` and
 * `statuses: write` for `record`, and
 * `GITHUB_TOKEN` in the step's environment. Docs folders can be changed
 * with `CI_DOCS_DIRS` (comma-separated, default below).
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const STATUS_CONTEXT = "flow/ci-tested-tree";
export const DEFAULT_DOCS_DIRS = ["docs", "context", ".claude/skills", ".claude/agents"];
const DOCS_EXTENSIONS = new Set([".md", ".mdx", ".txt", ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"]);

function extension(path) {
  const name = path.slice(path.lastIndexOf("/") + 1);
  const dot = name.lastIndexOf(".");
  return dot <= 0 ? "" : name.slice(dot).toLowerCase();
}

/** A file whose change cannot alter what the tests, the lint or the build see. */
export function isDocsFile(path, docsDirs = DEFAULT_DOCS_DIRS) {
  if (typeof path !== "string" || path === "") return false;
  if (!DOCS_EXTENSIONS.has(extension(path))) return false;
  if (!path.includes("/")) return extension(path) === ".md";
  return docsDirs.some((dir) => path.startsWith(`${dir.replace(/\/+$/, "")}/`));
}

/** True only for a non-empty list made of docs files alone. */
export function isDocsOnly(files, docsDirs = DEFAULT_DOCS_DIRS) {
  return Array.isArray(files) && files.length > 0 && files.every((file) => isDocsFile(file, docsDirs));
}

/** The one merged pull request whose merge commit is `sha`, or null on any doubt. */
export function mergedPullFor(pulls, sha) {
  if (!Array.isArray(pulls)) return null;
  const merged = pulls.filter((pull) => pull && pull.merged_at && pull.merge_commit_sha === sha);
  if (merged.length !== 1) return null;
  const head = merged[0].head && merged[0].head.sha;
  return typeof head === "string" && head.length >= 40 ? merged[0] : null;
}

/** The tree the newest `record` saved on a commit, or null. `statuses` is GitHub's list, newest first. */
export function recordedTree(statuses, context = STATUS_CONTEXT) {
  if (!Array.isArray(statuses)) return null;
  const newest = statuses.find((status) => status && status.context === context);
  if (!newest || newest.state !== "success") return null;
  const match = /^tree ([0-9a-f]{40,64})$/.exec(newest.description ?? "");
  return match ? match[1] : null;
}

/** The decision for a push to the base branch. */
export function pushScope({ tree, pulls, statuses, sha, context = STATUS_CONTEXT }) {
  if (!tree) return { alreadyTested: false, reason: "could not read this commit's tree" };
  const pull = mergedPullFor(pulls, sha);
  if (!pull) return { alreadyTested: false, reason: "this commit is not the merge of exactly one pull request" };
  const tested = recordedTree(statuses, context);
  if (!tested) return { alreadyTested: false, reason: `PR #${pull.number} has no passing run recorded on its head` };
  if (tested !== tree) {
    return {
      alreadyTested: false,
      reason: `the base moved after PR #${pull.number} was tested (tested tree ${tested.slice(0, 12)}, merged tree ${tree.slice(0, 12)})`,
    };
  }
  return { alreadyTested: true, reason: `PR #${pull.number} passed CI on exactly this code (tree ${tree.slice(0, 12)})` };
}

function git(args) {
  return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function docsDirsFrom(env) {
  const raw = (env.CI_DOCS_DIRS ?? "").split(",").map((dir) => dir.trim()).filter(Boolean);
  return raw.length > 0 ? raw : DEFAULT_DOCS_DIRS;
}

/** The files a pull request changes: the merge commit against its first parent (the base). */
function pullRequestFiles() {
  return git(["diff", "--name-only", "HEAD^1", "HEAD"]).split("\n").filter(Boolean);
}

async function github(env, method, path, body) {
  const { GITHUB_REPOSITORY: repository, GITHUB_TOKEN: token } = env;
  if (!repository || !token) throw new Error("GITHUB_REPOSITORY or GITHUB_TOKEN is missing");
  const api = env.GITHUB_API_URL || "https://api.github.com";
  const response = await fetch(`${api}/repos/${repository}/${path}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${method} ${path}`);
  return response.json();
}

function eventPayload(env) {
  try {
    return JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, "utf8"));
  } catch {
    return {};
  }
}

async function decide(env) {
  const event = env.GITHUB_EVENT_NAME;
  if (event === "pull_request") {
    const files = pullRequestFiles();
    const docsDirs = docsDirsFrom(env);
    for (const file of files) console.error(`${isDocsFile(file, docsDirs) ? "docs" : "code"}  ${file}`);
    const docsOnly = isDocsOnly(files, docsDirs);
    console.error(docsOnly ? "Every changed file is docs." : "The pull request changes code: run everything.");
    return { docsOnly, alreadyTested: false };
  }
  if (event === "push") {
    const sha = env.GITHUB_SHA || git(["rev-parse", "HEAD"]);
    const tree = git(["rev-parse", "HEAD^{tree}"]);
    const pulls = await github(env, "GET", `commits/${sha}/pulls?per_page=100`);
    const pull = mergedPullFor(pulls, sha);
    const statuses = pull ? await github(env, "GET", `commits/${pull.head.sha}/statuses?per_page=100`) : [];
    const scope = pushScope({ tree, pulls, statuses, sha, context: env.CI_SCOPE_CONTEXT || STATUS_CONTEXT });
    console.error(scope.alreadyTested ? `Skip: ${scope.reason}.` : `Run everything: ${scope.reason}.`);
    return { docsOnly: false, alreadyTested: scope.alreadyTested };
  }
  console.error(`Event ${event ?? "(none)"}: run everything.`);
  return { docsOnly: false, alreadyTested: false };
}

async function record(env, full) {
  if (env.GITHUB_EVENT_NAME !== "pull_request") {
    console.error("Not a pull request run: nothing to record.");
    return;
  }
  const head = eventPayload(env).pull_request?.head?.sha;
  if (!head) throw new Error("the event has no pull request head");
  if (!full && !isDocsOnly(pullRequestFiles(), docsDirsFrom(env))) {
    console.error("Not a full run, and the pull request changes code: nothing recorded.");
    return;
  }
  const tree = git(["rev-parse", "HEAD^{tree}"]);
  await github(env, "POST", `statuses/${head}`, {
    state: "success",
    context: env.CI_SCOPE_CONTEXT || STATUS_CONTEXT,
    description: `tree ${tree}`,
  });
  console.error(`Recorded tree ${tree.slice(0, 12)} as tested on ${head.slice(0, 12)}.`);
}

async function main(argv, env) {
  const [mode, ...rest] = argv;
  if (mode === "decide") {
    let result = { docsOnly: false, alreadyTested: false };
    try {
      result = await decide(env);
    } catch (error) {
      console.error(`Could not decide (${error.message}): run everything.`);
    }
    console.log(`docs_only=${result.docsOnly}`);
    console.log(`already_tested=${result.alreadyTested}`);
    return;
  }
  if (mode === "record") {
    try {
      await record(env, rest.includes("--full"));
    } catch (error) {
      // A missing record only means the merge runs CI in full: never fail a green run for it.
      console.error(`::warning::Could not record the tested tree (${error.message}). The merge will run CI in full.`);
    }
    return;
  }
  console.error("Usage: ci-scope.mjs decide | record [--full]");
  process.exitCode = 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  await main(process.argv.slice(2), process.env);
}
