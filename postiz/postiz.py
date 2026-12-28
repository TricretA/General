#!/usr/bin/env python3
"""Run Postiz on this computer only when you need it.
   python postiz/postiz.py start | stop | logs
Settings go in postiz/.env (copy .env.example). Data stays in Docker volumes between runs."""
import secrets, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP, ENV = HERE / "app", HERE / ".env"

def settings():
    if not ENV.exists():
        ENV.write_text((HERE / ".env.example").read_text(encoding="utf-8").replace("CHANGE_ME", secrets.token_hex(32)), encoding="utf-8")
        print(f"Created {ENV}. Add your domain and app keys there.")
    lines = (l.strip() for l in ENV.read_text(encoding="utf-8").splitlines())
    return dict(l.split("=", 1) for l in lines if l and not l.startswith("#") and "=" in l)

def override(env):
    url = env.get("PUBLIC_URL") or "http://localhost:4007"
    values = {k: v for k, v in env.items() if k != "PUBLIC_URL" and v}
    values.update(MAIN_URL=url, FRONTEND_URL=url, NEXT_PUBLIC_BACKEND_URL=url + "/api")
    body = "services:\n  postiz:\n    environment:\n" + "".join(f"      {k}: {v!r}\n" for k, v in values.items())
    (HERE / "app" / "override.yaml").write_text(body, encoding="utf-8")

def compose(*args):
    subprocess.run(["docker", "compose", "-f", "docker-compose.yaml", "-f", "override.yaml", *args], cwd=APP, check=True)

def main(cmd):
    if not shutil.which("docker"):
        sys.exit("Install and start Docker Desktop first.")
    if not APP.exists():
        subprocess.run(["git", "clone", "--depth", "1", "https://github.com/gitroomhq/postiz-app.git", str(APP)], check=True)
    env = settings()
    override(env)
    if cmd == "start":
        compose("up", "-d")
        print("Postiz:", env.get("PUBLIC_URL") or "http://localhost:4007", "(first start takes a few minutes)")
    elif cmd == "stop":
        compose("stop")
    elif cmd == "logs":
        compose("logs", "--tail", "60", "postiz")
    else:
        sys.exit(__doc__)

if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "")
