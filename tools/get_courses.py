#!/usr/bin/env python3
"""Download MIT course material to your own computer, for your own study.

What it gets
  1. MIT OpenCourseWare "Download course" packages: the whole course site as a zip
     (readings, lecture notes, problem sets, exams, labs). OCW publishes these under
     Creative Commons BY-NC-SA, so you may keep and adapt them with credit, not for sale.
  2. Optional mirrors of two public course websites that are not on OCW:
     MIT 6.031 Software Construction (Spring 2020) and MIT 6.5840 Distributed Systems.
     These sites carry no licence statement, so keep them for personal study only.

Usage (Python 3.8 or later, no extra packages):
  python get_courses.py                 # OCW packages only, into ./mit-courses
  python get_courses.py --sites         # also mirror the 6.031 and 6.5840 sites
  python get_courses.py --out D:\\mit    # choose the folder

It prints what it got and what it could not get. Nothing is uploaded anywhere.
"""
import argparse
import html.parser
import os
import sys
import time
import urllib.parse
import urllib.request

OCW = "https://ocw.mit.edu/courses/"

# Slugs checked to exist on 2026-12-18 are marked "checked". The others are expected to exist;
# the script reports any that are missing rather than guessing.
COURSES = [
    ("6-005-software-construction-spring-2016", "checked"),
    ("6-033-computer-system-engineering-spring-2018", "checked"),
    ("6-858-computer-systems-security-fall-2014", "checked"),
    ("6-830-database-systems-fall-2010", "checked"),
    ("6-006-introduction-to-algorithms-spring-2020", "not checked"),
    ("6-046j-design-and-analysis-of-algorithms-spring-2015", "not checked"),
    ("6-172-performance-engineering-of-software-systems-fall-2018", "not checked"),
    ("6-828-operating-system-engineering-fall-2012", "not checked"),
    ("6-042j-mathematics-for-computer-science-spring-2015", "not checked"),
    ("6-004-computation-structures-spring-2017", "not checked"),
]

SITES = [
    ("6.031-sp20", "https://web.mit.edu/6.031/www/sp20/"),
    ("6.5840", "https://pdos.csail.mit.edu/6.824/"),
]

UA = {"User-Agent": "personal-study-downloader/1.0 (one request per second)"}


def fetch(url, timeout=60):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read(), r.headers.get("Content-Type", "")


class Links(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.hrefs = []

    def handle_starttag(self, tag, attrs):
        for k, v in attrs:
            if k in ("href", "src") and v:
                self.hrefs.append(v)


def links(page_bytes, base):
    p = Links()
    p.feed(page_bytes.decode("utf-8", "replace"))
    return [urllib.parse.urljoin(base, h.split("#")[0]) for h in p.hrefs]


def download(url, dest):
    tmp = dest + ".part"
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=300) as r, open(tmp, "wb") as f:
        total = int(r.headers.get("Content-Length") or 0)
        got = 0
        while True:
            chunk = r.read(1 << 20)
            if not chunk:
                break
            f.write(chunk)
            got += len(chunk)
            if total:
                print(f"\r    {got >> 20} of {total >> 20} MB", end="", flush=True)
    os.replace(tmp, dest)
    print()


def get_ocw(slug, out):
    page = OCW + slug + "/download/"
    try:
        body, _ = fetch(page)
    except Exception as e:
        return f"could not open {page}: {e}"
    zips = sorted({u for u in links(body, page) if u.lower().endswith(".zip")})
    if not zips:
        return f"no zip link found on {page} (the page layout may have changed; open it in a browser)"
    url = zips[0]
    dest = os.path.join(out, slug + ".zip")
    if os.path.exists(dest):
        return f"already have {dest}"
    print(f"  {slug}\n    {url}")
    try:
        download(url, dest)
    except Exception as e:
        return f"download failed: {e}"
    return f"saved {dest} ({os.path.getsize(dest) >> 20} MB)"


def mirror(name, root, out, limit=3000):
    """Breadth-first copy of pages and files under `root`, one request per second."""
    base = os.path.join(out, name)
    seen, queue, saved, failed = set(), [root], 0, 0
    while queue and saved < limit:
        url = queue.pop(0)
        if url in seen or not url.startswith(root):
            continue
        seen.add(url)
        try:
            body, ctype = fetch(url)
        except Exception:
            failed += 1
            continue
        rel = urllib.parse.urlparse(url).path[len(urllib.parse.urlparse(root).path):]
        if rel == "" or rel.endswith("/"):
            rel += "index.html"
        path = os.path.join(base, *rel.split("/"))
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "wb") as f:
            f.write(body)
        saved += 1
        if "html" in ctype:
            queue.extend(u for u in links(body, url) if u.startswith(root) and u not in seen)
        time.sleep(1)
    return f"{saved} files saved to {base}, {failed} failed" + (" (stopped at the limit)" if queue else "")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="mit-courses")
    ap.add_argument("--sites", action="store_true", help="also mirror the 6.031 and 6.5840 websites")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    report = []
    for slug, status in COURSES:
        report.append((slug, status, get_ocw(slug, a.out)))
        time.sleep(1)
    if a.sites:
        for name, root in SITES:
            print(f"  mirroring {root}")
            report.append((name, "site", mirror(name, root, a.out)))
    print("\nResult")
    for slug, status, msg in report:
        print(f"  {slug} [{status}]: {msg}")
    print("\nNext: add the zips to the Claude project, or keep this folder open in the Claude desktop app.")


if __name__ == "__main__":
    sys.exit(main())
