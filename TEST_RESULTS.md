# Test results, 28 December 2026 (cloud container, nothing posted)

| Repo | Ran | Result |
|---|---|---|
| Postiz | Docker stack | Registered a test account, listed channels, uploaded a video through the public API, rejected an unknown channel. Platform login links had empty app keys, so no account was connected and **publishing is untested**. |
| OpenShorts | Docker build and start | Service healthy. Clipping stops with "Missing X-Gemini-Key header". Clipping untested. |
| Instagram Skill | Scripts | Hook ranking and AI-text scoring work. |
| Humanizer | Applied to a sample | The other tool's score went from 31.7 to 62.0 on one short sample. Weak evidence. |
| Last 30 Days | Real query | 9 YouTube, 8 Hacker News, 10 web results. Reddit blocked from this network. |
| Agent Reach | Channel checks | Web search and V2EX pass; YouTube read and search pass; GitHub needs a login; page reader failed. |
| HyperFrames | Render | Renders. Stock portrait starter looked broken. Editing real footage untested. |
| OpenMotion | Build and render | Studio builds (needed 8 GB Node heap). A bundled template rendered a clean 20 s video. Cloning a reference untested. |
| TrendRadar | One run | 255 headlines, mostly Chinese platforms. AI summaries need an API key. |
| Hypit | Install and check | Example source validates. Pricing and generation need a runtime with model services. Bundled offline example failed on a result-file error. |

Setup fixes needed here only because of this container's network proxy: certificate settings for Postiz and OpenShorts builds.
