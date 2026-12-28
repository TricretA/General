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

## Make a video
    cd studio/film && EDITOR_REPO=/path/to/Claude-Video-Editor sh ../make.sh
Needs Node with Playwright, FFmpeg, Python with `edge-tts`, numpy and Pillow. Output: `studio/out/`.

## What still needs you
1. A server for Postiz (the test used about 2.2 GB of memory) with an HTTPS address, for example a subdomain.
2. Developer apps at TikTok and Meta; put their keys into Postiz. Until TikTok audits the app, its posts are private only.
3. Connect the accounts in Postiz and give the Postiz API key to the environment as a secret (never in this repo).
4. 30 to 60 seconds of screen or phone recording each week.
