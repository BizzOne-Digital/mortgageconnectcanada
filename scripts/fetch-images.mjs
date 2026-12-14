// One-off asset script: downloads Unsplash photos (Unsplash License) and converts to WebP.
import sharp from "sharp";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
const U = (id) => `https://images.unsplash.com/photo-${id}?w=2600&q=85&fm=jpg`;
const list = [
  ["hero/hero-desktop.webp", "1568605114967-8130f3a36994", 2400, 1200],
  ["hero/hero-mobile.webp", "1568605114967-8130f3a36994", 1080, 1600],
  ["about/house-and-keys.webp", "1560518883-ce09059eeffa", 1200, 1000],
  ["about/consultation.webp", "1600880292203-757bb62b4baf", 1400, 1100],
  ["services/home-purchase.webp", "1600585154340-be6161a56a0c", 1200, 900],
  ["services/first-time-buyers.webp", "1560520653-9e0e4c89eb11", 1200, 900],
  ["services/renewals.webp", "1450101499163-c8848c66ca85", 1200, 900],
  ["services/refinancing.webp", "1554224155-6726b3ff858f", 1200, 900],
  ["services/self-employed.webp", "1507679799987-c73779587ccf", 1200, 900],
  ["services/investment.webp", "1545324418-cc1a3fa10c00", 1200, 900],
  ["sections/why-choose-us.webp", "1573497019940-1c28c88b4f3e", 1400, 1100],
  ["sections/mortgage-process.webp", "1560518883-ce09059eeffa", 1400, 1000],
  ["banners/about.webp", "1580587771525-78b9dba3b914", 1920, 650],
  ["banners/services.webp", "1600596542815-ffad4c1539a9", 1920, 650],
  ["banners/testimonials.webp", "1513694203232-719a280e022f", 1920, 650],
  ["banners/contact.webp", "1497366216548-37526070297c", 1920, 650],
  ["sections/final-cta.webp", "1613490493576-7fde63acd811", 1920, 800],
];
const cache = new Map();
for (const [file, id, w, h] of list) {
  try {
    if (!cache.has(id)) {
      const r = await fetch(U(id));
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      cache.set(id, Buffer.from(await r.arrayBuffer()));
    }
    const out = path.join("public/images", file);
    await mkdir(path.dirname(out), { recursive: true });
    const pos = file.startsWith("hero/hero-mobile") ? "right" : "centre";
    await writeFile(out, await sharp(cache.get(id)).resize(w, h, { fit: "cover", position: pos }).webp({ quality: 78 }).toBuffer());
    console.log("ok", file);
  } catch (e) { console.log("FAIL", file, e.message); }
}
