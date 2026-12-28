#!/bin/sh
# Voice -> film -> render -> quality gate. Run from studio/film. Needs EDITOR_REPO (the Claude-Video-Editor checkout).
set -e
R=${EDITOR_REPO:-/home/user/claude-video-editor}
[ -f words.json ] || python3 ../voice.py script.txt .
python3 build.py
NODE_PATH=$(npm root -g) node $R/engines/canvas/render_canvas.mjs film.html ../out/video.mp4 --vo voice.mp3
# keep the true peak under the -1.5 dB gate
ffmpeg -y -loglevel error -i ../out/video.mp4 -c:v copy -af volume=-0.4dB -c:a aac -b:a 192k ../out/tmp.mp4 && mv ../out/tmp.mp4 ../out/video.mp4
python3 -I $R/tools/video_eyes.py report ../out/video.mp4 --out ../out/qa
