# Tricreta social: weekly run

Goal: waitlist signups for tricreta.com/waitlist. Views are only a step toward that.

## Fixed facts
- Metricool brand id 6540629, timezone Africa/Nairobi. Instagram, TikTok, Facebook connected.
- Everything new is created with "draft": true. Publish only after the owner says so in chat.
- Metricool Free: 20 scheduled posts/month, 30 days of analytics. Plan max 4 posts/week, one post for all three networks.
- TikTok needs tiktokData.title. Use REEL type for Instagram and Facebook.

## Steps
1. Pull the last 30 days: IG reels IGRE02,03,06,23,11,09,24,30. TikTok TKPO02,05,07,08,09,10,15.
2. Rank by views and skip rate. Keep the best angle, drop the worst. Say which and why in 3 lines.
3. Write 4 videos as social/videos/YYYY-MM-DD-slug.json. Skills: ig-reel (hook), humanizer (caption).
   - First 2 seconds show a concrete problem with a real object on screen.
   - One call to action. No invented customers, numbers or testimonials.
4. Render: node social/render.js <spec> social/out/<slug>.mp4. Look at frames at several times before uploading.
5. Host: Tricreta media_upload (no arguments), then curl -F "file=@...;type=video/mp4" "<upload_url>".
6. Metricool createScheduledPost with draft true, 18:00 Nairobi, spread across the week.
7. Report: what was drafted, one line each, and ask which to publish. Publishing = updateScheduledPost with draft false.

## Limits
- render.js makes text-and-card motion videos with a silent track. It does not replace footage of a person or the real product screen.
- Owner footage, when there is any, beats generated video: a 30s phone or screen recording is enough.
- Comments and DMs are not automated. The owner answers them.
