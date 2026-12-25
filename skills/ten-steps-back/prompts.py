#!/usr/bin/env python3
"""Export prompts typed by the user in T3 Code (read-only, private scratch use only).

  prompts.py --list                         projects and prompt counts
  prompts.py --project NAME [--since DATE]  typed prompts for one project
  prompts.py --thread ID                    one thread
  prompts.py --project NAME --grep REGEX    filter; --all instead of --project reads every project

Long pastes are trimmed, repeated lines deduplicated, and common secret formats masked.
Never commit exported output to a repository.
"""
import argparse, os, re, sqlite3, sys
from collections import Counter

KEYS = re.compile(
    r"sk-[\w-]{12,}|gh[pousr]_\w{20,}|github_pat_\w{20,}|[rps]k_(?:live|test)_\w+|whsec_\w+"
    r"|eyJ[\w-]{20,}\.[\w.-]+|AKIA\w{12,}|xox[abprs]-[\w-]+|AIza[\w-]{30,}"
    r"|-----BEGIN [A-Z ]*PRIVATE KEY-----.*?-----END [A-Z ]*PRIVATE KEY-----"
    r"|(?i:(?:passwor[dt]|kennwort|token|secret|api[ _-]?key)\s*[:=]\s*)\S+", re.S)

LONE = re.compile(r"^(?=\S*\d)(?=\S*[a-z])(?=\S*[A-Z])[\w+/=.-]{24,}$", re.M)

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
ap.add_argument("--list", action="store_true")
ap.add_argument("--project")
ap.add_argument("--thread")
ap.add_argument("--grep")
ap.add_argument("--all", action="store_true", help="every project, including any with client or patient data")
ap.add_argument("--since", default="")
ap.add_argument("--max", type=int, default=3000, help="characters kept per prompt")
ap.add_argument("--db", default=os.path.expanduser("~/.t3/userdata/statev2.sqlite"))
a = ap.parse_args()
if not (a.list or a.project or a.thread or a.all):
    ap.error("choose --list, --project NAME, --thread ID or --all")
if not os.path.exists(a.db):
    sys.exit(f"No T3 Code history at {a.db}. Pass --db, or read transcripts from the active harness.")

try:
    db = sqlite3.connect(f"file:{a.db}?mode=ro", uri=True)
    rows = db.execute("""
        select m.created_at, m.thread_id, t.title, coalesce(p.title, 'No project'), json_extract(m.payload_json, '$.text')
        from orchestration_v2_projection_messages m
        join orchestration_v2_projection_threads t on t.thread_id = m.thread_id
        left join projection_projects p on p.project_id = t.project_id
        where m.role = 'user' and json_extract(m.payload_json, '$.createdBy') = 'user' and m.created_at >= ?
        order by m.created_at""", (a.since,)).fetchall()
except sqlite3.Error as e:
    sys.exit(f"T3 Code database query failed ({e}). Check schema in {__file__}.")

if a.list:
    for name, n in Counter(r[3] for r in rows).most_common():
        print(f"{n:5}  {name}")
    sys.exit()

seen = set()
def tidy(text):
    text = re.sub(r"<t3_context.*?</t3_context>", "", text, flags=re.S)
    text = re.sub(r"\(t3-citation:[^)]*\)", "(quote)", text)
    text = LONE.sub("[masked]", KEYS.sub("[masked]", text))
    lines = []
    for line in text.split("\n"):
        key = re.sub(r"\W+", "", line.lower())[:300]
        if len(key) > 120:
            if key in seen:
                line = f"[pasted before: {line[:70]}…]"
            seen.add(key)
        lines.append(line)
    text = "\n".join(lines).strip()
    cut = len(text) - a.max
    return text if cut <= 0 else f"{text[:a.max * 3 // 4]}\n[… {cut} characters cut …]\n{text[-a.max // 4:]}"

shown, thread = 0, None
for at, tid, title, project, text in rows:
    text = text or ""
    if a.project and a.project.lower() not in project.lower(): continue
    if a.thread and not tid.startswith(a.thread): continue
    if a.grep and not re.search(a.grep, text, re.I): continue
    body = tidy(text)
    if not body: continue
    if tid != thread:
        print(f"\n## {title}  ({project}, {tid[:8]})")
        thread = tid
    print(f"\n[{at[:16]}] {body}")
    shown += 1
print(f"{shown} prompts", file=sys.stderr)
if not shown:
    sys.exit("Nothing matched. Try --list for project names.")
