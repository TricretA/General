#!/usr/bin/env python3
"""One-time setup on a new computer:  python setup.py   (add --research for the two research tools)
Needs: Python 3.10+, Node 20+, git, FFmpeg. Docker Desktop only for posting with Postiz."""
import os, shutil, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
STUDIO = ROOT / "studio"
VENV = STUDIO / ".venv"
PY = VENV / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
EDITOR = Path(os.environ.get("EDITOR_REPO", ROOT.parent / "claude-video-editor"))

def run(cmd, **kw):
    print(">", " ".join(map(str, cmd)))
    subprocess.run([str(c) for c in cmd], check=True, **kw)

def clone(url, to):
    if not to.exists():
        run(["git", "clone", "--depth", "1", url, to])

missing = [t for t in ("git", "node", "npm", "ffmpeg", "ffprobe") if not shutil.which(t)]
if missing:
    sys.exit("Install these first, then run again: " + ", ".join(missing))

# private repo: git must be signed in to GitHub as its owner
clone("https://github.com/TricretA/Claude-Video-Editor.git", EDITOR)
if not PY.exists():
    run([sys.executable, "-m", "venv", VENV])
run([PY, "-m", "pip", "install", "-q", "-r", STUDIO / "requirements.txt"])
npm, npx = shutil.which("npm"), shutil.which("npx")
run([npm, "install", "--no-audit", "--no-fund"], cwd=STUDIO)
run([npx, "playwright", "install", "chromium"], cwd=STUDIO)
if "--research" in sys.argv:
    for name, url in [("last30days", "mvanhorn/last30days-skill"), ("agent-reach", "Panniantong/Agent-Reach")]:
        clone(f"https://github.com/{url}.git", ROOT / "vendor" / name)
    shutil.copytree(ROOT / "vendor/last30days/skills/last30days", ROOT / ".claude/skills/last30days", dirs_exist_ok=True)
    run([PY, "-m", "pip", "install", "-q", ROOT / "vendor/agent-reach", "yt-dlp"])
print(f"\nReady. Make a video:\n  {PY} studio/make.py claude-poster")
