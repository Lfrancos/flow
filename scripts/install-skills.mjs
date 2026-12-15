#!/usr/bin/env node
/**
 * Copies the flow workflow skills into a project's `.claude/skills/` and its
 * agents into `.claude/agents/`, so they travel with the repository: every
 * clone, teammate and cloud session gets them without installing anything.
 *
 *   node install-skills.mjs [project folder, default: the current folder] [--adopt <names|all>]
 *
 * A skill folder or agent file this script installed before is replaced
 * with the new copy. One with the same name that it did not install is left
 * alone and reported, so a project's own skill is never overwritten, unless
 * it is named with `--adopt` (comma-separated names, or `all`): then flow's
 * copy replaces it and flow manages it from then on. That is how a project
 * that once copied the workflow by hand moves onto flow; git keeps the old
 * text. What it installed is recorded in `.claude/skills/.flow.json`.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const skillSource = join(root, "workflow");
const agentSource = join(root, "agents");

function parseArgs(argv) {
  let project;
  let adopt = new Set();
  let adoptAll = false;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--adopt" || arg.startsWith("--adopt=")) {
      const value = arg === "--adopt" ? argv[++i] : arg.slice("--adopt=".length);
      if (!value) throw new Error("--adopt needs a comma-separated list of names, or all");
      if (value === "all") adoptAll = true;
      else for (const name of value.split(",")) if (name.trim()) adopt.add(name.trim());
    } else if (project === undefined) {
      project = arg;
    } else {
      throw new Error(`unexpected argument ${arg}`);
    }
  }
  return { project: resolve(project ?? process.cwd()), adopt, adoptAll };
}

/** Installs each item of one kind; returns what it installed, skipped, adopted and removed. */
function installKind({ names, source, target, ours, adopt, adoptAll, toPath }) {
  mkdirSync(target, { recursive: true });
  const installed = [];
  const skipped = [];
  const adopted = [];
  for (const name of names) {
    const destination = join(target, toPath(name));
    if (existsSync(destination) && !ours.has(name)) {
      if (!adoptAll && !adopt.has(name)) {
        skipped.push(name);
        continue;
      }
      adopted.push(name);
    }
    rmSync(destination, { recursive: true, force: true });
    cpSync(join(source, toPath(name)), destination, { recursive: true });
    installed.push(name);
  }
  // An item a newer version no longer ships is removed, only if this script put it there.
  const removed = [...ours].filter((name) => !names.includes(name));
  for (const name of removed) rmSync(join(target, toPath(name)), { recursive: true, force: true });
  return { installed, skipped, adopted, removed };
}

try {
  const { project, adopt, adoptAll } = parseArgs(process.argv.slice(2));
  if (!existsSync(join(project, ".git"))) {
    throw new Error(`${project} is not the root of a git repository`);
  }
  const version = readFileSync(join(skillSource, "VERSION"), "utf8").trim();
  const skillTarget = join(project, ".claude", "skills");
  const agentTarget = join(project, ".claude", "agents");
  const stampPath = join(skillTarget, ".flow.json");
  const before = existsSync(stampPath) ? JSON.parse(readFileSync(stampPath, "utf8")) : {};

  const skillNames = readdirSync(skillSource).filter((name) => statSync(join(skillSource, name)).isDirectory());
  const agentNames = existsSync(agentSource)
    ? readdirSync(agentSource).filter((name) => name.endsWith(".md")).map((name) => name.slice(0, -3))
    : [];
  const unknown = [...adopt].filter((name) => !skillNames.includes(name) && !agentNames.includes(name));
  if (unknown.length) throw new Error(`--adopt names nothing flow ships: ${unknown.join(", ")}`);

  const skills = installKind({
    names: skillNames,
    source: skillSource,
    target: skillTarget,
    ours: new Set(before.skills ?? []),
    adopt,
    adoptAll,
    toPath: (name) => name,
  });
  const agents = installKind({
    names: agentNames,
    source: agentSource,
    target: agentTarget,
    ours: new Set(before.agents ?? []),
    adopt,
    adoptAll,
    toPath: (name) => `${name}.md`,
  });

  writeFileSync(
    stampPath,
    `${JSON.stringify({ version, skills: skills.installed, agents: agents.installed }, null, 2)}\n`,
  );

  const list = (items) => items.join(", ") || "none";
  console.log(`flow ${version}${before.version && before.version !== version ? ` (was ${before.version})` : ""}`);
  console.log(`Skills installed (${skills.installed.length}): ${list(skills.installed)}`);
  console.log(`Agents installed (${agents.installed.length}): ${list(agents.installed)}`);
  const adopted = [...skills.adopted, ...agents.adopted];
  if (adopted.length) console.log(`Adopted, the project's own copy replaced (${adopted.length}): ${list(adopted)}`);
  const removed = [...skills.removed, ...agents.removed];
  if (removed.length) console.log(`Removed (${removed.length}): ${list(removed)}`);
  const skipped = [...skills.skipped, ...agents.skipped];
  if (skipped.length) {
    console.log(
      `Skipped, the project already has its own with this name (${skipped.length}): ${list(skipped)}. ` +
        "Rerun with --adopt <names> to let flow replace and manage them.",
    );
  }
} catch (error) {
  console.error(`install-skills: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}
