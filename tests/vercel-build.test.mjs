// Run with: node --test tests/vercel-build.test.mjs
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { buildDecision, changedSinceDeployment, commitMessage } from "../workflow/prepare/scripts/vercel-build.mjs";

const script = join(dirname(dirname(fileURLToPath(import.meta.url))), "workflow/prepare/scripts/vercel-build.mjs");
let repo;
let first;
const git = (...args) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], {
    cwd: repo,
    encoding: "utf8",
  }).trim();

before(() => {
  repo = mkdtempSync(join(tmpdir(), "vercel-build-"));
  git("init", "-q");
  mkdirSync(join(repo, "src"));
  mkdirSync(join(repo, "docs"));
  writeFileSync(join(repo, "src/a.md"), "text that moves\n");
  git("add", ".");
  git("commit", "-qm", "first");
  first = git("rev-parse", "HEAD");
  git("mv", "src/a.md", "docs/a.md");
  git("commit", "-qm", "docs: move it [preview]");
});
after(() => rmSync(repo, { recursive: true, force: true }));

test("a preview builds only when the first line asks for one", () => {
  assert.equal(buildDecision({ env: "preview", message: "chore: build it [preview]" }).skip, false);
  assert.equal(buildDecision({ env: "preview", message: "feat: x" }).skip, true);
  assert.equal(buildDecision({ env: "preview", message: "docs: rule\n\nuse [preview]" }).skip, true);
});

test("production skips only a docs-only change", () => {
  assert.equal(buildDecision({ env: "production", files: ["docs/a.md", "README.md"] }).skip, true);
  assert.equal(buildDecision({ env: "production", files: ["docs/a.md", "src/a.ts"] }).skip, false);
  assert.equal(buildDecision({ env: "production", files: ["docs/a.md"], docsDirs: ["notes"] }).skip, false);
});

test("any doubt builds", () => {
  assert.equal(buildDecision({ env: "preview", message: null }).skip, false);
  assert.equal(buildDecision({ env: "production", files: null }).skip, false);
  assert.equal(buildDecision({ env: "production", files: [] }).skip, false);
  assert.equal(buildDecision({ env: undefined }).skip, false);
});

test("reads the message from Vercel, else from the clone", () => {
  assert.equal(commitMessage({ VERCEL_GIT_COMMIT_MESSAGE: "x" }, repo), "x");
  assert.match(commitMessage({}, repo), /\[preview\]/);
});

test("lists both sides of a move, from a subfolder too; unknown history is null", () => {
  for (const cwd of [repo, join(repo, "docs")]) {
    assert.deepEqual(changedSinceDeployment({ VERCEL_GIT_PREVIOUS_SHA: first }, cwd).sort(), ["docs/a.md", "src/a.md"]);
  }
  assert.equal(changedSinceDeployment({}, repo), null);
  assert.equal(changedSinceDeployment({ VERCEL_GIT_PREVIOUS_SHA: "1".repeat(40) }, repo), null);
});

test("the command exits 0 to skip and 1 to build", () => {
  const run = (env) => spawnSync(process.execPath, [script], { cwd: repo, env: { PATH: process.env.PATH, ...env } }).status;
  assert.equal(run({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_MESSAGE: "feat: x" }), 0);
  assert.equal(run({ VERCEL_ENV: "preview", VERCEL_GIT_COMMIT_MESSAGE: "feat: x [preview]" }), 1);
  assert.equal(run({ VERCEL_ENV: "production" }), 1);
  assert.equal(run({}), 1);
});
