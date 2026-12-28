#!/usr/bin/env python3
"""Make one video: voice, film, render, loudness trim, quality gate.
   python studio/make.py claude-poster            (macOS/Linux)     studio\\.venv\\Scripts\\python studio\\make.py claude-poster (Windows)
"""
import os, shutil, subprocess, sys
from pathlib import Path
from build import build
from mix import mix

STUDIO = Path(__file__).resolve().parent
REPO = STUDIO.parent
EDITOR = Path(os.environ.get("EDITOR_REPO", REPO.parent / "claude-video-editor"))

def run(*cmd, **kw):
    subprocess.run([str(c) for c in cmd], check=True, **kw)

def main(name):
    video = STUDIO / "videos" / name
    out = STUDIO / "out" / name
    if not EDITOR.exists():
        sys.exit(f"Editor repo not found at {EDITOR}. Run setup.py, or set EDITOR_REPO.")
    out.mkdir(parents=True, exist_ok=True)
    if not (video / "words.json").exists():
        run(sys.executable, STUDIO / "voice.py", video / "script.txt", video)
    build(video, EDITOR)
    # the editor repo renderer loads Playwright from here
    modules = [str(STUDIO / "node_modules")]
    modules.append(subprocess.run("npm root -g", shell=True, capture_output=True, text=True).stdout.strip())
    env = {**os.environ, "NODE_PATH": os.pathsep.join(modules)}
    raw, final = out / "raw.mp4", out / f"{name}.mp4"
    render = [shutil.which("node"), EDITOR / "engines/canvas/render_canvas.mjs", video / "film.html", raw]
    if (video / "sound.json").exists():
        run(*render, "--no-audio", env=env)
        mix(video, EDITOR, raw, final)
    else:  # effects and music synthesized by the engine
        run(*render, "--vo", video / "voice.mp3", env=env)
        run("ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-c:v", "copy", "-af", "volume=-0.4dB", "-c:a", "aac", "-b:a", "192k", final)
    raw.unlink()
    run(sys.executable, "-I", EDITOR / "tools/video_eyes.py", "report", final, "--out", out / "qa")
    print(f"\nVideo: {final}\nFrames to review: {out / 'qa' / 'sheet.jpg'}")

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "claude-poster")
