#!/usr/bin/env node
// Handoff gate: proves an agent left nothing behind. Changes nothing without --apply.
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";

const USAGE = `node clean-handoff.mjs [--dry-run]     check only (default)
  --labels                    print the docker labels that mark a container as yours
  --claim <path>              mark a worktree or temp directory as yours, right after creating it
  --stop <pid|container-id>   stop something this session started (repeatable)
  --remove <path>             remove a worktree or temp directory you claimed (repeatable)
  --keep <id>=<reason>        leave it running on purpose (repeatable)
  --apply                     do it, plus clear at most one provably dead old leftover

Exit 0 clean | 1 leftovers or refused | 2 usage error or a check could not run`;

const LABEL = "agent.worktree", RUN_LABEL = "agent.run", MARK = "agent-run";
const OLD_DAYS = 14;
// Set only in tool shells and inherited by everything they start, even after it detaches.
const SESSION_KEYS = ["CLAUDE_CODE_SESSION_ID", "CODEX_THREAD_ID", "ANTIGRAVITY_CONVERSATION_ID", "AGENT_RUN_ID"];
const HOST_KEY = "T3CODE_THREAD_ID"; // also carried by the harness itself, so only detached processes count
const CACHE = /^(node_modules|\.turbo|\.vite|__pycache__|\.pytest_cache|\.DS_Store|.*\.tsbuildinfo|.*\.pyc)$/;
const OUTPUT = /^(dist|build|target|coverage|\.next|\.cache|\.venv)$/; // fine to drop in your own tree, not in a stranger's
const MANAGED = `${sep}.t3${sep}worktrees${sep}`; // the host app removes these and knows its paused threads

const opt = { apply: false, claim: [], stop: [], remove: [], keep: new Map() };
const argv = process.argv.slice(2);
const die = (msg) => { console.error(`${msg}\n\n${USAGE}`); process.exit(2); };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === "--help" || a === "-h") { console.log(USAGE); process.exit(0); }
  else if (a === "--apply") opt.apply = true;
  else if (a === "--dry-run") opt.dry = true;
  else if (a === "--labels") opt.labels = true;
  else if (a === "--claim" || a === "--stop" || a === "--remove" || a === "--keep") {
    const v = argv[++i];
    if (!v || v.startsWith("--")) die(`${a} needs a value`);
    if (a === "--stop" && !/^(\d{1,10}|[0-9a-f]{12,64})$/.test(v)) die("--stop takes a PID or container ID, never a name or port");
    if (a !== "--keep") { opt[a.slice(2)].push(v); continue; }
    const [, id, why] = v.match(/^([^=]+)=(.*\S.*)$/) ?? die("--keep needs <id>=<reason>");
    opt.keep.set(id, why);
  } else die(`Unknown option: ${a}`);
}
if (opt.dry && (opt.apply || opt.claim.length)) die("--dry-run excludes --apply and --claim");

const run = (cmd, args) => execFileSync(cmd, args, { encoding: "utf8", timeout: 30_000, stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } });
const git = (dir, ...args) => run("git", ["-C", dir, ...args]);
const attempt = (fn, fallback) => { try { return fn(); } catch { return fallback; } };
const real = (p) => attempt(() => realpathSync(p), resolve(p));
const inside = (p, dir) => p === dir || p.startsWith(dir + sep);
const isLink = (p) => attempt(() => lstatSync(resolve(p)).isSymbolicLink(), false);
const ROOT = real(attempt(() => git(".", "rev-parse", "--show-toplevel").trim(), process.cwd()));

const key = SESSION_KEYS.filter((k) => process.env[k]);
const ids = (key.length ? key : [HOST_KEY]).filter((k) => process.env[k]).map((k) => `${k}=${process.env[k]}`);
const RUN = ids.map((i) => i.slice(i.indexOf("=") + 1)).join("+");

let left = 0, unchecked = 0;
const say = (tag, ...rest) => console.log(tag.padEnd(9), ...rest);

// --- processes ---------------------------------------------------------------------------------
function snapshot() {
  const all = new Map();
  for (const d of readdirSync("/proc").filter((x) => /^\d+$/.test(x))) {
    const p = attempt(() => {
      const stat = readFileSync(`/proc/${d}/stat`, "utf8");
      const f = stat.slice(stat.lastIndexOf(")") + 2).split(" ");
      return { pid: +d, name: stat.slice(stat.indexOf("(") + 1, stat.lastIndexOf(")")), state: f[0], ppid: +f[1], start: f[19], mine: statSync(`/proc/${d}`).uid === process.getuid() };
    });
    if (!p) continue;
    p.cwd = attempt(() => readlinkSync(`/proc/${d}/cwd`), "");
    // Environments hold secrets: keep nothing but the answer to "same session?".
    p.session = ids.length > 0 && p.mine && attempt(() => { const env = readFileSync(`/proc/${d}/environ`, "utf8").split("\0"); return ids.every((i) => env.includes(i)); }, false);
    all.set(p.pid, p);
  }
  return all;
}

function ownProcesses(all) {
  const mine = new Map();
  const ancestors = new Set();
  for (let p = all.get(process.pid); p; p = all.get(p.ppid)) ancestors.add(p.pid);
  // `gate | tail`: whoever reads my output belongs to this command line, not to the leftovers.
  const fd = (pid, n) => attempt(() => readlinkSync(`/proc/${pid}/fd/${n}`), "");
  const readers = new Set();
  for (const pipes = [fd(process.pid, 1)]; pipes.length; ) {
    const pipe = pipes.pop();
    if (pipe.startsWith("pipe:")) for (const q of all.values())
      if (q.mine && !readers.has(q.pid) && !ancestors.has(q.pid) && fd(q.pid, 0) === pipe) { readers.add(q.pid); pipes.push(fd(q.pid, 1)); }
  }
  const detached = (p) => p.ppid === 1 || attempt(() => /systemd$/.test(readlinkSync(`/proc/${p.ppid}/exe`)), all.get(p.ppid)?.name === "systemd");
  const match = (p) => p.mine && p.state !== "Z" && !ancestors.has(p.pid) && !readers.has(p.pid) && p.session;
  for (const p of all.values()) {
    if (!match(p)) continue;
    let top = p;
    while (all.has(top.ppid) && match(all.get(top.ppid))) top = all.get(top.ppid);
    if (!key.length && !detached(top)) continue;
    if (!mine.has(top.pid)) mine.set(top.pid, { ...top, tree: [] });
    mine.get(top.pid).tree.push(p);
  }
  return mine;
}

const sameAlive = (p) => attempt(() => { const s = readFileSync(`/proc/${p.pid}/stat`, "utf8"); const f = s.slice(s.lastIndexOf(")") + 2).split(" "); return f[19] === p.start && f[0] !== "Z"; }, false);
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
function stopTree(tree) {
  for (const [signal, wait] of [["SIGTERM", 10_000], ["SIGKILL", 3_000]]) {
    for (const p of tree) if (sameAlive(p)) attempt(() => process.kill(p.pid, signal));
    for (const end = Date.now() + wait; Date.now() < end && tree.some(sameAlive); ) sleep(100);
  }
  return !tree.some(sameAlive);
}

// Any process of this user standing in the directory or holding a file open there.
function busy(dir) {
  if (!existsSync("/proc/self/fd")) return "cannot see processes on this system";
  for (const pid of readdirSync("/proc").filter((x) => /^\d+$/.test(x) && +x !== process.pid)) {
    const links = [attempt(() => readlinkSync(`/proc/${pid}/cwd`), ""), ...attempt(() => readdirSync(`/proc/${pid}/fd`), []).map((fd) => attempt(() => readlinkSync(`/proc/${pid}/fd/${fd}`), ""))];
    if (links.some((l) => inside(l, dir))) return `in use by pid ${pid}`;
  }
  return "";
}

// --- containers --------------------------------------------------------------------------------
let mounts = []; // host paths running containers depend on; null = unknown, then nothing is removed
const blind = (why) => { say("UNCHECKED", `containers: ${why}`); unchecked++; mounts = null; return []; };
const containerIds = () => run("docker", ["ps", "-aq", "--no-trunc"]).split("\n").filter(Boolean);
function containers() {
  let list, found;
  try { list = containerIds(); } catch (e) { return e.code === "ENOENT" ? [] : blind("docker did not answer"); }
  if (!list.length) return [];
  try { found = JSON.parse(run("docker", ["inspect", ...list])); }
  catch {
    // One may have vanished in between; anything else is a blind spot.
    try { const now = new Set(containerIds()); found = JSON.parse(run("docker", ["inspect", ...list.filter((id) => now.has(id))])); }
    catch { return blind("docker inspect failed"); }
  }
  return found.map((c) => {
    const labels = c.Config.Labels ?? {};
    const running = c.State.Running || c.State.Paused || c.State.Restarting;
    if (running) mounts.push(...c.Mounts.map((m) => m.Source ?? ""), labels["com.docker.compose.project.working_dir"] ?? "", labels[LABEL] ?? "");
    return { id: c.Id, name: c.Name.slice(1), running, path: labels[LABEL], own: Boolean(RUN) && labels[RUN_LABEL] === RUN, ended: Date.parse(c.State.FinishedAt), created: Date.parse(c.Created) };
  });
}

// --- worktrees and temp directories --------------------------------------------------------------
const days = (t) => (Date.now() - t) / 86_400_000;

// The claim lives on the resource itself, so it disappears with it: in git's admin folder, or in a plain temp directory.
const markOf = (dir) => {
  const dot = join(dir, ".git"), st = attempt(() => lstatSync(dot));
  if (!st) return join(dir, `.${MARK}`);
  return join(st.isDirectory() ? dot : resolve(dir, readFileSync(dot, "utf8").replace(/^gitdir: /, "").trim()), MARK);
};
// Line 1: the session. Line 2: the host app's thread. Also look in the plain spot: the directory may have become a repo later.
const mark = (dir) => { for (const f of [attempt(() => markOf(dir)), join(dir, `.${MARK}`)]) { const m = f && attempt(() => readFileSync(f, "utf8").split("\n")); if (m) return m; } return []; };
const claimed = (dir) => mark(dir)[0] ?? "";
function ownerAlive(dir) {
  const [run, host] = mark(dir);
  if (!run) return false;
  const wanted = [...run.split("+").flatMap((id) => [...SESSION_KEYS, HOST_KEY].map((k) => `${k}=${id}`)), ...(host ? [`${HOST_KEY}=${host}`] : [])];
  return readdirSync("/proc").some((d) => /^\d+$/.test(d) && attempt(() => { const env = readFileSync(`/proc/${d}/environ`, "utf8").split("\0"); return wanted.some((w) => env.includes(w)); }, false));
}
// Only for finding claims again without scanning the disk; what counts is the mark above.
const INDEX = join(tmpdir(), `clean-handoff-${process.getuid?.()}`), LIST = join(INDEX, RUN.replace(/[^\w.+-]/g, "_") || "none");
const claims = () => (attempt(() => lstatSync(INDEX).uid === process.getuid(), false) ? [...new Set(attempt(() => readFileSync(LIST, "utf8"), "").split("\n"))].filter((d) => d && existsSync(d) && claimed(d) === RUN) : []);
const TEMPS = [...new Set([tmpdir(), "/tmp", "/var/tmp"].map(real))];

function worktrees() {
  const blocks = attempt(() => git(ROOT, "worktree", "list", "--porcelain", "-z"), "").split("\0\0").filter((b) => b.trim());
  return blocks.slice(1).map((b) => {
    const w = Object.fromEntries(b.split("\0").filter(Boolean).map((l) => [l.split(" ")[0], l.slice(l.indexOf(" ") + 1)]));
    return { path: w.worktree, locked: "locked" in w };
  });
}

// Empty string: everything in it exists elsewhere (committed and pushed), so removing it loses nothing.
function whyKeepRepo(dir, { everyBranch = false, own = false } = {}) {
  try {
    if (git(dir, "status", "--porcelain", "--untracked-files=all").split("\n").some((l) => l && l !== `?? .${MARK}`)) return "uncommitted changes";
    const ignored = git(dir, "status", "--porcelain", "--ignored", "-z").split("\0").filter((l) => l.startsWith("!! ")).map((l) => l.slice(3).replace(/\/$/, ""));
    const odd = ignored.find((f) => !f.split("/").some((part) => CACHE.test(part) || (own && OUTPUT.test(part))));
    if (odd) return `ignored file ${odd} exists only here`;
    if (!git(dir, "for-each-ref", "--count=1", "refs/remotes").trim()) return "no remote";
    if (git(dir, "rev-list", "--count", "HEAD", ...(everyBranch ? ["--all"] : []), "--not", "--remotes").trim() !== "0") return "unpushed commits";
    if (everyBranch && git(dir, "stash", "list").trim()) return "stash entries";
    const admin = git(dir, "rev-parse", "--absolute-git-dir").trim();
    if (["rebase-merge", "rebase-apply", "MERGE_HEAD", "CHERRY_PICK_HEAD", "BISECT_LOG"].some((f) => existsSync(join(admin, f)))) return "git operation in progress";
    return "";
  } catch { return "git check failed"; }
}

const inUse = (path) => busy(path) || (!mounts ? "cannot ask docker who uses it" : mounts.some((m) => m.startsWith("/") && (inside(real(m), path) || inside(path, real(m)))) ? "in use by a container" : "");

function whyKeepWorktree(w, minDays) {
  if (w.locked) return "locked";
  if (!existsSync(w.path)) return "directory missing"; // could be an unmounted disk; git's own gc prunes these
  const path = real(w.path);
  if (inside(ROOT, path) || inside(real(process.cwd()), path)) return "you are in it";
  if (path.includes(MANAGED)) return "managed by the host app";
  if (lstatSync(path).uid !== process.getuid()) return "belongs to another user";
  if (minDays) {
    const admin = attempt(() => git(path, "rev-parse", "--absolute-git-dir").trim(), "");
    const last = Math.max(...[path, join(admin, "HEAD"), join(admin, "index"), join(admin, "logs", "HEAD")].map((f) => attempt(() => statSync(f).mtimeMs, 0)));
    if (days(last) < minDays) return `used within ${minDays} days`;
  }
  return whyKeepRepo(path, { own: !minDays }) || inUse(path);
}

function whyKeepTemp(path) {
  const st = attempt(() => lstatSync(path));
  if (!st) return "does not exist";
  if (!st.isDirectory()) return "not a directory";
  if (!TEMPS.some((t) => path !== t && inside(path, t))) return "neither a linked worktree nor below the temp directory";
  const top = attempt(() => real(git(path, "rev-parse", "--show-toplevel").trim()), path);
  if (top !== path) return `part of the repository ${top}`;
  if (inside(ROOT, path) || inside(real(process.cwd()), path)) return "you are in it";
  if (st.uid !== process.getuid()) return "belongs to another user";
  if (attempt(() => readFileSync("/proc/self/mountinfo", "utf8"), "").split("\n").some((l) => inside(l.split(" ")[4] ?? "", path))) return "contains a mount";
  const repos = [];
  let bare = "", foreign = "";
  const walk = (dir) => {
    const list = readdirSync(dir, { withFileTypes: true }), names = new Set(list.map((e) => e.name));
    if (names.has("HEAD") && names.has("objects") && names.has("refs")) { bare = dir; return; }
    if (dir !== path && (names.has(".git") || names.has(`.${MARK}`)) && ![RUN, ""].includes(claimed(dir))) foreign = dir;
    for (const e of list) {
      if (e.name === ".git") repos.push(dir);
      else if (e.isDirectory() && e.name !== "node_modules") walk(join(dir, e.name));
    }
  };
  try { walk(path); } catch { return "contains something unreadable"; }
  if (foreign) return `${foreign} is claimed by another session`;
  if (bare) return `contains the bare repository ${bare}`;
  for (const r of repos) {
    if (!lstatSync(join(r, ".git")).isDirectory()) return `contains linked worktree ${r}; remove that first`;
    if (attempt(() => git(r, "worktree", "list", "--porcelain").match(/^worktree /gm).length, 2) > 1) return `${r} has linked worktrees`;
    const why = whyKeepRepo(r, { everyBranch: true, own: true });
    if (why) return `${r}: ${why}`;
  }
  return inUse(path);
}

// Move it aside first: nobody can walk in through the old path any more, and whoever is already inside shows up in the second check.
function retire(path, tree, why) {
  const aside = `${path}.clean-handoff-${process.pid}`;
  const move = (a, b) => (tree ? git(ROOT, "worktree", "move", a, b) : renameSync(a, b));
  try { move(path, aside); } catch { return "could not be moved aside"; }
  const reason = why(aside);
  if (reason) { move(aside, path); return reason; }
  // No --force: git checks for changes once more itself. The branch always stays.
  try { if (tree) git(ROOT, "worktree", "remove", "--", aside); else rmSync(aside, { recursive: true }); }
  catch { attempt(() => move(aside, path)); return "could not be removed completely"; }
  return "";
}

// --- mark -------------------------------------------------------------------------------------------
if ((opt.apply || opt.labels || opt.claim.length || opt.remove.length || opt.stop.length) && !RUN) die("No session ID; export AGENT_RUN_ID=<unique> first");
if (opt.labels) { console.log(`--label ${LABEL}=${ROOT} --label ${RUN_LABEL}=${RUN}`); process.exit(0); }
if (opt.claim.length) {
  for (const arg of opt.claim) {
    const path = real(arg), st = attempt(() => lstatSync(path));
    const linked = worktrees().some((w) => real(w.path) === path);
    const no = isLink(arg) || !st?.isDirectory() ? "not a directory" : st.uid !== process.getuid() ? "belongs to another user"
      : !linked && !TEMPS.some((t) => path !== t && inside(path, t)) ? "neither a worktree of this repo nor below the temp directory"
      : !linked && attempt(() => real(git(path, "rev-parse", "--show-toplevel").trim()), path) !== path ? "part of a repository"
      : claimed(path) && claimed(path) !== RUN ? "claimed by another session"
      : days(st.birthtimeMs || st.ctimeMs) > 1 / 24 ? "older than an hour; claim things when you create them" : "";
    if (no) { say("REFUSED", path, `(${no})`); left++; } else if (!claimed(path) && !attempt(() => (writeFileSync(markOf(path), `${RUN}\n${process.env[HOST_KEY] ?? ""}\n`, { flag: "wx" }), true))) { say("REFUSED", path, "(another session was faster)"); left++; }
    else { mkdirSync(INDEX, { recursive: true, mode: 0o700 }); appendFileSync(LIST, `${path}\n`); say("CLAIMED", path); }
  }
  process.exit(left ? 1 : 0);
}

// --- act on what was named ------------------------------------------------------------------------
const verb = opt.apply ? "CLEANED" : "WOULD";
const keepReason = (id) => [...opt.keep].find(([k]) => k === id || (/^[0-9a-f]{12}$/.test(id) && k.startsWith(id)) || (id.startsWith("/") && real(k) === id))?.[1];
const refuse = (what, why) => { say("REFUSED", what, `(${why})`); left++; };
const linux = existsSync("/proc/self/environ");
const all = linux ? snapshot() : new Map();
const procs = ownProcesses(all);
const found = containers();
const boxes = found.filter((c) => c.path?.startsWith("/"));
const trees = worktrees();
const done = new Set();

for (const id of opt.stop) {
  if (/^\d{1,10}$/.test(id)) {
    const top = [...procs.values()].find((p) => p.tree.some((q) => q.pid === +id));
    if (!top) { refuse(`process ${id}`, all.has(+id) ? "not started by this session" : "not running or not visible"); continue; }
    // Only the named process and what hangs below it: its parent may belong to the agent that started you.
    const below = (q) => q.pid === +id || (q.pid !== top.pid && all.has(q.ppid) && below(all.get(q.ppid)));
    const tree = top.tree.filter(below);
    if (opt.apply && !stopTree(tree)) { refuse(`process ${id}`, "still running after SIGKILL"); continue; }
    done.add(`p${id}`);
    say(verb, `stop process ${id} ${all.get(+id).name} (+${tree.length - 1} children)`);
  } else {
    const box = found.filter((c) => c.id.startsWith(id));
    if (box.length !== 1) { refuse(`container ${id}`, "not found"); continue; }
    if (!box[0].own) { refuse(`container ${id}`, `no label ${RUN_LABEL} of this session`); continue; }
    if (opt.apply) {
      // Never -v: volumes stay, unless the agent itself chose --rm.
      attempt(() => run("docker", ["stop", box[0].id])); attempt(() => run("docker", ["rm", box[0].id]));
      if (attempt(containerIds, [box[0].id]).includes(box[0].id)) { refuse(`container ${id}`, "still there, or docker did not answer"); continue; }
    }
    done.add(`c${box[0].id}`);
    say(verb, `stop and remove container ${box[0].id.slice(0, 12)} ${box[0].name}`);
  }
}

for (const arg of opt.remove) {
  const path = real(arg);
  if (isLink(arg)) { refuse(resolve(arg), "a symlink; name the real directory"); continue; }
  const tree = trees.find((w) => real(w.path) === path);
  const check = (p) => (tree ? whyKeepWorktree({ ...tree, path: p }, 0) : whyKeepTemp(p));
  const why = (existsSync(path) && claimed(path) !== RUN ? "not claimed by this session" : "") || check(path) || (opt.apply ? retire(path, tree, check) : "");
  if (why) { refuse(path, why); continue; }
  done.add(path);
  say(verb, `remove ${tree ? "worktree" : "temp directory"} ${path}`);
}

// --- one old leftover: only what cannot belong to a live agent and cannot lose data -------------------
const old = [
  // Without --force docker itself refuses to remove a container that is running or was restarted meanwhile.
  ...boxes.filter((c) => !c.running && !keepReason(c.id.slice(0, 12)) && !existsSync(c.path) && days(Math.max(c.created, c.ended || 0)) >= 1)
    .map((c) => ({ what: `exited container ${c.id.slice(0, 12)} ${c.name}, its worktree is gone`, go: () => run("docker", ["rm", c.id]) })),
  ...trees.filter((w) => !done.has(real(w.path)) && !keepReason(real(w.path)) && claimed(w.path) !== RUN && !whyKeepWorktree(w, OLD_DAYS) && !ownerAlive(w.path))
    .map((w) => ({ what: `worktree ${w.path}, clean, pushed and unused for ${OLD_DAYS} days`, go: () => { const p = real(w.path); if (whyKeepWorktree(w, OLD_DAYS) || retire(p, w, (a) => whyKeepRepo(a) || inUse(a) || (ownerAlive(a) ? "its session is alive" : ""))) throw 0; } })),
];
if (old.length) {
  const ok = !opt.apply || attempt(() => (old[0].go(), true), false);
  say(ok ? verb : "SKIPPED", `old leftover: ${old[0].what}`, old.length > 1 ? `(${old.length - 1} more, left for the next run)` : "");
}
for (const c of boxes.filter((c) => c.running && !existsSync(c.path))) say("REPORT", `container ${c.id.slice(0, 12)} ${c.name} still runs, its worktree ${c.path} is gone`);
// --- the gate -----------------------------------------------------------------------------------------
const next = [];
const judge = (id, what) => {
  const why = keepReason(id);
  if (why) return say("KEPT", what, `(${why})`);
  say("LEFT", what); next.push(id); left++;
};
if (!linux || !ids.length) { say("UNCHECKED", `processes: ${linux ? `no session ID; export AGENT_RUN_ID before starting anything` : "needs Linux /proc"}`); unchecked++; }
for (const p of (opt.apply && linux ? ownProcesses(snapshot()) : procs).values()) if (!done.has(`p${p.pid}`)) judge(String(p.pid), `process ${p.pid} ${p.name} (+${p.tree.length - 1} children) in ${p.cwd}`);
for (const c of found) if (!done.has(`c${c.id}`) && c.own) judge(c.id.slice(0, 12), `container ${c.id.slice(0, 12)} ${c.name}${c.running ? "" : " (exited)"}`);
// Worktrees also straight from git, so one that was moved is still found.
for (const dir of new Set([...claims(), ...trees.map((w) => real(w.path)).filter((d) => RUN && existsSync(d) && claimed(d) === RUN)])) if (!done.has(dir)) judge(dir, `directory ${dir}`);

if (next.length) console.log("\nYours: --stop <id> or --remove <path>, then --apply. Needed, or started by your parent agent: --keep <id>=<reason>");
if (opt.apply && !claims().length) rmSync(LIST, { force: true });
const planned = !opt.apply && done.size;
console.log(`\nGATE ${left || planned ? "NOT CLEAN" : unchecked ? "INCOMPLETE" : "CLEAN"}: ${left} left, ${opt.keep.size} kept, ${unchecked} unchecked${planned ? `, ${done.size} waiting for --apply` : ""}`);
process.exit(left || planned ? 1 : unchecked ? 2 : 0);
