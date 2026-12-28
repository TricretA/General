#!/usr/bin/env python3
"""Assemble <video>/film.html from the editor repo's canvas engine, the story, the word timings and the images."""
import base64, json, mimetypes, sys
from pathlib import Path

def build(video: Path, editor: Path):
    src = (editor / "engines/canvas/vertical-kinetic-template.html").read_text(encoding="utf-8")
    core = src[src.index("const CM = (() =>"):src.index("// STYLE: Creator Motion Graphics")]
    data = {p.stem: f"data:{mimetypes.guess_type(p.name)[0]};base64," + base64.b64encode(p.read_bytes()).decode()
            for p in sorted((video / "assets").iterdir())}
    story = (video / "story.js").read_text(encoding="utf-8").replace("/*WORDS*/[]", (video / "words.json").read_text(encoding="utf-8"))
    html = f"""<meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@700;800">
<canvas id="stage" width="1080" height="1920"></canvas><script>
{core}
{story}
const SRC = {json.dumps(data)};
Promise.all([...Object.entries(SRC).map(([k, v]) => new Promise(r => {{ const i = new Image(); i.onload = () => {{ IMG[k] = i; r(); }}; i.src = v; }})),
  document.fonts.load('60px Anton'), document.fonts.load('700 30px Inter'), document.fonts.load('800 30px Inter')])
  .then(() => {{ window.seek(0); window.__ready = true; }});
</script>"""
    (video / "film.html").write_text(html, encoding="utf-8")

if __name__ == "__main__":
    build(Path(sys.argv[1]), Path(sys.argv[2]))
