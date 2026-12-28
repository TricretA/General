#!/usr/bin/env python3
"""Assemble film.html from the editor repo's canvas engine (core + sound kit), story.js, words and posters."""
import base64, io, json, os, sys
from PIL import Image
REPO = os.environ.get("EDITOR_REPO", "/home/user/claude-video-editor")
src = open(f"{REPO}/engines/canvas/vertical-kinetic-template.html").read()
core = src[src.index("const CM = (() =>"):src.index("// STYLE: Creator Motion Graphics")]
posters = {"product": "ecommerce/ecommerce-product-spotlight", "listing": "real-estate/real-estate-listing", "sold": "real-estate/real-estate-just-sold",
           "speaker": "events/event-speaker-card", "ticket": "events/event-ticket", "sale": "ecommerce/ecommerce-sale-banner",
           "arrival": "ecommerce/ecommerce-new-arrival", "recipe": "pinterest/pinterest-recipe", "listicle": "pinterest/pinterest-listicle",
           "course": "education/course-launch", "hiring": "jobs/jobs-join-our-team", "webinar": "events/event-webinar"}
data = {}
for k, p in posters.items():
    folder, stem = p.split("/")
    d = f"{REPO}/samples/demo-pack/posters/{folder}"
    f = next(x for x in os.listdir(d) if x.startswith(stem + "__story"))
    b = io.BytesIO(); Image.open(f"{d}/{f}").convert("RGB").resize((760, 1351)).save(b, "JPEG", quality=90)
    data[k] = "data:image/jpeg;base64," + base64.b64encode(b.getvalue()).decode()
story = open("story.js").read().replace("/*WORDS*/[]", open("words.json").read())
# box coordinates in story.js are in 1080-wide poster pixels
story = story.replace("return { x: cx - w / 2, y: cy - h / 2, k: w / img.width };", "return { x: cx - w / 2, y: cy - h / 2, k: w / 1080 };")
html = f"""<meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Anton&family=Poppins:wght@800&family=Playfair+Display:wght@700&family=Inter:wght@700;800">
<canvas id="stage" width="1080" height="1920"></canvas><script>
{core}
{story}
const SRC = {json.dumps(data)};
Promise.all([...Object.entries(SRC).map(([k, v]) => new Promise(r => {{ const i = new Image(); i.onload = () => {{ IMG[k] = i; r(); }}; i.src = v; }})),
  document.fonts.load('60px Anton'), document.fonts.load('700 30px Inter'), document.fonts.load('800 30px Inter'), document.fonts.load('800 30px Poppins'), document.fonts.load('700 30px "Playfair Display"')])
  .then(() => {{ window.seek(0); window.__ready = true; }});
</script>"""
open("film.html", "w").write(html)
