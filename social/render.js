// Render a 1080x1920 short from a JSON spec: node social/render.js social/videos/x.json social/out/x.mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const [specPath, outPath] = process.argv.slice(2);
if (!specPath || !outPath) { console.error('usage: render.js spec.json out.mp4'); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
const FPS = 30;
const page_html = `<style>
*{margin:0;box-sizing:border-box;font-family:Inter,"DejaVu Sans",sans-serif}
body{width:1080px;height:1920px;background:#0f1117;color:#fff;overflow:hidden}
#head{position:absolute;top:230px;left:80px;right:140px;font-size:86px;line-height:1.08;font-weight:800}
#card{position:absolute;top:680px;left:180px;width:720px;height:760px;border-radius:36px;background:#ffd84d;color:#161616;padding:60px;text-align:center}
#shop{font-size:52px;font-weight:700}#offer{font-size:76px;font-weight:800;margin-top:90px;line-height:1.1}
#price{white-space:nowrap;font-size:124px;font-weight:900;margin-top:100px;display:inline-block}
#foot{position:absolute;top:1490px;left:80px;right:140px;font-size:46px;color:#b9c0d4;line-height:1.3}
</style><div id=head></div><div id=card><div id=shop></div><div id=offer></div><div id=price></div></div><div id=foot></div>`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(page_html);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-shortest',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-c:a', 'aac', '-movflags', '+faststart', outPath],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c ? rej(new Error('ffmpeg ' + c)) : res()));
  for (const scene of spec.scenes) {
    for (let f = 0; f < Math.round(scene.seconds * FPS); f++) {
      await page.evaluate(({ s, t }) => {
        for (const id of ['head', 'foot', 'shop', 'offer', 'price']) document.getElementById(id).textContent = s[id] || '';
        const ease = 1 - Math.pow(1 - Math.min(t / 0.35, 1), 3);
        const head = document.getElementById('head');
        head.style.transform = `translateY(${(1 - ease) * 30}px)`;
        head.style.opacity = 0.4 + 0.6 * ease;
        document.getElementById('price').style.transform = s.pop ? `scale(${1 + 0.35 * (1 - ease)})` : 'none';
      }, { s: scene, t: f / FPS });
      const img = await page.screenshot({ type: 'jpeg', quality: 92 });
      if (!ff.stdin.write(img)) await new Promise(r => ff.stdin.once('drain', r));
    }
  }
  ff.stdin.end();
  await done;
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
