"""Search and read prompt-motion.com, a free library of Claude-made motion
graphics with the prompt shown beside each video. Plain HTTP, no browser.

  python -I prompt_motion.py refresh          rebuild prompt-motion-index.tsv (about 240 pages, a few minutes)
  python -I prompt_motion.py search WORDS...  entries whose title, tags, stack or prompt contain every word
  python -I prompt_motion.py get SLUG         print one entry's full prompt and its credit

SLUG is the last part of the entry URL, for example aschapmann-131210.
Prompts belong to their creators (credited on each entry); see SKILL.md for how to use them.
"""
import html
import os
import re
import sys
import time
import urllib.request

BASE = "https://prompt-motion.com"
HERE = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(HERE, "prompt-motion-index.tsv")
UA = {"User-Agent": "video-production-reference/1.0"}


def fetch(path):
    req = urllib.request.Request(BASE + path, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def text_lines(page):
    t = re.sub(r"<script.*?</script>|<style.*?</style>", "", page, flags=re.S)
    t = html.unescape(re.sub(r"<[^>]+>", "\n", t))
    return [ln.strip() for ln in t.splitlines() if ln.strip()]


def parse_entry(slug):
    lines = text_lines(fetch("/" + slug))
    # layout: ... "All videos", name, "@", handle, "View post", "(opens...)", TITLE, tags..., "Prompt", "Customize", "Copied", "Copy", PROMPT, ["Show all"], "This prompt was taken...", ..., "Model", X, ["Stack"|"Iterations", Y], "Posted", date
    try:
        i = lines.index("View post")
    except ValueError:
        return None
    handle = lines[i - 1] if i else ""
    j = lines.index("Prompt")
    title = lines[i + 2] if i + 2 < j else ""
    tags = [x for x in lines[i + 3:j]]
    k = lines.index("Copy", j)
    stop = next((n for n in range(k + 1, len(lines)) if lines[n].startswith("This prompt was taken")), len(lines))
    prompt_lines = [x for x in lines[k + 1:stop] if x != "Show all"]
    prompt = " ".join(prompt_lines)
    meta = {}
    for key in ("Model", "Stack", "Iterations", "Posted"):
        if key in lines[stop:]:
            meta[key] = lines[lines.index(key, stop) + 1]
    return {
        "slug": slug, "handle": handle, "title": title, "tags": ",".join(tags),
        "model": meta.get("Model", ""), "stack": meta.get("Stack", ""),
        "iterations": meta.get("Iterations", ""), "posted": meta.get("Posted", ""),
        "prompt": prompt,
    }


def refresh():
    home = fetch("/")
    slugs = sorted(set(re.findall(r'href="/([a-z0-9._-]+-[0-9a-f]{6})"', home)))
    rows = []
    for n, s in enumerate(slugs, 1):
        try:
            e = parse_entry(s)
        except Exception as ex:  # keep going; report at the end
            print("skip", s, ex, file=sys.stderr)
            continue
        if e:
            rows.append(e)
        time.sleep(0.15)
    with open(INDEX, "w", encoding="utf-8") as f:
        f.write("slug\thandle\ttitle\ttags\tmodel\tstack\titerations\tposted\tprompt_start\n")
        for e in rows:
            ps = e["prompt"][:220].replace("\t", " ")
            f.write("\t".join([e["slug"], e["handle"], e["title"], e["tags"], e["model"], e["stack"], e["iterations"], e["posted"], ps]) + "\n")
    print(len(rows), "entries written to", INDEX)


def search(words):
    if not os.path.exists(INDEX):
        sys.exit("No index yet: run refresh first.")
    ws = [w.lower() for w in words]
    for ln in open(INDEX, encoding="utf-8").read().splitlines()[1:]:
        if all(w in ln.lower() for w in ws):
            c = ln.split("\t")
            print(f"{BASE}/{c[0]} | {c[2]} | {c[1]} | {c[3]} | {c[4]} {c[5]} | {c[8][:110]}")


def get(slug):
    e = parse_entry(slug)
    if not e:
        sys.exit("Entry not found or the page layout changed: open it in Playwright instead.")
    print(f"{e['title']} by {e['handle']} ({BASE}/{slug})\nModel {e['model']} {e['stack']} {e['iterations']} posted {e['posted']}\n")
    print(e["prompt"])


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        print(__doc__)
    elif a[0] == "refresh":
        refresh()
    elif a[0] == "search":
        search(a[1:])
    elif a[0] == "get" and len(a) == 2:
        get(a[1])
    else:
        print(__doc__)
