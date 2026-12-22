#!/usr/bin/env node
/**
 * Vercel: does this commit need a build? Every build is billed by the minute,
 * and without this Vercel builds one for every push to every branch. One
 * script for every project that uses flow; turn it on in `vercel.json`:
 *
 *   "ignoreCommand": "node .claude/skills/prepare/scripts/vercel-build.mjs"
 *
 * Exit 0 skips the build, exit 1 builds. A crash exits 1, so it builds.
 *
 * - A preview builds only when the first line of its commit message contains
 *   `[preview]`. The body does not count, so a commit that explains the rule
 *   builds nothing.
 * - Production skips only when every file changed since its last deployment
 *   is docs (the rule of ci-scope.mjs; `CI_DOCS_DIRS` changes the folders).
 *   A project whose site is built from files in those folders must set
 *   `CI_DOCS_DIRS` in Vercel, or their changes would not go live.
 * - Any doubt builds: a message or history that cannot be read, another
 *   environment, no earlier deployment.
 *
 * Vercel runs it before installing anything: no dependencies.
 */
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DEFAULT_DOCS_DIRS, isDocsOnly } from "./ci-scope.mjs";

export const PREVIEW_MARKER = "[preview]";

export function asksForPreview(message) {
  return message.split("\n")[0].includes(PREVIEW_MARKER);
}

/** `message` and `files` are null when they could not be read. */
export function buildDecision({ env, message = null, files = null, docsDirs = DEFAULT_DOCS_DIRS }) {
  if (env === "preview") {
    if (message === null) return { skip: false, reason: "the commit message could not be read" };
    return asksForPreview(message)
      ? { skip: false, reason: `the commit asks for a preview (${PREVIEW_MARKER})` }
      : { skip: true, reason: `a preview builds only when the commit's first line contains ${PREVIEW_MARKER}` };
  }
  if (env === "production") {
    if (files === null) return { skip: false, reason: "could not compare with the last production deployment" };
    return isDocsOnly(files, docsDirs)
      ? { skip: true, reason: `only docs changed since the last production deployment (${files.length} files)` }
      : { skip: false, reason: "code changed since the last production deployment, or nothing did" };
  }
  return { skip: false, reason: `VERCEL_ENV is ${env || "unset"}` };
}

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60_000 });
}

/** Vercel's variable, else the clone's newest commit. */
export function commitMessage(env, cwd) {
  if (typeof env.VERCEL_GIT_COMMIT_MESSAGE === "string") return env.VERCEL_GIT_COMMIT_MESSAGE;
  try {
    return git(["log", "-1", "--format=%B", "HEAD"], cwd);
  } catch {
    return null;
  }
}

/**
 * Files changed since the last good deployment, or null on any doubt. Vercel
 * clones only the newest commits, so that one may have to be fetched.
 * `--no-renames` lists both sides of a move: a file moved from the code into
 * the docs still counts as code.
 */
export function changedSinceDeployment(env, cwd) {
  const previous = env.VERCEL_GIT_PREVIOUS_SHA;
  if (!previous || !/^[0-9a-f]{40}$/.test(previous)) return null;
  try {
    try {
      git(["cat-file", "-e", `${previous}^{commit}`], cwd);
    } catch {
      git(["fetch", "--quiet", "--no-tags", "--depth=1", "origin", previous], cwd);
    }
    // --no-relative: in a monorepo Vercel runs this inside the app's folder.
    return git(["diff", "--name-only", "--no-renames", "--no-relative", "-z", previous, "HEAD"], cwd)
      .split("\0")
      .filter(Boolean);
  } catch {
    return null;
  }
}

function main(env) {
  const docsDirs = env.CI_DOCS_DIRS ? env.CI_DOCS_DIRS.split(",").map((dir) => dir.trim()).filter(Boolean) : DEFAULT_DOCS_DIRS;
  const { skip, reason } = buildDecision({
    env: env.VERCEL_ENV,
    message: env.VERCEL_ENV === "preview" ? commitMessage(env) : null,
    files: env.VERCEL_ENV === "production" ? changedSinceDeployment(env) : null,
    docsDirs,
  });
  console.log(`${skip ? "Skip" : "Build"}: ${reason}.`);
  process.exit(skip ? 0 : 1);
}

if (process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))) main(process.env);
