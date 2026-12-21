import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Strips gstack runtime boilerplate (preamble, telemetry, gstack-skill-load/start,
 * GSTACK_INSTRUCTION_BEGIN, gbrain frontmatter queries, .tmpl files, and bin/ scripts)
 * while keeping the full product/CEO-review methodology intact and synced with upstream.
 */
export function transformSkillDir(skillDir, skillName) {
  // 1. Remove gstack-specific files we never want
  for (const rel of ["SKILL.md.tmpl", "bin", "sections/preamble.md", "sections/preflight.md", "sections/manifest.json"]) {
    const p = join(skillDir, rel);
    if (existsSync(p)) rmSync(p, { recursive: true, force: true });
  }

  // Remove any remaining .tmpl files recursively
  const removeTmpls = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      if (statSync(full).isDirectory()) {
        removeTmpls(full);
      } else if (entry.endsWith(".tmpl")) {
        rmSync(full, { force: true });
      }
    }
  };
  removeTmpls(skillDir);

  // 2. Clean SKILL.md
  const skillFile = join(skillDir, "SKILL.md");
  if (existsSync(skillFile)) {
    const raw = readFileSync(skillFile, "utf8");
    const cleaned = cleanGstackSkillMd(raw, skillName);
    writeFileSync(skillFile, cleaned, "utf8");
  }

  // 3. Clean sections/*.md
  const sectionsDir = join(skillDir, "sections");
  if (existsSync(sectionsDir)) {
    for (const entry of readdirSync(sectionsDir)) {
      if (!entry.endsWith(".md")) continue;
      const p = join(sectionsDir, entry);
      const raw = readFileSync(p, "utf8");
      writeFileSync(p, cleanSectionMd(raw), "utf8");
    }
  }
}

function cleanGstackSkillMd(text, skillName) {
  let out = text;

  // Clean YAML frontmatter: keep name + description (+ optional allowed-tools without gstack-skill-load), drop gbrain/preamble-tier/triggers bloat
  const fmMatch = out.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (fmMatch) {
    const [, fmRaw, bodyRaw] = fmMatch;
    const descMatch = fmRaw.match(/^description:\s*([\s\S]*?)(?=\n[a-zA-Z0-9_-]+:|\s*$)/m);
    let desc = descMatch ? descMatch[1].trim() : `gstack ${skillName} skill (preamble stripped).`;
    desc = desc.replace(/\s*\(gstack\)/g, "").trim();

    // Ensure valid YAML description scalar
    const descLine = desc.startsWith("|") || desc.startsWith(">")
      ? `description: ${desc}`
      : `description: ${JSON.stringify(desc.replace(/^["']|["']$/g, ""))}`;

    const newFm = `---\nname: ${skillName}\n${descLine}\n---\n`;
    out = newFm + cleanBody(bodyRaw);
  } else {
    out = cleanBody(out);
  }

  return out.replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function cleanBody(body) {
  let out = body;

  // Strip auto-generated banner comments
  out = out.replace(/^<!--\s*AUTO-GENERATED[\s\S]*?-->\s*/gim, "");
  out = out.replace(/^<!--\s*Regenerate:[\s\S]*?-->\s*/gim, "");

  // Drop everything before the main H1 (`# ...`) — that entire prefix is Shared preamble + Preamble (run first) + telemetry/GSTACK_INSTRUCTION
  const h1Index = out.search(/^#\s+/m);
  if (h1Index !== -1) {
    out = out.slice(h1Index);
  }

  // Strip any leftover telemetry / gstack-skill-load / gstack-skill-start / gstack-slug / developer-profile commands & sections
  out = stripGstackRuntimeLines(out);

  return out;
}

function cleanSectionMd(text) {
  let out = text;
  out = out.replace(/^<!--\s*AUTO-GENERATED[\s\S]*?-->\s*/gim, "");
  out = out.replace(/^<!--\s*Regenerate:[\s\S]*?-->\s*/gim, "");
  out = stripGstackRuntimeLines(out);
  return out.replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
}

function stripGstackRuntimeLines(text) {
  let out = text;

  // Remove shell invocation lines starting with !`...gstack...`
  out = out.replace(/^!`[^`\n]*gstack[^`\n]*`\s*\n?/gim, "");

  // Remove fenced code blocks containing gstack internal binaries or telemetry
  out = out.replace(/```(?:bash|sh)?\n[\s\S]*?(?:gstack-skill-start|gstack-skill-load|gstack-telemetry|gstack-developer-profile|gstack-brain-cache|gstack-learnings|gstack-config|gstack-slug|gstack-egress|GSTACK_INSTRUCTION|TEL_START|\.claude\/skills\/gstack\/)[\s\S]*?```\s*/gim, "");

  // Remove entire gstack-only sections (Preamble, Preflight, Telemetry, GBrain, Upgrade)
  out = out.replace(/^#{2,3}\s+(?:Shared\s+preamble|Preamble|Phase\s+1\s+Preflight|Telemetry|GBrain\s+Context|gstack\s+Upgrade)[^\n]*\n[\s\S]*?(?=^#{1,3}\s+|\Z)/gim, "");

  // Rewrite references to ~/.claude/skills/gstack/<skill>/sections/<file>.md into local relative links sections/<file>.md
  out = out.replace(/~\/\.claude\/skills\/gstack\/[^/\s`)]+\/sections\/([^\s`)]+)/g, "sections/$1");

  // Strip inline telemetry/handoff/preamble parentheticals
  out = out.replace(/\s*\(run Brain Cache Refresh[^)]*\)/gi, "");
  out = out.replace(/;\s*run `gstack-ceo-mode-handoff` and log provenance/gi, "");
  out = out.replace(/\s*Log the eureka moment \(see preamble\)\./gi, "");

  // Remove lines mentioning internal gstack runtime markers or removed preflight section
  const bannedLineRe = /(gstack-skill-load|gstack-skill-start|gstack-telemetry|gstack-developer-profile|gstack-brain-cache|gstack-learnings|gstack-config|gstack-slug|gstack-ceo-mode-handoff|GSTACK_INSTRUCTION|SKILL_START_PROTO|TEL_START|\/gstack-upgrade|\$GSTACK_STATE_ROOT|sections\/preflight\.md|~\/\.claude\/skills\/gstack\/)/i;
  out = out
    .split("\n")
    .filter((line) => !bannedLineRe.test(line))
    .join("\n");

  return out;
}
