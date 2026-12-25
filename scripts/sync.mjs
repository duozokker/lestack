#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..");
const MANIFEST_PATH = join(ROOT, "upstream.json");

const args = new Set(process.argv.slice(2));
const unknown = [...args].filter((a) => !/^--(update|only=.+)$/.test(a));
if (unknown.length) {
  const help = unknown.some((a) => a === "--help" || a === "-h");
  (help ? console.log : console.error)(`${help ? "" : `Unknown option: ${unknown.join(" ")}\n\n`}node scripts/sync.mjs --update

Pull the latest upstream skills and move the pins. Without --update it restores the pinned versions.
  --only=NAME,NAME   limit to sources from upstream.json`);
  process.exit(help ? 0 : 1);
}
const UPDATE = args.has("--update");
const ONLY = [...args].find((a) => a.startsWith("--only="))?.slice("--only=".length)?.split(",") ?? null;

function runGit(cwd, gitArgs) {
  return execFileSync("git", gitArgs, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

async function syncSource(name, spec, vendorRoot) {
  const tmp = mkdtempSync(join(tmpdir(), `lestack-${name}-`));
  try {
    const branch = spec.branch || "main";
    const pinnedSha = !UPDATE && spec.sha ? spec.sha : null;

    if (pinnedSha) {
      runGit(tmp, ["init", "-q"]);
      runGit(tmp, ["remote", "add", "origin", spec.repo]);
      runGit(tmp, ["fetch", "-q", "--depth", "1", "origin", pinnedSha]);
      runGit(tmp, ["checkout", "-q", "FETCH_HEAD"]);
    } else {
      runGit(tmp, ["clone", "-q", "--depth", "1", "--branch", branch, spec.repo, "."]);
    }

    const resolvedSha = runGit(tmp, ["rev-parse", "HEAD"]);
    const copied = [];

    if (spec.paths) {
      for (const [skillName, relPath] of Object.entries(spec.paths)) {
        const src = join(tmp, relPath);
        if (!existsSync(src)) {
          throw new Error(`[${name}] missing upstream path: ${relPath}`);
        }
        const dst = join(vendorRoot, skillName);
        rmSync(dst, { recursive: true, force: true });
        cpSync(src, dst, { recursive: true });
        copied.push({ skillName, dst });
      }
    } else if (spec.skillsDir) {
      const srcBase = join(tmp, spec.skillsDir);
      if (!existsSync(srcBase)) {
        throw new Error(`[${name}] missing upstream skillsDir: ${spec.skillsDir}`);
      }
      const includeAll = !spec.include || spec.include.includes("*");
      const allow = new Set(spec.include || []);
      const exclude = new Set(spec.exclude || []);

      for (const entry of readdirSync(srcBase).sort()) {
        const src = join(srcBase, entry);
        if (!statSync(src).isDirectory()) continue;
        if (!existsSync(join(src, "SKILL.md"))) continue;
        if (!includeAll && !allow.has(entry)) continue;
        if (exclude.has(entry)) continue;

        const dst = join(vendorRoot, entry);
        rmSync(dst, { recursive: true, force: true });
        cpSync(src, dst, { recursive: true });
        copied.push({ skillName: entry, dst });
      }
    }

    if (spec.transform) {
      const modUrl = pathToFileURL(join(ROOT, "scripts", "transforms", `${spec.transform}.mjs`)).href;
      const mod = await import(modUrl);
      for (const { skillName, dst } of copied) {
        mod.transformSkillDir(dst, skillName);
      }
    }

    // Record provenance marker inside each synced skill
    for (const { dst } of copied) {
      if (spec.licenseFile && existsSync(join(tmp, spec.licenseFile))) {
        cpSync(join(tmp, spec.licenseFile), join(dst, "LICENSE"));
      }
      const meta = {
        source: name,
        repo: spec.repo,
        sha: resolvedSha,
        mode: spec.mode || "1:1",
        transform: spec.transform || null,
      };
      writeFileSync(join(dst, ".upstream.json"), JSON.stringify(meta, null, 2) + "\n", "utf8");
    }

    console.log(`✓ ${name.padEnd(14)} ${resolvedSha.slice(0, 8)}  (${copied.length} skills${spec.transform ? `, transform: ${spec.transform}` : ""})`);
    return { sha: resolvedSha, count: copied.length };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

async function main() {
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, "utf8"));
  const vendorRoot = join(ROOT, manifest.vendorDir || "vendor");
  mkdirSync(vendorRoot, { recursive: true });

  let total = 0;
  for (const [name, spec] of Object.entries(manifest.sources)) {
    if (ONLY && !ONLY.includes(name)) continue;
    const { sha, count } = await syncSource(name, spec, vendorRoot);
    if (UPDATE || !spec.sha) {
      spec.sha = sha;
    }
    total += count;
  }

  writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(`\nSynced ${total} upstream skills into ${manifest.vendorDir || "vendor"}/. Run \`node scripts/validate.mjs\` next.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
