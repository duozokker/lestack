#!/usr/bin/env node
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";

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

// Opt-in global working rules between bounded markers; everything else in the file stays untouched.
if (argv.includes("--rules")) {
  const files = {
    claude: join(HOME, ".claude", "CLAUDE.md"),
    codex: join(HOME, ".codex", "AGENTS.md"),
    gemini: join(HOME, ".gemini", "GEMINI.md"),
  };
  const markerRe = /\n*<!-- lestack:begin -->[\s\S]*?<!-- lestack:end -->\n?/;
  const rules = readFileSync(join(ROOT, "starter", "AGENTS.md"), "utf8")
    .replace("(MODELS.md)", `(${join(ROOT, "starter", "MODELS.md")})`)
    .trim();
  const blockText = `<!-- lestack:begin -->\n${rules}\n<!-- lestack:end -->`;

  for (const [key, file] of Object.entries(files)) {
    if (targetArg && !selectedTargets.includes(key)) continue;
    const exists = existsSync(file);
    const before = exists ? readFileSync(file, "utf8") : "";
    const hasMarkers = markerRe.test(before);

    if (STATUS) {
      const state = !exists
        ? "missing"
        : !hasMarkers
          ? "not-installed"
          : before.includes(blockText)
            ? "installed"
            : "outdated";
      console.log(`${key.padEnd(10)} ${file}  ${state}`);
      continue;
    }

    if (UNINSTALL) {
      if (!hasMarkers) {
        console.log(`${key.padEnd(10)} ${file}  unchanged`);
        continue;
      }
      const rest = before.replace(markerRe, "\n").trimEnd();
      const after = rest ? `${rest}\n` : "";
      if (!DRY_RUN) {
        if (after) writeFileSync(file, after);
        else rmSync(file, { force: true });
      }
      console.log(`${key.padEnd(10)} ${file}  rules removed${DRY_RUN ? " (dry-run)" : ""}`);
      continue;
    }

    const rest = hasMarkers ? before.replace(markerRe, "\n").trimEnd() : before.trimEnd();
    const after = `${rest}${rest ? "\n\n" : ""}${blockText}\n`;
    if (after === before) {
      console.log(`${key.padEnd(10)} ${file}  unchanged`);
      continue;
    }
    if (!DRY_RUN) {
      mkdirSync(dirname(file), { recursive: true });
      const backup = `${file}.before-lestack`;
      if (exists && !existsSync(backup)) copyFileSync(file, backup);
      writeFileSync(file, after);
    }
    console.log(`${key.padEnd(10)} ${file}  rules written${DRY_RUN ? " (dry-run)" : ""}`);
  }
  process.exit(0);
}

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
  console.log(`\nTip: Pass --force to replace non-lestack folders with symlinks, --own-only for only lestack's own skills, or --rules for global AGENTS/CLAUDE rules.`);
}
