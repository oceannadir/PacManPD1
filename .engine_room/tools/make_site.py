#!/usr/bin/env python3
"""Builds what the landing page links to:
  demo/           the dashboard running in the browser, with no START.exe
  PacManPD1.zip   the download: START.exe and .engine_room, ready to run

Run it from anywhere after changing the dashboard or the game:
    python .engine_room/tools/make_site.py
The demo is a copy of .engine_room/dashboard/web with the game's Content,
the current project.json and .cs files, plus demo-api.js, a small fake
server that answers the dashboard's /api/... calls inside the browser.
"""
import json, os, shutil, zipfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
WEB = os.path.join(ROOT, ".engine_room", "dashboard", "web")
GAME = os.path.join(ROOT, ".engine_room", "game", "PacManPD1")
PROJECT = os.path.join(ROOT, ".engine_room", "dashboard", "project.json")
OUT = os.path.join(ROOT, "demo")
ZIP = os.path.join(ROOT, "PacManPD1.zip")
HERE = os.path.dirname(os.path.abspath(__file__))

shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(WEB, OUT)

# the pictures and sounds of the game, next to the page (not at /content/ like START.exe serves them)
os.makedirs(os.path.join(OUT, "content"))
content = []
for name in sorted(os.listdir(os.path.join(GAME, "Content"))):
    full = os.path.join(GAME, "Content", name)
    if not os.path.isfile(full):
        continue
    shutil.copy(full, os.path.join(OUT, "content", name))
    content.append({"name": name, "size": os.path.getsize(full)})

files = []
for folder, dirs, names in os.walk(GAME):
    dirs[:] = [d for d in dirs if d not in ("bin", "obj", ".vs", "DebugTools", "Content", ".config")]
    for name in names:
        if name.endswith(".cs"):
            full = os.path.join(folder, name)
            rel = os.path.relpath(full, GAME).replace(os.sep, "/")
            with open(full, encoding="utf-8-sig") as f:
                files.append({"path": rel, "content": f.read().replace("\r\n", "\n"), "modified": "2026-12-16T00:00:00Z"})
files.sort(key=lambda f: f["path"])

with open(PROJECT, encoding="utf-8-sig") as f:
    project = f.read()

with open(os.path.join(OUT, "demo-data.js"), "w", encoding="utf-8") as f:
    f.write("window.DEMO = " + json.dumps({"project": project, "files": files, "content": content}) + ";\n")
shutil.copy(os.path.join(HERE, "demo-api.js"), os.path.join(OUT, "demo-api.js"))

# absolute /content/ paths become relative, so the page works in any folder (GitHub Pages: /PacManPD1/demo/)
for name in os.listdir(OUT):
    if name.endswith(".js"):
        p = os.path.join(OUT, name)
        with open(p, encoding="utf-8") as f:
            text = f.read()
        text = text.replace('"/content/"', '"content/"').replace('src="/content/', 'src="content/')
        with open(p, "w", encoding="utf-8") as f:
            f.write(text)

index = os.path.join(OUT, "index.html")
with open(index, encoding="utf-8") as f:
    html = f.read()
first = html.index("<script")
html = html[:first] + '<script src="demo-data.js"></script>\n<script src="demo-api.js"></script>\n' + html[first:]
html = html.replace("<title>pacman pd1.</title>", "<title>pacman pd1. · demo</title>")
with open(index, "w", encoding="utf-8") as f:
    f.write(html)
print("demo/ ready:", len(files), ".cs files,", len(content), "content files")

# the download: what a student needs to run it, inside one PacManPD1 folder
SKIP_DIRS = {"bin", "obj", ".vs", "trash", "history", "runner", "tools"}
SKIP_FILES = {"port.txt", "server_log.txt", "student.json"}
count = 0
with zipfile.ZipFile(ZIP, "w", zipfile.ZIP_DEFLATED) as z:
    z.write(os.path.join(ROOT, "START.exe"), "PacManPD1/START.exe")
    count += 1
    for folder, dirs, names in os.walk(os.path.join(ROOT, ".engine_room")):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for name in sorted(names):
            if name in SKIP_FILES or name.endswith(".user"):
                continue
            full = os.path.join(folder, name)
            z.write(full, "PacManPD1/" + os.path.relpath(full, ROOT).replace(os.sep, "/"))
            count += 1
print("PacManPD1.zip ready:", count, "files,", os.path.getsize(ZIP) // 1024, "KB")
