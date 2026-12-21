// Run with: node --test tests/ci-scope.test.mjs
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  STATUS_CONTEXT,
  isDocsFile,
  isDocsOnly,
  mergedPullFor,
  pushScope,
  recordedTree,
} from "../workflow/prepare/scripts/ci-scope.mjs";

const script = join(dirname(dirname(fileURLToPath(import.meta.url))), "workflow/prepare/scripts/ci-scope.mjs");
const SHA = "a".repeat(40);
const HEAD = "b".repeat(40);
const TREE = "c".repeat(40);
const OTHER_TREE = "d".repeat(40);
const pull = { number: 7, merged_at: "2026-12-21T16:00:00Z", merge_commit_sha: SHA, head: { sha: HEAD } };
const passed = (tree) => ({ context: STATUS_CONTEXT, state: "success", description: `tree ${tree}` });

test("docs files: Markdown, text and images under the docs folders, and root Markdown", () => {
  for (const file of ["docs/plans/x.md", "context/ui-rules.md", "README.md", "docs/img/a.png", ".claude/skills/ship/SKILL.md"]) {
    assert.equal(isDocsFile(file), true, file);
  }
});

test("code is never docs, wherever it sits", () => {
  for (const file of [
    "src/app/page.tsx",
    "docs/example.ts",
    ".claude/skills/prepare/scripts/ci-scope.mjs",
    "package.json",
    "notes.txt",
    "src/content/guide.md",
    ".github/workflows/ci.yml",
    "docs/data.json",
    "",
  ]) {
    assert.equal(isDocsFile(file), false, file);
  }
});

test("docs only needs every file to be docs, and at least one file", () => {
  assert.equal(isDocsOnly(["docs/a.md", "README.md"]), true);
  assert.equal(isDocsOnly(["docs/a.md", "src/a.ts"]), false);
  assert.equal(isDocsOnly([]), false);
  assert.equal(isDocsOnly(undefined), false);
});

test("custom docs folders replace the defaults", () => {
  assert.equal(isDocsFile("handbook/a.md", ["handbook"]), true);
  assert.equal(isDocsFile("docs/a.md", ["handbook"]), false);
});

test("the merged pull request must be exactly one, merged as this commit", () => {
  assert.equal(mergedPullFor([pull], SHA), pull);
  assert.equal(mergedPullFor([], SHA), null);
  assert.equal(mergedPullFor([pull, { ...pull, number: 8 }], SHA), null);
  assert.equal(mergedPullFor([{ ...pull, merged_at: null }], SHA), null);
  assert.equal(mergedPullFor([{ ...pull, merge_commit_sha: "e".repeat(40) }], SHA), null);
  assert.equal(mergedPullFor("nope", SHA), null);
});

test("the recorded tree is the newest status of our context, and only when it passed", () => {
  assert.equal(recordedTree([passed(TREE)]), TREE);
  assert.equal(recordedTree([passed(OTHER_TREE), passed(TREE)]), OTHER_TREE);
  assert.equal(recordedTree([{ context: "Vercel", state: "success", description: `tree ${TREE}` }]), null);
  assert.equal(recordedTree([{ ...passed(TREE), state: "failure" }, passed(TREE)]), null);
  assert.equal(recordedTree([{ ...passed(TREE), description: "tree nope" }]), null);
  assert.equal(recordedTree(null), null);
});

test("same code as the pull request passed: the merge skips", () => {
  const scope = pushScope({ tree: TREE, pulls: [pull], statuses: [passed(TREE)], sha: SHA });
  assert.equal(scope.alreadyTested, true);
});

test("another pull request reached the base in between: the merge runs everything", () => {
  const scope = pushScope({ tree: TREE, pulls: [pull], statuses: [passed(OTHER_TREE)], sha: SHA });
  assert.equal(scope.alreadyTested, false);
  assert.match(scope.reason, /base moved/);
});

test("any doubt runs everything", () => {
  assert.equal(pushScope({ tree: TREE, pulls: [], statuses: [passed(TREE)], sha: SHA }).alreadyTested, false);
  assert.equal(pushScope({ tree: TREE, pulls: [pull], statuses: [], sha: SHA }).alreadyTested, false);
  assert.equal(pushScope({ tree: "", pulls: [pull], statuses: [passed(TREE)], sha: SHA }).alreadyTested, false);
});

function repoWithMerge(changed) {
  const dir = mkdtempSync(join(tmpdir(), "ci-scope-"));
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: dir,
      encoding: "utf8",
      env: { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_SYSTEM: "/dev/null" },
    });
  const commit = (message) =>
    git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "--allow-empty", "-m", message);
  git("init", "-q", "-b", "main");
  writeFileSync(join(dir, "app.js"), "1\n");
  git("add", ".");
  commit("base");
  git("switch", "-q", "-c", "work");
  for (const [file, text] of Object.entries(changed)) {
    mkdirSync(dirname(join(dir, file)), { recursive: true });
    writeFileSync(join(dir, file), text);
  }
  git("add", ".");
  commit("work");
  git("switch", "-q", "main");
  git("-c", "user.name=t", "-c", "user.email=t@example.com", "merge", "-q", "--no-ff", "work", "-m", "merge");
  return dir;
}

function decide(dir, env) {
  return execFileSync("node", [script, "decide"], {
    cwd: dir,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
    env: { PATH: process.env.PATH, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_SYSTEM: "/dev/null", ...env },
  });
}

test("decide on a docs-only pull request", () => {
  const dir = repoWithMerge({ "docs/plan.md": "x\n" });
  try {
    assert.equal(decide(dir, { GITHUB_EVENT_NAME: "pull_request" }), "docs_only=true\nalready_tested=false\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("decide on a pull request that changes code", () => {
  const dir = repoWithMerge({ "docs/plan.md": "x\n", "app.js": "2\n" });
  try {
    assert.equal(decide(dir, { GITHUB_EVENT_NAME: "pull_request" }), "docs_only=false\nalready_tested=false\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("decide on a push with no way to ask GitHub runs everything", () => {
  const dir = repoWithMerge({ "app.js": "2\n" });
  try {
    assert.equal(decide(dir, { GITHUB_EVENT_NAME: "push" }), "docs_only=false\nalready_tested=false\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("decide outside a git repository runs everything", () => {
  const dir = mkdtempSync(join(tmpdir(), "ci-scope-empty-"));
  try {
    assert.equal(decide(dir, { GITHUB_EVENT_NAME: "pull_request" }), "docs_only=false\nalready_tested=false\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
