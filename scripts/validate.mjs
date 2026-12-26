#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const OWN_DIR = join(ROOT, "skills");
const VENDOR_DIR = join(ROOT, "vendor");

const FORBIDDEN_GSTACK_RE = /(gstack-skill-load|gstack-skill-start|gstack-telemetry|GSTACK_INSTRUCTION_BEGIN|SKILL_START_PROTO|TEL_START)/;
const OWN_MAX_LINES = 75;
const RULES_MAX_WORDS = 450; // starter/AGENTS.md is loaded in every session

// Model names age; they belong in starter/MODELS.md only. Harness names (Claude, Codex, Gemini) are fine.
const MODEL_RE = /\b(Opus|Sonnet|Haiku|Fable|DeepSeek|GPT|(Claude|Gemini)[- ]?\d)\b/i;

const argv = process.argv.slice(2);
if (argv.length) {
  const help = argv.some((a) => a === "--help" || a === "-h");
  const usage = "node scripts/validate.mjs\n\nRead-only checks for all skills and rules. Takes no options.";
  (help ? console.log : console.error)(help ? usage : `Unknown option: ${argv.join(" ")}\n\n${usage}`);
  process.exit(help ? 0 : 1);
}

function listSkillDirs(baseDir) {
  if (!existsSync(baseDir)) return [];
  return readdirSync(baseDir)
    .sort()
    .map((name) => ({ name, dir: join(baseDir, name) }))
    .filter(({ dir }) => statSync(dir).isDirectory() && existsSync(join(dir, "SKILL.md")));
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const block = match[1];
  const name = block.match(/^name:\s*["']?([^"'\n]+)["']?/m)?.[1]?.trim() || "";
  const hasDesc = /^description:\s*\S/m.test(block);
  // An unquoted ": " or " #" makes the YAML invalid or cuts it off, and the harness drops the skill silently.
  const badDesc = /^description:[ \t]+(?![ \t"'>|]).*(:\s| #)/m.test(block);
  const userOnly = /^disable-model-invocation:\s*true\b/m.test(block);
  return { name, hasDesc, badDesc, userOnly };
}

function checkRelativeLinks(mdPath) {
  const content = readFileSync(mdPath, "utf8");
  // Strip fenced code blocks before link check
  const stripped = content.replace(/```[\s\S]*?```/g, "");
  const broken = [];
  for (const [, rawTarget] of stripped.matchAll(/\]\(([^)\n]+)\)/g)) {
    const target = rawTarget.trim().split(/\s+/)[0].split("#")[0].split("?")[0];
    if (!target || /^(https?:|mailto:|#|<)/i.test(target) || target.startsWith("/")) continue;
    // Skip obvious template placeholders like `url` or `<path>`
    if (/^<.*>$/.test(target) || /^[a-z]+$/i.test(target)) continue;
    const resolved = resolve(dirname(mdPath), target);
    if (!existsSync(resolved)) {
      broken.push(`${relative(ROOT, mdPath)} -> ${target}`);
    }
  }
  return broken;
}

function walkMd(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".git") continue;
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) out.push(...walkMd(full));
    else if (entry.endsWith(".md")) out.push(full);
  }
  return out;
}

let errors = 0;
let warnings = 0;
let modelInvoked = 0;
let userInvoked = 0;

function checkGroup(label, baseDir, isOwn) {
  const dirs = listSkillDirs(baseDir);
  console.log(`\n=== ${label} (${dirs.length} skills) ===`);

  for (const { name, dir } of dirs) {
    const skillPath = join(dir, "SKILL.md");
    const content = readFileSync(skillPath, "utf8");
    const lines = content.trimEnd().split("\n").length;
    const fm = parseFrontmatter(content);

    if (!fm) {
      console.error(`  ✗ ${name}: missing YAML frontmatter`);
      errors++;
    } else {
      if (!fm.name) {
        console.error(`  ✗ ${name}: missing frontmatter 'name'`);
        errors++;
      } else if (fm.name !== name) {
        console.warn(`  ! ${name}: frontmatter name '${fm.name}' differs from folder '${name}'`);
        warnings++;
      }
      if (!fm.hasDesc) {
        console.error(`  ✗ ${name}: missing frontmatter 'description'`);
        errors++;
      }
      if (fm.badDesc) {
        console.error(`  ✗ ${name}: unquoted ': ' or ' #' in 'description' breaks the YAML`);
        errors++;
      }
      if (fm.userOnly) userInvoked++;
      else modelInvoked++;
    }

    if (isOwn && lines > OWN_MAX_LINES) {
      console.error(`  ✗ ${name}: ${lines} lines (budget ${OWN_MAX_LINES}; cut or merge before adding)`);
      errors++;
    }

    for (const md of walkMd(dir)) {
      const mdText = readFileSync(md, "utf8");
      if (FORBIDDEN_GSTACK_RE.test(mdText)) {
        console.error(`  ✗ ${relative(ROOT, md)}: contains stripped gstack preamble/telemetry marker`);
        errors++;
      }
      if (isOwn) {
        const model = mdText.match(MODEL_RE)?.[0];
        if (model) {
          console.error(`  ✗ ${relative(ROOT, md)}: names model '${model}'; use a role from starter/MODELS.md`);
          errors++;
        }
        for (const b of checkRelativeLinks(md)) {
          console.error(`  ✗ broken link: ${b}`);
          errors++;
        }
      }
    }

    if (isOwn) {
      console.log(`  ✓ ${name.padEnd(20)} ${String(lines).padStart(3)} lines  (${fm?.userOnly ? "user-invoked" : "model-invoked"})`);
    }
  }
}

checkGroup("Own skills (skills/)", OWN_DIR, true);
checkGroup("Synced upstream skills (vendor/)", VENDOR_DIR, false);

const rules = readFileSync(join(ROOT, "starter", "AGENTS.md"), "utf8");
const ruleWords = rules.trim().split(/\s+/).length;
console.log(`\nstarter/AGENTS.md: ${ruleWords}/${RULES_MAX_WORDS} words`);
if (ruleWords > RULES_MAX_WORDS) {
  console.error("  ✗ over budget; replace a rule instead of adding one");
  errors++;
}

if (MODEL_RE.test(rules)) {
  console.error("  ✗ starter/AGENTS.md names a model; use a role from starter/MODELS.md");
  errors++;
}

// Check duplicate names between own and vendor
const ownNames = new Set(listSkillDirs(OWN_DIR).map((s) => s.name));
const vendorNames = new Set(listSkillDirs(VENDOR_DIR).map((s) => s.name));
for (const n of ownNames) {
  if (vendorNames.has(n)) {
    console.error(`\n✗ Name collision: '${n}' exists in both skills/ and vendor/`);
    errors++;
  }
}

console.log(`\nSummary: ${ownNames.size} own + ${vendorNames.size} vendor skills | model-invoked: ${modelInvoked}, user-invoked: ${userInvoked} | errors: ${errors}, warnings: ${warnings}`);
process.exit(errors > 0 ? 1 : 0);
