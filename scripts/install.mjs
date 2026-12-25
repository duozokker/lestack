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
const USAGE = `node scripts/install.mjs --dry-run

Preview only. Without --dry-run it links all skills into every harness.
  --status | --uninstall | --force | --own-only | --target=${Object.keys(TARGETS).join(",")}
  --rules   global rules instead of skills (combines with --dry-run, --status, --uninstall)`;
const unknown = argv.filter((a) => !/^--(dry-run|own-only|force|status|uninstall|rules|target=.+)$/.test(a));
if (unknown.length) {
  const help = unknown.some((a) => a === "--help" || a === "-h");
  (help ? console.log : console.error)(help ? USAGE : `Unknown option: ${unknown.join(" ")}\n\n${USAGE}`);
  process.exit(help ? 0 : 1);
}
const DRY_RUN = argv.includes("--dry-run");
const OWN_ONLY = argv.includes("--own-only");
const FORCE = argv.includes("--force");
const STATUS = argv.includes("--status");
const UNINSTALL = argv.includes("--uninstall");
const targetArg = argv.find((a) => a.startsWith("--target="))?.slice("--target=".length);
const selectedTargets = targetArg ? targetArg.split(",") : ["claude", "codex", "agents", "opencode", "gemini"];

// Opt-in global working rules between bounded markers; everything else in the file stays byte-identical.
if (argv.includes("--rules")) {
  const files = {
    claude: join(HOME, ".claude", "CLAUDE.md"),
    codex: join(HOME, ".codex", "AGENTS.md"),
    gemini: join(HOME, ".gemini", "GEMINI.md"),
  };
  const blockRe = /<!-- lestack:begin -->[\s\S]*?<!-- lestack:end -->/;
  const removeRe = /(?:\r?\n){0,2}<!-- lestack:begin -->[\s\S]*?<!-- lestack:end -->(?:\r?\n)?/;
  const rulesRaw = readFileSync(join(ROOT, "starter", "AGENTS.md"), "utf8")
    .replace("(MODELS.md)", `(${join(ROOT, "starter", "MODELS.md")})`)
    .trim();

  for (const [key, file] of Object.entries(files)) {
    if (targetArg && !selectedTargets.includes(key)) continue;
    const exists = existsSync(file);
    const before = exists ? readFileSync(file, "utf8") : "";
    const eol = before.includes("\r\n") ? "\r\n" : "\n";
    const blockText = `<!-- lestack:begin -->${eol}${rulesRaw.replace(/\r?\n/g, eol)}${eol}<!-- lestack:end -->`;
    const match = before.match(blockRe);

    if (STATUS) {
      const state = !exists
        ? "missing"
        : !match
          ? "not-installed"
          : match[0] === blockText
            ? "installed"
            : "outdated";
      console.log(`${key.padEnd(10)} ${file}  ${state}`);
      continue;
    }

    if (UNINSTALL) {
      if (!match) {
        console.log(`${key.padEnd(10)} ${file}  unchanged`);
        continue;
      }
      const start = match.index;
      const end = start + match[0].length;
      const prefix = before.slice(0, start);
      const suffix = before.slice(end);
      let after;
      if (!prefix && !suffix.replace(/^\r?\n/, "")) {
        after = "";
      } else if (!prefix) {
        after = suffix.replace(/^(?:\r?\n){1,2}/, "");
      } else if (!suffix.replace(/^\r?\n/, "")) {
        // Strip only the separator added right before our block (marked by <!-- lestack:sep:N --> or 1-2 newlines).
        const sepMatch = prefix.match(/<!-- lestack:sep:(\d+) -->$/);
        if (sepMatch) {
          const n = Number(sepMatch[1]);
          const withoutTag = prefix.slice(0, -sepMatch[0].length);
          after = withoutTag.slice(0, withoutTag.length - n);
        } else {
          after = before.replace(removeRe, "");
        }
      } else {
        const sepMatch = prefix.match(/<!-- lestack:sep:(\d+) -->$/);
        const cleanPrefix = sepMatch
          ? prefix.slice(0, -sepMatch[0].length - Number(sepMatch[1]))
          : prefix.replace(/(?:\r?\n){1,2}$/, "");
        const cleanSuffix = suffix.replace(/^\r?\n/, "");
        const needsBreak = cleanPrefix && cleanSuffix && !/\r?\n$/.test(cleanPrefix) && !/^\r?\n/.test(cleanSuffix);
        after = cleanPrefix + (needsBreak ? eol : "") + cleanSuffix;
      }
      if (!DRY_RUN) {
        if (after) writeFileSync(file, after);
        else rmSync(file, { force: true });
      }
      console.log(`${key.padEnd(10)} ${file}  rules removed${DRY_RUN ? " (dry-run)" : ""}`);
      continue;
    }

    let after;
    if (match) {
      // Replace strictly in place so surrounding rules and precedence stay identical.
      after = before.slice(0, match.index) + blockText + before.slice(match.index + match[0].length);
    } else if (!before) {
      after = `${blockText}${eol}`;
    } else {
      const sep = before.endsWith(`${eol}${eol}`) ? "" : before.endsWith(eol) ? eol : `${eol}${eol}`;
      after = `${before}${sep}<!-- lestack:sep:${sep.length} -->${blockText}${eol}`;
    }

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
