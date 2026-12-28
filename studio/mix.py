#!/usr/bin/env python3
"""Mix voice, a music bed (ducked under the voice) and sound effects, timed to spoken words.
<video>/sound.json: {"music": {"file": "...", "gain": 0.2}, "cues": [{"word": "Step", "nth": 1, "offset": 0, "file": "...", "gain": 0.6}]}
Files are relative to the editor repo's audio/library (not copied into this repository)."""
import json, subprocess
from pathlib import Path

def when(words, cue):
    if "word" not in cue:
        return cue["time"]
    hits = [w["s"] for w in words if w["w"].lower() == cue["word"].lower()]
    n = cue.get("nth", 1)
    if len(hits) < n:
        raise SystemExit(f"sound.json: word not spoken {n} time(s): {cue['word']}")
    return max(0, hits[n - 1] + cue.get("offset", 0))

def mix(video: Path, editor: Path, picture: Path, out: Path):
    spec = json.loads((video / "sound.json").read_text(encoding="utf-8"))
    words = json.loads((video / "words.json").read_text(encoding="utf-8"))
    lib = editor / "audio/library"
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(picture)],
                               capture_output=True, text=True, check=True).stdout)
    inputs = ["-i", str(picture), "-i", str(video / "voice.mp3"), "-stream_loop", "-1", "-i", str(lib / spec["music"]["file"])]
    fmt = "aresample=48000,aformat=channel_layouts=stereo"
    graph = [f"[1:a]{fmt},loudnorm=I=-15:TP=-3,aresample=48000,apad,atrim=0:{dur},asplit[vo][key]",
             f"[2:a]{fmt},atrim=0:{dur},loudnorm=I=-20:TP=-6,aresample=48000,volume={spec['music']['gain']},afade=t=out:st={dur - 1.2}:d=1.2[bed]",
             "[bed][key]sidechaincompress=threshold=0.03:ratio=6:attack=15:release=250[ducked]"]
    names = ["[vo]", "[ducked]"]
    for i, cue in enumerate(spec["cues"]):
        inputs += ["-i", str(lib / cue["file"])]
        ms = int(when(words, cue) * 1000)
        graph.append(f"[{i + 3}:a]{fmt},volume={cue.get('gain', 0.6)},adelay={ms}:all=1[s{i}]")
        names.append(f"[s{i}]")
    graph.append(f"{''.join(names)}amix=inputs={len(names)}:duration=first:normalize=0,loudnorm=I=-14:TP=-2,aresample=48000[a]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(graph), "-map", "0:v", "-map", "[a]",
                    "-t", str(dur), "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", str(out)], check=True)
