#!/usr/bin/env node
import { existsSync, lstatSync, mkdirSync, readdirSync, readlinkSync, rmSync, statSync, symlinkSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const HOME = homedir();

const TARGETS = {
  claude: join(HOME, ".claude", "skills"),
  codex: join(HOME, ".codex", "skills"),
  agents: join(HOME, ".agents", "skills"),
  opencode: join(HOME, ".config", "opencode", "skills"),
  gemini: join(HOME, ".gemini", "config", "skills"),
};

const argv = process.argv.slice(2);
const DRY_RUN = argv.includes("--dry-run");
const OWN_ONLY = argv.includes("--own-only");
const FORCE = argv.includes("--force");
const STATUS = argv.includes("--status");
const UNINSTALL = argv.includes("--uninstall");
const targetArg = argv.find((a) => a.startsWith("--target="))?.slice("--target=".length);
const selectedTargets = targetArg ? targetArg.split(",") : ["claude", "codex", "agents", "opencode", "gemini"];

function collectSkills() {
  const dirs = [join(ROOT, "skills")];
  if (!OWN_ONLY) dirs.push(join(ROOT, "vendor"));

  const skills = new Map();
  for (const base of dirs) {
    if (!existsSync(base)) continue;
    for (const entry of readdirSync(base).sort()) {
      const full = join(base, entry);
      if (statSync(full).isDirectory() && existsSync(join(full, "SKILL.md"))) {
        skills.set(entry, full);
      }
    }
  }
  return skills;
}

const skills = collectSkills();

for (const key of selectedTargets) {
  const destBase = TARGETS[key];
  if (!destBase) {
    console.error(`Unknown target '${key}'. Valid: ${Object.keys(TARGETS).join(", ")}`);
    process.exit(1);
  }

  let linked = 0;
  let skipped = 0;
  let removed = 0;

  if (!DRY_RUN && !STATUS && !UNINSTALL) {
    mkdirSync(destBase, { recursive: true });
  }

  for (const [name, src] of skills) {
    const dest = join(destBase, name);
    const exists = existsSync(dest) || (() => {
      try {
        lstatSync(dest);
        return true;
      } catch {
        return false;
      }
    })();

    if (UNINSTALL) {
      if (exists && lstatSync(dest).isSymbolicLink() && readlinkSync(dest).startsWith(ROOT)) {
        if (!DRY_RUN) rmSync(dest, { force: true });
        removed++;
      }
      continue;
    }

    if (STATUS) {
      if (exists && lstatSync(dest).isSymbolicLink() && readlinkSync(dest) === src) {
        linked++;
      } else {
        skipped++;
      }
      continue;
    }

    if (exists) {
      const st = lstatSync(dest);
      if (st.isSymbolicLink() && readlinkSync(dest) === src) {
        linked++;
        continue;
      }
      if (!FORCE) {
        skipped++;
        continue;
      }
      if (!DRY_RUN) rmSync(dest, { recursive: true, force: true });
    }

    if (!DRY_RUN) symlinkSync(src, dest);
    linked++;
  }

  if (UNINSTALL) {
    console.log(`${key.padEnd(10)} ${destBase}  removed=${removed}${DRY_RUN ? " (dry-run)" : ""}`);
  } else if (STATUS) {
    console.log(`${key.padEnd(10)} ${destBase}  linked=${linked}/${skills.size}  other/missing=${skipped}`);
  } else {
    console.log(`${key.padEnd(10)} ${destBase}  linked=${linked}  kept-existing=${skipped}${DRY_RUN ? " (dry-run)" : ""}`);
  }
}

if (!STATUS && !UNINSTALL) {
  console.log(`\nTip: Pass --force to replace non-lestack folders with symlinks, or --own-only for only lestack's own skills.`);
}
