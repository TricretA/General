# Postiz on your laptop

Needs Docker Desktop with about 4 GB of memory free (the test used about 2.2 GB).

    python postiz/postiz.py start     # when you want to post
    python postiz/postiz.py stop      # when you are done

Anything scheduled is only sent while Postiz is running and the laptop is awake. The simple habit: start it, post now, check the post is live, stop it.

## The public address (needed once)
Instagram and TikTok fetch your video from a public HTTPS address, so `localhost` is not enough. A free Cloudflare Tunnel gives your laptop one, using no server space. This is not tested yet:

1. Cloudflare dashboard, Zero Trust, Networks, Tunnels, create a tunnel, install `cloudflared` on the laptop as shown.
2. Add a public hostname, for example `postiz.yourdomain.com`, pointing to `http://localhost:4007`.
3. Put `PUBLIC_URL=https://postiz.yourdomain.com` in `postiz/.env`.

## Developer apps (needed once)
- Meta: developers.facebook.com. Redirect: `PUBLIC_URL/integrations/social/facebook` and `.../instagram`. Set the app to Live, or Facebook posts are visible only to you.
- TikTok: developers.tiktok.com. Redirect: `PUBLIC_URL/integrations/social/tiktok`. Verify your domain there. **Until TikTok audits the app, posts are private and the account must be private.** Until then, upload TikToks by hand from your phone.
- Provider guides: https://docs.postiz.com/providers

After the first start: open Postiz, create your account, connect the channels, copy the API key from Settings. Set `POSTIZ_URL=<PUBLIC_URL>/api` and `POSTIZ_API_KEY` in your terminal, never in the repository.
