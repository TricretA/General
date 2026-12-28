# Tricreta social studio

Claude plans and makes short videos, checks them, and publishes only what the owner approves.

## Rules
- Post, schedule or draft nothing on any platform until the owner asks. `studio/publish.py` refuses items without `"approved": true`; only the owner's words justify setting it.
- Tricreta is invite only. Never tell viewers they can sign up and use it today; the free tools (tricreta.com/tools) need no account.
- Show only what was really done: run the flow with the Tricreta connector first and use those renders. Recreated screens are labelled.
- A video must be understood with the sound off: result first, numbered steps, one call to action.

## Make a video
1. Copy `studio/videos/claude-poster/` to a new folder: `script.txt` (under 75 words), `assets/`, `story.js`. Delete `words.json` and `voice.mp3` whenever the script changes.
2. `python studio/make.py <folder>` (use `studio/.venv`). The video editing repo sits next to this one; read its `skills/director/studio-director/SKILL.md` for technique.
3. Read `studio/out/<folder>/qa/sheet.jpg` and frames at full size. Fix overlaps, empty space, claims the picture does not show. Re-render.
4. Show the owner the MP4 and wait.

See `README.md`, `CONTENT_PLAN.md`, `postiz/README.md`, `COMMENT_TO_DM.md`.
