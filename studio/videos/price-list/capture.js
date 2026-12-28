const { chromium } = require('playwright'); const fs = require('fs');
const OUT = require('path').join(__dirname, 'assets');
const lines = ['# Hair', 'Haircut, 300', 'Braids, 1500', 'Wash and blow dry, 500', '# Beard and nails', 'Beard trim, 150', 'Manicure, 700'];
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 3, acceptDownloads: true });
  await p.goto('https://tricreta.com/tools/price-list-maker/', { waitUntil: 'networkidle' });
  const decline = p.getByRole('button', { name: /reject|decline|necessary/i }); if (await decline.count()) await decline.first().click();
  await p.fill('#ft-business', 'Amani Salon'); await p.fill('#ft-currency', 'KSh'); await p.fill('#ft-contact', 'Call 0700 000 000');
  const area = p.locator('#ft-items'); await area.fill('');
  await area.evaluate(e => e.scrollIntoView({ block: 'center' })); 
  for (let i = 1; i <= lines.length; i++) { await area.fill(lines.slice(0, i).join('\n')); await p.waitForTimeout(150); await p.screenshot({ path: `${OUT}/type${i}.jpg`, quality: 90, type: 'jpeg' }); }
  const rect = async (l) => { const r = await l.boundingBox(); return [r.x * 3, r.y * 3, r.width * 3, r.height * 3].map(Math.round); };
  const meta = { items: await rect(area) };
  await p.getByRole('button', { name: 'Phone size PNG', exact: true }).first().click(); await p.waitForTimeout(600);
  const dl = p.getByRole('button', { name: /^Download/ }).last();
  await dl.scrollIntoViewIfNeeded(); await dl.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
  meta.button = await rect(dl); meta.label = await dl.innerText();
  await p.screenshot({ path: `${OUT}/download.jpg`, quality: 90, type: 'jpeg' });
  const save = async (name) => { const [d] = await Promise.all([p.waitForEvent('download'), dl.click()]); await d.saveAs(`${OUT}/${name}.png`); return d.suggestedFilename(); };
  console.log(await save('list_before'));
  await area.fill(lines.join('\n').replace('Haircut, 300', 'Haircut, 350')); await p.waitForTimeout(600);
  await area.evaluate(e => e.scrollIntoView({ block: 'center' })); await p.screenshot({ path: `${OUT}/edited.jpg`, quality: 90, type: 'jpeg' });
  meta.items2 = await rect(area);
  console.log(await save('list_after'));
  console.log(JSON.stringify(meta)); fs.writeFileSync(OUT + '/../meta.json', JSON.stringify(meta));
  await b.close();
})().catch(e => { console.log(e.message.slice(0, 500)); process.exit(1); });
