// Story layer: every frame is a pure function of t. Timing comes from the voiceover words.
const W = 1080, H = 1920, { clamp, lerp, span, noise1, ez } = CM;
const WORDS = /*WORDS*/[];
const at = (w, after = 0) => { const x = WORDS.find(o => o.s >= after && o.w.toLowerCase() === w.toLowerCase()); if (!x) throw new Error('word ' + w); return x.s; };
const G = '#2BB673', INK = '#16181B', PAPER = '#F4F6F7', RED = '#ff4438';
const IMG = {};
const T = { once: at('Design'), only: at('Then'), name: at('name'), price: at('price', at('Then')), photo: at('photo'),
  list: at('Listings'), ev: at('Events'), shop: at('Shops'), rec: at('Recipes'), wall: at('Every'), ask: at('What') };
const DURATION = Math.ceil((WORDS[WORDS.length - 1].e + 1.1) * 10) / 10;
const cvs = document.getElementById('stage'), ctx = cvs.getContext('2d');

function bg(t) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
  for (const [sx, sy, r, p] of [[220, 420, 760, 0], [880, 1500, 820, 2.4]]) {
    const x = sx + Math.sin(t * .7 + p) * 160, y = sy + Math.cos(t * .5 + p) * 160, g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(43,182,115,.20)'); g.addColorStop(1, 'rgba(43,182,115,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 2;
  const off = (t * 40) % 90;
  for (let x = -90 + off; x < W; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = -90 + off; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
}
// headline line that slams in at time t0
function line(text, y, t, t0, color = PAPER, size = 120) {
  if (t < t0) return;
  const u = ez.outExpo(span(t, t0, t0 + .22)), s = lerp(1.5, 1, u);
  ctx.save(); ctx.globalAlpha = clamp(u * 1.6); ctx.font = `${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width, fit = Math.min(1, 940 / w);
  ctx.translate(W / 2, y); ctx.scale(s * fit, s * fit); ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
}
function round(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// poster card centred at (cx, cy) with width w
function card(img, cx, cy, w, rot = 0, alpha = 1) {
  const h = w * img.height / img.width;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 26;
  round(-w / 2, -h / 2, w, h, 30); ctx.fillStyle = INK; ctx.fill(); ctx.shadowColor = 'transparent'; ctx.clip();
  ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
  return { x: cx - w / 2, y: cy - h / 2, k: w / img.width };
}
function chip(text, x, y, fill, color, size = 40) {
  ctx.save(); ctx.font = `800 ${size}px Inter`; const w = ctx.measureText(text).width + 44;
  round(x, y, w, size + 30, 16); ctx.fillStyle = fill; ctx.fill(); ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.fillText(text, x + 22, y + (size + 30) / 2 + 2); ctx.restore();
}
function hook(t) {
  const files = [['poster_v1.png', .05], ['poster_v2.png', .6], ['poster_final.png', 1.15], ['poster_final_FINAL.png', 1.75]];
  files.forEach(([, t0], i) => { if (t < t0) return; const u = ez.back(span(t, t0, t0 + .3));
    card(IMG.product, 540 + (i - 1.5) * 70, lerp(1500, 1090 + i * 14, u), 540, (i - 1.5) * .07); });
  const last = files.filter(f => t >= f[1]).length - 1;
  if (last >= 0) chip(files[last][0], 120, 1560, RED, '#fff', 44);
  line('STILL REDOING', 270, t, .05); line('THE WHOLE POSTER?', 410, t, at('whole'), G);
  if (t > at('price')) { const u = ez.out3(span(t, at('price'), at('price') + .35)); ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(510, 1442, 200, 90, .1, 0, Math.PI * 2 * u); ctx.stroke(); ctx.restore(); }
}
function template(t) {
  const u = ez.outExpo(span(t, T.once, T.once + .45)), zoom = 1 + span(t, T.once, T.list) * .05;
  const c = card(IMG.product, 540, lerp(1500, 1060, u), 660 * zoom);
  line('DESIGN IT ONCE.', 270, t, T.once);
  if (t >= T.only) line('CHANGE ONLY THIS', 400, t, T.only, G, 90);
  const typed = (t0, text, font, x, y, w, h, base) => { if (t < t0) return; const k = c.k, n = Math.ceil(clamp((t - t0) / .45) * text.length);
    ctx.save(); ctx.fillStyle = '#f5ece6'; ctx.fillRect(c.x + x * k, c.y + y * k, w * k, h * k); ctx.fillStyle = '#1f1a17'; ctx.font = font.replace('#', Math.round(base * k)); ctx.textBaseline = 'middle';
    ctx.fillText(text.slice(0, n), c.x + 76 * k, c.y + (y + h / 2) * k); ctx.restore(); };
  typed(T.name + .35, 'Aloe Body Oil', "700 #px 'Playfair Display'", 60, 1068, 960, 224, 118);
  typed(T.price + .35, 'KSH 1,900', "800 #px 'Poppins'", 60, 1562, 560, 104, 108);
  const box = (t0, label, x, y, w, h) => { if (t < t0) return; const p = ez.back(span(t, t0, t0 + .28)), k = c.k;
    ctx.save(); ctx.strokeStyle = G; ctx.lineWidth = 9; ctx.setLineDash([26, 16]); ctx.lineDashOffset = -t * 90;
    round(c.x + x * k, c.y + y * k, w * k * p, h * k, 14); ctx.stroke(); ctx.restore();
    const side = label === 'price'; chip(label, c.x + (x + w) * k + (side ? 14 : -175), c.y + y * k + (side ? 2 : -44), G, INK, 38); };
  box(T.name, 'name', 55, 1060, 900, 230); box(T.price, 'price', 55, 1555, 560, 120); box(T.photo, 'photo', 55, 70, 970, 860);
  if (t < T.only) { const y = lerp(c.y, c.y + 1900 * c.k, span(t, T.once + .2, T.only)); ctx.fillStyle = 'rgba(43,182,115,.85)'; ctx.fillRect(c.x - 20, y, 660 * zoom + 40, 10); }
}
function categories(t) {
  const set = [[T.list, 'LISTINGS', ['listing', 'sold']], [T.ev, 'EVENTS', ['speaker', 'ticket']], [T.shop, 'SHOPS', ['sale', 'arrival']], [T.rec, 'RECIPES', ['recipe', 'listicle']]];
  let i = set.length - 1; while (i > 0 && t < set[i][0]) i--;
  const [t0, label, keys] = set[i], end = i < 3 ? set[i + 1][0] : T.wall;
  const half = (t0 + end) / 2, k = t < half ? 0 : 1, s0 = k ? half : t0, u = ez.outExpo(span(t, s0, s0 + .25));
  card(IMG[keys[k]], 540 + (1 - u) * (k ? -700 : 900), 1060, 650 * (1 + span(t, s0, end) * .06), (k ? .035 : -.035) * u);
  line(label, 310, t, t0, G, 180);
}
function wall(t) {
  const names = Object.keys(IMG), w = 320, h = w * 1920 / 1080, d = t - T.wall;
  ctx.save(); ctx.translate(540, 960); ctx.rotate(-.1); ctx.translate(-540, -960);
  for (let col = 0; col < 4; col++) for (let r = -2; r < 6; r++) {
    const dir = col % 2 ? 1 : -1, y = r * (h + 24) + dir * d * 260, img = IMG[names[(col * 3 + r + 30) % names.length]];
    ctx.drawImage(img, -150 + col * (w + 24), y, w, h);
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(12,13,15,.62)'; ctx.fillRect(0, 0, W, H);
  line('EVERY ONE', 800, t, T.wall, PAPER, 170); line('RENDERED BY', 970, t, at('rendered'), PAPER, 130); line('TRICRETA', 1150, t, at('Tricreta'), G, 230);
}
function ask(t) {
  line('WHAT DO YOU', 440, t, T.ask); line('KEEP REDOING?', 590, t, T.ask + .12, G, 150);
  const u = ez.back(span(t, T.ask, T.ask + .3));
  if (u > 0) { ctx.save(); ctx.translate(540, 950); ctx.scale(u, u); round(-420, -110, 840, 220, 40); ctx.fillStyle = PAPER; ctx.fill();
    const msg = 'Price lists, every week'; const n = Math.floor(clamp((t - T.ask - .5) / .9) * msg.length);
    ctx.fillStyle = INK; ctx.font = '700 58px Inter'; ctx.textBaseline = 'middle'; ctx.fillText(msg.slice(0, n) + (Math.floor(t * 3) % 2 ? '|' : ''), -370, 6); ctx.restore(); }
  if (t > T.ask + .6) chip('tricreta.com/waitlist', 270, 1280 + Math.sin(t * 5) * 8, G, INK, 48);
}
const SCENES = () => [[0, hook], [T.once, template], [T.list, categories], [T.wall, wall], [T.ask, ask]];
window.seek = (t) => {
  t = clamp(t, 0, DURATION); const sc = SCENES(); let i = sc.length - 1; while (i > 0 && t < sc[i][0]) i--;
  const since = t - sc[i][0], punch = i ? 1 + .07 * Math.max(0, 1 - since / .25) : 1;
  bg(t); ctx.save(); ctx.translate(540, 960); ctx.scale(punch, punch); ctx.translate(-540 + noise1('x')(t * 2) * 5, -960 + noise1('y')(t * 2) * 5); sc[i][1](t); ctx.restore();
  if (i && since < .12) { ctx.fillStyle = `rgba(255,255,255,${.55 * (1 - since / .12)})`; ctx.fillRect(0, 0, W, H); }
};
window.DURATION = DURATION; window.SFX = SFX;
window.scoreSound = (k) => {
  k.music(0, DURATION - .15, { bpm: 104, gain: .9 });
  for (const t0 of [.6, 1.15, 1.75]) k.play('pop', t0, { soft: true });
  k.play('strike', at('price'));
  for (const [t0] of SCENES().slice(1)) k.play('whoosh', t0 - .18, { gain: .8 });
  for (const t0 of [T.name, T.price, T.photo]) k.play('click', t0);
  for (const t0 of [T.list, T.ev, T.shop, T.rec]) k.play('slam', t0, { gain: .7, soft: true });
  k.play('boom', at('Tricreta'), { gain: .6 }); k.play('keys', T.ask + .5, { dur: .9 }); k.play('ping', T.ask + 1.5);
};
