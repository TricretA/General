# Tricreta social system

Claude plans, makes and checks each video. You approve. Postiz publishes. **Nothing is published without your approval.**

## The loop
| Step | What happens | Tools |
|---|---|---|
| 1. Research (Monday) | What people in the niche said in the last 30 days | Last 30 Days, Agent Reach |
| 2. Plan | 4 videos for the week, from the research and last week's numbers | Instagram Skill, `CONTENT_PLAN.md` |
| 3. Write | Hook scored, caption de-slopped | Instagram Skill, Humanizer |
| 4. Make | Voice, motion, sound, real product images | `studio/`, the canvas engine from Claude-Video-Editor; HyperFrames for real footage |
| 5. Check | Motion and loudness gates, frame sheet, speech transcribed back; fix and repeat | `video_eyes.py` |
| 6. Approve | You watch and say yes or no | you |
| 7. Publish | Only items with `"approved": true` | `studio/publish.py`, Postiz |
| 8. Learn | Keep what worked, drop what did not | Postiz analytics, Instagram Skill |

## Where each of the 10 repos ends up
| Repo | Role |
|---|---|
| Postiz | Publisher (needs a server and your platform developer apps) |
| Instagram Skill | Hooks, captions, weekly audit |
| Humanizer | Final wording pass |
| Last 30 Days | Weekly research |
| Agent Reach | Second research source (YouTube and web, no logins) |
| HyperFrames | Editing real recordings |
| OpenMotion | Spare template source; not in the weekly loop |
| OpenShorts | Only when there is a long recording; needs a Gemini key or local model |
| TrendRadar | Optional alerts after its sources are changed to English ones |
| Hypit | Not used: needs paid generation models |

Test evidence: `TEST_RESULTS.md`.

## Run it on your computer
Install Python 3.10+, Node 20+, git and FFmpeg, and sign git in to GitHub. Then, in this folder:

    python setup.py
    studio/.venv/bin/python studio/make.py claude-poster       # Windows: studio\\.venv\\Scripts\\python studio\\make.py claude-poster

The video appears in `studio/out/`. Open the folder in Claude Code and it reads `CLAUDE.md`. Add the Tricreta connector (`https://mcp.tricreta.com/mcp`) so it can make real renders.
`setup.py` puts the Claude-Video-Editor repo next to this one. Tested on Linux only.

Posting: `postiz/README.md`. Comment replies: `COMMENT_TO_DM.md`.
