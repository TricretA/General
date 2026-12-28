#!/usr/bin/env python3
"""Send an approved video to Postiz. Refuses anything you have not approved.
  export POSTIZ_URL=https://your-postiz.example.com/api POSTIZ_API_KEY=...
  python3 publish.py channels
  python3 publish.py send queue/item.json      # item needs "approved": true
item.json: {"approved": false, "video": "out/x.mp4", "text": "...", "date": "2027-01-04T15:00:00Z",   (leave date out to post now)
            "channels": [{"id": "...", "settings": {"__type": "tiktok", ...}}]}
"""
import json, mimetypes, os, sys, urllib.request, uuid
from datetime import datetime, timezone

def call(path, data=None, headers=None):
    req = urllib.request.Request(os.environ["POSTIZ_URL"].rstrip("/") + "/public/v1" + path, data=data,
                                 headers={"Authorization": os.environ["POSTIZ_API_KEY"], **(headers or {})})
    with urllib.request.urlopen(req, timeout=300) as r:
        return json.load(r)

def upload(path):
    b = uuid.uuid4().hex
    kind = mimetypes.guess_type(path)[0] or "video/mp4"
    body = (f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="{os.path.basename(path)}"\r\n'
            f"Content-Type: {kind}\r\n\r\n").encode() + open(path, "rb").read() + f"\r\n--{b}--\r\n".encode()
    return call("/upload", body, {"Content-Type": f"multipart/form-data; boundary={b}"})

def main():
    if sys.argv[1] == "channels":
        return print(json.dumps(call("/integrations"), indent=1))
    item = json.load(open(sys.argv[2], encoding="utf-8"))
    if item.get("approved") is not True:
        sys.exit("Not approved: nothing was sent.")
    if not item.get("channels"):
        sys.exit("No channels in the item: nothing was sent.")
    media = upload(item["video"])
    when = item.get("date")
    post = {"type": "schedule" if when else "now", "date": when or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "shortLink": False, "tags": [], "posts": [
        {"integration": {"id": c["id"]}, "settings": c["settings"],
         "value": [{"content": item["text"], "image": [{"id": media["id"], "path": media["path"]}]}]}
        for c in item["channels"]]}
    print(json.dumps(call("/posts", json.dumps(post).encode(), {"Content-Type": "application/json"})))

if __name__ == "__main__":
    main()
