// Free price list maker: real screen captures and real downloads of tricreta.com/tools/price-list-maker.
const W = 1080, H = 1920, { clamp, lerp, span, noise1, ez } = CM;
const WORDS = /*WORDS*/[];
const at = (w, n = 1) => { const h = WORDS.filter(o => o.w.toLowerCase() === w.toLowerCase()); if (h.length < n) throw new Error('word not in voiceover: ' + w); return h[n - 1].s; };
const G = '#2BB673', DEEP = '#126b42', INK = '#16181B', PAPER = '#F4F6F7', GOLD = '#FFD84D', RED = '#ff4d3d';
const IMG = {};
const T = { s1: at('Step'), s2: at('Step', 2), s3: at('Step', 3), done: at('Done'), change: at('Price', 3), free: at("It's"), cta: at('Comment') };
const DURATION = Math.ceil((WORDS[WORDS.length - 1].e + 1.1) * 10) / 10;
const cvs = document.getElementById('stage'), ctx = cvs.getContext('2d');
function bg(t) {
  const g0 = ctx.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#10261c'); g0.addColorStop(1, INK); ctx.fillStyle = g0; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) { const x = (i * 263 + Math.sin(t * .6 + i) * 60 + 1080) % 1080, y = 1920 - ((t * (40 + i * 7) + i * 311) % 2100) + 90;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * .5 + i); ctx.globalAlpha = .09; ctx.strokeStyle = G; ctx.lineWidth = 6; ctx.strokeRect(-34, -34, 68, 68); ctx.restore(); }
}
function box(x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function text(s, x, y, px, color, o = {}) {
  ctx.save(); ctx.font = `${o.weight || 800} ${px}px ${o.font || 'Inter'}`; ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  ctx.translate(x, y); const w = ctx.measureText(s).width, k = Math.min(1, (o.max || 960) / w); ctx.scale(k, k); ctx.fillText(s, 0, 0); ctx.restore();
}
function slam(s, y, t, t0, color, px) {
  if (t < t0) return; const u = ez.outExpo(span(t, t0, t0 + .2));
  ctx.save(); ctx.globalAlpha = clamp(u * 1.8); ctx.translate(540, y); ctx.scale(lerp(1.5, 1, u), lerp(1.5, 1, u)); text(s, 0, 0, px, color, { font: 'Anton', weight: 400 }); ctx.restore();
}
function step(n, label, t, t0) {
  const u = ez.back(span(t, t0, t0 + .3)); ctx.save(); ctx.translate(540, 210); ctx.scale(u, u); box(-160, -52, 320, 104, 52, G); text('STEP ' + n, 0, 4, 62, INK, { font: 'Anton', weight: 400 }); ctx.restore();
  slam(label, 355, t, t0 + .12, PAPER, 100);
}
// draw a region [sx,sy,sw,sh] of a capture into a rounded frame
function shot(img, src, dst, r = 40) {
  const [sx, sy, sw, sh] = src, [x, y, w, h] = dst;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24; box(x, y, w, h, r, '#fff'); ctx.shadowColor = 'transparent'; ctx.clip(); ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h); ctx.restore();
  return (px, py) => [x + (px - sx) * w / sw, y + (py - sy) * h / sh];
}
function tap(x, y, t, t0) { const u = span(t, t0, t0 + .5); if (u <= 0 || u >= 1) return; ctx.beginPath(); ctx.arc(x, y, 30 + u * 110, 0, 7); ctx.strokeStyle = `rgba(22,24,27,${1 - u})`; ctx.lineWidth = 12; ctx.stroke(); }
function ring(x, y, w, h, t, t0, color) { if (t < t0) return; const u = ez.out3(span(t, t0, t0 + .35)); ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 11; ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, -.03, 0, Math.PI * 2 * u); ctx.stroke(); ctx.restore(); }
// magnifier: the real pixels of the Haircut row, enlarged so it reads on a phone
function zoomRow(img, y, t, t0, color) {
  if (t < t0) return; const u = ez.back(span(t, t0, t0 + .3));
  ctx.save(); ctx.translate(540, y); ctx.scale(u, u); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 40; box(-480, -105, 960, 210, 40, '#fff'); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = color; ctx.lineWidth = 10; ctx.stroke();
  ctx.drawImage(img, 72, 424, 140, 48, -440, -66, 385, 132); ctx.drawImage(img, 870, 424, 136, 48, 66, -66, 374, 132); ctx.restore();
}
// the downloaded price list, top part (1080x1920 original)
const list = (img, x, y, w, rows = 1100) => shot(img, [0, 0, 1080, rows], [x, y, w, w * rows / 1080], 30);

function hook(t) {
  slam('PRICES WENT UP?', 230, t, -.3, GOLD, 150);
  slam("DON'T REDO THE", 400, t, at("Don't"), PAPER, 112); slam('WHOLE PRICE LIST', 520, t, at('whole'), PAPER, 112);
  const flip = at('up') + .25, after = t >= flip;
  const m = list(after ? IMG.list_after : IMG.list_before, 90, 660 + Math.sin(t * 3) * 6, 900, 1100);
  const [x, y] = m(860, 420); ring(x - 6, y - 10, 180, 78, t, flip, RED);
  if (after) { const u = ez.back(span(t, flip, flip + .3)); ctx.save(); ctx.translate(820, 1690); ctx.rotate(-.06); ctx.scale(u, u); box(-190, -60, 380, 120, 24, RED); text('300 → 350', 0, 3, 68, '#fff'); ctx.restore(); }
  zoomRow(after ? IMG.list_after : IMG.list_before, 1420, t, .15, after ? RED : G);
}
function open_(t) {
  step(1, 'OPEN THE FREE TOOL', t, T.s1);
  const u = ez.outExpo(span(t, T.s1 + .1, T.s1 + .55)); const y = 520 + (1 - u) * 900;
  box(60, y, 960, 140, 70, PAPER); const url = 'tricreta.com/tools'; text(url.slice(0, Math.ceil(clamp((t - at('Open')) / .9) * url.length)) || ' ', 540, y + 74, 72, INK);
  shot(IMG.type1, [0, 260, 1260, 1900], [160, y + 200, 760, 1146]);
}
function type_(t) {
  step(2, 'TYPE ITEM, PRICE', t, T.s2);
  const t0 = at('Type'), per = Math.max(.18, (T.s3 - t0 - .35) / 7), n = Math.min(7, Math.max(1, 1 + Math.floor((t - t0) / per)));
  const z = ez.inout3(span(t, T.s2, T.s2 + .7));
  // zoom from the form to the items box [135,1217,990,552]
  shot(IMG['type' + n], [lerp(0, 75, z), lerp(400, 1085, z), lerp(1260, 1110, z), lerp(1800, 720, z)], [50, lerp(520, 740, z), 980, lerp(1180, 636, z)]);
  if (t > at('price', 2)) { box(150, 1490, 780, 130, 65, GOLD); text('one line each:  Haircut, 300', 540, 1559, 52, INK, { max: 720 }); }
}
function download_(t) {
  step(3, 'TAP DOWNLOAD', t, T.s3);
  const z = ez.inout3(span(t, T.s3 + .1, T.s3 + .8));
  const m = shot(IMG.download, [lerp(0, 60, z), lerp(400, 1340, z), lerp(1260, 1140, z), lerp(1900, 460, z)], [50, lerp(520, 800, z), 980, lerp(1300, 395, z)]);
  const [x, y] = m(630, 1493); tap(x, y, t, at('download')); tap(x, y, t, at('download') + .15);
  if (t > at('download')) { const u = ez.back(span(t, at('download'), at('download') + .35)); ctx.save(); ctx.translate(540, 1420); ctx.scale(u, u); text('⬇ price-list-phone.png', 0, 0, 56, PAPER); ctx.restore(); }
}
function done_(t) {
  slam('DONE.', 260, t, T.done, G, 220); slam('READY FOR WHATSAPP', 450, t, at('Ready'), PAPER, 100);
  const u = ez.back(span(t, T.done, T.done + .4)); ctx.save(); ctx.translate(540, 1170); ctx.scale(lerp(.6, 1, u), lerp(.6, 1, u)); ctx.rotate(Math.sin(t * 2) * .012); list(IMG.list_before, -450, -560, 900, 1340); ctx.restore();
  for (let i = 0; i < 40; i++) { const d = t - T.done; if (d < 0 || d > 1.4) break; const a = i * 2.4, v = 500 + (i % 7) * 90; ctx.save(); ctx.translate(540 + Math.cos(a) * v * d, 700 + Math.sin(a) * v * d + 700 * d * d); ctx.rotate(d * 8 + i); ctx.globalAlpha = 1 - d / 1.4; ctx.fillStyle = [G, GOLD, PAPER][i % 3]; ctx.fillRect(-12, -7, 24, 14); ctx.restore(); }
}
function change_(t) {
  slam('PRICE CHANGED AGAIN?', 230, t, T.change, GOLD, 108);
  const edit = at('Edit');
  if (t < at('and', 2)) {
    slam('EDIT ONE LINE', 390, t, edit, PAPER, 120);
    const m = shot(t < edit + .3 ? IMG.type7 : IMG.edited, [75, 1085, 1110, 720], [50, 740, 980, 636]);
    const [x, y] = m(150, 1288); ring(x, y - 6, 470, 92, t, edit + .3, RED);
  } else {
    slam('DOWNLOAD AGAIN', 390, t, at('and', 2), PAPER, 120);
    const u = ez.outExpo(span(t, at('and', 2), at('and', 2) + .4));
    const m = list(IMG.list_after, 90 + (1 - u) * 1000, 640, 900); const [x, y] = m(860, 420); ring(x - 6, y - 10, 180, 78, t, at('download', 2), RED);
    zoomRow(IMG.list_after, 1430, t, at('download', 2), RED);
  }
}
function cta_(t) {
  slam('FREE', 280, t, T.free, G, 260); slam('NO ACCOUNT', 500, t, at('no'), PAPER, 130);
  const bob = Math.sin(t * 3) * 10;
  ctx.save(); ctx.translate(330, 920 + bob); ctx.rotate(-.09); list(IMG.list_before, -210, -260, 420, 1340); ctx.restore();
  ctx.save(); ctx.translate(750, 920 - bob); ctx.rotate(.09); list(IMG.list_after, -210, -260, 420, 1340); ctx.restore();
  if (t >= T.cta) { const u = ez.back(span(t, T.cta, T.cta + .35)); ctx.save(); ctx.translate(540, 1400); ctx.scale(u, u); box(-440, -140, 880, 280, 50, PAPER); text('Comment', 0, -70, 60, INK); text('MENU', 0, 48, 160, DEEP, { font: 'Anton', weight: 400 }); ctx.restore(); }
  if (t >= at('send')) text('and I will send you the link', 540, 1620, 50, PAPER);
}
const SCENES = [[0, hook], [T.s1, open_], [T.s2, type_], [T.s3, download_], [T.done, done_], [T.change, change_], [T.free, cta_]];
window.seek = (t) => {
  t = clamp(t, 0, DURATION); let i = SCENES.length - 1; while (i > 0 && t < SCENES[i][0]) i--;
  const since = t - SCENES[i][0], punch = i ? 1 + .09 * Math.max(0, 1 - since / .22) : 1;
  bg(t); ctx.save(); ctx.translate(540, 960); ctx.scale(punch, punch); ctx.translate(-540 + noise1('x')(t * 2) * 5, -960 + noise1('y')(t * 2) * 5); SCENES[i][1](t); ctx.restore();
  if (i && since < .1) { ctx.fillStyle = `rgba(255,255,255,${.5 * (1 - since / .1)})`; ctx.fillRect(0, 0, W, H); }
  box(0, 0, W * t / DURATION, 12, 0, G);
};
window.DURATION = DURATION; window.SFX = SFX; window.scoreSound = () => {};  // sound comes from sound.json
