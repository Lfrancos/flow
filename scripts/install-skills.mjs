#!/usr/bin/env node
/**
 * Copies the flow workflow skills into a project's `.claude/skills/`, so
 * they travel with the repository: every clone, teammate and cloud session
 * gets them without installing anything.
 *
 *   node install-skills.mjs [project folder, default: the current folder]
 *
 * A skill folder this script installed before is replaced with the new
 * copy. A folder with the same name that it did not install is left alone
 * and reported, so a project's own skill is never overwritten. What it
 * installed is recorded in `.claude/skills/.flow.json`.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const source = join(dirname(dirname(fileURLToPath(import.meta.url))), "workflow");
const project = resolve(process.argv[2] ?? process.cwd());
const target = join(project, ".claude", "skills");
const stampPath = join(target, ".flow.json");

try {
  if (!existsSync(join(project, ".git"))) {
    throw new Error(`${project} is not the root of a git repository`);
  }
  const version = readFileSync(join(source, "VERSION"), "utf8").trim();
  const names = readdirSync(source).filter((name) => statSync(join(source, name)).isDirectory());
  const before = existsSync(stampPath) ? JSON.parse(readFileSync(stampPath, "utf8")) : { skills: [] };
  const ours = new Set(before.skills);

  mkdirSync(target, { recursive: true });
  const installed = [];
  const skipped = [];
  for (const name of names) {
    const destination = join(target, name);
    if (existsSync(destination) && !ours.has(name)) {
      skipped.push(name);
      continue;
    }
    rmSync(destination, { recursive: true, force: true });
    cpSync(join(source, name), destination, { recursive: true });
    installed.push(name);
  }
  // A skill a newer version no longer ships is removed, only if this script put it there.
  const removed = before.skills.filter((name) => !names.includes(name));
  for (const name of removed) rmSync(join(target, name), { recursive: true, force: true });

  writeFileSync(stampPath, `${JSON.stringify({ version, skills: installed }, null, 2)}\n`);

  console.log(`flow ${version}${before.version && before.version !== version ? ` (was ${before.version})` : ""}`);
  console.log(`Installed (${installed.length}): ${installed.join(", ") || "none"}`);
  if (removed.length) console.log(`Removed (${removed.length}): ${removed.join(", ")}`);
  if (skipped.length) {
    console.log(`Skipped, the project already has its own skill with this name (${skipped.length}): ${skipped.join(", ")}`);
  }
} catch (error) {
  console.error(`install-skills: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
