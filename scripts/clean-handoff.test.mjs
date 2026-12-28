import assert from "node:assert/strict";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { after, test } from "node:test";

const GATE = resolve(import.meta.dirname, "../skills/clean-handoff/clean-handoff.mjs");
const base = realpathSync(mkdtempSync(join(tmpdir(), "clean-handoff-test-")));
const spawned = [];
after(() => { for (const p of spawned) try { process.kill(p.pid, "SIGKILL"); } catch {} rmSync(base, { recursive: true, force: true }); });

const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE_CODE_SESSION_ID|CODEX_THREAD_ID|ANTIGRAVITY_CONVERSATION_ID|T3CODE_THREAD_ID|AGENT_RUN_ID|GIT_.*)$/.test(k)));
const git = (dir, ...a) => execFileSync("git", ["-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { encoding: "utf8", stdio: "pipe", env: clean });
let n = 0;

// Built once and copied: a pushed repo.
const seed = join(base, "seed");
execFileSync("git", ["init", "-q", "--bare", "-b", "main", join(base, "origin.git")]);
execFileSync("git", ["init", "-q", "-b", "main", seed]);
writeFileSync(join(seed, ".gitignore"), "node_modules\n.env\n");
git(seed, "add", "."); git(seed, "commit", "-qm", "init");
git(seed, "remote", "add", "origin", join(base, "origin.git")); git(seed, "push", "-q", "origin", "main");

// The repo, a private run ID and a docker stub that records what was asked of it.
function world(boxes = []) {
  const dir = join(base, `w${++n}`), repo = join(dir, "repo"), bin = join(dir, "bin"), run = `test-${process.pid}-${n}`, log = join(dir, "docker.log"), state = join(dir, "docker.json");
  mkdirSync(bin, { recursive: true });
  cpSync(seed, repo, { recursive: true });
  writeFileSync(state, JSON.stringify(boxes.map((b) => ({ Name: "/x", Created: "2020-01-01T00:00:00Z", Mounts: [], ...b, Config: { Labels: { ...(b.label && { "agent.worktree": b.label.replace("REPO", repo) }), ...(b.run && { "agent.run": b.run.replace("MINE", run) }) } }, State: { Running: !!b.running, FinishedAt: "2020-01-02T00:00:00Z" } }))));
  writeFileSync(join(bin, "docker"), `#!${process.execPath}
const fs = require("fs"), [cmd, ...a] = process.argv.slice(2), S = ${JSON.stringify(state)};
let all = JSON.parse(fs.readFileSync(S)); if (process.env.DOCKER_BROKEN === cmd) process.exit(1); const hit = (c) => a.includes(c.Id);
if (cmd === "ps") console.log(all.map((c) => c.Id).join("\\n"));
if (cmd === "inspect") { const r = all.filter(hit); if (!r.length) process.exit(1); console.log(JSON.stringify(r)); }
if (cmd === "stop" || cmd === "rm") {
  fs.appendFileSync(${JSON.stringify(log)}, [cmd, ...a].join(" ") + "\\n");
  if (cmd === "stop") all.filter(hit).forEach((c) => (c.State.Running = false));
  else { if (all.some((c) => hit(c) && c.State.Running)) process.exit(1); all = all.filter((c) => !hit(c)); }
  fs.writeFileSync(S, JSON.stringify(all));
}`);
  chmodSync(join(bin, "docker"), 0o755);
  const env = { ...clean, PATH: `${bin}:${clean.PATH}`, AGENT_RUN_ID: run, TMPDIR: base };
  const gate = (...args) => { const r = spawnSync(process.execPath, [GATE, ...args], { cwd: repo, env, encoding: "utf8" }); return { code: r.status, out: r.stdout + r.stderr }; };
  const start = (e = env, cwd = repo) => { const p = spawn("sleep", ["300"], { cwd, env: e, detached: true, stdio: "ignore" }); spawned.push(p); return p; };
  const worktree = (name, idleDays = 30) => {
    const path = join(dir, name); git(repo, "worktree", "add", "-q", "-b", basename(name), path);
    const admin = git(path, "rev-parse", "--absolute-git-dir").trim(), t = Date.now() / 1000 - idleDays * 86400;
    for (const f of [path, join(admin, "HEAD"), join(admin, "index"), join(admin, "logs", "HEAD")]) utimesSync(f, t, t);
    return path;
  };
  return { dir, repo, env, gate, start, worktree, docker: () => (existsSync(log) ? readFileSync(log, "utf8") : "") };
}
const alive = (p) => p.exitCode === null && p.signalCode === null && existsSync(`/proc/${p.pid}`) && !/\) Z /.test(readFileSync(`/proc/${p.pid}/stat`, "utf8"));
const ID = (c) => c.repeat(64);

test("clean checkout passes, unknown options and names do not", () => {
  const w = world();
  assert.equal(w.gate().code, 0);
  assert.equal(w.gate("--force").code, 2);
  assert.equal(w.gate("--stop", "postgres").code, 2);
  assert.equal(w.gate("--keep", "123").code, 2);
});

test("own process: found, previewed, kept with a reason, stopped", async () => {
  const w = world(), p = w.start(), id = String(p.pid);
  assert.match(w.gate().out, new RegExp(`LEFT +process ${id} sleep`));
  assert.equal(w.gate("--stop", id).code, 1);
  assert.ok(alive(p), "preview must not stop anything");
  assert.equal(w.gate("--keep", `${id}=review server`).code, 0);
  for (const k of ["CLAUDE_CODE_SESSION_ID", "CODEX_THREAD_ID", "ANTIGRAVITY_CONVERSATION_ID"]) {
    const h = world(); delete h.env.AGENT_RUN_ID; h.env[k] = `x${n}`; const q = h.start();
    assert.match(h.gate().out, new RegExp(`LEFT +process ${q.pid} `), k);
  }
  assert.equal(w.gate("--stop", id, "--apply").code, 0);
  assert.ok(!alive(p));
});

test("a sibling's process is never listed and never stopped", () => {
  const w = world(), other = w.start({ ...w.env, AGENT_RUN_ID: "someone-else" }), none = w.start(clean);
  assert.equal(w.gate().code, 0);
  for (const p of [other, none]) {
    const r = w.gate("--stop", String(p.pid), "--apply");
    assert.equal(r.code, 1); assert.match(r.out, /REFUSED.*not started by this session/); assert.ok(alive(p));
  }
});

test("without a session ID the gate says so instead of passing", () => {
  const w = world(), dir = join(w.dir, "foreign"); delete w.env.AGENT_RUN_ID; mkdirSync(dir);
  assert.equal(w.gate().code, 2);
  assert.equal(w.gate("--remove", dir, "--apply").code, 2); assert.ok(existsSync(dir), "no identity, no deletion");
});

test("containers: only by ID, only with this session's label, volumes stay", () => {
  const w = world([{ Id: ID("a"), label: "REPO", run: "MINE", running: true }, { Id: ID("b"), label: "REPO", run: "sibling", running: true }, { Id: ID("c"), running: true }]);
  const seen = w.gate().out;
  assert.match(seen, /LEFT +container aaaaaaaaaaaa/); assert.doesNotMatch(seen, /LEFT +container b/);
  assert.equal(w.gate("--keep", `${ID("a")}=needed`).code, 0);
  for (const c of ["b", "c"]) assert.match(w.gate("--stop", ID(c), "--apply").out, /REFUSED/);
  assert.equal(w.docker(), "");
  assert.equal(w.gate("--stop", ID("a").slice(0, 12), "--apply").code, 0);
  assert.equal(w.docker(), `stop ${ID("a")}\nrm ${ID("a")}\n`);
  assert.match(w.gate("--labels").out, new RegExp(`agent.worktree=${w.repo} --label agent.run=test-`));
});

test("a container with only the session label still counts", () => {
  assert.match(world([{ Id: ID("a"), run: "MINE", running: true }]).gate().out, /LEFT +container aaaaaaaaaaaa/);
});

test("a blind spot in docker never reads as clean and removes nothing", () => {
  const w = world([{ Id: ID("a"), label: "/gone", running: false }]), path = w.worktree("idle");
  utimesSync(path, 1e9, 1e9);
  for (const cmd of ["ps", "inspect"]) { w.env.DOCKER_BROKEN = cmd; assert.equal(w.gate("--apply").code, 2, cmd); }
  assert.ok(existsSync(path)); assert.equal(w.docker(), "");
});

test("a background process of the same command line counts, a pipe reader does not", () => {
  const w = world(), sh = (c) => spawnSync("bash", ["-c", c], { cwd: w.repo, env: w.env, encoding: "utf8" }).stdout;
  assert.match(sh(`sleep 5 & ${process.execPath} ${GATE}; kill $!`), /LEFT +process \d+ sleep/);
  assert.match(sh(`${process.execPath} ${GATE} | cat | cat`), /GATE CLEAN/);
  assert.match(sh(`f() { cat; :; }; ${process.execPath} ${GATE} | f | cat`), /GATE CLEAN/); // a function forks: two readers on one pipe
});

test("old leftover: one exited container per run, a running one is only reported", () => {
  const w = world([{ Id: ID("d"), label: "/gone/x" }, { Id: ID("e"), label: "/gone/y" }, { Id: ID("f"), label: "/gone/z", running: true }]);
  const dry = w.gate(); assert.equal(dry.code, 0); assert.match(dry.out, /WOULD +old leftover.*1 more/); assert.equal(w.docker(), "");
  assert.match(w.gate("--apply").out, /REPORT +container ffffffffffff/);
  assert.equal(w.docker(), `rm ${ID("d")}\n`);
});

test("old leftover: an idle, pushed worktree goes, its branch stays", () => {
  const w = world(), path = w.worktree("idle");
  mkdirSync(join(path, "node_modules")); utimesSync(path, 1e9, 1e9);
  w.gate(); assert.ok(existsSync(path), "check mode must not remove");
  assert.match(w.gate("--apply").out, /CLEANED +old leftover: worktree/);
  assert.ok(!existsSync(path)); assert.match(git(w.repo, "branch"), /idle/);
});

for (const [why, spoil] of Object.entries({
  "recently used": (w) => w.worktree("wt", 2),
  "modified file": (w) => { const p = w.worktree("wt"); writeFileSync(join(p, ".gitignore"), "x"); return p; },
  "untracked file": (w) => { const p = w.worktree("wt"); writeFileSync(join(p, "note"), "x"); return p; },
  "ignored .env": (w) => { const p = w.worktree("wt"); writeFileSync(join(p, ".env"), "x"); return p; },
  "unpushed commit": (w) => { const p = w.worktree("wt"); git(p, "commit", "-q", "--allow-empty", "-m", "x"); return p; },
  "ignored build output": (w) => { const p = w.worktree("wt"); writeFileSync(join(p, ".gitignore"), "build\n"); git(p, "commit", "-qam", "i"); git(p, "push", "-q", "origin", "HEAD:refs/heads/i" + n); mkdirSync(join(p, "build")); writeFileSync(join(p, "build", "x"), "x"); for (const f of ["HEAD", "index", "logs/HEAD"]) utimesSync(join(git(p, "rev-parse", "--absolute-git-dir").trim(), f), 1e9, 1e9); return p; },
  "locked": (w) => { const p = w.worktree("wt"); git(w.repo, "worktree", "lock", p); return p; },
  "a sibling stands in it": (w) => { const p = w.worktree("wt"); w.start(clean, p); return p; },
  "managed by the host app": (w) => { mkdirSync(join(w.dir, ".t3/worktrees"), { recursive: true }); return w.worktree(".t3/worktrees/wt"); },
})) test(`worktree stays: ${why}`, () => {
  const w = world(), path = spoil(w);
  if (why !== "recently used" && why !== "unpushed commit") utimesSync(path, 1e9, 1e9);
  assert.doesNotMatch(w.gate("--apply").out, /CLEANED/); assert.ok(existsSync(path));
  if (why !== "recently used") { assert.match(w.gate("--remove", path, "--apply").out, /REFUSED/); assert.ok(existsSync(path)); }
});

for (const [what, src] of [["it", (p) => join(p, "data")], ["its parent", (p) => join(p, "..")]]) test(`worktree stays: a running container mounts ${what}`, () => {
  const w = world(), path = w.worktree("wt");
  const s = join(w.dir, "docker.json");
  writeFileSync(s, JSON.stringify([{ Id: ID("a"), Name: "/x", Created: "2020-01-01T00:00:00Z", Mounts: [{ Source: src(path) }], Config: { Labels: null }, State: { Running: true } }]));
  assert.doesNotMatch(w.gate("--apply").out, /CLEANED/); assert.ok(existsSync(path));
});

test("claimed worktree, clone and temp directory count until they are gone", () => {
  const w = world(), path = w.worktree("mine", 0), clone = join(w.dir, "clone"), plain = mkdtempSync(join(tmpdir(), "clean-handoff-plain-"));
  execFileSync("git", ["clone", "-q", join(base, "origin.git"), clone]);
  assert.match(w.gate("--remove", path, "--apply").out, /REFUSED.*not claimed/);
  assert.equal(w.gate("--claim", path, "--claim", plain, "--claim", clone).code, 0);
  assert.equal(git(path, "status", "--porcelain"), "", "the mark must not dirty the worktree");
  const seen = w.gate(); assert.equal(seen.code, 1); assert.equal(seen.out.match(/LEFT +directory/g).length, 3);
  w.env.AGENT_RUN_ID = "sibling";
  assert.equal(w.gate().code, 0); assert.match(w.gate("--claim", path).out, /REFUSED.*another session/); assert.match(w.gate("--remove", path, "--apply").out, /REFUSED/);
  w.env.AGENT_RUN_ID = `test-${process.pid}-${n}`;
  assert.equal(w.gate("--remove", path, "--remove", plain, "--remove", clone, "--apply").code, 0);
  assert.ok(!existsSync(path) && !existsSync(clone) && !existsSync(plain));
});

test("a claimed clone with an unpushed commit or a sibling inside stays where it is", () => {
  const w = world(), clone = mkdtempSync(join(tmpdir(), "clean-handoff-clone-")); after(() => rmSync(clone, { recursive: true, force: true }));
  execFileSync("git", ["clone", "-q", join(base, "origin.git"), clone]);
  assert.equal(w.gate("--claim", clone).code, 0);
  const p = w.start(clean, clone); assert.match(w.gate("--remove", clone, "--apply").out, /REFUSED.*in use by pid/); process.kill(p.pid, "SIGKILL");
  git(clone, "commit", "-q", "--allow-empty", "-m", "x");
  assert.match(w.gate("--remove", clone, "--apply").out, /REFUSED.*unpushed/); assert.ok(existsSync(join(clone, ".git")));
});

test("claimed bare repository stays; a claimed directory that became a repo is still found", () => {
  const w = world(), bare = join(w.dir, "bare.git"), late = join(w.dir, "late");
  execFileSync("git", ["init", "-q", "--bare", bare]); mkdirSync(late);
  assert.equal(w.gate("--claim", bare, "--claim", late).code, 0);
  assert.match(w.gate("--remove", bare, "--apply").out, /REFUSED.*bare repository/); assert.ok(existsSync(bare));
  execFileSync("git", ["init", "-q", late]); assert.match(w.gate().out, new RegExp(`LEFT +directory ${late}`));
});

test("a stranger's claim protects an old worktree only while its session lives", () => {
  const w = world(), path = w.worktree("wt"), mine = w.env.AGENT_RUN_ID;
  w.env.AGENT_RUN_ID = `${mine}-stranger`; assert.equal(w.gate("--claim", path).code, 0);
  const p = w.start({ ...w.env }); w.env.AGENT_RUN_ID = mine; utimesSync(path, 1e9, 1e9);
  assert.match(w.gate("--claim", path).out, /REFUSED.*another session/);
  w.gate("--apply"); assert.ok(existsSync(path));
  process.kill(p.pid, "SIGKILL"); w.gate("--apply"); assert.ok(!existsSync(path));
});

test("a claimed parent never takes a sibling's claimed folder or a commit only a tag knows", () => {
  const w = world(), dir = join(w.dir, "outer"), sub = join(dir, "inner"), clone = join(w.dir, "tagged"), mine = w.env.AGENT_RUN_ID;
  mkdirSync(sub, { recursive: true }); execFileSync("git", ["clone", "-q", join(base, "origin.git"), clone]);
  assert.equal(w.gate("--claim", dir, "--claim", clone).code, 0);
  w.env.AGENT_RUN_ID = `${mine}-sibling`; assert.equal(w.gate("--claim", sub).code, 0); w.env.AGENT_RUN_ID = mine;
  assert.match(w.gate("--remove", dir, "--apply").out, /REFUSED.*claimed by another session/); assert.ok(existsSync(sub));
  git(clone, "checkout", "-q", "--detach"); git(clone, "commit", "-q", "--allow-empty", "-m", "x"); git(clone, "tag", "only"); git(clone, "checkout", "-q", "main");
  assert.match(w.gate("--remove", clone, "--apply").out, /REFUSED.*unpushed/); assert.ok(existsSync(clone));
});

test("old leftover: --keep wins, a moved claimed worktree is still found", () => {
  const w = world([{ Id: ID("d"), label: "/gone/x" }]), path = w.worktree("wt", 0), to = join(w.dir, "moved");
  assert.equal(w.gate("--keep", `${ID("d")}=evidence`, "--apply").code, 0); assert.equal(w.docker(), "");
  assert.equal(w.gate("--claim", path).code, 0); git(w.repo, "worktree", "move", path, to);
  assert.match(w.gate().out, new RegExp(`LEFT +directory ${to}`));
});

test("--dry-run writes nothing", () => {
  const w = world(), dir = join(w.dir, "d"); mkdirSync(dir);
  assert.equal(w.gate("--claim", dir, "--dry-run").code, 2); assert.equal(w.gate("--claim", dir).code, 0);
  const list = join(base, `clean-handoff-${process.getuid()}`, w.env.AGENT_RUN_ID); rmSync(dir, { recursive: true });
  assert.equal(w.gate("--dry-run").code, 0); assert.ok(existsSync(list)); w.gate("--apply"); assert.ok(!existsSync(list));
});

test("a symlink to a claimed directory never deletes the target", () => {
  const w = world(), dir = join(w.dir, "victim"), link = join(w.dir, "alias"); mkdirSync(dir); symlinkSync(dir, link);
  assert.equal(w.gate("--claim", dir).code, 0);
  for (const p of [link, `${link}/`]) assert.match(w.gate("--remove", p, "--apply").out, /REFUSED.*symlink/);
  assert.ok(existsSync(dir));
});

test("never: repo subfolders, links out of temp, the checkout itself, system paths", () => {
  const w = world(), sub = join(w.repo, "skills"), link = join(w.dir, "link"); mkdirSync(sub); symlinkSync("/usr/share", link);
  for (const p of [sub, link, w.repo, tmpdir(), "/usr/share", "/nope"]) {
    if (p !== w.repo) assert.match(w.gate("--claim", p).out, /REFUSED/, p);
    assert.match(w.gate("--remove", p, "--apply").out, /REFUSED/, p);
  }
  assert.equal(w.gate("--claim", w.repo).code, 0); assert.match(w.gate("--remove", w.repo, "--apply").out, /REFUSED.*you are in it/);
  assert.ok(existsSync(sub));
});
