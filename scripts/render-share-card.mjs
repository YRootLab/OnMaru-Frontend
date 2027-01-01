// Run from the frontend root with Playwright Chromium installed.
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { readFileSync } from 'node:fs';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const asset = name => 'data:image/png;base64,' + readFileSync('public/images/stamps/' + name).toString('base64');
  await page.setContent(`<!doctype html><html><head><style>
    body { margin:0; background:#0b1930 url(${asset('night-hanok-hero.png')}) center 75%/125% auto; }
    main { height:630px; position:relative; overflow:hidden;
      background:linear-gradient(90deg,rgba(6,15,36,.72),rgba(6,15,36,.3) 52%,transparent 80%); }
    .brand { position:absolute; top:256px; left:109px; display:flex; align-items:center;
      color:#fff8e7; font:700 100px/1 Arial,sans-serif; letter-spacing:-6px;
      text-shadow:0 4px 25px #0c0b1d99; }
    .logo { width:137px; margin:-28px 16px 0 0; filter:drop-shadow(0 1px 2px #fff7d7); }
    .oni { position:absolute; width:518px; bottom:-24px; right:75px;
      filter:drop-shadow(0 15px 23px #05081a88); }
    .glow { position:absolute; width:630px; height:630px; top:164px; right:42px;
      background:radial-gradient(closest-side,#ff933838,transparent); }
  </style></head><body><main>
    <div class="brand"><img class="logo" src="${asset('brand.png')}">OnMaru</div>
    <img class="oni" src="${asset('lantern-oni.png')}"><div class="glow"></div>
  </main></body></html>`);
  await page.evaluate(() => Promise.all([...document.images].map(image => image.decode())));
  await mkdir('public/images/share', { recursive: true });
  await page.screenshot({ path: 'public/images/share/oni-night-v1.jpg', quality: 92 });
} finally {
  await browser.close();
}
