// Tutorial video: result first, three steps, one call to action. Every frame is a pure function of t.
const W = 1080, H = 1920, { clamp, lerp, span, noise1, ez } = CM;
const WORDS = /*WORDS*/[];
const at = (w, after = 0) => { const x = WORDS.find(o => o.s >= after && o.w.toLowerCase() === w.toLowerCase()); if (!x) throw new Error('word not in voiceover: ' + w); return x.s; };
const G = '#2BB673', INK = '#16181B', PAPER = '#F4F6F7', GOLD = '#FFD84D', DIM = '#9aa0a8';
const IMG = {};
const T = {};
T.s1 = at('Step'); T.s2 = at('Step', T.s1 + .5); T.rebuild = at('It', T.s2); T.s3 = at('Step', T.rebuild);
T.ask = at('Sunday'); T.d1 = at('Done'); T.q2 = at('Lunch'); T.d2 = at('Done', T.q2); T.q3 = at('New'); T.d3 = at('Done', T.q3);
T.invite = at('Tricreta', T.d3); T.cta = at('Comment');
const DURATION = Math.ceil((WORDS[WORDS.length - 1].e + 1.0) * 10) / 10;
const cvs = document.getElementById('stage'), ctx = cvs.getContext('2d');

function bg(t) {
  ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
  for (const [sx, sy, r, p] of [[200, 380, 760, 0], [900, 1500, 820, 2.4]]) {
    const x = sx + Math.sin(t * .7 + p) * 170, y = sy + Math.cos(t * .5 + p) * 170, g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(43,182,115,.22)'); g.addColorStop(1, 'rgba(43,182,115,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  ctx.fillStyle = 'rgba(255,255,255,.06)';
  const off = (t * 36) % 80;
  for (let x = off - 80; x < W; x += 80) for (let y = off - 80; y < H; y += 80) ctx.fillRect(x, y, 4, 4);
}
function box(x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function text(s, x, y, px, color, o = {}) {
  ctx.save(); ctx.font = `${o.weight || 700} ${px}px ${o.font || 'Inter'}`; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.textAlign = o.align || 'left';
  const w = ctx.measureText(s).width, max = o.max || 960; if (w > max) { ctx.translate(x, y); ctx.scale(max / w, max / w); ctx.fillText(s, 0, 0); } else ctx.fillText(s, x, y); ctx.restore();
}
function slam(s, y, t, t0, color, px) {
  if (t < t0) return; const u = ez.outExpo(span(t, t0, t0 + .22));
  ctx.save(); ctx.globalAlpha = clamp(u * 1.6); ctx.translate(W / 2, y); ctx.scale(lerp(1.45, 1, u), lerp(1.45, 1, u));
  text(s, 0, 0, px, color, { font: 'Anton', weight: 400, align: 'center' }); ctx.restore();
}
function poster(img, cx, cy, w, rot = 0, pop = 1) {
  const h = w * 1.25;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(pop, pop); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
  box(-w / 2, -h / 2, w, h, 24, INK); ctx.shadowColor = 'transparent'; ctx.clip(); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
}
function stepBadge(n, label, t, t0) {
  const u = ez.back(span(t, t0, t0 + .3));
  ctx.save(); ctx.translate(W / 2, 250); ctx.scale(u, u); box(-170, -55, 340, 110, 55, G); text('STEP ' + n, 0, 4, 64, INK, { font: 'Anton', weight: 400, align: 'center' }); ctx.restore();
  slam(label, 400, t, t0 + .15, PAPER, 96);
}
// recreated chat window (labelled on screen as a recreation)
function panel(t, t0, y, h) {
  const u = ez.outExpo(span(t, t0, t0 + .35));
  const py = y + (1 - u) * 500; box(60, py, 960, h, 40, '#22252a');
  text('Claude', 110, py + 62, 40, PAPER, { weight: 800 }); text('screen recreated', 970, py + 62, 28, DIM, { align: 'right' });
  ctx.fillStyle = '#33373e'; ctx.fillRect(60, py + 112, 960, 3); return py + 115;
}
function typed(s, t, t0, dur) { return s.slice(0, Math.ceil(clamp((t - t0) / dur) * s.length)); }
function tap(x, y, t, t0) { const u = span(t, t0, t0 + .45); if (u <= 0 || u >= 1) return; ctx.beginPath(); ctx.arc(x, y, 20 + u * 70, 0, 7); ctx.strokeStyle = `rgba(255,255,255,${1 - u})`; ctx.lineWidth = 8; ctx.stroke(); }

function hook(t) {
  slam('STOP RETYPING', 250, t, 0.02, PAPER, 140); slam('YOUR POSTERS', 420, t, at('your'), G, 140);
  const fan = [[IMG.v3, -250, .13, .55], [IMG.v2, 250, -.12, .75], [IMG.v1, 0, 0, .95]];
  poster(IMG.before, 540, 1150 + Math.sin(t * 3) * 8, 600);
  fan.forEach(([img, dx, rot, t0], i) => { if (t < t0) return; const u = ez.back(span(t, t0, t0 + .35)); poster(img, 540 + dx * u, 1150 - (i === 2 ? 0 : -60), 560, rot * u, lerp(.6, 1, u)); });
  if (t >= at('Make')) { const u = ez.back(span(t, at('Make'), at('Make') + .3)); ctx.save(); ctx.translate(540, 1610); ctx.scale(u, u); box(-360, -60, 720, 120, 60, GOLD); text('make Claude do it', 0, 4, 58, INK, { weight: 800, align: 'center' }); ctx.restore(); }
}
function step1(t) {
  stepBadge(1, 'ADD THE CONNECTOR', t, T.s1);
  const y = panel(t, T.s1 + .1, 640, 880);
  text('Settings  ›  Connectors  ›  Add custom', 110, y + 90, 40, DIM);
  text('Name', 110, y + 190, 34, DIM); box(110, y + 225, 860, 100, 20, '#15171a'); text(typed('Tricreta', t, T.s1 + .5, .4), 145, y + 278, 46, PAPER);
  text('Server URL', 110, y + 390, 34, DIM); box(110, y + 425, 860, 100, 20, '#15171a'); text(typed('https://mcp.tricreta.com/mcp', t, T.s1 + .9, 1), 145, y + 478, 46, GOLD);
  const press = t > T.s2 - .55; box(610, y + 590, 360, 110, 55, press ? '#8be0b6' : G); text(press ? 'Connected ✓' : 'Add', 790, y + 648, 48, INK, { weight: 800, align: 'center' }); tap(790, y + 645, t, T.s2 - .55);
}
function step2(t) {
  stepBadge(2, 'UPLOAD YOUR POSTER', t, T.s2);
  const y = panel(t, T.s2 + .1, 600, 1080);
  if (t > T.s2 + .5) { const u = ez.back(span(t, T.s2 + .5, T.s2 + .85)); poster(IMG.before, 670, y + 355, 530, 0, u); }
  const t0 = at('say', T.s2);
  if (t > t0 - .1) { box(150, y + 720, 820, 150, 36, G); text(typed('Turn this into a template', t, t0, 1.2), 195, y + 798, 54, INK, { weight: 800, max: 740 }); }
  if (t > t0 + .6) text('For photos, Claude gives you an upload link', 540, y + 925, 34, DIM, { align: 'center' });
  tap(560, y + 795, t, T.rebuild - .25);
}
function rebuild(t) {
  slam('IT REBUILDS IT', 270, t, T.rebuild, PAPER, 120); slam('AND MARKS WHAT CHANGES', 410, t, at('marks'), G, 90);
  const cx = 540, cy = 1090, w = 720; poster(IMG.before, cx, cy, w, 0, 1 + span(t, T.rebuild, T.s3) * .04);
  const x0 = cx - w / 2, y0 = cy - w * 1.25 / 2, k = w / 1080;
  [['headline', 60, 150, 960, 200, .0], ['dish', 280, 1035, 520, 100, .45], ['price', 280, 1150, 520, 135, .9]].forEach(([n, x, y, bw, bh, d]) => {
    const t0 = at('marks') + d * .8; if (t < t0) return; const p = ez.out3(span(t, t0, t0 + .25));
    ctx.save(); ctx.strokeStyle = GOLD; ctx.lineWidth = 9; ctx.setLineDash([24, 14]); ctx.lineDashOffset = -t * 90; ctx.strokeRect(x0 + x * k, y0 + y * k, bw * k * p, bh * k); ctx.restore();
    const side = n !== 'headline', lx = x0 + (x + bw) * k + (side ? 16 : -190), ly = y0 + y * k + (side ? bh * k / 2 - 34 : -52); box(lx, ly, n.length * 24 + 44, 68, 18, GOLD); text(n, lx + 22, ly + 36, 38, INK, { weight: 800 }); 
  });
}
function step3(t) {
  stepBadge(3, 'JUST ASK', t, T.s3);
  const reqs = [[at('Just', T.s3), T.d1, 'Sunday: Beef Biryani, KSh 450', IMG.v1], [T.q2, T.d2, 'Lunch deal: Veggie Bowl, KSh 250', IMG.v2], [T.q3, T.d3, 'New: Coconut Curry, KSh 400', IMG.v3]];
  let i = 0; while (i < 2 && t >= reqs[i + 1][0]) i++;
  const [q, d, msg, img] = reqs[i];
  box(100, 520, 880, 130, 36, G); text(typed(msg, t, q, Math.max(.35, (d - q) * .7)), 540, 588, 48, INK, { weight: 800, align: 'center', max: 820 });
  if (t >= d) { const u = ez.back(span(t, d, d + .28)); poster(img, 540, 1190, 760, (i - 1) * .025, lerp(.5, 1, u)); }
  else { poster(i ? reqs[i - 1][3] : IMG.before, 540, 1190, 760, 0, 1); ctx.fillStyle = 'rgba(12,13,15,.55)'; box(160, 715, 760, 950, 24, 'rgba(12,13,15,.55)');
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(480 + k * 60, 1190 + Math.sin(t * 12 + k) * 16, 16, 0, 7); ctx.fillStyle = PAPER; ctx.fill(); } }
  text('Tricreta free preview, watermarked', 540, 1710, 30, DIM, { align: 'center' });
}
function cta(t) {
  slam('INVITE ONLY', 330, t, at('invite'), GOLD, 150); slam('FOR NOW', 500, t, at('for', T.invite), PAPER, 130);
  [IMG.v2, IMG.v1, IMG.v3].forEach((img, i) => poster(img, 540 + (i - 1) * 270, 850 + (i === 1 ? -20 : 30) + Math.sin(t * 3 + i) * 10, 300, (i - 1) * .09));
  if (t >= T.cta) { const u = ez.back(span(t, T.cta, T.cta + .35)); ctx.save(); ctx.translate(540, 1270); ctx.scale(u, u); box(-450, -130, 900, 260, 46, PAPER);
    text('Comment', 0, -55, 56, INK, { weight: 800, align: 'center' }); text('POSTER', 0, 48, 130, '#127a48', { font: 'Anton', weight: 400, align: 'center' }); ctx.restore(); }
  if (t >= at('send')) text('I will send you the waitlist link', 540, 1480, 48, PAPER, { align: 'center', weight: 800 });
  if (t >= at('link')) text('Follow so you see the next one', 540, 1560, 38, DIM, { align: 'center' });
}
const SCENES = () => [[0, hook], [T.s1, step1], [T.s2, step2], [T.rebuild, rebuild], [T.s3, step3], [T.invite, cta]];
window.seek = (t) => {
  t = clamp(t, 0, DURATION); const sc = SCENES(); let i = sc.length - 1; while (i > 0 && t < sc[i][0]) i--;
  const since = t - sc[i][0], punch = i ? 1 + .06 * Math.max(0, 1 - since / .25) : 1;
  bg(t); ctx.save(); ctx.translate(540, 960); ctx.scale(punch, punch); ctx.translate(-540 + noise1('x')(t * 2) * 5, -960 + noise1('y')(t * 2) * 5); sc[i][1](t); ctx.restore();
  if (i && since < .1) { ctx.fillStyle = `rgba(255,255,255,${.45 * (1 - since / .1)})`; ctx.fillRect(0, 0, W, H); }
  box(0, 0, W * t / DURATION, 12, 0, G);
};
window.DURATION = DURATION; window.SFX = SFX;
window.scoreSound = (k) => {
  k.music(0, DURATION - .15, { bpm: 106, gain: .85 });
  for (const [t0] of SCENES().slice(1)) k.play('whoosh', Math.max(0, t0 - .18), { gain: .8 });
  for (const t0 of [.55, .75, .95]) k.play('pop', t0);
  k.play('keys', T.s1 + .5, { dur: 1.4 }); k.play('click', T.s2 - .55); k.play('keys', at('say', T.s2), { dur: 1.2 }); k.play('send', T.rebuild - .25);
  for (const d of [0, .36, .72]) k.play('tick', at('marks') + d);
  for (const t0 of [T.d1, T.d2, T.d3]) k.play('ping', t0, { gain: .9 });
  k.play('boom', T.invite, { gain: .5 }); k.play('stamp', T.cta, { gain: .7 });
};
